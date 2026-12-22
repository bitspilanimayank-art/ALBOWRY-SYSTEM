/* ============================================================
   Albowry Carpentry LLC — HR & Payroll System
   store.js — Data layer (storage, seed data, calculations)
   Pure vanilla JS. No backend. Data lives in the browser.
   ============================================================ */
window.HR = (function () {
  'use strict';

  /* ---------- Safe storage wrapper ----------
     Uses localStorage when available; falls back to in-memory
     storage so the app never crashes (e.g. sandboxed iframes). */
  var mem = {};
  var lsOK = (function () {
    try {
      localStorage.setItem('__hr_test__', '1');
      localStorage.removeItem('__hr_test__');
      return true;
    } catch (e) { return false; }
  })();
  var Storage = {
    get: function (k) { try { return lsOK ? localStorage.getItem(k) : (mem[k] || null); } catch (e) { return mem[k] || null; } },
    set: function (k, v) { try { if (lsOK) localStorage.setItem(k, v); else mem[k] = v; } catch (e) { mem[k] = v; } },
    del: function (k) { try { if (lsOK) localStorage.removeItem(k); else delete mem[k]; } catch (e) { delete mem[k]; } }
  };

  var DB_KEY = 'albowry_hr_db_v2';

  /* ---------- Date helpers ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function daysInMonth(ym) { var p = ym.split('-'); return new Date(+p[0], +p[1], 0).getDate(); }
  function monthLabel(ym) {
    var p = ym.split('-');
    var names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return names[+p[1] - 1] + ' ' + p[0];
  }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  /* ---------- Seed (demo) data ---------- */
  function seedState() {
    var now = new Date();
    var curYm = ymOf(now);
    var prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    var prevYm = ymOf(prev);
    var today = now.getDate();

    var employees = [
      { id: 'e1', empId: 'ALB-001', name: 'Mohammed Al Suwaidi', designation: 'Master Carpenter', department: 'Production', phone: '+971 50 123 4567', email: 'mohammed.alsuwaidi@albowrycarpentry.com', joinDate: '2015-03-08', bank: 'Emirates NBD', account: 'AE07 0331 2345 6789 0123 456',
        salary: { basic: 3500, hra: 1400, conv: 300, med: 250, other: 800 }, ded: { epf: 0, esi: 0, pt: 0, loan: 0 } },
      { id: 'e2', empId: 'ALB-002', name: 'Rajesh Kumar', designation: 'Senior Carpenter', department: 'Production', phone: '+971 55 234 5678', email: 'rajesh.kumar@albowrycarpentry.com', joinDate: '2018-06-15', bank: 'ADCB', account: 'AE19 0110 9876 5432 1098 765',
        salary: { basic: 2500, hra: 1000, conv: 250, med: 200, other: 600 }, ded: { epf: 0, esi: 0, pt: 0, loan: 500 } },
      { id: 'e3', empId: 'ALB-003', name: 'Imran Sheikh', designation: 'Carpenter', department: 'Production', phone: '+971 52 345 6789', email: 'imran.sheikh@albowrycarpentry.com', joinDate: '2020-01-20', bank: 'First Abu Dhabi Bank', account: 'AE45 0352 3456 7890 1234 567',
        salary: { basic: 1800, hra: 720, conv: 200, med: 150, other: 400 }, ded: { epf: 0, esi: 0, pt: 0, loan: 0 } },
      { id: 'e4', empId: 'ALB-004', name: 'Vikram Singh', designation: 'Site Supervisor', department: 'Site / Projects', phone: '+971 56 456 7890', email: 'vikram.singh@albowrycarpentry.com', joinDate: '2016-09-12', bank: 'Mashreq Bank', account: 'AE88 0220 1234 5678 9012 345',
        salary: { basic: 4500, hra: 1800, conv: 400, med: 300, other: 1200 }, ded: { epf: 0, esi: 0, pt: 0, loan: 0 } },
      { id: 'e5', empId: 'ALB-005', name: 'Priya Meena', designation: 'Accountant', department: 'Admin', phone: '+971 54 567 8901', email: 'priya.meena@albowrycarpentry.com', joinDate: '2019-11-04', bank: 'Dubai Islamic Bank', account: 'AE33 0240 9876 5432 1098 765',
        salary: { basic: 3200, hra: 1280, conv: 300, med: 250, other: 700 }, ded: { epf: 0, esi: 0, pt: 0, loan: 0 } },
      { id: 'e6', empId: 'ALB-006', name: 'Arjun Patel', designation: 'Furniture Designer', department: 'Design', phone: '+971 50 678 9012', email: 'arjun.patel@albowrycarpentry.com', joinDate: '2017-07-25', bank: 'Sharjah Islamic Bank', account: 'AE61 0111 4567 8901 2345 678',
        salary: { basic: 4000, hra: 1600, conv: 350, med: 300, other: 1000 }, ded: { epf: 0, esi: 0, pt: 0, loan: 0 } }
    ];

    /* Deterministic demo attendance pattern (same every load) */
    function demoStatus(idx, day, dow) {
      if (dow === 0) return 'H'; // Sunday = holiday
      var r = (day * 5 + idx * 7 + (day % 3)) % 11;
      if (r <= 7) return 'Y';
      if (r === 8) return 'P';
      if (r === 9) return 'U';
      return 'N';
    }
    var attendance = {};
    [prevYm, curYm].forEach(function (ym) {
      var dim = daysInMonth(ym);
      var p = ym.split('-');
      var limit = (ym === curYm) ? today : dim;
      var rec = {};
      employees.forEach(function (emp, idx) {
        var days = {};
        for (var d = 1; d <= limit; d++) {
          var dow = new Date(+p[0], +p[1] - 1, d).getDay();
          days[d] = demoStatus(idx, d, dow);
        }
        rec[emp.id] = days;
      });
      attendance[ym] = rec;
    });

    return {
      version: 1,
      seq: 7,
      company: {
        name: 'Al Bowry Carpentry',
        tagline: 'Transforming Spaces with Expert Craftsmanship.',
        address: 'Sharjah, United Arab Emirates',
        phone: '+971 54 785 7469',
        email: 'albowry1989@gmail.com',
        website: '',
        currency: 'AED',
        logo: null
      },
      defaults: { epfPct: 0, esiPct: 0, pt: 0 },
      employees: employees,
      attendance: attendance,
      ui: { month: curYm, view: 'dashboard' }
    };
  }

  /* ---------- State ---------- */
  var state;
  function load() {
    try {
      var raw = Storage.get(DB_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || !Array.isArray(s.employees) || !s.company) return null;
      return s;
    } catch (e) { return null; }
  }
  function save() { Storage.set(DB_KEY, JSON.stringify(state)); }
  state = load() || seedState();
  save(); // persist seed on first run

  /* ---------- Employee helpers ---------- */
  function empById(id) { return state.employees.find(function (e) { return e.id === id; }) || null; }
  function nextEmpId() { return 'ALB-' + ('00' + state.seq).slice(-3); }
  function addEmployee(data) {
    var n = state.seq++;
    var emp = Object.assign({ id: 'e' + n, empId: 'ALB-' + ('00' + n).slice(-3) }, data);
    state.employees.push(emp);
    save();
    return emp;
  }
  function updateEmployee(id, data) {
    var emp = empById(id);
    if (!emp) return;
    Object.assign(emp, data);
    save();
  }
  function deleteEmployee(id) {
    state.employees = state.employees.filter(function (e) { return e.id !== id; });
    Object.keys(state.attendance).forEach(function (ym) {
      if (state.attendance[ym]) delete state.attendance[ym][id];
    });
    save();
  }

  /* ---------- Attendance ---------- */
  var CYCLE = ['', 'Y', 'P', 'U', 'N', 'H'];
  function getStatus(empId, ym, day) {
    var rec = state.attendance[ym] && state.attendance[ym][empId];
    return (rec && rec[day]) || '';
  }
  function setStatus(empId, ym, day, st) {
    if (!state.attendance[ym]) state.attendance[ym] = {};
    if (!state.attendance[ym][empId]) state.attendance[ym][empId] = {};
    if (st) state.attendance[ym][empId][day] = st;
    else delete state.attendance[ym][empId][day];
    save();
  }
  function cycleStatus(empId, ym, day) {
    var cur = getStatus(empId, ym, day);
    var next = CYCLE[(CYCLE.indexOf(cur) + 1) % CYCLE.length];
    setStatus(empId, ym, day, next);
    return next;
  }
  function monthTotals(empId, ym) {
    var t = { Y: 0, P: 0, U: 0, N: 0, H: 0 };
    var rec = (state.attendance[ym] || {})[empId] || {};
    Object.keys(rec).forEach(function (d) { if (t[rec[d]] !== undefined) t[rec[d]]++; });
    var total = daysInMonth(ym);
    t.total = total;
    t.marked = t.Y + t.P + t.U + t.N + t.H;
    t.attPct = total ? Math.round((t.Y / total) * 100) : 0;
    return t;
  }
  function monthGrandTotals(ym) {
    var g = { Y: 0, P: 0, U: 0, N: 0, H: 0, total: daysInMonth(ym), employees: state.employees.length };
    state.employees.forEach(function (emp) {
      var t = monthTotals(emp.id, ym);
      g.Y += t.Y; g.P += t.P; g.U += t.U; g.N += t.N; g.H += t.H;
    });
    var denom = g.total * g.employees;
    g.attPct = denom ? Math.round((g.Y / denom) * 100) : 0;
    return g;
  }
  function todaySummary() {
    var now = new Date();
    var ym = ymOf(now), day = now.getDate();
    var s = { Y: 0, P: 0, U: 0, N: 0, H: 0, blank: 0 };
    state.employees.forEach(function (emp) {
      var st = getStatus(emp.id, ym, day);
      if (s[st] !== undefined) s[st]++; else s.blank++;
    });
    return s;
  }

  /* ---------- Salary ---------- */
  function calcSlip(emp, ym) {
    var total = daysInMonth(ym);
    var t = monthTotals(emp.id, ym);
    var lop = t.U + t.N;                 // Loss of Pay = Unpaid + No-Show
    var paid = total - lop;
    var ratio = total ? paid / total : 0;
    var s = emp.salary || {}, d = emp.ded || {};
    function r(x) { return Math.round((+x || 0) * ratio); }
    var earn = { basic: r(s.basic), hra: r(s.hra), conv: r(s.conv), med: r(s.med), other: r(s.other) };
    var gross = earn.basic + earn.hra + earn.conv + earn.med + earn.other;
    var ded = { epf: r(d.epf), esi: r(d.esi), pt: r(d.pt), loan: r(d.loan) };
    var dedTotal = ded.epf + ded.esi + ded.pt + ded.loan;
    return { total: total, lop: lop, paid: paid, ratio: ratio, earn: earn, gross: gross, ded: ded, dedTotal: dedTotal, net: gross - dedTotal, totals: t };
  }
  function payrollSummary(ym) {
    return state.employees.map(function (emp) {
      return { emp: emp, calc: calcSlip(emp, ym) };
    });
  }

  /* ---------- Number to words (international system) ---------- */
  function numToWords(n) {
    n = Math.round(Math.abs(+n || 0));
    if (n === 0) return 'Zero';
    var ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    var tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    function two(x) { return x < 20 ? ones[x] : tens[Math.floor(x / 10)] + (x % 10 ? ' ' + ones[x % 10] : ''); }
    function three(x) {
      var h = Math.floor(x / 100), r = x % 100;
      return (h ? ones[h] + ' Hundred' + (r ? ' ' : '') : '') + (r ? two(r) : '');
    }
    var parts = [];
    var billion = Math.floor(n / 1000000000); n %= 1000000000;
    var million = Math.floor(n / 1000000); n %= 1000000;
    var thou = Math.floor(n / 1000); n %= 1000;
    if (billion) parts.push(three(billion) + ' Billion');
    if (million) parts.push(three(million) + ' Million');
    if (thou) parts.push(three(thou) + ' Thousand');
    if (n) parts.push(three(n));
    return parts.join(' ');
  }

  /* ---------- Formatting ---------- */
  function fmt(n) { return (+n || 0).toLocaleString('en-US'); }
  function money(n) { return state.company.currency + ' ' + fmt(n); }
  function initials(name) {
    return (name || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Backup ---------- */
  function exportJSON() { return JSON.stringify(state, null, 2); }
  function importJSON(text) {
    var s = JSON.parse(text);
    if (!s || !Array.isArray(s.employees) || !s.company) throw new Error('Invalid backup file');
    state = s;
    save();
    return state;
  }
  function resetAll() { state = seedState(); save(); return state; }

  /* ---------- Public API ---------- */
  var api = {
    Storage: Storage,
    save: save, load: load,
    pad: pad, ymOf: ymOf, daysInMonth: daysInMonth, monthLabel: monthLabel, todayStr: todayStr,
    empById: empById, nextEmpId: nextEmpId, addEmployee: addEmployee, updateEmployee: updateEmployee, deleteEmployee: deleteEmployee,
    getStatus: getStatus, setStatus: setStatus, cycleStatus: cycleStatus,
    monthTotals: monthTotals, monthGrandTotals: monthGrandTotals, todaySummary: todaySummary,
    calcSlip: calcSlip, payrollSummary: payrollSummary,
    numToWords: numToWords, fmt: fmt, money: money, initials: initials, esc: esc,
    exportJSON: exportJSON, importJSON: importJSON, resetAll: resetAll
  };
  /* Live getter so HR.state always reflects the current state (after import/reset). */
  Object.defineProperty(api, 'state', { get: function () { return state; }, enumerable: true });
  return api;
})();
