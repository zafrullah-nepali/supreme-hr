export interface SendResult {
  ok: boolean;
  provider: string;
  error?: string;
}

export async function sendEmailNotification(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'SUPREME HR <noreply@supreme.qa>';
  if (!apiKey) {
    return {
      ok: true,
      provider: 'PREVIEW_EMAIL_LOG',
    };
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      return { ok: false, provider: 'RESEND', error: text };
    }
    return { ok: true, provider: 'RESEND' };
  } catch (err) {
    return { ok: false, provider: 'RESEND', error: (err as Error).message };
  }
}

export async function sendWhatsAppNotification(params: {
  toPhone: string;
  message: string;
}): Promise<SendResult> {
  const provider = (process.env.WHATSAPP_PROVIDER || 'meta').toLowerCase();
  const cleanPhone = params.toPhone.replace(/[^\d+]/g, '');

  // Meta WhatsApp Cloud API
  if (provider === 'meta') {
    const token = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    if (!token || !phoneId) {
      return { ok: true, provider: 'PREVIEW_WHATSAPP_LOG' };
    }
    try {
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${phoneId}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: cleanPhone.replace('+', ''),
            type: 'text',
            text: { body: params.message },
          }),
        }
      );
      if (!res.ok) {
        return { ok: false, provider: 'META_WHATSAPP', error: await res.text() };
      }
      return { ok: true, provider: 'META_WHATSAPP' };
    } catch (err) {
      return { ok: false, provider: 'META_WHATSAPP', error: (err as Error).message };
    }
  }

  // Twilio WhatsApp fallback
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const auth = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';
  if (!sid || !auth) {
    return { ok: true, provider: 'PREVIEW_WHATSAPP_LOG' };
  }
  try {
    const body = new URLSearchParams({
      From: from,
      To: `whatsapp:${cleanPhone.startsWith('+') ? cleanPhone : '+' + cleanPhone}`,
      Body: params.message,
    });
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${sid}:${auth}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
      }
    );
    if (!res.ok) {
      return { ok: false, provider: 'TWILIO_WHATSAPP', error: await res.text() };
    }
    return { ok: true, provider: 'TWILIO_WHATSAPP' };
  } catch (err) {
    return { ok: false, provider: 'TWILIO_WHATSAPP', error: (err as Error).message };
  }
}

export async function sendOtpMessage(params: {
  channel: 'EMAIL' | 'WHATSAPP';
  email: string | null;
  phone: string;
  fullName: string;
  otp: string;
  expiryMinutes: number;
}): Promise<SendResult> {
  if (params.channel === 'EMAIL' && params.email) {
    return sendEmailNotification({
      to: params.email,
      subject: `SUPREME HR — Your Login OTP: ${params.otp}`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;padding:24px;background:#f4f7f9">
          <div style="max-width:460px;margin:0 auto;background:#fff;border-radius:12px;padding:28px;border:1px solid #e2e8f0">
            <h2 style="margin:0 0 8px;color:#1f8a5b">SUPREME HR</h2>
            <p style="color:#475569;margin:0 0 20px">Assalamu Alaikum ${params.fullName}, use this OTP code to verify your login:</p>
            <div style="font-size:32px;font-weight:700;letter-spacing:8px;text-align:center;background:#f1f5f9;padding:16px;border-radius:10px;color:#13222f">${params.otp}</div>
            <p style="color:#64748b;font-size:13px;margin:18px 0 0">This code expires in ${params.expiryMinutes} minutes. Do not share it with anyone.</p>
          </div>
        </div>
      `,
    });
  }
  return sendWhatsAppNotification({
    toPhone: params.phone,
    message: `SUPREME HR Login OTP: *${params.otp}*\nHi ${params.fullName}, valid for ${params.expiryMinutes} minutes. Do not share this code.`,
  });
}
