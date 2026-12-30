'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

interface StudyQuestWidgetProps {
  syllabusCode: string;
  examSeriesLabel?: string;
  masteredCount: number;
  totalOutcomes: number;
  weakTopics?: string[];
  onOpenOutcomes?: () => void;
}

interface DayPill {
  key: string;
  label: string;
  active: boolean;
  isToday: boolean;
}

const STORAGE_KEY = 'cambridge_daily_quest_v1';
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export default function StudyQuestWidget({
  syllabusCode,
  examSeriesLabel = 'Upcoming Sitting',
  masteredCount,
  totalOutcomes,
  weakTopics = [],
  onOpenOutcomes,
}: StudyQuestWidgetProps) {
  const [days, setDays] = useState<DayPill[]>([]);
  const [baselineMastered, setBaselineMastered] = useState<number>(masteredCount);
  const [quickCheckDone, setQuickCheckDone] = useState(false);
  const [showTutorModal, setShowTutorModal] = useState(false);
  const [preferredTime, setPreferredTime] = useState('Weekday evening');
  const [learnerNote, setLearnerNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [learnerFirstName, setLearnerFirstName] = useState('Learner');

  useEffect(() => {
    try {
      const todayKey = getTodayKey();
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const saved: {
        activeDates?: string[];
        questDate?: string;
        baseline?: number;
        qcDone?: boolean;
      } = raw ? JSON.parse(raw) : {};

      const activeDates = Array.isArray(saved.activeDates) ? [...saved.activeDates] : [];
      if (!activeDates.includes(todayKey)) {
        activeDates.push(todayKey);
      }
      const trimmed = activeDates.slice(-21);

      const isSameDay = saved.questDate === todayKey;
      const nextBaseline = isSameDay && typeof saved.baseline === 'number' ? saved.baseline : masteredCount;
      const nextQc = isSameDay ? Boolean(saved.qcDone) : false;

      setBaselineMastered(nextBaseline);
      setQuickCheckDone(nextQc);
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          activeDates: trimmed,
          questDate: todayKey,
          baseline: nextBaseline,
          qcDone: nextQc,
        })
      );

      const now = new Date();
      const strip: DayPill[] = [];
      for (let offset = 6; offset >= 0; offset--) {
        const d = new Date(now);
        d.setDate(now.getDate() - offset);
        const k = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
        strip.push({
          key: k,
          label: DAY_LABELS[d.getDay()],
          active: trimmed.includes(k),
          isToday: offset === 0,
        });
      }
      setDays(strip);
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (url && anon) {
        const sb = createClient(url, anon);
        sb.auth.getSession().then(({ data }) => {
          const u = data.session?.user;
          const metaName = typeof u?.user_metadata?.full_name === 'string' ? u.user_metadata.full_name.trim() : '';
          const raw = metaName || (u?.email || '').split('@')[0].replace(/[._-]+/g, ' ');
          const word = (raw.split(/\s+/)[0] || '').replace(/[^a-zA-Z]/g, '');
          if (word) {
            setLearnerFirstName(word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
          }
        }).catch(() => null);
      }
    } catch {
      // Safe fallback when storage is unavailable
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleQuickCheckQuest() {
    const next = !quickCheckDone;
    setQuickCheckDone(next);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : {};
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...saved, questDate: getTodayKey(), qcDone: next })
      );
    } catch {}
  }

  const clearedToday = Math.max(0, masteredCount - baselineMastered);
  const weakCount = Math.max(0, totalOutcomes - masteredCount);
  const suggestedLessons = Math.max(1, Math.ceil((weakCount * 1.2) / 4));

  const missions = [
    {
      id: 'checkin',
      label: 'Check in & review your heatmap',
      xp: '+10 XP',
      done: true,
    },
    {
      id: 'outcome',
      label: 'Master 1 weak outcome today',
      xp: '+25 XP',
      done: clearedToday >= 1,
    },
    {
      id: 'quickcheck',
      label: 'Complete 1 Quick Check or timed question',
      xp: '+20 XP',
      done: quickCheckDone,
    },
  ];
  const doneCount = missions.filter((m) => m.done).length;
  const questPct = Math.round((doneCount / missions.length) * 100);

  const tutorBrief = [
    `Cambridge 1-on-1 Tutor Request (${syllabusCode})`,
    `Target Sitting: ${examSeriesLabel}`,
    `Current Progress: ${masteredCount}/${totalOutcomes} outcomes mastered (${weakCount} weak/remaining)`,
    `Estimated Focused Lessons Needed: ~${suggestedLessons}`,
    weakTopics.length > 0 ? `Priority Weak Topics: ${weakTopics.slice(0, 4).join(', ')}` : '',
    `Preferred Time: ${preferredTime}`,
    learnerNote.trim() ? `Notes: ${learnerNote.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  async function copyTutorBrief() {
    try {
      await navigator.clipboard.writeText(tutorBrief);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mb-4 grid grid-cols-1 gap-3 text-[13.6px] lg:grid-cols-3">
      {/* Personalized Reminder Nudge */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 px-4 py-3 text-white shadow-sm lg:col-span-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-100">
            Daily Reminder
          </p>
          <p className="text-[15.5px] font-bold">
            {clearedToday >= 1
              ? `${learnerFirstName}, awesome work today — keep the streak going!`
              : `${learnerFirstName}, do a quick lesson today!`}
          </p>
        </div>
        {onOpenOutcomes && (
          <button
            type="button"
            onClick={onOpenOutcomes}
            className="cursor-pointer rounded-lg bg-white px-3.5 py-1.5 text-[12.8px] font-bold text-indigo-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-50 active:scale-[0.98]"
          >
            {clearedToday >= 1 ? 'Do Another Quick Lesson →' : 'Start Quick Lesson →'}
          </button>
        )}
      </div>

      {/* Daily Quest Card */}
      <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md lg:col-span-2">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11.5px] font-bold uppercase tracking-wide text-indigo-700">
              Daily Study Quest · {doneCount}/3 Done
            </p>
            <h3 className="text-[15.5px] font-bold text-slate-900">
              {doneCount === 3
                ? 'All quests complete today — +55 XP bonus earned!'
                : 'Build momentum with 3 quick wins'}
            </h3>
          </div>
          {onOpenOutcomes && (
            <button
              type="button"
              onClick={onOpenOutcomes}
              className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-indigo-700 active:scale-[0.98]"
            >
              Open 01 · Outcomes →
            </button>
          )}
        </div>

        <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 transition-all duration-500"
            style={{ width: questPct + '%' }}
          />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {missions.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                if (m.id === 'quickcheck') toggleQuickCheckQuest();
                else if (m.id === 'outcome' && onOpenOutcomes) onOpenOutcomes();
              }}
              className={
                'flex cursor-pointer flex-col items-start rounded-xl border p-3 text-left transition-all duration-200 active:scale-[0.98] ' +
                (m.done
                  ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900'
                  : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-indigo-300 hover:bg-white')
              }
            >
              <span className="text-[11px] font-bold uppercase tracking-wide">
                {m.done ? '✓ Completed' : m.xp}
              </span>
              <span className="mt-1 text-[12.8px] leading-snug font-semibold">
                {m.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 7-Day Habit Strip + Weak-Topic Tutor Booking */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/60 via-white to-orange-50/40 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
        <div>
          <p className="text-[11.5px] font-bold uppercase tracking-wide text-amber-800">
            7-Day Study Habit
          </p>
          <div className="mt-2 grid grid-cols-7 gap-1 text-center">
            {(days.length > 0
              ? days
              : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, i) => ({
                  key: 'sk-' + i,
                  label,
                  active: false,
                  isToday: i === 6,
                }))
            ).map((day) => (
              <div
                key={day.key}
                className={
                  'rounded-lg border py-1.5 text-[10.5px] font-bold transition ' +
                  (day.active
                    ? 'border-emerald-400 bg-emerald-500 text-white'
                    : day.isToday
                      ? 'border-amber-400 bg-amber-100 text-amber-900'
                      : 'border-slate-200 bg-white text-slate-400')
                }
              >
                {day.label}
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowTutorModal(true)}
          className="w-full cursor-pointer rounded-xl bg-slate-900 px-3 py-2 text-[12.8px] font-semibold text-white transition hover:bg-indigo-700 active:scale-[0.98]"
        >
          Book Tutor for Weak Topics ({weakCount})
        </button>
      </div>

      {/* Weak-Topic Tutor Request Modal */}
      {showTutorModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          onClick={() => setShowTutorModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11.5px] font-bold uppercase tracking-wide text-indigo-700">
                  1-on-1 Tutor Request · {syllabusCode}
                </p>
                <h3 className="text-[17px] font-bold text-slate-900">
                  Pre-filled from your weak topics
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowTutorModal(false)}
                className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-[12px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>

            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[12.5px] whitespace-pre-line text-slate-700">
              {tutorBrief}
            </div>

            <div className="mt-3 space-y-2.5">
              <div>
                <label className="text-[12px] font-semibold text-slate-700">Preferred lesson time</label>
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.6px] text-slate-900"
                >
                  <option>Weekday evening</option>
                  <option>Saturday morning</option>
                  <option>Saturday afternoon</option>
                  <option>Sunday afternoon</option>
                </select>
              </div>
              <div>
                <label className="text-[12px] font-semibold text-slate-700">Specific question or paper (optional)</label>
                <input
                  type="text"
                  value={learnerNote}
                  onChange={(e) => setLearnerNote(e.target.value)}
                  placeholder="e.g. Born-Haber cycle signs in Paper 4"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-[13.6px] text-slate-900"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyTutorBrief}
                className="flex-1 cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? 'Copied! Send via WhatsApp/Email' : 'Copy Weak-Topic Brief'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}