export type UserRole = 'admin' | 'hr' | 'employee';

export type DocType = 'QID' | 'PASSPORT' | 'MOI_PASS' | 'VISA';

export type VehiclePassType = 'AVP_PASS' | 'MOI_VEHICLE_PASS';

export type AttendanceStatus =
  | 'PRESENT'
  | 'ABSENT'
  | 'LATE'
  | 'LEAVE'
  | 'HALF_DAY'
  | 'OFF';

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type LeaveType = 'PAID' | 'UNPAID' | 'SICK' | 'ANNUAL';

export type PayrollStatus = 'PENDING' | 'PAID';

export type PayrollDivisorMode = 'MONTHLY_CALENDAR' | 'FIXED';

export type OtpChannel = 'EMAIL' | 'WHATSAPP';

export type NotificationChannel = 'EMAIL' | 'WHATSAPP' | 'PUSH';

export type ExpiryLevel = 'EXPIRED' | 'URGENT_7D' | 'EXPIRING_SOON' | 'SAFE' | 'RENEWED';

export interface Company {
  id: string;
  name: string;
  is_internal: boolean;
  created_at: string;
}

export interface Shift {
  id: string;
  name: string;
  start_time: string; // HH:mm
  end_time: string;   // HH:mm
  work_hours_per_day: number;
  grace_minutes: number;
  weekly_off_days: number[]; // 0=Sun .. 5=Fri .. 6=Sat
}

export interface Employee {
  id: string;
  auth_user_id: string | null;
  employee_code: string;
  role: UserRole;
  company_id: string;
  company_name?: string;
  full_name: string;
  designation: string;
  department: string;
  nationality: string;
  phone: string;
  email: string | null;
  basic_salary: number;
  default_allowance: number;
  shift_id: string;
  shift_name?: string;
  joining_date: string; // YYYY-MM-DD
  is_active: boolean;
  expo_push_token?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentRecord {
  id: string;
  employee_id: string | null;
  holder_name: string;
  company_name: string;
  doc_type: DocType;
  doc_number: string;
  issue_date: string | null;
  expiry_date: string; // YYYY-MM-DD
  is_renewed: boolean;
  file_url: string | null;
  remarks: string | null;
  updated_at: string;
}

export interface VehiclePass {
  id: string;
  pass_type: VehiclePassType;
  plate_no: string;
  vehicle_type: string;
  company_name: string;
  expiry_date: string; // YYYY-MM-DD
  is_renewed: boolean;
  remarks: string | null;
  updated_at: string;
}

export interface AttendanceLog {
  id: string;
  employee_id: string;
  employee_name?: string;
  employee_code?: string;
  attendance_date: string; // YYYY-MM-DD
  check_in_at: string | null;
  check_out_at: string | null;
  status: AttendanceStatus;
  worked_minutes: number;
  late_minutes: number;
  overtime_minutes: number;
  approval_status: ApprovalStatus;
  approved_by: string | null;
  source: 'MOBILE_APP' | 'ADMIN_MANUAL';
  check_in_lat: number | null;
  check_in_lng: number | null;
  check_out_lat: number | null;
  check_out_lng: number | null;
  check_in_distance_m: number | null;
  notes: string | null;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  employee_name?: string;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  reason: string | null;
  status: ApprovalStatus;
  approved_by: string | null;
  created_at: string;
}

export interface PayrollRun {
  id: string;
  month: number; // 1-12
  year: number;
  days_in_month: number;
  status: 'DRAFT' | 'FINALIZED';
  generated_by: string | null;
  generated_at: string;
}

export interface PayrollItem {
  id: string;
  payroll_run_id: string;
  employee_id: string;
  employee_code?: string;
  employee_name?: string;
  designation?: string;
  basic_salary: number;
  working_days: number;
  present_days: number;
  absent_days: number;
  paid_leave_days: number;
  late_days: number;
  regular_hours: number;
  overtime_hours: number;
  absent_deduction: number;
  overtime_pay: number;
  allowances: number;
  other_deductions: number;
  net_salary: number;
  payment_status: PayrollStatus;
  paid_at: string | null;
  payment_method: string | null;
  remarks: string | null;
}

export interface NotificationLog {
  id: string;
  channel: NotificationChannel;
  target_type: 'DOCUMENT_EXPIRY' | 'MONTHLY_SUMMARY' | 'LOGIN_OTP';
  document_id: string | null;
  vehicle_pass_id: string | null;
  recipient: string;
  alert_window: 'EXPIRED' | '7D' | '15D' | '30D' | 'MANUAL' | 'OTP';
  status: 'SENT' | 'FAILED';
  error_message: string | null;
  sent_at: string;
}

export interface AppSettings {
  id: number;
  company_name: string;
  timezone: string;
  currency: string;
  payroll_divisor_mode: PayrollDivisorMode;
  payroll_fixed_divisor: number;
  ot_multiplier: number;
  alert_days: number[];
  office_lat: number | null;
  office_lng: number | null;
  office_radius_meters: number;
  otp_expiry_minutes: number;
  admin_alert_email: string;
  admin_whatsapp_number: string;
}

export interface AuthSessionUser {
  id: string;
  employee_code: string;
  full_name: string;
  role: UserRole;
  email: string | null;
  phone: string;
  designation: string;
  department: string;
}
