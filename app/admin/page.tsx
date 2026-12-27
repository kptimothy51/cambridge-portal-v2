'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminSignInPage() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pin.trim() === 'VISU2026') {
      sessionStorage.setItem('cambridge_portal_admin', '1');
      router.push('/portal?role=admin');
      return;
    }
    setError('Incorrect admin PIN. Try again.');
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#4f46e5]">
            Admin Workspace
          </p>
          <h1 className="text-lg font-bold text-slate-900">Sign in to edit portal content</h1>
          <p className="text-xs text-slate-500">
            Unlocks syllabus editing, bulk question import, and PDF worksheet uploads.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="admin-pin" className="block text-xs font-medium text-slate-700">
              Admin PIN
            </label>
            <input
              id="admin-pin"
              type="password"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError('');
              }}
              placeholder="Enter PIN"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#4f46e5] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/20"
            />
          </div>

          {error !== '' && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-lg bg-[#4f46e5] px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Open Admin Portal
          </button>
        </form>

        <div className="border-t border-slate-100 pt-3 text-center">
          <Link href="/" className="text-xs font-medium text-slate-600 hover:text-[#4f46e5]">
            Back to learner welcome page
          </Link>
        </div>
      </div>
    </main>
  );
}