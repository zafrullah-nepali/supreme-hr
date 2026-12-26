/**
 * One-Time Excel Importer for SUPREME HR Platform
 * Parses:
 *   1. All Employees_READY.xlsx  -> employees + QID documents
 *   2. EXPIRY_2_READY-v2.xlsx    -> MOI_PASS documents + AVP_PASS vehicle_passes
 *
 * Usage:
 *   Dry run (inspect counts only):
 *     npx tsx supabase/seed/import_excel.ts --dry-run
 *   Live Supabase import:
 *     NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npx tsx supabase/seed/import_excel.ts
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as XLSX from 'xlsx';
import { createClient } from '@supabase/supabase-js';

const DRY_RUN = process.argv.includes('--dry-run');
const UPLOAD_DIR = process.env.EXCEL_DIR || '/home/antigravity/upload';

function excelSerialToISO(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number' && Number.isFinite(value)) {
    // Excel epoch starts 1899-12-30
    const utcMs = Math.round((value - 25569) * 86_400_000);
    return new Date(utcMs).toISOString().slice(0, 10);
  }
  const str = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const num = Number(str);
  if (!Number.isNaN(num) && num > 20000 && num < 80000) {
    const utcMs = Math.round((num - 25569) * 86_400_000);
    return new Date(utcMs).toISOString().slice(0, 10);
  }
  const parsed = Date.parse(str);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toISOString().slice(0, 10);
  }
  return null;
}

function normalizeName(name: string): string {
  return name.trim().toUpperCase().replace(/\s+/g, ' ');
}

function parseAllEmployees(filePath: string) {
  const wb = XLSX.readFile(filePath);
  const ws = wb.Sheets['ALL EMPLO'];
  if (!ws) throw new Error('Sheet "ALL EMPLO" not found in ' + filePath);

  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, {
    range: 1, // Header is on row 2
    defval: '',
  });

  return rows
    .filter((r) => String(r['Name'] || '').trim().length > 0)
    .map((r, idx) => ({
      employee_code: `SUP-${String(idx + 1).padStart(3, '0')}`,
      full_name: normalizeName(String(r['Name'])),
      qid_number: String(r['QID No.'] || '').trim(),
      qid_expiry: excelSerialToISO(r['Expiry Date']),
      designation: String(r['Profession'] || 'Staff').trim(),
      nationality: String(r['Nationality'] || 'INDIA').trim().toUpperCase(),
      is_renewed: String(r['Renewed?'] || '').trim().toLowerCase() === 'yes',
    }));
}

function parseExpiry2(filePath: string) {
  const wb = XLSX.readFile(filePath);
  const moiRows: Array<{
    holder_name: string;
    expiry_date: string;
    company_name: string;
    is_renewed: boolean;
    remarks: string;
  }> = [];

  const allSheet = wb.Sheets['ALL'];
  if (allSheet) {
    const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(allSheet, {
      range: 1,
      defval: '',
    });
    for (const r of raw) {
      const name = String(r['Name'] || '').trim();
      const expiry = excelSerialToISO(r['Expiry Date']);
      if (!name || !expiry) continue;
      moiRows.push({
        holder_name: normalizeName(name),
        expiry_date: expiry,
        company_name: String(r['Company'] || 'Other').trim(),
        is_renewed: String(r['Renewed?'] || '').trim().toLowerCase() === 'yes',
        remarks: String(r['Remarks'] || '').trim(),
      });
    }
  }

  const vehiclePasses: Array<{
    pass_type: 'AVP_PASS' | 'MOI_VEHICLE_PASS';
    plate_no: string;
    vehicle_type: string;
    company_name: string;
    expiry_date: string;
    is_renewed: boolean;
    remarks: string;
  }> = [];

  for (const sheetName of wb.SheetNames) {
    if (sheetName === 'ALERT_DASHBOARD' || sheetName === 'ALL') continue;
    const ws = wb.Sheets[sheetName];
    const grid = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: '' });
    if (!grid.length) continue;
    const title = String(grid[0]?.[0] || '').toUpperCase();
    const isAvpSheet = title.includes('AVP');

    for (let i = 2; i < grid.length; i++) {
      const row = grid[i];
      const identifier = String(row?.[1] || '').trim();
      const expiry = excelSerialToISO(row?.[2]);
      const company = String(row?.[3] || 'Other').trim();
      const vehicle = String(row?.[4] || '').trim();
      const remarks = String(row?.[5] || '').trim();
      if (!identifier || !expiry) continue;

      if (isAvpSheet || /^\d{4,7}$/.test(identifier)) {
        vehiclePasses.push({
          pass_type: isAvpSheet ? 'AVP_PASS' : 'MOI_VEHICLE_PASS',
          plate_no: identifier,
          vehicle_type: vehicle || (isAvpSheet ? 'Equipment' : 'Vehicle'),
          company_name: company,
          expiry_date: expiry,
          is_renewed: false,
          remarks,
        });
      }
    }
  }

  return { moiRows, vehiclePasses };
}

async function main() {
  const empFile = path.join(UPLOAD_DIR, 'All Employees_READY.xlsx');
  const expFile = path.join(UPLOAD_DIR, 'EXPIRY_2_READY-v2.xlsx');

  if (!fs.existsSync(empFile)) throw new Error('Missing file: ' + empFile);
  if (!fs.existsSync(expFile)) throw new Error('Missing file: ' + expFile);

  const employees = parseAllEmployees(empFile);
  const { moiRows, vehiclePasses } = parseExpiry2(expFile);

  console.log(`Parsed Employees (ALL EMPLO): ${employees.length}`);
  console.log(`Parsed MOI Passes (ALL): ${moiRows.length}`);
  console.log(`Parsed Vehicle/AVP Passes: ${vehiclePasses.length}`);

  if (DRY_RUN) {
    console.log('Dry run complete. No records written to Supabase.');
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to import.');
  }

  const sb = createClient(supabaseUrl, serviceKey);

  const { data: company } = await sb
    .from('companies')
    .select('id')
    .eq('name', 'Supreme')
    .single();
  const { data: shift } = await sb
    .from('shifts')
    .select('id')
    .eq('name', 'General Day Shift')
    .single();
  if (!company || !shift) {
    throw new Error('Run 001_initial_schema.sql first so default company & shift exist.');
  }

  const nameToEmpId = new Map<string, string>();

  for (const emp of employees) {
    const { data: inserted, error } = await sb
      .from('employees')
      .upsert(
        {
          employee_code: emp.employee_code,
          role: 'employee',
          company_id: company.id,
          shift_id: shift.id,
          full_name: emp.full_name,
          designation: emp.designation,
          department: 'Operations',
          nationality: emp.nationality,
          is_active: true,
        },
        { onConflict: 'employee_code' }
      )
      .select('id')
      .single();

    if (error) {
      console.error(`Failed employee ${emp.employee_code}:`, error.message);
      continue;
    }
    nameToEmpId.set(emp.full_name, inserted.id);

    if (emp.qid_expiry) {
      await sb.from('documents').insert({
        employee_id: inserted.id,
        holder_name: emp.full_name,
        company_name: 'Supreme',
        doc_type: 'QID',
        doc_number: emp.qid_number,
        expiry_date: emp.qid_expiry,
        is_renewed: emp.is_renewed,
      });
    }
  }

  for (const moi of moiRows) {
    const matchedEmpId = nameToEmpId.get(moi.holder_name) ?? null;
    await sb.from('documents').insert({
      employee_id: matchedEmpId,
      holder_name: moi.holder_name,
      company_name: moi.company_name,
      doc_type: 'MOI_PASS',
      doc_number: '',
      expiry_date: moi.expiry_date,
      is_renewed: moi.is_renewed,
      remarks: moi.remarks || null,
    });
  }

  for (const vp of vehiclePasses) {
    await sb.from('vehicle_passes').insert(vp);
  }

  console.log('Import complete!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
