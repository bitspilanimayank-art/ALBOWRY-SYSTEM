# Al Bowry Carpentry — HR & Payroll Management

**Carpentry • Interior Fit-Outs • Exhibition Stands — Sharjah, United Arab Emirates · Est. 1989**
*"Transforming Spaces with Expert Craftsmanship."*

A complete, private, **password-protected** company HR suite that runs 100% in the browser.
No Node.js, no server, no database — just HTML, CSS and JavaScript. Deployable on GitHub Pages.

## Modules (v5)

| Module | What it does |
|---|---|
| 🔐 **Lock Screen** | Your own password, hint, remember-me, sign-out, change anytime |
| 📊 **Dashboard** | Live stats, **document-expiry alerts**, upcoming holidays, on-leave today, attendance bars, payroll summary |
| 👥 **Employees** | Full profiles: designation, department, contract type, **Pay Type (Permanent / Hourly / Temporary) + Hourly Rate**, nationality, phone, email, **Emirates ID + expiry, passport + expiry, visa expiry**, bank/IBAN, notes, **custom earnings & deductions** (editable labels) |
| 📅 **Attendance** | Monthly register with a **day editor** — set **Present / Sick-Paid / Unpaid / Absent / Holiday**, enter **per-day Overtime hours**, and mark **No-Food / No-Ticket** days (9.5 paid hrs). Auto weekend & holiday marking, statistics |
| 🌴 **Leaves & Holidays** | Leave records (paid/unpaid → auto-marks attendance), **UAE 2026/27 public holidays pre-loaded** (editable), "Mark H" for all staff |
| 🧾 **Salary Slips** | Automatic salary calculation by your company formula, **Edit Slip** for monthly bonuses/overtime/fines + note, professional A4 slip with logo & TRN |
| 📑 **Reports** | **Employee Directory PDF**, **Attendance Report PDF**, **Payroll Report PDF** (with signatures), **Leave Report PDF**, **All Slips in one PDF** — plus CSV exports and **WPS bank sheet** |
| ⚙️ **Settings** | Company profile, logo, payroll rules (LOP statuses, weekend), **Shift Timings & Overtime Rules**, **Cloud Sync (Firebase)**, password, backup |

## Salary formula (your rules)

| Parameter | Permanent | Hourly | Temporary |
|---|---|---|---|
| Shift | 08:00 – 18:00, break 1.25h included | per agreement | per agreement |
| Standard paid hours | 10.00 h/day | actual × rate | 10.00 h/day (default) |
| No-food / ticket rule | 9.50 h (9h 30m) paid | per agreement | 9.50 h |
| Pay basis | Fixed monthly + OT | 8 / 9 / 10 AED/hr (or agreed) | daily/hourly per agreement |
| Normal OT multiplier | 1.00× | 1.00× | 1.00× |
| Holiday / rest-day OT | 1.00× | 1.00× | 1.00× |
| Grace after shift | 0 min (immediate OT) | 0 | 0 |

All parameters live in **Settings → Shift Timings & Overtime Rules** and are applied automatically to every slip.

## Cloud sync (optional, Firebase)

1. In the Firebase console create a project → enable **Firestore** (test mode) and **Authentication → Email/Password**.
2. **Settings → Cloud Sync** → paste your `firebaseConfig` (Project Settings → Your apps → SDK setup), enter the account email & password, click **Connect & Sign In**.
3. **Upload** pushes your data to Firestore; **Download** pulls it to this browser. The app keeps working fully offline and falls back to local storage if cloud is unavailable.
4. The config is stored only in this browser (the Firebase web API key is intended to be public — access is controlled by Firestore security rules).

## First start

1. Open `index.html` → create your password (min 4 chars) → optional hint.
2. **Settings** → verify company profile (pre-filled with Al Bowry details), upload logo, set TRN, review the OT rules.
3. **Employees** → add your team (Pay Type, hourly rate, documents & salary components).
4. **Attendance** → click any day cell to set status, overtime and no-food days (or use quick buttons).
5. **Leaves & Holidays** → record leaves, adjust holiday calendar.
6. **Salary Slips** → review the auto-calculated slip → Edit Slip for extras → Download PDF / All Slips PDF.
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

```text
albowry-hr/
├── index.html        ← open / deploy this
├── css/
│   └── style.css
├── js/
│   ├── store.js      ← data layer v5, password hashing, payroll engine
│   ├── firebase.js   ← optional Firebase cloud-sync adapter
│   └── app.js        ← UI, lock screen, attendance, leaves, reports, PDF engine
└── README.md
```
