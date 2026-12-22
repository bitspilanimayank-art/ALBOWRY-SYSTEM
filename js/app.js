/* ============================================================
   Al Bowry Carpentry — HR & Payroll Management
   app.js — UI layer: lock, views, editable slips, printing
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
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'
  };
  function icon(name, size) {
    return '<svg class="ic" width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
  }

  var STATUS_META = {
    Y: { full: 'Employee Attended' },
    P: { full: 'Sick / PTO' },
    U: { full: 'Unpaid PTO' },
    N: { full: 'No Show / No Call' },
    H: { full: 'Non-working / Public Holiday' }
  };
  var DEPTS = ['Production', 'Site / Projects', 'Design', 'Installation', 'Exhibition Stands', 'Admin', 'Sales', 'Management'];

  var currentView = 'dashboard';
  var slipEmpId = null;
  var empSearch = '';
  var empDeptFilter = 'All';
  var editingId = null;
  var confirmCb = null;
  var tempEarn = [], tempDed = [];
  var adjTemp = null;
  var adjEmpId = null, adjYm = null;
  var lockMode = 'enter';

  /* ================= helpers ================= */
  function avatar(emp) { return '<span class="avatar">' + esc(HR.initials(emp.name)) + '</span>'; }
  function statusChip(st) {
    if (!st) return '<span class="chip chip-blank">Not marked</span>';
    return '<span class="chip st-' + st + '">' + st + ' · ' + STATUS_META[st].full + '</span>';
  }
  function statCard(ic, label, value, sub) {
    return '<div class="stat-card"><div class="stat-ic">' + icon(ic, 20) + '</div><div><div class="microlabel">' + label + '</div><div class="val">' + value + '</div><div class="sub">' + sub + '</div></div></div>';
  }
  function statLine(label, value) { return '<div class="stat-line"><span>' + label + '</span><b>' + value + '</b></div>'; }
  function fmtDate(iso) { return HR.fmtDate(iso); }
  function emptyBox(msg, cta) {
    return '<div class="empty-box">' + icon('users', 34) + '<p>' + msg + '</p>' + (cta || '') + '</div>';
  }
  function downloadText(text, filename, type) {
    var blob = new Blob([text], { type: type || 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }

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

  /* ================= brand ================= */
  function brandInto(elLogo, elName) {
    var c = S().company;
    if (elName) elName.textContent = c.name;
    if (elLogo) {
      if (c.logo) elLogo.innerHTML = '<img src="' + c.logo + '" alt="">';
      else elLogo.textContent = HR.initials(c.name);
    }
  }
  function renderBrand() {
    brandInto($('#brandLogo'), $('#brandName'));
    brandInto($('#lockLogo'), $('#lockBrand'));
    document.title = S().company.name + ' — HR & Payroll';
  }

  /* ================= lock ================= */
  function sessionActive() {
    try {
      return localStorage.getItem('albowry_remember') === '1' || sessionStorage.getItem('albowry_sess') === '1';
    } catch (e) { return false; }
  }
  function setSession(remember) {
    try {
      if (remember) localStorage.setItem('albowry_remember', '1');
      else sessionStorage.setItem('albowry_sess', '1');
    } catch (e) {}
  }
  function clearSession() {
    try { localStorage.removeItem('albowry_remember'); sessionStorage.removeItem('albowry_sess'); } catch (e) {}
  }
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
    var pw = $('#passEnter').value;
    if (HR.verifyPass(pw)) {
      setSession($('#rememberMe').checked);
      $('#passEnter').value = '';
      enterApp();
    } else {
      lockFail('Incorrect password.');
      var hint = HR.getPassHint();
      if (hint) { $('#lockHint').textContent = 'Hint: ' + hint; $('#lockHint').hidden = false; }
      $('#lockForgot').hidden = false;
    }
  }
  function lockFail(msg) {
    $('#lockHint').textContent = msg;
    $('#lockHint').hidden = false;
    var card = $('.lock-card');
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }
  function lockForgot() {
    askConfirm('Reset Everything?', 'This erases ALL data (employees, attendance, slips) AND the password. Only do this if you are locked out. This cannot be undone.', function () {
      HR.resetAll(true);
      clearSession();
      showLock('setup');
    });
  }
  function logout() {
    clearSession();
    currentView = 'dashboard';
    showLock('enter');
    toast('Signed out — system locked');
  }
  function enterApp() {
    $('#lock').hidden = true;
    $('#app').hidden = false;
    renderBrand();
    syncMonthPicker();
    showView(S().ui.view || 'dashboard');
  }

  /* ================= router ================= */
  var TITLES = {
    dashboard: ['Dashboard', 'Company overview — attendance & payroll at a glance'],
    employees: ['Employees', 'Staff records, salary structure & bank details'],
    attendance: ['Attendance', 'Click any day cell to cycle Y → P → U → N → H'],
    slips: ['Salary Slips', 'Monthly payslips — fully editable, print & PDF'],
    settings: ['Settings', 'Company profile, security, payroll rules & backup']
  };
  function showView(name) {
    currentView = name;
    S().ui.view = name; HR.save();
    $$('.nav-item').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === name); });
    ['dashboard', 'employees', 'attendance', 'slips', 'settings'].forEach(function (v) { $('#view-' + v).hidden = (v !== name); });
    $('#pageTitle').textContent = TITLES[name][0];
    $('#pageSub').textContent = TITLES[name][1];
    renderView(name);
  }
  function renderView(name) {
    if (name === 'dashboard') renderDashboard();
    else if (name === 'employees') renderEmployees();
    else if (name === 'attendance') renderAttendance();
    else if (name === 'slips') renderSlips();
    else if (name === 'settings') renderSettings();
  }
  function renderAll() { renderBrand(); syncMonthPicker(); renderView(currentView); }
  function syncMonthPicker() { $('#monthPicker').value = S().ui.month; }

  /* ================= dashboard ================= */
  function renderDashboard() {
    var ym = S().ui.month;
    var emps = S().employees;
    var ts = HR.todaySummary();
    var gt = HR.monthGrandTotals(ym);
    var payroll = HR.payrollSummary(ym);
    var netTotal = payroll.reduce(function (a, r) { return a + r.calc.net; }, 0);
    var grossTotal = payroll.reduce(function (a, r) { return a + r.calc.gross; }, 0);
    var now = new Date();
    var todayLabel = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    var cards = ''
      + statCard('users', 'Total Employees', emps.length, 'Active staff members')
      + statCard('check', 'Present Today', ts.Y, todayLabel)
      + statCard('x', 'Absent / Leave Today', ts.P + ts.U + ts.N, 'Sick, unpaid or no-show')
      + statCard('file', 'Net Payroll — ' + HR.monthLabel(ym), HR.money(netTotal), 'Gross ' + HR.money(grossTotal));

    if (!emps.length) {
      $('#view-dashboard').innerHTML =
        '<div class="stat-grid">' + cards + '</div>'
        + '<div class="card onboarding">'
        + '<div class="onb-ic">' + icon('users', 36) + '</div>'
        + '<h3 class="serif">Welcome to ' + esc(S().company.name) + ' HR</h3>'
        + '<p>Set up your team in three quick steps. Everything is editable later — nothing is locked.</p>'
        + '<div class="onb-steps">'
        + '<div class="onb-step"><span class="onb-num">1</span><div><b>Add Employees</b><small>Name, salary structure (any components you want), bank details</small></div></div>'
        + '<div class="onb-step"><span class="onb-num">2</span><div><b>Mark Attendance</b><small>Monthly register — Y / P / U / N / H, one click per day</small></div></div>'
        + '<div class="onb-step"><span class="onb-num">3</span><div><b>Generate Salary Slips</b><small>Automatic LOP calculation, edit any slip, print or PDF</small></div></div>'
        + '</div>'
        + '<button class="btn btn-primary" data-action="add-employee">' + icon('plus', 16) + ' Add First Employee</button>'
        + '</div>';
      return;
    }

    var bars = '';
    emps.forEach(function (emp) {
      var t = HR.monthTotals(emp.id, ym);
      bars += '<div class="bar-row">'
        + '<div class="bar-name">' + avatar(emp) + '<span>' + esc(emp.name) + '</span></div>'
        + '<div class="bar-track"><div class="bar-fill" style="width:' + t.attPct + '%"></div></div>'
        + '<div class="bar-val">' + t.attPct + '%</div></div>';
    });

    var todayRows = '';
    emps.forEach(function (emp) {
      var st = HR.getStatus(emp.id, HR.ymOf(now), now.getDate());
      todayRows += '<tr><td><div class="emp-cell">' + avatar(emp) + '<span class="emp-name">' + esc(emp.name) + '</span></div></td><td>' + esc(emp.designation || '—') + '</td><td>' + statusChip(st) + '</td></tr>';
    });

    var payRows = '';
    payroll.forEach(function (r) {
      payRows += '<tr><td><div class="emp-cell">' + avatar(r.emp) + '<span class="emp-name">' + esc(r.emp.name) + '</span></div></td><td>' + r.calc.paid + ' / ' + r.calc.total + '</td><td class="num strong">' + HR.money(r.calc.net) + '</td></tr>';
    });

    $('#view-dashboard').innerHTML =
      '<div class="stat-grid">' + cards + '</div>'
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
      + '<button class="qa" data-action="add-employee">' + icon('plus', 22) + '<span>Add Employee</span></button>'
      + '<button class="qa" data-action="goto" data-view="slips">' + icon('file', 22) + '<span>Salary Slips</span></button>'
      + '<button class="qa" data-action="export-backup">' + icon('download', 22) + '<span>Export Backup</span></button>'
      + '</div></div>'
      + '</div>';
  }

  /* ================= employees ================= */
  function renderEmployees() {
    var deptSet = {};
    DEPTS.forEach(function (d) { deptSet[d] = true; });
    S().employees.forEach(function (e) { if (e.department) deptSet[e.department] = true; });
    var deptOpts = ['All'].concat(Object.keys(deptSet)).map(function (d) {
      return '<option value="' + esc(d) + '"' + (d === empDeptFilter ? ' selected' : '') + '>' + esc(d) + '</option>';
    }).join('');

    $('#view-employees').innerHTML =
      '<div class="card">'
      + '<div class="toolbar">'
      + '<div class="search-box">' + icon('search', 16) + '<input id="empSearch" type="text" placeholder="Search name, ID, designation..." value="' + esc(empSearch) + '"></div>'
      + '<select id="empDeptFilter">' + deptOpts + '</select>'
      + '<button class="btn btn-primary" data-action="add-employee">' + icon('plus', 16) + ' Add Employee</button>'
      + '</div>'
      + '<div id="empTableWrap"></div>'
      + '</div>';
    renderEmpTable();
    $('#empSearch').addEventListener('input', function (e) { empSearch = e.target.value; renderEmpTable(); });
    $('#empDeptFilter').addEventListener('change', function (e) { empDeptFilter = e.target.value; renderEmpTable(); });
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
      var okQ = !q || (e.name + ' ' + e.empId + ' ' + e.designation + ' ' + e.department).toLowerCase().indexOf(q) > -1;
      var okD = empDeptFilter === 'All' || e.department === empDeptFilter;
      return okQ && okD;
    });
    var rows = '';
    list.forEach(function (e) {
      var gross = e.earnings.reduce(function (a, it) { return a + (+it.amount || 0); }, 0);
      rows += '<tr>'
        + '<td><div class="emp-cell">' + avatar(e) + '<div><div class="emp-name">' + esc(e.name) + '</div><div class="muted sm">' + esc(e.empId) + '</div></div></div></td>'
        + '<td>' + esc(e.designation || '—') + '</td>'
        + '<td>' + esc(e.department || '—') + '</td>'
        + '<td class="num">' + HR.money(gross) + '</td>'
        + '<td class="actions">'
        + '<button class="icon-btn" title="Salary slip" data-action="view-slip" data-id="' + e.id + '">' + icon('file', 15) + '</button> '
        + '<button class="icon-btn" title="Edit" data-action="edit-employee" data-id="' + e.id + '">' + icon('edit', 15) + '</button> '
        + '<button class="icon-btn danger" title="Delete" data-action="delete-employee" data-id="' + e.id + '">' + icon('trash', 15) + '</button>'
        + '</td></tr>';
    });
    if (!list.length) rows = '<tr><td colspan="5" class="empty">No matches found.</td></tr>';
    $('#empTableWrap').innerHTML = '<table class="tbl"><thead><tr><th>Employee</th><th>Designation</th><th>Department</th><th class="num">Monthly Gross</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  /* ---------- employee modal (dynamic components) ---------- */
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
    return rows.map(function (r) {
      return { label: $('.comp-label', r).value.trim(), amount: parseFloat($('.comp-amt', r).value) || 0 };
    });
  }
  function updateEmpSummary() {
    var earn = readComps('earn'), ded = readComps('ded');
    var g = earn.reduce(function (a, it) { return a + (+it.amount || 0); }, 0);
    var d = ded.reduce(function (a, it) { return a + (+it.amount || 0); }, 0);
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
      f.elements.name.value = e.name || '';
      f.elements.empId.value = e.empId || '';
      f.elements.designation.value = e.designation || '';
      f.elements.department.value = e.department || '';
      f.elements.joinDate.value = e.joinDate || '';
      f.elements.phone.value = e.phone || '';
      f.elements.email.value = e.email || '';
      f.elements.bank.value = e.bank || '';
      f.elements.account.value = e.account || '';
      f.elements.notes.value = e.notes || '';
      tempEarn = e.earnings.map(function (x) { return { label: x.label, amount: x.amount }; });
      tempDed = e.deductions.map(function (x) { return { label: x.label, amount: x.amount }; });
    } else {
      f.elements.empId.value = HR.nextEmpId();
      f.elements.department.value = 'Production';
      tempEarn = [
        { label: 'Basic Wage', amount: '' },
        { label: 'House Rent Allowance', amount: '' },
        { label: 'Conveyance Allowance', amount: '' },
        { label: 'Medical Allowance', amount: '' }
      ];
      tempDed = [];
    }
    renderCompRows();
    $('#empModal').hidden = false;
  }
  function closeEmpModal() { $('#empModal').hidden = true; editingId = null; }

  function saveEmployee(e) {
    e.preventDefault();
    var f = $('#empForm');
    var data = {
      name: f.elements.name.value.trim(),
      empId: f.elements.empId.value.trim(),
      designation: f.elements.designation.value.trim(),
      department: f.elements.department.value.trim(),
      joinDate: f.elements.joinDate.value,
      phone: f.elements.phone.value.trim(),
      email: f.elements.email.value.trim(),
      bank: f.elements.bank.value.trim(),
      account: f.elements.account.value.trim(),
      notes: f.elements.notes.value.trim(),
      earnings: readComps('earn'),
      deductions: readComps('ded')
    };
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

    var head = '<th class="emp-col">Employee</th>';
    for (var d = 1; d <= dim; d++) head += '<th class="day-col' + (isCurMonth && d === today ? ' today' : '') + '">' + d + '</th>';
    head += '<th class="tot-col">Att</th><th class="tot-col">Sick</th><th class="tot-col">Unp</th><th class="tot-col">Hol</th><th class="tot-col">NS</th><th class="tot-col">%</th>';

    var body = '';
    emps.forEach(function (emp) {
      var t = HR.monthTotals(emp.id, ym);
      body += '<tr><td class="emp-col"><div class="emp-cell">' + avatar(emp) + '<span>' + esc(emp.name) + '</span></div></td>';
      for (var d2 = 1; d2 <= dim; d2++) {
        var st = HR.getStatus(emp.id, ym, d2);
        body += '<td class="att-cell' + (st ? ' st-' + st : '') + (isCurMonth && d2 === today ? ' today' : '') + '" data-action="att-cell" data-emp="' + emp.id + '" data-day="' + d2 + '" title="' + (st ? STATUS_META[st].full : 'Not marked') + ' — click to change">' + st + '</td>';
      }
      body += '<td class="tot-col tot-Y">' + t.Y + '</td><td class="tot-col tot-P">' + t.P + '</td><td class="tot-col tot-U">' + t.U + '</td><td class="tot-col tot-H">' + t.H + '</td><td class="tot-col tot-N">' + t.N + '</td><td class="tot-col tot-pct">' + t.attPct + '%</td></tr>';
    });

    var legend = '';
    ['Y', 'P', 'U', 'N', 'H'].forEach(function (k) {
      legend += '<span class="legend-item"><span class="legend-box st-' + k + '">' + k + '</span> ' + STATUS_META[k].full + '</span>';
    });

    $('#view-attendance').innerHTML =
      '<div class="card">'
      + '<div class="toolbar wrap">'
      + '<div class="legend">' + legend + '</div>'
      + '<div class="toolbar-actions">'
      + '<button class="btn btn-sm btn-ghost" data-action="att-mark-all">' + icon('check', 15) + ' Mark all present</button>'
      + '<button class="btn btn-sm btn-ghost" data-action="att-sundays">' + icon('calendar', 15) + ' Sundays = Holiday</button>'
      + '<button class="btn btn-sm btn-ghost danger-ghost" data-action="att-clear">' + icon('trash', 15) + ' Clear month</button>'
      + '</div></div>'
      + '<p class="hint">' + icon('clock', 14) + ' Click any day cell to cycle: blank → Y → P → U → N → H. Everything saves automatically.</p>'
      + '<div class="att-scroll" id="attScroll"><table class="att-table"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>'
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
  function updateAttCell(empId, day) {
    var ym = S().ui.month;
    var cell = document.querySelector('.att-cell[data-emp="' + empId + '"][data-day="' + day + '"]');
    if (!cell) { refreshAttStats(); return; }
    var isToday = cell.classList.contains('today');
    var st = HR.getStatus(empId, ym, day);
    cell.className = 'att-cell' + (st ? ' st-' + st : '') + (isToday ? ' today' : '');
    cell.textContent = st;
    cell.title = (st ? STATUS_META[st].full : 'Not marked') + ' — click to change';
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

  /* ================= salary slips ================= */
  function slipHTML(emp, calc, ym) {
    var c = S().company;
    var cur = c.currency;
    var logoHtml = c.logo ? '<img class="slip-logo" src="' + c.logo + '" alt="">' : '<div class="slip-logo-tile">' + esc(HR.initials(c.name)) + '</div>';
    var contact = [c.phone, c.email].filter(Boolean).map(esc).join(' &nbsp;·&nbsp; ');
    var trn = c.trn ? '<div class="slip-trn"><span>TRN</span>' + esc(c.trn) + '</div>' : '';

    function metaRow(l1, v1, l2, v2) {
      return '<tr><td class="ml">' + l1 + '</td><td class="val">' + esc(v1 == null || v1 === '' ? '—' : v1) + '</td>'
        + '<td class="ml">' + l2 + '</td><td class="val">' + esc(v2 == null || v2 === '' ? '—' : v2) + '</td></tr>';
    }
    var daysText = calc.paid + ' / ' + calc.total + (calc.lop ? ' (LOP ' + calc.lop + ')' : '');
    var meta = '<table class="slip-meta">'
      + metaRow('Employee', emp.name, 'Slip Period', HR.monthLabel(ym))
      + metaRow('Employee ID', emp.empId, 'Joining Date', emp.joinDate ? fmtDate(emp.joinDate) : '')
      + metaRow('Designation', emp.designation, 'Department', emp.department)
      + metaRow('Bank', emp.bank, 'Account / IBAN', emp.account)
      + metaRow('Phone', emp.phone, 'Days (Paid / Total)', daysText)
      + '</table>';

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
      + '<div class="slip-co-addr">' + esc(c.address) + '</div>'
      + (contact ? '<div class="slip-co-contact">' + contact + '</div>' : '')
      + '</div>' + trn + '</div>'
      + '<div class="slip-title">Salary Slip &nbsp;·&nbsp; ' + HR.monthLabel(ym) + '</div>'
      + meta
      + '<div class="slip-cols">'
      + rowsTable('Earnings', calc.earnItems, 'Total Earnings', calc.gross)
      + rowsTable('Deductions', calc.dedItems, 'Total Deductions', calc.dedTotal)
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
      $('#view-slips').innerHTML = '<div class="card">' + emptyBox('Add employees first — salary slips are generated automatically from their salary structure and attendance.',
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
      + '<p class="hint">' + icon('clock', 14) + ' Slip for <strong>&nbsp;' + HR.monthLabel(ym) + '</strong> — LOP days (' + (S().settings.lopStatuses.join(' + ') || 'none') + ') reduce earnings &amp; deductions proportionally. Use “Edit Slip” for monthly bonuses, overtime, fines or a note.</p>'
      + '</div>'
      + '<div class="slip-paper" id="slipPaper">' + slipHTML(emp, calc, ym) + '</div>'
      + '<div class="card">'
      + '<div class="card-head"><h3>Payroll Summary — ' + HR.monthLabel(ym) + '</h3>'
      + '<div class="toolbar-actions">'
      + '<button class="btn btn-sm btn-ghost" data-action="export-csv">' + icon('download', 15) + ' CSV</button>'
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

  /* ---------- slip adjustments (monthly edits) ---------- */
  function openAdj() {
    var emp = HR.empById(slipEmpId);
    if (!emp) return;
    adjEmpId = emp.id;
    adjYm = S().ui.month;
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
      '<p class="hint" style="margin-bottom:10px">' + icon('clock', 14) + ' These one-time items apply <strong>&nbsp;only to this month</strong> — they do not change the employee&rsquo;s base salary. Overtime, bonus, advance recovery, fine, anything.</p>'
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

  /* ---------- print & PDF ---------- */
  function printSlip() {
    var emp = HR.empById(slipEmpId);
    if (!emp) return;
    $('#print-area').innerHTML = '<div class="slip-page">' + slipHTML(emp, HR.calcSlip(emp, S().ui.month), S().ui.month) + '</div>';
    window.print();
  }
  function printAll() {
    var emps = S().employees;
    if (!emps.length) { toast('No employees yet'); return; }
    var ym = S().ui.month;
    var html = '';
    emps.forEach(function (emp) { html += '<div class="slip-page">' + slipHTML(emp, HR.calcSlip(emp, ym), ym) + '</div>'; });
    $('#print-area').innerHTML = html;
    window.print();
  }
  function pdfAll() {
    var emps = S().employees;
    if (!emps.length) { toast('No employees yet'); return; }
    var ym = S().ui.month;
    if (!window.html2pdf) { printAll(); return; }
    var holder = $('#bulk-export');
    var html = '';
    emps.forEach(function (emp) { html += '<div class="slip-page">' + slipHTML(emp, HR.calcSlip(emp, ym), ym) + '</div>'; });
    holder.innerHTML = '<div id="bulkBody">' + html + '</div>';
    var opt = {
      margin: 8,
      filename: 'SalarySlips-All-' + ym + '.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'], before: '.slip-page' }
    };
    toast('Generating PDF (' + emps.length + ' slips)...');
    html2pdf().set(opt).from($('#bulkBody')).save()
      .then(function () { holder.innerHTML = ''; toast('PDF downloaded'); })
      .catch(function () { holder.innerHTML = ''; printAll(); });
  }
  function downloadPDF() {
    var emp = HR.empById(slipEmpId);
    if (!emp) return;
    var ym = S().ui.month;
    if (window.html2pdf) {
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
    } else {
      printSlip();
    }
  }
  function exportPayrollCSV() {
    var ym = S().ui.month;
    var rows = [['Employee ID', 'Name', 'Designation', 'Department', 'Total Days', 'LOP', 'Paid Days', 'Earnings', 'Deductions', 'Net Payable']];
    HR.payrollSummary(ym).forEach(function (r) {
      rows.push([r.emp.empId, r.emp.name, r.emp.designation, r.emp.department, r.calc.total, r.calc.lop, r.calc.paid, r.calc.gross, r.calc.dedTotal, r.calc.net]);
    });
    var csv = rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\n');
    downloadText(csv, 'payroll-' + ym + '.csv', 'text/csv');
    toast('Payroll CSV downloaded');
  }

  /* ================= settings ================= */
  function field(label, name, value) {
    return '<label>' + label + '<input type="text" name="' + name + '" value="' + esc(value) + '"></label>';
  }
  function renderSettings() {
    var c = S().company, st = S().settings;
    var lopChecks = ['Y', 'P', 'U', 'N', 'H'].map(function (k) {
      return '<label class="check-inline"><input type="checkbox" name="lop" value="' + k + '"' + (st.lopStatuses.indexOf(k) > -1 ? ' checked' : '') + '> <span class="legend-box st-' + k + '">' + k + '</span> ' + STATUS_META[k].full + '</label>';
    }).join('');

    $('#view-settings').innerHTML =
      '<div class="grid-2">'
      + '<div class="card"><div class="card-head"><h3>Company Profile</h3></div>'
      + '<form id="companyForm"><div class="form-grid">'
      + field('Company Name *', 'name', c.name)
      + field('Tagline', 'tagline', c.tagline)
      + field('Address', 'address', c.address)
      + field('Phone', 'phone', c.phone)
      + field('Email', 'email', c.email)
      + field('Website', 'website', c.website)
      + field('TRN / License No.', 'trn', c.trn)
      + field('Currency (AED / SAR / ₹ ...)', 'currency', c.currency)
      + '<label class="full">Slip Footer Note<textarea name="slipNote" rows="2">' + esc(c.slipNote) + '</textarea></label>'
      + '</div><button class="btn btn-primary" type="submit">' + icon('save', 16) + ' Save Profile</button></form></div>'
      + '<div class="card"><div class="card-head"><h3>Company Logo</h3></div>'
      + '<div class="logo-box">' + (c.logo ? '<img src="' + c.logo + '" alt="Company logo">' : '<div class="logo-placeholder">' + icon('image', 40) + '<span>No logo uploaded</span></div>') + '</div>'
      + '<div class="toolbar-actions">'
      + '<label class="btn btn-primary" for="logoInput">' + icon('upload', 16) + ' Upload Logo</label>'
      + (c.logo ? '<button class="btn btn-ghost danger-ghost" data-action="remove-logo">' + icon('trash', 16) + ' Remove</button>' : '')
      + '</div>'
      + '<input type="file" id="logoInput" accept="image/*" hidden>'
      + '<p class="hint" style="margin-top:12px">PNG / JPG. Auto-resized. Shows in sidebar &amp; on every salary slip.</p>'
      + '</div>'
      + '</div>'
      + '<div class="grid-2">'
      + '<div class="card"><div class="card-head"><h3>Security — Password</h3></div>'
      + '<form id="passForm"><div class="form-grid">'
      + '<label class="full">Current password<input type="password" name="cur" autocomplete="current-password"></label>'
      + '<label>New password<input type="password" name="nw" autocomplete="new-password"></label>'
      + '<label>Confirm new<input type="password" name="nw2" autocomplete="new-password"></label>'
      + '<label class="full">Password hint (shown on lock screen after a failed attempt)<input type="text" name="hint" value="' + esc(HR.getPassHint()) + '"></label>'
      + '</div><button class="btn btn-primary" type="submit">' + icon('lock', 16) + ' Update Password</button></form>'
      + '<p class="hint" style="margin-top:10px">Forgot the current password? You would have to reset the app from the lock screen (all data erased) — so write it down somewhere safe.</p>'
      + '</div>'
      + '<div class="card"><div class="card-head"><h3>Payroll Rules</h3></div>'
      + '<p class="hint" style="margin-bottom:10px">Choose which attendance statuses count as <strong>LOP</strong> (Loss of Pay — salary is reduced proportionally for those days). Everything else is paid in full.</p>'
      + '<div class="check-col">' + lopChecks + '</div>'
      + '<label class="check-inline" style="margin-top:12px"><input type="checkbox" id="holPaid"' + (st.holidayPaid ? ' checked' : '') + '> Holidays (H) count towards attendance %</label>'
      + '<div style="margin-top:14px"><button class="btn btn-primary" data-action="save-rules">' + icon('save', 16) + ' Save Rules</button></div>'
      + '</div>'
      + '</div>'
      + '<div class="card"><div class="card-head"><h3>Data &amp; Backup</h3></div>'
      + '<p class="hint" style="margin-bottom:14px">All data lives in this browser. Export a backup regularly (it contains everything: employees, attendance, slips, logo, settings, password hint). Import it on any other device to restore.</p>'
      + '<div class="toolbar-actions">'
      + '<button class="btn btn-primary" data-action="export-backup">' + icon('download', 16) + ' Export Backup</button>'
      + '<label class="btn btn-ghost" for="importInput">' + icon('upload', 16) + ' Import Backup</label>'
      + '<button class="btn btn-ghost danger-ghost" data-action="reset-data">' + icon('refresh', 16) + ' Clear All Data</button>'
      + '</div>'
      + '<input type="file" id="importInput" accept="application/json,.json" hidden>'
      + '</div>'
      + '<div class="card"><div class="card-head"><h3>About</h3></div>'
      + '<p class="muted">' + esc(c.name) + ' — ' + esc(c.tagline || 'HR & Payroll') + '<br>HR &amp; Payroll System v3.0 · 100% browser-based (HTML/CSS/JS). No server, no database, works offline after first load. Deployable on GitHub Pages.</p></div>';

    $('#companyForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, co = S().company;
      co.name = f.elements.name.value.trim() || co.name;
      co.tagline = f.elements.tagline.value.trim();
      co.address = f.elements.address.value.trim();
      co.phone = f.elements.phone.value.trim();
      co.email = f.elements.email.value.trim();
      co.website = f.elements.website.value.trim();
      co.trn = f.elements.trn.value.trim();
      co.currency = f.elements.currency.value.trim() || 'AED';
      co.slipNote = f.elements.slipNote.value.trim();
      HR.save(); renderBrand(); toast('Company profile saved');
    });
    $('#passForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      var cur = f.elements.cur.value, nw = f.elements.nw.value, nw2 = f.elements.nw2.value;
      if (HR.hasPass() && !HR.verifyPass(cur)) { toast('Current password is incorrect'); return; }
      if (nw.length < 4) { toast('New password must be at least 4 characters'); return; }
      if (nw !== nw2) { toast('New passwords do not match'); return; }
      HR.setPass(nw, f.elements.hint.value.trim());
      toast('Password updated');
      f.reset();
    });
    $('#logoInput').addEventListener('change', function (e) { handleLogoFile(e.target.files[0]); e.target.value = ''; });
    $('#importInput').addEventListener('change', function (e) { handleImport(e.target.files[0]); e.target.value = ''; });
  }
  function saveRules() {
    var boxes = $$('#view-settings input[name="lop"]');
    var lop = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
    if (!lop.length) { toast('Select at least one LOP status (or none — then no day reduces salary)'); return; }
    S().settings.lopStatuses = lop;
    S().settings.holidayPaid = $('#holPaid').checked;
    HR.save();
    toast('Payroll rules saved');
    if (currentView === 'slips') renderSlips();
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
      } catch (err) {
        toast('Import failed: invalid backup file');
      }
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
      askConfirm('Delete Employee', 'Delete "' + emp.name + '"? Their attendance and monthly slip adjustments will also be removed. This cannot be undone.', function () {
        HR.deleteEmployee(emp.id);
        if (slipEmpId === emp.id) slipEmpId = null;
        toast('Employee deleted');
        renderAll();
      });
    },
    'view-slip': function (el) { slipEmpId = el.getAttribute('data-id'); showView('slips'); },
    'att-cell': function (el) {
      var empId = el.getAttribute('data-emp'), day = +el.getAttribute('data-day');
      HR.cycleStatus(empId, S().ui.month, day);
      updateAttCell(empId, day);
    },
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
    'att-sundays': function () {
      var ym = S().ui.month, dim = HR.daysInMonth(ym);
      var p = ym.split('-');
      S().employees.forEach(function (emp) {
        for (var d = 1; d <= dim; d++) {
          if (new Date(+p[0], +p[1] - 1, d).getDay() === 0) HR.setStatus(emp.id, ym, d, 'H');
        }
      });
      toast('Sundays marked as holidays');
      renderAttendance();
    },
    'att-clear': function () {
      askConfirm('Clear Month', 'Remove all attendance for ' + HR.monthLabel(S().ui.month) + '? This cannot be undone.', function () {
        delete S().attendance[S().ui.month];
        HR.save();
        toast('Attendance cleared');
        renderAttendance();
      });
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
    'export-csv': function () { exportPayrollCSV(); },
    'export-backup': function () { downloadBackup(); },
    'remove-logo': function () { S().company.logo = null; HR.save(); renderBrand(); renderSettings(); toast('Logo removed'); },
    'save-rules': function () { saveRules(); },
    'reset-data': function () {
      askConfirm('Clear All Data', 'Remove ALL employees, attendance and slip adjustments? Company profile and password are kept. Export a backup first if needed.', function () {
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
      if (e.key === 'Escape') { closeEmpModal(); closeConfirm(); $('#adjModal').hidden = true; }
    });
    $$('[data-icon]').forEach(function (el) { el.innerHTML = icon(el.getAttribute('data-icon'), 18); });
  }

  /* ================= init ================= */
  function init() {
    bindGlobal();
    renderBrand();
    if (!HR.hasPass()) showLock('setup');
    else if (!sessionActive()) showLock('enter');
    else enterApp();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
