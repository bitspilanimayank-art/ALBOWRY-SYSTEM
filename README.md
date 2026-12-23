# Al Bowry Carpentry — HR & Payroll Management

**Carpentry • Interior Fit-Outs • Exhibition Stands — Sharjah, United Arab Emirates · Est. 1989**
*"Transforming Spaces with Expert Craftsmanship."*

A complete, private, **password-protected** company HR suite that runs 100% in the browser.
No Node.js, no server, no database — just HTML, CSS and JavaScript. Deployable on GitHub Pages.

## Modules (v4)

| Module | What it does |
|---|---|
| 🔐 **Lock Screen** | Your own password, hint, remember-me, sign-out, change anytime |
| 📊 **Dashboard** | Live stats, **document-expiry alerts**, upcoming holidays, on-leave today, attendance bars, payroll summary |
| 👥 **Employees** | Full profiles: designation, department, contract type, nationality, phone, email, **Emirates ID + expiry, passport + expiry, visa expiry**, bank/IBAN, notes, **custom earnings & deductions** (editable labels) |
| 📅 **Attendance** | Monthly register (Y/P/U/N/H one-click), weekend & holiday auto-marking, statistics |
| 🌴 **Leaves & Holidays** | Leave records (paid/unpaid → auto-marks attendance), **UAE 2026/27 public holidays pre-loaded** (editable), "Mark H" for all staff |
| 🧾 **Salary Slips** | Auto LOP calculation, **Edit Slip** for monthly bonuses/overtime/fines + note, professional A4 slip with logo & TRN |
| 📑 **Reports** | **Employee Directory PDF**, **Attendance Report PDF**, **Payroll Report PDF** (with signatures), **Leave Report PDF**, **All Slips in one PDF** — plus CSV exports and **WPS bank sheet** |
| ⚙️ **Settings** | Full company profile (name, tagline, est. year, P.O. Box, city, phones, email, website, Instagram, TRN, currency), logo upload, payroll rules (LOP statuses, weekend day), password, backup |

## First start

1. Open `index.html` → create your password (min 4 chars) → optional hint.
2. **Settings** → verify company profile (pre-filled with Al Bowry details), upload logo, set TRN.
3. **Employees** → add your team (documents & salary components).
4. **Attendance** → mark the month (or use quick buttons).
5. **Leaves & Holidays** → record leaves, adjust holiday calendar.
6. **Salary Slips** → review → Edit Slip for extras → Download PDF / All Slips PDF.
7. **Reports** → generate any report as PDF or CSV.

## Deploy on GitHub Pages

1. Upload **the contents** of this folder to your repository **root** — `index.html` must sit directly at the root (not inside a subfolder), or GitHub Pages shows a 404.
2. Repo **Settings → Pages → Deploy from branch → main / (root)**.
3. Live at `https://<username>.github.io/<repo>/`.

## Important notes

- Data + password live in the browser's **localStorage** on that device. **Export Backup** regularly — the JSON contains everything; **Import Backup** restores it on any device.
- Forgot password? "Forgot password?" on the lock screen performs a full reset (erases all data + password). Don't lose it.
- Islamic holiday dates are approximations — update them after official UAE announcements (Leaves & Holidays page).
- PDF buttons use a CDN library when online; offline they fall back to Print → "Save as PDF" (same result).

## Folder structure

```
albowry-hr/
├── index.html        ← open / deploy this
├── css/
│   └── style.css
├── js/
│   ├── store.js      ← data layer, password hashing, payroll math
│   └── app.js        ← UI, lock screen, leaves, reports, PDF engine
└── README.md
```
