/* ============================================================
   Al Bowry Carpentry — HR & Payroll Management
   store.js — Data layer v3 (self-contained, localStorage)
   ============================================================ */
(function () {
  'use strict';

  var DB_KEY = 'albowry_hr_db_v3';
  var state = null;

  /* ---------- safe storage ---------- */
  var STORE_OK = (function () { try { localStorage.setItem('__hr_t', '1'); localStorage.removeItem('__hr_t'); return true; } catch (e) { return false; } })();
  var mem = {};
  function rawGet(k) { if (STORE_OK) { try { return localStorage.getItem(k); } catch (e) {} } return mem[k] || null; }
  function rawSet(k, v) { if (STORE_OK) { try { localStorage.setItem(k, v); return; } catch (e) {} } mem[k] = v; }
  function rawDel(k) { if (STORE_OK) { try { localStorage.removeItem(k); } catch (e) {} } delete mem[k]; }

  /* ---------- utils ---------- */
  function uid(p) { return (p || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(name) { var p = String(name || '').trim().split(/\s+/); return ((p[0] || '')[0] || '?').toUpperCase() + (p.length > 1 ? (p[p.length - 1][0] || '').toUpperCase() : ''); }
  function ymOf(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function todayStr() { var d = new Date(); return ymOf(d) + '-' + ('0' + d.getDate()).slice(-2); }
  function daysInMonth(ym) { var p = String(ym).split('-'); return new Date(+p[0], +p[1], 0).getDate(); }
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function monthLabel(ym) { var p = String(ym).split('-'); return MONTHS[+p[1] - 1] + ' ' + p[0]; }
  function fmt(n) { n = +n || 0; return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function money(n) { return (state && state.company && state.company.currency ? state.company.currency : 'AED') + ' ' + fmt(n); }
  function fmtDate(iso) { if (!iso) return '—'; var p = String(iso).split('-'); if (p.length !== 3) return iso; return (+p[2]) + ' ' + MON3[+p[1] - 1] + ' ' + p[0]; }
  function r2(x) { return Math.round((+x || 0) * 100) / 100; }

  /* ---------- password hash (salted, multi-round cyrb53-style) ---------- */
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

  /* ---------- number to words (international) ---------- */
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
  function defaultDB() {
    return {
      version: 3,
      pass: null,
      company: {
        name: 'Al Bowry Carpentry',
        tagline: 'Transforming Spaces with Expert Craftsmanship.',
        address: 'Sharjah, United Arab Emirates',
        phone: '+971 54 785 7469',
        email: 'albowry1989@gmail.com',
        website: '',
        trn: '',
        currency: 'AED',
        logo: null,
        slipNote: 'This is a computer generated salary slip and does not require a company stamp.'
      },
      settings: { lopStatuses: ['U', 'N'], holidayPaid: true },
      employees: [],
      attendance: {},
      adjustments: {},
      ui: { month: ymOf(new Date()), view: 'dashboard' }
    };
  }

  /* ---------- migration (v1/v2 → v3) ---------- */
  function migrate(db) {
    if (!db || typeof db !== 'object') return null;
    if (!db.version || db.version < 3) {
      var d = defaultDB();
      if (db.company) {
        for (var k in d.company) { if (db.company[k] !== undefined && db.company[k] !== null && k !== 'currency') d.company[k] = db.company[k]; }
        d.company.currency = db.company.currency && db.company.currency !== '₹' ? db.company.currency : 'AED';
        if (!db.company.trn) d.company.trn = '';
        if (!db.company.slipNote) d.company.slipNote = d.company.slipNote;
      }
      /* v1/v2 held demo seed workers — user starts clean; old data intentionally not carried */
      if (db.ui) { d.ui.month = db.ui.month || d.ui.month; d.ui.view = db.ui.view || d.ui.view; }
      db = d;
    }
    var def = defaultDB();
    db.version = 3;
    db.company = db.company || def.company;
    for (var ck in def.company) { if (db.company[ck] === undefined) db.company[ck] = def.company[ck]; }
    db.settings = db.settings || def.settings;
    db.settings.lopStatuses = Array.isArray(db.settings.lopStatuses) ? db.settings.lopStatuses : ['U', 'N'];
    db.settings.holidayPaid = db.settings.holidayPaid !== false;
    db.employees = Array.isArray(db.employees) ? db.employees : [];
    db.employees.forEach(function (e) {
      e.earnings = Array.isArray(e.earnings) ? e.earnings : [];
      e.deductions = Array.isArray(e.deductions) ? e.deductions : [];
      e.notes = e.notes || '';
    });
    db.attendance = db.attendance || {};
    db.adjustments = db.adjustments || {};
    db.pass = db.pass || null;
    db.ui = db.ui || def.ui;
    db.ui.month = db.ui.month || def.ui.month;
    return db;
  }

  /* ---------- load / save ---------- */
  function load() {
    var raw = rawGet(DB_KEY);
    if (raw) { try { state = migrate(JSON.parse(raw)); } catch (e) { state = null; } }
    if (!state) state = defaultDB();
    save();
  }
  function save() { rawSet(DB_KEY, JSON.stringify(state)); }

  /* ---------- auth ---------- */
  function hasPass() { return !!(state && state.pass && state.pass.hash); }
  function setPass(pw, hint) {
    var salt = randSalt();
    state.pass = { salt: salt, hash: pwHash(pw, salt), hint: String(hint || '') };
    save();
  }
  function verifyPass(pw) { if (!hasPass()) return true; return pwHash(pw, state.pass.salt) === state.pass.hash; }
  function getPassHint() { return hasPass() ? (state.pass.hint || '') : ''; }

  /* ---------- employees ---------- */
  function empById(id) { for (var i = 0; i < state.employees.length; i++) if (state.employees[i].id === id) return state.employees[i]; return null; }
  function nextEmpId() {
    var max = 0;
    state.employees.forEach(function (e) {
      var m = /(\d+)\s*$/.exec(e.empId || '');
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return 'ALB-' + ('00' + (max + 1)).slice(-3);
  }
  function normalizeComps(list, pfx) {
    return (Array.isArray(list) ? list : []).filter(function (it) { return it && String(it.label || '').trim(); }).map(function (it) {
      return { id: it.id || uid(pfx), label: String(it.label).trim(), amount: r2(it.amount) };
    });
  }
  function addEmployee(data) {
    var e = {
      id: uid('e'),
      empId: String(data.empId || '').trim() || nextEmpId(),
      name: String(data.name || '').trim(),
      designation: String(data.designation || '').trim(),
      department: String(data.department || '').trim(),
      joinDate: data.joinDate || '',
      phone: String(data.phone || '').trim(),
      email: String(data.email || '').trim(),
      bank: String(data.bank || '').trim(),
      account: String(data.account || '').trim(),
      notes: String(data.notes || '').trim(),
      earnings: normalizeComps(data.earnings, 'e'),
      deductions: normalizeComps(data.deductions, 'd')
    };
    state.employees.push(e);
    save();
    return e;
  }
  function updateEmployee(id, data) {
    var e = empById(id);
    if (!e) return null;
    ['empId', 'name', 'designation', 'department', 'joinDate', 'phone', 'email', 'bank', 'account', 'notes'].forEach(function (k) {
      if (data[k] !== undefined) e[k] = String(data[k] || '').trim();
    });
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
    save();
  }

  /* ---------- attendance ---------- */
  function monthMap(empId, ym, create) {
    if (!state.attendance[ym]) { if (!create) return null; state.attendance[ym] = {}; }
    if (!state.attendance[ym][empId]) { if (!create) return null; state.attendance[ym][empId] = {}; }
    return state.attendance[ym][empId];
  }
  function getStatus(empId, ym, day) { var m = monthMap(empId, ym, false); return m ? (m[day] || '') : ''; }
  function setStatus(empId, ym, day, st) { var m = monthMap(empId, ym, true); if (st) m[day] = st; else delete m[day]; save(); }
  function cycleStatus(empId, ym, day) {
    var order = ['', 'Y', 'P', 'U', 'N', 'H'];
    var cur = getStatus(empId, ym, day);
    var nxt = order[(order.indexOf(cur) + 1) % order.length];
    setStatus(empId, ym, day, nxt);
    return nxt;
  }
  function monthTotals(empId, ym) {
    var total = daysInMonth(ym);
    var t = { Y: 0, P: 0, U: 0, N: 0, H: 0 };
    var m = monthMap(empId, ym, false);
    if (m) for (var d = 1; d <= total; d++) { var v = m[d]; if (t.hasOwnProperty(v)) t[v]++; }
    var marked = t.Y + t.P + t.U + t.N + t.H;
    t.total = total;
    t.marked = marked;
    t.attPct = total ? Math.round(((t.Y + t.P + (state.settings.holidayPaid ? t.H : 0)) / total) * 100) : 0;
    return t;
  }
  function monthGrandTotals(ym) {
    var g = { Y: 0, P: 0, U: 0, N: 0, H: 0, employees: state.employees.length, total: daysInMonth(ym) };
    state.employees.forEach(function (e) { var t = monthTotals(e.id, ym); g.Y += t.Y; g.P += t.P; g.U += t.U; g.N += t.N; g.H += t.H; });
    var cells = g.total * g.employees;
    g.attPct = cells ? Math.round(((g.Y + g.P + (state.settings.holidayPaid ? g.H : 0)) / cells) * 100) : 0;
    return g;
  }
  function todaySummary() {
    var now = new Date(), ym = ymOf(now), day = now.getDate();
    var s = { Y: 0, P: 0, U: 0, N: 0, H: 0, blank: 0 };
    state.employees.forEach(function (e) {
      var v = getStatus(e.id, ym, day);
      if (v && s.hasOwnProperty(v)) s[v]++; else s.blank++;
    });
    return s;
  }

  /* ---------- monthly adjustments (one-time slip edits) ---------- */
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

  /* ---------- payroll calculation ---------- */
  function calcSlip(emp, ym) {
    var st = state.settings;
    var total = daysInMonth(ym);
    var t = monthTotals(emp.id, ym);
    var lopSet = {};
    (st.lopStatuses || []).forEach(function (s) { lopSet[s] = 1; });
    var lop = 0;
    ['Y', 'P', 'U', 'N', 'H'].forEach(function (k) { if (lopSet[k]) lop += t[k]; });
    var paid = Math.max(0, total - lop);
    var factor = total > 0 ? paid / total : 0;

    var baseEarn = (emp.earnings || []).map(function (it) { return { label: it.label, amount: r2((+it.amount || 0) * factor) }; });
    var baseDed = (emp.deductions || []).map(function (it) { return { label: it.label, amount: r2((+it.amount || 0) * factor) }; });
    var adj = getAdjust(ym, emp.id);
    var adjEarn = adj.items.filter(function (it) { return it.type === 'earning'; }).map(function (it) { return { label: it.label, amount: +it.amount || 0 }; });
    var adjDed = adj.items.filter(function (it) { return it.type === 'deduction'; }).map(function (it) { return { label: it.label, amount: +it.amount || 0 }; });

    var earnItems = baseEarn.concat(adjEarn);
    var dedItems = baseDed.concat(adjDed);
    var gross = r2(earnItems.reduce(function (a, it) { return a + it.amount; }, 0));
    var dedTotal = r2(dedItems.reduce(function (a, it) { return a + it.amount; }, 0));
    return { total: total, lop: lop, paid: paid, factor: factor, counts: t, earnItems: earnItems, dedItems: dedItems, gross: gross, dedTotal: dedTotal, net: r2(gross - dedTotal), note: adj.note };
  }
  function payrollSummary(ym) { return state.employees.map(function (e) { return { emp: e, calc: calcSlip(e, ym) }; }); }

  /* ---------- backup / reset ---------- */
  function exportJSON() { return JSON.stringify({ app: 'albowry-hr', version: 3, exported: todayStr(), db: state }, null, 2); }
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
    keep.ui = { month: state.ui.month, view: state.ui.view };
    if (!clearAuth && state.pass) keep.pass = state.pass;
    state = keep;
    save();
  }

  /* ---------- public API ---------- */
  var HR = {
    esc: esc, initials: initials, uid: uid, ymOf: ymOf, todayStr: todayStr,
    daysInMonth: daysInMonth, monthLabel: monthLabel, fmt: fmt, money: money, fmtDate: fmtDate, numToWords: numToWords,
    get state() { return state; },
    load: load, save: save,
    hasPass: hasPass, setPass: setPass, verifyPass: verifyPass, getPassHint: getPassHint,
    empById: empById, nextEmpId: nextEmpId,
    addEmployee: addEmployee, updateEmployee: updateEmployee, deleteEmployee: deleteEmployee,
    getStatus: getStatus, setStatus: setStatus, cycleStatus: cycleStatus,
    monthTotals: monthTotals, monthGrandTotals: monthGrandTotals, todaySummary: todaySummary,
    getAdjust: getAdjust, setAdjust: setAdjust,
    calcSlip: calcSlip, payrollSummary: payrollSummary,
    exportJSON: exportJSON, importJSON: importJSON, resetAll: resetAll
  };

  load();
  window.HR = HR;
})();
