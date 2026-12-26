import { z } from 'zod';

export const loginStep1Schema = z.object({
  identifier: z.string().trim().min(2, 'Enter Email or Employee ID'),
  password: z.string().min(4, 'Password is required'),
  channel: z.enum(['EMAIL', 'WHATSAPP']).default('EMAIL'),
});

export const verifyOtpSchema = z.object({
  challengeId: z.string().min(1, 'Missing OTP challenge'),
  otp: z.string().regex(/^\d{6}$/, 'Enter 6-digit OTP code'),
});

export const employeeFormSchema = z.object({
  employee_code: z.string().trim().min(2),
  full_name: z.string().trim().min(2),
  designation: z.string().trim().min(2),
  department: z.string().trim().min(1).default('Operations'),
  nationality: z.string().trim().min(2).default('INDIA'),
  company_name: z.string().trim().min(1).default('Supreme'),
  phone: z.string().trim().min(6),
  email: z.string().trim().email().optional().or(z.literal('')),
  role: z.enum(['admin', 'hr', 'employee']).default('employee'),
  basic_salary: z.coerce.number().min(0),
  default_allowance: z.coerce.number().min(0).default(0),
  shift_id: z.string().min(1),
  joining_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  is_active: z.boolean().default(true),
  // Optional inline docs on add/edit
  qid_number: z.string().trim().optional(),
  qid_expiry: z.string().optional(),
  passport_number: z.string().trim().optional(),
  passport_expiry: z.string().optional(),
  moi_number: z.string().trim().optional(),
  moi_expiry: z.string().optional(),
});

export const attendanceCheckSchema = z.object({
  action: z.enum(['CHECK_IN', 'CHECK_OUT']),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  notes: z.string().max(300).optional(),
});

export const documentFormSchema = z.object({
  employee_id: z.string().nullable().optional(),
  holder_name: z.string().trim().min(2),
  company_name: z.string().trim().min(1),
  doc_type: z.enum(['QID', 'PASSPORT', 'MOI_PASS', 'VISA']),
  doc_number: z.string().trim().default(''),
  expiry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  is_renewed: z.boolean().default(false),
  remarks: z.string().optional(),
});

export const vehiclePassSchema = z.object({
  pass_type: z.enum(['AVP_PASS', 'MOI_VEHICLE_PASS']),
  plate_no: z.string().trim().min(1),
  vehicle_type: z.string().trim().min(1),
  company_name: z.string().trim().min(1),
  expiry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  is_renewed: z.boolean().default(false),
  remarks: z.string().optional(),
});
