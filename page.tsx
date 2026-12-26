'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Mail, MessageCircle, ArrowRight, KeyRound, RefreshCw } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'CREDENTIALS' | 'OTP'>('CREDENTIALS');
  const [identifier, setIdentifier] = useState('ADMIN-01');
  const [password, setPassword] = useState('demo1234');
  const [channel, setChannel] = useState<'EMAIL' | 'WHATSAPP'>('EMAIL');

  const [challengeId, setChallengeId] = useState('');
  const [destinationMasked, setDestinationMasked] = useState('');
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [otp, setOtp] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, channel }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send OTP');
        return;
      }
      setChallengeId(data.challengeId);
      setDestinationMasked(data.destinationMasked);
      setDemoOtp(data.demoOtp ?? null);
      setOtp(data.demoOtp ?? '');
      setStep('OTP');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid OTP');
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-surface">
      {/* Left Brand Panel */}
      <div className="supreme-gradient flex flex-col justify-between p-8 text-white lg:w-[44%] lg:p-12">
        <div>
          <img
            src="/logo.png"
            alt="SUPREME"
            className="h-12 w-auto rounded-lg bg-white/95 p-1.5 shadow-sm"
          />
          <h1 className="mt-10 text-3xl font-bold leading-tight tracking-tight lg:text-4xl">
            Staff Attendance, Payroll &amp; Expiry Control
          </h1>
          <p className="mt-4 max-w-md text-sm text-white/85 leading-relaxed">
            One platform for GPS attendance, timesheets, monthly-wise QAR payroll, and real-time
            alerts for QID, Passport, MOI &amp; AVP Vehicle Passes.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <div className="rounded-xl bg-white/10 p-3.5 backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/90">
              2-Step OTP Login
            </p>
            <p className="mt-0.5 text-xs text-white/75">
              Verified via Email or WhatsApp before granting access
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-3.5 backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/90">
              Smart Expiry Alerts
            </p>
            <p className="mt-0.5 text-xs text-white/75">
              Color-coded 30 / 15 / 7 day alerts with Email &amp; WhatsApp dispatch
            </p>
          </div>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="card-surface w-full max-w-md p-7 sm:p-8">
          <div className="flex items-center gap-2.5 text-brand-green">
            {step === 'CREDENTIALS' ? (
              <ShieldCheck className="h-5 w-5" />
            ) : (
              <KeyRound className="h-5 w-5" />
            )}
            <span className="text-xs font-semibold uppercase tracking-wider">
              {step === 'CREDENTIALS' ? 'Step 1 of 2 · Sign In' : 'Step 2 of 2 · OTP Verification'}
            </span>
          </div>

          <h2 className="mt-2 text-2xl font-bold text-ink">
            {step === 'CREDENTIALS' ? 'Admin & HR Portal' : 'Enter 6-Digit OTP'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {step === 'CREDENTIALS'
              ? 'Login using Email, Employee ID, or QID number.'
              : `Code sent to ${destinationMasked} via ${channel}.`}
          </p>

          {error && (
            <div className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700 ring-1 ring-red-200">
              {error}
            </div>
          )}

          {step === 'CREDENTIALS' ? (
            <form onSubmit={handleRequestOtp} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email / Employee ID / QID
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="ADMIN-01 or admin@company.qa"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Receive OTP via
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setChannel('EMAIL')}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                      channel === 'EMAIL'
                        ? 'border-brand-green bg-emerald-50 text-brand-green'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Mail className="h-4 w-4" />
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setChannel('WHATSAPP')}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                      channel === 'WHATSAPP'
                        ? 'border-brand-green bg-emerald-50 text-brand-green'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </button>
                </div>
              </div>

              <button
                id="request-otp-btn"
                type="submit"
                disabled={loading}
                className="supreme-gradient flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
              >
                {loading ? 'Sending OTP...' : 'Continue & Send OTP'}
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-center text-xs text-slate-400">
                Preview login: <code className="font-mono text-slate-600">ADMIN-01</code> /{' '}
                <code className="font-mono text-slate-600">demo1234</code>
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
              {demoOtp && (
                <div className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 ring-1 ring-amber-200">
                  Preview Mode OTP (shown only before connecting live Email/WhatsApp):{' '}
                  <strong className="font-mono text-sm tracking-widest">{demoOtp}</strong>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  6-Digit Verification Code
                </label>
                <input
                  id="otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.5em] text-ink outline-none transition focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
                />
              </div>

              <button
                id="verify-otp-btn"
                type="submit"
                disabled={loading || otp.length !== 6}
                className="supreme-gradient flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
              >
                {loading ? 'Verifying...' : 'Verify OTP & Sign In'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('CREDENTIALS');
                  setError('');
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Back / Request new OTP
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
