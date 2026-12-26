# SUPREME HR Platform

Mobile App (**React Native + Expo**) + Admin Web Panel (**Next.js + Tailwind CSS**) + Backend (**Supabase PostgreSQL**) for managing:
- **2-Step OTP Login** (Email / Employee ID / QID + Password → 6-digit Email or WhatsApp OTP)
- **GPS Attendance & Timesheets** (Check-in/out coordinates, office geofence check, overtime, admin approve/reject)
- **Monthly-Wise Salary Payroll** (`28 / 29 / 30 / 31` actual calendar days divisor + `1.25x` OT, `Pending`/`Paid`, QAR)
- **Document & Vehicle Pass Expiry Alerts** (QID, Passport, Staff & External `DTL`/`Other` MOI, AVP Vehicle Passes)
- **Email (Resend) + WhatsApp (Meta/Twilio) Notifications** + **Expo Push Reminders**
- **One-Click Monthly Excel Report (`.xlsx`)** (5 color-coded worksheets via ExcelJS)

## Folder Structure
- `apps/web` — Admin Web Panel (Next.js App Router + API Routes)
- `apps/mobile` — Staff Mobile App (Expo Router, GPS Check-In, Timesheet, Salary, Documents)
- `packages/shared` — Shared types, monthly-wise payroll formula, expiry logic, GPS Haversine helper, Zod schemas
- `supabase/migrations` — PostgreSQL schema (`001`), RLS security (`002`), views & cron (`003`)
- `supabase/functions/check-document-expiry` — Daily 08:00 AM `Asia/Qatar` alert job
- `supabase/seed/import_excel.ts` — One-time importer for `All Employees_READY.xlsx` and `EXPIRY_2_READY-v2.xlsx`

## Quick Start (Local Preview Mode — Without Supabase)
```bash
pnpm install
pnpm dev:web
```
Open `http://localhost:3000/login`
- Preview Admin Login: `ADMIN-01` / `demo1234` (shows a preview OTP banner on Step 2!)
- Preview Mobile Staff Login: `SUP-001` / `demo1234`

## Connect Live Supabase, Email & WhatsApp
1. Copy `.env.example` → `apps/web/.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `SESSION_SECRET` (random 32+ char string)
   - `RESEND_API_KEY` + `EMAIL_FROM` (Email OTP & expiry alerts)
   - `WHATSAPP_ACCESS_TOKEN` + `WHATSAPP_PHONE_NUMBER_ID` (or Twilio credentials)
2. Run SQL migrations in Supabase Dashboard → SQL Editor in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_views_and_cron.sql`
3. Import your existing Excel files:
   ```bash
   # Dry run first
   EXCEL_DIR="/home/antigravity/upload" pnpm import:excel --dry-run

   # Live import into Supabase
   EXCEL_DIR="/home/antigravity/upload" NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... pnpm import:excel
   ```
4. Deploy Edge Function:
   ```bash
   supabase functions deploy check-document-expiry
   ```
5. Run Mobile App on phone with **Expo Go**:
   ```bash
   # Set EXPO_PUBLIC_API_BASE_URL in apps/mobile/.env first
   pnpm dev:mobile
   ```
