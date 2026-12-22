/* ============================================================
   Albowry Carpentry LLC — HR & Payroll System
   app.js — UI layer: views, events, salary slip & printing
   ============================================================ */
(function () {
  'use strict';

  var S = function () { return HR.state; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = HR.esc;

  var STATUS_META = {
    Y: { full: 'Employee Attended' },
    P: { full: 'Sick / PTO' },
    U: { full: 'Unpaid PTO' },
    N: { full: 'No Show / No Call' },
    H: { full: 'Non-working / Public Holiday' }
  };
  var DEPARTMENTS = ['Production', 'Site / Projects', 'Design', 'Admin', 'Sales', 'Management'];

  var currentView = (S().ui && S().ui.view) || 'dashboard';
  var slipEmpId = S().employees.length ? S().employees[0].id : null;
  var empSearch = '';
  var empDeptFilter = 'All';
  var editingId = null;
  var confirmCb = null;

  /* ---------------- Icons (inline SVG, Feather-style) ---------------- */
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
    refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    card: '<rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'
  };
  function icon(name, size) {
    return '<svg class="ic" width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------------- Small helpers ---------------- */
  function avatar(emp) { return '<span class="avatar">' + esc(HR.initials(emp.name)) + '</span>'; }
  function statusChip(st) {
    if (!st) return '<span class="chip chip-blank">Not marked</span>';
    return '<span class="chip st-' + st + '">' + st + ' · ' + STATUS_META[st].full + '</span>';
  }
  function statCard(ic, label, value, sub) {
    return '<div class="stat-card"><div class="stat-ic">' + icon(ic, 20) + '</div><div><div class="lbl">' + label + '</div><div class="val">' + value + '</div><div class="sub">' + sub + '</div></div></div>';
  }
  function statLine(label, value) { return '<div class="stat-line"><span>' + label + '</span><b>' + value + '</b></div>'; }
  function field(label, name, value, required) {
    return '<label class="form-field">' + label + '<input type="text" name="' + name + '" value="' + esc(value) + '"' + (required ? ' required' : '') + '></label>';
  }
  function fmtDate(iso) {
    if (!iso) return '—';
    var p = String(iso).split('-');
    if (p.length !== 3) return iso;
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return (+p[2]) + ' ' + months[+p[1] - 1] + ' ' + p[0];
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

  /* ---------------- Toast & confirm ---------------- */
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

  /* ---------------- Brand ---------------- */
  function renderBrand() {
    var c = S().company;
    $('#brandName').textContent = c.name;
    var logo = $('#brandLogo');
    if (c.logo) { logo.innerHTML = '<img src="' + c.logo + '" alt="Company logo">'; }
    else { logo.textContent = HR.initials(c.name); }
    document.title = c.name + ' — HR & Payroll';
  }

  /* ---------------- Router ---------------- */
  var TITLES = {
    dashboard: ['Dashboard', 'Overview of attendance and payroll'],
    employees: ['Employees', 'Manage employee records and salary structure'],
    attendance: ['Attendance', 'Mark daily attendance — click a cell to change status'],
    slips: ['Salary Slips', 'Generate and print monthly salary slips'],
    settings: ['Settings', 'Company profile, logo and data backup']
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

  /* ---------------- Dashboard ---------------- */
  function renderDashboard() {
    var ym = S().ui.month;
    var emps = S().employees;
    var ts = HR.todaySummary();
    var gt = HR.monthGrandTotals(ym);
    var payroll = HR.payrollSummary(ym);
    var netTotal = payroll.reduce(function (a, r) { return a + r.calc.net; }, 0);
    var grossTotal = payroll.reduce(function (a, r) { return a + r.calc.gross; }, 0);
    var now = new Date();
    var todayLabel = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    var cards = '';
    cards += statCard('users', 'Total Employees', emps.length, 'Active staff members');
    cards += statCard('check', 'Present Today', ts.Y, todayLabel);
    cards += statCard('x', 'Absent / On Leave Today', ts.P + ts.U + ts.N, 'Sick, unpaid or no-show');
    cards += statCard('card', 'Net Payroll — ' + HR.monthLabel(ym), HR.money(netTotal), 'Gross ' + HR.money(grossTotal));

    var bars = '';
    if (!emps.length) {
      bars = '<p class="empty">No employees yet. <a href="#" data-action="add-employee">Add your first employee</a></p>';
    } else {
      emps.forEach(function (emp) {
        var t = HR.monthTotals(emp.id, ym);
        bars += '<div class="bar-row">'
          + '<div class="bar-name">' + avatar(emp) + '<span>' + esc(emp.name) + '</span></div>'
          + '<div class="bar-track"><div class="bar-fill" style="width:' + t.attPct + '%"></div></div>'
          + '<div class="bar-val">' + t.attPct + '%</div></div>';
      });
    }

    var todayRows = '';
    if (!emps.length) {
      todayRows = '<tr><td colspan="3" class="empty">No employees yet.</td></tr>';
    } else {
      emps.forEach(function (emp) {
        var st = HR.getStatus(emp.id, HR.ymOf(now), now.getDate());
        todayRows += '<tr><td><div class="emp-cell">' + avatar(emp) + '<span class="emp-name">' + esc(emp.name) + '</span></div></td><td>' + esc(emp.designation || '—') + '</td><td>' + statusChip(st) + '</td></tr>';
      });
    }

    var payRows = '';
    if (!payroll.length) {
      payRows = '<tr><td colspan="3" class="empty">No employees yet.</td></tr>';
    } else {
      payroll.forEach(function (r) {
        payRows += '<tr><td><div class="emp-cell">' + avatar(r.emp) + '<span class="emp-name">' + esc(r.emp.name) + '</span></div></td><td>' + r.calc.paid + ' / ' + r.calc.total + '</td><td class="num strong">' + HR.money(r.calc.net) + '</td></tr>';
      });
    }

    $('#view-dashboard').innerHTML =
      '<div class="stat-grid">' + cards + '</div>'
      + '<div class="grid-2">'
      + '<div class="card"><div class="card-head"><h3>Attendance Overview</h3><span class="muted sm">' + HR.monthLabel(ym) + ' · Overall ' + gt.attPct + '%</span></div>' + bars + '</div>'
      + '<div class="card"><div class="card-head"><h3>Payroll Summary</h3><button class="btn btn-sm btn-ghost" data-action="goto" data-view="slips">View slips</button></div>'
      + '<table class="tbl"><thead><tr><th>Employee</th><th>Paid Days</th><th class="num">Net Pay</th></tr></thead><tbody>' + payRows + '</tbody></table></div>'
      + '</div>'
      + '<div class="grid-2">'
      + '<div class="card"><div class="card-head"><h3>Today\'s Attendance</h3><button class="btn btn-sm btn-ghost" data-action="goto" data-view="attendance">Open register</button></div>'
      + '<table class="tbl"><thead><tr><th>Employee</th><th>Designation</th><th>Status</th></tr></thead><tbody>' + todayRows + '</tbody></table></div>'
      + '<div class="card"><div class="card-head"><h3>Quick Actions</h3></div><div class="quick-actions">'
      + '<button class="qa" data-action="goto" data-view="attendance">' + icon('calendar', 22) + '<span>Mark Attendance</span></button>'
      + '<button class="qa" data-action="add-employee">' + icon('plus', 22) + '<span>Add Employee</span></button>'
      + '<button class="qa" data-action="goto" data-view="slips">' + icon('file', 22) + '<span>Salary Slips</span></button>'
      + '<button class="qa" data-action="export-backup">' + icon('download', 22) + '<span>Export Backup</span></button>'
      + '</div></div>'
      + '</div>';
  }

  /* ---------------- Employees ---------------- */
  function renderEmployees() {
    var deptSet = {};
    DEPARTMENTS.forEach(function (d) { deptSet[d] = true; });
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
    var q = empSearch.trim().toLowerCase();
    var list = S().employees.filter(function (e) {
      var okQ = !q || (e.name + ' ' + e.empId + ' ' + e.designation + ' ' + e.department).toLowerCase().indexOf(q) > -1;
      var okD = empDeptFilter === 'All' || e.department === empDeptFilter;
      return okQ && okD;
    });
    var rows = '';
    list.forEach(function (e) {
      var s = e.salary || {};
      var gross = (+s.basic || 0) + (+s.hra || 0) + (+s.conv || 0) + (+s.med || 0) + (+s.other || 0);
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
    if (!list.length) rows = '<tr><td colspan="5" class="empty">No employees found.</td></tr>';
    $('#empTableWrap').innerHTML = '<table class="tbl"><thead><tr><th>Employee</th><th>Designation</th><th>Department</th><th class="num">Monthly Gross</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  /* ---------------- Attendance ---------------- */
  function renderAttendance() {
    var ym = S().ui.month;
    var dim = HR.daysInMonth(ym);
    var emps = S().employees;
    var now = new Date();
    var isCurMonth = (HR.ymOf(now) === ym);
    var today = now.getDate();

    var head = '<th class="emp-col">Employee</th>';
    for (var d = 1; d <= dim; d++) {
      head += '<th class="day-col' + (isCurMonth && d === today ? ' today' : '') + '">' + d + '</th>';
    }
    head += '<th class="tot-col">Attended</th><th class="tot-col">Sick/PTO</th><th class="tot-col">Unpaid</th><th class="tot-col">Holiday</th><th class="tot-col">No Show</th><th class="tot-col">Att %</th>';

    var body = '';
    emps.forEach(function (emp) {
      var t = HR.monthTotals(emp.id, ym);
      body += '<tr><td class="emp-col"><div class="emp-cell">' + avatar(emp) + '<span>' + esc(emp.name) + '</span></div></td>';
      for (var d = 1; d <= dim; d++) {
        var st = HR.getStatus(emp.id, ym, d);
        body += '<td class="att-cell' + (st ? ' st-' + st : '') + (isCurMonth && d === today ? ' today' : '') + '" data-action="att-cell" data-emp="' + emp.id + '" data-day="' + d + '" title="' + (st ? STATUS_META[st].full : 'Not marked') + ' — click to change">' + st + '</td>';
      }
      body += '<td class="tot-col tot-Y">' + t.Y + '</td><td class="tot-col tot-P">' + t.P + '</td><td class="tot-col tot-U">' + t.U + '</td><td class="tot-col tot-H">' + t.H + '</td><td class="tot-col tot-N">' + t.N + '</td><td class="tot-col tot-pct">' + t.attPct + '%</td></tr>';
    });
    if (!emps.length) body = '<tr><td colspan="' + (dim + 7) + '" class="empty">No employees yet. Add employees to start marking attendance.</td></tr>';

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
      + '</div>'
      + '</div>'
      + '<p class="hint">' + icon('clock', 14) + ' Click any day cell to cycle status: blank → Y → P → U → N → H. Changes save automatically.</p>'
      + '<div class="att-scroll" id="attScroll"><table class="att-table"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>'
      + '</div>'
      + '<div class="card" id="attStats"></div>';
    refreshAttStats();
    if (isCurMonth) {
      var sc = $('#attScroll');
      var todayCell = sc.querySelector('.day-col.today');
      if (todayCell) sc.scrollLeft = Math.max(0, todayCell.offsetLeft - 240);
    }
  }
  function refreshAttStats() {
    var ym = S().ui.month;
    var g = HR.monthGrandTotals(ym);
    $('#attStats').innerHTML =
      '<div class="card-head"><h3>Monthly Statistics</h3><span class="muted sm">' + HR.monthLabel(ym) + '</span></div>'
      + '<div class="stats-grid">'
      + statLine('Total days this month', g.total)
      + statLine('Number of employees', g.employees)
      + statLine('Total working days (days × employees)', g.total * g.employees)
      + statLine('Total attended days', g.Y)
      + statLine('Total sick / PTO days', g.P)
      + statLine('Total unpaid leave days', g.U)
      + statLine('Total holiday / non-working days', g.H)
      + statLine('Total no-show days', g.N)
      + statLine('Overall attendance', g.attPct + '%')
      + '</div>';
  }
  function updateAttCell(empId, day) {
    var ym = S().ui.month;
    var cell = document.querySelector('.att-cell[data-emp="' + empId + '"][data-day="' + day + '"]');
    if (!cell) return;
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

  /* ---------------- Salary slip ---------------- */
  function slipHTML(emp, calc, ym) {
    var c = S().company;
    var cur = c.currency;
    var logoHtml = c.logo ? '<img class="slip-logo" src="' + c.logo + '" alt="">' : '';
    var contact = [c.phone, c.email, c.website].filter(Boolean).map(esc).join(' &nbsp;|&nbsp; ');
    var words = HR.numToWords(calc.net) + (cur === '₹' ? ' Rupees Only' : ' Only');

    var left = [
      ['Employee Name', emp.name],
      ['Employee ID', emp.empId],
      ['Designation', emp.designation],
      ['Department', emp.department],
      ['Joining Date', fmtDate(emp.joinDate)],
      ['Phone', emp.phone]
    ];
    var right = [
      ['Total Days', calc.total],
      ['LOPs', calc.lop],
      ['Paid Days', calc.paid],
      ['Bank Name', emp.bank],
      ['A/c No.', emp.account],
      ['', '']
    ];
    var dRows = '';
    for (var i = 0; i < left.length; i++) {
      var rv = right[i][1];
      dRows += '<tr><td class="lbl">' + left[i][0] + '</td><td class="val">' + esc(left[i][1] || '—') + '</td>'
        + '<td class="lbl">' + right[i][0] + '</td><td class="val">' + esc(rv === '' || rv == null ? '—' : rv) + '</td></tr>';
    }

    var s = emp.salary || {}, d = emp.ded || {};
    var earnRows = [
      ['Basic Wage', s.basic, calc.earn.basic],
      ['House Rent Allowance', s.hra, calc.earn.hra],
      ['Conveyance Allowance', s.conv, calc.earn.conv],
      ['Medical Allowance', s.med, calc.earn.med],
      ['Other Allowance', s.other, calc.earn.other]
    ];
    var dedRows = [
      ['EPF', d.epf, calc.ded.epf],
      ['ESI / Health Insurance', d.esi, calc.ded.esi],
      ['Professional Tax', d.pt, calc.ded.pt],
      ['Loan Recovery', d.loan, calc.ded.loan]
    ];
    var eRows = '';
    for (var j = 0; j < earnRows.length; j++) {
      var dr = dedRows[j];
      eRows += '<tr><td>' + earnRows[j][0] + '</td><td class="num">' + HR.fmt(earnRows[j][1]) + '</td><td class="num">' + HR.fmt(earnRows[j][2]) + '</td>'
        + '<td>' + (dr ? dr[0] : '') + '</td><td class="num">' + (dr ? HR.fmt(dr[2]) : '') + '</td></tr>';
    }

    return '<div class="slip">'
      + '<div class="slip-head">' + logoHtml + '<div class="slip-co"><div class="slip-co-name">' + esc(c.name) + '</div>'
      + '<div class="slip-co-addr">' + esc(c.address) + '</div>'
      + (c.tagline ? '<div class="slip-co-tag">' + esc(c.tagline) + '</div>' : '')
      + (contact ? '<div class="slip-co-contact">' + contact + '</div>' : '')
      + '</div></div>'
      + '<div class="slip-title">Salary Slip for the Month of: ' + HR.monthLabel(ym) + '</div>'
      + '<table class="slip-details">' + dRows + '</table>'
      + '<table class="slip-table"><thead><tr><th>Earnings</th><th>Actual Salary</th><th>Earnings (' + esc(cur) + ')</th><th>Deductions</th><th>Amount (' + esc(cur) + ')</th></tr></thead><tbody>'
      + eRows
      + '<tr class="tot"><td>Total Earnings</td><td></td><td class="num">' + HR.fmt(calc.gross) + '</td><td>Total Deductions</td><td class="num">' + HR.fmt(calc.dedTotal) + '</td></tr>'
      + '<tr class="net"><td colspan="3">Net Payable</td><td colspan="2" class="num">' + HR.fmt(calc.net) + '</td></tr>'
      + '<tr><td colspan="5" class="words"><span class="muted">(Amount in words)</span> ' + esc(words) + '</td></tr>'
      + '</tbody></table>'
      + '<div class="slip-sign"><div>Authorized Signatory</div><div>Employee Signature</div></div>'
      + '</div>';
  }

  function renderSlips() {
    var ym = S().ui.month;
    var emps = S().employees;
    if (!emps.length) {
      $('#view-slips').innerHTML = '<div class="card"><p class="empty">No employees yet. <button class="btn btn-primary" data-action="add-employee">Add Employee</button></p></div>';
      return;
    }
    if (!HR.empById(slipEmpId)) slipEmpId = emps[0].id;
    var emp = HR.empById(slipEmpId);
    var calc = HR.calcSlip(emp, ym);

    var opts = emps.map(function (e) {
      return '<option value="' + e.id + '"' + (e.id === emp.id ? ' selected' : '') + '>' + esc(e.empId) + ' — ' + esc(e.name) + '</option>';
    }).join('');

    var payroll = HR.payrollSummary(ym);
    var payRows = '';
    payroll.forEach(function (r) {
      payRows += '<tr><td><div class="emp-cell">' + avatar(r.emp) + '<span class="emp-name">' + esc(r.emp.name) + '</span></div></td><td>' + esc(r.emp.designation || '—') + '</td><td>' + r.calc.paid + ' / ' + r.calc.total + '</td><td class="num">' + HR.money(r.calc.gross) + '</td><td class="num">' + HR.money(r.calc.dedTotal) + '</td><td class="num strong">' + HR.money(r.calc.net) + '</td></tr>';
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
      + '<button class="btn btn-primary" data-action="download-pdf">' + icon('download', 16) + ' Download PDF</button>'
      + '<button class="btn btn-ghost" data-action="print-slip">' + icon('printer', 16) + ' Print</button>'
      + '</div>'
      + '</div>'
      + '<p class="hint">' + icon('clock', 14) + ' Slip uses attendance of <strong>&nbsp;' + HR.monthLabel(ym) + '</strong> — LOP days (Unpaid + No-Show) reduce earnings &amp; deductions proportionally. Use the month picker (top-right) to switch months.</p>'
      + '</div>'
      + '<div class="slip-paper" id="slipPaper">' + slipHTML(emp, calc, ym) + '</div>'
      + '<div class="card">'
      + '<div class="card-head"><h3>Payroll Summary — ' + HR.monthLabel(ym) + '</h3><button class="btn btn-sm btn-ghost" data-action="export-csv">' + icon('download', 15) + ' Export CSV</button></div>'
      + '<table class="tbl"><thead><tr><th>Employee</th><th>Designation</th><th>Paid Days</th><th class="num">Gross</th><th class="num">Deductions</th><th class="num">Net Payable</th></tr></thead><tbody>' + payRows + '</tbody>'
      + '<tfoot><tr><td colspan="5" class="strong">Total Net Payable</td><td class="num strong">' + HR.money(totNet) + '</td></tr></tfoot></table>'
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

  function printSlip() {
    var emp = HR.empById(slipEmpId);
    if (!emp) return;
    var calc = HR.calcSlip(emp, S().ui.month);
    $('#print-area').innerHTML = slipHTML(emp, calc, S().ui.month);
    window.print();
  }
  function downloadPDF() {
    var emp = HR.empById(slipEmpId);
    if (!emp) return;
    var ym = S().ui.month;
    if (window.html2pdf) {
      var el = $('#slipPaper');
      var opt = {
        margin: 8,
        filename: 'SalarySlip-' + emp.empId + '-' + ym + '.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      toast('Generating PDF...');
      html2pdf().set(opt).from(el).save()
        .then(function () { toast('PDF downloaded'); })
        .catch(function () { printSlip(); });
    } else {
      printSlip();
    }
  }
  function exportPayrollCSV() {
    var ym = S().ui.month;
    var rows = [['Employee ID', 'Name', 'Designation', 'Department', 'Total Days', 'LOPs', 'Paid Days', 'Gross', 'Deductions', 'Net Payable']];
    HR.payrollSummary(ym).forEach(function (r) {
      rows.push([r.emp.empId, r.emp.name, r.emp.designation, r.emp.department, r.calc.total, r.calc.lop, r.calc.paid, r.calc.gross, r.calc.dedTotal, r.calc.net]);
    });
    var csv = rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\n');
    downloadText(csv, 'payroll-' + ym + '.csv', 'text/csv');
    toast('Payroll CSV downloaded');
  }

  /* ---------------- Settings ---------------- */
  function renderSettings() {
    var c = S().company, d = S().defaults;
    $('#view-settings').innerHTML =
      '<div class="grid-2">'
      + '<div class="card"><div class="card-head"><h3>Company Profile</h3></div>'
      + '<form id="companyForm">'
      + field('Company Name', 'name', c.name, true)
      + field('Address', 'address', c.address)
      + field('Tagline', 'tagline', c.tagline)
      + '<div class="form-grid">'
      + field('Phone', 'phone', c.phone)
      + field('Email', 'email', c.email)
      + field('Website', 'website', c.website)
      + field('Currency Symbol', 'currency', c.currency)
      + '</div>'
      + '<button class="btn btn-primary" type="submit">' + icon('save', 16) + ' Save Profile</button>'
      + '</form></div>'
      + '<div class="card"><div class="card-head"><h3>Company Logo</h3></div>'
      + '<div class="logo-box">' + (c.logo ? '<img src="' + c.logo + '" alt="Company logo">' : '<div class="logo-placeholder">' + icon('image', 40) + '<span>No logo uploaded</span></div>') + '</div>'
      + '<div class="toolbar-actions">'
      + '<label class="btn btn-primary" for="logoInput">' + icon('upload', 16) + ' Upload Logo</label>'
      + (c.logo ? '<button class="btn btn-ghost danger-ghost" data-action="remove-logo">' + icon('trash', 16) + ' Remove</button>' : '')
      + '</div>'
      + '<input type="file" id="logoInput" accept="image/*" hidden>'
      + '<p class="hint" style="margin-top:12px">PNG or JPG recommended. Logo appears in the sidebar and on salary slips.</p>'
      + '</div>'
      + '</div>'
      + '<div class="grid-2">'
      + '<div class="card"><div class="card-head"><h3>Payroll Defaults</h3></div>'
      + '<form id="defaultsForm">'
      + '<div class="form-grid">'
      + field('EPF (% of Basic)', 'epfPct', d.epfPct)
      + field('ESI (% of Basic)', 'esiPct', d.esiPct)
      + field('Professional Tax (' + esc(c.currency) + ')', 'pt', d.pt)
      + '</div>'
      + '<p class="hint">Used to auto-fill deductions for new employees when fields are left blank.</p>'
      + '<button class="btn btn-primary" type="submit">' + icon('save', 16) + ' Save Defaults</button>'
      + '</form></div>'
      + '<div class="card"><div class="card-head"><h3>Data &amp; Backup</h3></div>'
      + '<p class="hint" style="margin-bottom:14px">All data is stored in this browser (localStorage). Export a backup regularly — if you clear browser data or switch devices, import the backup to restore everything.</p>'
      + '<div class="toolbar-actions">'
      + '<button class="btn btn-primary" data-action="export-backup">' + icon('download', 16) + ' Export Backup</button>'
      + '<label class="btn btn-ghost" for="importInput">' + icon('upload', 16) + ' Import Backup</label>'
      + '<button class="btn btn-ghost danger-ghost" data-action="reset-data">' + icon('refresh', 16) + ' Reset Demo Data</button>'
      + '</div>'
      + '<input type="file" id="importInput" accept="application/json,.json" hidden>'
      + '</div>'
      + '</div>'
      + '<div class="card"><div class="card-head"><h3>About</h3></div><p class="muted">Al Bowry Carpentry — Carpentry • Interior Fit-Outs • Exhibition Stands, Sharjah, UAE. HR &amp; Payroll System v1.0 · Runs 100% in the browser. No server, no database, no internet needed. Works offline after first load.</p></div>';

    $('#companyForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, co = S().company;
      co.name = f.elements.name.value.trim() || co.name;
      co.address = f.elements.address.value.trim();
      co.tagline = f.elements.tagline.value.trim();
      co.phone = f.elements.phone.value.trim();
      co.email = f.elements.email.value.trim();
      co.website = f.elements.website.value.trim();
      co.currency = f.elements.currency.value.trim() || '₹';
      HR.save(); renderBrand(); toast('Company profile saved');
    });
    $('#defaultsForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, df = S().defaults;
      df.epfPct = parseFloat(f.elements.epfPct.value) || 0;
      df.esiPct = parseFloat(f.elements.esiPct.value) || 0;
      df.pt = parseFloat(f.elements.pt.value) || 0;
      HR.save(); toast('Payroll defaults saved');
    });
    $('#logoInput').addEventListener('change', function (e) { handleLogoFile(e.target.files[0]); e.target.value = ''; });
    $('#importInput').addEventListener('change', function (e) { handleImport(e.target.files[0]); e.target.value = ''; });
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
        HR.save(); renderBrand(); renderSettings(); toast('Logo updated');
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
        slipEmpId = S().employees[0] ? S().employees[0].id : null;
        renderAll();
        toast('Backup imported successfully');
      } catch (err) {
        toast('Import failed: invalid backup file');
      }
    };
    reader.readAsText(file);
  }
  function downloadBackup() {
    downloadText(HR.exportJSON(), 'albowry-hr-backup-' + HR.todayStr() + '.json', 'application/json');
  }

  /* ---------------- Employee modal ---------------- */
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
      f.elements.department.value = e.department || 'Production';
      f.elements.joinDate.value = e.joinDate || '';
      f.elements.phone.value = e.phone || '';
      f.elements.email.value = e.email || '';
      f.elements.bank.value = e.bank || '';
      f.elements.account.value = e.account || '';
      f.elements.basic.value = e.salary.basic || '';
      f.elements.hra.value = e.salary.hra || '';
      f.elements.conv.value = e.salary.conv || '';
      f.elements.med.value = e.salary.med || '';
      f.elements.other.value = e.salary.other || '';
      f.elements.epf.value = e.ded.epf || '';
      f.elements.esi.value = e.ded.esi || '';
      f.elements.pt.value = e.ded.pt || '';
      f.elements.loan.value = e.ded.loan || '';
    } else {
      f.elements.empId.value = HR.nextEmpId();
      f.elements.department.value = 'Production';
    }
    updateEmpSummary();
    $('#empModal').hidden = false;
  }
  function closeEmpModal() { $('#empModal').hidden = true; editingId = null; }

  function autoDed(f) {
    var basic = parseFloat(f.elements.basic.value) || 0;
    var d = S().defaults;
    var epf = f.elements.epf.value === '' ? Math.round(basic * d.epfPct / 100) : (parseFloat(f.elements.epf.value) || 0);
    var esi = f.elements.esi.value === '' ? (basic > 0 && basic <= 21000 ? Math.round(basic * d.esiPct / 100) : 0) : (parseFloat(f.elements.esi.value) || 0);
    var pt = f.elements.pt.value === '' ? d.pt : (parseFloat(f.elements.pt.value) || 0);
    return { epf: epf, esi: esi, pt: pt };
  }
  function updateEmpSummary() {
    var f = $('#empForm');
    function num(n) { return parseFloat(f.elements[n].value) || 0; }
    var gross = num('basic') + num('hra') + num('conv') + num('med') + num('other');
    var a = autoDed(f);
    var ded = a.epf + a.esi + a.pt + num('loan');
    $('#empFormSummary').innerHTML = 'Monthly Gross: <strong>' + HR.money(gross) + '</strong> &nbsp;·&nbsp; Deductions: <strong>' + HR.money(ded) + '</strong> &nbsp;·&nbsp; Net: <strong>' + HR.money(gross - ded) + '</strong>';
  }

  /* ---------------- Actions (event delegation) ---------------- */
  var actions = {
    'goto': function (el) { showView(el.getAttribute('data-view')); },
    'add-employee': function () { openEmpModal(null); },
    'edit-employee': function (el) { openEmpModal(el.getAttribute('data-id')); },
    'delete-employee': function (el) {
      var emp = HR.empById(el.getAttribute('data-id'));
      if (!emp) return;
      askConfirm('Delete Employee', 'Delete "' + emp.name + '"? Their attendance records will also be removed. This cannot be undone.', function () {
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
      toast('Marked present for all employees');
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
    'print-slip': function () { printSlip(); },
    'download-pdf': function () { downloadPDF(); },
    'export-csv': function () { exportPayrollCSV(); },
    'export-backup': function () { downloadBackup(); toast('Backup downloaded'); },
    'remove-logo': function () { S().company.logo = null; HR.save(); renderBrand(); renderSettings(); toast('Logo removed'); },
    'reset-data': function () {
      askConfirm('Reset Data', 'Restore demo data? Your current employees and attendance will be replaced. Export a backup first if needed.', function () {
        HR.resetAll();
        slipEmpId = S().employees[0] ? S().employees[0].id : null;
        toast('Demo data restored');
        renderAll();
      });
    },
    'close-emp-modal': function () { closeEmpModal(); },
    'confirm-yes': function () { var cb = confirmCb; closeConfirm(); if (cb) cb(); },
    'confirm-no': function () { closeConfirm(); }
  };

  /* ---------------- Global bindings ---------------- */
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
    $('#quickBackup').addEventListener('click', function () { downloadBackup(); toast('Backup downloaded'); });

    $('#empForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      function num(n) { return parseFloat(f.elements[n].value) || 0; }
      var a = autoDed(f);
      var data = {
        name: f.elements.name.value.trim(),
        empId: f.elements.empId.value.trim() || HR.nextEmpId(),
        designation: f.elements.designation.value.trim(),
        department: f.elements.department.value,
        joinDate: f.elements.joinDate.value,
        phone: f.elements.phone.value.trim(),
        email: f.elements.email.value.trim(),
        bank: f.elements.bank.value.trim(),
        account: f.elements.account.value.trim(),
        salary: { basic: num('basic'), hra: num('hra'), conv: num('conv'), med: num('med'), other: num('other') },
        ded: { epf: a.epf, esi: a.esi, pt: a.pt, loan: num('loan') }
      };
      if (!data.name) { toast('Please enter the employee name'); return; }
      if (editingId) {
        HR.updateEmployee(editingId, data);
        toast('Employee updated successfully');
      } else {
        var ne = HR.addEmployee(data);
        slipEmpId = ne.id;
        toast('Employee added successfully');
      }
      closeEmpModal();
      renderAll();
    });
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
      if (e.key === 'Escape') { closeEmpModal(); closeConfirm(); }
    });
  }

  /* ---------------- Init ---------------- */
  function init() {
    $$('[data-icon]').forEach(function (el) { el.innerHTML = icon(el.getAttribute('data-icon'), 18); });
    renderBrand();
    syncMonthPicker();
    showView(currentView);
    bindGlobal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
