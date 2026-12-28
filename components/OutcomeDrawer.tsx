'use client';

import { useEffect, useState } from 'react';
import ConceptVisuals from '@/components/ConceptVisuals';

type DrawerTab = 'explore' | 'check' | 'notes';

interface GeneratedLesson {
  steps: Array<{ label: string; body: string }>;
  quickCheck: Array<{
    prompt: string;
    options: string[];
    answer: string;
    explanation: string;
  }>;
  sorter: {
    title: string;
    leftBucket: string;
    rightBucket: string;
    items: Array<{ label: string; bucket: 'left' | 'right' }>;
  } | null;
}

interface OutcomeDrawerProps {
  isAdmin?: boolean;
  scopeKey: string;
  outcomeId: string;
  subtopic: string;
  tier: string;
  outcomeText: string;
  isMastered: boolean;
  onMarkMastered: (checked: boolean) => void;
}

export default function OutcomeDrawer({
  isAdmin = false,
  scopeKey,
  outcomeId,
  subtopic,
  tier,
  outcomeText,
  isMastered,
  onMarkMastered,
}: OutcomeDrawerProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<DrawerTab>('explore');
  const [step, setStep] = useState<number>(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [noteStatus, setNoteStatus] = useState<'Idle' | 'Saving...' | 'Saved'>('Idle');

  const [lesson, setLesson] = useState<GeneratedLesson | null>(null);
  const [genStatus, setGenStatus] = useState<string>('');
  const [quizPicked, setQuizPicked] = useState<Record<number, string>>({});
  const [pickedSorterItem, setPickedSorterItem] = useState<string | null>(null);
  const [placedSorter, setPlacedSorter] = useState<Record<string, 'left' | 'right'>>({});

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    fetch(
      '/api/portal/state?scope_key=' +
        encodeURIComponent(scopeKey) +
        '&paper_tab=notes'
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { payload?: Record<string, string> | null } | null) => {
        if (cancelled) return;
        const savedNotes = data?.payload;
        if (savedNotes && typeof savedNotes[outcomeId] === 'string') {
          setNote(savedNotes[outcomeId]);
        }
      })
      .catch(() => {});

    fetch(
      '/api/portal/state?scope_key=' +
        encodeURIComponent(scopeKey) +
        '&paper_tab=generated_lessons'
    )
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (data: { payload?: Record<string, GeneratedLesson> | null } | null) => {
          if (cancelled) return;
          const savedLesson = data?.payload?.[outcomeId];
          if (savedLesson && Array.isArray(savedLesson.steps)) {
            setLesson(savedLesson);
          }
        }
      )
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [open, scopeKey, outcomeId]);

  function handleSaveNote() {
    setNoteStatus('Saving...');
    fetch(
      '/api/portal/state?scope_key=' +
        encodeURIComponent(scopeKey) +
        '&paper_tab=notes'
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { payload?: Record<string, string> | null } | null) => {
        const existing =
          data?.payload && typeof data.payload === 'object' ? data.payload : {};
        return fetch('/api/portal/state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scope_key: scopeKey,
            paper_tab: 'notes',
            payload: { ...existing, [outcomeId]: note },
          }),
        });
      })
      .then((res) => setNoteStatus(res.ok ? 'Saved' : 'Idle'))
      .catch(() => setNoteStatus('Idle'));
  }

  function handlePdfUpload(file: File | undefined) {
    if (!file) return;
    setGenStatus('Generating from PDF...');
    const form = new FormData();
    form.append('file', file);
    form.append('scopeKey', scopeKey);
    form.append('outcomeId', outcomeId);
    form.append('outcomeText', outcomeText);
    form.append('save', 'true');

    fetch('/api/notes/generate', {
      method: 'POST',
      body: form,
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Failed to generate lesson');
        }
        return data as { lesson?: GeneratedLesson };
      })
      .then((data) => {
        if (data.lesson) {
          setLesson(data.lesson);
          setStep(0);
          setPlacedSorter({});
          setPickedSorterItem(null);
          setQuizPicked({});
          setGenStatus('Saved lesson');
        } else {
          setGenStatus('Empty response');
        }
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Upload failed';
        setGenStatus(msg);
      });
  }

  const defaultSteps = [
    {
      label: '1 - Spot the command word',
      body:
        'Read the opening verb in "' +
        outcomeText +
        '" to see whether the examiner expects recall, a calculation, or a step-by-step explanation.',
    },
    {
      label: '2 - Anchor to ' + subtopic,
      body:
        'Write down the core formula, diagram label, or definition for ' +
        subtopic +
        ' (' +
        tier +
        ' tier) before tackling past-paper questions.',
    },
    {
      label: '3 - Test yourself without notes',
      body: 'Switch to Quick Check below to verify recall, then mark this outcome mastered once you can explain it in one clean sentence.',
    },
  ];

  const conceptSteps =
    lesson && lesson.steps.length > 0 ? lesson.steps : defaultSteps;
  const safeStep = Math.min(step, conceptSteps.length - 1);

  const checkChoices = [
    'I can state the key rule and solve a standard question from memory',
    'I recognize the idea but still need to check my notes mid-step',
    'I need to review this concept from scratch first',
  ];

  function handlePickChoice(idx: number) {
    setSelectedChoice(idx);
    if (idx === 0) {
      onMarkMastered(true);
    } else if (isMastered) {
      onMarkMastered(false);
    }
  }

  function placeGeneratedSorter(bucket: 'left' | 'right') {
    if (!pickedSorterItem || !lesson?.sorter) return;
    const next = { ...placedSorter, [pickedSorterItem]: bucket };
    setPlacedSorter(next);
    setPickedSorterItem(null);
    const allRight = lesson.sorter.items.every(
      (it) => next[it.label] === it.bucket
    );
    if (allRight && lesson.sorter.items.length > 0) {
      onMarkMastered(true);
    }
  }

  const toggleClass = open
    ? 'mt-2 inline-flex items-center rounded-full border border-indigo-600 bg-indigo-600 px-3 py-1 text-[13.6px] font-semibold text-white transition'
    : 'mt-2 inline-flex items-center rounded-full border border-blue-200 bg-sky-50 px-3 py-1 text-[13.6px] font-semibold text-indigo-700 hover:bg-blue-50 transition';

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={toggleClass}
      >
        {open ? 'Close Drawer' : 'Open Interactive Drawer'}
      </button>

      {open && (
        <div className="mt-3 space-y-4 rounded-2xl border border-blue-200 border-b-4 bg-white p-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['explore', 'Explore Concept'],
                ['check', 'Quick Check'],
                ['notes', 'My Notes'],
              ] as const
            ).map(([id, label]) => {
              const active = tab === id;
              const pillClass = active
                ? 'rounded-full bg-indigo-600 px-3.5 py-1.5 text-[13.6px] font-semibold text-white transition'
                : 'rounded-full border border-blue-200 bg-sky-50/70 px-3.5 py-1.5 text-[13.6px] font-semibold text-slate-700 hover:bg-blue-50 transition';
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={pillClass}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {tab === 'explore' && (
            <div className="space-y-3">
              {isAdmin && (<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-sky-50/60 p-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-indigo-600 px-3.5 py-1.5 text-[13.6px] font-semibold text-white hover:bg-indigo-700">
                  <span>Upload PDF Notes</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      const picked = e.target.files?.[0];
                      e.target.value = '';
                      handlePdfUpload(picked);
                    }}
                  />
                </label>
                <span className="text-[13.6px] font-medium text-slate-600">
                  {genStatus ||
                    (lesson
                      ? 'Loaded saved PDF lesson'
                      : 'Max 12 MB PDF - auto-saves to Supabase')}
                </span>
              </div>)}

              <ConceptVisuals
                outcomeText={outcomeText}
                onAllCorrect={() => onMarkMastered(true)}
              />

              {lesson?.sorter && (
                <div className="space-y-2.5 rounded-xl border border-blue-200 border-b-4 bg-white p-4">
                  <p className="text-[13.6px] font-semibold uppercase tracking-wider text-indigo-700">
                    {lesson.sorter.title}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {lesson.sorter.items
                      .filter((it) => !placedSorter[it.label])
                      .map((it) => {
                        const active = pickedSorterItem === it.label;
                        const chipClass = active
                          ? 'rounded-full border border-indigo-600 bg-indigo-600 px-3 py-1 text-[13.6px] font-semibold text-white'
                          : 'rounded-full border border-blue-200 bg-sky-50 px-3 py-1 text-[13.6px] font-semibold text-slate-800';
                        return (
                          <button
                            key={it.label}
                            type="button"
                            onClick={() => setPickedSorterItem(it.label)}
                            className={chipClass}
                          >
                            {it.label}
                          </button>
                        );
                      })}
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(
                      [
                        ['left', lesson.sorter.leftBucket],
                        ['right', lesson.sorter.rightBucket],
                      ] as const
                    ).map(([bucket, heading]) => {
                      const bucketItems =
                        lesson.sorter?.items.filter(
                          (it) => placedSorter[it.label] === bucket
                        ) ?? [];
                      return (
                        <button
                          key={bucket}
                          type="button"
                          onClick={() => placeGeneratedSorter(bucket)}
                          className="space-y-1.5 rounded-xl border border-blue-200 bg-sky-50/40 p-3 text-left hover:border-indigo-400"
                        >
                          <span className="block text-[13.6px] font-semibold text-slate-700">
                            {heading}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {bucketItems.map((it) => (
                              <span
                                key={it.label}
                                className={
                                  it.bucket === bucket
                                    ? 'cme-mastered rounded-full border px-2.5 py-0.5 text-[13.6px] font-semibold'
                                    : 'rounded-full border border-rose-300 bg-rose-50 px-2.5 py-0.5 text-[13.6px] font-semibold text-rose-700'
                                }
                              >
                                {it.label}
                              </span>
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-blue-200 border-b-4 bg-sky-50/50 p-4">
                <p className="text-[13.6px] font-semibold uppercase tracking-wider text-indigo-700">
                  {conceptSteps[safeStep].label}
                </p>
                <p className="mt-1.5 text-slate-800">
                  {conceptSteps[safeStep].body}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={safeStep === 0}
                  className="rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-[13.6px] font-semibold text-slate-700 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-[13.6px] font-semibold text-slate-500">
                  Step {safeStep + 1} of {conceptSteps.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setStep((s) => Math.min(conceptSteps.length - 1, s + 1))
                  }
                  disabled={safeStep === conceptSteps.length - 1}
                  className="cme-btn-primary rounded-full px-3.5 py-1.5 text-[13.6px] font-semibold disabled:opacity-40"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}

          {tab === 'check' && (
            <div className="space-y-3">
              {lesson && lesson.quickCheck.length > 0 && (
                <div className="space-y-3 border-b border-blue-100 pb-3">
                  {lesson.quickCheck.map((q, qIdx) => {
                    const chosen = quizPicked[qIdx];
                    return (
                      <div
                        key={q.prompt}
                        className="space-y-2 rounded-xl border border-blue-200 bg-sky-50/40 p-3"
                      >
                        <p className="text-[13.6px] font-medium text-slate-900">
                          {q.prompt}
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {q.options.map((opt) => {
                            const active = chosen === opt;
                            const optClass =
                              active && opt === q.answer
                                ? 'cme-mastered rounded-xl border border-b-4 p-2.5 text-left text-[13.6px] font-semibold'
                                : active
                                  ? 'rounded-xl border border-rose-300 border-b-4 bg-rose-50 p-2.5 text-left text-[13.6px] font-semibold text-rose-800'
                                  : 'rounded-xl border border-blue-200 border-b-4 bg-white p-2.5 text-left text-[13.6px] font-medium text-slate-800 hover:bg-sky-50';
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setQuizPicked((prev) => ({
                                    ...prev,
                                    [qIdx]: opt,
                                  }));
                                  if (opt === q.answer) {
                                    onMarkMastered(true);
                                  }
                                }}
                                className={optClass}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {chosen && (
                          <p className="text-[13.6px] font-medium text-slate-700">
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <p className="text-[13.6px] font-medium text-slate-800">
                How confident are you with this outcome right now?
              </p>
              {checkChoices.map((choice, idx) => {
                const picked = selectedChoice === idx;
                const choiceClass =
                  picked && idx === 0
                    ? 'cme-mastered w-full rounded-xl border border-b-4 p-3 text-left text-[13.6px] font-medium transition'
                    : picked
                      ? 'w-full rounded-xl border border-indigo-400 border-b-4 bg-indigo-50 p-3 text-left text-[13.6px] font-medium text-indigo-900 transition'
                      : 'w-full rounded-xl border border-blue-200 border-b-4 bg-white p-3 text-left text-[13.6px] font-medium text-slate-800 hover:bg-sky-50 transition';
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => handlePickChoice(idx)}
                    className={choiceClass}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'notes' && (
            <div className="space-y-2.5">
              <textarea
                rows={4}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setNoteStatus('Idle');
                }}
                placeholder="Write a short formula, memory cue, or common mistake to avoid..."
                className="w-full rounded-xl border border-blue-200 bg-white p-3 text-[13.6px] text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13.6px] font-semibold text-emerald-700">
                  {noteStatus === 'Saved'
                    ? 'Saved to Supabase'
                    : noteStatus === 'Saving...'
                      ? 'Saving...'
                      : ''}
                </span>
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="cme-btn-primary rounded-full px-4 py-1.5 text-[13.6px] font-semibold"
                >
                  Save Note
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
