'use client';

import React, { useEffect, useState } from 'react';
import type { ExamSeriesKey } from '@/components/ExamDiagnosticPlanner';

interface ExamSessionOnboardingModalProps {
  storageKey: string;
  onConfirm: (series: ExamSeriesKey) => void;
}

interface SessionOption {
  key: ExamSeriesKey;
  title: string;
  subtitle: string;
  badgeFallback: string;
  month?: number;
  day?: number;
  accent: string;
  selectedRing: string;
  badgeClass: string;
  icon: string;
}

const SESSION_OPTIONS: SessionOption[] = [
  {
    key: 'may_june',
    title: 'May / June',
    subtitle: 'Main international summer exam series',
    badgeFallback: 'Summer Series',
    month: 4,
    day: 1,
    accent: 'border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50/50',
    selectedRing: 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/30',
    badgeClass: 'bg-emerald-100 text-emerald-800',
    icon: '☀️',
  },
  {
    key: 'feb_mar',
    title: 'February / March',
    subtitle: 'Early-year exam series (India & selected centres)',
    badgeFallback: 'Early Series',
    month: 1,
    day: 1,
    accent: 'border-sky-200 hover:border-sky-400 hover:bg-sky-50/50',
    selectedRing: 'border-sky-600 bg-sky-50 ring-2 ring-sky-500/30',
    badgeClass: 'bg-sky-100 text-sky-800',
    icon: '🌱',
  },
  {
    key: 'oct_nov',
    title: 'October / November',
    subtitle: 'Autumn international exam series',
    badgeFallback: 'Autumn Series',
    month: 9,
    day: 1,
    accent: 'border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50/50',
    selectedRing: 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/30',
    badgeClass: 'bg-indigo-100 text-indigo-800',
    icon: '🍂',
  },
  {
    key: 'just_revision',
    title: 'General Revision',
    subtitle: 'Self-paced mastery with no fixed exam date',
    badgeFallback: 'Flexible Pace',
    accent: 'border-amber-200 hover:border-amber-400 hover:bg-amber-50/50',
    selectedRing: 'border-amber-500 bg-amber-50 ring-2 ring-amber-400/35',
    badgeClass: 'bg-amber-100 text-amber-800',
    icon: '🎯',
  },
];

function isSeriesKey(val: string | null): val is ExamSeriesKey {
  return val === 'may_june' || val === 'feb_mar' || val === 'oct_nov' || val === 'just_revision';
}

export default function ExamSessionOnboardingModal({
  storageKey,
  onConfirm,
}: ExamSessionOnboardingModalProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<ExamSeriesKey>('may_june');
  const [daysMap, setDaysMap] = useState<Record<string, number>>({});

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Compute countdown days strictly client-side to stay prerender-safe
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const nextDays: Record<string, number> = {};
    for (const opt of SESSION_OPTIONS) {
      if (typeof opt.month === 'number' && typeof opt.day === 'number') {
        let target = new Date(now.getFullYear(), opt.month, opt.day);
        if (target.getTime() <= today.getTime()) {
          target = new Date(now.getFullYear() + 1, opt.month, opt.day);
        }
        nextDays[opt.key] = Math.max(1, Math.ceil((target.getTime() - today.getTime()) / 86400000));
      }
    }
    setDaysMap(nextDays);

    const params = new URLSearchParams(window.location.search);
    const forceOnboarding = params.get('onboarding') === '1';
    const saved = window.localStorage.getItem(storageKey);

    if (isSeriesKey(saved)) {
      setSelected(saved);
    }

    if (forceOnboarding || !isSeriesKey(saved)) {
      setOpen(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        handleSkip();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  function clearOnboardingParam() {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (url.searchParams.has('onboarding')) {
      url.searchParams.delete('onboarding');
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
  }

  function handleConfirm() {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(storageKey, selected);
      window.dispatchEvent(
        new CustomEvent('cambridge:exam-series-updated', {
          detail: { storageKey, series: selected },
        })
      );
    }
    clearOnboardingParam();
    setOpen(false);
    onConfirm(selected);
  }

  function handleSkip() {
    clearOnboardingParam();
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exam-session-modal-title"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 px-6 py-5 text-white">
          <p className="text-[11.5px] font-semibold uppercase tracking-wider text-emerald-100">
            Quick Setup &middot; 5 seconds
          </p>
          <h2 id="exam-session-modal-title" className="mt-1 text-xl font-extrabold tracking-tight">
            Which Cambridge exam session are you preparing for?
          </h2>
          <p className="mt-1 text-[13px] text-emerald-50">
            We will immediately open your live diagnostic report, countdown timer, and personalised study plan.
          </p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SESSION_OPTIONS.map((opt) => {
              const isSelected = selected === opt.key;
              const daysLeft = daysMap[opt.key];
              const badgeText = daysLeft ? `${daysLeft} days left` : opt.badgeFallback;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setSelected(opt.key)}
                  className={
                    'group flex cursor-pointer flex-col items-start rounded-xl border-2 p-4 text-left transition-all duration-150 ' +
                    (isSelected ? opt.selectedRing : opt.accent + ' bg-white')
                  }
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-lg leading-none" aria-hidden="true">
                      {opt.icon}
                    </span>
                    <span
                      className={
                        'rounded-full px-2.5 py-0.5 text-[11px] font-bold ' + opt.badgeClass
                      }
                    >
                      {badgeText}
                    </span>
                  </div>
                  <div className="mt-3 flex w-full items-center justify-between gap-2">
                    <span className="text-[14.5px] font-bold text-slate-900">{opt.title}</span>
                    {isSelected && (
                      <span className="text-[11.5px] font-bold text-emerald-700">Selected ✓</span>
                    )}
                  </div>
                  <p className="mt-1 text-[12.5px] leading-snug text-slate-600">{opt.subtitle}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleSkip}
              className="cursor-pointer rounded-lg px-3 py-2 text-[13px] font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            >
              Skip for now
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="cursor-pointer rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 px-5 py-2.5 text-[13.6px] font-bold text-white shadow-md transition hover:brightness-105 active:scale-[0.98]"
            >
              Open Diagnostic Report &amp; Study Plan &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}