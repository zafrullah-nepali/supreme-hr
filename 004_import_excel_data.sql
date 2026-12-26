-- ============================================================
-- SUPREME HR PLATFORM — 004 EXCEL DATA IMPORT (IDEMPOTENT)
-- Generated from All Employees_READY.xlsx (23 staff)
-- & EXPIRY_2_READY-v2.xlsx (51 MOI, 10 Vehicle/AVP passes)
-- Safe to paste & Run in Supabase SQL Editor.
-- ============================================================

begin;

-- Ensure base companies exist
insert into companies (name, is_internal) values ('Supreme', true), ('DTL', false), ('Other', false)
on conflict (name) do nothing;

-- 1. Import Employees (SUP-001 .. SUP-023)
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-001', 'employee', c.id, s.id, 'MUSTUFA HUSSAIN KHAN PARIHAR', 'Engineer all specializations', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-002', 'employee', c.id, s.id, 'MOHAMMED AJMAL KHADER ABDUL KHADER', 'Administration coordinator', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-003', 'employee', c.id, s.id, 'LAKADHI RAMENDRA MADAWALA', 'BUSIN. EXECUTIVE', 'Operations', 'SRILANKA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-004', 'employee', c.id, s.id, 'VASEEM AHMED', 'CIVIL ENGINEER', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-005', 'employee', c.id, s.id, 'NEKDDIN KHAN', 'CONSTRUCT. TECH.', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-006', 'employee', c.id, s.id, 'MOHAMMED AYAAZ KHAN', 'CIVIL ENGINEER', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-007', 'employee', c.id, s.id, 'NAJEER KATHAT CHHOTU', 'CARPENTER', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-008', 'employee', c.id, s.id, 'SAMEER KHAN NAZEER KHAN', 'ENGINEER (CHEMIC.)', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-009', 'employee', c.id, s.id, 'POONAM SINGH', 'TECHNICIAN GEN.', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-010', 'employee', c.id, s.id, 'PIRU KATHAT', 'FOREMAN', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-011', 'employee', c.id, s.id, 'MOHAMMAD RASOOL GAMIRA', 'REPRESENTATIVE', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-012', 'employee', c.id, s.id, 'FAROOQ AAZAM', 'DRIVER', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-013', 'employee', c.id, s.id, 'NOUSAR NISHAD', 'ELECT. ENGINEER', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-014', 'employee', c.id, s.id, 'MAHAMMAD NOUSHIK', 'FOREMAN', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-015', 'employee', c.id, s.id, 'ZAFRULLAH MD', 'REPRESENTATIVE', 'Operations', 'NEPAL', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-016', 'employee', c.id, s.id, 'LAIK KHAN JOAD', 'Staff', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-017', 'employee', c.id, s.id, 'FARDEEN KHAN PARIHAR WASSIM KHAN', 'Staff', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-018', 'employee', c.id, s.id, 'MUHAMMAD AASIF PARIHAR', 'Staff', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-019', 'employee', c.id, s.id, 'ADIL MAQSOOD AHMED BAINS', 'Staff', 'Operations', 'INDIA', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-020', 'employee', c.id, s.id, 'MD RUDEL MIA', 'Staff', 'Operations', 'BANGLADESH', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-021', 'employee', c.id, s.id, 'MD JAHANGIR MIAH ASKIR MIAH', 'Staff', 'Operations', 'BANGLADESH', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-022', 'employee', c.id, s.id, 'MUHAMMAD SAEED ABDULMAJEED', 'Staff', 'Operations', 'PAKISTAN', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;
insert into employees (employee_code, role, company_id, shift_id, full_name, designation, department, nationality, is_active)
select 'SUP-023', 'employee', c.id, s.id, 'MATI ULLAH MUAHAMMAD AFZAL', 'Staff', 'Operations', 'PAKISTAN', true
from companies c, shifts s
where c.name = 'Supreme' and s.name = 'General Day Shift'
on conflict (employee_code) do nothing;

-- 2. Import Employee QID Documents
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'MUSTUFA HUSSAIN KHAN PARIHAR', 'Supreme', 'QID', '25935601448', date '2027-12-28', true
from employees e where e.employee_code = 'SUP-001'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'MUSTUFA HUSSAIN KHAN PARIHAR' and d.expiry_date = date '2027-12-28');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'MOHAMMED AJMAL KHADER ABDUL KHADER', 'Supreme', 'QID', '27035622465', date '2027-11-17', true
from employees e where e.employee_code = 'SUP-002'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'MOHAMMED AJMAL KHADER ABDUL KHADER' and d.expiry_date = date '2027-11-17');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'LAKADHI RAMENDRA MADAWALA', 'Supreme', 'QID', '27414403882', date '2027-01-07', false
from employees e where e.employee_code = 'SUP-003'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'LAKADHI RAMENDRA MADAWALA' and d.expiry_date = date '2027-01-07');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'VASEEM AHMED', 'Supreme', 'QID', '27535615996', date '2027-06-12', true
from employees e where e.employee_code = 'SUP-004'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'VASEEM AHMED' and d.expiry_date = date '2027-06-12');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'NEKDDIN KHAN', 'Supreme', 'QID', '27935650647', date '2027-01-20', false
from employees e where e.employee_code = 'SUP-005'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'NEKDDIN KHAN' and d.expiry_date = date '2027-01-20');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'MOHAMMED AYAAZ KHAN', 'Supreme', 'QID', '28035606166', date '2029-03-17', true
from employees e where e.employee_code = 'SUP-006'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'MOHAMMED AYAAZ KHAN' and d.expiry_date = date '2029-03-17');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'NAJEER KATHAT CHHOTU', 'Supreme', 'QID', '28035655049', date '2027-07-06', true
from employees e where e.employee_code = 'SUP-007'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'NAJEER KATHAT CHHOTU' and d.expiry_date = date '2027-07-06');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'SAMEER KHAN NAZEER KHAN', 'Supreme', 'QID', '28435617344', date '2029-01-12', true
from employees e where e.employee_code = 'SUP-008'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'SAMEER KHAN NAZEER KHAN' and d.expiry_date = date '2029-01-12');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'POONAM SINGH', 'Supreme', 'QID', '28535660264', date '2027-02-02', false
from employees e where e.employee_code = 'SUP-009'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'POONAM SINGH' and d.expiry_date = date '2027-02-02');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'PIRU KATHAT', 'Supreme', 'QID', '28835650753', date '2027-05-06', false
from employees e where e.employee_code = 'SUP-010'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'PIRU KATHAT' and d.expiry_date = date '2027-05-06');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'MOHAMMAD RASOOL GAMIRA', 'Supreme', 'QID', '28835689560', date '2027-06-14', true
from employees e where e.employee_code = 'SUP-011'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'MOHAMMAD RASOOL GAMIRA' and d.expiry_date = date '2027-06-14');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'FAROOQ AAZAM', 'Supreme', 'QID', '28935630383', date '2027-01-29', false
from employees e where e.employee_code = 'SUP-012'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'FAROOQ AAZAM' and d.expiry_date = date '2027-01-29');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'NOUSAR NISHAD', 'Supreme', 'QID', '29135615634', date '2027-01-13', false
from employees e where e.employee_code = 'SUP-013'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'NOUSAR NISHAD' and d.expiry_date = date '2027-01-13');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'MAHAMMAD NOUSHIK', 'Supreme', 'QID', '29435603071', date '2027-11-13', true
from employees e where e.employee_code = 'SUP-014'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'MAHAMMAD NOUSHIK' and d.expiry_date = date '2027-11-13');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'ZAFRULLAH MD', 'Supreme', 'QID', '29852413219', date '2027-02-07', false
from employees e where e.employee_code = 'SUP-015'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'ZAFRULLAH MD' and d.expiry_date = date '2027-02-07');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'LAIK KHAN JOAD', 'Supreme', 'QID', '30135622111', date '2027-09-02', true
from employees e where e.employee_code = 'SUP-016'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'LAIK KHAN JOAD' and d.expiry_date = date '2027-09-02');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'FARDEEN KHAN PARIHAR WASSIM KHAN', 'Supreme', 'QID', '30035626027', date '2027-09-14', true
from employees e where e.employee_code = 'SUP-017'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'FARDEEN KHAN PARIHAR WASSIM KHAN' and d.expiry_date = date '2027-09-14');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'MUHAMMAD AASIF PARIHAR', 'Supreme', 'QID', '27835630093', date '2027-08-31', true
from employees e where e.employee_code = 'SUP-018'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'MUHAMMAD AASIF PARIHAR' and d.expiry_date = date '2027-08-31');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'ADIL MAQSOOD AHMED BAINS', 'Supreme', 'QID', '29435643481', date '2027-10-20', true
from employees e where e.employee_code = 'SUP-019'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'ADIL MAQSOOD AHMED BAINS' and d.expiry_date = date '2027-10-20');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'MD RUDEL MIA', 'Supreme', 'QID', '30405006221', date '2027-09-08', true
from employees e where e.employee_code = 'SUP-020'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'MD RUDEL MIA' and d.expiry_date = date '2027-09-08');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'MD JAHANGIR MIAH ASKIR MIAH', 'Supreme', 'QID', '29905008943', date '2027-12-18', true
from employees e where e.employee_code = 'SUP-021'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'MD JAHANGIR MIAH ASKIR MIAH' and d.expiry_date = date '2027-12-18');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'MUHAMMAD SAEED ABDULMAJEED', 'Supreme', 'QID', '27258600563', date '2026-12-14', false
from employees e where e.employee_code = 'SUP-022'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'MUHAMMAD SAEED ABDULMAJEED' and d.expiry_date = date '2026-12-14');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed)
select e.id, 'MATI ULLAH MUAHAMMAD AFZAL', 'Supreme', 'QID', '30358610545', date '2027-06-14', true
from employees e where e.employee_code = 'SUP-023'
and not exists (select 1 from documents d where d.doc_type = 'QID' and d.holder_name = 'MATI ULLAH MUAHAMMAD AFZAL' and d.expiry_date = date '2027-06-14');

-- 3. Import MOI Pass Records (Staff + External DTL/Other)
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'ABDUL WAHAB KHEWA GUL' limit 1), 'ABDUL WAHAB KHEWA GUL', 'Other', 'MOI_PASS', '', date '2025-10-02', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'ABDUL WAHAB KHEWA GUL' and d.expiry_date = date '2025-10-02' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'RUWAN ARAVINDA ARACHCHIGE' limit 1), 'RUWAN ARAVINDA ARACHCHIGE', 'Supreme', 'MOI_PASS', '', date '2026-02-03', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'RUWAN ARAVINDA ARACHCHIGE' and d.expiry_date = date '2026-02-03' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'ASEEN KHAN SUSSAN KHAN' limit 1), 'ASEEN KHAN SUSSAN KHAN', 'Other', 'MOI_PASS', '', date '2025-08-17', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'ASEEN KHAN SUSSAN KHAN' and d.expiry_date = date '2025-08-17' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'ASHOK KALA' limit 1), 'ASHOK KALA', 'Other', 'MOI_PASS', '', date '2025-03-01', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'ASHOK KALA' and d.expiry_date = date '2025-03-01' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'HUNER GUL TAZA GUL' limit 1), 'HUNER GUL TAZA GUL', 'Other', 'MOI_PASS', '', date '2027-12-22', true, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'HUNER GUL TAZA GUL' and d.expiry_date = date '2027-12-22' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'HUSAIN MOHAMMED' limit 1), 'HUSAIN MOHAMMED', 'Other', 'MOI_PASS', '', date '2025-01-28', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'HUSAIN MOHAMMED' and d.expiry_date = date '2025-01-28' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'HUSSAIN ALLANOOR KHAN' limit 1), 'HUSSAIN ALLANOOR KHAN', 'Other', 'MOI_PASS', '', date '2025-03-25', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'HUSSAIN ALLANOOR KHAN' and d.expiry_date = date '2025-03-25' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'KHAJU KHAN' limit 1), 'KHAJU KHAN', 'Supreme', 'MOI_PASS', '', date '2025-03-29', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'KHAJU KHAN' and d.expiry_date = date '2025-03-29' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'LAKADHI RAMENDRA MADAWALA' limit 1), 'LAKADHI RAMENDRA MADAWALA', 'Supreme', 'MOI_PASS', '', date '2026-12-24', true, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'LAKADHI RAMENDRA MADAWALA' and d.expiry_date = date '2026-12-24' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MOHAMMAD RASOOL GAMIRA' limit 1), 'MOHAMMAD RASOOL GAMIRA', 'Supreme', 'MOI_PASS', '', date '2026-12-21', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MOHAMMAD RASOOL GAMIRA' and d.expiry_date = date '2026-12-21' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MOHAMMED AYAAZ KHAN' limit 1), 'MOHAMMED AYAAZ KHAN', 'Supreme', 'MOI_PASS', '', date '2025-06-25', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MOHAMMED AYAAZ KHAN' and d.expiry_date = date '2025-06-25' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MOHAMMAD KHALIL NIYAMAT KHAN' limit 1), 'MOHAMMAD KHALIL NIYAMAT KHAN', 'Other', 'MOI_PASS', '', date '2025-11-24', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MOHAMMAD KHALIL NIYAMAT KHAN' and d.expiry_date = date '2025-11-24' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MUHAMMAD SAFDAR ABBAS ABBAS' limit 1), 'MUHAMMAD SAFDAR ABBAS ABBAS', 'Other', 'MOI_PASS', '', date '2025-11-24', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MUHAMMAD SAFDAR ABBAS ABBAS' and d.expiry_date = date '2025-11-24' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MUSSABBHR MD NAZIR MIAH' limit 1), 'MUSSABBHR MD NAZIR MIAH', 'Other', 'MOI_PASS', '', date '2026-04-14', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MUSSABBHR MD NAZIR MIAH' and d.expiry_date = date '2026-04-14' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'NEKDDIN KHAN' limit 1), 'NEKDDIN KHAN', 'Supreme', 'MOI_PASS', '', date '2027-01-14', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'NEKDDIN KHAN' and d.expiry_date = date '2027-01-14' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'PIRU KATHAT' limit 1), 'PIRU KATHAT', 'Supreme', 'MOI_PASS', '', date '2027-04-25', true, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'PIRU KATHAT' and d.expiry_date = date '2027-04-25' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'POONAM SINGH' limit 1), 'POONAM SINGH', 'Supreme', 'MOI_PASS', '', date '2027-02-18', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'POONAM SINGH' and d.expiry_date = date '2027-02-18' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'PRAMOD KUMAR MANDAL' limit 1), 'PRAMOD KUMAR MANDAL', 'Other', 'MOI_PASS', '', date '2026-02-26', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'PRAMOD KUMAR MANDAL' and d.expiry_date = date '2026-02-26' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'RAJANESH THAIVACHA PARAMBATH' limit 1), 'RAJANESH THAIVACHA PARAMBATH', 'Other', 'MOI_PASS', '', date '2025-07-22', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'RAJANESH THAIVACHA PARAMBATH' and d.expiry_date = date '2025-07-22' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'RAMJATAN MAHATO' limit 1), 'RAMJATAN MAHATO', 'DTL', 'MOI_PASS', '', date '2026-12-28', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'RAMJATAN MAHATO' and d.expiry_date = date '2026-12-28' and d.company_name = 'DTL');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MD RUDEL MIA' limit 1), 'MD RUDEL MIA', 'Other', 'MOI_PASS', '', date '2027-03-01', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MD RUDEL MIA' and d.expiry_date = date '2027-03-01' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'SAMEER KHAN NAZEER KHAN' limit 1), 'SAMEER KHAN NAZEER KHAN', 'Supreme', 'MOI_PASS', '', date '2027-02-03', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'SAMEER KHAN NAZEER KHAN' and d.expiry_date = date '2027-02-03' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'VASEEM AHMED' limit 1), 'VASEEM AHMED', 'Supreme', 'MOI_PASS', '', date '2027-01-01', true, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'VASEEM AHMED' and d.expiry_date = date '2027-01-01' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'ZAKIR ULLAH MUSHARAF KHAN' limit 1), 'ZAKIR ULLAH MUSHARAF KHAN', 'Other', 'MOI_PASS', '', date '2027-02-01', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'ZAKIR ULLAH MUSHARAF KHAN' and d.expiry_date = date '2027-02-01' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'SUKHVINDER SINGH JEET SINGH' limit 1), 'SUKHVINDER SINGH JEET SINGH', 'Other', 'MOI_PASS', '', date '2025-09-18', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'SUKHVINDER SINGH JEET SINGH' and d.expiry_date = date '2025-09-18' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'ABDUL WAHAB KHEWA GUL' limit 1), 'ABDUL WAHAB KHEWA GUL', 'Other', 'MOI_PASS', '', date '2025-10-29', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'ABDUL WAHAB KHEWA GUL' and d.expiry_date = date '2025-10-29' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'IBRAHIM KHAN' limit 1), 'IBRAHIM KHAN', 'Other', 'MOI_PASS', '', date '2025-12-31', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'IBRAHIM KHAN' and d.expiry_date = date '2025-12-31' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MD HASAN MD GANO BEPARI' limit 1), 'MD HASAN MD GANO BEPARI', 'Other', 'MOI_PASS', '', date '2027-01-04', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MD HASAN MD GANO BEPARI' and d.expiry_date = date '2027-01-04' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'NAJEER KATHAT CHHOTU' limit 1), 'NAJEER KATHAT CHHOTU', 'Supreme', 'MOI_PASS', '', date '2027-03-16', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'NAJEER KATHAT CHHOTU' and d.expiry_date = date '2027-03-16' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'PARDEEP SINGH BISHAN SINGH' limit 1), 'PARDEEP SINGH BISHAN SINGH', 'Other', 'MOI_PASS', '', date '2027-01-31', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'PARDEEP SINGH BISHAN SINGH' and d.expiry_date = date '2027-01-31' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MOHAMMAD NISAR ANSARI' limit 1), 'MOHAMMAD NISAR ANSARI', 'Other', 'MOI_PASS', '', date '2026-11-04', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MOHAMMAD NISAR ANSARI' and d.expiry_date = date '2026-11-04' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'ASAD ULLAH MUHAMMAD ALI SHAH' limit 1), 'ASAD ULLAH MUHAMMAD ALI SHAH', 'Other', 'MOI_PASS', '', date '2027-01-14', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'ASAD ULLAH MUHAMMAD ALI SHAH' and d.expiry_date = date '2027-01-14' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'ZAFRULLAH MD' limit 1), 'ZAFRULLAH MD', 'Other', 'MOI_PASS', '', date '2026-12-27', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'ZAFRULLAH MD' and d.expiry_date = date '2026-12-27' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MUHAMMAD SADIQ TAZA GUL' limit 1), 'MUHAMMAD SADIQ TAZA GUL', 'Other', 'MOI_PASS', '', date '2027-07-11', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MUHAMMAD SADIQ TAZA GUL' and d.expiry_date = date '2027-07-11' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'KRISHNA BAHADUR KARKI' limit 1), 'KRISHNA BAHADUR KARKI', 'Other', 'MOI_PASS', '', date '2027-03-01', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'KRISHNA BAHADUR KARKI' and d.expiry_date = date '2027-03-01' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'KHYAM KUMAR K' limit 1), 'KHYAM KUMAR K', 'Other', 'MOI_PASS', '', date '2027-03-01', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'KHYAM KUMAR K' and d.expiry_date = date '2027-03-01' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'ANTONY BONIFAS ARACHCHIGE' limit 1), 'ANTONY BONIFAS ARACHCHIGE', 'Other', 'MOI_PASS', '', date '2026-11-11', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'ANTONY BONIFAS ARACHCHIGE' and d.expiry_date = date '2026-11-11' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'JANAKA PRIY ANTHA PEDIGE' limit 1), 'JANAKA PRIY ANTHA PEDIGE', 'Other', 'MOI_PASS', '', date '2027-03-06', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'JANAKA PRIY ANTHA PEDIGE' and d.expiry_date = date '2027-03-06' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'RAZIB BEPARI ABDUR BEPARI' limit 1), 'RAZIB BEPARI ABDUR BEPARI', 'Other', 'MOI_PASS', '', date '2027-03-15', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'RAZIB BEPARI ABDUR BEPARI' and d.expiry_date = date '2027-03-15' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'IQBAL ALI' limit 1), 'IQBAL ALI', 'Other', 'MOI_PASS', '', date '2026-12-25', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'IQBAL ALI' and d.expiry_date = date '2026-12-25' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'SANDESH KAMATI' limit 1), 'SANDESH KAMATI', 'DTL', 'MOI_PASS', '', date '2027-02-27', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'SANDESH KAMATI' and d.expiry_date = date '2027-02-27' and d.company_name = 'DTL');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MOHAMMAD NOUSHIK' limit 1), 'MOHAMMAD NOUSHIK', 'Supreme', 'MOI_PASS', '', date '2027-05-08', true, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MOHAMMAD NOUSHIK' and d.expiry_date = date '2027-05-08' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MUDASSIR KHALIL KHALIL' limit 1), 'MUDASSIR KHALIL KHALIL', 'Other', 'MOI_PASS', '', date '2027-05-08', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MUDASSIR KHALIL KHALIL' and d.expiry_date = date '2027-05-08' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'JAWAD UMAR UMAR KHAN' limit 1), 'JAWAD UMAR UMAR KHAN', 'Other', 'MOI_PASS', '', date '2027-05-31', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'JAWAD UMAR UMAR KHAN' and d.expiry_date = date '2027-05-31' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MUHAMMAD ARSALAN KHAN' limit 1), 'MUHAMMAD ARSALAN KHAN', 'Other', 'MOI_PASS', '', date '2027-01-18', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MUHAMMAD ARSALAN KHAN' and d.expiry_date = date '2027-01-18' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'KHALID KHAN TAIMOOR KHAN' limit 1), 'KHALID KHAN TAIMOOR KHAN', 'Other', 'MOI_PASS', '', date '2027-01-18', false, 'Not in Use'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'KHALID KHAN TAIMOOR KHAN' and d.expiry_date = date '2027-01-18' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MUSA KHAN SALEH MUHAMMAD' limit 1), 'MUSA KHAN SALEH MUHAMMAD', 'Other', 'MOI_PASS', '', date '2027-02-03', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MUSA KHAN SALEH MUHAMMAD' and d.expiry_date = date '2027-02-03' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'RAFI KHAN MIR AZAM ULLAH' limit 1), 'RAFI KHAN MIR AZAM ULLAH', 'Other', 'MOI_PASS', '', date '2027-05-24', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'RAFI KHAN MIR AZAM ULLAH' and d.expiry_date = date '2027-05-24' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MD JAHANGIR MIAH ASKIR MIAH' limit 1), 'MD JAHANGIR MIAH ASKIR MIAH', 'Supreme', 'MOI_PASS', '', date '2026-12-27', false, NULL
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MD JAHANGIR MIAH ASKIR MIAH' and d.expiry_date = date '2026-12-27' and d.company_name = 'Supreme');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'MUHAMMAD NAWAZ GUL MUHAMMAD KHAN' limit 1), 'MUHAMMAD NAWAZ GUL MUHAMMAD KHAN', 'Other', 'MOI_PASS', '', date '2027-01-04', false, 'In office'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'MUHAMMAD NAWAZ GUL MUHAMMAD KHAN' and d.expiry_date = date '2027-01-04' and d.company_name = 'Other');
insert into documents (employee_id, holder_name, company_name, doc_type, doc_number, expiry_date, is_renewed, remarks)
select (select id from employees where upper(full_name) = 'KALEEM ULLAH NADIR KHAN' limit 1), 'KALEEM ULLAH NADIR KHAN', 'Other', 'MOI_PASS', '', date '2026-11-19', false, 'In office'
where not exists (select 1 from documents d where d.doc_type = 'MOI_PASS' and d.holder_name = 'KALEEM ULLAH NADIR KHAN' and d.expiry_date = date '2026-11-19' and d.company_name = 'Other');

-- 4. Import AVP & MOI Vehicle Passes
insert into vehicle_passes (pass_type, plate_no, vehicle_type, company_name, expiry_date, is_renewed, remarks)
select 'MOI_VEHICLE_PASS', '134182', 'PICK-UP', 'DTL', date '2027-01-31', false, NULL
where not exists (select 1 from vehicle_passes vp where vp.pass_type = 'MOI_VEHICLE_PASS' and vp.plate_no = '134182' and vp.expiry_date = date '2027-01-31');
insert into vehicle_passes (pass_type, plate_no, vehicle_type, company_name, expiry_date, is_renewed, remarks)
select 'MOI_VEHICLE_PASS', '73905', 'PICK-UP', 'DTL', date '2027-05-09', false, NULL
where not exists (select 1 from vehicle_passes vp where vp.pass_type = 'MOI_VEHICLE_PASS' and vp.plate_no = '73905' and vp.expiry_date = date '2027-05-09');
insert into vehicle_passes (pass_type, plate_no, vehicle_type, company_name, expiry_date, is_renewed, remarks)
select 'MOI_VEHICLE_PASS', '260311', 'Urvan bus', 'Supreme', date '2027-06-03', false, NULL
where not exists (select 1 from vehicle_passes vp where vp.pass_type = 'MOI_VEHICLE_PASS' and vp.plate_no = '260311' and vp.expiry_date = date '2027-06-03');
insert into vehicle_passes (pass_type, plate_no, vehicle_type, company_name, expiry_date, is_renewed, remarks)
select 'AVP_PASS', '53293', 'JCB', 'Supreme', date '2027-06-26', false, NULL
where not exists (select 1 from vehicle_passes vp where vp.pass_type = 'AVP_PASS' and vp.plate_no = '53293' and vp.expiry_date = date '2027-06-26');
insert into vehicle_passes (pass_type, plate_no, vehicle_type, company_name, expiry_date, is_renewed, remarks)
select 'MOI_VEHICLE_PASS', '55967', 'KATO', 'TRACK LINK', date '2027-07-11', false, '50 TON'
where not exists (select 1 from vehicle_passes vp where vp.pass_type = 'MOI_VEHICLE_PASS' and vp.plate_no = '55967' and vp.expiry_date = date '2027-07-11');
insert into vehicle_passes (pass_type, plate_no, vehicle_type, company_name, expiry_date, is_renewed, remarks)
select 'MOI_VEHICLE_PASS', '120170', 'TANKER', 'GREEN WAST', date '2027-08-02', false, NULL
where not exists (select 1 from vehicle_passes vp where vp.pass_type = 'MOI_VEHICLE_PASS' and vp.plate_no = '120170' and vp.expiry_date = date '2027-08-02');
insert into vehicle_passes (pass_type, plate_no, vehicle_type, company_name, expiry_date, is_renewed, remarks)
select 'AVP_PASS', '298260', 'TANKER', 'GREEN WAST', date '2027-08-09', false, NULL
where not exists (select 1 from vehicle_passes vp where vp.pass_type = 'AVP_PASS' and vp.plate_no = '298260' and vp.expiry_date = date '2027-08-09');
insert into vehicle_passes (pass_type, plate_no, vehicle_type, company_name, expiry_date, is_renewed, remarks)
select 'AVP_PASS', '218043', 'BOOM TRUCK', 'MADINA SWATT', date '2027-09-13', false, '3 TON'
where not exists (select 1 from vehicle_passes vp where vp.pass_type = 'AVP_PASS' and vp.plate_no = '218043' and vp.expiry_date = date '2027-09-13');
insert into vehicle_passes (pass_type, plate_no, vehicle_type, company_name, expiry_date, is_renewed, remarks)
select 'AVP_PASS', '265168', 'BOOM TRUCK', 'ATIHAD', date '2027-10-19', false, NULL
where not exists (select 1 from vehicle_passes vp where vp.pass_type = 'AVP_PASS' and vp.plate_no = '265168' and vp.expiry_date = date '2027-10-19');
insert into vehicle_passes (pass_type, plate_no, vehicle_type, company_name, expiry_date, is_renewed, remarks)
select 'AVP_PASS', '21115', 'FORKLIFT (MUSA)', 'A PLUS CONTRACTING', date '2026-12-22', false, NULL
where not exists (select 1 from vehicle_passes vp where vp.pass_type = 'AVP_PASS' and vp.plate_no = '21115' and vp.expiry_date = date '2026-12-22');

commit;
