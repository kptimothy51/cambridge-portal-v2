'use client';

import { FormEvent, useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface ManagedUser {
  user_id: string;
  email: string | null;
  trial_ends_at: string;
  paid_until: string | null;
  active_plan: string | null;
  updated_at: string;
}

function formatRemaining(row: ManagedUser): string {
  const now = Date.now();
  const trialMs = row.trial_ends_at ? new Date(row.trial_ends_at).getTime() : 0;
  const paidMs = row.paid_until ? new Date(row.paid_until).getTime() : 0;
  const diffSec = Math.floor((Math.max(trialMs, paidMs) - now) / 1000);
  if (diffSec <= 0) return 'Expired';
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  if (days > 0) return days + 'd ' + hours + 'h left';
  return hours + 'h ' + mins + 'm left';
}

export default function AdminControlPage() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [unlockedPin, setUnlockedPin] = useState('');
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadUsers = useCallback(async (activePin: string): Promise<boolean> => {
    setError('');
    const res = await fetch('/api/admin/users', {
      headers: { 'x-admin-pin': activePin },
      cache: 'no-store',
    });
    if (!res.ok) {
      setError('Incorrect PIN or failed to load users.');
      return false;
    }
    const json = (await res.json()) as { users?: ManagedUser[] };
    setUsers(json.users ?? []);
    return true;
  }, []);

  async function handleUnlock(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const clean = pin.trim();
    const ok = await loadUsers(clean);
    if (!ok) return;
    sessionStorage.setItem('cambridge_portal_admin', '1');
    setUnlockedPin(clean);
  }

  async function updateUser(
    userId: string,
    payload: { action: 'add_seconds' | 'expire_now' | 'reset_trial'; seconds?: number; planLabel?: string }
  ) {
    setBusyId(userId);
    setNotice('');
    setError('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': unlockedPin,
        },
        body: JSON.stringify({ userId, ...payload }),
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        setError(json.error ?? 'Could not update user.');
        return;
      }
      await loadUsers(unlockedPin);
      setNotice('Updated user access.');
    } finally {
      setBusyId(null);
    }
  }

  if (!unlockedPin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900">
        <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="space-y-1">
            <h1 className="font-bold text-slate-900">Private Control Access</h1>
            <p className="text-slate-500">
              Enter your PIN to manage user timers, grant passes, or edit portal content.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-3">
            <div>
              <label htmlFor="admin-pin" className="block font-medium text-slate-700">
                PIN
              </label>
              <input
                id="admin-pin"
                type="password"
                required
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError('');
                }}
                placeholder="Enter PIN"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
              />
            </div>

            {error !== '' && <p className="font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full rounded-lg bg-[#4f46e5] px-4 py-2 font-semibold text-white transition hover:bg-indigo-700"
            >
              Unlock Console
            </button>
          </form>

          <div className="border-t border-slate-100 pt-3 text-center">
            <Link href="/" className="font-medium text-slate-600 hover:text-[#4f46e5]">
              Back to welcome page
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <h1 className="font-bold text-slate-900">User Time &amp; Access Control</h1>
            <p className="text-slate-500">
              Continuous timers run even after logout. Grant extra time, reset trials, or expire any account.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => loadUsers(unlockedPin)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={() => router.push('/portal?role=admin')}
              className="rounded-lg bg-[#4f46e5] px-4 py-1.5 font-semibold text-white hover:bg-indigo-700"
            >
              Open Full Portal
            </button>
          </div>
        </header>

        {notice !== '' && (
          <p className="rounded-lg border border-emerald-200 bg-[#ecfdf5] px-3 py-2 font-medium text-emerald-900">
            {notice}
          </p>
        )}

        {error !== '' && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-medium text-red-700">
            {error}
          </p>
        )}

        <div className="space-y-2">
          {users.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
              No signed-in users recorded yet.
            </div>
          ) : (
            users.map((u) => {
              const remaining = formatRemaining(u);
              const isExpired = remaining === 'Expired';
              return (
                <div
                  key={u.user_id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="space-y-0.5">
                    <p className="font-mono font-semibold text-slate-900">
                      {u.email ?? u.user_id}
                    </p>
                    <p className={isExpired ? 'font-medium text-red-600' : 'font-medium text-emerald-700'}>
                      {remaining + ' · Plan: ' + (u.active_plan ?? 'trial')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busyId === u.user_id}
                      onClick={() =>
                        updateUser(u.user_id, {
                          action: 'add_seconds',
                          seconds: 3 * 3600,
                          planLabel: 'pass_3h',
                        })
                      }
                      className="rounded-md bg-[#4f46e5] px-2.5 py-1 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      +3h
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.user_id}
                      onClick={() =>
                        updateUser(u.user_id, {
                          action: 'add_seconds',
                          seconds: 12 * 3600,
                          planLabel: 'pass_12h',
                        })
                      }
                      className="rounded-md bg-[#4f46e5] px-2.5 py-1 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      +12h
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.user_id}
                      onClick={() =>
                        updateUser(u.user_id, {
                          action: 'add_seconds',
                          seconds: 7 * 86400,
                          planLabel: 'pass_7d',
                        })
                      }
                      className="rounded-md bg-[#4f46e5] px-2.5 py-1 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      +7d
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.user_id}
                      onClick={() =>
                        updateUser(u.user_id, {
                          action: 'add_seconds',
                          seconds: 30 * 86400,
                          planLabel: 'pass_30d',
                        })
                      }
                      className="rounded-md bg-[#4f46e5] px-2.5 py-1 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      +30d
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.user_id}
onClick={() => updateUser(u.user_id, { action: 'reset_trial' })}
                      className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                    >
                      Reset 1h
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.user_id}
                      onClick={() => updateUser(u.user_id, { action: 'expire_now' })}
                      className="rounded-md bg-red-600 px-2.5 py-1 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      Expire now
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}