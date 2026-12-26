import ExcelJS from 'exceljs';
import { getDaysInMonth } from '@supreme/shared';
import {
  generateOrFetchPayroll,
  getUnifiedExpirySummary,
  listAttendance,
  listEmployees,
} from '../data/store';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function styleHeaderRow(row: ExcelJS.Row, fillHex = '1F8A5B') {
  row.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
  row.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: `FF${fillHex}` },
  };
  row.alignment = { vertical: 'middle', horizontal: 'center' };
  row.height = 24;
}

export async function buildMonthlyExcelBuffer(year: number, month: number): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'SUPREME HR Platform';
  wb.created = new Date();

  const monthLabel = `${MONTH_NAMES[month - 1]} ${year}`;
  const daysInMonth = getDaysInMonth(year, month);

  const [employees, attendance, payroll, expiry] = await Promise.all([
    listEmployees(),
    listAttendance({ year, month }),
    generateOrFetchPayroll(year, month, false),
    getUnifiedExpirySummary(),
  ]);

  const activeStaff = employees.filter((e) => e.role === 'employee' && e.is_active);

  // Sheet 1: Summary
  const sSummary = wb.addWorksheet('Summary');
  sSummary.columns = [{ width: 32 }, { width: 22 }];
  sSummary.addRow(['SUPREME HR — MONTHLY REPORT', monthLabel]);
  sSummary.getRow(1).font = { bold: true, size: 14, color: { argb: 'FF2D587B' } };
  sSummary.addRow([]);
  styleHeaderRow(sSummary.addRow(['Metric', 'Value']), '2D587B');

  const totalPayroll = payroll.items.reduce((s, i) => s + i.net_salary, 0);
  const summaryRows = [
    ['Report Period', monthLabel],
    ['Calendar Days Divisor (Monthly-Wise)', daysInMonth],
    ['Active Employees', activeStaff.length],
    ['Total Attendance Entries', attendance.length],
    ['Present / Late Entries', attendance.filter((a) => a.status === 'PRESENT' || a.status === 'LATE').length],
    ['Absent Entries', attendance.filter((a) => a.status === 'ABSENT').length],
    ['Total Net Payroll (QAR)', totalPayroll],
    ['Expired Documents / Passes', expiry.counts.expired],
    ['Urgent (<= 7 Days)', expiry.counts.urgent7d],
    ['Expiring Soon (8-30 Days)', expiry.counts.expiring30d],
    ['Safe (> 30 Days)', expiry.counts.safe],
    ['Renewed', expiry.counts.renewed],
  ];
  for (const r of summaryRows) sSummary.addRow(r);

  // Sheet 2: Attendance Matrix
  const sAtt = wb.addWorksheet('Attendance');
  const attCols: Partial<ExcelJS.Column>[] = [
    { header: 'Emp ID', width: 12 },
    { header: 'Name', width: 28 },
  ];
  for (let d = 1; d <= daysInMonth; d++) {
    attCols.push({ header: String(d), width: 4.5 });
  }
  attCols.push({ header: 'Present', width: 9 }, { header: 'Absent', width: 9 }, { header: 'Late', width: 7 });
  sAtt.columns = attCols;
  styleHeaderRow(sAtt.getRow(1));

  for (const emp of activeStaff) {
    const rowVals: (string | number)[] = [emp.employee_code, emp.full_name];
    let p = 0;
    let a = 0;
    let l = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const log = attendance.find((x) => x.employee_id === emp.id && x.attendance_date === dateStr);
      if (!log) rowVals.push('-');
      else if (log.status === 'PRESENT') {
        p++;
        rowVals.push('P');
      } else if (log.status === 'LATE') {
        p++;
        l++;
        rowVals.push('L');
      } else if (log.status === 'ABSENT') {
        a++;
        rowVals.push('A');
      } else if (log.status === 'LEAVE') rowVals.push('LV');
      else if (log.status === 'HALF_DAY') rowVals.push('HD');
      else rowVals.push('OFF');
    }
    rowVals.push(p, a, l);
    sAtt.addRow(rowVals);
  }

  // Sheet 3: Timesheet
  const sTs = wb.addWorksheet('Timesheet');
  sTs.columns = [
    { header: 'Date', width: 13 },
    { header: 'Emp ID', width: 12 },
    { header: 'Employee Name', width: 26 },
    { header: 'Status', width: 12 },
    { header: 'Worked (Hrs)', width: 13 },
    { header: 'OT (Hrs)', width: 10 },
    { header: 'Late (Min)', width: 10 },
    { header: 'GPS Dist (m)', width: 13 },
    { header: 'Approval', width: 12 },
    { header: 'Notes', width: 26 },
  ];
  styleHeaderRow(sTs.getRow(1));
  for (const log of attendance) {
    sTs.addRow([
      log.attendance_date,
      log.employee_code ?? '',
      log.employee_name ?? '',
      log.status,
      Number((log.worked_minutes / 60).toFixed(2)),
      Number((log.overtime_minutes / 60).toFixed(2)),
      log.late_minutes,
      log.check_in_distance_m ?? '-',
      log.approval_status,
      log.notes ?? '',
    ]);
  }

  // Sheet 4: Salary Payroll
  const sPay = wb.addWorksheet('Salary Payroll');
  sPay.columns = [
    { header: 'Emp ID', width: 12 },
    { header: 'Employee Name', width: 26 },
    { header: 'Designation', width: 22 },
    { header: 'Basic (QAR)', width: 14 },
    { header: 'Divisor Days', width: 12 },
    { header: 'Present', width: 9 },
    { header: 'Absent', width: 9 },
    { header: 'OT Hrs', width: 9 },
    { header: 'Absent Ded.', width: 13 },
    { header: 'OT Pay', width: 12 },
    { header: 'Allowances', width: 12 },
    { header: 'Other Ded.', width: 12 },
    { header: 'Net Salary (QAR)', width: 16 },
    { header: 'Status', width: 11 },
  ];
  styleHeaderRow(sPay.getRow(1), '2D587B');
  for (const item of payroll.items) {
    const r = sPay.addRow([
      item.employee_code ?? '',
      item.employee_name ?? '',
      item.designation ?? '',
      item.basic_salary,
      item.working_days,
      item.present_days,
      item.absent_days,
      item.overtime_hours,
      item.absent_deduction,
      item.overtime_pay,
      item.allowances,
      item.other_deductions,
      item.net_salary,
      item.payment_status,
    ]);
    const statusCell = r.getCell(14);
    statusCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: item.payment_status === 'PAID' ? 'FFD1FAE5' : 'FFFEF3C7' },
    };
  }

  // Sheet 5: Expiring Documents & Vehicle Passes (Color Coded)
  const sExp = wb.addWorksheet('Expiring Documents');
  sExp.columns = [
    { header: 'Source', width: 14 },
    { header: 'Name / Vehicle', width: 28 },
    { header: 'Type', width: 16 },
    { header: 'Number / Plate', width: 18 },
    { header: 'Company', width: 18 },
    { header: 'Expiry Date', width: 14 },
    { header: 'Remaining Days', width: 15 },
    { header: 'Alert Status', width: 22 },
    { header: 'Remarks', width: 26 },
  ];
  styleHeaderRow(sExp.getRow(1));
  for (const item of expiry.items) {
    const r = sExp.addRow([
      item.source,
      item.name,
      item.category,
      item.refNumber,
      item.company,
      item.expiryDate,
      item.eval.remainingDays,
      item.eval.label,
      item.remarks ?? '',
    ]);
    const statusCell = r.getCell(8);
    const fillHex =
      item.eval.color === 'red'
        ? 'FFFEE2E2'
        : item.eval.color === 'yellow'
          ? 'FFFEF3C7'
          : item.eval.color === 'blue'
            ? 'FFDBEAFE'
            : 'FFD1FAE5';
    statusCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: fillHex },
    };
  }

  const arrayBuffer = await wb.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
