-- ============================================================
-- SUPREME HR PLATFORM — 003 VIEWS & DAILY ALERT CRON
-- Schedules daily expiry check at 05:00 UTC (08:00 AM Asia/Qatar)
-- ============================================================

create or replace view v_all_expiry_alerts as
select
  'DOCUMENT'::text as source_kind,
  d.id,
  d.employee_id,
  d.holder_name as label,
  d.doc_type as category,
  d.doc_number as ref_number,
  d.company_name,
  d.expiry_date,
  d.is_renewed,
  d.remarks,
  (d.expiry_date - (now() at time zone 'Asia/Qatar')::date) as remaining_days
from documents d
union all
select
  'VEHICLE_PASS'::text as source_kind,
  v.id,
  null::uuid as employee_id,
  trim(v.plate_no || ' ' || v.vehicle_type) as label,
  v.pass_type as category,
  v.plate_no as ref_number,
  v.company_name,
  v.expiry_date,
  v.is_renewed,
  v.remarks,
  (v.expiry_date - (now() at time zone 'Asia/Qatar')::date) as remaining_days
from vehicle_passes v;

-- Enable pg_cron & pg_net in Supabase Dashboard → Extensions first.
-- Then uncomment & replace <PROJECT_REF> and <CRON_SECRET>:
/*
select cron.schedule(
  'supreme-daily-expiry-alerts',
  '0 5 * * *', -- 08:00 AM Asia/Qatar
  $$
  select net.http_post(
    url := 'https://<PROJECT_REF>.supabase.co/functions/v1/check-document-expiry',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer <SUPABASE_ANON_KEY_OR_CRON_SECRET>'
    ),
    body := '{}'::jsonb
  );
  $$
);
*/
