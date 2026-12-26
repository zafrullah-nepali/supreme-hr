import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import type { AuthSessionUser } from '@supreme/shared';

const COOKIE_NAME = 'supreme_hr_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 16) return configured;
  // Ephemeral fallback ONLY for local preview mode
  const g = globalThis as typeof globalThis & { __supremeDevSecret?: string };
  if (!g.__supremeDevSecret) {
    g.__supremeDevSecret = crypto.randomBytes(32).toString('hex');
  }
  return g.__supremeDevSecret;
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 999999));
}

export function hashOtp(otp: string, challengeId: string): string {
  return crypto
    .createHash('sha256')
    .update(`${challengeId}:${otp}:${getSessionSecret()}`)
    .digest('hex');
}

export function safeCompareHex(a: string, b: string): boolean {
  const ba = Buffer.from(a, 'hex');
  const bb = Buffer.from(b, 'hex');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  if (!domain) return '***';
  const head = user.slice(0, 2);
  return `${head}***@${domain}`;
}

export function maskPhone(phone: string): string {
  const clean = phone.replace(/\s+/g, '');
  if (clean.length <= 4) return '****';
  return `${clean.slice(0, 4)}****${clean.slice(-3)}`;
}

interface SessionPayload {
  user: AuthSessionUser;
  otpVerifiedAt: number;
  exp: number;
}

export function signSessionToken(user: AuthSessionUser): string {
  const payload: SessionPayload = {
    user,
    otpVerifiedAt: Date.now(),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setSessionCookie(token: string, req?: Request) {
  const isHttps = req
    ? req.url.startsWith('https://') || req.headers.get('x-forwarded-proto') === 'https'
    : process.env.NODE_ENV === 'production';
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: SESSION_TTL_SEC,
  });
}

export function clearSessionCookie() {
  cookies().delete(COOKIE_NAME);
}

export function getSessionFromCookies(): AuthSessionUser | null {
  const token = cookies().get(COOKIE_NAME)?.value;
  return verifySessionToken(token)?.user ?? null;
}

export function getSessionFromRequest(req: Request): AuthSessionUser | null {
  // 1. Check Bearer token (used by Expo Mobile App)
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const payload = verifySessionToken(authHeader.slice(7).trim());
    if (payload) return payload.user;
  }
  // 2. Fallback to HttpOnly cookie (used by Web Admin Panel)
  return getSessionFromCookies();
}
