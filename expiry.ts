import type { ExpiryLevel } from './types';

export interface ExpiryEvaluation {
  remainingDays: number;
  level: ExpiryLevel;
  label: string;
  color: 'red' | 'yellow' | 'green' | 'blue';
  alertWindow: 'EXPIRED' | '7D' | '15D' | '30D' | null;
}

/**
 * Returns YYYY-MM-DD in Asia/Qatar (or provided IANA timezone)
 */
export function getTodayInTimezone(timezone = 'Asia/Qatar', now = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now);
}

/**
 * Computes exact whole-day difference between expiry YYYY-MM-DD and today YYYY-MM-DD
 */
export function diffDaysISO(expiryDateISO: string, todayISO = getTodayInTimezone()): number {
  const exp = new Date(`${expiryDateISO.slice(0, 10)}T00:00:00Z`).getTime();
  const tod = new Date(`${todayISO.slice(0, 10)}T00:00:00Z`).getTime();
  return Math.round((exp - tod) / 86_400_000);
}

export function evaluateExpiry(
  expiryDateISO: string,
  isRenewed = false,
  todayISO = getTodayInTimezone(),
  thresholds = { urgent: 7, soon: 30 }
): ExpiryEvaluation {
  const remainingDays = diffDaysISO(expiryDateISO, todayISO);

  if (isRenewed) {
    return {
      remainingDays,
      level: 'RENEWED',
      label: 'Renewed',
      color: 'blue',
      alertWindow: null,
    };
  }

  if (remainingDays < 0) {
    return {
      remainingDays,
      level: 'EXPIRED',
      label: `Expired (${Math.abs(remainingDays)}d ago)`,
      color: 'red',
      alertWindow: 'EXPIRED',
    };
  }

  if (remainingDays <= thresholds.urgent) {
    return {
      remainingDays,
      level: 'URGENT_7D',
      label: remainingDays === 0 ? 'Expires Today' : `${remainingDays}d Left (Urgent)`,
      color: 'red',
      alertWindow: '7D',
    };
  }

  if (remainingDays <= 15) {
    return {
      remainingDays,
      level: 'EXPIRING_SOON',
      label: `${remainingDays}d Left (≤15d)`,
      color: 'yellow',
      alertWindow: '15D',
    };
  }

  if (remainingDays <= thresholds.soon) {
    return {
      remainingDays,
      level: 'EXPIRING_SOON',
      label: `${remainingDays}d Left (≤30d)`,
      color: 'yellow',
      alertWindow: '30D',
    };
  }

  return {
    remainingDays,
    level: 'SAFE',
    label: `Safe (${remainingDays}d)`,
    color: 'green',
    alertWindow: null,
  };
}
