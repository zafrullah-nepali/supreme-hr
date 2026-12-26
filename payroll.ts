import type { PayrollDivisorMode } from './types';

export interface PayrollCalcInput {
  basicSalary: number;
  month: number; // 1-12
  year: number;
  divisorMode?: PayrollDivisorMode;
  fixedDivisor?: number;
  workHoursPerDay?: number;
  otMultiplier?: number;
  absentDays: number;
  halfDays?: number;
  overtimeHours: number;
  allowances?: number;
  otherDeductions?: number;
}

export interface PayrollCalcResult {
  daysInMonth: number;
  divisorDays: number;
  dailyRate: number;
  hourlyRate: number;
  absentDeduction: number;
  overtimePay: number;
  allowances: number;
  otherDeductions: number;
  netSalary: number;
}

/**
 * Returns actual calendar days in a given month (28/29/30/31)
 */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Monthly-wise Payroll Calculation Formula:
 * - divisorDays = actual calendar days in month (e.g., Feb=28/29, Apr=30, Dec=31)
 *   when divisorMode = 'MONTHLY_CALENDAR' (default), or fixedDivisor otherwise.
 * - dailyRate = basicSalary / divisorDays
 * - hourlyRate = dailyRate / workHoursPerDay
 * - absentDeduction = (absentDays + halfDays * 0.5) * dailyRate
 * - overtimePay = overtimeHours * hourlyRate * otMultiplier
 * - netSalary = basicSalary - absentDeduction + overtimePay + allowances - otherDeductions
 */
export function calculateMonthlyPayroll(input: PayrollCalcInput): PayrollCalcResult {
  const daysInMonth = getDaysInMonth(input.year, input.month);
  const divisorMode = input.divisorMode ?? 'MONTHLY_CALENDAR';
  const divisorDays =
    divisorMode === 'FIXED' && input.fixedDivisor && input.fixedDivisor > 0
      ? input.fixedDivisor
      : daysInMonth;

  const workHoursPerDay = input.workHoursPerDay ?? 8;
  const otMultiplier = input.otMultiplier ?? 1.25;
  const halfDays = input.halfDays ?? 0;
  const allowances = input.allowances ?? 0;
  const otherDeductions = input.otherDeductions ?? 0;

  const dailyRate = input.basicSalary / divisorDays;
  const hourlyRate = dailyRate / workHoursPerDay;
  const effectiveAbsentDays = input.absentDays + halfDays * 0.5;
  const absentDeduction = round2(effectiveAbsentDays * dailyRate);
  const overtimePay = round2(input.overtimeHours * hourlyRate * otMultiplier);
  const netSalary = round2(
    Math.max(0, input.basicSalary - absentDeduction + overtimePay + allowances - otherDeductions)
  );

  return {
    daysInMonth,
    divisorDays,
    dailyRate: round2(dailyRate),
    hourlyRate: round2(hourlyRate),
    absentDeduction,
    overtimePay,
    allowances: round2(allowances),
    otherDeductions: round2(otherDeductions),
    netSalary,
  };
}

export function formatQAR(amount: number): string {
  return `QAR ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
