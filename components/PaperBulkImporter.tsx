'use client';

import { useEffect, useState } from 'react';

export interface PaperQuestion {
  id: string;
  subtopic: string;
  tier: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

interface PaperBulkImporterProps {
  paperKey: string;
  paperLabel: string;
  paperKind: 'mcq' | 'structured';
}

function parseQuestionBlocks(
  raw: string,
  paperKey: string,
  paperKind: 'mcq' | 'structured'
): PaperQuestion[] {
  const blocks = raw
    .split(/\r?\n\s*---\s*\r?\n/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);

  return blocks.map((block, index) => {
    const parts = block.split('|').map((part) => part.trim());
    if (paperKind === 'mcq') {
      const subtopic = parts[0] || 'General';
      const tier = parts[1] || 'Core';
      const prompt = parts[2] || '';
      const rawOptions = parts[3] || '';
      const answer = parts[4] || '';
      const explanation = parts.slice(5).join(' | ');
      const options = rawOptions
        .split(';;')
        .map((o) => o.trim())
        .filter((o) => o.length > 0);
      return {
        id: paperKey + ':q-' + Date.now() + '-' + index,
        subtopic,
        tier,
        prompt,
        options,
        answer,
        explanation,
      };
    }

    const subtopic = parts[0] || 'General';
    const tier = parts[1] || 'Core';
    const prompt = parts[2] || '';
    const answer = parts[3] || '';
    const explanation = parts.slice(4).join(' | ');
    return {
      id: paperKey + ':q-' + Date.now() + '-' + index,
      subtopic,
      tier,
      prompt,
      options: [],
      answer,
      explanation,
    };
  });
}

export default function PaperBulkImporter({
  paperKey,
  paperLabel,
  paperKind,
}: PaperBulkImporterProps) {
  const [questions, setQuestions] = useState<PaperQuestion[]>([]);
  const [rawInput, setRawInput] = useState('');
  const [status, setStatus] = useState('Saved');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!paperKey) return;
    let cancelled = false;
    setStatus('Loading...');

    fetch(
      '/api/portal/state?scope_key=' +
        encodeURIComponent(paperKey) +
        '&paper_tab=questions'
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { payload?: { questions?: PaperQuestion[] } | null } | null) => {
        if (cancelled) return;
        const saved = data?.payload?.questions;
        setQuestions(Array.isArray(saved) ? saved : []);
        setRevealedIds({});
        setStatus('Saved');
      })
      .catch(() => {
        if (cancelled) return;
        setQuestions([]);
        setStatus('Local only');
      });

    return () => {
      cancelled = true;
    };
  }, [paperKey]);

  function saveQuestions(nextQuestions: PaperQuestion[]) {
    setQuestions(nextQuestions);
    setStatus('Saving...');
    fetch('/api/portal/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scope_key: paperKey,
        paper_tab: 'questions',
        payload: { questions: nextQuestions },
      }),
    })
      .then((res) => setStatus(res.ok ? 'Saved' : 'Save error'))
      .catch(() => setStatus('Local only'));
  }

  function handleImport() {
    const parsed = parseQuestionBlocks(rawInput, paperKey, paperKind).filter(
      (q) => q.prompt.length > 0
    );
    if (parsed.length === 0) return;
    saveQuestions([...questions, ...parsed]);
    setRawInput('');
  }

  function handleDeleteQuestion(id: string) {
    saveQuestions(questions.filter((q) => q.id !== id));
  }

  function handleClearPaper() {
    if (questions.length === 0) return;
    saveQuestions([]);
  }

  const formatHint =
    paperKind === 'mcq'
      ? 'Subtopic | Tier | Question prompt | A;; B;; C;; D | Answer | Mark scheme note (separate blocks with ---)'
      : 'Subtopic | Tier | Question prompt | Mark scheme answer | Examiner note (separate blocks with ---)';

  const samplePlaceholder =
    paperKind === 'mcq'
      ? '1.1 Types of number | Core | Which number is prime? | 9;; 15;; 17;; 21 | 17 | 17 has only two factors: 1 and 17.\n---\n1.3 Powers and roots | Core | What is the cube root of 64? | 2;; 4;; 8;; 16 | 4 | 4 x 4 x 4 = 64.'
      : '1.1 Types of number | Core | Write 72 as a product of its prime factors. [2] | 2^3 x 3^2 | Award M1 for factor tree or repeated division.\n---\n1.10 Limits of accuracy | Supplement | A length is 12.4 cm to 1 d.p. State its bounds. [2] | 12.35 cm <= L < 12.45 cm | Half of 0.1 cm is 0.05 cm.';

  const badgeClass =
    status === 'Saved'
      ? 'rounded-full border px-3 py-1 text-[13.6px] font-semibold uppercase tracking-wider cme-mastered'
      : 'rounded-full border border-blue-200 bg-white px-3 py-1 text-[13.6px] font-semibold uppercase tracking-wider text-blue-800';

  return (
    <section className="space-y-4 rounded-xl border border-blue-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <h2>02 - Isolated Paper Question Bank ({paperLabel})</h2>
          <p className="text-[13.6px] text-slate-600">
            Paper key: <code>{paperKey}</code> ({questions.length} saved)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={badgeClass}>{status}</span>
          <button
            type="button"
            onClick={handleClearPaper}
            disabled={questions.length === 0}
            className="rounded-lg border border-rose-200 px-3 py-1.5 text-[13.6px] font-semibold uppercase tracking-wider text-rose-700 hover:bg-rose-50 disabled:opacity-40"
          >
            Clear Paper
          </button>
        </div>
      </div>

      <div className="cme-callout rounded-lg border p-3 text-[13.6px]">
        Format: <code>{formatHint}</code>
      </div>

      <textarea
        rows={5}
        value={rawInput}
        onChange={(e) => setRawInput(e.target.value)}
        placeholder={samplePlaceholder}
        className="w-full rounded-lg border border-blue-200 bg-white p-3 font-mono text-[13.6px] text-slate-900 focus:border-indigo-600 focus:outline-none"
      />

      <button
        type="button"
        onClick={handleImport}
        className="cme-btn-primary rounded-lg px-4 py-2 transition"
      >
        + Import Questions Into This Paper
      </button>

      <div className="space-y-3 border-t border-blue-100 pt-4">
        {questions.length === 0 ? (
          <p className="text-slate-500">
            No questions imported for this paper yet.
          </p>
        ) : (
          questions.map((q, idx) => {
            const isShown = Boolean(revealedIds[q.id]);
            return (
              <div
                key={q.id}
                className="space-y-2 rounded-lg border border-blue-100 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="flex flex-wrap items-center gap-2">
                      <code>Q{idx + 1}</code>
                      <span>{q.subtopic}</span>
                      <span className="cme-badge-core rounded border px-2 py-0.5">
                        {q.tier}
                      </span>
                    </h3>
                    <p className="text-slate-800">{q.prompt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="shrink-0 rounded border border-rose-200 bg-white px-2.5 py-1 text-[13.6px] font-semibold uppercase tracking-wider text-rose-700 hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>

                {q.options.length > 0 && (
                  <ul className="grid grid-cols-1 gap-1.5 pt-1 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => (
                      <li
                        key={q.id + '-opt-' + optIdx}
                        className="rounded border border-blue-100 bg-sky-50/50 px-3 py-1.5 text-[13.6px] text-slate-800"
                      >
                        {opt}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedIds((prev) => ({ ...prev, [q.id]: !isShown }))
                    }
                    className="rounded border border-indigo-200 bg-indigo-50 px-3 py-1 text-[13.6px] font-semibold uppercase tracking-wider text-indigo-700 hover:bg-indigo-100"
                  >
                    {isShown ? 'Hide Answer' : 'Show Answer'}
                  </button>
                </div>

                {isShown && (
                  <div className="cme-mastered rounded-lg border p-3 text-[13.6px]">
                    <p className="font-semibold">Answer: {q.answer}</p>
                    {q.explanation && <p className="mt-1">{q.explanation}</p>}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
