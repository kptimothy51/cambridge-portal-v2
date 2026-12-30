'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { BILLING_PLANS, BillingPlan } from '@/lib/billing-plans';
import TutorRequestButton from '@/components/TutorRequestButton';

interface AccessResponse {
  authenticated: boolean;
  email?: string | null;
  allowed: boolean;
  status: 'guest' | 'trial' | 'paid' | 'expired' | 'invalid_session';
  remainingSeconds: number;
}

const UGX_EQUIVALENTS: Record<BillingPlan['code'], string> = {
  pass_3h: 'UGX 3,800',
  pass_12h: 'UGX 9,500',
  pass_7d: 'UGX 37,000',
  pass_30d: 'UGX 110,000',
};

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
  const [network, setNetwork] = useState<'MTN MoMo' | 'Airtel Money' | 'dfcu Bank'>('MTN MoMo');
  const [instantProvider, setInstantProvider] = useState<'flutterwave' | 'pesapal' | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const paymentFlag = params.get('payment');
    const provider = params.get('provider');
    const txRef = params.get('tx_ref') || params.get('OrderMerchantReference');
    if (paymentFlag !== 'success' && !params.get('OrderTrackingId')) return;

    const cleanUrl = window.location.pathname;
    if (provider === 'flutterwave' && txRef) {
      setFeedback('Confirming your Flutterwave payment...');
      fetch('/api/billing/verify?tx_ref=' + encodeURIComponent(txRef))
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
          if (ok && d?.ok) {
            setFeedback('Payment confirmed! Your Revision Pass is now active. Refreshing...');
            window.history.replaceState({}, '', cleanUrl);
            setTimeout(() => window.location.reload(), 1200);
          } else {
            setError(d?.error || 'Payment confirmation pending. Please refresh in a moment.');
          }
        })
        .catch(() => {
          setError('Could not confirm payment right now. Please refresh in a moment.');
        });
    } else if (provider === 'pesapal' || params.get('OrderTrackingId')) {
      setFeedback('Confirming your Pesapal payment — your Revision Pass will activate in a moment...');
      window.history.replaceState({}, '', cleanUrl);
      setTimeout(() => window.location.reload(), 2500);
    }
  }, []);

  async function startInstantCheckout(provider: 'flutterwave' | 'pesapal') {
    if (!selectedPlan) return;
    setError('');
    setFeedback('');
    setInstantProvider(provider);
    try {
      const supabase = getBrowserSupabase();
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        setError('Please sign in first to pay.');
        return;
      }

      const res = await fetch('/api/billing/' + provider + '/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify({ planCode: selectedPlan.code }),
      });

      const body = await res.json().catch(() => null);
      const targetUrl = provider === 'flutterwave' ? body?.link : body?.redirectUrl;
      if (!res.ok || !body?.ok || !targetUrl) {
        setError(body?.error || 'Could not start ' + provider + ' checkout right now. You can use manual MoMo below.');
        return;
      }

      window.location.href = String(targetUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed. Please try again.');
    } finally {
      setInstantProvider(null);
    }
  }
  const [payerName, setPayerName] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [transactionRef, setTransactionRef] = useState<string>('');
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');
  const [toast, setToast] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [showParentBox, setShowParentBox] = useState<boolean>(false);
  const [parentEmail, setParentEmail] = useState<string>('');
  const [savingParent, setSavingParent] = useState<boolean>(false);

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
    loadStatus();
  }, [loadStatus]);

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

    if (payerName.trim().length < 2) {
      setError('Enter the sender name shown on your payment.');
      return;
    }
    if (transactionRef.trim().length < 4) {
      setError('Enter the Transaction ID / Reference from your SMS or bank receipt.');
      return;
    }

    setBusyPlan(selectedPlan.code);
    setError('');
    setFeedback('');

    try {
      const supabase = getBrowserSupabase();
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        setError('Please sign in first to submit a payment.');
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
          network,
          payerName: payerName.trim(),
          phoneNumber: phoneNumber.trim(),
          transactionRef: transactionRef.trim(),
        }),
      });

      const json = (await res.json()) as {
        error?: string;
        message?: string;
      };

      if (!res.ok) {
        setError(json.error ?? 'Could not submit payment.');
        return;
      }

      setSelectedPlan(null);
      setShowPlans(false);
      setTransactionRef('');
      showNotification(
        json.message ??
          'Payment submitted! Your pass will activate once your Transaction ID is verified.'
      );
    } catch {
      setError('Network error submitting payment.');
    } finally {
      setBusyPlan(null);
    }
  }

      async function handleSaveParentEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingParent(true);
    setError('');
    try {
      const supabase = getBrowserSupabase();
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) return;
      const res = await fetch('/api/milestones/notify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify({
          kind: 'save_parent_email',
          parentEmail: parentEmail.trim(),
        }),
      });
      if (res.ok) {
        setShowParentBox(false);
        showNotification(
          parentEmail.trim()
            ? 'Parent/Guardian email saved (' + parentEmail.trim() + '). Milestone Wrapped cards will CC them.'
            : 'Parent/Guardian email cleared.'
        );
      }
    } finally {
      setSavingParent(false);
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
        <div className="flex flex-wrap items-center gap-2">
          <button
              type="button"
              onClick={() => setShowParentBox((prev) => !prev)}
              className="rounded-md border border-red-300 bg-white px-2.5 py-1 text-[13.6px] font-medium text-red-700 transition hover:bg-red-100"
            >
              {showParentBox ? 'Hide Parent CC' : 'Parent CC'}
            </button>
            <TutorRequestButton variant="topbar" />
          <Link
            href="/login"
            className="rounded-md bg-red-600 px-3 py-1 text-[13.6px] font-semibold text-white transition hover:bg-red-700"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  const expired = secondsLeft <= 0;
  const barClass = expired
    ? 'rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13.6px] text-rose-800 space-y-3'
    : access.status === 'paid'
      ? 'rounded-xl border border-emerald-200 bg-[#ecfdf5] px-4 py-3 text-[13.6px] text-emerald-950 space-y-3'
      : 'rounded-xl border border-slate-200 bg-white px-4 py-3 text-[13.6px] text-slate-800 space-y-3 shadow-2xs';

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
            <p className="text-[13.6px] font-semibold text-red-700">Payment submitted</p>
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
              <span className={'rounded border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[13.6px] font-semibold tabular-nums ' + (expired ? 'text-rose-700' : access.status === 'paid' ? 'text-emerald-800' : 'text-[#4f46e5]')}>
                {formatCountdown(secondsLeft)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {access.email && (
              <span className="font-mono text-[13.6px] text-slate-600">{access.email}</span>
            )}
            <button
              type="button"
              onClick={() => setShowParentBox((prev) => !prev)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[13.6px] font-medium text-slate-700 transition hover:bg-slate-100"
            >
              {showParentBox ? 'Hide Parent CC' : 'Parent CC'}
            </button>
            <TutorRequestButton variant="topbar" />
            <button
              type="button"
              onClick={() => {
                setShowPlans((prev) => !prev);
                setError('');
              }}
              className={expired ? 'rounded-md bg-rose-600 px-3 py-1 text-[13.6px] font-semibold text-white transition hover:bg-rose-700' : 'rounded-md bg-[#4f46e5] px-3 py-1 text-[13.6px] font-semibold text-white transition hover:bg-indigo-700'}
            >
              {showPlans ? 'Hide passes' : expired ? 'Choose a pass' : 'Add time'}
            </button>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="rounded-md border border-slate-300 bg-white px-3 py-1 text-[13.6px] font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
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

                                {showParentBox && (
          <form
            onSubmit={handleSaveParentEmail}
            className="flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-white p-3 text-[13.6px] text-red-700"
          >
            <span className="font-medium">
              Parent / Guardian email (receives Cambridge Study Wrapped progress cards):
            </span>
            <input
              type="email"
              value={parentEmail}
              onChange={(e) => setParentEmail(e.target.value)}
              placeholder="parent@example.com"
              className="min-w-52 flex-1 rounded-md border border-red-300 px-3 py-1 text-[13.6px] text-red-700 placeholder:text-red-300"
            />
            <button
              type="submit"
              disabled={savingParent}
              className="rounded-md bg-red-600 px-3 py-1 text-[13.6px] font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {savingParent ? 'Saving...' : 'Save CC'}
            </button>
          </form>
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
                        {plan.amountLabel + ' (' + UGX_EQUIVALENTS[plan.code] + ')'}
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
                    {'Send ' +
                      selectedPlan.amountLabel +
                      ' (' +
                      UGX_EQUIVALENTS[selectedPlan.code] +
                      ') for ' +
                      selectedPlan.label}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedPlan(null)}
                    className="text-[13.6px] font-medium text-red-600 hover:text-red-800"
                  >
                    Cancel
                  </button>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-[12.5px] font-bold text-emerald-900">
                    Instant Checkout &middot; Auto-Activated
                  </p>
                  <span className="text-[11px] font-semibold text-emerald-700">
                    MoMo &middot; Airtel &middot; Card
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={instantProvider !== null}
                    onClick={() => startInstantCheckout('flutterwave')}
                    className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-2 text-[13px] font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {instantProvider === 'flutterwave' ? 'Opening Flutterwave...' : 'Pay with Flutterwave'}
                  </button>
                  <button
                    type="button"
                    disabled={instantProvider !== null}
                    onClick={() => startInstantCheckout('pesapal')}
                    className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-2 text-[13px] font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {instantProvider === 'pesapal' ? 'Opening Pesapal...' : 'Pay with Pesapal'}
                  </button>
                </div>
                <p className="mt-2 text-center text-[11px] font-medium text-slate-500">
                  Or pay manually below and wait for confirmation
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                  {(['MTN MoMo', 'Airtel Money', 'dfcu Bank'] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setNetwork(item)}
                      className={
                        network === item
                          ? 'rounded-md bg-red-600 px-3 py-1.5 text-[13.6px] font-semibold text-white'
                          : 'rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-[13.6px] font-medium text-red-600'
                      }
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <div className="rounded-md border border-red-200 bg-red-50/70 p-3 text-[13.6px] text-red-700 space-y-1">
                  {network === 'MTN MoMo' && (
                    <>
                      <p className="font-semibold">
                        Send to MTN MoMo: <span className="font-mono">+256777353617</span>
                      </p>
                      <p>
                        Registered Name: <span className="font-semibold">DROMA STEPHEN</span>
                      </p>
                    </>
                  )}
                  {network === 'Airtel Money' && (
                    <>
                      <p className="font-semibold">
                        Send to Airtel Money: <span className="font-mono">+256757470763</span>
                      </p>
                      <p>
                        Registered Name: <span className="font-semibold">NAKANJAKO MILLY</span>
                      </p>
                    </>
                  )}
                  {network === 'dfcu Bank' && (
                    <>
                      <p className="font-semibold">
                        dfcu Bank Account: <span className="font-mono">01081089873889</span>
                      </p>
                      <p>
                        Account Name: <span className="font-semibold">KAKOOZA TIMOTHY PERSIS</span>
                      </p>
                    </>
                  )}
                  <p className="text-red-600">
                    After sending, enter the Transaction ID / Reference below to activate your pass.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="payer-name"
                      className="block text-[13.6px] font-medium text-red-700"
                    >
                      Sender full name
                    </label>
                    <input
                      id="payer-name"
                      type="text"
                      required
                      value={payerName}
                      onChange={(e) => setPayerName(e.target.value)}
                      placeholder="e.g. Sarah Namukasa"
                      className="mt-1 w-full rounded-md border border-red-300 px-3 py-1.5 text-[13.6px] text-red-700 placeholder:text-red-300"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="payer-phone"
                      className="block text-[13.6px] font-medium text-red-700"
                    >
                      Sender phone (optional for bank)
                    </label>
                    <input
                      id="payer-phone"
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+256 7XX XXX XXX"
                      className="mt-1 w-full rounded-md border border-red-300 px-3 py-1.5 text-[13.6px] text-red-700 placeholder:text-red-300"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="tx-ref"
                      className="block text-[13.6px] font-medium text-red-700"
                    >
                      Transaction ID / Reference
                    </label>
                    <input
                      id="tx-ref"
                      type="text"
                      required
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder="e.g. 29481047281"
                      className="mt-1 w-full rounded-md border border-red-300 px-3 py-1.5 font-mono text-[13.6px] text-red-700 placeholder:text-red-300"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busyPlan !== null}
                  className="rounded-md bg-red-600 px-4 py-2 text-[13.6px] font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                >
                  {busyPlan !== null
                    ? 'Submitting...'
                    : 'Submit Payment for ' + selectedPlan.durationLabel}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}