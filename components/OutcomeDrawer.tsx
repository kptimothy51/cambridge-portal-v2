'use client';

import { useEffect, useRef, useState } from 'react';
import { uploadFileDirectToSupabase } from '@/lib/direct-upload';
import ConceptVisuals from '@/components/ConceptVisuals';

type DrawerTab = 'check' | 'mindmap' | 'notes' | 'comic';

interface GeneratedLesson {
  steps: Array<{ label: string; body: string }>;
  mindmap?: {
    centralIdea: string;
    overview: string;
    branches: Array<{
      from: string;
      to: string;
      insight: string;
    }>;
  } | null;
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

interface UploadedComic {
  title: string;
  fileName: string;
  storageName: string;
  isPdf: boolean;
  uploadedAt: string;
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
  const notesFileRef = useRef<HTMLInputElement>(null);
  const comicFileRef = useRef<HTMLInputElement>(null);
  const htmlFileRef = useRef<HTMLInputElement>(null);
  const [htmlLesson, setHtmlLesson] = useState<{ title: string; storageName: string; uploadedAt: string } | null>(null);
  const [htmlStatus, setHtmlStatus] = useState('');

  useEffect(() => {
    let active = true;
    fetch(
      '/api/portal/state?scope_key=' +
        encodeURIComponent(scopeKey) +
        '&paper_tab=outcome_html'
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { payload?: Record<string, { title: string; storageName: string; uploadedAt: string } | null> } | null) => {
        if (!active) return;
        const found = data?.payload?.[outcomeId];
        setHtmlLesson(found && found.storageName ? found : null);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [scopeKey, outcomeId]);

  function handleHtmlUpload(file: File | undefined) {
    if (!file) return;
    if (!/\.(html|htm)$/i.test(file.name)) {
      setHtmlStatus('Please choose a .html or .htm file.');
      return;
    }
    setHtmlStatus('Uploading HTML Lesson (' + (file.size / 1048576).toFixed(1) + ' MB)...');
    uploadFileDirectToSupabase(file, 'html')
      .then((uploaded) => {
        setHtmlStatus('Saving interactive HTML lesson...');
        return fetch('/api/notes/html-upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            storageName: uploaded.storageName,
            fileName: uploaded.fileName,
            scopeKey,
            outcomeId,
            title: file.name.replace(/\.(html|htm)$/i, ''),
          }),
        });
      })
      .then(async (res) => {
        const text = await res.text();
        let data: { error?: string; htmlLesson?: { title: string; storageName: string; uploadedAt: string } } = {};
        try { data = JSON.parse(text); } catch {}
        if (!res.ok) {
          throw new Error(data?.error || ('HTML upload failed (' + res.status + ')'));
        }
        return data;
      })
      .then((data) => {
        if (data.htmlLesson) {
          setHtmlLesson(data.htmlLesson);
          setTab('notes');
          setHtmlStatus('Embedded HTML lesson saved');
        } else {
          setHtmlStatus('HTML lesson uploaded');
        }
      })
      .catch((err: unknown) => {
        setHtmlStatus(err instanceof Error ? err.message : 'HTML upload failed');
      });
  }
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<DrawerTab>('check');
  const [step, setStep] = useState<number>(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);

  const [lesson, setLesson] = useState<GeneratedLesson | null>(null);
  const [comic, setComic] = useState<UploadedComic | null>(null);
  const [genStatus, setGenStatus] = useState<string>('');
  const [comicStatus, setComicStatus] = useState<string>('');
  const [quizPicked, setQuizPicked] = useState<Record<number, string>>({});
  const [pickedSorterItem, setPickedSorterItem] = useState<string | null>(null);
  const [placedSorter, setPlacedSorter] = useState<Record<string, 'left' | 'right'>>({});

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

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

    fetch(
      '/api/portal/state?scope_key=' +
        encodeURIComponent(scopeKey) +
        '&paper_tab=outcome_comics'
    )
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (data: { payload?: Record<string, UploadedComic> | null } | null) => {
          if (cancelled) return;
          const savedComic = data?.payload?.[outcomeId];
          if (savedComic && savedComic.storageName) {
            setComic(savedComic);
          }
        }
      )
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [open, scopeKey, outcomeId]);

  function handlePdfNotesUpload(file: File | undefined) {
    if (!file) return;
    setGenStatus('Uploading PDF (' + (file.size / 1048576).toFixed(1) + ' MB)...');
    uploadFileDirectToSupabase(file, 'notetmp')
      .then((uploaded) => {
        setGenStatus('Generating AI Notes, Mindmap & Quiz...');
        return fetch('/api/notes/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            storageName: uploaded.storageName,
            fileName: uploaded.fileName,
            scopeKey,
            outcomeId,
            outcomeText,
            save: true,
          }),
        });
      })
      .then(async (res) => {
        const text = await res.text();
        let data: { error?: string; lesson?: GeneratedLesson } = {};
        try { data = JSON.parse(text); } catch {}
        if (!res.ok) {
          throw new Error(data?.error || ('Generate failed (' + res.status + ')' + (text ? ': ' + text.slice(0, 140) : ' - server timed out')));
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
          setGenStatus('Saved interactive notes, mindmap & quick check');
        } else {
          setGenStatus('Empty response');
        }
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Upload failed';
        setGenStatus(msg);
      });
  }

  function handleComicUpload(file: File | undefined) {
    if (!file) return;
    setComicStatus('Uploading Comic Card (' + (file.size / 1048576).toFixed(1) + ' MB)...');
    uploadFileDirectToSupabase(file, 'comic')
      .then((uploaded) =>
        fetch('/api/notes/comic-upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            storageName: uploaded.storageName,
            fileName: uploaded.fileName,
            scopeKey,
            outcomeId,
            title: subtopic + ' — Concept Comic',
          }),
        })
      )
      .then(async (res) => {
        const text = await res.text();
        let data: { error?: string; comic?: UploadedComic } = {};
        try { data = JSON.parse(text); } catch {}
        if (!res.ok) {
          throw new Error(data?.error || ('Comic upload failed (' + res.status + ')' + (text ? ': ' + text.slice(0, 140) : '')));
        }
        return data as { comic?: UploadedComic };
      })
      .then((data) => {
        if (data.comic) {
          setComic(data.comic);
          setComicStatus('Comic Card saved');
        }
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Upload failed';
        setComicStatus(msg);
      });
  }

  function handleDeleteComic() {
    setComicStatus('Removing comic...');
    fetch(
      '/api/portal/state?scope_key=' +
        encodeURIComponent(scopeKey) +
        '&paper_tab=outcome_comics'
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { payload?: Record<string, UploadedComic> | null } | null) => {
        const next = { ...(data?.payload || {}) };
        delete next[outcomeId];
        return fetch('/api/portal/state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scope_key: scopeKey,
            paper_tab: 'outcome_comics',
            payload: next,
          }),
        });
      })
      .then((res) => {
        if (res.ok) {
          setComic(null);
          setComicStatus('Comic removed');
        }
      })
      .catch(() => setComicStatus('Failed to remove'));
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
        'Review the core formula, diagram label, or definition for ' +
        subtopic +
        ' (' +
        tier +
        ' tier) before tackling past-paper questions.',
    },
    {
      label: '3 - Verify with Quick Check',
      body: 'Switch to Quick Check to test your recall, then mark this outcome mastered once you can explain it cleanly.',
    },
  ];

  const conceptSteps =
    lesson && lesson.steps.length > 0 ? lesson.steps : defaultSteps;
  const safeStep = Math.min(step, conceptSteps.length - 1);

  const defaultMindmap = {
    centralIdea: subtopic,
    overview: 'Core concept connections for ' + outcomeText,
    branches: [
      {
        from: 'Key Definition / Rule',
        to: 'Core Mechanism',
        insight: 'Identify the exact scientific terms required in ' + tier + ' tier mark schemes.',
      },
      {
        from: 'Core Mechanism',
        to: 'Exam Application',
        insight: 'Link the concept directly to data, graphs, or structured calculations.',
      },
    ],
  };

  const mindmap = lesson?.mindmap ?? defaultMindmap;

  const checkChoices = [
    'I can state the key rule and solve a standard question from memory',
    'I recognize the idea but still need to review the interactive notes',
    'I need to study this concept from scratch first',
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
    ? 'mt-2 inline-flex items-center rounded-full border border-indigo-600 bg-indigo-600 px-3.5 py-1 text-[13.6px] font-semibold text-white transition'
    : 'mt-2 inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-[13.6px] font-semibold text-indigo-700 hover:bg-indigo-100 transition';

  const comicInlineUrl = comic
    ? '/api/files/download?file=' +
      encodeURIComponent(comic.storageName) +
      '&name=' +
      encodeURIComponent(comic.fileName)
    : '';
  const comicDownloadUrl = comic ? comicInlineUrl + '&download=1' : '';

  return (
    <div className="w-full" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          setOpen((prev) => !prev);
        }}
        className={toggleClass}
      >
        {open ? 'Close Concept' : 'Explore Concept'}
      </button>

      {open && (
        <div
          onClick={(e) => e.preventDefault()}
          className="mt-3 space-y-4 rounded-2xl border border-indigo-200 border-b-4 bg-white p-4 shadow-xs"
        >
          {isAdmin && (
            <div className="grid grid-cols-1 gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 sm:grid-cols-2">
              <div className="space-y-1">
                <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  notesFileRef.current?.click();
                }}
                className="relative z-10 inline-flex cursor-pointer items-center gap-2 rounded-full bg-indigo-600 px-3.5 py-1.5 text-[13.6px] font-semibold text-white hover:bg-indigo-700"
              >
                <span>1. Upload PDF Notes (AI Mindmap, Notes &amp; Quiz)</span>
              </button>
              <input
                ref={notesFileRef}
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                tabIndex={-1}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  if (picked) handlePdfNotesUpload(picked);
                  e.currentTarget.value = '';
                }}
              />
                <p className="text-[13.6px] text-slate-600">
                  {genStatus || (lesson ? 'Interactive notes & mindmap active' : 'PDF up to 50 MB')}
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  comicFileRef.current?.click();
                }}
                className="relative z-10 inline-flex cursor-pointer items-center gap-2 rounded-full bg-amber-600 px-3.5 py-1.5 text-[13.6px] font-semibold text-white hover:bg-amber-700"
              >
                <span>2. Upload Comic Card (PDF / Image)</span>
              </button>
              <input
                ref={comicFileRef}
                type="file"
                accept="application/pdf,image/png,image/jpeg,image/webp,.pdf,.png,.jpg,.jpeg,.webp"
                className="sr-only"
                tabIndex={-1}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  if (picked) handleComicUpload(picked);
                  e.currentTarget.value = '';
                }}
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  htmlFileRef.current?.click();
                }}
                className="relative z-10 inline-flex cursor-pointer items-center gap-2 rounded-full bg-emerald-600 px-3.5 py-1.5 text-[13.6px] font-semibold text-white hover:bg-emerald-700"
              >
                <span>3. Upload HTML Lesson</span>
              </button>
              <input
                ref={htmlFileRef}
                type="file"
                accept=".html,.htm,text/html"
                className="sr-only"
                tabIndex={-1}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  if (picked) handleHtmlUpload(picked);
                  e.currentTarget.value = '';
                }}
              />
              {htmlStatus && (
                <p className="w-full text-[13px] font-medium text-emerald-700">{htmlStatus}</p>
              )}
                  {comic && (
                    <button
                      type="button"
                      onClick={handleDeleteComic}
                      className="rounded-full border border-rose-200 bg-white px-2.5 py-1 text-[13.6px] font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      Remove Comic
                    </button>
                  )}
                </div>
                <p className="text-[13.6px] text-slate-600">
                  {comicStatus || (comic ? 'Uploaded: ' + comic.fileName : 'Downloadable by learners')}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['check', 'Quick Check'],
                ['mindmap', 'Mindmap & Preview'],
                ['notes', 'Interactive Notes'],
                ['comic', 'Concept Comics'],
              ] as const
            ).map(([id, label]) => {
              const active = tab === id;
              const pillClass = active
                ? 'rounded-full bg-indigo-600 px-3.5 py-1.5 text-[13.6px] font-semibold text-white transition'
                : 'rounded-full border border-indigo-200 bg-indigo-50/60 px-3.5 py-1.5 text-[13.6px] font-semibold text-slate-700 hover:bg-indigo-100 transition';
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

          {tab === 'check' && (
            <div className="space-y-3">
              {lesson && lesson.quickCheck.length > 0 && (
                <div className="space-y-3 border-b border-indigo-100 pb-3">
                  {lesson.quickCheck.map((q, qIdx) => {
                    const chosen = quizPicked[qIdx];
                    return (
                      <div
                        key={q.prompt}
                        className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3"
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
                                  : 'rounded-xl border border-indigo-200 border-b-4 bg-white p-2.5 text-left text-[13.6px] font-medium text-slate-800 hover:bg-indigo-50';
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
                      : 'w-full rounded-xl border border-indigo-200 border-b-4 bg-white p-3 text-left text-[13.6px] font-medium text-slate-800 hover:bg-indigo-50 transition';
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

          {tab === 'mindmap' && (
            <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
              <div className="rounded-xl border-2 border-emerald-600 bg-white p-3.5 text-center shadow-xs">
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[13.6px] font-semibold uppercase tracking-wider text-emerald-800">
                  Core Concept Map
                </span>
                <h4 className="mt-1.5 font-bold text-slate-900">
                  {mindmap.centralIdea}
                </h4>
                <p className="mt-1 text-slate-600">{mindmap.overview}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {mindmap.branches.map((branch, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-emerald-200 bg-white p-3.5 space-y-1.5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 font-semibold text-emerald-800">
                      <span className="rounded bg-emerald-50 px-2 py-0.5 border border-emerald-200">
                        {branch.from}
                      </span>
                      <span>→</span>
                      <span className="rounded bg-indigo-50 px-2 py-0.5 border border-indigo-200 text-indigo-800">
                        {branch.to}
                      </span>
                    </div>
                    <p className="text-slate-700">{branch.insight}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'notes' && (
              <div className="space-y-3">
                {htmlLesson && (
                  <div className="overflow-hidden rounded-xl border border-emerald-200 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 bg-emerald-50/70 px-3.5 py-2">
                      <span className="text-[13.6px] font-semibold text-emerald-950">
                        Interactive Lesson: {htmlLesson.title}
                      </span>
                      <a
                        href={'/api/notes/html-view?file=' + encodeURIComponent(htmlLesson.storageName)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-emerald-600 px-3 py-1 text-[12.5px] font-semibold text-white hover:bg-emerald-700"
                      >
                        Open full screen
                      </a>
                    </div>
                    <iframe
                      src={'/api/notes/html-view?file=' + encodeURIComponent(htmlLesson.storageName)}
                      title={htmlLesson.title}
                      sandbox="allow-scripts allow-forms allow-popups"
                      className="h-[720px] w-full border-0 bg-white"
                    />
                  </div>
                )}
              <ConceptVisuals
                outcomeText={outcomeText}
                onAllCorrect={() => onMarkMastered(true)}
              />

              {lesson?.sorter && (
                <div className="space-y-2.5 rounded-xl border border-indigo-200 border-b-4 bg-white p-4">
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
                          : 'rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-[13.6px] font-semibold text-slate-800';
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
                          className="space-y-1.5 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-left hover:border-indigo-400"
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

              <div className="rounded-xl border border-indigo-200 border-b-4 bg-indigo-50/50 p-4">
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
                  className="rounded-full border border-indigo-200 bg-white px-3.5 py-1.5 text-[13.6px] font-semibold text-slate-700 disabled:opacity-40"
                >
                  Previous Card
                </button>
                <span className="text-[13.6px] font-semibold text-slate-500">
                  Card {safeStep + 1} of {conceptSteps.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setStep((s) => Math.min(conceptSteps.length - 1, s + 1))
                  }
                  disabled={safeStep === conceptSteps.length - 1}
                  className="cme-btn-primary rounded-full px-3.5 py-1.5 text-[13.6px] font-semibold disabled:opacity-40"
                >
                  Next Card
                </button>
              </div>
            </div>
          )}

          {tab === 'comic' && (
            <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              {!comic ? (
                <p className="text-slate-600">
                  No comic card has been uploaded for this outcome yet.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-amber-950">{comic.title}</h4>
                      <p className="text-slate-600">Read-only visual comic card · Downloadable</p>
                    </div>
                    <a
                      href={comicDownloadUrl}
                      download={comic.fileName}
                      className="rounded-full bg-amber-600 px-4 py-1.5 font-semibold text-white hover:bg-amber-700"
                    >
                      Download Comic Card
                    </a>
                  </div>

                  {comic.isPdf ? (
                    <iframe
                      src={comicInlineUrl}
                      title={comic.title}
                      className="h-[480px] w-full rounded-xl border border-amber-200 bg-white"
                    />
                  ) : (
                    <img
                      src={comicInlineUrl}
                      alt={comic.title}
                      className="max-h-[520px] w-full rounded-xl border border-amber-200 bg-white object-contain"
                    />
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}