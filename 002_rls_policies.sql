-- ============================================================
-- SUPREME HR PLATFORM — 002 ROW LEVEL SECURITY (RLS) POLICIES
-- Idempotent (safe to re-run without "already exists" errors)
-- Employees see ONLY their own data.
-- Admin / HR have full management access.
-- login_otps is strictly server-side (service_role only).
-- ============================================================

alter table companies enable row level security;
alter table shifts enable row level security;
alter table employees enable row level security;
alter table documents enable row level security;
alter table vehicle_passes enable row level security;
alter table attendance_logs enable row level security;
alter table login_otps enable row level security;
alter table leave_requests enable row level security;
alter table payroll_runs enable row level security;
alter table payroll_items enable row level security;
alter table notification_logs enable row level security;
alter table app_settings enable row level security;

-- Helper functions
create or replace function current_employee_id()
returns uuid language sql stable security definer as $$
  select id from employees where auth_user_id = auth.uid() limit 1;
$$;

create or replace function is_admin_or_hr()
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from employees
    where auth_user_id = auth.uid()
      and role in ('admin', 'hr')
      and is_active = true
  );
$$;

-- Companies & Shifts (read for authenticated, write for admin/hr)
drop policy if exists "auth_read_companies" on companies;
create policy "auth_read_companies" on companies for select using (auth.uid() is not null);
drop policy if exists "admin_manage_companies" on companies;
create policy "admin_manage_companies" on companies for all using (is_admin_or_hr());

drop policy if exists "auth_read_shifts" on shifts;
create policy "auth_read_shifts" on shifts for select using (auth.uid() is not null);
drop policy if exists "admin_manage_shifts" on shifts;
create policy "admin_manage_shifts" on shifts for all using (is_admin_or_hr());

-- Employees
drop policy if exists "emp_read_self" on employees;
create policy "emp_read_self" on employees for select
  using (auth_user_id = auth.uid() or is_admin_or_hr());
drop policy if exists "admin_manage_employees" on employees;
create policy "admin_manage_employees" on employees for all
  using (is_admin_or_hr());

-- Documents (QID, Passport, MOI/Visa)
drop policy if exists "emp_read_own_docs" on documents;
create policy "emp_read_own_docs" on documents for select
  using (employee_id = current_employee_id() or is_admin_or_hr());
drop policy if exists "admin_manage_docs" on documents;
create policy "admin_manage_docs" on documents for all
  using (is_admin_or_hr());

-- Vehicle Passes (Admin / HR only)
drop policy if exists "admin_manage_vehicle_passes" on vehicle_passes;
create policy "admin_manage_vehicle_passes" on vehicle_passes for all
  using (is_admin_or_hr());

-- Attendance Logs (Employee can read & check-in/out self; Admin/HR full)
drop policy if exists "emp_read_own_attendance" on attendance_logs;
create policy "emp_read_own_attendance" on attendance_logs for select
  using (employee_id = current_employee_id() or is_admin_or_hr());
drop policy if exists "emp_insert_own_attendance" on attendance_logs;
create policy "emp_insert_own_attendance" on attendance_logs for insert
  with check (employee_id = current_employee_id() or is_admin_or_hr());
drop policy if exists "emp_update_own_today_checkout" on attendance_logs;
create policy "emp_update_own_today_checkout" on attendance_logs for update
  using (
    (employee_id = current_employee_id() and attendance_date = (now() at time zone 'Asia/Qatar')::date)
    or is_admin_or_hr()
  );
drop policy if exists "admin_delete_attendance" on attendance_logs;
create policy "admin_delete_attendance" on attendance_logs for delete
  using (is_admin_or_hr());

-- Leave Requests
drop policy if exists "emp_read_own_leaves" on leave_requests;
create policy "emp_read_own_leaves" on leave_requests for select
  using (employee_id = current_employee_id() or is_admin_or_hr());
drop policy if exists "emp_create_own_leaves" on leave_requests;
create policy "emp_create_own_leaves" on leave_requests for insert
  with check (employee_id = current_employee_id());
drop policy if exists "admin_manage_leaves" on leave_requests;
create policy "admin_manage_leaves" on leave_requests for update
  using (is_admin_or_hr());

-- Payroll (Employee reads own read-only slip; Admin/HR manages)
drop policy if exists "emp_read_own_payroll_items" on payroll_items;
create policy "emp_read_own_payroll_items" on payroll_items for select
  using (employee_id = current_employee_id() or is_admin_or_hr());
drop policy if exists "admin_manage_payroll_items" on payroll_items;
create policy "admin_manage_payroll_items" on payroll_items for all
  using (is_admin_or_hr());

drop policy if exists "admin_manage_payroll_runs" on payroll_runs;
create policy "admin_manage_payroll_runs" on payroll_runs for all
  using (is_admin_or_hr());

-- Notifications & Settings (Admin / HR only)
drop policy if exists "admin_manage_notifications" on notification_logs;
create policy "admin_manage_notifications" on notification_logs for all
  using (is_admin_or_hr());
drop policy if exists "auth_read_settings" on app_settings;
create policy "auth_read_settings" on app_settings for select
  using (auth.uid() is not null);
drop policy if exists "admin_update_settings" on app_settings;
create policy "admin_update_settings" on app_settings for update
  using (is_admin_or_hr());

-- login_otps: NO public policies — strictly accessed by server service_role key!

-- Private Storage Bucket for scanned QID / Passport / MOI copies
insert into storage.buckets (id, name, public)
values ('employee-documents', 'employee-documents', false)
on conflict (id) do nothing;

drop policy if exists "admin_storage_all" on storage.objects;
create policy "admin_storage_all" on storage.objects for all
  using (bucket_id = 'employee-documents' and is_admin_or_hr());
drop policy if exists "emp_storage_read_own" on storage.objects;
create policy "emp_storage_read_own" on storage.objects for select
  using (
    bucket_id = 'employee-documents'
    and (storage.foldername(name))[1] = current_employee_id()::text
  );
