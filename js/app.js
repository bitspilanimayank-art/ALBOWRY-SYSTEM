/* ============================================================
   Al Bowry Carpentry — HR & Payroll Management
   app.js — UI layer v4: lock, 7 views, reports, PDF engine
   ============================================================ */
(function () {
  'use strict';

  var S = function () { return HR.state; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = HR.esc;

  var ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    chevL: '<polyline points="15 18 9 12 15 6"/>',
    chevR: '<polyline points="9 18 15 12 9 6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    cloud: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>'
  };
  function icon(name, size) {
    return '<svg class="ic" width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
  }

  var STATUS_META = { Y: 'Employee Attended', P: 'Sick / PTO', U: 'Unpaid PTO', N: 'No Show / No Call', H: 'Non-working / Holiday' };
  var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'None'];

  var currentView = 'dashboard';
  var slipEmpId = null;
  var empSearch = '';
  var editingId = null;
  var confirmCb = null;
  var tempEarn = [], tempDed = [];
  var adjTemp = null, adjEmpId = null, adjYm = null;
  var lockMode = 'enter';

  /* ================= helpers ================= */
  function avatar(emp) { return '<span class="avatar">' + esc(HR.initials(emp.name)) + '</span>'; }
  function statusChip(st) {
    if (!st) return '<span class="chip chip-blank">Not marked</span>';
    return '<span class="chip st-' + st + '">' + st + ' · ' + STATUS_META[st] + '</span>';
  }
  function statCard(ic, label, value, sub) {
    return '<div class="stat-card"><div class="stat-ic">' + icon(ic, 20) + '</div><div><div class="microlabel">' + label + '</div><div class="val">' + value + '</div><div class="sub">' + sub + '</div></div></div>';
  }
  function statLine(label, value) { return '<div class="stat-line"><span>' + label + '</span><b>' + value + '</b></div>'; }
  function emptyBox(msg, cta) { return '<div class="empty-box">' + icon('users', 34) + '<p>' + msg + '</p>' + (cta || '') + '</div>'; }
  function downloadText(text, filename, type) {
    var blob = new Blob([text], { type: type || 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  function toCSV(rows) {
    return rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\n');
  }
  function grossOf(e) { return (e.earnings || []).reduce(function (a, it) { return a + (+it.amount || 0); }, 0); }

  /* ================= toast & confirm ================= */
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function askConfirm(title, msg, cb) {
    $('#confirmTitle').textContent = title;
    $('#confirmMsg').textContent = msg;
    confirmCb = cb;
    $('#confirmModal').hidden = false;
  }
  function closeConfirm() { $('#confirmModal').hidden = true; confirmCb = null; }

  /* ================= brand & lock ================= */
  function brandInto(elLogo, elName) {
    var c = S().company;
    if (elName) elName.textContent = c.name;
    if (elLogo) { if (c.logo) elLogo.innerHTML = '<img src="' + c.logo + '" alt="">'; else elLogo.textContent = HR.initials(c.name); }
  }
  function renderBrand() {
    brandInto($('#brandLogo'), $('#brandName'));
    brandInto($('#lockLogo'), $('#lockBrand'));
    document.title = S().company.name + ' — HR & Payroll';
  }
  function sessionActive() {
    try { return localStorage.getItem('albowry_remember') === '1' || sessionStorage.getItem('albowry_sess') === '1'; } catch (e) { return false; }
  }
  function setSession(remember) {
    try { if (remember) localStorage.setItem('albowry_remember', '1'); else sessionStorage.setItem('albowry_sess', '1'); } catch (e) {}
  }
  function clearSession() { try { localStorage.removeItem('albowry_remember'); sessionStorage.removeItem('albowry_sess'); } catch (e) {} }
  function showLock(mode) {
    lockMode = mode;
    var setup = mode === 'setup';
    $('#lockSetupRows').hidden = !setup;
    $('#lockEnterRows').hidden = setup;
    $('#lockBtn').textContent = setup ? 'Create & Start' : 'Unlock';
    $('#lockForgot').hidden = true;
    $('#lockHint').hidden = true;
    $('#rememberMe').checked = true;
    $('#passEnter').value = '';
    $('#lock').hidden = false;
    $('#app').hidden = true;
    setTimeout(function () { (setup ? $('#passNew') : $('#passEnter')).focus(); }, 60);
  }
  function lockFail(msg) {
    $('#lockHint').textContent = msg;
    $('#lockHint').hidden = false;
    var card = $('.lock-card');
    card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  }
  function lockSubmit(e) {
    e.preventDefault();
    if (lockMode === 'setup') {
      var p1 = $('#passNew').value, p2 = $('#passNew2').value;
      if (p1.length < 4) { lockFail('Password must be at least 4 characters.'); return; }
      if (p1 !== p2) { lockFail('Passwords do not match.'); return; }
      HR.setPass(p1, $('#passHintIn').value.trim());
      setSession($('#rememberMe').checked);
      $('#passNew').value = ''; $('#passNew2').value = ''; $('#passHintIn').value = '';
      enterApp();
      toast('Password created — welcome!');
      return;
    }
    if (HR.verifyPass($('#passEnter').value)) {
      setSession($('#rememberMe').checked);
      $('#passEnter').value = '';
      enterApp();
    } else {
      lockFail('Incorrect password.');
      var hint = HR.getPassHint();
      if (hint) { $('#lockHint').textContent = 'Hint: ' + hint; $('#lockForgot').hidden = false; }
      else $('#lockForgot').hidden = false;
    }
  }
  function lockForgot() {
    askConfirm('Reset Everything?', 'This erases ALL data AND the password. Only use if you are locked out. Cannot be undone.', function () {
      HR.resetAll(true);
      clearSession();
      showLock('setup');
    });
  }
  function logout() { clearSession(); currentView = 'dashboard'; showLock('enter'); toast('Signed out — system locked'); }
  function enterApp() {
    $('#lock').hidden = true;
    $('#app').hidden = false;
    renderBrand();
    syncMonthPicker();
    showView(S().ui.view || 'dashboard');
  }

  /* ================= router ================= */
  var TITLES = {
    dashboard: ['Dashboard', 'Company overview — attendance, payroll & alerts'],
    employees: ['Employees', 'Staff records, documents, salary structure & bank details'],
    attendance: ['Attendance', 'Click any day cell to set Present / Absent / Leave / Holiday and add overtime'],
    leaves: ['Leaves & Holidays', 'Leave records, company holiday calendar'],
    slips: ['Salary Slips', 'Monthly payslips — editable, print & PDF'],
    reports: ['Reports', 'Attendance, payroll, directory & leave reports — PDF / CSV'],
    settings: ['Settings', 'Company profile, payroll rules, security & backup']
  };
  function showView(name) {
    currentView = name;
    S().ui.view = name; HR.save();
    $$('.nav-item').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === name); });
    $$('.view').forEach(function (v) { v.hidden = (v.id !== 'view-' + name); });
    $('#pageTitle').textContent = TITLES[name][0];
    $('#pageSub').textContent = TITLES[name][1];
    renderView(name);
  }
  function renderView(name) {
    if (name === 'dashboard') renderDashboard();
    else if (name === 'employees') renderEmployees();
    else if (name === 'attendance') renderAttendance();
    else if (name === 'leaves') renderLeaves();
    else if (name === 'slips') renderSlips();
    else if (name === 'reports') renderReports();
    else if (name === 'settings') renderSettings();
  }
  function renderAll() { renderBrand(); syncMonthPicker(); renderView(currentView); }
  function syncMonthPicker() { $('#monthPicker').value = S().ui.month; }

  /* ================= dashboard ================= */
  function renderDashboard() {
    var ym = S().ui.month;
    var emps = S().employees;
    var c = S().company;
    var now = new Date();
    var todayISO = HR.todayStr();
    var ts = HR.todaySummary();
    var gt = HR.monthGrandTotals(ym);
    var payroll = HR.payrollSummary(ym);
    var netTotal = payroll.reduce(function (a, r) { return a + r.calc.net; }, 0);
    var grossTotal = payroll.reduce(function (a, r) { return a + r.calc.gross; }, 0);
    var todayLabel = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var onLeaveToday = emps.filter(function (e) { return HR.leaveOn(e.id, todayISO); });

    var cards = ''
      + statCard('users', 'Total Employees', emps.length, 'Active staff members')
      + statCard('check', 'Present Today', ts.Y, todayLabel)
      + statCard('clock', 'On Leave Today', onLeaveToday.length, ts.P + ts.U + ' marked P/U in register')
      + statCard('file', 'Net Payroll — ' + HR.monthLabel(ym), HR.money(netTotal), 'Gross ' + HR.money(grossTotal));

    /* alerts */
    var alerts = '';
    var docs = HR.docsExpiring(60);
    if (docs.length) {
      alerts += docs.slice(0, 6).map(function (d) {
        var red = d.daysLeft <= 30;
        return '<div class="alert-row' + (red ? ' hot' : '') + '">' + icon('alert', 15)
          + '<span><b>' + esc(d.emp.name) + '</b> — ' + d.field + ' expires ' + HR.fmtDate(d.date)
          + ' <span class="dl">' + (d.daysLeft < 0 ? 'EXPIRED' : d.daysLeft + ' days left') + '</span></span>'
          + '<button class="btn btn-sm btn-ghost" data-action="edit-employee" data-id="' + d.emp.id + '">Update</button></div>';
      }).join('');
    } else {
      alerts += '<div class="alert-row ok">' + icon('check', 15) + '<span>No documents expiring in the next 60 days.</span></div>';
    }
    var hol = HR.upcomingHolidays(3);
    hol.forEach(function (h) {
      var dt = new Date(h.date + 'T00:00:00');
      alerts += '<div class="alert-row">' + icon('calendar', 15) + '<span><b>' + esc(h.name) + '</b> — ' + HR.fmtDate(h.date) + ' (' + HR.DAYS3[dt.getDay()] + ')</span></div>';
    });

    if (!emps.length) {
      $('#view-dashboard').innerHTML =
        '<div class="stat-grid">' + cards + '</div>'
        + '<div class="card onboarding">'
        + '<div class="onb-ic">' + icon('users', 36) + '</div>'
        + '<h3 class="serif">Welcome to ' + esc(c.name) + ' HR</h3>'
        + '<p>Complete HR suite: employees & documents, attendance, leaves & holidays, payroll, salary slips and reports. Start by adding your team.</p>'
        + '<div class="onb-steps">'
        + '<div class="onb-step"><span class="onb-num">1</span><div><b>Add Employees</b><small>Full profile, documents, any salary components</small></div></div>'
        + '<div class="onb-step"><span class="onb-num">2</span><div><b>Attendance & Leaves</b><small>Monthly register + leave records</small></div></div>'
        + '<div class="onb-step"><span class="onb-num">3</span><div><b>Payroll & Reports</b><small>Slips, PDF reports, everything exportable</small></div></div>'
        + '</div>'
        + '<button class="btn btn-primary" data-action="add-employee">' + icon('plus', 16) + ' Add First Employee</button>'
        + '</div>';
      return;
    }

    var bars = '';
    emps.forEach(function (emp) {
      var t = HR.monthTotals(emp.id, ym);
      bars += '<div class="bar-row"><div class="bar-name">' + avatar(emp) + '<span>' + esc(emp.name) + '</span></div>'
        + '<div class="bar-track"><div class="bar-fill" style="width:' + t.attPct + '%"></div></div>'
        + '<div class="bar-val">' + t.attPct + '%</div></div>';
    });
    var payRows = '';
    payroll.forEach(function (r) {
      payRows += '<tr><td><div class="emp-cell">' + avatar(r.emp) + '<span class="emp-name">' + esc(r.emp.name) + '</span></div></td><td>' + r.calc.paid + ' / ' + r.calc.total + '</td><td class="num strong">' + HR.money(r.calc.net) + '</td></tr>';
    });
    var todayRows = '';
    emps.forEach(function (emp) {
      var st = HR.getStatus(emp.id, HR.ymOf(now), now.getDate());
      todayRows += '<tr><td><div class="emp-cell">' + avatar(emp) + '<span class="emp-name">' + esc(emp.name) + '</span></div></td><td>' + esc(emp.designation || '—') + '</td><td>' + statusChip(st) + '</td></tr>';
    });

    $('#view-dashboard').innerHTML =
      '<div class="stat-grid">' + cards + '</div>'
      + '<div class="card"><div class="card-head"><h3>Alerts & Reminders</h3><span class="microlabel">documents · holidays · leaves</span></div>' + alerts + '</div>'
      + '<div class="grid-2">'
      + '<div class="card"><div class="card-head"><h3>Attendance Overview</h3><span class="microlabel">' + HR.monthLabel(ym) + ' · Overall ' + gt.attPct + '%</span></div>' + bars + '</div>'
      + '<div class="card"><div class="card-head"><h3>Payroll Summary</h3><button class="btn btn-sm btn-ghost" data-action="goto" data-view="slips">Open slips</button></div>'
      + '<table class="tbl"><thead><tr><th>Employee</th><th>Paid Days</th><th class="num">Net Pay</th></tr></thead><tbody>' + payRows + '</tbody></table></div>'
      + '</div>'
      + '<div class="grid-2">'
      + '<div class="card"><div class="card-head"><h3>Today&rsquo;s Attendance</h3><button class="btn btn-sm btn-ghost" data-action="goto" data-view="attendance">Open register</button></div>'
      + '<table class="tbl"><thead><tr><th>Employee</th><th>Designation</th><th>Status</th></tr></thead><tbody>' + todayRows + '</tbody></table></div>'
      + '<div class="card"><div class="card-head"><h3>Quick Actions</h3></div><div class="quick-actions">'
      + '<button class="qa" data-action="goto" data-view="attendance">' + icon('calendar', 22) + '<span>Mark Attendance</span></button>'
      + '<button class="qa" data-action="goto" data-view="leaves">' + icon('clock', 22) + '<span>Leaves & Holidays</span></button>'
      + '<button class="qa" data-action="goto" data-view="reports">' + icon('download', 22) + '<span>Generate Reports</span></button>'
      + '<button class="qa" data-action="export-backup">' + icon('save', 22) + '<span>Export Backup</span></button>'
      + '</div></div>'
      + '</div>';
  }

  /* ================= employees ================= */
  function docBadge(e) {
    var docs = [];
    HR.DOC_FIELDS.forEach(function (f) {
      var iso = e[f.key];
      if (!iso) return;
      var diff = Math.round((new Date(iso + 'T00:00:00') - new Date(HR.todayStr() + 'T00:00:00')) / 86400000);
      if (diff <= 60) docs.push({ label: f.label, diff: diff });
    });
    if (!docs.length) return '';
    var worst = docs.sort(function (a, b) { return a.diff - b.diff; })[0];
    var cls = worst.diff <= 30 ? ' hot' : '';
    var t = worst.diff < 0 ? ' expired' : worst.diff <= 30 ? worst.diff + 'd left' : worst.diff + 'd';
    return '<span class="doc-dot' + cls + '" title="' + esc(worst.label + ': ' + t) + '">' + icon('alert', 12) + ' ' + esc(worst.label) + '</span>';
  }
  function renderEmployees() {
    $('#view-employees').innerHTML =
      '<div class="card">'
      + '<div class="toolbar">'
      + '<div class="search-box">' + icon('search', 16) + '<input id="empSearch" type="text" placeholder="Search name, ID, designation, department..." value="' + esc(empSearch) + '"></div>'
      + '<button class="btn btn-primary" data-action="add-employee">' + icon('plus', 16) + ' Add Employee</button>'
      + '</div>'
      + '<div id="empTableWrap"></div>'
      + '</div>';
    renderEmpTable();
    $('#empSearch').addEventListener('input', function (e) { empSearch = e.target.value; renderEmpTable(); });
  }
  function renderEmpTable() {
    var emps = S().employees;
    if (!emps.length) {
      $('#empTableWrap').innerHTML = emptyBox('No employees yet. Add your team to begin.',
        '<button class="btn btn-primary" data-action="add-employee">' + icon('plus', 16) + ' Add Employee</button>');
      return;
    }
    var q = empSearch.trim().toLowerCase();
    var list = emps.filter(function (e) {
      return !q || (e.name + ' ' + e.empId + ' ' + e.designation + ' ' + e.department + ' ' + e.nationality).toLowerCase().indexOf(q) > -1;
    });
    var rows = '';
    list.forEach(function (e) {
      rows += '<tr>'
        + '<td><div class="emp-cell">' + avatar(e) + '<div><div class="emp-name">' + esc(e.name) + '</div><div class="muted sm">' + esc(e.empId) + (e.contract ? ' · ' + esc(e.contract) : '') + '</div></div></div></td>'
        + '<td>' + esc(e.designation || '—') + '</td>'
        + '<td>' + esc(e.department || '—') + '</td>'
        + '<td>' + esc(e.phone || '—') + '</td>'
        + '<td class="num">' + HR.money(grossOf(e)) + '</td>'
        + '<td>' + docBadge(e) + '</td>'
        + '<td class="actions">'
        + '<button class="icon-btn" title="Salary slip" data-action="view-slip" data-id="' + e.id + '">' + icon('file', 15) + '</button> '
        + '<button class="icon-btn" title="Edit" data-action="edit-employee" data-id="' + e.id + '">' + icon('edit', 15) + '</button> '
        + '<button class="icon-btn danger" title="Delete" data-action="delete-employee" data-id="' + e.id + '">' + icon('trash', 15) + '</button>'
        + '</td></tr>';
    });
    if (!list.length) rows = '<tr><td colspan="7" class="empty">No matches found.</td></tr>';
    $('#empTableWrap').innerHTML = '<table class="tbl"><thead><tr><th>Employee</th><th>Designation</th><th>Department</th><th>Phone</th><th class="num">Gross</th><th>Documents</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  /* ---------- employee modal ---------- */
  function compRow(list, i, kind) {
    var it = list[i];
    return '<div class="comp-row">'
      + '<input type="text" class="comp-label" placeholder="Label (e.g. ' + (kind === 'earn' ? 'Overtime' : 'Loan') + ')" value="' + esc(it.label) + '">'
      + '<input type="number" class="comp-amt" min="0" step="any" placeholder="Amount" value="' + (it.amount === '' || it.amount == null ? '' : esc(it.amount)) + '">'
      + '<button type="button" class="icon-btn danger" data-action="remove-comp" data-kind="' + kind + '" data-idx="' + i + '" title="Remove">' + icon('trash', 14) + '</button>'
      + '</div>';
  }
  function renderCompRows() {
    $('#earnRows').innerHTML = tempEarn.length ? tempEarn.map(function (_, i) { return compRow(tempEarn, i, 'earn'); }).join('') : '<div class="comp-none">No earning components — click “Add Earning”.</div>';
    $('#dedRows').innerHTML = tempDed.length ? tempDed.map(function (_, i) { return compRow(tempDed, i, 'ded'); }).join('') : '<div class="comp-none">No deductions.</div>';
    updateEmpSummary();
  }
  function readComps(kind) {
    var rows = $$('#' + (kind === 'earn' ? 'earnRows' : 'dedRows') + ' .comp-row');
    return rows.map(function (r) { return { label: $('.comp-label', r).value.trim(), amount: parseFloat($('.comp-amt', r).value) || 0 }; });
  }
  function updateEmpSummary() {
    var g = readComps('earn').reduce(function (a, it) { return a + (+it.amount || 0); }, 0);
    var d = readComps('ded').reduce(function (a, it) { return a + (+it.amount || 0); }, 0);
    $('#empFormSummary').innerHTML = 'Monthly Gross: <strong>' + HR.money(g) + '</strong> &nbsp;·&nbsp; Deductions: <strong>' + HR.money(d) + '</strong> &nbsp;·&nbsp; Net: <strong>' + HR.money(g - d) + '</strong>';
  }
  function openEmpModal(id) {
    editingId = id || null;
    var f = $('#empForm');
    f.reset();
    $('#empModalTitle').textContent = id ? 'Edit Employee' : 'Add Employee';
    if (id) {
      var e = HR.empById(id);
      if (!e) return;
      ['name', 'empId', 'designation', 'department', 'joinDate', 'contract', 'payType', 'hourlyRate', 'nationality', 'phone', 'email', 'eid', 'eidExpiry', 'passport', 'passportExpiry', 'visaExpiry', 'bank', 'account', 'notes'].forEach(function (k) { if (f.elements[k]) f.elements[k].value = e[k] || ''; });
      tempEarn = e.earnings.map(function (x) { return { label: x.label, amount: x.amount }; });
      tempDed = e.deductions.map(function (x) { return { label: x.label, amount: x.amount }; });
    } else {
      f.elements.empId.value = HR.nextEmpId();
      f.elements.department.value = 'Production';
      tempEarn = [{ label: 'Basic Wage', amount: '' }, { label: 'House Rent Allowance', amount: '' }, { label: 'Conveyance Allowance', amount: '' }, { label: 'Medical Allowance', amount: '' }];
      tempDed = [];
    }
    renderCompRows();
    $('#empModal').hidden = false;
  }
  function closeEmpModal() { $('#empModal').hidden = true; editingId = null; }
  function saveEmployee(e) {
    e.preventDefault();
    var f = $('#empForm');
    var data = { earnings: readComps('earn'), deductions: readComps('ded') };
    ['name', 'empId', 'designation', 'department', 'joinDate', 'contract', 'payType', 'hourlyRate', 'nationality', 'phone', 'email', 'eid', 'eidExpiry', 'passport', 'passportExpiry', 'visaExpiry', 'bank', 'account', 'notes'].forEach(function (k) { data[k] = f.elements[k] ? f.elements[k].value.trim() : ''; });
    if (!data.name) { toast('Please enter the employee name'); return; }
    if (editingId) { HR.updateEmployee(editingId, data); toast('Employee updated'); }
    else { var ne = HR.addEmployee(data); slipEmpId = ne.id; toast('Employee added — ' + ne.name); }
    closeEmpModal();
    renderAll();
  }

  /* ================= attendance ================= */
  function renderAttendance() {
    var emps = S().employees;
    if (!emps.length) {
      $('#view-attendance').innerHTML = '<div class="card">' + emptyBox('Attendance register is empty because there are no employees yet.',
        '<button class="btn btn-primary" data-action="add-employee">' + icon('plus', 16) + ' Add Employee</button>') + '</div>';
      return;
    }
    var ym = S().ui.month;
    var dim = HR.daysInMonth(ym);
    var now = new Date();
    var isCurMonth = (HR.ymOf(now) === ym);
    var today = now.getDate();
    var wd = S().settings.weekendDay;

    var head = '<th class="emp-col">Employee</th>';
    for (var d = 1; d <= dim; d++) {
      var dow = new Date(+ym.split('-')[0], +ym.split('-')[1] - 1, d).getDay();
      var isWE = (wd !== null && wd !== undefined && wd !== 'none' && dow === +wd);
      head += '<th class="day-col' + (isCurMonth && d === today ? ' today' : '') + (isWE ? ' we' : '') + '" title="' + HR.DAYS3[dow] + '">' + d + '</th>';
    }
    head += '<th class="tot-col">Att</th><th class="tot-col">Sick</th><th class="tot-col">Unp</th><th class="tot-col">Hol</th><th class="tot-col">NS</th><th class="tot-col">%</th>';

    var body = '';
    emps.forEach(function (emp) {
      var t = HR.monthTotals(emp.id, ym);
      body += '<tr><td class="emp-col"><div class="emp-cell">' + avatar(emp) + '<span>' + esc(emp.name) + '</span></div></td>';
      for (var d2 = 1; d2 <= dim; d2++) {
        body += attCellHTML(emp, ym, d2, isCurMonth && d2 === today);
      }
      body += '<td class="tot-col tot-Y">' + t.Y + '</td><td class="tot-col tot-P">' + t.P + '</td><td class="tot-col tot-U">' + t.U + '</td><td class="tot-col tot-H">' + t.H + '</td><td class="tot-col tot-N">' + t.N + '</td><td class="tot-col tot-pct">' + t.attPct + '%</td></tr>';
    });

    var legend = '';
    ['Y', 'P', 'U', 'N', 'H'].forEach(function (k) {
      legend += '<span class="legend-item"><span class="legend-box st-' + k + '">' + k + '</span> ' + STATUS_META[k] + '</span>';
    });
    var holList = HR.holidaysInMonth(ym);
    var holNote = holList.length ? '<div class="hint" style="margin-bottom:0">' + icon('calendar', 14) + ' Company holidays this month: ' + holList.map(function (h) { return '<b>&nbsp;' + HR.fmtDate(h.date) + '</b>&nbsp;(' + esc(h.name) + ')'; }).join(' · ') + '</div>' : '';

    $('#view-attendance').innerHTML =
      '<div class="card">'
      + '<div class="toolbar wrap">'
      + '<div class="legend">' + legend + '</div>'
      + '<div class="toolbar-actions">'
      + '<button class="btn btn-sm btn-ghost" data-action="att-mark-all">' + icon('check', 15) + ' Mark all present</button>'
      + (wd !== 'none' ? '<button class="btn btn-sm btn-ghost" data-action="att-weekend">' + icon('calendar', 15) + ' ' + WEEKDAYS[+wd] + 's = Holiday</button>' : '')
      + '<button class="btn btn-sm btn-ghost" data-action="att-holidays">' + icon('calendar', 15) + ' Company holidays = H</button>'
      + '<button class="btn btn-sm btn-ghost danger-ghost" data-action="att-clear">' + icon('trash', 15) + ' Clear month</button>'
      + '</div></div>'
      + '<p class="hint">' + icon('clock', 14) + ' Click any day cell to open the day editor — set Present / Sick-Paid / Unpaid / Absent / Holiday, enter overtime hours, and mark no-food/ticket days. Everything saves automatically.</p>'
      + holNote
      + '<div class="att-scroll" id="attScroll" style="margin-top:12px"><table class="att-table"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>'
      + '</div>'
      + '<div class="card" id="attStats"></div>';
    refreshAttStats();
    if (isCurMonth) {
      var sc = $('#attScroll');
      var tc = sc.querySelector('.day-col.today');
      if (tc) sc.scrollLeft = Math.max(0, tc.offsetLeft - 240);
    }
  }
  function refreshAttStats() {
    var ym = S().ui.month;
    var g = HR.monthGrandTotals(ym);
    $('#attStats').innerHTML =
      '<div class="card-head"><h3>Monthly Statistics</h3><span class="microlabel">' + HR.monthLabel(ym) + '</span></div>'
      + '<div class="stats-grid">'
      + statLine('Days in month', g.total)
      + statLine('Employees', g.employees)
      + statLine('Total person-days', g.total * g.employees)
      + statLine('Attended (Y)', g.Y)
      + statLine('Sick / PTO (P)', g.P)
      + statLine('Unpaid leave (U)', g.U)
      + statLine('Holidays (H)', g.H)
      + statLine('No-show (N)', g.N)
      + statLine('Overall attendance', g.attPct + '%')
      + '</div>';
  }
  function attCellHTML(emp, ym, day, isToday) {
    var rec = HR.getDay(emp.id, ym, day);
    var st = rec.s;
    var cls = 'att-cell' + (st ? ' st-' + st : '') + (isToday ? ' today' : '');
    var meta = STATUS_META[st] || 'Not marked';
    var inner = '<span class="att-st">' + (st || '') + '</span>';
    if (rec.ot) inner += '<span class="att-ot">' + rec.ot + 'h</span>';
    if (rec.nf) inner += '<span class="att-nf">NF</span>';
    var title = meta + (rec.ot ? ' · OT ' + rec.ot + 'h' : '') + (rec.nf ? ' · No Food 9.5h' : '') + ' — click to edit';
    return '<td class="' + cls + '" data-action="att-cell" data-emp="' + emp.id + '" data-day="' + day + '" title="' + title + '">' + inner + '</td>';
  }
  function updateAttCell(empId, day) {
    var ym = S().ui.month;
    var cell = document.querySelector('.att-cell[data-emp="' + empId + '"][data-day="' + day + '"]');
    if (!cell) { refreshAttStats(); return; }
    var emp = HR.empById(empId);
    var isToday = cell.classList.contains('today');
    var tmp = document.createElement('div');
    tmp.innerHTML = attCellHTML(emp, ym, day, isToday);
    var td = tmp.firstChild;
    cell.className = td.className;
    cell.title = td.getAttribute('title');
    cell.innerHTML = td.innerHTML;
    var t = HR.monthTotals(empId, ym);
    var row = cell.closest('tr');
    row.querySelector('.tot-Y').textContent = t.Y;
    row.querySelector('.tot-P').textContent = t.P;
    row.querySelector('.tot-U').textContent = t.U;
    row.querySelector('.tot-H').textContent = t.H;
    row.querySelector('.tot-N').textContent = t.N;
    row.querySelector('.tot-pct').textContent = t.attPct + '%';
    refreshAttStats();
  }

  /* ---------- day log modal (Present / Absent / OT / No-Food) ---------- */
  var dayEmpId = null, dayDay = null, daySt = '';
  function openDayModal(empId, day) {
    dayEmpId = empId; dayDay = day;
    var emp = HR.empById(empId);
    var ym = S().ui.month;
    var d = HR.getDay(empId, ym, day);
    daySt = d.s;
    var p = ym.split('-');
    $('#dayTitle').textContent = (emp ? emp.name : '') + ' — ' + HR.MONTHS[+p[1] - 1] + ' ' + day;
    $('#dayOT').value = d.ot ? d.ot : '';
    $('#dayNF').checked = !!d.nf;
    var pr = S().settings.payrules;
    $('#nfHoursLabel').textContent = pr.noFoodHours;
    $('#stdHoursLabel').textContent = pr.stdHours;
    $$('#dayStatusGrid .day-btn').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-st') === daySt); });
    updateDayInfo();
    $('#dayModal').hidden = false;
  }
  function updateDayInfo() {
    var info = [];
    if (daySt) info.push(STATUS_META[daySt]);
    var pr = S().settings.payrules;
    var ot = parseFloat($('#dayOT').value) || 0;
    if (ot) info.push('Overtime ' + ot + 'h @ ' + (daySt === 'H' ? pr.holOTMult : pr.otMult) + '×');
    if ($('#dayNF').checked) info.push('No Food/Ticket — paid ' + pr.noFoodHours + 'h');
    $('#dayInfo').textContent = info.length ? info.join('  ·  ') : 'Not marked yet';
  }
  function closeDay() { $('#dayModal').hidden = true; dayEmpId = null; dayDay = null; }
  function saveDay() {
    if (!dayEmpId) return;
    var ot = parseFloat($('#dayOT').value) || 0;
    var nf = $('#dayNF').checked;
    HR.setDay(dayEmpId, S().ui.month, dayDay, { s: daySt, ot: ot, nf: nf });
    var eid = dayEmpId, dnum = dayDay;
    closeDay();
    updateAttCell(eid, dnum);
    toast('Day saved');
  }

  /* ================= leaves & holidays ================= */
  function renderLeaves() {
    var ym = S().ui.month;
    var emps = S().employees;
    var leaves = HR.leavesInMonth(ym);
    var hol = HR.holidaysInMonth(ym);

    var lRows = '';
    if (!emps.length) lRows = '<tr><td colspan="8" class="empty">Add employees first.</td></tr>';
    else if (!leaves.length) lRows = '<tr><td colspan="8" class="empty">No leaves recorded in ' + HR.monthLabel(ym) + '.</td></tr>';
    leaves.forEach(function (l) {
      var emp = HR.empById(l.empId);
      lRows += '<tr>'
        + '<td><div class="emp-cell">' + (emp ? avatar(emp) : '') + '<span class="emp-name">' + esc(emp ? emp.name : '?') + '</span></div></td>'
        + '<td>' + esc(l.type) + '</td>'
        + '<td>' + HR.fmtDate(l.from) + '</td>'
        + '<td>' + HR.fmtDate(l.to) + '</td>'
        + '<td class="num">' + l.days + '</td>'
        + '<td>' + (l.paid ? '<span class="tag tag-paid">PAID</span>' : '<span class="tag tag-unp">UNPAID</span>') + '</td>'
        + '<td>' + esc(l.reason || '—') + '</td>'
        + '<td class="actions"><button class="icon-btn danger" title="Delete" data-action="delete-leave" data-id="' + l.id + '">' + icon('trash', 15) + '</button></td>'
        + '</tr>';
    });

    var hRows = '';
    if (!hol.length) hRows = '<tr><td colspan="3" class="empty">No holidays in ' + HR.monthLabel(ym) + '. Add below or change the month (top-right).</td></tr>';
    hol.forEach(function (h) {
      var dt = new Date(h.date + 'T00:00:00');
      hRows += '<tr><td><b>' + HR.fmtDate(h.date) + '</b> <span class="muted sm">(' + HR.DAYS3[dt.getDay()] + ')</span></td><td>' + esc(h.name) + '</td>'
        + '<td class="actions"><button class="btn btn-sm btn-ghost" data-action="hol-mark" data-date="' + h.date + '">Mark H</button> '
        + '<button class="icon-btn danger" title="Delete" data-action="delete-holiday" data-id="' + h.id + '">' + icon('trash', 15) + '</button></td></tr>';
    });

    $('#view-leaves').innerHTML =
      '<div class="card">'
      + '<div class="card-head"><h3>Leave Records — ' + HR.monthLabel(ym) + '</h3>'
      + '<button class="btn btn-primary" data-action="open-leave">' + icon('plus', 16) + ' Record Leave</button></div>'
      + '<p class="hint">' + icon('clock', 14) + ' Paid leaves mark attendance <b>&nbsp;P</b>, unpaid mark <b>&nbsp;U</b>. Unpaid leaves reduce salary through LOP (see Settings → Payroll Rules).</p>'
      + '<table class="tbl"><thead><tr><th>Employee</th><th>Type</th><th>From</th><th>To</th><th class="num">Days</th><th>Paid</th><th>Reason</th><th></th></tr></thead><tbody>' + lRows + '</tbody></table>'
      + '</div>'
      + '<div class="card">'
      + '<div class="card-head"><h3>Company Holidays — ' + HR.monthLabel(ym) + '</h3>'
      + (hol.length ? '<button class="btn btn-sm btn-ghost" data-action="att-holidays">' + icon('calendar', 15) + ' Mark all as H in register</button>' : '')
      + '</div>'
      + '<table class="tbl"><thead><tr><th>Date</th><th>Holiday</th><th></th></tr></thead><tbody>' + hRows + '</tbody></table>'
      + '<div class="hol-add">'
      + '<input type="date" id="holDate">'
      + '<input type="text" id="holName" placeholder="Holiday name (e.g. Eid Al Fitr)">'
      + '<button class="btn btn-primary" data-action="add-holiday">' + icon('plus', 15) + ' Add Holiday</button>'
      + '</div>'
      + '<p class="hint" style="margin:10px 0 0">UAE public holidays for 2026/27 are pre-loaded (Islamic dates approximate — adjust after official announcements). “Mark H” sets that day as H for every employee.</p>'
      + '</div>';
  }
  function openLeaveModal() {
    var emps = S().employees;
    if (!emps.length) { toast('Add employees first'); return; }
    var f = $('#leaveForm');
    f.reset();
    $('#leaveEmpSelect').innerHTML = emps.map(function (e) { return '<option value="' + e.id + '">' + esc(e.empId + ' — ' + e.name) + '</option>'; }).join('');
    $('#leaveTypeSelect').innerHTML = S().settings.leaveTypes.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('');
    $('#leaveDaysInfo').textContent = 'Select dates to see the number of days.';
    $('#leaveModal').hidden = false;
  }
  function saveLeave(e) {
    e.preventDefault();
    var f = $('#leaveForm');
    var data = {
      empId: f.elements.empId.value,
      type: f.elements.type.value,
      paid: f.elements.paid.value === 'yes',
      from: f.elements.from.value,
      to: f.elements.to.value,
      reason: f.elements.reason.value
    };
    if (data.from > data.to) { toast('“To” date must be after “From” date'); return; }
    var l = HR.addLeave(data);
    if (!l) { toast('Could not save leave — check dates'); return; }
    if (f.elements.mark.checked) HR.markLeaveAttendance(l, true);
    $('#leaveModal').hidden = true;
    toast('Leave saved — ' + l.days + ' day(s)' + (f.elements.mark.checked ? ', attendance marked' : ''));
    renderAll();
  }

  /* ================= salary slips ================= */
  function slipHTML(emp, calc, ym) {
    var c = S().company;
    var cur = c.currency;
    var logoHtml = c.logo ? '<img class="slip-logo" src="' + c.logo + '" alt="">' : '<div class="slip-logo-tile">' + esc(HR.initials(c.name)) + '</div>';
    var contact = [c.phone, c.email, c.website].filter(Boolean).map(esc).join(' &nbsp;·&nbsp; ');
    var trn = c.trn ? '<div class="slip-trn"><span>TRN</span>' + esc(c.trn) + '</div>' : '';
    var daysText = calc.paid + ' / ' + calc.total + (calc.lop ? ' (LOP ' + calc.lop + ')' : '');
    var metaPairs = [
      ['Employee', emp.name],
      ['Slip Period', HR.monthLabel(ym)],
      ['Employee ID', emp.empId],
      ['Joining Date', emp.joinDate ? HR.fmtDate(emp.joinDate) : ''],
      ['Designation', emp.designation],
      ['Department', emp.department],
      ['Bank', emp.bank],
      ['Account / IBAN', emp.account],
      ['Phone', emp.phone],
      ['Days (Paid / Total)', daysText]
    ].filter(function (pr) { return pr[1] !== '' && pr[1] != null; });
    var metaRows = '';
    for (var mi = 0; mi < metaPairs.length; mi += 2) {
      var pa = metaPairs[mi], pb = metaPairs[mi + 1];
      metaRows += '<tr><td class="ml">' + pa[0] + '</td><td class="val">' + esc(pa[1]) + '</td>'
        + '<td class="ml">' + (pb ? pb[0] : '') + '</td><td class="val">' + (pb ? esc(pb[1]) : '') + '</td></tr>';
    }
    var meta = '<table class="slip-meta">' + metaRows + '</table>';
    function rowsTable(title, items, totLabel, total) {
      var body = '';
      if (!items.length) body = '<tr><td>—</td><td class="num">—</td></tr>';
      items.forEach(function (it) { body += '<tr><td>' + esc(it.label) + '</td><td class="num">' + HR.fmt(it.amount) + '</td></tr>'; });
      return '<table class="slip-t"><thead><tr><th>' + title + '</th><th class="num">' + esc(cur) + '</th></tr></thead><tbody>' + body
        + '<tr class="tot"><td>' + totLabel + '</td><td class="num">' + HR.fmt(total) + '</td></tr></tbody></table>';
    }
    return '<div class="slip">'
      + '<div class="slip-head">' + logoHtml
      + '<div class="slip-co"><div class="slip-co-name serif">' + esc(c.name) + '</div>'
      + (c.tagline ? '<div class="slip-co-tag">' + esc(c.tagline) + '</div>' : '')
      + '<div class="slip-co-addr">' + [c.address, c.pobox ? 'P.O. Box ' + c.pobox : '', c.city, c.country].filter(Boolean).map(esc).join(', ') + '</div>'
      + (contact ? '<div class="slip-co-contact">' + contact + '</div>' : '')
      + '</div>' + trn + '</div>'
      + '<div class="slip-title">Salary Slip &nbsp;·&nbsp; ' + HR.monthLabel(ym) + '</div>'
      + meta
      + '<div class="slip-cols">'
      + rowsTable('Earnings', calc.earnItems, 'Total Earnings', calc.gross)
      + (calc.dedItems.length ? rowsTable('Deductions', calc.dedItems, 'Total Deductions', calc.dedTotal) : '')
      + '</div>'
      + '<div class="slip-net"><div><div class="microlabel">Net Payable</div><div class="slip-net-amt">' + esc(cur) + ' ' + HR.fmt(calc.net) + '</div></div>'
      + '<div class="slip-words"><span class="microlabel">Amount in words</span>' + esc(HR.numToWords(calc.net) + ' Only') + '</div></div>'
      + (calc.note ? '<div class="slip-note">' + esc(calc.note) + '</div>' : '')
      + (c.slipNote ? '<div class="slip-foot">' + esc(c.slipNote) + '</div>' : '')
      + '<div class="slip-sign"><div>Employee Signature</div><div>Authorized Signatory</div></div>'
      + '</div>';
  }

  function renderSlips() {
    var emps = S().employees;
    if (!emps.length) {
      $('#view-slips').innerHTML = '<div class="card">' + emptyBox('Add employees first — salary slips are generated automatically from salary structure and attendance.',
        '<button class="btn btn-primary" data-action="add-employee">' + icon('plus', 16) + ' Add Employee</button>') + '</div>';
      return;
    }
    var ym = S().ui.month;
    if (!slipEmpId || !HR.empById(slipEmpId)) slipEmpId = emps[0].id;
    var emp = HR.empById(slipEmpId);
    var calc = HR.calcSlip(emp, ym);
    var cur = S().company.currency;
    var opts = emps.map(function (e) {
      return '<option value="' + e.id + '"' + (e.id === emp.id ? ' selected' : '') + '>' + esc(e.empId) + ' — ' + esc(e.name) + '</option>';
    }).join('');
    var payroll = HR.payrollSummary(ym);
    var payRows = '';
    payroll.forEach(function (r) {
      payRows += '<tr><td><div class="emp-cell">' + avatar(r.emp) + '<span class="emp-name">' + esc(r.emp.name) + '</span></div></td>'
        + '<td>' + r.calc.paid + ' / ' + r.calc.total + '</td>'
        + '<td class="num">' + HR.fmt(r.calc.gross) + '</td>'
        + '<td class="num">' + HR.fmt(r.calc.dedTotal) + '</td>'
        + '<td class="num strong">' + HR.fmt(r.calc.net) + '</td></tr>';
    });
    var totNet = payroll.reduce(function (a, r) { return a + r.calc.net; }, 0);

    $('#view-slips').innerHTML =
      '<div class="card">'
      + '<div class="toolbar wrap">'
      + '<div class="slip-nav">'
      + '<button class="btn btn-sm btn-ghost" data-action="slip-prev" title="Previous employee">' + icon('chevL', 16) + '</button>'
      + '<select id="slipEmpSelect">' + opts + '</select>'
      + '<button class="btn btn-sm btn-ghost" data-action="slip-next" title="Next employee">' + icon('chevR', 16) + '</button>'
      + '</div>'
      + '<div class="toolbar-actions">'
      + '<button class="btn btn-ghost" data-action="edit-slip">' + icon('edit', 16) + ' Edit Slip</button>'
      + '<button class="btn btn-primary" data-action="download-pdf">' + icon('download', 16) + ' Download PDF</button>'
      + '<button class="btn btn-ghost" data-action="print-slip">' + icon('printer', 16) + ' Print</button>'
      + '</div></div>'
      + '<p class="hint">' + icon('clock', 14) + ' Slip for <strong>&nbsp;' + HR.monthLabel(ym) + '</strong> — LOP days (' + (S().settings.lopStatuses.join(' + ') || 'none') + ') reduce earnings proportionally. Use “Edit Slip” for monthly bonuses, overtime, fines or a note.</p>'
      + '</div>'
      + '<div class="slip-paper" id="slipPaper">' + slipHTML(emp, calc, ym) + '</div>'
      + '<div class="card">'
      + '<div class="card-head"><h3>Payroll Summary — ' + HR.monthLabel(ym) + '</h3>'
      + '<div class="toolbar-actions">'
      + '<button class="btn btn-sm btn-ghost" data-action="export-csv">' + icon('download', 15) + ' CSV</button>'
      + '<button class="btn btn-sm btn-ghost" data-action="export-wps">' + icon('download', 15) + ' WPS Bank Sheet</button>'
      + '<button class="btn btn-sm btn-ghost" data-action="print-all">' + icon('printer', 15) + ' Print All</button>'
      + '<button class="btn btn-sm btn-primary" data-action="pdf-all">' + icon('download', 15) + ' All Slips PDF</button>'
      + '</div></div>'
      + '<table class="tbl"><thead><tr><th>Employee</th><th>Paid / Total</th><th class="num">Gross (' + esc(cur) + ')</th><th class="num">Deductions</th><th class="num">Net Payable</th></tr></thead><tbody>' + payRows + '</tbody>'
      + '<tfoot><tr><td colspan="4" class="strong">Total Net Payable</td><td class="num strong">' + HR.fmt(totNet) + '</td></tr></tfoot></table>'
      + '</div>';
    $('#slipEmpSelect').addEventListener('change', function (e) { slipEmpId = e.target.value; renderSlips(); });
  }
  function stepSlip(dir) {
    var emps = S().employees;
    if (!emps.length) return;
    var idx = emps.findIndex(function (e) { return e.id === slipEmpId; });
    idx = (idx + dir + emps.length) % emps.length;
    slipEmpId = emps[idx].id;
    renderSlips();
  }
  function openAdj() {
    var emp = HR.empById(slipEmpId);
    if (!emp) return;
    adjEmpId = emp.id; adjYm = S().ui.month;
    adjTemp = JSON.parse(JSON.stringify(HR.getAdjust(adjYm, emp.id)));
    adjTemp.items = adjTemp.items || [];
    renderAdjBody();
    $('#adjModal').hidden = false;
  }
  function adjRow(i) {
    var it = adjTemp.items[i];
    return '<div class="comp-row adj-row">'
      + '<select class="adj-type"><option value="earning"' + (it.type === 'earning' ? ' selected' : '') + '>Earning +</option><option value="deduction"' + (it.type === 'deduction' ? ' selected' : '') + '>Deduction −</option></select>'
      + '<input type="text" class="adj-label" placeholder="Label (e.g. Overtime, Bonus, Fine)" value="' + esc(it.label) + '">'
      + '<input type="number" class="adj-amt" min="0" step="any" placeholder="Amount" value="' + esc(it.amount) + '">'
      + '<button type="button" class="icon-btn danger" data-action="remove-adj" data-idx="' + i + '">' + icon('trash', 14) + '</button>'
      + '</div>';
  }
  function renderAdjBody() {
    var emp = HR.empById(adjEmpId);
    $('#adjTitle').textContent = 'Edit Slip — ' + (emp ? emp.name : '') + ' (' + HR.monthLabel(adjYm) + ')';
    $('#adjBody').innerHTML =
      '<p class="hint" style="margin-bottom:10px">' + icon('clock', 14) + ' These one-time items apply <strong>&nbsp;only to this month</strong> — base salary is not changed.</p>'
      + (adjTemp.items.length ? adjTemp.items.map(function (_, i) { return adjRow(i); }).join('') : '<div class="comp-none">No extra items this month.</div>')
      + '<button type="button" class="btn btn-sm btn-ghost" data-action="add-adj" style="margin-top:10px">' + icon('plus', 15) + ' Add Item</button>'
      + '<label class="lock-label" style="margin-top:16px;display:block">Note on slip (optional)</label>'
      + '<textarea id="adjNote" rows="2" placeholder="e.g. Advance of AED 300 recovered this month">' + esc(adjTemp.note) + '</textarea>';
  }
  function saveAdj() {
    var items = $$('#adjBody .adj-row').map(function (r) {
      return { type: $('.adj-type', r).value, label: $('.adj-label', r).value.trim(), amount: parseFloat($('.adj-amt', r).value) || 0 };
    });
    HR.setAdjust(adjYm, adjEmpId, { items: items, note: $('#adjNote').value.trim() });
    $('#adjModal').hidden = true;
    toast('Slip updated');
    renderSlips();
  }

  /* ================= REPORT ENGINE ================= */
  function companyHeader(c) {
    var contact = [c.phone, c.email].filter(Boolean).map(esc).join(' · ');
    var addr = [c.address, c.pobox ? 'P.O. Box ' + c.pobox : '', c.city, c.country].filter(Boolean).map(esc).join(', ');
    return '<div class="rpt-head">' + (c.logo ? '<img class="rpt-logo" src="' + c.logo + '" alt="">' : '<div class="rpt-logo-tile">' + esc(HR.initials(c.name)) + '</div>')
      + '<div class="rpt-co"><div class="rpt-co-name serif">' + esc(c.name) + '</div>'
      + '<div class="rpt-co-sub">' + addr + (contact ? ' — ' + contact : '') + '</div>'
      + (c.trn ? '<div class="rpt-co-sub">TRN: ' + esc(c.trn) + '</div>' : '') + '</div></div>';
  }
  function reportHTML(title, subtitle, bodyHTML, signBlock) {
    var c = S().company;
    return '<div class="rpt-page"><div class="rpt">'
      + companyHeader(c)
      + '<div class="rpt-title">' + esc(title) + (subtitle ? '<span class="rpt-sub">' + esc(subtitle) + '</span>' : '') + '</div>'
      + bodyHTML
      + '<div class="rpt-foot">Generated on ' + HR.fmtDate(HR.todayStr()) + ' · ' + esc(c.name) + ' — HR & Payroll System</div>'
      + (signBlock || '')
      + '</div></div>';
  }
  function rptTable(headers, rows, totalsRow) {
    var h = '<table class="rpt-t"><thead><tr>' + headers.map(function (x) {
      return '<th' + (/num/.test(x) ? ' class="num"' : '') + '>' + esc(x.replace(/num:/, '')) + '</th>';
    }).join('') + '</tr></thead><tbody>';
    h += rows.map(function (r) {
      return '<tr>' + r.map(function (cell) {
        var cls = /^num:/.test(cell) ? ' class="num"' : '';
        return '<td' + cls + '>' + esc(String(cell).replace(/^num:/, '')) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    if (totalsRow) h += '<tfoot><tr>' + totalsRow.map(function (cell) {
      var cls = /^num:/.test(cell) ? ' class="num"' : '';
      return '<td' + cls + '>' + esc(String(cell).replace(/^num:/, '')) + '</td>';
    }).join('') + '</tr></tfoot>';
    return h + '</tbody></table>';
  }
  function runReport(html, filename) {
    if (!window.html2pdf) { printHTML(html); return; }
    var holder = $('#bulk-export');
    holder.innerHTML = html;
    toast('Generating PDF...');
    html2pdf().set({
      margin: 8,
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] }
    }).from(holder.firstChild).save()
      .then(function () { holder.innerHTML = ''; toast('PDF downloaded'); })
      .catch(function () { holder.innerHTML = ''; printHTML(html); });
  }
  function printHTML(html) {
    $('#print-area').innerHTML = html;
    window.print();
    $('#print-area').innerHTML = '';
  }
  function requireEmps() {
    if (!S().employees.length) { toast('Add employees first'); return false; }
    return true;
  }

  /* ---------- individual reports ---------- */
  function repDirectory() {
    if (!requireEmps()) return;
    var emps = S().employees;
    function any(key) { return emps.some(function (e) { return String(e[key] || '').trim() !== ''; }); }
    var cols = [
      { h: 'ID', v: function (e) { return e.empId; } },
      { h: 'Name', v: function (e) { return e.name; } },
      { h: 'Designation', key: 'designation' },
      { h: 'Department', key: 'department' },
      { h: 'Joined', key: 'joinDate', fmt: HR.fmtDate },
      { h: 'Contract', key: 'contract' },
      { h: 'Nationality', key: 'nationality' },
      { h: 'Phone', key: 'phone' },
      { h: 'Email', key: 'email' },
      { h: 'Emirates ID', key: 'eid' },
      { h: 'EID Expiry', key: 'eidExpiry', fmt: HR.fmtDate },
      { h: 'Passport', key: 'passport' },
      { h: 'Passport Expiry', key: 'passportExpiry', fmt: HR.fmtDate },
      { h: 'Visa Expiry', key: 'visaExpiry', fmt: HR.fmtDate }
    ].filter(function (cd) { return cd.key === undefined || any(cd.key); });
    var rows = emps.map(function (e) {
      return cols.map(function (cd) {
        if (cd.v) return cd.v(e);
        var v = cd.fmt ? cd.fmt(e[cd.key]) : e[cd.key];
        return v == null ? '' : String(v);
      });
    });
    var body = rptTable(cols.map(function (cd) { return cd.h; }), rows);
    runReport(reportHTML('Employee Directory', emps.length + ' employees', body), 'EmployeeDirectory-' + HR.todayStr() + '.pdf');
  }
  function repAttendance() {
    if (!requireEmps()) return;
    var ym = S().ui.month;
    var emps = S().employees;
    var statusCols = ['Y'].concat(['P', 'U', 'N', 'H'].filter(function (k) {
      return emps.some(function (e) { return HR.monthTotals(e.id, ym)[k] > 0; });
    }));
    var LEG = { Y: 'Attended', P: 'Sick/PTO', U: 'Unpaid', N: 'No-Show', H: 'Holiday' };
    var rows = emps.map(function (e) {
      var t = HR.monthTotals(e.id, ym);
      return [e.empId, e.name].concat(statusCols.map(function (k) { return 'num:' + t[k]; })).concat([String(t.marked), 'num:' + t.attPct + '%']);
    });
    var g = HR.monthGrandTotals(ym);
    var hol = HR.holidaysInMonth(ym);
    var holHTML = hol.length ? '<p class="rpt-note"><b>Holidays:</b> ' + hol.map(function (h) { return HR.fmtDate(h.date) + ' (' + esc(h.name) + ')'; }).join(' · ') + '</p>' : '';
    var totals = ['—', 'TOTAL'].concat(statusCols.map(function (k) { return 'num:' + g[k]; })).concat(['—', 'num:' + g.attPct + '%']);
    var body = rptTable(['ID', 'Employee'].concat(statusCols.map(function (k) { return 'num:' + k; })).concat(['num:Marked', 'num:Att %']), rows, totals)
      + '<p class="rpt-note">' + statusCols.map(function (k) { return k + ' = ' + LEG[k]; }).join(' · ')
      + '. Attendance counted on ' + g.total + ' days × ' + g.employees + ' employees.</p>' + holHTML;
    runReport(reportHTML('Monthly Attendance Report', HR.monthLabel(ym), body), 'AttendanceReport-' + ym + '.pdf');
  }
  function repPayroll() {
    if (!requireEmps()) return;
    var ym = S().ui.month;
    var cur = S().company.currency;
    var ps = HR.payrollSummary(ym);
    var anyDed = ps.some(function (r) { return r.calc.dedTotal > 0; });
    var rows = ps.map(function (r) {
      var row = [r.emp.empId, r.emp.name, r.calc.paid + ' / ' + r.calc.total, 'num:' + HR.fmt(r.calc.gross)];
      if (anyDed) row.push('num:' + HR.fmt(r.calc.dedTotal));
      row.push('num:' + HR.fmt(r.calc.net));
      return row;
    });
    var totNet = ps.reduce(function (a, r) { return a + r.calc.net; }, 0);
    var totGross = ps.reduce(function (a, r) { return a + r.calc.gross; }, 0);
    var totDed = ps.reduce(function (a, r) { return a + r.calc.dedTotal; }, 0);
    var heads = ['ID', 'Employee', 'Paid / Total', 'num:Gross (' + cur + ')'];
    var tRow = ['—', 'TOTAL', '—', 'num:' + HR.fmt(totGross)];
    if (anyDed) { heads.push('num:Deductions'); tRow.push('num:' + HR.fmt(totDed)); }
    heads.push('num:Net Payable');
    tRow.push('num:' + HR.fmt(totNet));
    var body = rptTable(heads, rows, tRow);
    var sign = '<div class="rpt-sign"><div>Prepared By</div><div>Checked By</div><div>Approved By</div></div>';
    runReport(reportHTML('Monthly Payroll Report', HR.monthLabel(ym), body, sign), 'PayrollReport-' + ym + '.pdf');
  }
  function repLeaves() {
    var ym = S().ui.month;
    var leaves = HR.leavesInMonth(ym);
    if (!leaves.length) { toast('No leaves recorded in ' + HR.monthLabel(ym)); return; }
    var anyReason = leaves.some(function (l) { return String(l.reason || '').trim() !== ''; });
    var heads = ['ID', 'Employee', 'Type', 'From', 'To', 'num:Days', 'Paid?'];
    if (anyReason) heads.push('Reason');
    var rows = leaves.map(function (l) {
      var emp = HR.empById(l.empId);
      var row = [emp ? emp.empId : '—', emp ? emp.name : '—', l.type, HR.fmtDate(l.from), HR.fmtDate(l.to), 'num:' + l.days, l.paid ? 'Paid' : 'Unpaid'];
      if (anyReason) row.push(l.reason || '');
      return row;
    });
    var body = rptTable(heads, rows);
    runReport(reportHTML('Leave Report', HR.monthLabel(ym), body), 'LeaveReport-' + ym + '.pdf');
  }

  /* ---------- CSV exports ---------- */
  function exportEmployeesCSV() {
    var rows = [['Employee ID', 'Name', 'Designation', 'Department', 'Joining Date', 'Contract', 'Nationality', 'Phone', 'Email', 'Emirates ID', 'EID Expiry', 'Passport', 'Passport Expiry', 'Visa Expiry', 'Bank', 'Account', 'Monthly Gross', 'Notes']];
    S().employees.forEach(function (e) {
      rows.push([e.empId, e.name, e.designation, e.department, e.joinDate, e.contract, e.nationality, e.phone, e.email, e.eid, e.eidExpiry, e.passport, e.passportExpiry, e.visaExpiry, e.bank, e.account, grossOf(e), e.notes]);
    });
    downloadText(toCSV(rows), 'employees-' + HR.todayStr() + '.csv', 'text/csv');
    toast('Employees CSV downloaded');
  }
  function exportAttendanceCSV() {
    var ym = S().ui.month;
    var dim = HR.daysInMonth(ym);
    var rows = [['Employee ID', 'Name']];
    for (var d = 1; d <= dim; d++) rows[0].push(d);
    rows[0].push('Y', 'P', 'U', 'N', 'H', 'Att %');
    S().employees.forEach(function (e) {
      var r = [e.empId, e.name];
      var t = HR.monthTotals(e.id, ym);
      for (var d2 = 1; d2 <= dim; d2++) r.push(HR.getStatus(e.id, ym, d2));
      r.push(t.Y, t.P, t.U, t.N, t.H, t.attPct + '%');
      rows.push(r);
    });
    downloadText(toCSV(rows), 'attendance-' + ym + '.csv', 'text/csv');
    toast('Attendance CSV downloaded');
  }
  function exportPayrollCSV() {
    var ym = S().ui.month;
    var rows = [['Employee ID', 'Name', 'Designation', 'Department', 'Total Days', 'LOP', 'Paid Days', 'Earnings', 'Deductions', 'Net Payable']];
    HR.payrollSummary(ym).forEach(function (r) {
      rows.push([r.emp.empId, r.emp.name, r.emp.designation, r.emp.department, r.calc.total, r.calc.lop, r.calc.paid, r.calc.gross, r.calc.dedTotal, r.calc.net]);
    });
    downloadText(toCSV(rows), 'payroll-' + ym + '.csv', 'text/csv');
    toast('Payroll CSV downloaded');
  }
  function exportWPS() {
    var ym = S().ui.month;
    var c = S().company;
    var rows = [['Employee ID', 'Employee Name', 'Bank Name', 'Account / IBAN', 'Currency', 'Salary Month', 'Net Salary', 'Payment Status']];
    HR.payrollSummary(ym).forEach(function (r) {
      rows.push([r.emp.empId, r.emp.name, r.emp.bank || '', r.emp.account || '', c.currency, ym, r.calc.net, 'PENDING']);
    });
    downloadText(toCSV(rows), 'wps-' + ym + '.csv', 'text/csv');
    toast('WPS bank sheet downloaded');
  }
  function exportLeavesCSV() {
    var ym = S().ui.month;
    var rows = [['Employee ID', 'Employee', 'Type', 'From', 'To', 'Days', 'Paid?', 'Reason']];
    HR.leavesInMonth(ym).forEach(function (l) {
      var emp = HR.empById(l.empId);
      rows.push([emp ? emp.empId : '', emp ? emp.name : '', l.type, l.from, l.to, l.days, l.paid ? 'Paid' : 'Unpaid', l.reason]);
    });
    downloadText(toCSV(rows), 'leaves-' + ym + '.csv', 'text/csv');
    toast('Leaves CSV downloaded');
  }

  /* ---------- print/pdf helpers ---------- */
  function printSlip() {
    var emp = HR.empById(slipEmpId);
    if (!emp) return;
    printHTML('<div class="rpt-page">' + slipHTML(emp, HR.calcSlip(emp, S().ui.month), S().ui.month) + '</div>');
  }
  function printAll() {
    if (!requireEmps()) return;
    var ym = S().ui.month;
    var html = '';
    S().employees.forEach(function (emp) { html += '<div class="rpt-page">' + slipHTML(emp, HR.calcSlip(emp, ym), ym) + '</div>'; });
    printHTML(html);
  }
  function pdfAll() {
    if (!requireEmps()) return;
    var ym = S().ui.month;
    if (!window.html2pdf) { printAll(); return; }
    var holder = $('#bulk-export');
    var html = '';
    S().employees.forEach(function (emp) { html += '<div class="rpt-page">' + slipHTML(emp, HR.calcSlip(emp, ym), ym) + '</div>'; });
    holder.innerHTML = '<div id="bulkBody">' + html + '</div>';
    var opt = {
      margin: 8,
      filename: 'SalarySlips-All-' + ym + '.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'], before: '.rpt-page' }
    };
    toast('Generating PDF (' + S().employees.length + ' slips)...');
    html2pdf().set(opt).from($('#bulkBody')).save()
      .then(function () { holder.innerHTML = ''; toast('PDF downloaded'); })
      .catch(function () { holder.innerHTML = ''; printAll(); });
  }
  function downloadPDF() {
    var emp = HR.empById(slipEmpId);
    if (!emp) return;
    var ym = S().ui.month;
    if (!window.html2pdf) { printSlip(); return; }
    var opt = {
      margin: 8,
      filename: 'SalarySlip-' + emp.empId + '-' + ym + '.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    toast('Generating PDF...');
    html2pdf().set(opt).from($('#slipPaper')).save()
      .then(function () { toast('PDF downloaded'); })
      .catch(function () { printSlip(); });
  }

  /* ================= reports view ================= */
  function repCard(ic, title, desc, actions) {
    return '<div class="rep-card"><div class="rep-ic">' + icon(ic, 22) + '</div><div class="rep-info"><h4>' + title + '</h4><p>' + desc + '</p><div class="toolbar-actions">' + actions + '</div></div></div>';
  }
  function renderReports() {
    var ym = S().ui.month;
    var hasEmps = S().employees.length > 0;
    $('#view-reports').innerHTML =
      '<div class="card"><div class="card-head"><h3>Generate Reports</h3><span class="microlabel">period: ' + HR.monthLabel(ym) + ' (change top-right)</span></div>'
      + '<div class="rep-grid">'
      + repCard('users', 'Employee Directory', 'Complete staff list with designation, department, contact, Emirates ID and expiry.',
        '<button class="btn btn-sm btn-primary" data-action="rep-directory">' + icon('download', 14) + ' PDF</button>'
        + '<button class="btn btn-sm btn-ghost" data-action="csv-employees">' + icon('download', 14) + ' CSV</button>')
      + repCard('calendar', 'Attendance Report', 'Per-employee monthly summary (Y/P/U/N/H, attendance %) with holidays list.',
        '<button class="btn btn-sm btn-primary" data-action="rep-attendance">' + icon('download', 14) + ' PDF</button>'
        + '<button class="btn btn-sm btn-ghost" data-action="csv-attendance">' + icon('download', 14) + ' CSV</button>')
      + repCard('file', 'Payroll Report', 'Monthly payroll register with gross, deductions, net and approval signatures.',
        '<button class="btn btn-sm btn-primary" data-action="rep-payroll">' + icon('download', 14) + ' PDF</button>'
        + '<button class="btn btn-sm btn-ghost" data-action="export-csv">' + icon('download', 14) + ' CSV</button>'
        + '<button class="btn btn-sm btn-ghost" data-action="export-wps">' + icon('download', 14) + ' WPS Sheet</button>')
      + repCard('clock', 'Leave Report', 'All leaves recorded for the selected month with type, dates and paid status.',
        '<button class="btn btn-sm btn-primary" data-action="rep-leaves">' + icon('download', 14) + ' PDF</button>'
        + '<button class="btn btn-sm btn-ghost" data-action="csv-leaves">' + icon('download', 14) + ' CSV</button>')
      + repCard('printer', 'Salary Slips — All Employees', 'One PDF containing every employee’s payslip for the month, page by page.',
        '<button class="btn btn-sm btn-primary" data-action="pdf-all">' + icon('download', 14) + ' All Slips PDF</button>'
        + '<button class="btn btn-sm btn-ghost" data-action="print-all">' + icon('printer', 14) + ' Print All</button>')
      + repCard('save', 'Full Data Backup', 'Complete JSON backup — employees, attendance, leaves, holidays, slips, settings.',
        '<button class="btn btn-sm btn-primary" data-action="export-backup">' + icon('download', 14) + ' Download</button>')
      + '</div>'
      + (hasEmps ? '' : '<p class="hint">Add employees first to generate reports.</p>')
      + '</div>';
  }

  /* ================= settings ================= */
  function field(label, name, value) {
    return '<label>' + label + '<input type="text" name="' + name + '" id="' + name + '" value="' + esc(value) + '"></label>';
  }
  function renderSettings() {
    var c = S().company, st = S().settings;
    var pr = st.payrules;
    var payrulesCard =
      '<form id="payrulesForm"><div class="card"><div class="card-head"><h3>Shift Timings &amp; Overtime Rules</h3></div>'
      + '<p class="hint" style="margin-bottom:12px">Per your company formula — drives automatic salary calculation. Permanent staff get fixed monthly + overtime; hourly / temporary staff are paid by actual hours × agreed rate.</p>'
      + '<div class="form-grid">'
      + field('Shift Start', 'shiftStart', pr.shiftStart)
      + field('Shift End', 'shiftEnd', pr.shiftEnd)
      + field('Break Allowance (hrs)', 'breakHrs', pr.breakHrs)
      + field('Unpaid Break (hrs)', 'unpaidBreakHrs', pr.unpaidBreakHrs)
      + field('Standard Paid Hours / day', 'stdHours', pr.stdHours)
      + field('No-Food / Ticket Hours', 'noFoodHours', pr.noFoodHours)
      + field('Normal OT Multiplier', 'otMult', pr.otMult)
      + field('Holiday OT Multiplier', 'holOTMult', pr.holOTMult)
      + field('Grace After Shift (mins)', 'graceMins', pr.graceMins)
      + '</div><button class="btn btn-primary" type="submit">' + icon('save', 16) + ' Save OT Rules</button></div></form>';
    var fbCfg = (window.HRCloud && HRCloud.savedCfg()) ? JSON.stringify(HRCloud.savedCfg(), null, 2)
      : (window.HRCloud && HRCloud.defaultConfig) ? JSON.stringify(HRCloud.defaultConfig(), null, 2) : '';
    var cloudCard =
      '<div class="card"><div class="card-head"><h3>Cloud Sync (Firebase)</h3></div>'
      + '<p class="hint" style="margin-bottom:12px">Optional. Paste your <b>firebaseConfig</b> (Firebase console → Project Settings → Your apps → SDK setup) and sign in with Email/Password (enable it in Firebase Authentication). Your data also stays safe in this browser.</p>'
      + '<p class="hint" style="margin-bottom:12px;color:var(--amber-deep)">Firestore rule required: <code>allow read, write: if request.auth != null;</code> (else sync is blocked).</p>'
      + '<label class="lock-label">firebaseConfig (JSON)</label>'
      + '<textarea id="fbConfig" rows="5" placeholder=\'{"apiKey":"...","authDomain":"...","projectId":"..."}\'>' + esc(fbCfg) + '</textarea>'
      + '<div class="form-grid" style="margin-top:10px">'
      + field('Account Email', 'fbEmail', (window.HRCloud && HRCloud.userEmail()) || '')
      + '<label>Account Password<input type="password" id="fbPass" autocomplete="current-password" placeholder="Firebase account password"></label>'
      + '</div>'
      + '<div class="toolbar-actions" style="margin-top:12px">'
      + '<button class="btn btn-primary" data-action="cloud-connect">' + icon('cloud', 16) + ' Connect &amp; Sign In</button>'
      + '<button class="btn btn-ghost" data-action="cloud-push">' + icon('upload', 16) + ' Upload</button>'
      + '<button class="btn btn-ghost" data-action="cloud-pull">' + icon('download', 16) + ' Download</button>'
      + '<button class="btn btn-ghost danger-ghost" data-action="cloud-disconnect">' + icon('x', 16) + ' Disconnect</button>'
      + '</div>'
      + '<div id="cloudStatus" class="cloud-status">Not connected</div></div>';
    var lopChecks = ['Y', 'P', 'U', 'N', 'H'].map(function (k) {
      return '<label class="check-inline"><input type="checkbox" name="lop" value="' + k + '"' + (st.lopStatuses.indexOf(k) > -1 ? ' checked' : '') + '> <span class="legend-box st-' + k + '">' + k + '</span> ' + STATUS_META[k] + '</label>';
    }).join('');
    var wdOpts = WEEKDAYS.map(function (w, i) {
      return '<option value="' + i + '"' + (+st.weekendDay === i ? ' selected' : '') + '>' + w + 's</option>';
    }).join('') + '<option value="none"' + (st.weekendDay === 'none' ? ' selected' : '') + '>No weekly off</option>';

    $('#view-settings').innerHTML =
      '<div class="grid-2">'
      + '<div class="card"><div class="card-head"><h3>Company Profile</h3></div>'
      + '<form id="companyForm"><div class="form-grid">'
      + field('Company Name *', 'name', c.name)
      + field('Tagline', 'tagline', c.tagline)
      + field('Established (Year)', 'established', c.established)
      + field('Currency (AED / SAR / ₹ ...)', 'currency', c.currency)
      + field('Address', 'address', c.address)
      + field('P.O. Box', 'pobox', c.pobox)
      + field('City', 'city', c.city)
      + field('Country', 'country', c.country)
      + field('Phone', 'phone', c.phone)
      + field('Phone 2', 'phone2', c.phone2)
      + field('Email', 'email', c.email)
      + field('Website', 'website', c.website)
      + field('Instagram', 'instagram', c.instagram)
      + field('TRN / License No.', 'trn', c.trn)
      + '<label class="full">About the Company<textarea name="about" rows="3">' + esc(c.about) + '</textarea></label>'
      + '<label class="full">Slip Footer Note<textarea name="slipNote" rows="2">' + esc(c.slipNote) + '</textarea></label>'
      + '</div><button class="btn btn-primary" type="submit">' + icon('save', 16) + ' Save Profile</button></form></div>'
      + '<div class="card"><div class="card-head"><h3>Company Logo</h3></div>'
      + '<div class="logo-box">' + (c.logo ? '<img src="' + c.logo + '" alt="Company logo">' : '<div class="logo-placeholder">' + icon('image', 40) + '<span>No logo uploaded</span></div>') + '</div>'
      + '<div class="toolbar-actions">'
      + '<label class="btn btn-primary" for="logoInput">' + icon('upload', 16) + ' Upload Logo</label>'
      + (c.logo ? '<button class="btn btn-ghost danger-ghost" data-action="remove-logo">' + icon('trash', 16) + ' Remove</button>' : '')
      + '</div>'
      + '<input type="file" id="logoInput" accept="image/*" hidden>'
      + '<p class="hint" style="margin-top:12px">PNG / JPG. Auto-resized. Shows in sidebar, lock screen, slips & all report PDFs.</p>'
      + '<div class="card-head" style="margin-top:22px"><h3>Security — Password</h3></div>'
      + '<form id="passForm"><div class="form-grid">'
      + '<label class="full">Current password<input type="password" name="cur" autocomplete="current-password"></label>'
      + '<label>New password<input type="password" name="nw" autocomplete="new-password"></label>'
      + '<label>Confirm new<input type="password" name="nw2" autocomplete="new-password"></label>'
      + '<label class="full">Password hint<input type="text" name="hint" value="' + esc(HR.getPassHint()) + '"></label>'
      + '</div><button class="btn btn-primary" type="submit">' + icon('lock', 16) + ' Update Password</button></form>'
      + '</div>'
      + '</div>'
      + '<div class="grid-2">'
      + '<div class="card"><div class="card-head"><h3>Payroll Rules</h3></div>'
      + '<p class="hint" style="margin-bottom:10px">Statuses that count as <strong>LOP</strong> (salary reduced proportionally):</p>'
      + '<div class="check-col">' + lopChecks + '</div>'
      + '<label class="check-inline" style="margin-top:12px"><input type="checkbox" id="holPaid"' + (st.holidayPaid ? ' checked' : '') + '> Holidays (H) count towards attendance %</label>'
      + '<div class="form-field" style="margin-top:14px;max-width:260px">Weekly off day<select id="weekendDay">' + wdOpts + '</select></div>'
      + '<div style="margin-top:14px"><button class="btn btn-primary" data-action="save-rules">' + icon('save', 16) + ' Save Rules</button></div>'
      + '</div>'
      + '<div class="card"><div class="card-head"><h3>Data &amp; Backup</h3></div>'
      + '<p class="hint" style="margin-bottom:14px">All data lives in this browser. Export a backup regularly — it contains everything (employees, attendance, leaves, holidays, slips, logo, settings). Import it on any device to restore.</p>'
      + '<div class="toolbar-actions">'
      + '<button class="btn btn-primary" data-action="export-backup">' + icon('download', 16) + ' Export Backup</button>'
      + '<label class="btn btn-ghost" for="importInput">' + icon('upload', 16) + ' Import Backup</label>'
      + '<button class="btn btn-ghost danger-ghost" data-action="reset-data">' + icon('refresh', 16) + ' Clear All Data</button>'
      + '</div>'
      + '<input type="file" id="importInput" accept="application/json,.json" hidden>'
      + '</div>'
      + '</div>'
      + '<div class="grid-2">'
      + payrulesCard
      + cloudCard
      + '</div>'
      + '<div class="card"><div class="card-head"><h3>About</h3></div>'
      + '<p class="muted">' + esc(c.about || c.tagline || '') + '</p>'
      + '<p class="muted sm" style="margin-top:8px">' + esc(c.name) + ' · Est. ' + esc(c.established || '—') + ' · ' + esc([c.address, c.city, c.country].filter(Boolean).join(', ')) + ' · ' + esc(c.phone) + ' · ' + esc(c.email) + '<br>HR &amp; Payroll System v5.0 · 100% browser-based, works offline, deployable on GitHub Pages.</p></div>';

    $('#companyForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, co = S().company;
      ['name', 'tagline', 'established', 'currency', 'address', 'pobox', 'city', 'country', 'phone', 'phone2', 'email', 'website', 'instagram', 'trn'].forEach(function (k) { co[k] = f.elements[k].value.trim(); });
      co.about = f.elements.about.value.trim();
      co.slipNote = f.elements.slipNote.value.trim();
      co.currency = co.currency || 'AED';
      HR.save(); renderBrand(); toast('Company profile saved');
    });
    $('#passForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      if (HR.hasPass() && !HR.verifyPass(f.elements.cur.value)) { toast('Current password is incorrect'); return; }
      if (f.elements.nw.value.length < 4) { toast('New password must be at least 4 characters'); return; }
      if (f.elements.nw.value !== f.elements.nw2.value) { toast('New passwords do not match'); return; }
      HR.setPass(f.elements.nw.value, f.elements.hint.value.trim());
      toast('Password updated');
      f.reset();
    });
    $('#logoInput').addEventListener('change', function (e) { handleLogoFile(e.target.files[0]); e.target.value = ''; });
    $('#importInput').addEventListener('change', function (e) { handleImport(e.target.files[0]); e.target.value = ''; });
    $('#payrulesForm').addEventListener('submit', function (e) { e.preventDefault(); savePayrules(); });
    if (window.HRCloud) {
      HRCloud.onStatus(function (st, msg) {
        var el = $('#cloudStatus'); if (!el) return;
        el.textContent = msg || (st.connected ? ('Connected — ' + HRCloud.userEmail()) : (st.error || 'Not connected'));
        el.className = 'cloud-status' + (st.connected ? ' ok' : (st.error ? ' err' : ''));
      });
      var cs = $('#cloudStatus');
      cs.textContent = HRCloud.status().connected ? ('Connected — ' + HRCloud.userEmail()) : (HRCloud.status().error || 'Not connected');
    }
  }
  function savePayrules() {
    var pr = S().settings.payrules;
    var map = { shiftStart: 's', shiftEnd: 's', breakHrs: 'n', unpaidBreakHrs: 'n', stdHours: 'n', noFoodHours: 'n', otMult: 'n', holOTMult: 'n', graceMins: 'n' };
    Object.keys(map).forEach(function (k) {
      var v = $('#payrulesForm [name="' + k + '"]').value.trim();
      pr[k] = map[k] === 's' ? v : (parseFloat(v) || 0);
    });
    HR.save();
    toast('Overtime rules saved');
    renderView(currentView);
  }
  function saveRules() {
    var boxes = $$('#view-settings input[name="lop"]');
    var lop = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
    if (!lop.length) { toast('Select at least one LOP status'); return; }
    S().settings.lopStatuses = lop;
    S().settings.holidayPaid = $('#holPaid').checked;
    S().settings.weekendDay = $('#weekendDay').value;
    HR.save();
    toast('Payroll rules saved');
    renderView(currentView);
  }
  function handleLogoFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('Please choose an image file'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var maxW = 320, maxH = 160;
        var scale = Math.min(maxW / img.width, maxH / img.height, 1);
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        S().company.logo = canvas.toDataURL('image/png');
        HR.save(); renderBrand();
        if (currentView === 'settings') renderSettings();
        toast('Logo updated');
      };
      img.onerror = function () { toast('Could not read that image'); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  function handleImport(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        HR.importJSON(reader.result);
        toast('Backup imported — reloading...');
        setTimeout(function () { window.location.reload(); }, 700);
      } catch (err) { toast('Import failed: invalid backup file'); }
    };
    reader.readAsText(file);
  }
  function downloadBackup() {
    downloadText(HR.exportJSON(), 'albowry-hr-backup-' + HR.todayStr() + '.json', 'application/json');
    toast('Backup downloaded');
  }

  /* ================= actions ================= */
  var actions = {
    'goto': function (el) { showView(el.getAttribute('data-view')); },
    'add-employee': function () { openEmpModal(null); },
    'edit-employee': function (el) { openEmpModal(el.getAttribute('data-id')); },
    'delete-employee': function (el) {
      var emp = HR.empById(el.getAttribute('data-id'));
      if (!emp) return;
      askConfirm('Delete Employee', 'Delete "' + emp.name + '"? Their attendance, leaves and slip adjustments will also be removed. Cannot be undone.', function () {
        HR.deleteEmployee(emp.id);
        if (slipEmpId === emp.id) slipEmpId = null;
        toast('Employee deleted');
        renderAll();
      });
    },
    'view-slip': function (el) { slipEmpId = el.getAttribute('data-id'); showView('slips'); },
    'att-cell': function (el) {
      openDayModal(el.getAttribute('data-emp'), +el.getAttribute('data-day'));
    },
    'day-set': function (el) {
      daySt = el.getAttribute('data-st');
      $$('#dayStatusGrid .day-btn').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-st') === daySt); });
      updateDayInfo();
    },
    'save-day': function () { saveDay(); },
    'close-day': function () { closeDay(); },
    'att-mark-all': function () {
      var ym = S().ui.month, dim = HR.daysInMonth(ym);
      var now = new Date();
      var limit = (HR.ymOf(now) === ym) ? now.getDate() : dim;
      S().employees.forEach(function (emp) {
        for (var d = 1; d <= limit; d++) if (!HR.getStatus(emp.id, ym, d)) HR.setStatus(emp.id, ym, d, 'Y');
      });
      toast('Marked present for all unmarked days');
      renderAttendance();
    },
    'att-weekend': function () {
      var ym = S().ui.month, dim = HR.daysInMonth(ym);
      var wd = +S().settings.weekendDay;
      var p = ym.split('-');
      S().employees.forEach(function (emp) {
        for (var d = 1; d <= dim; d++) if (new Date(+p[0], +p[1] - 1, d).getDay() === wd) HR.setStatus(emp.id, ym, d, 'H');
      });
      toast(WEEKDAYS[wd] + 's marked as holidays');
      renderAttendance();
    },
    'att-holidays': function () {
      var ym = S().ui.month;
      var hol = HR.holidaysInMonth(ym);
      if (!hol.length) { toast('No company holidays in ' + HR.monthLabel(ym)); return; }
      S().employees.forEach(function (emp) {
        hol.forEach(function (h) {
          var day = +h.date.split('-')[2];
          HR.setStatus(emp.id, ym, day, 'H');
        });
      });
      toast('Holidays marked H for all employees');
      renderView(currentView);
    },
    'att-clear': function () {
      askConfirm('Clear Month', 'Remove all attendance for ' + HR.monthLabel(S().ui.month) + '? Cannot be undone.', function () {
        delete S().attendance[S().ui.month];
        HR.save();
        toast('Attendance cleared');
        renderAttendance();
      });
    },
    'open-leave': function () { openLeaveModal(); },
    'close-leave': function () { $('#leaveModal').hidden = true; },
    'delete-leave': function (el) {
      var l = HR.leaveById(el.getAttribute('data-id'));
      if (!l) return;
      askConfirm('Delete Leave', 'Remove this leave record? Attendance already marked for those dates will stay — adjust the register manually if needed.', function () {
        HR.deleteLeave(l.id);
        toast('Leave deleted');
        renderLeaves();
      });
    },
    'add-holiday': function () {
      var d = $('#holDate').value, n = $('#holName').value.trim();
      if (!d || !n) { toast('Choose date and enter holiday name'); return; }
      if (HR.addHoliday(d, n)) { toast('Holiday added'); renderLeaves(); }
      else toast('That date already has a holiday');
    },
    'delete-holiday': function (el) { HR.deleteHoliday(el.getAttribute('data-id')); toast('Holiday removed'); renderLeaves(); },
    'hol-mark': function (el) {
      var date = el.getAttribute('data-date');
      var ym = date.slice(0, 7), day = +date.slice(8, 10);
      S().employees.forEach(function (emp) { HR.setStatus(emp.id, ym, day, 'H'); });
      toast('Marked H for all employees on ' + HR.fmtDate(date));
      renderView(currentView);
    },
    'slip-prev': function () { stepSlip(-1); },
    'slip-next': function () { stepSlip(1); },
    'edit-slip': function () { openAdj(); },
    'add-adj': function () { adjTemp.items.push({ type: 'earning', label: '', amount: '' }); renderAdjBody(); },
    'remove-adj': function (el) { adjTemp.items.splice(+el.getAttribute('data-idx'), 1); renderAdjBody(); },
    'save-adj': function () { saveAdj(); },
    'close-adj': function () { $('#adjModal').hidden = true; },
    'print-slip': function () { printSlip(); },
    'print-all': function () { printAll(); },
    'download-pdf': function () { downloadPDF(); },
    'pdf-all': function () { pdfAll(); },
    'rep-directory': function () { repDirectory(); },
    'rep-attendance': function () { repAttendance(); },
    'rep-payroll': function () { repPayroll(); },
    'rep-leaves': function () { repLeaves(); },
    'csv-employees': function () { exportEmployeesCSV(); },
    'csv-attendance': function () { exportAttendanceCSV(); },
    'csv-leaves': function () { exportLeavesCSV(); },
    'export-csv': function () { exportPayrollCSV(); },
    'export-wps': function () { exportWPS(); },
    'export-backup': function () { downloadBackup(); },
    'remove-logo': function () { S().company.logo = null; HR.save(); renderBrand(); renderSettings(); toast('Logo removed'); },
    'save-rules': function () { saveRules(); },
    'save-payrules': function () { savePayrules(); },
    'cloud-connect': function () {
      if (!window.HRCloud) { toast('Cloud module not loaded'); return; }
      var cfg = $('#fbConfig').value.trim();
      var email = ($('#fbEmail') ? $('#fbEmail').value : '').trim();
      var pass = $('#fbPass') ? $('#fbPass').value : '';
      if (!cfg || !email || !pass) { toast('Enter config, email and password'); return; }
      toast('Connecting to cloud...');
      HRCloud.connect(cfg, email, pass)
        .then(function () { toast('Connected — uploading data...'); return HRCloud.push(); })
        .then(function () { toast('Cloud connected & data uploaded'); renderSettings(); })
        .catch(function (err) { toast((err && err.message) || 'Cloud connect failed'); });
    },
    'cloud-disconnect': function () {
      if (!window.HRCloud) return;
      HRCloud.disconnect().then(function () { toast('Disconnected from cloud'); renderSettings(); });
    },
    'cloud-push': function () {
      if (!window.HRCloud || !HRCloud.status().connected) { toast('Connect first'); return; }
      HRCloud.push().then(function () { toast('Uploaded to cloud'); }).catch(function (e) { toast(e.message || 'Upload failed'); });
    },
    'cloud-pull': function () {
      if (!window.HRCloud || !HRCloud.status().connected) { toast('Connect first'); return; }
      HRCloud.pull().then(function () { toast('Downloaded — reloading'); setTimeout(function () { window.location.reload(); }, 600); })
        .catch(function (e) { toast(e.message || 'Download failed'); });
    },
    'reset-data': function () {
      askConfirm('Clear All Data', 'Remove ALL employees, attendance, leaves and slip adjustments? Company profile, holidays and password are kept.', function () {
        HR.resetAll(false);
        slipEmpId = null;
        toast('All data cleared');
        renderAll();
      });
    },
    'add-earning': function () { tempEarn.push({ label: 'Overtime', amount: '' }); renderCompRows(); },
    'add-deduction': function () { tempDed.push({ label: 'Loan', amount: '' }); renderCompRows(); },
    'remove-comp': function (el) {
      var kind = el.getAttribute('data-kind'), idx = +el.getAttribute('data-idx');
      if (kind === 'earn') tempEarn.splice(idx, 1); else tempDed.splice(idx, 1);
      renderCompRows();
    },
    'close-emp-modal': function () { closeEmpModal(); },
    'confirm-yes': function () { var cb = confirmCb; closeConfirm(); if (cb) cb(); },
    'confirm-no': function () { closeConfirm(); }
  };

  /* ================= bindings ================= */
  function bindGlobal() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-action]');
      if (el && actions[el.getAttribute('data-action')]) {
        if (el.tagName === 'A') e.preventDefault();
        actions[el.getAttribute('data-action')](el, e);
      }
    });
    $('#monthPicker').addEventListener('change', function (e) {
      if (!e.target.value) return;
      S().ui.month = e.target.value; HR.save();
      renderView(currentView);
    });
    $('#addEmpBtnTop').addEventListener('click', function () { openEmpModal(null); });
    $('#quickBackup').addEventListener('click', function () { downloadBackup(); });
    $('#logoutBtn').addEventListener('click', logout);
    $('#lockForm').addEventListener('submit', lockSubmit);
    $('#lockForgot').addEventListener('click', lockForgot);
    $('#empForm').addEventListener('submit', saveEmployee);
    $('#empForm').addEventListener('input', updateEmpSummary);
    $('#leaveForm').addEventListener('submit', saveLeave);
    $('#leaveForm').addEventListener('change', function () {
      var f = $('#leaveForm');
      var n = HR.daysBetween(f.elements.from.value, f.elements.to.value);
      $('#leaveDaysInfo').innerHTML = n ? 'Duration: <strong>' + n + ' day(s)</strong>' + (n > 1 ? ' — attendance will be marked for each day' : '') : 'Select dates to see the number of days.';
    });
    $$('.modal-backdrop').forEach(function (m) {
      m.addEventListener('click', function (e) {
        if (e.target === m) {
          m.hidden = true;
          if (m.id === 'empModal') editingId = null;
          if (m.id === 'confirmModal') confirmCb = null;
        }
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeEmpModal(); closeConfirm(); $('#adjModal').hidden = true; $('#leaveModal').hidden = true; }
    });
    $$('[data-icon]').forEach(function (el) { el.innerHTML = icon(el.getAttribute('data-icon'), 18); });
  }

  /* ================= init ================= */
  function init() {
    bindGlobal();
    renderBrand();
    if (window.HRCloud) { try { HRCloud.restore(); } catch (e) {} }
    if (!HR.hasPass()) showLock('setup');
    else if (!sessionActive()) showLock('enter');
    else enterApp();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
