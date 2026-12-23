/* ============================================================
   Al Bowry Carpentry — HR & Payroll Management
   store.js — Data layer v5 (pay types, OT engine, day logs)
   ============================================================ */
(function () {
  'use strict';

  var DB_KEY = 'albowry_hr_db_v5';
  var state = null;

  /* ---------- safe storage ---------- */
  var STORE_OK = (function () { try { localStorage.setItem('__hr_t', '1'); localStorage.removeItem('__hr_t'); return true; } catch (e) { return false; } })();
  var mem = {};
  function rawGet(k) { if (STORE_OK) { try { return localStorage.getItem(k); } catch (e) {} } return mem[k] || null; }
  function rawSet(k, v) { if (STORE_OK) { try { localStorage.setItem(k, v); return; } catch (e) {} } mem[k] = v; }

  /* ---------- utils ---------- */
  function uid(p) { return (p || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(name) { var p = String(name || '').trim().split(/\s+/); return ((p[0] || '')[0] || '?').toUpperCase() + (p.length > 1 ? (p[p.length - 1][0] || '').toUpperCase() : ''); }
  function ymOf(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function dateISO(d) { return ymOf(d) + '-' + ('0' + d.getDate()).slice(-2); }
  function todayStr() { return dateISO(new Date()); }
  function daysInMonth(ym) { var p = String(ym).split('-'); return new Date(+p[0], +p[1], 0).getDate(); }
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAYS3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function monthLabel(ym) { var p = String(ym).split('-'); return MONTHS[+p[1] - 1] + ' ' + p[0]; }
  function fmt(n) { n = +n || 0; return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function money(n) { return (state && state.company && state.company.currency ? state.company.currency : 'AED') + ' ' + fmt(n); }
  function fmtDate(iso) { if (!iso) return '—'; var p = String(iso).split('-'); if (p.length !== 3) return iso; return (+p[2]) + ' ' + MON3[+p[1] - 1] + ' ' + p[0]; }
  function r2(x) { return Math.round((+x || 0) * 100) / 100; }
  function eachDate(from, to, fn) {
    if (!from || !to || from > to) return;
    var d = new Date(from + 'T00:00:00'), end = new Date(to + 'T00:00:00');
    while (d <= end) { fn(dateISO(d), ymOf(d), d.getDate()); d.setDate(d.getDate() + 1); }
  }
  function daysBetween(from, to) { if (!from || !to || from > to) return 0; return Math.round((new Date(to) - new Date(from)) / 86400000) + 1; }

  /* ---------- password hash ---------- */
  function pwHash(pw, salt) {
    var str = String(salt) + '::' + String(pw) + '::albowry-hr';
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57, i, ch, r;
    for (r = 0; r < 4; r++) {
      for (i = 0; i < str.length; i++) {
        ch = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
      }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
      str += (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
    }
    return (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
  }
  function randSalt() { return Math.random().toString(36).slice(2, 12) + Date.now().toString(36); }

  /* ---------- number to words ---------- */
  var ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  var TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function three(n) {
    var s = '';
    if (n > 99) { s += ONES[Math.floor(n / 100)] + ' Hundred'; n %= 100; if (n) s += ' '; }
    if (n >= 20) { s += TENS[Math.floor(n / 10)]; if (n % 10) s += ' ' + ONES[n % 10]; }
    else if (n > 0) { s += ONES[n]; }
    return s;
  }
  function numToWords(num) {
    num = Math.round(+num || 0);
    if (num === 0) return 'Zero';
    if (num < 0) return 'Minus ' + numToWords(-num);
    var parts = [];
    var billion = Math.floor(num / 1e9); num %= 1e9;
    var million = Math.floor(num / 1e6); num %= 1e6;
    var thou = Math.floor(num / 1e3); num %= 1e3;
    if (billion) parts.push(three(billion) + ' Billion');
    if (million) parts.push(three(million) + ' Million');
    if (thou) parts.push(three(thou) + ' Thousand');
    if (num) parts.push(three(num));
    return parts.join(' ');
  }

  /* ---------- defaults ---------- */
  function defaultCompany() {
    return {
      name: 'Al Bowry Carpentry',
      tagline: 'Transforming Spaces with Expert Craftsmanship.',
      established: '1989',
      about: 'Al Bowry Carpentry is a Sharjah-based carpentry and interior solutions company serving the UAE since 1989 — over three decades of combining traditional craftsmanship with modern innovation. Specialised in Custom Furniture, Interior Fit-Outs and Exhibition Stands.',
      address: 'Industrial Area, Sharjah',
      pobox: '', city: 'Sharjah', country: 'United Arab Emirates',
      phone: '+971 54 785 7469', phone2: '',
      email: 'albowry1989@gmail.com', website: '', instagram: '',
      trn: '', currency: 'AED', logo: null,
      slipNote: 'This is a computer generated salary slip and does not require a company stamp.'
    };
  }
  function defaultPayRules() {
    return {
      shiftStart: '08:00',
      shiftEnd: '18:00',
      breakHrs: 1.25,
      unpaidBreakHrs: 0,
      stdHours: 10,
      noFoodHours: 9.5,
      otMult: 1,
      holOTMult: 1,
      graceMins: 0
    };
  }
  function defaultHolidays() {
    return [
      { id: uid('h'), date: '2026-01-01', name: "New Year's Day" },
      { id: uid('h'), date: '2026-03-20', name: 'Eid Al Fitr (approx. — moon sighting)' },
      { id: uid('h'), date: '2026-03-21', name: 'Eid Al Fitr Holiday (approx.)' },
      { id: uid('h'), date: '2026-05-26', name: 'Arafat Day (approx.)' },
      { id: uid('h'), date: '2026-05-27', name: 'Eid Al Adha (approx. — moon sighting)' },
      { id: uid('h'), date: '2026-05-28', name: 'Eid Al Adha Holiday (approx.)' },
      { id: uid('h'), date: '2026-06-16', name: 'Islamic New Year (approx.)' },
      { id: uid('h'), date: '2026-08-26', name: 'Prophet Muhammad PBUH Birthday (approx.)' },
      { id: uid('h'), date: '2026-12-01', name: 'Commemoration Day' },
      { id: uid('h'), date: '2026-12-02', name: 'UAE National Day' },
      { id: uid('h'), date: '2026-12-03', name: 'UAE National Day Holiday' },
      { id: uid('h'), date: '2027-01-01', name: "New Year's Day" }
    ];
  }
  function defaultDB() {
    return {
      version: 5,
      pass: null,
      company: defaultCompany(),
      settings: {
        lopStatuses: ['U', 'N'], holidayPaid: true, weekendDay: 0,
        leaveTypes: ['Annual Leave', 'Sick Leave', 'Unpaid Leave', 'Emergency Leave', 'Maternity / Paternity', 'Hajj / Umrah'],
        payrules: defaultPayRules()
      },
      employees: [],
      attendance: {},
      adjustments: {},
      leaves: [],
      holidays: defaultHolidays(),
      ui: { month: ymOf(new Date()), view: 'dashboard' }
    };
  }

  /* ---------- migration ---------- */
  function migrate(db) {
    if (!db || typeof db !== 'object') return null;
    if (!db.version || db.version < 3) return null;
    var def = defaultDB();
    db.version = 5;
    var c = defaultCompany();
    if (db.company) for (var k in c) { if (db.company[k] !== undefined && db.company[k] !== null) c[k] = db.company[k]; }
    db.company = c;
    var st = def.settings;
    if (db.settings) for (var sk in st) { if (db.settings[sk] !== undefined) st[sk] = db.settings[sk]; }
    if (!Array.isArray(st.lopStatuses) || !st.lopStatuses.length) st.lopStatuses = ['U', 'N'];
    var pr = defaultPayRules();
    if (db.settings && db.settings.payrules) for (var pk in pr) { if (db.settings.payrules[pk] !== undefined) pr[pk] = db.settings.payrules[pk]; }
    st.payrules = pr;
    db.settings = st;
    db.employees = Array.isArray(db.employees) ? db.employees : [];
    db.employees.forEach(function (e) {
      e.earnings = Array.isArray(e.earnings) ? e.earnings : [];
      e.deductions = Array.isArray(e.deductions) ? e.deductions : [];
      ['nationality', 'eid', 'eidExpiry', 'passport', 'passportExpiry', 'visaExpiry', 'contract', 'notes'].forEach(function (f) { if (e[f] === undefined) e[f] = ''; });
      if (!e.payType) e.payType = 'Permanent';
      if (e.hourlyRate === undefined) e.hourlyRate = 0;
    });
    /* attendance → v5 shape { d: { day: {s, ot, nf} } } */
    Object.keys(db.attendance || {}).forEach(function (ym) {
      var m = db.attendance[ym];
      Object.keys(m).forEach(function (empId) {
        var rec = m[empId];
        if (rec && rec.d) return; /* already v5 */
        var nd = {};
        Object.keys(rec || {}).forEach(function (day) {
          var v = rec[day];
          if (typeof v === 'string') { if (v) nd[day] = { s: v, ot: 0, nf: false }; }
          else if (v && typeof v === 'object') nd[day] = { s: v.s || '', ot: +v.ot || 0, nf: !!v.nf };
        });
        m[empId] = { d: nd };
      });
    });
    db.attendance = db.attendance || {};
    db.adjustments = db.adjustments || {};
    db.leaves = Array.isArray(db.leaves) ? db.leaves : [];
    db.holidays = Array.isArray(db.holidays) && db.holidays.length ? db.holidays : defaultHolidays();
    db.holidays.forEach(function (h) { if (!h.id) h.id = uid('h'); });
    db.pass = db.pass || null;
    db.ui = db.ui || def.ui;
    db.ui.month = db.ui.month || def.ui.month;
    return db;
  }

  /* ---------- load / save ---------- */
  function load() {
    var raw = rawGet(DB_KEY);
    if (raw) { try { state = migrate(JSON.parse(raw)); } catch (e) { state = null; } }
    if (!state) {
      var legacyKeys = ['albowry_hr_db_v4', 'albowry_hr_db_v3'];
      for (var i = 0; i < legacyKeys.length && !state; i++) {
        var lr = rawGet(legacyKeys[i]);
        if (lr) { try { state = migrate(JSON.parse(lr)); } catch (e) {} }
      }
    }
    if (!state) state = defaultDB();
    save();
  }
  function save() {
    rawSet(DB_KEY, JSON.stringify(state));
    try { if (window.HRCloud && window.HRCloud.notifyChange) window.HRCloud.notifyChange(); } catch (e) {}
  }

  /* ---------- auth ---------- */
  function hasPass() { return !!(state && state.pass && state.pass.hash); }
  function setPass(pw, hint) { var salt = randSalt(); state.pass = { salt: salt, hash: pwHash(pw, salt), hint: String(hint || '') }; save(); }
  function verifyPass(pw) { if (!hasPass()) return true; return pwHash(pw, state.pass.salt) === state.pass.hash; }
  function getPassHint() { return hasPass() ? (state.pass.hint || '') : ''; }

  /* ---------- employees ---------- */
  function empById(id) { for (var i = 0; i < state.employees.length; i++) if (state.employees[i].id === id) return state.employees[i]; return null; }
  function nextEmpId() {
    var max = 0;
    state.employees.forEach(function (e) { var m = /(\d+)\s*$/.exec(e.empId || ''); if (m) max = Math.max(max, parseInt(m[1], 10)); });
    return 'ALB-' + ('00' + (max + 1)).slice(-3);
  }
  function normalizeComps(list, pfx) {
    return (Array.isArray(list) ? list : []).filter(function (it) { return it && String(it.label || '').trim(); }).map(function (it) {
      return { id: it.id || uid(pfx), label: String(it.label).trim(), amount: r2(it.amount) };
    });
  }
  var EMP_TEXT = ['empId', 'name', 'designation', 'department', 'phone', 'email', 'nationality', 'eid', 'passport', 'bank', 'account', 'notes', 'contract'];
  var EMP_DATE = ['joinDate', 'eidExpiry', 'passportExpiry', 'visaExpiry'];
  var PAY_TYPES = ['Permanent', 'Hourly', 'Temporary'];
  function addEmployee(data) {
    var e = { id: uid('e'), empId: String(data.empId || '').trim() || nextEmpId(), name: String(data.name || '').trim() };
    EMP_TEXT.forEach(function (k) { if (k !== 'empId' && k !== 'name') e[k] = String(data[k] || '').trim(); });
    EMP_DATE.forEach(function (k) { e[k] = data[k] || ''; });
    e.joinDate = data.joinDate || '';
    e.payType = PAY_TYPES.indexOf(data.payType) > -1 ? data.payType : 'Permanent';
    e.hourlyRate = r2(data.hourlyRate);
    e.earnings = normalizeComps(data.earnings, 'e');
    e.deductions = normalizeComps(data.deductions, 'd');
    state.employees.push(e);
    save();
    return e;
  }
  function updateEmployee(id, data) {
    var e = empById(id);
    if (!e) return null;
    EMP_TEXT.forEach(function (k) { if (data[k] !== undefined) e[k] = String(data[k] || '').trim(); });
    EMP_DATE.forEach(function (k) { if (data[k] !== undefined) e[k] = data[k] || ''; });
    if (data.payType !== undefined && PAY_TYPES.indexOf(data.payType) > -1) e.payType = data.payType;
    if (data.hourlyRate !== undefined) e.hourlyRate = r2(data.hourlyRate);
    if (!e.empId) e.empId = nextEmpId();
    if (data.earnings) e.earnings = normalizeComps(data.earnings, 'e');
    if (data.deductions) e.deductions = normalizeComps(data.deductions, 'd');
    save();
    return e;
  }
  function deleteEmployee(id) {
    state.employees = state.employees.filter(function (e) { return e.id !== id; });
    Object.keys(state.attendance).forEach(function (ym) { if (state.attendance[ym][id]) delete state.attendance[ym][id]; });
    Object.keys(state.adjustments).forEach(function (ym) { if (state.adjustments[ym][id]) delete state.adjustments[ym][id]; });
    state.leaves = state.leaves.filter(function (l) { return l.empId !== id; });
    save();
  }

  /* ---------- documents expiring ---------- */
  var DOC_FIELDS = [
    { key: 'eidExpiry', label: 'Emirates ID' },
    { key: 'passportExpiry', label: 'Passport' },
    { key: 'visaExpiry', label: 'Residence Visa' }
  ];
  function docsExpiring(withinDays) {
    var out = [], today = new Date(); today.setHours(0, 0, 0, 0);
    state.employees.forEach(function (e) {
      DOC_FIELDS.forEach(function (f) {
        var iso = e[f.key];
        if (!iso) return;
        var d = new Date(iso + 'T00:00:00');
        var diff = Math.round((d - today) / 86400000);
        if (diff <= (withinDays || 60)) out.push({ emp: e, field: f.label, key: f.key, date: iso, daysLeft: diff });
      });
    });
    out.sort(function (a, b) { return a.daysLeft - b.daysLeft; });
    return out;
  }

  /* ---------- attendance (v5 day logs: s, ot, nf) ---------- */
  function recMap(empId, ym, create) {
    if (!state.attendance[ym]) { if (!create) return null; state.attendance[ym] = {}; }
    if (!state.attendance[ym][empId]) { if (!create) return null; state.attendance[ym][empId] = { d: {} }; }
    if (!state.attendance[ym][empId].d) state.attendance[ym][empId].d = {};
    return state.attendance[ym][empId].d;
  }
  function getDay(empId, ym, day) {
    var m = recMap(empId, ym, false);
    var e = m ? m[day] : null;
    return e ? { s: e.s || '', ot: +e.ot || 0, nf: !!e.nf } : { s: '', ot: 0, nf: false };
  }
  function setDay(empId, ym, day, obj) {
    var m = recMap(empId, ym, true);
    var cur = m[day] || { s: '', ot: 0, nf: false };
    var nx = {
      s: obj.s !== undefined ? obj.s : cur.s,
      ot: obj.ot !== undefined ? Math.max(0, r2(obj.ot)) : cur.ot,
      nf: obj.nf !== undefined ? !!obj.nf : cur.nf
    };
    if (!nx.s && !nx.ot && !nx.nf) delete m[day];
    else m[day] = nx;
    save();
  }
  function getStatus(empId, ym, day) { return getDay(empId, ym, day).s; }
  function setStatus(empId, ym, day, st) { setDay(empId, ym, day, { s: st }); }
  function cycleStatus(empId, ym, day) {
    var order = ['', 'Y', 'P', 'U', 'N', 'H'];
    var cur = getStatus(empId, ym, day);
    var nxt = order[(order.indexOf(cur) + 1) % order.length];
    setStatus(empId, ym, day, nxt);
    return nxt;
  }
  function monthTotals(empId, ym) {
    var pr = state.settings.payrules;
    var total = daysInMonth(ym);
    var t = { Y: 0, P: 0, U: 0, N: 0, H: 0, otY: 0, otH: 0, wageHrs: 0, nfDays: 0 };
    var m = recMap(empId, ym, false);
    if (m) {
      for (var d = 1; d <= total; d++) {
        var e = m[d];
        if (!e) continue;
        var s = e.s || '';
        if (t.hasOwnProperty(s)) t[s]++;
        var ot = +e.ot || 0;
        if (s === 'Y' && ot) t.otY += ot;
        if (s === 'H' && ot) t.otH += ot;
        if (s === 'Y') { t.wageHrs += (e.nf ? (+pr.noFoodHours || 0) : (+pr.stdHours || 0)); if (e.nf) t.nfDays++; }
      }
    }
    t.total = total;
    t.marked = t.Y + t.P + t.U + t.N + t.H;
    t.attPct = total ? Math.round(((t.Y + t.P + (state.settings.holidayPaid ? t.H : 0)) / total) * 100) : 0;
    return t;
  }
  function monthGrandTotals(ym) {
    var g = { Y: 0, P: 0, U: 0, N: 0, H: 0, otY: 0, otH: 0, employees: state.employees.length, total: daysInMonth(ym) };
    state.employees.forEach(function (e) { var t = monthTotals(e.id, ym); g.Y += t.Y; g.P += t.P; g.U += t.U; g.N += t.N; g.H += t.H; g.otY += t.otY; g.otH += t.otH; });
    var cells = g.total * g.employees;
    g.attPct = cells ? Math.round(((g.Y + g.P + (state.settings.holidayPaid ? g.H : 0)) / cells) * 100) : 0;
    return g;
  }
  function todaySummary() {
    var now = new Date(), ym = ymOf(now), day = now.getDate();
    var s = { Y: 0, P: 0, U: 0, N: 0, H: 0, blank: 0 };
    state.employees.forEach(function (e) { var v = getStatus(e.id, ym, day); if (v && s.hasOwnProperty(v)) s[v]++; else s.blank++; });
    return s;
  }
  function isHoliday(dateISOstr) {
    for (var i = 0; i < state.holidays.length; i++) if (state.holidays[i].date === dateISOstr) return state.holidays[i];
    return null;
  }
  function holidaysInMonth(ym) { return state.holidays.filter(function (h) { return String(h.date).indexOf(ym + '-') === 0; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }); }
  function upcomingHolidays(n) {
    var t = todayStr();
    return state.holidays.filter(function (h) { return h.date >= t; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, n || 3);
  }

  /* ---------- leaves ---------- */
  var LEAVE_TYPES = ['Annual Leave', 'Sick Leave', 'Unpaid Leave', 'Emergency Leave', 'Maternity / Paternity', 'Hajj / Umrah'];
  function leaveById(id) { for (var i = 0; i < state.leaves.length; i++) if (state.leaves[i].id === id) return state.leaves[i]; return null; }
  function addLeave(data) {
    if (!data.empId || !data.from || !data.to || data.from > data.to) return null;
    var l = { id: uid('l'), empId: data.empId, type: String(data.type || 'Annual Leave'), from: data.from, to: data.to, days: daysBetween(data.from, data.to), paid: !!data.paid, reason: String(data.reason || '').trim() };
    state.leaves.push(l);
    save();
    return l;
  }
  function deleteLeave(id) { state.leaves = state.leaves.filter(function (l) { return l.id !== id; }); save(); }
  function leavesOf(empId) { return state.leaves.filter(function (l) { return l.empId === empId; }); }
  function leavesInMonth(ym) {
    var first = ym + '-01', last = ym + '-' + ('0' + daysInMonth(ym)).slice(-2);
    return state.leaves.filter(function (l) { return l.from <= last && l.to >= first; }).sort(function (a, b) { return a.from < b.from ? -1 : 1; });
  }
  function leaveOn(empId, dateISOstr) {
    for (var i = 0; i < state.leaves.length; i++) {
      var l = state.leaves[i];
      if (l.empId === empId && l.from <= dateISOstr && l.to >= dateISOstr) return l;
    }
    return null;
  }
  function markLeaveAttendance(l, onlyBlank) {
    var code = l.paid ? 'P' : 'U';
    eachDate(l.from, l.to, function (iso, ym, day) {
      if (day < 1 || day > daysInMonth(ym)) return;
      if (onlyBlank && getStatus(l.empId, ym, day)) return;
      setStatus(l.empId, ym, day, code);
    });
  }

  /* ---------- holidays ---------- */
  function addHoliday(date, name) {
    if (!date || !String(name || '').trim()) return null;
    if (isHoliday(date)) return null;
    var h = { id: uid('h'), date: date, name: String(name).trim() };
    state.holidays.push(h);
    save();
    return h;
  }
  function deleteHoliday(id) { state.holidays = state.holidays.filter(function (h) { return h.id !== id; }); save(); }

  /* ---------- monthly adjustments ---------- */
  function getAdjust(ym, empId) {
    var a = state.adjustments[ym] && state.adjustments[ym][empId];
    return a ? { items: a.items || [], note: a.note || '' } : { items: [], note: '' };
  }
  function setAdjust(ym, empId, obj) {
    if (!state.adjustments[ym]) state.adjustments[ym] = {};
    var clean = {
      items: (obj.items || []).filter(function (it) { return it && String(it.label || '').trim(); }).map(function (it) {
        return { id: it.id || uid('a'), type: it.type === 'deduction' ? 'deduction' : 'earning', label: String(it.label).trim(), amount: r2(it.amount) };
      }),
      note: String(obj.note || '').trim()
    };
    if (!clean.items.length && !clean.note) delete state.adjustments[ym][empId];
    else state.adjustments[ym][empId] = clean;
    save();
  }

  /* ---------- payroll engine ---------- */
  function calcSlip(emp, ym) {
    var st = state.settings;
    var pr = st.payrules;
    var total = daysInMonth(ym);
    var t = monthTotals(emp.id, ym);
    var payType = emp.payType || 'Permanent';
    var lopSet = {};
    (st.lopStatuses || []).forEach(function (s) { lopSet[s] = 1; });
    var lop = 0;
    ['Y', 'P', 'U', 'N', 'H'].forEach(function (k) { if (lopSet[k]) lop += t[k]; });
    var paid = Math.max(0, total - lop);
    var factor = total > 0 ? paid / total : 0;
    var adj = getAdjust(ym, emp.id);
    var adjEarn = adj.items.filter(function (it) { return it.type === 'earning'; }).map(function (it) { return { label: it.label, amount: +it.amount || 0 }; });
    var adjDed = adj.items.filter(function (it) { return it.type === 'deduction'; }).map(function (it) { return { label: it.label, amount: +it.amount || 0 }; });
    var earnItems = [], dedItems = [];
    var grossFull = (emp.earnings || []).reduce(function (a, it) { return a + (+it.amount || 0); }, 0);
    var otY = r2(t.otY), otH = r2(t.otH);

    if (payType === 'Permanent') {
      (emp.earnings || []).forEach(function (it) { earnItems.push({ label: it.label, amount: r2((+it.amount || 0) * factor) }); });
      (emp.deductions || []).forEach(function (it) { dedItems.push({ label: it.label, amount: r2((+it.amount || 0) * factor) }); });
      if (otY > 0) {
        var otRate = pr.stdHours > 0 ? (grossFull / (30 * pr.stdHours)) * (+pr.otMult || 1) : 0;
        earnItems.push({ label: 'Overtime (' + otY + ' hrs @ ' + fmt(r2(otRate)) + '/hr)', amount: r2(otY * otRate) });
      }
      if (otH > 0) {
        var hRate = pr.stdHours > 0 ? (grossFull / (30 * pr.stdHours)) * (+pr.holOTMult || 1) : 0;
        earnItems.push({ label: 'Holiday Overtime (' + otH + ' hrs @ ' + fmt(r2(hRate)) + '/hr)', amount: r2(otH * hRate) });
      }
    } else {
      var rate = +emp.hourlyRate || 0;
      if (t.wageHrs > 0 && rate > 0) {
        earnItems.push({ label: 'Hourly Wages (' + fmt(t.wageHrs) + ' hrs @ ' + fmt(rate) + '/hr)', amount: r2(t.wageHrs * rate) });
      }
      if (otY > 0 && rate > 0) {
        earnItems.push({ label: 'Overtime (' + otY + ' hrs @ ' + fmt(rate) + ' x ' + (+pr.otMult || 1) + ')', amount: r2(otY * rate * (+pr.otMult || 1)) });
      }
      if (otH > 0 && rate > 0) {
        earnItems.push({ label: 'Holiday Overtime (' + otH + ' hrs @ ' + fmt(rate) + ' x ' + (+pr.holOTMult || 1) + ')', amount: r2(otH * rate * (+pr.holOTMult || 1)) });
      }
      (emp.earnings || []).forEach(function (it) { earnItems.push({ label: it.label, amount: r2(+it.amount || 0) }); });
      (emp.deductions || []).forEach(function (it) { dedItems.push({ label: it.label, amount: r2(+it.amount || 0) }); });
    }
    earnItems = earnItems.concat(adjEarn);
    dedItems = dedItems.concat(adjDed);
    var gross = r2(earnItems.reduce(function (a, it) { return a + it.amount; }, 0));
    var dedTotal = r2(dedItems.reduce(function (a, it) { return a + it.amount; }, 0));
    return {
      total: total, lop: lop, paid: paid, factor: factor, counts: t, payType: payType,
      otY: otY, otH: otH, wageHrs: r2(t.wageHrs), nfDays: t.nfDays,
      earnItems: earnItems, dedItems: dedItems, gross: gross, dedTotal: dedTotal, net: r2(gross - dedTotal), note: adj.note
    };
  }
  function payrollSummary(ym) { return state.employees.map(function (e) { return { emp: e, calc: calcSlip(e, ym) }; }); }

  /* ---------- backup ---------- */
  function exportJSON() { return JSON.stringify({ app: 'albowry-hr', version: 5, exported: todayStr(), db: state }, null, 2); }
  function importJSON(text) {
    var obj = JSON.parse(text);
    var db = obj && obj.db ? obj.db : obj;
    var m = migrate(db);
    if (!m) throw new Error('invalid');
    state = m;
    save();
  }
  function resetAll(clearAuth) {
    var keep = defaultDB();
    keep.company = JSON.parse(JSON.stringify(state.company));
    keep.settings = JSON.parse(JSON.stringify(state.settings));
    keep.ui = { month: state.ui.month, view: state.ui.view };
    if (!clearAuth && state.pass) keep.pass = state.pass;
    state = keep;
    save();
  }

  /* ---------- public API ---------- */
  window.HR = {
    esc: esc, initials: initials, uid: uid, ymOf: ymOf, todayStr: todayStr, dateISO: dateISO,
    daysInMonth: daysInMonth, monthLabel: monthLabel, fmt: fmt, money: money, fmtDate: fmtDate, numToWords: numToWords,
    DAYS3: DAYS3, MONTHS: MONTHS, LEAVE_TYPES: LEAVE_TYPES, DOC_FIELDS: DOC_FIELDS, PAY_TYPES: PAY_TYPES,
    eachDate: eachDate, daysBetween: daysBetween, r2: r2,
    get state() { return state; },
    load: load, save: save,
    hasPass: hasPass, setPass: setPass, verifyPass: verifyPass, getPassHint: getPassHint,
    empById: empById, nextEmpId: nextEmpId, addEmployee: addEmployee, updateEmployee: updateEmployee, deleteEmployee: deleteEmployee,
    docsExpiring: docsExpiring,
    getDay: getDay, setDay: setDay, getStatus: getStatus, setStatus: setStatus, cycleStatus: cycleStatus,
    monthTotals: monthTotals, monthGrandTotals: monthGrandTotals, todaySummary: todaySummary,
    isHoliday: isHoliday, holidaysInMonth: holidaysInMonth, upcomingHolidays: upcomingHolidays, addHoliday: addHoliday, deleteHoliday: deleteHoliday,
    leaveById: leaveById, addLeave: addLeave, deleteLeave: deleteLeave, leavesOf: leavesOf, leavesInMonth: leavesInMonth, leaveOn: leaveOn, markLeaveAttendance: markLeaveAttendance,
    getAdjust: getAdjust, setAdjust: setAdjust,
    calcSlip: calcSlip, payrollSummary: payrollSummary,
    exportJSON: exportJSON, importJSON: importJSON, resetAll: resetAll
  };

  load();
})();
