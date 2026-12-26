// Supabase Edge Function: check-document-expiry
// Triggered daily at 08:00 AM Asia/Qatar (05:00 UTC) via pg_cron
// Sends Email (Resend), WhatsApp (Meta Cloud API), and Expo Push alerts
// for QID, Passport, MOI Pass, and AVP Vehicle Passes expiring in 30 / 15 / 7 / 0 days or already expired.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface AlertRow {
  source_kind: string;
  id: string;
  employee_id: string | null;
  label: string;
  category: string;
  company_name: string;
  expiry_date: string;
  is_renewed: boolean;
  remaining_days: number;
}

Deno.serve(async () => {
  const sb = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  const { data: settings } = await sb.from('app_settings').select('*').eq('id', 1).single();
  const { data: rows, error } = await sb.from('v_all_expiry_alerts').select('*');
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  const urgent = (rows as AlertRow[]).filter(
    (r) => !r.is_renewed && r.remaining_days <= 30
  );

  if (!urgent.length) {
    return new Response(JSON.stringify({ sent: 0, message: 'All documents safe (>30 days)' }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const lines = urgent.slice(0, 25).map((r) => {
    const status =
      r.remaining_days < 0
        ? `EXPIRED (${Math.abs(r.remaining_days)}d ago)`
        : `${r.remaining_days}d left`;
    return `• ${r.label} [${r.category}] (${r.company_name}) — ${status} (${r.expiry_date})`;
  });

  const digestText = `SUPREME HR Daily Expiry Alert\n${urgent.length} record(s) require attention:\n\n${lines.join('\n')}`;

  // 1. Email via Resend
  const resendKey = Deno.env.get('RESEND_API_KEY');
  if (resendKey && settings?.admin_alert_email) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: Deno.env.get('EMAIL_FROM') || 'SUPREME HR <noreply@supreme.qa>',
        to: [settings.admin_alert_email],
        subject: `SUPREME HR: ${urgent.length} Expiring/Expired Documents & Passes`,
        text: digestText,
      }),
    });
    await sb.from('notification_logs').insert({
      channel: 'EMAIL',
      target_type: 'DOCUMENT_EXPIRY',
      recipient: settings.admin_alert_email,
      alert_window: '7D',
      status: res.ok ? 'SENT' : 'FAILED',
      error_message: res.ok ? null : await res.text(),
    });
  }

  // 2. WhatsApp via Meta Cloud API
  const waToken = Deno.env.get('WHATSAPP_ACCESS_TOKEN');
  const waPhoneId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');
  if (waToken && waPhoneId && settings?.admin_whatsapp_number) {
    const to = String(settings.admin_whatsapp_number).replace(/[^\d]/g, '');
    const res = await fetch(`https://graph.facebook.com/v21.0/${waPhoneId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${waToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: digestText },
      }),
    });
    await sb.from('notification_logs').insert({
      channel: 'WHATSAPP',
      target_type: 'DOCUMENT_EXPIRY',
      recipient: settings.admin_whatsapp_number,
      alert_window: '7D',
      status: res.ok ? 'SENT' : 'FAILED',
      error_message: res.ok ? null : await res.text(),
    });
  }

  // 3. Employee Mobile Push Alerts (Expo)
  const employeeAlerts = urgent.filter((u) => u.employee_id && u.remaining_days <= 30);
  if (employeeAlerts.length) {
    const empIds = [...new Set(employeeAlerts.map((e) => e.employee_id!))];
    const { data: emps } = await sb
      .from('employees')
      .select('id, expo_push_token')
      .in('id', empIds)
      .not('expo_push_token', 'is', null);

    const messages = (emps ?? []).flatMap((emp: { id: string; expo_push_token: string }) =>
      employeeAlerts
        .filter((a) => a.employee_id === emp.id)
        .map((a) => ({
          to: emp.expo_push_token,
          title: `Document Expiry Reminder (${a.category})`,
          body:
            a.remaining_days < 0
              ? `Your ${a.category} expired ${Math.abs(a.remaining_days)} days ago. Contact HR.`
              : `Your ${a.category} expires in ${a.remaining_days} days (${a.expiry_date}).`,
        }))
    );

    if (messages.length) {
      await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messages),
      });
    }
  }

  return new Response(
    JSON.stringify({ ok: true, alertedRecords: urgent.length }),
    { headers: { 'Content-Type': 'application/json' } }
  );
});
