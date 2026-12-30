'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { BILLING_PLANS } from '@/lib/billing-plans';

export type ExamSeriesKey = 'may_june' | 'feb_mar' | 'oct_nov' | 'just_revision';

interface SeriesMeta {
  key: ExamSeriesKey;
  label: string;
  shortLabel: string;
  month: number | null;
  day: number | null;
  tagline: string;
  accent: string;
  activeCls: string;
  badgeCls: string;
  expertAdvice: string[];
}

const EXAM_SERIES: SeriesMeta[] = [
  {
    key: 'may_june',
    label: 'May / June',
    shortLabel: 'May/June',
    month: 4,
    day: 1,
    tagline: 'Main international sitting · structured weekly pacing',
    accent: 'text-indigo-700',
    activeCls: 'border-indigo-500 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-200',
    badgeCls: 'bg-indigo-100 text-indigo-800',
    expertAdvice: [
      'Front-load weak high-mark topics first using Quick Checks before switching to full timed Paper 2/4/6 runs.',
      'Lock in mark-scheme keywords on every partially mastered outcome so you stop dropping easy 1–2 mark method marks.',
      'Reserve the final 3 weeks purely for full timed past papers under exam conditions plus error-log review.',
    ],
  },
  {
    key: 'feb_mar',
    label: 'February / March',
    shortLabel: 'Feb/Mar',
    month: 1,
    day: 15,
    tagline: 'Early sitting · rapid high-yield exam sprint',
    accent: 'text-amber-700',
    activeCls: 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-200',
    badgeCls: 'bg-amber-100 text-amber-800',
    expertAdvice: [
      'Prioritise high-frequency exam topics and partially mastered outcomes first — they convert into marks fastest.',
      'Do short daily timed Paper Bank blocks (30–45 mins) and immediately mark against the official Mark Scheme.',
      'Use targeted 1-on-1 tutor check-ins only on stuck topics instead of re-reading chapters you already know.',
    ],
  },
  {
    key: 'oct_nov',
    label: 'October / November',
    shortLabel: 'Oct/Nov',
    month: 9,
    day: 1,
    tagline: 'Second major sitting · build deep mastery steadily',
    accent: 'text-emerald-700',
    activeCls: 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-200',
    badgeCls: 'bg-emerald-100 text-emerald-800',
    expertAdvice: [
      'Build concept mastery systematically with Interactive Notes & Mindmaps before touching full past papers.',
      'Track one topic per week on the Confidence Heatmap so no chapter is left unstarted before mock exams.',
      'Re-test every mastered topic 2–3 weeks later with topical worksheets to lock in long-term exam recall.',
    ],
  },
  {
    key: 'just_revision',
    label: 'Just revision',
    shortLabel: 'Just revision',
    month: null,
    day: null,
    tagline: 'Flexible self-paced mastery · zero exam pressure',
    accent: 'text-sky-700',
    activeCls: 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-200',
    badgeCls: 'bg-sky-100 text-sky-800',
    expertAdvice: [
      'Pick 2–3 weak tiles from the Heatmap each week and clear them using Interactive Notes + Concept Comics.',
      'Keep sessions short (25–40 mins) to stay consistent across school terms without burning out.',
      'Turn on Parent CC reports to celebrate milestones as you move topics from unstarted to mastered.',
    ],
  },
];

function getDaysUntil(
  month: number | null,
  day: number | null,
  nowMs: number | null
): { days: number | null; hours: number | null; minutes: number | null; yearLabel: string } {
  if (month === null || day === null) {
    return { days: null, hours: null, minutes: null, yearLabel: 'Self-paced' };
  }
  if (nowMs === null) {
    return { days: null, hours: null, minutes: null, yearLabel: '' };
  }
  const now = new Date(nowMs);
  let target = new Date(now.getFullYear(), month, day, 9, 0, 0);
  if (target.getTime() <= nowMs) {
    target = new Date(now.getFullYear() + 1, month, day, 9, 0, 0);
  }
  const diff = Math.max(0, target.getTime() - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  return { days, hours, minutes, yearLabel: String(target.getFullYear()) };
}

function pickRecommendedPlan(estimatedHours: number) {
  const sorted = [...BILLING_PLANS].sort((a, b) => a.durationSeconds - b.durationSeconds);
  if (sorted.length === 0) return null;
  if (estimatedHours <= 12) return sorted[0];
  if (estimatedHours <= 35) return sorted.find((p) => p.code === 'pass_7d') ?? sorted[1] ?? sorted[0];
  return sorted.find((p) => p.code === 'pass_30d') ?? sorted[sorted.length - 1];
}

function readAndUpdateStreak(): number {
  if (typeof window === 'undefined') return 1;
  try {
    const key = 'cambridge_study_streak_v1';
    const today = new Date();
    const todayKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify({ lastDate: todayKey, count: 1 }));
      return 1;
    }
    const parsed = JSON.parse(raw) as { lastDate?: string; count?: number };
    if (parsed.lastDate === todayKey) {
      return Math.max(1, Number(parsed.count) || 1);
    }
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yKey = `${yesterday.getFullYear()}-${yesterday.getMonth() + 1}-${yesterday.getDate()}`;
    const nextCount = parsed.lastDate === yKey ? (Number(parsed.count) || 0) + 1 : 1;
    window.localStorage.setItem(key, JSON.stringify({ lastDate: todayKey, count: nextCount }));
    return nextCount;
  } catch {
    return 1;
  }
}

function getLevelInfo(xp: number): { level: number; title: string; nextXp: number; intoPct: number } {
  const level = Math.floor(xp / 100) + 1;
  const intoLevel = xp % 100;
  const title =
    level >= 6 ? 'A* Ready' : level >= 4 ? 'Exam Ace' : level >= 3 ? 'Scholar' : level >= 2 ? 'Explorer' : 'Starter';
  return { level, title, nextXp: level * 100, intoPct: intoLevel };
}

interface DemoTile {
  id: string;
  label: string;
  state: 'mastered' | 'partial' | 'unstarted';
}

interface ToastState {
  id: number;
  title: string;
  detail: string;
  tone: 'emerald' | 'indigo' | 'amber';
}

export interface ExamDiagnosticPlannerProps {
  mode: 'portal' | 'preview';
  syllabusLabel?: string;
  totalOutcomes?: number;
  masteredCount?: number;
  partialCount?: number;
  storageKey?: string;
  onSeriesChosen?: (series: ExamSeriesKey) => void;
  onStartTrial?: () => void;
  onJumpToOutcomes?: () => void;
}

const INITIAL_DEMO_TILES: DemoTile[] = [
  { id: 't1', label: 'Core Definitions & Equations', state: 'mastered' },
  { id: 't2', label: 'Multi-Step Calculations', state: 'partial' },
  { id: 't3', label: 'Structured Theory (4–6 marks)', state: 'unstarted' },
  { id: 't4', label: 'Data & Graph Analysis', state: 'partial' },
  { id: 't5', label: 'Practical / Alternative to Practical', state: 'unstarted' },
  { id: 't6', label: 'Timed Past-Paper Technique', state: 'unstarted' },
];

export default function ExamDiagnosticPlanner({
  mode,
  syllabusLabel = 'your Cambridge syllabus',
  totalOutcomes = 24,
  masteredCount = 0,
  partialCount = 0,
  storageKey = 'cambridge_exam_series_default',
  onSeriesChosen,
  onStartTrial,
  onJumpToOutcomes,
}: ExamDiagnosticPlannerProps) {
  const [selected, setSelected] = useState<ExamSeriesKey | null>(
    mode === 'preview' ? 'may_june' : null
  );
  const [editing, setEditing] = useState(false);
  const [demoTiles, setDemoTiles] = useState<DemoTile[]>(INITIAL_DEMO_TILES);
  const [streak, setStreak] = useState<number>(1);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const prevMasteredRef = useRef<number | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function pushToast(title: string, detail: string, tone: ToastState['tone'] = 'indigo') {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), title, detail, tone });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  useEffect(() => {
    setStreak(readAndUpdateStreak());
    setNowMs(Date.now());
    const clockId = setInterval(() => setNowMs(Date.now()), 30000);
    return () => {
      clearInterval(clockId);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (mode !== 'portal' || typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(storageKey) as ExamSeriesKey | null;
      if (saved && EXAM_SERIES.some((s) => s.key === saved)) {
        setSelected(saved);
      } else {
        setSelected(null);
        setEditing(true);
      }
    } catch {
      setEditing(true);
    }
  }, [mode, storageKey]);

  // Celebrate newly mastered outcomes automatically inside /portal
  useEffect(() => {
    if (mode !== 'portal') return;
    if (prevMasteredRef.current === null) {
      prevMasteredRef.current = masteredCount;
      return;
    }
    if (masteredCount > prevMasteredRef.current) {
      const gained = masteredCount - prevMasteredRef.current;
      pushToast(
        `+${gained * 25} XP · Outcome mastered!`,
        `Great momentum on ${syllabusLabel} — keep clearing weak topics.`,
        'emerald'
      );
    }
    prevMasteredRef.current = masteredCount;
  }, [mode, masteredCount, syllabusLabel]);

  function handleSelectSeries(key: ExamSeriesKey) {
    const meta = EXAM_SERIES.find((s) => s.key === key);
    setSelected(key);
    setEditing(false);
    if (mode === 'portal' && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(storageKey, key);
      } catch {}
    }
    if (meta) {
      pushToast(`Target set: ${meta.label}`, 'Your diagnostic roadmap just updated.', 'indigo');
    }
    if (onSeriesChosen) onSeriesChosen(key);
  }

  function cycleDemoTile(id: string) {
    let nextLabel = '';
    let nextStateLabel = '';
    let tone: ToastState['tone'] = 'indigo';
    setDemoTiles((prev) =>
      prev.map((tile) => {
        if (tile.id !== id) return tile;
        const nextState: DemoTile['state'] =
          tile.state === 'unstarted'
            ? 'partial'
            : tile.state === 'partial'
              ? 'mastered'
              : 'unstarted';
        nextLabel = tile.label;
        nextStateLabel =
          nextState === 'mastered'
            ? 'Strong (+25 XP)'
            : nextState === 'partial'
              ? 'Shaky (+10 XP)'
              : 'Weak / Unstarted';
        tone = nextState === 'mastered' ? 'emerald' : nextState === 'partial' ? 'amber' : 'indigo';
        return { ...tile, state: nextState };
      })
    );
    if (nextLabel) {
      pushToast(nextStateLabel, nextLabel, tone);
    }
  }

  const effectiveTotal = mode === 'preview' ? demoTiles.length * 4 : Math.max(1, totalOutcomes);
  const effectiveMastered =
    mode === 'preview'
      ? demoTiles.filter((t) => t.state === 'mastered').length * 4
      : masteredCount;
  const effectivePartial =
    mode === 'preview'
      ? demoTiles.filter((t) => t.state === 'partial').length * 4
      : partialCount;
  const effectiveUnstarted = Math.max(0, effectiveTotal - effectiveMastered - effectivePartial);

  const masteryPct = Math.round(
    ((effectiveMastered + effectivePartial * 0.5) / effectiveTotal) * 100
  );
  const xp = effectiveMastered * 25 + effectivePartial * 10;
  const levelInfo = getLevelInfo(xp);

  const estimatedHours = Math.max(
    2,
    Math.round(effectiveUnstarted * 1.2 + effectivePartial * 0.6)
  );
  const tutorLessons = Math.max(1, Math.ceil(estimatedHours / 4));
  const recommendedPlan = useMemo(
    () => pickRecommendedPlan(estimatedHours),
    [estimatedHours]
  );

  const activeMeta = EXAM_SERIES.find((s) => s.key === selected) ?? EXAM_SERIES[0];
  const countdown = getDaysUntil(activeMeta.month, activeMeta.day, nowMs);
  const dailyMinutes =
    countdown.days && countdown.days > 0
      ? Math.max(20, Math.min(180, Math.ceil((estimatedHours * 60) / Math.max(7, countdown.days - 7))))
      : 40;

  // Progress ring math
  const ringSize = 96;
  const stroke = 9;
  const radius = (ringSize - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (masteryPct / 100) * circumference;

  const toastCls =
    toast?.tone === 'emerald'
      ? 'border-emerald-300 bg-emerald-600 text-white'
      : toast?.tone === 'amber'
        ? 'border-amber-300 bg-amber-500 text-white'
        : 'border-indigo-300 bg-indigo-600 text-white';

  const toastNode = toast && (
    <div
      role="status"
      aria-live="polite"
      className={
        'fixed right-4 bottom-4 z-50 max-w-xs rounded-xl border px-4 py-3 shadow-lg transition-all duration-300 ' +
        toastCls
      }
    >
      <p className="text-[13.6px] font-bold">{toast.title}</p>
      <p className="mt-0.5 text-[12px] opacity-95">{toast.detail}</p>
    </div>
  );

  const badges = [
    { label: 'First Win', unlocked: effectiveMastered >= 1, cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    { label: 'Halfway', unlocked: masteryPct >= 50, cls: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
    { label: 'Exam Ready', unlocked: masteryPct >= 80, cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  ];

  // Portal first-login onboarding prompt
  if (mode === 'portal' && (!selected || editing)) {
    return (
      <>
        <div className="mb-4 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 via-white to-emerald-50/70 p-5 text-[13.6px] shadow-sm">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-indigo-700">
                Quick Setup · Personalised Diagnostic
              </p>
              <h2 className="mt-0.5 text-[18px] font-bold text-slate-900">
                Which Cambridge exam sitting are you preparing for?
              </h2>
              <p className="mt-1 text-[13.6px] text-slate-600">
                Pick one option to jump straight into your Diagnostic Heatmap with tailored study advice, estimated revision hours, and tutor lesson recommendations.
              </p>
            </div>
            {selected && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-medium text-slate-600 transition hover:bg-slate-50 active:scale-[0.98]"
              >
                Cancel
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {EXAM_SERIES.map((series) => (
              <button
                key={series.key}
                type="button"
                onClick={() => handleSelectSeries(series.key)}
                className={
                  'flex cursor-pointer flex-col rounded-xl border p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ' +
                  (selected === series.key
                    ? series.activeCls
                    : 'border-slate-200 bg-white text-slate-900 hover:border-indigo-300')
                }
              >
                <span className={'text-[15px] font-bold ' + series.accent}>
                  {series.label}
                </span>
                <span className="mt-1 text-[12.5px] text-slate-600">
                  {series.tagline}
                </span>
                <span className="mt-2 text-[12px] font-semibold text-indigo-700">
                  Open Diagnostic →
                </span>
              </button>
            ))}
          </div>
        </div>
        {toastNode}
      </>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-[13.6px] shadow-sm transition-shadow hover:shadow-md">
        {/* Top Row: Ring + Heading + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Animated Level Progress Ring */}
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg
                width={ringSize}
                height={ringSize}
                className="-rotate-90"
                aria-label={`Mastery progress ${masteryPct}%`}
              >
                <defs>
                  <linearGradient id="cmeRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="50%" stopColor="#0ea5e9" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth={stroke}
                />
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke="url(#cmeRingGrad)"
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[18px] leading-none font-extrabold text-slate-900">
                  {masteryPct}%
                </span>
                <span className="mt-0.5 text-[10.5px] font-semibold text-indigo-700">
                  LVL {levelInfo.level}
                </span>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={'rounded-full px-2.5 py-0.5 text-[12px] font-semibold ' + activeMeta.badgeCls}>
                  {activeMeta.label} {countdown.days !== null ? `· ${countdown.yearLabel}` : ''}
                </span>
                {countdown.days !== null && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[12px] font-semibold text-slate-700">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                    {countdown.days}d {countdown.hours ?? 0}h {countdown.minutes ?? 0}m left
                  </span>
                )}
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[12px] font-bold text-amber-800 border border-amber-200">
                  {streak}-Day Streak
                </span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[12px] font-bold text-indigo-800 border border-indigo-200">
                  {xp} XP · {levelInfo.title}
                </span>
              </div>

              <h3 className="mt-2 text-[17px] font-bold text-slate-900">
                {mode === 'preview'
                  ? 'Try the Interactive Exam Diagnostic'
                  : `Personalised Diagnostic Plan · ${syllabusLabel}`}
              </h3>
              <p className="mt-0.5 text-[13.6px] text-slate-600">
                {mode === 'preview'
                  ? 'Choose your sitting and tap any topic chip below to earn XP and watch your revision plan update live.'
                  : 'Calculated live from your Confidence Heatmap progress.'}
              </p>
            </div>
          </div>

          {mode === 'portal' && (
            <div className="flex flex-wrap gap-2">
              {onJumpToOutcomes && (
                <button
                  type="button"
                  onClick={onJumpToOutcomes}
                  className="cursor-pointer rounded-lg bg-indigo-600 px-3.5 py-1.5 text-[12.5px] font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 active:scale-[0.98]"
                >
                  Start Next Weak Topic →
                </button>
              )}
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
              >
                Change exam sitting
              </button>
            </div>
          )}
        </div>

        {/* Achievement Badges + Animated Momentum Bar */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12.5px] font-semibold text-slate-700">
              {masteryPct >= 80
                ? 'Exam ready momentum — keep polishing past papers'
                : masteryPct >= 50
                  ? 'Halfway there — focus on shaky topics next'
                  : masteryPct >= 20
                    ? 'Building momentum — clear 2–3 outcomes today'
                    : 'Getting started — pick your first weak topic'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {badges.map((b) => (
                <span
                  key={b.label}
                  className={
                    'rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-all duration-300 ' +
                    (b.unlocked
                      ? b.cls
                      : 'border-slate-200 bg-white text-slate-400')
                  }
                >
                  {b.unlocked ? '✓ ' : ''}{b.label}
                </span>
              ))}
            </div>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 transition-all duration-700 ease-out"
              style={{ width: masteryPct + '%' }}
            />
          </div>
        </div>

        {/* Preview mode: series switcher + clickable mini heatmap */}
        {mode === 'preview' && (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {EXAM_SERIES.map((series) => (
                <button
                  key={series.key}
                  type="button"
                  onClick={() => handleSelectSeries(series.key)}
                  className={
                    'cursor-pointer rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] ' +
                    (selected === series.key
                      ? series.activeCls
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white')
                  }
                >
                  {series.shortLabel}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {demoTiles.map((tile) => {
                const cls =
                  tile.state === 'mastered'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : tile.state === 'partial'
                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700';
                const tag =
                  tile.state === 'mastered'
                    ? 'Strong'
                    : tile.state === 'partial'
                      ? 'Shaky'
                      : 'Weak';
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => cycleDemoTile(tile.id)}
                    className={
                      'flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm active:scale-[0.98] ' +
                      cls
                    }
                  >
                    <span className="font-medium">{tile.label}</span>
                    <span className="shrink-0 text-[11.5px] font-bold uppercase">
                      {tag}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-[12px] text-slate-500">
              Tap any tile above to cycle Weak → Shaky → Strong and watch your XP ring &amp; hours update.
            </p>
          </div>
        )}

        {/* KPI Strip */}
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
            <p className="text-[12px] font-medium text-emerald-800">Current mastery</p>
            <p className="mt-1 text-[22px] font-bold text-emerald-700">{masteryPct}%</p>
            <p className="text-[12px] text-slate-600">
              {effectiveMastered} strong · {effectivePartial} shaky
            </p>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
            <p className="text-[12px] font-medium text-indigo-800">Revision hours needed</p>
            <p className="mt-1 text-[22px] font-bold text-indigo-700">~{estimatedHours} hrs</p>
            <p className="text-[12px] text-slate-600">
              {countdown.days ? `~${dailyMinutes} mins/day` : 'At your own pace'}
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
            <p className="text-[12px] font-medium text-amber-800">Suggested tutor lessons</p>
            <p className="mt-1 text-[22px] font-bold text-amber-700">{tutorLessons} lessons</p>
            <p className="text-[12px] text-slate-600">1-on-1 focus (~1 hr each)</p>
          </div>
          <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
            <p className="text-[12px] font-medium text-sky-800">Recommended pass</p>
            <p className="mt-1 text-[18px] font-bold text-sky-800">
              {recommendedPlan ? recommendedPlan.label : '60-Min Trial'}
            </p>
            <p className="text-[12px] text-slate-600">
              {recommendedPlan ? `${recommendedPlan.amountLabel} · ${recommendedPlan.durationLabel}` : 'Start free'}
            </p>
          </div>
        </div>

        {/* Cambridge Expert Advice */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-[12.5px] font-semibold uppercase tracking-wide text-slate-700">
            Cambridge Expert Action Plan ({activeMeta.label})
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13.6px] text-slate-700">
            {activeMeta.expertAdvice.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>

        {mode === 'preview' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-[12.5px] text-slate-500">
              Estimate: ~1.2 hrs per unstarted outcome, ~0.6 hrs per shaky outcome, 1 tutor session per ~4 hrs of solo revision.
            </p>
            <a
              href="/login?role=learner"
              onClick={(e) => {
                if (onStartTrial) {
                  e.preventDefault();
                  onStartTrial();
                }
              }}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-[13.6px] font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 active:scale-[0.98]"
            >
              Start Free 60-Min Diagnostic Trial →
            </a>
          </div>
        )}
      </div>
      {toastNode}
    </>
  );
}