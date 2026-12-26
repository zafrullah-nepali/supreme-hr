import crypto from 'node:crypto';
import type {
  AppSettings,
  AttendanceLog,
  Company,
  DocumentRecord,
  Employee,
  NotificationLog,
  PayrollItem,
  PayrollRun,
  Shift,
  VehiclePass,
} from '@supreme/shared';
import {
  calculateMonthlyPayroll,
  checkOfficeGeofence,
  evaluateExpiry,
  getDaysInMonth,
  getTodayInTimezone,
} from '@supreme/shared';
import { getSupabaseAdmin, isLiveSupabaseConfigured } from '../supabase/admin';
import { getDemoDb } from './demo-seed';

export function isPreviewMode(): boolean {
  return !isLiveSupabaseConfigured();
}

export async function getSettings(): Promise<AppSettings> {
  if (isPreviewMode()) return getDemoDb().settings;
  const sb = getSupabaseAdmin();
  const { data } = await sb.from('app_settings').select('*').eq('id', 1).single();
  return data as AppSettings;
}

export async function updateSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  if (isPreviewMode()) {
    const db = getDemoDb();
    db.settings = { ...db.settings, ...patch, id: 1 };
    return db.settings;
  }
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from('app_settings')
    .update(patch)
    .eq('id', 1)
    .select('*')
    .single();
  if (error) throw error;
  return data as AppSettings;
}

export async function listCompanies(): Promise<Company[]> {
  if (isPreviewMode()) return getDemoDb().companies;
  const sb = getSupabaseAdmin();
  const { data } = await sb.from('companies').select('*').order('name');
  return (data ?? []) as Company[];
}

export async function listShifts(): Promise<Shift[]> {
  if (isPreviewMode()) return getDemoDb().shifts;
  const sb = getSupabaseAdmin();
  const { data } = await sb.from('shifts').select('*').order('name');
  return (data ?? []) as Shift[];
}

export async function listEmployees(): Promise<Employee[]> {
  if (isPreviewMode()) {
    const db = getDemoDb();
    return db.employees.map((e) => ({
      ...e,
      company_name: db.companies.find((c) => c.id === e.company_id)?.name ?? 'Supreme',
      shift_name: db.shifts.find((s) => s.id === e.shift_id)?.name ?? 'General Day Shift',
    }));
  }
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from('employees')
    .select('*, companies(name), shifts(name)')
    .order('employee_code');
  if (error) throw error;
  return (data ?? []).map((row: Record<string, unknown>) => ({
    ...(row as unknown as Employee),
    company_name: (row.companies as { name?: string } | null)?.name ?? 'Supreme',
    shift_name: (row.shifts as { name?: string } | null)?.name ?? 'General Day Shift',
  }));
}

export async function findEmployeeByIdentifier(identifier: string): Promise<Employee | null> {
  const clean = identifier.trim().toLowerCase();
  const all = await listEmployees();
  const matched = all.find(
    (e) =>
      e.is_active &&
      (e.employee_code.toLowerCase() === clean ||
        (e.email && e.email.toLowerCase() === clean))
  );
  if (matched) return matched;

  // Allow login by QID number as well
  const docs = await listDocuments();
  const qidDoc = docs.find(
    (d) => d.doc_type === 'QID' && d.doc_number.trim().toLowerCase() === clean && d.employee_id
  );
  if (qidDoc?.employee_id) {
    return all.find((e) => e.id === qidDoc.employee_id && e.is_active) ?? null;
  }
  return null;
}

export async function createEmployee(input: {
  employee_code: string;
  full_name: string;
  designation: string;
  department: string;
  nationality: string;
  company_name: string;
  phone: string;
  email?: string;
  role: 'admin' | 'hr' | 'employee';
  basic_salary: number;
  default_allowance: number;
  shift_id: string;
  joining_date: string;
  is_active: boolean;
  qid_number?: string;
  qid_expiry?: string;
  passport_number?: string;
  passport_expiry?: string;
  moi_number?: string;
  moi_expiry?: string;
}): Promise<Employee> {
  const now = new Date().toISOString();
  if (isPreviewMode()) {
    const db = getDemoDb();
    let company = db.companies.find(
      (c) => c.name.toLowerCase() === input.company_name.toLowerCase()
    );
    if (!company) {
      company = {
        id: `comp-${crypto.randomUUID().slice(0, 8)}`,
        name: input.company_name,
        is_internal: false,
        created_at: now,
      };
      db.companies.push(company);
    }
    const emp: Employee = {
      id: `emp-${crypto.randomUUID().slice(0, 8)}`,
      auth_user_id: null,
      employee_code: input.employee_code.toUpperCase(),
      role: input.role,
      company_id: company.id,
      company_name: company.name,
      full_name: input.full_name.toUpperCase(),
      designation: input.designation,
      department: input.department,
      nationality: input.nationality.toUpperCase(),
      phone: input.phone,
      email: input.email || null,
      basic_salary: input.basic_salary,
      default_allowance: input.default_allowance,
      shift_id: input.shift_id,
      shift_name: db.shifts.find((s) => s.id === input.shift_id)?.name ?? 'General Day Shift',
      joining_date: input.joining_date,
      is_active: input.is_active,
      created_at: now,
      updated_at: now,
    };
    db.employees.push(emp);

    const inlineDocs: Array<{ type: DocumentRecord['doc_type']; num?: string; exp?: string }> = [
      { type: 'QID', num: input.qid_number, exp: input.qid_expiry },
      { type: 'PASSPORT', num: input.passport_number, exp: input.passport_expiry },
      { type: 'MOI_PASS', num: input.moi_number, exp: input.moi_expiry },
    ];
    for (const d of inlineDocs) {
      if (d.exp) {
        db.documents.push({
          id: `doc-${crypto.randomUUID().slice(0, 8)}`,
          employee_id: emp.id,
          holder_name: emp.full_name,
          company_name: company.name,
          doc_type: d.type,
          doc_number: d.num || '',
          issue_date: null,
          expiry_date: d.exp,
          is_renewed: false,
          file_url: null,
          remarks: null,
          updated_at: now,
        });
      }
    }
    return emp;
  }

  const sb = getSupabaseAdmin();
  const { data: comp } = await sb
    .from('companies')
    .upsert({ name: input.company_name }, { onConflict: 'name' })
    .select('id, name')
    .single();

  const { data: emp, error } = await sb
    .from('employees')
    .insert({
      employee_code: input.employee_code.toUpperCase(),
      full_name: input.full_name.toUpperCase(),
      designation: input.designation,
      department: input.department,
      nationality: input.nationality.toUpperCase(),
      company_id: comp!.id,
      phone: input.phone,
      email: input.email || null,
      role: input.role,
      basic_salary: input.basic_salary,
      default_allowance: input.default_allowance,
      shift_id: input.shift_id,
      joining_date: input.joining_date,
      is_active: input.is_active,
    })
    .select('*')
    .single();
  if (error) throw error;

  const docsToInsert: Array<{
    employee_id: string;
    holder_name: string;
    company_name: string;
    doc_type: string;
    doc_number: string;
    expiry_date: string;
  }> = [];
  if (input.qid_expiry) {
    docsToInsert.push({
      employee_id: emp.id,
      holder_name: emp.full_name,
      company_name: comp!.name,
      doc_type: 'QID',
      doc_number: input.qid_number || '',
      expiry_date: input.qid_expiry,
    });
  }
  if (input.passport_expiry) {
    docsToInsert.push({
      employee_id: emp.id,
      holder_name: emp.full_name,
      company_name: comp!.name,
      doc_type: 'PASSPORT',
      doc_number: input.passport_number || '',
      expiry_date: input.passport_expiry,
    });
  }
  if (input.moi_expiry) {
    docsToInsert.push({
      employee_id: emp.id,
      holder_name: emp.full_name,
      company_name: comp!.name,
      doc_type: 'MOI_PASS',
      doc_number: input.moi_number || '',
      expiry_date: input.moi_expiry,
    });
  }

  if (docsToInsert.length) {
    await sb.from('documents').insert(docsToInsert);
  }
  return emp as Employee;
}

export async function updateEmployee(id: string, patch: Partial<Employee>): Promise<Employee> {
  if (isPreviewMode()) {
    const db = getDemoDb();
    const idx = db.employees.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Employee not found');
    db.employees[idx] = { ...db.employees[idx], ...patch, updated_at: new Date().toISOString() };
    return db.employees[idx];
  }
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from('employees')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as Employee;
}

export async function listDocuments(employeeId?: string): Promise<DocumentRecord[]> {
  if (isPreviewMode()) {
    const docs = getDemoDb().documents;
    return employeeId ? docs.filter((d) => d.employee_id === employeeId) : [...docs];
  }
  const sb = getSupabaseAdmin();
  let q = sb.from('documents').select('*').order('expiry_date', { ascending: true });
  if (employeeId) q = q.eq('employee_id', employeeId);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as DocumentRecord[];
}

export async function upsertDocument(
  input: Omit<DocumentRecord, 'id' | 'updated_at' | 'issue_date' | 'file_url'> & { id?: string }
): Promise<DocumentRecord> {
  const now = new Date().toISOString();
  if (isPreviewMode()) {
    const db = getDemoDb();
    if (input.id) {
      const idx = db.documents.findIndex((d) => d.id === input.id);
      if (idx === -1) throw new Error('Document not found');
      db.documents[idx] = { ...db.documents[idx], ...input, updated_at: now };
      return db.documents[idx];
    }
    const created: DocumentRecord = {
      id: `doc-${crypto.randomUUID().slice(0, 8)}`,
      employee_id: input.employee_id ?? null,
      holder_name: input.holder_name.toUpperCase(),
      company_name: input.company_name,
      doc_type: input.doc_type,
      doc_number: input.doc_number,
      issue_date: null,
      expiry_date: input.expiry_date,
      is_renewed: input.is_renewed,
      file_url: null,
      remarks: input.remarks ?? null,
      updated_at: now,
    };
    db.documents.push(created);
    return created;
  }
  const sb = getSupabaseAdmin();
  const payload = {
    employee_id: input.employee_id ?? null,
    holder_name: input.holder_name.toUpperCase(),
    company_name: input.company_name,
    doc_type: input.doc_type,
    doc_number: input.doc_number,
    expiry_date: input.expiry_date,
    is_renewed: input.is_renewed,
    remarks: input.remarks ?? null,
  };
  const { data, error } = input.id
    ? await sb.from('documents').update(payload).eq('id', input.id).select('*').single()
    : await sb.from('documents').insert(payload).select('*').single();
  if (error) throw error;
  return data as DocumentRecord;
}

export async function listVehiclePasses(): Promise<VehiclePass[]> {
  if (isPreviewMode()) return [...getDemoDb().vehicle_passes];
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from('vehicle_passes')
    .select('*')
    .order('expiry_date', { ascending: true });
  if (error) throw error;
  return (data ?? []) as VehiclePass[];
}

export async function upsertVehiclePass(
  input: Omit<VehiclePass, 'id' | 'updated_at'> & { id?: string }
): Promise<VehiclePass> {
  const now = new Date().toISOString();
  if (isPreviewMode()) {
    const db = getDemoDb();
    if (input.id) {
      const idx = db.vehicle_passes.findIndex((v) => v.id === input.id);
      if (idx === -1) throw new Error('Vehicle pass not found');
      db.vehicle_passes[idx] = { ...db.vehicle_passes[idx], ...input, updated_at: now };
      return db.vehicle_passes[idx];
    }
    const created: VehiclePass = {
      ...input,
      id: `vp-${crypto.randomUUID().slice(0, 8)}`,
      updated_at: now,
    };
    db.vehicle_passes.push(created);
    return created;
  }
  const sb = getSupabaseAdmin();
  const payload = {
    pass_type: input.pass_type,
    plate_no: input.plate_no,
    vehicle_type: input.vehicle_type,
    company_name: input.company_name,
    expiry_date: input.expiry_date,
    is_renewed: input.is_renewed,
    remarks: input.remarks ?? null,
  };
  const { data, error } = input.id
    ? await sb.from('vehicle_passes').update(payload).eq('id', input.id).select('*').single()
    : await sb.from('vehicle_passes').insert(payload).select('*').single();
  if (error) throw error;
  return data as VehiclePass;
}

export async function listAttendance(filters?: {
  date?: string;
  month?: number;
  year?: number;
  employeeId?: string;
}): Promise<AttendanceLog[]> {
  let rows: AttendanceLog[];
  if (isPreviewMode()) {
    const db = getDemoDb();
    rows = db.attendance_logs.map((a) => {
      const emp = db.employees.find((e) => e.id === a.employee_id);
      return {
        ...a,
        employee_name: emp?.full_name ?? a.employee_name,
        employee_code: emp?.employee_code ?? a.employee_code,
      };
    });
  } else {
    const sb = getSupabaseAdmin();
    let q = sb
      .from('attendance_logs')
      .select('*, employees(full_name, employee_code)')
      .order('attendance_date', { ascending: false });
    if (filters?.date) q = q.eq('attendance_date', filters.date);
    if (filters?.employeeId) q = q.eq('employee_id', filters.employeeId);
    const { data, error } = await q;
    if (error) throw error;
    rows = (data ?? []).map((r: Record<string, unknown>) => ({
      ...(r as unknown as AttendanceLog),
      employee_name: (r.employees as { full_name?: string } | null)?.full_name,
      employee_code: (r.employees as { employee_code?: string } | null)?.employee_code,
    }));
  }

  return rows
    .filter((r) => {
      if (filters?.employeeId && r.employee_id !== filters.employeeId) return false;
      if (filters?.date && r.attendance_date !== filters.date) return false;
      if (filters?.year && filters?.month) {
        const prefix = `${filters.year}-${String(filters.month).padStart(2, '0')}`;
        if (!r.attendance_date.startsWith(prefix)) return false;
      }
      return true;
    })
    .sort((a, b) => b.attendance_date.localeCompare(a.attendance_date));
}

export async function recordGpsAttendanceCheck(params: {
  employeeId: string;
  action: 'CHECK_IN' | 'CHECK_OUT';
  lat?: number;
  lng?: number;
  notes?: string;
}): Promise<{ log: AttendanceLog; geofenceWarning: string | null }> {
  const settings = await getSettings();
  const today = getTodayInTimezone(settings.timezone);
  const nowISO = new Date().toISOString();
  const employees = await listEmployees();
  const emp = employees.find((e) => e.id === params.employeeId);
  if (!emp) throw new Error('Employee not found');
  const shifts = await listShifts();
  const shift = shifts.find((s) => s.id === emp.shift_id) ?? shifts[0];

  const fence =
    params.lat !== undefined && params.lng !== undefined
      ? checkOfficeGeofence(
          params.lat,
          params.lng,
          settings.office_lat,
          settings.office_lng,
          settings.office_radius_meters
        )
      : null;
  const geofenceWarning =
    fence && !fence.withinFence
      ? `Outside office radius (${fence.distanceMeters}m away; allowed ${settings.office_radius_meters}m)`
      : null;

  const existingList = await listAttendance({ date: today, employeeId: emp.id });
  const existing = existingList[0];

  // Calculate late minutes on check-in in Qatar local time
  const qatarTimeStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: settings.timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
  const [curH, curM] = qatarTimeStr.split(':').map(Number);
  const [shH, shM] = shift.start_time.split(':').map(Number);
  const lateMins = Math.max(0, curH * 60 + curM - (shH * 60 + shM + shift.grace_minutes));

  if (params.action === 'CHECK_IN') {
    const newLog: AttendanceLog = existing
      ? {
          ...existing,
          check_in_at: existing.check_in_at ?? nowISO,
          check_in_lat: params.lat ?? existing.check_in_lat,
          check_in_lng: params.lng ?? existing.check_in_lng,
          check_in_distance_m: fence?.distanceMeters ?? existing.check_in_distance_m,
          notes: params.notes ?? existing.notes,
        }
      : {
          id: `att-${crypto.randomUUID().slice(0, 8)}`,
          employee_id: emp.id,
          employee_name: emp.full_name,
          employee_code: emp.employee_code,
          attendance_date: today,
          check_in_at: nowISO,
          check_out_at: null,
          status: lateMins > 0 ? 'LATE' : 'PRESENT',
          worked_minutes: 0,
          late_minutes: lateMins,
          overtime_minutes: 0,
          approval_status: 'PENDING',
          approved_by: null,
          source: 'MOBILE_APP',
          check_in_lat: params.lat ?? null,
          check_in_lng: params.lng ?? null,
          check_out_lat: null,
          check_out_lng: null,
          check_in_distance_m: fence?.distanceMeters ?? null,
          notes: params.notes ?? geofenceWarning,
        };

    if (isPreviewMode()) {
      const db = getDemoDb();
      const idx = db.attendance_logs.findIndex(
        (a) => a.employee_id === emp.id && a.attendance_date === today
      );
      if (idx >= 0) db.attendance_logs[idx] = newLog;
      else db.attendance_logs.push(newLog);
    } else {
      const sb = getSupabaseAdmin();
      const { employee_name, employee_code, id, ...payload } = newLog;
      await sb
        .from('attendance_logs')
        .upsert(payload, { onConflict: 'employee_id,attendance_date' });
    }
    return { log: newLog, geofenceWarning };
  }

  // CHECK_OUT
  const checkInAt = existing?.check_in_at ? new Date(existing.check_in_at).getTime() : Date.now();
  const workedMins = Math.max(0, Math.round((Date.now() - checkInAt) / 60_000));
  const shiftMins = Math.round(shift.work_hours_per_day * 60);
  const overtimeMins = Math.max(0, workedMins - shiftMins);

  const updatedLog: AttendanceLog = existing
    ? {
        ...existing,
        check_out_at: nowISO,
        check_out_lat: params.lat ?? null,
        check_out_lng: params.lng ?? null,
        worked_minutes: workedMins,
        overtime_minutes: overtimeMins,
        notes: params.notes ?? existing.notes,
      }
    : {
        id: `att-${crypto.randomUUID().slice(0, 8)}`,
        employee_id: emp.id,
        employee_name: emp.full_name,
        employee_code: emp.employee_code,
        attendance_date: today,
        check_in_at: nowISO,
        check_out_at: nowISO,
        status: 'PRESENT',
        worked_minutes: 0,
        late_minutes: 0,
        overtime_minutes: 0,
        approval_status: 'PENDING',
        approved_by: null,
        source: 'MOBILE_APP',
        check_in_lat: params.lat ?? null,
        check_in_lng: params.lng ?? null,
        check_out_lat: params.lat ?? null,
        check_out_lng: params.lng ?? null,
        check_in_distance_m: fence?.distanceMeters ?? null,
        notes: params.notes ?? 'Auto check-in on check-out',
      };

  if (isPreviewMode()) {
    const db = getDemoDb();
    const idx = db.attendance_logs.findIndex(
      (a) => a.employee_id === emp.id && a.attendance_date === today
    );
    if (idx >= 0) db.attendance_logs[idx] = updatedLog;
    else db.attendance_logs.push(updatedLog);
  } else {
    const sb = getSupabaseAdmin();
    const { employee_name, employee_code, id, ...payload } = updatedLog;
    await sb
      .from('attendance_logs')
      .upsert(payload, { onConflict: 'employee_id,attendance_date' });
  }
  return { log: updatedLog, geofenceWarning };
}

export async function updateAttendanceAdmin(
  id: string,
  patch: Partial<Pick<AttendanceLog, 'status' | 'approval_status' | 'worked_minutes' | 'overtime_minutes' | 'notes'>>,
  adminId: string
): Promise<AttendanceLog> {
  if (isPreviewMode()) {
    const db = getDemoDb();
    const idx = db.attendance_logs.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error('Attendance record not found');
    db.attendance_logs[idx] = {
      ...db.attendance_logs[idx],
      ...patch,
      approved_by: patch.approval_status === 'APPROVED' ? adminId : db.attendance_logs[idx].approved_by,
    };
    return db.attendance_logs[idx];
  }
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from('attendance_logs')
    .update({
      ...patch,
      approved_by: patch.approval_status === 'APPROVED' ? adminId : undefined,
    })
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as AttendanceLog;
}

export async function generateOrFetchPayroll(
  year: number,
  month: number,
  regenerate = false,
  generatedBy = 'emp-admin'
): Promise<{ run: PayrollRun; items: PayrollItem[] }> {
  const settings = await getSettings();
  const daysInMonth = getDaysInMonth(year, month);
  const employees = (await listEmployees()).filter((e) => e.is_active && e.role === 'employee');
  const shifts = await listShifts();
  const logs = await listAttendance({ year, month });

  const buildItems = (runId: string): PayrollItem[] =>
    employees.map((emp) => {
      const empLogs = logs.filter((l) => l.employee_id === emp.id);
      const presentDays = empLogs.filter((l) => l.status === 'PRESENT' || l.status === 'LATE').length;
      const absentDays = empLogs.filter((l) => l.status === 'ABSENT').length;
      const halfDays = empLogs.filter((l) => l.status === 'HALF_DAY').length;
      const paidLeaveDays = empLogs.filter((l) => l.status === 'LEAVE').length;
      const lateDays = empLogs.filter((l) => l.status === 'LATE').length;
      const regularHours =
        Math.round((empLogs.reduce((s, l) => s + l.worked_minutes - l.overtime_minutes, 0) / 60) * 100) /
        100;
      const overtimeHours =
        Math.round((empLogs.reduce((s, l) => s + l.overtime_minutes, 0) / 60) * 100) / 100;
      const shift = shifts.find((s) => s.id === emp.shift_id);

      const calc = calculateMonthlyPayroll({
        basicSalary: emp.basic_salary,
        month,
        year,
        divisorMode: settings.payroll_divisor_mode,
        fixedDivisor: settings.payroll_fixed_divisor,
        workHoursPerDay: shift?.work_hours_per_day ?? 8,
        otMultiplier: settings.ot_multiplier,
        absentDays,
        halfDays,
        overtimeHours,
        allowances: emp.default_allowance,
        otherDeductions: 0,
      });

      return {
        id: `pi-${year}-${month}-${emp.id}`,
        payroll_run_id: runId,
        employee_id: emp.id,
        employee_code: emp.employee_code,
        employee_name: emp.full_name,
        designation: emp.designation,
        basic_salary: emp.basic_salary,
        working_days: calc.divisorDays,
        present_days: presentDays,
        absent_days: absentDays,
        paid_leave_days: paidLeaveDays,
        late_days: lateDays,
        regular_hours: Math.max(0, regularHours),
        overtime_hours: overtimeHours,
        absent_deduction: calc.absentDeduction,
        overtime_pay: calc.overtimePay,
        allowances: calc.allowances,
        other_deductions: calc.otherDeductions,
        net_salary: calc.netSalary,
        payment_status: 'PENDING',
        paid_at: null,
        payment_method: null,
        remarks: null,
      };
    });

  if (isPreviewMode()) {
    const db = getDemoDb();
    let run = db.payroll_runs.find((r) => r.year === year && r.month === month);
    if (!run || regenerate) {
      if (!run) {
        run = {
          id: `pr-${year}-${month}`,
          month,
          year,
          days_in_month: daysInMonth,
          status: 'DRAFT',
          generated_by: generatedBy,
          generated_at: new Date().toISOString(),
        };
        db.payroll_runs.push(run);
      } else {
        run.days_in_month = daysInMonth;
        run.generated_at = new Date().toISOString();
      }
      db.payroll_items = db.payroll_items.filter((i) => i.payroll_run_id !== run!.id);
      const freshItems = buildItems(run.id);
      db.payroll_items.push(...freshItems);
    }
    const items = db.payroll_items.filter((i) => i.payroll_run_id === run!.id);
    return { run, items };
  }

  const sb = getSupabaseAdmin();
  let { data: run } = await sb
    .from('payroll_runs')
    .select('*')
    .eq('year', year)
    .eq('month', month)
    .maybeSingle();

  if (!run || regenerate) {
    const { data: upserted } = await sb
      .from('payroll_runs')
      .upsert(
        {
          month,
          year,
          days_in_month: daysInMonth,
          status: 'DRAFT',
          generated_by: generatedBy,
          generated_at: new Date().toISOString(),
        },
        { onConflict: 'month,year' }
      )
      .select('*')
      .single();
    run = upserted;
    const freshItems = buildItems(run!.id).map(({ id, employee_code, employee_name, designation, ...rest }) => rest);
    await sb.from('payroll_items').upsert(freshItems, { onConflict: 'payroll_run_id,employee_id' });
  }

  const { data: items } = await sb
    .from('payroll_items')
    .select('*, employees(employee_code, full_name, designation)')
    .eq('payroll_run_id', run!.id);

  return {
    run: run as PayrollRun,
    items: (items ?? []).map((i: Record<string, unknown>) => ({
      ...(i as unknown as PayrollItem),
      employee_code: (i.employees as { employee_code?: string } | null)?.employee_code,
      employee_name: (i.employees as { full_name?: string } | null)?.full_name,
      designation: (i.employees as { designation?: string } | null)?.designation,
    })),
  };
}

export async function updatePayrollItemStatus(
  itemId: string,
  patch: Partial<Pick<PayrollItem, 'payment_status' | 'payment_method' | 'allowances' | 'other_deductions' | 'remarks'>>
): Promise<PayrollItem> {
  if (isPreviewMode()) {
    const db = getDemoDb();
    const idx = db.payroll_items.findIndex((i) => i.id === itemId);
    if (idx === -1) throw new Error('Payroll item not found');
    const cur = db.payroll_items[idx];
    const allowances = patch.allowances ?? cur.allowances;
    const otherDeductions = patch.other_deductions ?? cur.other_deductions;
    const netSalary = Math.max(
      0,
      Math.round((cur.basic_salary - cur.absent_deduction + cur.overtime_pay + allowances - otherDeductions) * 100) /
        100
    );
    db.payroll_items[idx] = {
      ...cur,
      ...patch,
      allowances,
      other_deductions: otherDeductions,
      net_salary: netSalary,
      paid_at: patch.payment_status === 'PAID' ? new Date().toISOString() : patch.payment_status === 'PENDING' ? null : cur.paid_at,
    };
    return db.payroll_items[idx];
  }
  const sb = getSupabaseAdmin();
  const { data: cur } = await sb.from('payroll_items').select('*').eq('id', itemId).single();
  const allowances = patch.allowances ?? cur!.allowances;
  const otherDeductions = patch.other_deductions ?? cur!.other_deductions;
  const netSalary = Math.max(
    0,
    Math.round((cur!.basic_salary - cur!.absent_deduction + cur!.overtime_pay + allowances - otherDeductions) * 100) /
      100
  );
  const { data, error } = await sb
    .from('payroll_items')
    .update({
      ...patch,
      allowances,
      other_deductions: otherDeductions,
      net_salary: netSalary,
      paid_at: patch.payment_status === 'PAID' ? new Date().toISOString() : patch.payment_status === 'PENDING' ? null : cur!.paid_at,
    })
    .eq('id', itemId)
    .select('*')
    .single();
  if (error) throw error;
  return data as PayrollItem;
}

export async function listNotificationLogs(): Promise<NotificationLog[]> {
  if (isPreviewMode()) return [...getDemoDb().notification_logs].reverse();
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from('notification_logs')
    .select('*')
    .order('sent_at', { ascending: false })
    .limit(50);
  return (data ?? []) as NotificationLog[];
}

export async function addNotificationLog(
  entry: Omit<NotificationLog, 'id' | 'sent_at'>
): Promise<void> {
  if (isPreviewMode()) {
    getDemoDb().notification_logs.push({
      ...entry,
      id: `nl-${crypto.randomUUID().slice(0, 8)}`,
      sent_at: new Date().toISOString(),
    });
    return;
  }
  const sb = getSupabaseAdmin();
  await sb.from('notification_logs').insert(entry);
}

export async function getUnifiedExpirySummary() {
  const settings = await getSettings();
  const today = getTodayInTimezone(settings.timezone);
  const [docs, passes] = await Promise.all([listDocuments(), listVehiclePasses()]);

  const items = [
    ...docs.map((d) => ({
      source: 'DOCUMENT' as const,
      id: d.id,
      name: d.holder_name,
      category: d.doc_type,
      refNumber: d.doc_number,
      company: d.company_name,
      expiryDate: d.expiry_date,
      isRenewed: d.is_renewed,
      remarks: d.remarks,
      eval: evaluateExpiry(d.expiry_date, d.is_renewed, today),
    })),
    ...passes.map((v) => ({
      source: 'VEHICLE_PASS' as const,
      id: v.id,
      name: `${v.plate_no} (${v.vehicle_type})`,
      category: v.pass_type,
      refNumber: v.plate_no,
      company: v.company_name,
      expiryDate: v.expiry_date,
      isRenewed: v.is_renewed,
      remarks: v.remarks,
      eval: evaluateExpiry(v.expiry_date, v.is_renewed, today),
    })),
  ].sort((a, b) => a.eval.remainingDays - b.eval.remainingDays);

  return {
    today,
    counts: {
      total: items.length,
      expired: items.filter((i) => i.eval.level === 'EXPIRED').length,
      urgent7d: items.filter((i) => i.eval.level === 'URGENT_7D').length,
      expiring30d: items.filter((i) => i.eval.level === 'EXPIRING_SOON').length,
      safe: items.filter((i) => i.eval.level === 'SAFE').length,
      renewed: items.filter((i) => i.eval.level === 'RENEWED').length,
    },
    items,
  };
}
