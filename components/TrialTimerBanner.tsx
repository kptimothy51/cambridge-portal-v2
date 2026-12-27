'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import { BILLING_PLANS, BillingPlan } from '@/lib/billing-plans';

interface AccessResponse {
  authenticated: boolean;
  email?: string | null;
  allowed: boolean;
  status: 'guest' | 'trial' | 'paid' | 'expired' | 'invalid_session';
  remainingSeconds: number;
}

function getBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    '';
  return createClient(url, key);
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  if (days > 0) {
    return String(days) + 'd ' + String(hours) + 'h ' + mm + 'm';
  }
  if (hours > 0) {
    return String(hours) + 'h ' + mm + 'm ' + ss + 's';
  }
  return mm + ':' + ss;
}

export default function TrialTimerBanner() {
  const [access, setAccess] = useState<AccessResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(3600);
  const [showPlans, setShowPlans] = useState<boolean>(false);
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [error, setError] = useState<string>('');

  const loadStatus = useCallback(async () => {
    try {
      const supabase = getBrowserSupabase();
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      const res = await fetch('/api/access/status', {
        headers: token ? { Authorization: 'Bearer ' + token } : {},
        cache: 'no-store',
      });
      if (!res.ok) return;
      const json = (await res.json()) as AccessResponse;
      setAccess(json);
      setSecondsLeft(json.remainingSeconds ?? 0);
      if (json.authenticated && json.remainingSeconds <= 0) {
        setShowPlans(true);
      }
    } catch {
      return;
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    if (!access || !access.authenticated || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = Math.max(0, prev - 1);
        if (next === 0) setShowPlans(true);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [access, secondsLeft]);

  async function handleSelectPlan(plan: BillingPlan) {
    setBusyPlan(plan.code);
    setError('');
    setFeedback('');

    try {
      const supabase = getBrowserSupabase();
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        setError('Please sign in first to buy a pass.');
        return;
      }

      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify({ planCode: plan.code }),
      });

      const json = (await res.json()) as {
        error?: string;
        mode?: string;
        checkoutUrl?: string;
        planLabel?: string;
      };

      if (!res.ok) {
        setError(json.error ?? 'Could not start checkout.');
        return;
      }

      if (json.mode === 'redirect' && json.checkoutUrl) {
        window.location.href = json.checkoutUrl;
        return;
      }

      setFeedback((json.planLabel ?? plan.label) + ' activated on this account.');
      setShowPlans(false);
      await loadStatus();
    } catch {
      setError('Network error starting checkout.');
    } finally {
      setBusyPlan(null);
    }
  }

  if (!access) return null;

  if (!access.authenticated) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-[#eff6ff] px-4 py-2.5 text-xs text-slate-800">
        <span>Sign in to start your 60-minute (3600s) free trial and keep your progress saved.</span>
        <Link
          href="/login"
          className="rounded-md bg-[#4f46e5] px-3 py-1 font-semibold text-white transition hover:bg-indigo-700"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const expired = secondsLeft <= 0;
  const barClass =
    access.status === 'paid' && !expired
      ? 'rounded-xl border border-emerald-200 bg-[#ecfdf5] px-4 py-3 text-xs text-emerald-950 space-y-3'
      : 'rounded-xl border border-indigo-100 bg-[#eff6ff] px-4 py-3 text-xs text-slate-800 space-y-3';

  return (
    <div className={barClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">
            {expired
              ? 'Your free trial has ended. Choose a time pass below to keep studying.'
              : access.status === 'paid'
                ? 'Active pass time remaining:'
                : 'Free trial time remaining:'}
          </span>
          {!expired && (
            <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#4f46e5] tabular-nums">
              {formatCountdown(secondsLeft)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {access.email && (
            <span className="font-mono text-[11px] text-slate-600">{access.email}</span>
          )}
          <button
            type="button"
            onClick={() => setShowPlans((prev) => !prev)}
            className="rounded-md bg-[#4f46e5] px-3 py-1 text-xs font-semibold text-white transition hover:bg-indigo-700"
          >
            {showPlans ? 'Hide passes' : expired ? 'Choose a pass' : 'Add time'}
          </button>
        </div>
      </div>

      {feedback !== '' && (
        <p className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-medium text-emerald-900">
          {feedback}
        </p>
      )}

      {error !== '' && (
        <p className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {showPlans && (
        <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2 lg:grid-cols-4">
          {BILLING_PLANS.map((plan) => (
            <div
              key={plan.code}
              className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-3 text-slate-900 space-y-2"
            >
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-slate-900">{plan.label}</p>
                <p className="font-mono text-base font-bold text-[#4f46e5] tabular-nums">
                  {plan.amountLabel}
                </p>
                <p className="text-[11px] text-slate-500">{plan.note}</p>
              </div>
              <button
                type="button"
                disabled={busyPlan !== null}
                onClick={() => handleSelectPlan(plan)}
                className="w-full rounded-md bg-[#4f46e5] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {busyPlan === plan.code ? 'Starting...' : 'Select ' + plan.durationLabel}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}