'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  const router = useRouter();
  const [access, setAccess] = useState<AccessResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(3600);
  const [showPlans, setShowPlans] = useState<boolean>(false);
  const [selectedPlan, setSelectedPlan] = useState<BillingPlan | null>(null);
  const [payMethod, setPayMethod] = useState<'mobile_money' | 'card'>('mobile_money');
  const [payerName, setPayerName] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [cardLast4, setCardLast4] = useState<string>('');
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');
  const [toast, setToast] = useState<string>('');
  const [error, setError] = useState<string>('');

  const showNotification = useCallback((message: string) => {
    setFeedback(message);
    setToast(message);
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (window.Notification.permission === 'granted') {
        new window.Notification('Cambridge Made Easy', { body: message });
      }
    }
  }, []);

  const loadStatus = useCallback(async (): Promise<AccessResponse | null> => {
    try {
      const supabase = getBrowserSupabase();
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      const res = await fetch('/api/access/status', {
        headers: token ? { Authorization: 'Bearer ' + token } : {},
        cache: 'no-store',
      });
      if (!res.ok) return null;
      const json = (await res.json()) as AccessResponse;
      setAccess(json);
      setSecondsLeft(json.remainingSeconds ?? 0);
      if (json.authenticated && json.remainingSeconds <= 0) {
        setShowPlans(true);
      }
      return json;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    async function init() {
      let verifiedPayment = false;
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const txRef = params.get('tx_ref');
        if (txRef) {
          const verifyRes = await fetch(
            '/api/billing/verify?tx_ref=' + encodeURIComponent(txRef),
            { cache: 'no-store' }
          );
          if (verifyRes.ok) {
            const verifyJson = (await verifyRes.json()) as { verified?: boolean };
            verifiedPayment = Boolean(verifyJson.verified);
          }
          params.delete('tx_ref');
          const nextQuery = params.toString();
          window.history.replaceState(
            null,
            '',
            window.location.pathname + (nextQuery ? '?' + nextQuery : '')
          );
        }
      }
      const updated = await loadStatus();
      if (verifiedPayment && updated) {
        showNotification(
          'Payment confirmed. Time remaining: ' + formatCountdown(updated.remainingSeconds) + '.'
        );
      }
    }
    init();
  }, [loadStatus, showNotification]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(''), 9000);
    return () => window.clearTimeout(id);
  }, [toast]);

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

  async function handleConfirmPayment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedPlan) return;

    if (payMethod === 'mobile_money' && phoneNumber.trim().length < 9) {
      setError('Enter a valid MTN MoMo or Airtel Money phone number.');
      return;
    }
    if (payMethod === 'card' && payerName.trim().length < 2) {
      setError('Enter the cardholder name to continue to card checkout.');
      return;
    }

    setBusyPlan(selectedPlan.code);
    setError('');
    setFeedback('');

    try {
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        window.Notification.permission === 'default'
      ) {
        await window.Notification.requestPermission().catch(() => undefined);
      }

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
        body: JSON.stringify({
          planCode: selectedPlan.code,
          paymentMethod: payMethod,
          payerName: payerName.trim(),
          phoneNumber: phoneNumber.trim(),
          cardLast4: cardLast4.replace(/\D/g, '').slice(-4),
        }),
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

      const methodLabel =
        payMethod === 'mobile_money'
          ? 'Mobile Money (' + phoneNumber.trim() + ')'
          : 'Card (' + payerName.trim() + ')';
      const chosenLabel = json.planLabel ?? selectedPlan.label;
      const chosenDuration = selectedPlan.durationLabel;

      setSelectedPlan(null);
      setShowPlans(false);
      const updated = await loadStatus();
      const totalText = updated
        ? ' New balance: ' + formatCountdown(updated.remainingSeconds) + '.'
        : '';
      showNotification(
        '+' + chosenDuration + ' added (' + chosenLabel + ') via ' + methodLabel + '.' + totalText
      );
    } catch {
      setError('Network error starting checkout.');
    } finally {
      setBusyPlan(null);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = getBrowserSupabase();
      await supabase.auth.signOut();
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem('cambridge_portal_admin');
      }
      router.push('/');
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  if (!access) return null;

  if (!access.authenticated) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[13.6px] text-red-700">
        <span>
          Sign in to start your 60-minute (3600s) free trial and keep your progress saved.
        </span>
        <Link
          href="/login"
          className="rounded-md bg-red-600 px-3 py-1 text-[13.6px] font-semibold text-white transition hover:bg-red-700"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const expired = secondsLeft <= 0;
  const barClass =
    access.status === 'paid' && !expired
      ? 'rounded-xl border border-red-200 bg-red-50/50 px-4 py-3 text-[13.6px] text-red-700 space-y-3'
      : 'rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13.6px] text-red-700 space-y-3';

  const statusText = expired
    ? 'Your free trial has ended. Choose a time pass below to keep studying.'
    : access.status === 'paid'
      ? 'Active pass time remaining:'
      : 'Free trial time remaining:';

  return (
    <div className="space-y-2 text-[13.6px]">
      {toast !== '' && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 top-4 z-50 flex max-w-sm items-start justify-between gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-[13.6px] font-medium text-red-700 shadow-lg"
        >
          <div>
            <p className="text-[13.6px] font-semibold text-red-700">Time added</p>
            <p className="mt-0.5 text-[13.6px] text-red-700">{toast}</p>
          </div>
          <button
            type="button"
            onClick={() => setToast('')}
            className="rounded px-1.5 py-0.5 text-[13.6px] font-semibold text-red-700 hover:bg-red-100"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className={barClass}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{statusText}</span>
            {!expired && (
              <span className="rounded bg-white px-2 py-0.5 font-mono text-[13.6px] font-semibold text-red-700 tabular-nums">
                {formatCountdown(secondsLeft)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {access.email && (
              <span className="font-mono text-[13.6px] text-red-700">{access.email}</span>
            )}
            <button
              type="button"
              onClick={() => {
                setShowPlans((prev) => !prev);
                setError('');
              }}
              className="rounded-md bg-red-600 px-3 py-1 text-[13.6px] font-semibold text-white transition hover:bg-red-700"
            >
              {showPlans ? 'Hide passes' : expired ? 'Choose a pass' : 'Add time'}
            </button>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="rounded-md border border-red-300 bg-white px-3 py-1 text-[13.6px] font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
            >
              {signingOut ? 'Logging out...' : 'Log out'}
            </button>
          </div>
        </div>

        {feedback !== '' && (
          <p className="rounded-lg border border-red-200 bg-white px-3 py-2 text-[13.6px] font-medium text-red-700">
            {feedback}
          </p>
        )}

        {error !== '' && (
          <p className="rounded-lg border border-red-200 bg-white px-3 py-2 text-[13.6px] font-medium text-red-700">
            {error}
          </p>
        )}

        {showPlans && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {BILLING_PLANS.map((plan) => {
                const isPicked = selectedPlan?.code === plan.code;
                const cardClass = isPicked
                  ? 'flex flex-col justify-between rounded-lg border-2 border-red-600 bg-white p-3 text-[13.6px] text-red-700 space-y-2'
                  : 'flex flex-col justify-between rounded-lg border border-red-200 bg-white p-3 text-[13.6px] text-red-700 space-y-2';

                return (
                  <div key={plan.code} className={cardClass}>
                    <div className="space-y-0.5">
                      <p className="text-[13.6px] font-semibold text-red-700">{plan.label}</p>
                      <p className="font-mono text-[13.6px] font-bold text-red-700 tabular-nums">
                        {plan.amountLabel}
                      </p>
                      <p className="text-[13.6px] text-red-600">{plan.note}</p>
                    </div>
                    <button
                      type="button"
                      disabled={busyPlan !== null}
                      onClick={() => {
                        setSelectedPlan(plan);
                        setError('');
                      }}
                      className="w-full rounded-md bg-red-600 px-3 py-1.5 text-[13.6px] font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                    >
                      {isPicked ? 'Selected' : 'Select ' + plan.durationLabel}
                    </button>
                  </div>
                );
              })}
            </div>

            {selectedPlan && (
              <form
                onSubmit={handleConfirmPayment}
                className="rounded-lg border border-red-200 bg-white p-4 text-[13.6px] text-red-700 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13.6px] font-semibold text-red-700">
                    {'Payment details — ' +
                      selectedPlan.label +
                      ' (' +
                      selectedPlan.amountLabel +
                      ')'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedPlan(null)}
                    className="text-[13.6px] font-medium text-red-600 hover:text-red-800"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayMethod('mobile_money')}
                    className={
                      payMethod === 'mobile_money'
                        ? 'rounded-md bg-red-600 px-3 py-1.5 text-[13.6px] font-semibold text-white'
                        : 'rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-[13.6px] font-medium text-red-600'
                    }
                  >
                    MTN MoMo / Airtel Money
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayMethod('card')}
                    className={
                      payMethod === 'card'
                        ? 'rounded-md bg-red-600 px-3 py-1.5 text-[13.6px] font-semibold text-white'
                        : 'rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-[13.6px] font-medium text-red-600'
                    }
                  >
                    Card (Visa / Mastercard)
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="payer-name"
                      className="block text-[13.6px] font-medium text-red-700"
                    >
                      Full name
                    </label>
                    <input
                      id="payer-name"
                      type="text"
                      required
                      value={payerName}
                      onChange={(e) => setPayerName(e.target.value)}
                      placeholder="e.g. Timothy Persis"
                      className="mt-1 w-full rounded-md border border-red-300 px-3 py-1.5 text-[13.6px] text-red-700 placeholder:text-red-300"
                    />
                  </div>

                  {payMethod === 'mobile_money' ? (
                    <div>
                      <label
                        htmlFor="payer-phone"
                        className="block text-[13.6px] font-medium text-red-700"
                      >
                        Mobile Money number
                      </label>
                      <input
                        id="payer-phone"
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="+256 7XX XXX XXX"
                        className="mt-1 w-full rounded-md border border-red-300 px-3 py-1.5 text-[13.6px] text-red-700 placeholder:text-red-300"
                      />
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="card-last4"
                        className="block text-[13.6px] font-medium text-red-700"
                      >
                        Card last 4 digits
                      </label>
                      <input
                        id="card-last4"
                        type="text"
                        maxLength={4}
                        value={cardLast4}
                        onChange={(e) => setCardLast4(e.target.value)}
                        placeholder="4242"
                        className="mt-1 w-full rounded-md border border-red-300 px-3 py-1.5 font-mono text-[13.6px] text-red-700 placeholder:text-red-300"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={busyPlan !== null}
                  className="rounded-md bg-red-600 px-4 py-2 text-[13.6px] font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                >
                  {busyPlan !== null
                    ? 'Processing...'
                    : 'Pay ' + selectedPlan.amountLabel + ' & Add ' + selectedPlan.durationLabel}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}