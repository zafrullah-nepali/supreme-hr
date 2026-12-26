import { NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth/otp';
import { getSettings, updateSettings } from '@/lib/data/store';

export async function GET(req: Request) {
  const user = getSessionFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  const user = getSessionFromRequest(req);
  if (!user || user.role === 'employee') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const body = await req.json();
    const updated = await updateSettings(body);
    return NextResponse.json({ settings: updated });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
