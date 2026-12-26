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
import { getTodayInTimezone } from '@supreme/shared';

function addDaysISO(baseISO: string, days: number): string {
  const d = new Date(`${baseISO}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export interface DemoDatabase {
  companies: Company[];
  shifts: Shift[];
  employees: Employee[];
  documents: DocumentRecord[];
  vehicle_passes: VehiclePass[];
  attendance_logs: AttendanceLog[];
  payroll_runs: PayrollRun[];
  payroll_items: PayrollItem[];
  notification_logs: NotificationLog[];
  settings: AppSettings;
  login_otps: Map<
    string,
    {
      employee_id: string;
      channel: 'EMAIL' | 'WHATSAPP';
      destination_masked: string;
      otp_hash: string;
      attempts: number;
      max_attempts: number;
      expires_at: number;
      verified_at: number | null;
      demo_otp: string;
    }
  >;
}

/**
 * Clean synthetic Qatar preview dataset matching the exact SUPREME schema.
 * Real Excel records from All Employees_READY.xlsx & EXPIRY_2_READY-v2.xlsx
 * should be imported via `supabase/seed/import_excel.ts` when Supabase is connected.
 */
export function buildInitialDemoDatabase(): DemoDatabase {
  const today = getTodayInTimezone('Asia/Qatar');
  const now = new Date().toISOString();
  const [yearStr, monthStr] = today.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);

  const companies: Company[] = [
    { id: 'comp-supreme', name: 'Supreme', is_internal: true, created_at: now },
    { id: 'comp-dtl', name: 'DTL', is_internal: false, created_at: now },
    { id: 'comp-other', name: 'Other', is_internal: false, created_at: now },
  ];

  const shifts: Shift[] = [
    {
      id: 'shift-day',
      name: 'General Day Shift',
      start_time: '07:00',
      end_time: '16:00',
      work_hours_per_day: 8,
      grace_minutes: 15,
      weekly_off_days: [5],
    },
    {
      id: 'shift-admin',
      name: 'Office Admin Shift',
      start_time: '08:00',
      end_time: '17:00',
      work_hours_per_day: 8,
      grace_minutes: 15,
      weekly_off_days: [5, 6],
    },
  ];

  const employees: Employee[] = [
    {
      id: 'emp-admin',
      auth_user_id: null,
      employee_code: 'ADMIN-01',
      role: 'admin',
      company_id: 'comp-supreme',
      company_name: 'Supreme',
      full_name: 'FARHAN AHMED (DEMO ADMIN)',
      designation: 'HR & Operations Manager',
      department: 'Management',
      nationality: 'INDIA',
      phone: '+97450001001',
      email: 'admin@supreme-demo.qa',
      basic_salary: 12000,
      default_allowance: 2500,
      shift_id: 'shift-admin',
      shift_name: 'Office Admin Shift',
      joining_date: '2022-03-01',
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'emp-001',
      auth_user_id: null,
      employee_code: 'SUP-001',
      role: 'employee',
      company_id: 'comp-supreme',
      company_name: 'Supreme',
      full_name: 'RAJESH SHARMA',
      designation: 'Civil Engineer',
      department: 'Site Operations',
      nationality: 'INDIA',
      phone: '+97450001002',
      email: 'rajesh@supreme-demo.qa',
      basic_salary: 6500,
      default_allowance: 1200,
      shift_id: 'shift-day',
      shift_name: 'General Day Shift',
      joining_date: '2023-01-15',
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'emp-002',
      auth_user_id: null,
      employee_code: 'SUP-002',
      role: 'employee',
      company_id: 'comp-supreme',
      company_name: 'Supreme',
      full_name: 'BILAL HUSSAIN',
      designation: 'Site Foreman',
      department: 'Site Operations',
      nationality: 'PAKISTAN',
      phone: '+97450001003',
      email: 'bilal@supreme-demo.qa',
      basic_salary: 4200,
      default_allowance: 800,
      shift_id: 'shift-day',
      shift_name: 'General Day Shift',
      joining_date: '2023-06-10',
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'emp-003',
      auth_user_id: null,
      employee_code: 'SUP-003',
      role: 'employee',
      company_id: 'comp-supreme',
      company_name: 'Supreme',
      full_name: 'KAMAL THAPA',
      designation: 'Driver',
      department: 'Logistics',
      nationality: 'NEPAL',
      phone: '+97450001004',
      email: 'kamal@supreme-demo.qa',
      basic_salary: 2800,
      default_allowance: 400,
      shift_id: 'shift-day',
      shift_name: 'General Day Shift',
      joining_date: '2024-02-01',
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'emp-004',
      auth_user_id: null,
      employee_code: 'SUP-004',
      role: 'employee',
      company_id: 'comp-supreme',
      company_name: 'Supreme',
      full_name: 'NUWAN PERERA',
      designation: 'Business Executive',
      department: 'Admin',
      nationality: 'SRILANKA',
      phone: '+97450001005',
      email: 'nuwan@supreme-demo.qa',
      basic_salary: 5500,
      default_allowance: 1000,
      shift_id: 'shift-admin',
      shift_name: 'Office Admin Shift',
      joining_date: '2023-09-20',
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'emp-005',
      auth_user_id: null,
      employee_code: 'SUP-005',
      role: 'employee',
      company_id: 'comp-supreme',
      company_name: 'Supreme',
      full_name: 'ARJUN PATEL',
      designation: 'Technician Gen.',
      department: 'Maintenance',
      nationality: 'INDIA',
      phone: '+97450001006',
      email: 'arjun@supreme-demo.qa',
      basic_salary: 3400,
      default_allowance: 500,
      shift_id: 'shift-day',
      shift_name: 'General Day Shift',
      joining_date: '2024-04-12',
      is_active: true,
      created_at: now,
      updated_at: now,
    },
  ];

  const documents: DocumentRecord[] = [
    {
      id: 'doc-1',
      employee_id: 'emp-001',
      holder_name: 'RAJESH SHARMA',
      company_name: 'Supreme',
      doc_type: 'QID',
      doc_number: '28000001001',
      issue_date: addDaysISO(today, -360),
      expiry_date: addDaysISO(today, 5), // Red Urgent
      is_renewed: false,
      file_url: null,
      remarks: 'Renewal typed',
      updated_at: now,
    },
    {
      id: 'doc-2',
      employee_id: 'emp-001',
      holder_name: 'RAJESH SHARMA',
      company_name: 'Supreme',
      doc_type: 'PASSPORT',
      doc_number: 'P9001234',
      issue_date: '2019-04-10',
      expiry_date: addDaysISO(today, 420), // Safe
      is_renewed: false,
      file_url: null,
      remarks: null,
      updated_at: now,
    },
    {
      id: 'doc-3',
      employee_id: 'emp-002',
      holder_name: 'BILAL HUSSAIN',
      company_name: 'Supreme',
      doc_type: 'QID',
      doc_number: '28500002002',
      issue_date: addDaysISO(today, -380),
      expiry_date: addDaysISO(today, -12), // Expired!
      is_renewed: false,
      file_url: null,
      remarks: 'Pending medical test',
      updated_at: now,
    },
    {
      id: 'doc-4',
      employee_id: 'emp-002',
      holder_name: 'BILAL HUSSAIN',
      company_name: 'Supreme',
      doc_type: 'MOI_PASS',
      doc_number: 'MOI-44210',
      issue_date: addDaysISO(today, -340),
      expiry_date: addDaysISO(today, 18), // Yellow <=30d
      is_renewed: false,
      file_url: null,
      remarks: null,
      updated_at: now,
    },
    {
      id: 'doc-5',
      employee_id: 'emp-003',
      holder_name: 'KAMAL THAPA',
      company_name: 'Supreme',
      doc_type: 'QID',
      doc_number: '29100003003',
      issue_date: addDaysISO(today, -300),
      expiry_date: addDaysISO(today, 220), // Renewed
      is_renewed: true,
      file_url: null,
      remarks: 'Renewed for 1 year',
      updated_at: now,
    },
    {
      id: 'doc-6',
      employee_id: 'emp-004',
      holder_name: 'NUWAN PERERA',
      company_name: 'Supreme',
      doc_type: 'PASSPORT',
      doc_number: 'N7788231',
      issue_date: '2017-01-12',
      expiry_date: addDaysISO(today, 12), // Yellow <=15d
      is_renewed: false,
      file_url: null,
      remarks: 'Embassy appointment booked',
      updated_at: now,
    },
    {
      id: 'doc-7',
      employee_id: 'emp-005',
      holder_name: 'ARJUN PATEL',
      company_name: 'Supreme',
      doc_type: 'VISA',
      doc_number: 'VISA-88120',
      issue_date: addDaysISO(today, -90),
      expiry_date: addDaysISO(today, 95), // Green Safe
      is_renewed: false,
      file_url: null,
      remarks: null,
      updated_at: now,
    },
    {
      id: 'doc-8',
      employee_id: null,
      holder_name: 'SUBCONTRACTOR TECH A',
      company_name: 'DTL',
      doc_type: 'MOI_PASS',
      doc_number: 'MOI-DTL-09',
      issue_date: null,
      expiry_date: addDaysISO(today, 6), // External DTL urgent
      is_renewed: false,
      file_url: null,
      remarks: 'External site pass',
      updated_at: now,
    },
    {
      id: 'doc-9',
      employee_id: null,
      holder_name: 'EXTERNAL OPERATOR B',
      company_name: 'Other',
      doc_type: 'MOI_PASS',
      doc_number: 'MOI-OTH-21',
      issue_date: null,
      expiry_date: addDaysISO(today, -4), // External expired
      is_renewed: false,
      file_url: null,
      remarks: 'Confirm if still on site',
      updated_at: now,
    },
  ];

  const vehicle_passes: VehiclePass[] = [
    {
      id: 'vp-1',
      pass_type: 'AVP_PASS',
      plate_no: '53293',
      vehicle_type: 'JCB',
      company_name: 'Supreme',
      expiry_date: addDaysISO(today, 14),
      is_renewed: false,
      remarks: 'Main site unit',
      updated_at: now,
    },
    {
      id: 'vp-2',
      pass_type: 'AVP_PASS',
      plate_no: '298260',
      vehicle_type: 'TANKER',
      company_name: 'GREEN WAST',
      expiry_date: addDaysISO(today, 160),
      is_renewed: false,
      remarks: null,
      updated_at: now,
    },
    {
      id: 'vp-3',
      pass_type: 'AVP_PASS',
      plate_no: '21115',
      vehicle_type: 'FORKLIFT',
      company_name: 'A PLUS CONTRACTING',
      expiry_date: addDaysISO(today, -2),
      is_renewed: false,
      remarks: 'Renewal required before entry',
      updated_at: now,
    },
    {
      id: 'vp-4',
      pass_type: 'MOI_VEHICLE_PASS',
      plate_no: '260311',
      vehicle_type: 'URVAN BUS',
      company_name: 'Supreme',
      expiry_date: addDaysISO(today, 90),
      is_renewed: false,
      remarks: 'Staff transport',
      updated_at: now,
    },
  ];

  // Seed a few attendance logs for the current month
  const attendance_logs: AttendanceLog[] = [];
  const sampleDays = [-4, -3, -2, -1, 0];
  for (const offset of sampleDays) {
    const dISO = addDaysISO(today, offset);
    for (const [idx, emp] of employees.filter((e) => e.role === 'employee').entries()) {
      const isAbsent = idx === 2 && offset === -2;
      const isLate = idx === 1 && offset === -1;
      attendance_logs.push({
        id: `att-${emp.id}-${dISO}`,
        employee_id: emp.id,
        employee_name: emp.full_name,
        employee_code: emp.employee_code,
        attendance_date: dISO,
        check_in_at: isAbsent ? null : `${dISO}T${isLate ? '07:42' : '06:55'}:00+03:00`,
        check_out_at: isAbsent
          ? null
          : offset === 0 && idx > 2
            ? null
            : `${dISO}T${idx % 2 === 0 ? '17:30' : '16:00'}:00+03:00`,
        status: isAbsent ? 'ABSENT' : isLate ? 'LATE' : 'PRESENT',
        worked_minutes: isAbsent ? 0 : idx % 2 === 0 ? 600 : 480,
        late_minutes: isLate ? 27 : 0,
        overtime_minutes: isAbsent ? 0 : idx % 2 === 0 ? 120 : 0,
        approval_status: offset === 0 ? 'PENDING' : 'APPROVED',
        approved_by: offset === 0 ? null : 'emp-admin',
        source: 'MOBILE_APP',
        check_in_lat: isAbsent ? null : 25.2856 + idx * 0.0002,
        check_in_lng: isAbsent ? null : 51.5312 + idx * 0.0002,
        check_out_lat: isAbsent ? null : 25.2856 + idx * 0.0002,
        check_out_lng: isAbsent ? null : 51.5312 + idx * 0.0002,
        check_in_distance_m: isAbsent ? null : 45 + idx * 25,
        notes: isAbsent ? 'Uninformed absence' : null,
      });
    }
  }

  const notification_logs: NotificationLog[] = [
    {
      id: 'nl-1',
      channel: 'EMAIL',
      target_type: 'DOCUMENT_EXPIRY',
      document_id: 'doc-3',
      vehicle_pass_id: null,
      recipient: 'admin@supreme-demo.qa',
      alert_window: 'EXPIRED',
      status: 'SENT',
      error_message: null,
      sent_at: now,
    },
    {
      id: 'nl-2',
      channel: 'WHATSAPP',
      target_type: 'DOCUMENT_EXPIRY',
      document_id: 'doc-1',
      vehicle_pass_id: null,
      recipient: '+97450001001',
      alert_window: '7D',
      status: 'SENT',
      error_message: null,
      sent_at: now,
    },
  ];

  const settings: AppSettings = {
    id: 1,
    company_name: 'SUPREME',
    timezone: 'Asia/Qatar',
    currency: 'QAR',
    payroll_divisor_mode: 'MONTHLY_CALENDAR',
    payroll_fixed_divisor: 30,
    ot_multiplier: 1.25,
    alert_days: [30, 15, 7],
    office_lat: 25.2854,
    office_lng: 51.531,
    office_radius_meters: 300,
    otp_expiry_minutes: 5,
    admin_alert_email: 'admin@supreme-demo.qa',
    admin_whatsapp_number: '+97450001001',
  };

  return {
    companies,
    shifts,
    employees,
    documents,
    vehicle_passes,
    attendance_logs,
    payroll_runs: [],
    payroll_items: [],
    notification_logs,
    settings,
    login_otps: new Map(),
  };
}

// Keep in-memory state across Next.js route reloads in preview mode
export function getDemoDb(): DemoDatabase {
  const g = globalThis as typeof globalThis & { __supremeDemoDb?: DemoDatabase };
  if (!g.__supremeDemoDb) {
    g.__supremeDemoDb = buildInitialDemoDatabase();
  }
  return g.__supremeDemoDb;
}

export const DEMO_DEFAULT_MONTH = () => {
  const [y, m] = getTodayInTimezone('Asia/Qatar').split('-');
  return { year: Number(y), month: Number(m) };
};
