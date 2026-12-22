# Al Bowry Carpentry — HR & Payroll Management

**Carpentry • Interior Fit-Outs • Exhibition Stands — Sharjah, United Arab Emirates**
*"Transforming Spaces with Expert Craftsmanship."*

A complete, private, **password-protected** HR & Payroll system that runs 100% in the browser.
No Node.js, no server, no database — just HTML, CSS and JavaScript. Deployable on GitHub Pages.

## What's inside (v3)

- 🔐 **Password lock** — create your own password on first start, optional hint, "remember me", change password anytime from Settings, sign-out button
- 👥 **Employees** — add / edit / delete, any **custom earning components** (Basic, HRA, overtime, anything — editable labels) and **custom deductions** (loans, fines, anything), bank/IBAN, notes
- 📅 **Attendance register** — monthly grid, Y / P / U / N / H per day (one click), auto totals & statistics, "mark all present" and "Sundays = holiday" shortcuts
- 🧾 **Salary slips** — generated automatically with **LOP** (loss-of-pay) proportional deduction; fully **editable per month**: add one-time bonuses, overtime, fines or a note to any slip without touching base salary
- 🖨️ **Print & PDF** — single slip PDF, **all slips in one PDF**, print, payroll CSV export; professional A4 layout with logo, TRN, amount in words
- ⚙️ **Settings** — company profile, logo upload, currency, TRN, slip footer note, **payroll rules** (choose which statuses count as LOP), security, backup
- 💾 **Backup** — export / import a single JSON file containing everything (works across devices)
- Starts **empty** (no demo workers) — add your real team

## First start

1. Open `index.html` → create your password (min 4 characters) → optional hint.
2. **Settings** → check company profile, upload logo, set TRN/currency.
3. **Employees** → add your team with their salary components.
4. **Attendance** → mark the month.
5. **Salary Slips** → review, "Edit Slip" for monthly extras, Download PDF / All Slips PDF.

## Deploy on GitHub Pages

1. Upload **the contents** of this folder to your repository **root** — `index.html` must sit directly at the root, not inside a subfolder. A root `index.html` is required or GitHub Pages shows a 404.
2. Repo **Settings → Pages → Deploy from branch → main / (root)**.
3. Site goes live at `https://<username>.github.io/<repo>/`.

## Important notes

- Data + password are stored in the browser's **localStorage** on that device. **Export Backup** regularly; **Import Backup** restores everything on another device (backup includes the password hash, so keep it safe).
- Forgot your password? From the lock screen, "Forgot password?" performs a full reset (erases all data + password) — so don't lose it.
- The PDF button uses a CDN library when online; offline it falls back to the browser's Print → "Save as PDF" (identical result).
- Employee IDs auto-generate as ALB-001, ALB-002… (editable).

## Folder structure

```
albowry-hr/
├── index.html        ← open / deploy this
├── css/
│   └── style.css
├── js/
│   ├── store.js      ← data layer, password hashing, payroll math
│   └── app.js        ← UI, lock screen, slip editing, printing
└── README.md
```
