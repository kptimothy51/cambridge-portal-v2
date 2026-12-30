'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

function getBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    '';
  return createClient(url, key);
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<'learner' | 'parent'>('learner');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('role') === 'parent') {
      setRole('parent');
    }
  }, []);

  function getNextPortalPath() {
    if (
      typeof window !== 'undefined' &&
      window.sessionStorage.getItem('cambridge_portal_admin') === '1'
    ) {
      return '/portal?role=admin';
    }
    return '/portal?role=' + role;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const supabase = getBrowserSupabase();

      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        if (data.session) {
          router.push((() => { const next = getNextPortalPath(); return next.includes('role=admin') || next.includes('role=parent') ? next : next + (next.includes('?') ? '&' : '?') + 'onboarding=1'; })());
          return;
        }
        setMessage('Account created. Check your email to confirm, then sign in.');
        setMode('signin');
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      router.push((() => { const next = getNextPortalPath(); return next.includes('role=admin') || next.includes('role=parent') ? next : next + (next.includes('?') ? '&' : '?') + 'onboarding=1'; })());
    } catch {
      setError('Could not reach Supabase. Check your .env.local keys.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="space-y-1">
          <p className="text-[13.6px] font-semibold uppercase tracking-wide text-[#4f46e5]">
            Cambridge Made Easy
          </p>
          <h1 className="text-[13.6px] font-bold text-slate-900">
            {mode === 'signin' ? 'Sign in to your account' : 'Create your account'}
          </h1>
          <p className="text-[13.6px] text-slate-500">
            Choose whether you are signing in as a learner or a teacher/parent.
          </p>
        </div>

        <div className="space-y-1.5">
          <span className="block text-[13.6px] font-medium text-slate-700">Continue as</span>
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setRole('learner')}
              className={
                role === 'learner'
                  ? 'rounded-md bg-[#4f46e5] py-1.5 text-[13.6px] font-semibold text-white'
                  : 'rounded-md py-1.5 text-[13.6px] font-medium text-slate-600 hover:bg-slate-100'
              }
            >
              Learner
            </button>
            <button
              type="button"
              onClick={() => setRole('parent')}
              className={
                role === 'parent'
                  ? 'rounded-md bg-[#4f46e5] py-1.5 text-[13.6px] font-semibold text-white'
                  : 'rounded-md py-1.5 text-[13.6px] font-medium text-slate-600 hover:bg-slate-100'
              }
            >
              Teacher / Parent
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
              setMessage('');
            }}
            className={
              mode === 'signin'
                ? 'rounded-md bg-white py-1.5 text-[13.6px] font-semibold text-slate-900 shadow-sm'
                : 'rounded-md py-1.5 text-[13.6px] font-medium text-slate-600 hover:bg-slate-100'
            }
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
              setMessage('');
            }}
            className={
              mode === 'signup'
                ? 'rounded-md bg-white py-1.5 text-[13.6px] font-semibold text-slate-900 shadow-sm'
                : 'rounded-md py-1.5 text-[13.6px] font-medium text-slate-600 hover:bg-slate-100'
            }
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="login-email" className="block text-[13.6px] font-medium text-slate-700">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.6px] text-slate-900 focus:border-[#4f46e5] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/20"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-[13.6px] font-medium text-slate-700">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-[13.6px] text-slate-900 focus:border-[#4f46e5] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/20"
            />
          </div>

          {error !== '' && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-[13.6px] font-medium text-red-700">
              {error}
            </p>
          )}

          {message !== '' && (
            <p className="rounded-lg bg-[#ecfdf5] px-3 py-2 text-[13.6px] font-medium text-emerald-900">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#4f46e5] px-4 py-2 text-[13.6px] font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'signin'
                ? 'Sign in as ' + (role === 'parent' ? 'Teacher / Parent' : 'Learner')
                : 'Create account'}
          </button>
        </form>

        <div className="border-t border-slate-100 pt-3 text-center">
          <Link href="/" className="text-[13.6px] font-medium text-slate-600 hover:text-[#4f46e5]">
            Back to welcome page
          </Link>
        </div>
      </div>
    </main>
  );
}