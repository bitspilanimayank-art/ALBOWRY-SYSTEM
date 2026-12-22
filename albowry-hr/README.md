# Al Bowry Carpentry — HR & Payroll System

**Carpentry • Interior Fit-Outs • Exhibition Stands — Sharjah, United Arab Emirates**
*"Transforming Spaces with Expert Craftsmanship."*

A complete **Attendance + Salary Slip** system for Al Bowry Carpentry that runs 100% in the browser.
No Node.js, no server, no database — just HTML, CSS and JavaScript.

## Company details (pre-loaded)

| Field | Value |
|---|---|
| Company | Al Bowry Carpentry |
| Tagline | Transforming Spaces with Expert Craftsmanship. |
| Location | Sharjah, United Arab Emirates |
| Phone | +971 54 785 7469 |
| Email | albowry1989@gmail.com |
| Currency | AED |
| Services | Custom Furniture, Interior Fit-Outs, Exhibition Stands |

## Features

- **Dashboard** — live stats: present today, absent/leave, monthly net payroll, attendance %
- **Employees** — add / edit / delete, salary structure (Basic, HRA, Conveyance, Medical, Other), deductions (EPF, ESI, PT, Loan), bank / IBAN details
- **Attendance Register** — monthly grid with Y / P / U / N / H status, click a cell to cycle status, auto totals + monthly statistics, "Mark all present" and "Sundays = Holiday" shortcuts
- **Salary Slips** — professional A4 slip with company logo + tagline, LOP calculation from attendance (Unpaid + No-Show), amount in words, signatures — **one-click PDF download** or Print
- **Payroll Summary** — per-employee gross / deductions / net + CSV export
- **Settings** — company profile, **logo upload**, currency symbol, payroll defaults
- **Backup** — export / import JSON so your data is never lost
- Works **offline** after first load — data is saved in the browser (localStorage)

## How to use

1. Open `index.html` in any modern browser (Chrome / Edge / Firefox).
2. **Employees → Add Employee** — fill details and salary structure (deductions auto-fill if left blank).
3. **Attendance** — pick a month (top-right), click cells to mark Y/P/U/N/H. Auto-saves.
4. **Salary Slips** — choose employee, click **Download PDF** (or Print → Save as PDF).
5. **Settings** — upload your company logo, update company name/address/tagline.

## Deploy on GitHub Pages (free hosting)

1. Create a new GitHub repository (e.g. `albowry-hr`).
2. Upload all files of this folder (`index.html`, `css/`, `js/`, `README.md`).
3. Go to **Settings → Pages → Build and deployment → Deploy from branch**, select `main` / `(root)`.
4. Your app will be live at `https://<your-username>.github.io/<repo>/`.

## Important notes

- Data is stored in the browser's **localStorage** on the device you use it on.
- Use **Settings → Export Backup** regularly, and **Import Backup** to restore on another device.
- The PDF button uses a CDN library when internet is available; without internet it falls back to Print → "Save as PDF" (same result).

## Folder structure

```
albowry-hr/
├── index.html        ← open this file
├── css/
│   └── style.css
├── js/
│   ├── store.js      ← data, seed, calculations
│   └── app.js        ← UI, views, events, printing
└── README.md
```
