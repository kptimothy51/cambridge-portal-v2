'use client';

import { useEffect, useState } from 'react';

interface CountdownParts {
  year: string;
  days: number;
  hours: number;
  minutes: number;
}

function computeNext(nowMs: number, month: number, day: number): CountdownParts {
  const now = new Date(nowMs);
  let target = new Date(now.getFullYear(), month, day, 9, 0, 0);
  if (target.getTime() <= nowMs) {
    target = new Date(now.getFullYear() + 1, month, day, 9, 0, 0);
  }
  const diff = Math.max(0, target.getTime() - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  return { year: String(target.getFullYear()), days, hours, minutes };
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export default function ExamSessionCountdown() {
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(id);
  }, []);

  const sessions = [
    {
      key: 'may_june',
      label: 'May / June Sitting',
      parts: nowMs !== null ? computeNext(nowMs, 4, 1) : null,
      wrapCls: 'border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-indigo-50/40',
      labelCls: 'text-indigo-700',
      dotCls: 'bg-indigo-500',
      numCls: 'text-indigo-900',
    },
    {
      key: 'oct_nov',
      label: 'Oct / Nov Sitting',
      parts: nowMs !== null ? computeNext(nowMs, 9, 1) : null,
      wrapCls: 'border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-emerald-50/40',
      labelCls: 'text-emerald-700',
      dotCls: 'bg-emerald-500',
      numCls: 'text-emerald-900',
    },
  ];

  return (
    <div className="mb-4 grid grid-cols-1 gap-3 text-[13.6px] sm:grid-cols-2">
      {sessions.map((s) => (
        <div
          key={s.key}
          className={
            'rounded-2xl border p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ' +
            s.wrapCls
          }
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className={'inline-flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-wide ' + s.labelCls}>
              <span className={'h-2 w-2 animate-pulse rounded-full ' + s.dotCls} />
              {s.label} {s.parts ? s.parts.year : ''}
            </span>
            <span className="text-[11.5px] font-medium text-slate-500">Live timer</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-white/80 bg-white/90 py-2 shadow-2xs">
              <p className={'text-[22px] leading-tight font-extrabold tabular-nums ' + s.numCls}>
                {s.parts ? s.parts.days : '--'}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Days</p>
            </div>
            <div className="rounded-xl border border-white/80 bg-white/90 py-2 shadow-2xs">
              <p className={'text-[22px] leading-tight font-extrabold tabular-nums ' + s.numCls}>
                {s.parts ? pad(s.parts.hours) : '--'}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Hours</p>
            </div>
            <div className="rounded-xl border border-white/80 bg-white/90 py-2 shadow-2xs">
              <p className={'text-[22px] leading-tight font-extrabold tabular-nums ' + s.numCls}>
                {s.parts ? pad(s.parts.minutes) : '--'}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Mins</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}