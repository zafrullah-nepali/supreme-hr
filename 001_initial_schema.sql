-- ============================================================
-- SUPREME HR PLATFORM — 001 INITIAL SCHEMA (PostgreSQL/Supabase)
-- Includes: Staff, QID/Passport/MOI, AVP Vehicle Passes,
-- GPS Attendance/Timesheets, 2-Step OTP Login, Monthly Payroll,
-- Notification Logs & Settings (Asia/Qatar, QAR)
-- ============================================================

create extension if not exists "pgcrypto";

-- 1. Companies
create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_internal boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Shifts
create table if not exists shifts (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  start_time time not null,
  end_time time not null,
  work_hours_per_day numeric(4,2) not null default 8.00,
  grace_minutes int not null default 15,
  weekly_off_days int[] not null default '{5}' -- Friday (5) in Qatar
);

-- 3. Employees (linked with auth.users)
create table if not exists employees (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  employee_code text not null unique,
  role text not null default 'employee' check (role in ('admin', 'hr', 'employee')),
  company_id uuid not null references companies(id),
  full_name text not null,
  designation text not null,
  department text not null default 'Operations',
  nationality text not null default 'INDIA',
  phone text not null default '',
  email text unique,
  basic_salary numeric(10,2) not null default 0,
  default_allowance numeric(10,2) not null default 0,
  shift_id uuid not null references shifts(id),
  joining_date date not null default current_date,
  is_active boolean not null default true,
  expo_push_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Documents (QID, Passport, MOI Pass, Visa — also supports external/subcontractor MOI)
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid references employees(id) on delete cascade,
  holder_name text not null,
  company_name text not null default 'Supreme',
  doc_type text not null check (doc_type in ('QID', 'PASSPORT', 'MOI_PASS', 'VISA')),
  doc_number text not null default '',
  issue_date date,
  expiry_date date not null,
  is_renewed boolean not null default false,
  file_url text,
  remarks text,
  updated_at timestamptz not null default now()
);

create index if not exists idx_documents_expiry on documents(expiry_date);
create index if not exists idx_documents_employee on documents(employee_id);
create index if not exists idx_documents_type on documents(doc_type);

-- 5. Vehicle Passes (AVP Pass & MOI Vehicle Pass from EXPIRY_2_READY-v2.xlsx)
create table if not exists vehicle_passes (
  id uuid primary key default gen_random_uuid(),
  pass_type text not null check (pass_type in ('AVP_PASS', 'MOI_VEHICLE_PASS')),
  plate_no text not null,
  vehicle_type text not null default '',
  company_name text not null default 'Supreme',
  expiry_date date not null,
  is_renewed boolean not null default false,
  remarks text,
  updated_at timestamptz not null default now()
);

create index if not exists idx_vehicle_passes_expiry on vehicle_passes(expiry_date);

-- 6. Attendance Logs (with GPS coordinates & geofence distance)
create table if not exists attendance_logs (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references employees(id) on delete cascade,
  attendance_date date not null,
  check_in_at timestamptz,
  check_out_at timestamptz,
  status text not null default 'PRESENT' check (status in ('PRESENT', 'ABSENT', 'LATE', 'LEAVE', 'HALF_DAY', 'OFF')),
  worked_minutes int not null default 0,
  late_minutes int not null default 0,
  overtime_minutes int not null default 0,
  approval_status text not null default 'PENDING' check (approval_status in ('PENDING', 'APPROVED', 'REJECTED')),
  approved_by uuid references employees(id),
  source text not null default 'MOBILE_APP' check (source in ('MOBILE_APP', 'ADMIN_MANUAL')),
  check_in_lat double precision,
  check_in_lng double precision,
  check_out_lat double precision,
  check_out_lng double precision,
  check_in_distance_m int,
  notes text,
  unique (employee_id, attendance_date)
);

create index if not exists idx_attendance_date on attendance_logs(attendance_date);
create index if not exists idx_attendance_employee_date on attendance_logs(employee_id, attendance_date);

-- 7. Login OTP Challenges (2-step login verification — hashed OTP only)
create table if not exists login_otps (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references employees(id) on delete cascade,
  channel text not null check (channel in ('EMAIL', 'WHATSAPP')),
  destination_masked text not null,
  otp_hash text not null,
  attempts int not null default 0,
  max_attempts int not null default 5,
  expires_at timestamptz not null,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_login_otps_employee on login_otps(employee_id);
create index if not exists idx_login_otps_expires on login_otps(expires_at);

-- 8. Leave Requests
create table if not exists leave_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references employees(id) on delete cascade,
  leave_type text not null check (leave_type in ('PAID', 'UNPAID', 'SICK', 'ANNUAL')),
  start_date date not null,
  end_date date not null,
  reason text,
  status text not null default 'PENDING' check (status in ('PENDING', 'APPROVED', 'REJECTED')),
  approved_by uuid references employees(id),
  created_at timestamptz not null default now()
);

-- 9. Payroll Runs & Items (monthly-wise calendar days divisor)
create table if not exists payroll_runs (
  id uuid primary key default gen_random_uuid(),
  month int not null check (month between 1 and 12),
  year int not null,
  days_in_month int not null,
  status text not null default 'DRAFT' check (status in ('DRAFT', 'FINALIZED')),
  generated_by uuid references employees(id),
  generated_at timestamptz not null default now(),
  unique (month, year)
);

create table if not exists payroll_items (
  id uuid primary key default gen_random_uuid(),
  payroll_run_id uuid not null references payroll_runs(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  basic_salary numeric(10,2) not null default 0,
  working_days int not null default 0,
  present_days int not null default 0,
  absent_days int not null default 0,
  paid_leave_days int not null default 0,
  late_days int not null default 0,
  regular_hours numeric(7,2) not null default 0,
  overtime_hours numeric(7,2) not null default 0,
  absent_deduction numeric(10,2) not null default 0,
  overtime_pay numeric(10,2) not null default 0,
  allowances numeric(10,2) not null default 0,
  other_deductions numeric(10,2) not null default 0,
  net_salary numeric(10,2) not null default 0,
  payment_status text not null default 'PENDING' check (payment_status in ('PENDING', 'PAID')),
  paid_at timestamptz,
  payment_method text,
  remarks text,
  unique (payroll_run_id, employee_id)
);

-- 10. Notification Logs (Expiry Alerts, Monthly Summaries & OTP Audit)
create table if not exists notification_logs (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('EMAIL', 'WHATSAPP', 'PUSH')),
  target_type text not null check (target_type in ('DOCUMENT_EXPIRY', 'MONTHLY_SUMMARY', 'LOGIN_OTP')),
  document_id uuid references documents(id) on delete set null,
  vehicle_pass_id uuid references vehicle_passes(id) on delete set null,
  recipient text not null,
  alert_window text not null check (alert_window in ('EXPIRED', '7D', '15D', '30D', 'MANUAL', 'OTP')),
  status text not null check (status in ('SENT', 'FAILED')),
  error_message text,
  sent_at timestamptz not null default now()
);

-- 11. App Settings (Singleton row id = 1)
create table if not exists app_settings (
  id int primary key check (id = 1),
  company_name text not null default 'SUPREME',
  timezone text not null default 'Asia/Qatar',
  currency text not null default 'QAR',
  payroll_divisor_mode text not null default 'MONTHLY_CALENDAR' check (payroll_divisor_mode in ('MONTHLY_CALENDAR', 'FIXED')),
  payroll_fixed_divisor int not null default 30,
  ot_multiplier numeric(3,2) not null default 1.25,
  alert_days int[] not null default '{30,15,7}',
  office_lat double precision default 25.2854,
  office_lng double precision default 51.5310,
  office_radius_meters int not null default 300,
  otp_expiry_minutes int not null default 5,
  admin_alert_email text not null default '',
  admin_whatsapp_number text not null default ''
);

-- Default seed data
insert into companies (name, is_internal) values
  ('Supreme', true),
  ('DTL', false),
  ('Other', false)
on conflict (name) do nothing;

insert into shifts (name, start_time, end_time, work_hours_per_day, grace_minutes, weekly_off_days) values
  ('General Day Shift', '07:00', '16:00', 8.00, 15, '{5}'),
  ('Office Admin Shift', '08:00', '17:00', 8.00, 15, '{5,6}')
on conflict (name) do nothing;

insert into app_settings (id) values (1)
on conflict (id) do nothing;

-- Updated_at trigger helper
create or replace function touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_employees_touch on employees;
create trigger trg_employees_touch before update on employees
for each row execute function touch_updated_at();

drop trigger if exists trg_documents_touch on documents;
create trigger trg_documents_touch before update on documents
for each row execute function touch_updated_at();

drop trigger if exists trg_vehicle_passes_touch on vehicle_passes;
create trigger trg_vehicle_passes_touch before update on vehicle_passes
for each row execute function touch_updated_at();
