'use client';

import { Fragment, useEffect, useState, useRef } from 'react';
import { uploadFileDirectToSupabase } from '@/lib/direct-upload';

export interface WorksheetQuestion {
  id: string;
  number: string;
  pageNumber?: number;
  pdfUrl?: string;
  hasDiagram?: boolean;
  type: 'mcq' | 'structured';
  marks: number;
  prompt: string;
  options: string[];
  answer: string;
  markScheme: string[];
}

interface TopicalWorksheetRunnerProps {
  papers?: Array<{ id: string; label: string }>;
  activePaperId?: string;
  onSelectPaper?: (id: any) => void;
  isAdmin?: boolean;
  paperKey: string;
  paperLabel: string;
}

const SYMBOL_GROUPS: Array<{ label: string; items: string[] }> = [
  {
    label: 'Maths',
    items: [
      'x⁰', 'x¹', 'x²', 'x³', 'xⁿ', 'x⁻¹', '√', '∛', 'π', 'θ', 'φ',
      '±', '∓', '×', '÷', '·', '≤', '≥', '≠', '≈', '≡', '∝', '∞', '°', '′', '″', '%',
    ],
  },
  {
    label: 'Calculus & Sets',
    items: [
      '∫', '∂', '∑', '∏', '→', '⇒', '⇔', '∀', '∃', '∈', '∉', '⊂', '⊆',
      '∪', '∩', '∅', 'ξ', 'A′', '⊥', '∥', '∠', '△', '≅', '∼', 'x̄', 'σ', 'σ²', 'χ²',
    ],
  },
  {
    label: 'Physics',
    items: [
      'Δ', 'Ω', 'λ', 'μ', 'α', 'β', 'β⁺', 'β⁻', 'γ', 'ν', 'ω', 'ρ',
      'τ', 'ε', 'ε₀', 'Φ', 'η', 'κ', 'ψ', 'ℏ', '°C', 'K', 'm/s', 'm/s²', 'N·m',
    ],
  },
  {
    label: 'Chemistry',
    items: [
      '→', '⇌', '↑', '↓', '⁺', '⁻', '²⁺', '³⁺', '²⁻', '³⁻',
      '₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉',
      '−', '═', '≡', '•', 'δ⁺', 'δ⁻', 'ΔH', 'ΔH°', 'ΔS°', 'ΔG°', 'E°', 'Kₐ', 'Kₚ', 'Kc',
    ],
  },
  {
    label: 'Biology',
    items: [
      'µm', 'nm', 'mm', 'cm³', 'dm³', '°C', '→', '×', '±',
      'Iᴬ', 'Iᴮ', 'Iᴼ', 'Xᴴ', 'Xʰ', 'CO₂', 'O₂', 'H₂O', 'C₆H₁₂O₆', 'ATP', 'NAD⁺', 'FAD',
    ],
  },
];

function isMcqMatch(chosen: string, correct: string): boolean {
  const c = chosen.trim().toLowerCase();
  const a = correct.trim().toLowerCase();
  if (!c || !a) return false;
  if (c === a) return true;
  if (a.length === 1 && c.startsWith(a)) return true;
  if (c.length === 1 && a.startsWith(c)) return true;
  return false;
}

function buildSinglePageUrl(rawUrl: string, pageNum: number): string {
  const fileName = rawUrl.split('/').pop() || '';
  return (
    '/api/worksheets/page?file=' +
    encodeURIComponent(fileName) +
    '&page=' +
    pageNum
  );
}

export default function TopicalWorksheetRunner({
  papers = [],
  activePaperId = '',
  onSelectPaper,
  isAdmin = false,
  paperKey,
  paperLabel,
}: TopicalWorksheetRunnerProps) {
  const [questions, setQuestions] = useState<WorksheetQuestion[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [openPdfIds, setOpenPdfIds] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<string>('Ready');
  const [studentName, setStudentName] = useState<string>('');
  const [activeGroup, setActiveGroup] = useState<string>(SYMBOL_GROUPS[0].label);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [selfTicks, setSelfTicks] = useState<Record<string, boolean>>({});
  const [marked, setMarked] = useState<boolean>(false);

  useEffect(() => {
    if (!paperKey) return;
    let cancelled = false;
    setStatus('Loading...');

    fetch(
      '/api/portal/state?scope_key=' +
        encodeURIComponent(paperKey) +
        '&paper_tab=worksheets'
    )
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            payload?: {
              questions?: WorksheetQuestion[];
              fileName?: string;
              pdfUrl?: string;
            } | null;
          } | null
        ) => {
          if (cancelled) return;
          const saved = data?.payload?.questions;
          setQuestions(Array.isArray(saved) ? saved : []);
          setFileName(data?.payload?.fileName || '');
          setPdfUrl(data?.payload?.pdfUrl || '');
          setOpenPdfIds({});
          setAnswers({});
          setRevealed({});
          setSelfTicks({});
          setMarked(false);
          setStatus('Saved');
        }
      )
      .catch(() => {
        if (cancelled) return;
        setQuestions([]);
        setStatus('Ready');
      });

    return () => {
      cancelled = true;
    };
  }, [paperKey]);

  const crispInputRef = useRef<HTMLInputElement | null>(null);
  const [crispPdfs, setCrispPdfs] = useState<Array<{ id: string; title: string; qpFileName: string; qpStorageName: string; uploadedAt?: string }>>([]);
  const [activeCrispId, setActiveCrispId] = useState<string>('');
  const [crispBusy, setCrispBusy] = useState(false);

  useEffect(() => {
    if (!paperKey) return;
    let cancelled = false;
    fetch('/api/portal/state?scope_key=' + encodeURIComponent(paperKey) + '&paper_tab=raw_pdfs')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const rawList = Array.isArray(data.payload)
          ? data.payload
          : Array.isArray(data.payload?.items)
            ? data.payload.items
            : Array.isArray(data.items)
              ? data.items
              : [];
        const list = rawList.filter((item: any) => item && item.qpStorageName);
        setCrispPdfs(list);
        if (list.length > 0) {
          setActiveCrispId(list[list.length - 1].id || list[list.length - 1].qpStorageName);
        } else {
          setActiveCrispId('');
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [paperKey]);

  async function handleCrispPdfUpload(file: File | undefined) {
    if (!file) return;
    setCrispBusy(true);
    setStatus('Uploading crisp PDF straight to storage...');
    try {
      const uploaded = await uploadFileDirectToSupabase(file, 'raw_ws');
      const cleanTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
      const res = await fetch('/api/worksheets/raw-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paperKey,
          title: cleanTitle || file.name,
          qpFileName: file.name,
          qpStorageName: uploaded.storageName,
          msFileName: null,
          msStorageName: null,
        }),
      });
      const text = await res.text();
      let body: any = null;
      try { body = JSON.parse(text); } catch {}
      if (!res.ok) {
        throw new Error(body?.error || 'Could not save crisp PDF record.');
      }
      const nextEntry = {
        id: (body?.item?.id as string) || paperKey + ':raw-' + Date.now(),
        title: cleanTitle || file.name,
        qpFileName: file.name,
        qpStorageName: uploaded.storageName,
        uploadedAt: new Date().toISOString(),
      };
      setCrispPdfs((prev) => [...prev, nextEntry]);
      setActiveCrispId(nextEntry.id);
      setStatus('Crisp PDF uploaded! (Free, instant, zero AI quota used.)');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Crisp PDF upload failed.');
    } finally {
      setCrispBusy(false);
      if (crispInputRef.current) crispInputRef.current.value = '';
    }
  }

  function handlePdfUpload(file: File | undefined) {
    if (!file) return;
    setStatus('Extracting questions from PDF...');
    const form = new FormData();
    form.append('file', file);
    form.append('paperKey', paperKey);

    fetch('/api/worksheets/generate', {
      method: 'POST',
      body: form,
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Failed to extract worksheet');
        }
        return data as {
          questions?: WorksheetQuestion[];
          fileName?: string;
          pdfUrl?: string;
        };
      })
      .then(
        (data: {
          questions?: WorksheetQuestion[];
          fileName?: string;
          pdfUrl?: string;
        }) => {
          setQuestions(Array.isArray(data.questions) ? data.questions : []);
          setFileName(data.fileName || file.name);
          setPdfUrl(data.pdfUrl || '');
          setOpenPdfIds({});
          setAnswers({});
          setRevealed({});
          setSelfTicks({});
          setMarked(false);
          setStatus('Saved');
        }
      )
      .catch((err: unknown) => {
        setStatus(err instanceof Error ? err.message : 'Upload failed');
      });
  }

  function insertSymbol(questionId: string, sym: string) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: (prev[questionId] || '') + sym,
    }));
  }

  function autoTickIfExact(
    q: WorksheetQuestion,
    nextTicks: Record<string, boolean>,
    replyText: string
  ) {
    if (q.type !== 'structured') return;
    const studentReply = replyText.trim().toLowerCase();
    if (
      studentReply &&
      q.answer &&
      studentReply === q.answer.trim().toLowerCase()
    ) {
      if (q.markScheme.length === 0) {
        nextTicks[q.id + ':all'] = true;
      } else {
        for (let i = 0; i < q.markScheme.length; i++) {
          nextTicks[q.id + ':' + i] = true;
        }
      }
    }
  }

  function revealOne(q: WorksheetQuestion) {
    const replyText = answers[q.id] || '';
    if (!replyText.trim()) return;
    const nextTicks: Record<string, boolean> = { ...selfTicks };
    autoTickIfExact(q, nextTicks, replyText);
    setSelfTicks(nextTicks);
    setRevealed((prev) => ({ ...prev, [q.id]: true }));
  }

  function scoreForQuestion(q: WorksheetQuestion): number {
    if (q.type === 'mcq') {
      return isMcqMatch(answers[q.id] || '', q.answer) ? q.marks : 0;
    }
    if (q.markScheme.length === 0) {
      return selfTicks[q.id + ':all'] ? q.marks : 0;
    }
    let earned = 0;
    for (let i = 0; i < q.markScheme.length; i++) {
      if (selfTicks[q.id + ':' + i]) {
        earned += 1;
      }
    }
    return Math.min(q.marks, earned);
  }

  async function handleMarkWork() {
    const nextTicks: Record<string, boolean> = { ...selfTicks };
    const nextRevealed: Record<string, boolean> = { ...revealed };
    for (const q of questions) {
      const replyText = answers[q.id] || '';
      if (replyText.trim()) {
        nextRevealed[q.id] = true;
        autoTickIfExact(q, nextTicks, replyText);
      }
    }
    setSelfTicks(nextTicks);
    setRevealed(nextRevealed);
    setMarked(true);
  }

  function handleResetAttempt() {
    setAnswers({});
    setRevealed({});
    setSelfTicks({});
    setMarked(false);
  }

  function persistWorksheet(
    nextQuestions: WorksheetQuestion[],
    nextFile: string,
    nextPdfUrl: string
  ) {
    setQuestions(nextQuestions);
    setFileName(nextFile);
    setPdfUrl(nextPdfUrl);
    setStatus('Saving...');
    fetch('/api/portal/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scope_key: paperKey,
        paper_tab: 'worksheets',
        payload: {
          questions: nextQuestions,
          fileName: nextFile,
          pdfUrl: nextPdfUrl,
        },
      }),
    })
      .then((res) => setStatus(res.ok ? 'Saved' : 'Save error'))
      .catch(() => setStatus('Local only'));
  }

  function handleDeleteQuestion(id: string) {
    const remaining = questions.filter((item) => item.id !== id);
    persistWorksheet(
      remaining,
      remaining.length > 0 ? fileName : '',
      remaining.length > 0 ? pdfUrl : ''
    );
  }

  function handleClearWorksheet() {
    setAnswers({});
    setRevealed({});
    setSelfTicks({});
    setOpenPdfIds({});
    setMarked(false);
    persistWorksheet([], '', '');
  }

  function revealTenBlock(startIdx: number, endIdx: number) {
    const nextRevealed: Record<string, boolean> = { ...revealed };
    const nextTicks: Record<string, boolean> = { ...selfTicks };
    const nextAnswers: Record<string, string> = { ...answers };

    for (let i = startIdx; i <= endIdx; i++) {
      const item = questions[i];
      if (!item) continue;
      if (!(nextAnswers[item.id] || '').trim()) {
        nextAnswers[item.id] = '(not attempted)';
      }
      nextRevealed[item.id] = true;
      autoTickIfExact(item, nextTicks, nextAnswers[item.id]);
    }

    setAnswers(nextAnswers);
    setSelfTicks(nextTicks);
    setRevealed(nextRevealed);
  }

  const currentSymbols =
    SYMBOL_GROUPS.find((g) => g.label === activeGroup) ?? SYMBOL_GROUPS[0];
  const totalPossible = questions.reduce((sum, q) => sum + q.marks, 0);
  const totalAwarded = questions.reduce(
    (sum, q) => sum + scoreForQuestion(q),
    0
  );
  const percent =
    totalPossible > 0 ? Math.round((totalAwarded / totalPossible) * 100) : 0;

  return (
    <section className="space-y-4 rounded-xl border border-blue-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <h2>03 - Topical PDF Worksheet &amp; Session Report ({paperLabel})</h2>
          <p className="text-[13.6px] text-slate-600">
            Paper key: <code>{paperKey}</code>
            {fileName ? ' - ' + fileName : ''}
          </p>
        </div>
        <div className="flex items-center gap-2 print:hidden">
          <span className="rounded-full border border-blue-200 bg-sky-50 px-3 py-1 text-[13.6px] font-semibold uppercase tracking-wider text-blue-800">
            {status}
          </span>
          {isAdmin && questions.length > 0 && (
            <button
              type="button"
              onClick={handleClearWorksheet}
              className="rounded-full border border-rose-200 bg-white px-3 py-1 text-[13.6px] font-semibold uppercase tracking-wider text-rose-700 hover:bg-rose-50"
            >
              Delete Uploaded Questions
            </button>
          )}
        </div>
      </div>

            {papers.length > 0 && onSelectPaper && (
        <div className="flex flex-wrap gap-2 border-b border-sky-200 pb-3 print:hidden">
          {papers.map((p) => {
            const isActive = p.id === activePaperId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPaper(p.id)}
                className={
                  isActive
                    ? 'rounded-lg border border-indigo-600 bg-indigo-600 px-3.5 py-1.5 font-semibold text-white transition'
                    : 'rounded-lg border border-sky-200 bg-white px-3.5 py-1.5 font-medium text-slate-800 hover:bg-sky-50 transition'
                }
              >
                {p.label}
              </button>
            );
          })}
        </div>
      )}

            {papers.length > 0 && onSelectPaper && (
        <div className="flex flex-wrap gap-2 border-b border-sky-200 pb-3 print:hidden">
          {papers.map((p) => {
            const isActive = p.id === activePaperId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPaper(p.id)}
                className={
                  isActive
                    ? 'rounded-lg border border-indigo-600 bg-indigo-600 px-3.5 py-1.5 font-semibold text-white transition'
                    : 'rounded-lg border border-sky-200 bg-white px-3.5 py-1.5 font-medium text-slate-800 hover:bg-sky-50 transition'
                }
              >
                {p.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-blue-200 bg-sky-50/60 p-3 print:hidden">
        {isAdmin && (
            <>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-[13.6px] font-semibold text-white hover:bg-indigo-700">
          <span>Upload Topical Questions PDF</span>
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
              <button
                type="button"
                disabled={crispBusy}
                onClick={() => crispInputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-emerald-600 px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {crispBusy ? 'Uploading PDF...' : 'Upload Crisp PDF (Free · Instant)'}
              </button>
              <input
                ref={crispInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => handleCrispPdfUpload(e.target.files?.[0])}
              />
            </>
          )}

        <input
          type="text"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          placeholder="Student name (for printout)"
          className="min-w-52 flex-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-[13.6px] text-slate-900 focus:border-indigo-600 focus:outline-none"
        />
      </div>

      {marked && (
        <div className="cme-mastered flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
          <div className="space-y-0.5">
            <p className="text-[13.6px] font-semibold">
              Session Score: {totalAwarded} / {totalPossible} ({percent}%)
            </p>
            <p className="text-[13.6px]">
              {studentName ? 'Student: ' + studentName + ' | ' : ''}
              Paper: {paperKey} | Date: {new Date().toLocaleDateString()}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="cme-btn-primary rounded-full px-4 py-2 text-[13.6px] font-semibold print:hidden"
          >
            Print Session Report
          </button>
        </div>
      )}

      {questions.length === 0 ? (
        <p className="text-slate-500">
          Upload a topical PDF above (up to 15 pages / 20 MB) to generate
          interactive self-marking questions for this paper.
        </p>
      ) : (
        <div className="space-y-4">
          {questions.map((q, qIndex) => {
            const reply = answers[q.id] || '';
            const hasAttempt = reply.trim().length > 0;
            const showAnswer = hasAttempt && Boolean(revealed[q.id]);
            const awarded = scoreForQuestion(q);
            const mcqCorrect =
              q.type === 'mcq' && isMcqMatch(reply, q.answer);
            const sourcePdf = q.pdfUrl || pdfUrl;
            const pageNum = Math.max(1, Number(q.pageNumber) || 1);
            const mentionsVisual =
              /fig\.\s*\d|diagram|graph|table|circuit/i.test(q.prompt);
            const showDiagramFrame =
              Boolean(sourcePdf) &&
              (Boolean(q.hasDiagram) ||
                mentionsVisual ||
                Boolean(openPdfIds[q.id]));
            const singlePageHref = sourcePdf
              ? buildSinglePageUrl(sourcePdf, pageNum)
              : '';
            const blockStart = Math.floor(qIndex / 10) * 10;
            const showTenCheckpoint =
              (qIndex + 1) % 10 === 0 || qIndex === questions.length - 1;

            return (
              <Fragment key={q.id}>
                <div className="break-inside-avoid space-y-3 rounded-xl border border-blue-200 bg-white p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="flex flex-wrap items-center gap-2">
                      <code>Q{q.number}</code>
                      <span className="cme-badge-core rounded border px-2 py-0.5">
                        {q.type}
                      </span>
                      <span className="text-[13.6px] font-semibold text-slate-600">
                        [{q.marks} {q.marks === 1 ? 'mark' : 'marks'}]
                      </span>
                    </h3>
                    <div className="flex items-center gap-2">
                      {showAnswer && (
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[13.6px] font-semibold text-emerald-800">
                          {awarded} / {q.marks}
                        </span>
                      )}
                      {isAdmin && (<button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="rounded border border-rose-200 bg-white px-2 py-0.5 text-[13.6px] font-semibold uppercase tracking-wider text-rose-700 hover:bg-rose-50 print:hidden"
                      >
                        Delete
                      </button>)}
                    </div>
                  </div>

                  <p className="text-slate-900">{q.prompt}</p>

                  {showDiagramFrame && (
                    <div className="space-y-1.5 rounded-xl border border-blue-200 bg-sky-50/40 p-2">
                      <div className="flex items-center justify-between text-[13.6px] text-slate-600">
                        <span>Original PDF Diagram (Page {pageNum})</span>
                        <a
                          href={singlePageHref}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-indigo-700 underline"
                        >
                          Open Page
                        </a>
                      </div>
                      <iframe
                        src={singlePageHref + '#toolbar=0&navpanes=0&view=FitH'}
                        title={'Diagram page ' + pageNum}
                        className="h-[520px] w-full rounded-lg border border-blue-100 bg-white"
                      />
                    </div>
                  )}

                  {sourcePdf && !q.hasDiagram && !mentionsVisual && (
                    <button
                      type="button"
                      onClick={() =>
                        setOpenPdfIds((prev) => ({
                          ...prev,
                          [q.id]: !prev[q.id],
                        }))
                      }
                      className="text-[13.6px] font-semibold text-indigo-700 underline print:hidden"
                    >
                      {openPdfIds[q.id]
                        ? 'Hide PDF Page'
                        : 'Show Original PDF Page ' + pageNum}
                    </button>
                  )}

                  {q.type === 'mcq' && q.options.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt) => {
                        const picked = reply === opt;
                        let optClass =
                          'rounded-xl border border-blue-200 border-b-4 bg-white p-2.5 text-left text-[13.6px] text-slate-800 hover:bg-sky-50';
                        if (showAnswer && isMcqMatch(opt, q.answer)) {
                          optClass =
                            'cme-mastered rounded-xl border border-b-4 p-2.5 text-left text-[13.6px] font-semibold';
                        } else if (showAnswer && picked && !mcqCorrect) {
                          optClass =
                            'rounded-xl border border-rose-300 border-b-4 bg-rose-50 p-2.5 text-left text-[13.6px] font-semibold text-rose-800';
                        } else if (picked) {
                          optClass =
                            'rounded-xl border border-indigo-600 border-b-4 bg-indigo-50 p-2.5 text-left text-[13.6px] font-semibold text-indigo-900';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setAnswers((prev) => ({ ...prev, [q.id]: opt }));
                              setRevealed((prev) => ({ ...prev, [q.id]: true }));
                            }}
                            className={optClass}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="space-y-2 rounded-xl border border-blue-200 bg-sky-50/50 p-2.5 print:hidden">
                        <div className="flex flex-wrap gap-1.5">
                          {SYMBOL_GROUPS.map((group) => {
                            const isTab = group.label === currentSymbols.label;
                            const groupClass = isTab
                              ? 'rounded-full bg-indigo-600 px-2.5 py-0.5 text-[13.6px] font-semibold text-white'
                              : 'rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-[13.6px] font-semibold text-slate-700 hover:bg-blue-50';
                            return (
                              <button
                                key={group.label}
                                type="button"
                                onClick={() => setActiveGroup(group.label)}
                                className={groupClass}
                              >
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {currentSymbols.items.map((sym) => (
                            <button
                              key={currentSymbols.label + '-' + sym}
                              type="button"
                              onClick={() => insertSymbol(q.id, sym)}
                              className="rounded border border-blue-200 bg-white px-2 py-0.5 font-mono text-[13.6px] font-semibold text-slate-800 hover:border-indigo-400 hover:bg-indigo-50"
                            >
                              {sym}
                            </button>
                          ))}
                        </div>
                      </div>

                      <textarea
                        rows={3}
                        value={reply}
                        onChange={(e) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder="Type your working and final answer (use the Cambridge symbol bar above)..."
                        className="w-full rounded-xl border border-blue-200 bg-white p-3 font-mono text-[13.6px] text-slate-900 focus:border-indigo-600 focus:outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => revealOne(q)}
                        disabled={!hasAttempt}
                        className="rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-[13.6px] font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-40 print:hidden"
                      >
                        {showAnswer
                          ? 'Answer Shown Below'
                          : 'Check Answer (attempt first)'}
                      </button>
                    </div>
                  )}

                  {showAnswer && (
                    <div className="cme-callout space-y-2 rounded-xl border p-3 text-[13.6px]">
                      <p className="font-semibold">
                        Mark Scheme Answer: {q.answer}
                      </p>
                      {q.type === 'structured' && q.markScheme.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[13.6px] font-semibold uppercase tracking-wider text-blue-900">
                            Tick each marking point earned:
                          </p>
                          {q.markScheme.map((line, lineIdx) => {
                            const tickKey = q.id + ':' + lineIdx;
                            return (
                              <label
                                key={tickKey}
                                className="flex cursor-pointer items-start gap-2 text-[13.6px] text-slate-800"
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(selfTicks[tickKey])}
                                  onChange={(e) =>
                                    setSelfTicks((prev) => ({
                                      ...prev,
                                      [tickKey]: e.target.checked,
                                    }))
                                  }
                                  className="mt-0.5 accent-emerald-600"
                                />
                                <span>{line}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                      {q.type === 'mcq' && q.markScheme.length > 0 && (
                        <p className="text-[13.6px] text-slate-700">
                          {q.markScheme.join(' ')}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {showTenCheckpoint && (
                  <div className="cme-callout flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 print:hidden">
                    <span className="text-[13.6px] font-semibold">
                      Checkpoint: Questions {blockStart + 1} to {qIndex + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => revealTenBlock(blockStart, qIndex)}
                      className="cme-btn-primary rounded-full px-3.5 py-1.5 text-[13.6px] font-semibold"
                    >
                      Show Correct Answers (Q{blockStart + 1}–Q{qIndex + 1})
                    </button>
                  </div>
                )}
              </Fragment>
            );
          })}

          <div className="flex flex-wrap items-center gap-2 pt-2 print:hidden">
            <button
              type="button"
              onClick={handleMarkWork}
              className="cme-btn-primary rounded-full px-5 py-2 text-[13.6px] font-semibold"
            >
              Mark My Work
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-full border border-indigo-200 bg-indigo-50 px-4 py-2 text-[13.6px] font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              Print Session Report
            </button>
            <button
              type="button"
              onClick={handleResetAttempt}
              className="rounded-full border border-blue-200 bg-white px-4 py-2 text-[13.6px] font-semibold text-slate-700 hover:bg-sky-50"
            >
              Reset Attempt
            </button>
          </div>
        </div>
      )}
          {crispPdfs.length > 0 && (() => {
        const activePdf = crispPdfs.find((x) => x.id === activeCrispId) || crispPdfs[crispPdfs.length - 1];
        const pdfUrl = '/api/files/download?file=' + encodeURIComponent(activePdf.qpStorageName) + '&name=' + encodeURIComponent(activePdf.qpFileName);
        return (
          <div className="mt-4 space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[13.5px] font-bold text-[#0F172A]">Crisp Original PDF Worksheet</p>
                <p className="text-[12px] text-[#475569]">{activePdf.title}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-[#0B5ED7] hover:bg-blue-50"
                >
                  Open full screen
                </a>
                <a
                  href={pdfUrl + '&download=1'}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-emerald-700"
                >
                  Download PDF
                </a>
              </div>
            </div>
            {crispPdfs.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {crispPdfs.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveCrispId(item.id)}
                    className={
                      'cursor-pointer rounded-lg px-2.5 py-1 text-[12px] font-semibold transition ' +
                      (item.id === activePdf.id
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300')
                    }
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            )}
            <iframe
              src={pdfUrl}
              title={activePdf.title}
              className="h-[680px] w-full rounded-xl border border-slate-200 bg-white"
            />
          </div>
        );
      })()}
    </section>
  );
}