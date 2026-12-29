'use client';

import { useState } from 'react';

interface PerSyllabusRow {
  syllabus_code: string;
  mastered: number;
  partial: number;
  tracked: number;
  updated_at: string | null;
}

interface LookupResult {
  student: {
    email: string;
    active_plan: string;
    updated_at: string | null;
  };
  summary: {
    mastered: number;
    partial: number;
    syllabuses_with_progress: number;
  };
  scoped_per_user: boolean;
  perSyllabus: PerSyllabusRow[];
}

const ALL_SYLLABUSES: Array<{ code: string; label: string }> = [
  { code: '0862', label: 'KS3 Maths' },
  { code: '0893', label: 'KS3 Science' },
  { code: '0580', label: 'IGCSE Maths' },
  { code: '0610', label: 'IGCSE Biology' },
  { code: '0620', label: 'IGCSE Chemistry' },
  { code: '0625', label: 'IGCSE Physics' },
  { code: '9700', label: 'A Level Biology' },
  { code: '9701', label: 'A Level Chemistry' },
  { code: '9702', label: 'A Level Physics' },
  { code: '9709', label: 'A Level Maths' },
];

function pct(mastered: number, partial: number, tracked: number): number {
  if (tracked <= 0) return 0;
  return Math.round(((mastered + partial * 0.5) / tracked) * 100);
}

export default function ParentStudentLookup() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<LookupResult | null>(null);
  const [selectedCode, setSelectedCode] = useState<string>('0580');

  async function runLookup(targetEmail?: string) {
    const q = (targetEmail ?? email).trim().toLowerCase();
    if (!q || !q.includes('@')) {
      setError('Enter a valid learner email address.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/parent/student?email=' + encodeURIComponent(q));
      const text = await res.text();
      let data: Partial<LookupResult> & { error?: string } = {};
      try { data = JSON.parse(text); } catch {}
      if (!res.ok || !data.student) {
        setReport(null);
        setError(data?.error || 'No learner record found for that email.');
        return;
      }
      const result = data as LookupResult;
      setReport(result);
      const firstActive = result.perSyllabus.find((r) => r.tracked > 0);
      setSelectedCode(firstActive?.syllabus_code || '0580');
    } catch {
      setError('Could not load learner report. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const rowMap = new Map<string, PerSyllabusRow>();
  if (report) {
    for (const r of report.perSyllabus) {
      rowMap.set(r.syllabus_code, r);
    }
  }

  const mergedRows = ALL_SYLLABUSES.map((s) => {
    const found = rowMap.get(s.code);
    const mastered = found?.mastered ?? 0;
    const partial = found?.partial ?? 0;
    const tracked = found?.tracked ?? 0;
    return {
      code: s.code,
      label: s.label,
      mastered,
      partial,
      tracked,
      percent: pct(mastered, partial, tracked),
      updated_at: found?.updated_at ?? null,
    };
  });

  const totalTracked = mergedRows.reduce((acc, r) => acc + r.tracked, 0);
  const totalMastered = mergedRows.reduce((acc, r) => acc + r.mastered, 0);
  const totalPartial = mergedRows.reduce((acc, r) => acc + r.partial, 0);
  const overallPct = pct(totalMastered, totalPartial, totalTracked);

  const selected = mergedRows.find((r) => r.code === selectedCode) ?? mergedRows[0];
  const strengths = mergedRows.filter((r) => r.tracked > 0 && r.percent >= 70);
  const focusAreas = mergedRows.filter((r) => r.tracked > 0 && r.percent < 50);
  const reviewQueue = [...mergedRows]
    .filter((r) => r.tracked > 0 && (r.partial > 0 || r.mastered < r.tracked))
    .sort((a, b) => b.partial - a.partial || a.percent - b.percent)
    .slice(0, 5);

  return (
    <div className="space-y-4 text-[13.6px]">
      {/* Header + Search */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-bold text-slate-900">
              Parent &amp; Teacher Student Lookup
            </h2>
            <p className="text-[13.6px] text-slate-600">
              Enter a learner&apos;s email address to open their read-only Diagnostic Report and syllabus mastery progress.
            </p>
          </div>
          {report && (
            <button
              type="button"
              onClick={() => window.print()}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13.6px] font-medium text-slate-700 hover:bg-slate-50 print:hidden"
            >
              Print report
            </button>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runLookup();
          }}
          className="flex flex-wrap gap-2 print:hidden"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter learner email (e.g. student@example.com)"
            className="min-w-[240px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-[13.6px] text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-[13.6px] font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? 'Looking up...' : 'Look up learner'}
          </button>
        </form>

        {error && (
          <p className="mt-2 text-[13.6px] font-medium text-red-600">{error}</p>
        )}
      </div>

      {report && (
        <>
          {/* Read-only Diagnostic Report Banner */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">
                  Read-only Diagnostic Report
                </p>
                <p className="mt-0.5 text-[18px] font-bold text-slate-900">
                  {report.student.email}
                </p>
                <p className="text-[13.6px] text-slate-600">
                  Plan: <span className="font-semibold text-slate-800">{report.student.active_plan}</span>
                  {report.student.updated_at && (
                    <> · Last updated {new Date(report.student.updated_at).toLocaleDateString()}</>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-6">
                <div className="text-right">
                  <p className="text-[12px] text-slate-500">Overall mastery</p>
                  <p className="text-[22px] font-bold text-indigo-700">{overallPct}%</p>
                </div>
                <div className="text-right">
                  <p className="text-[12px] text-slate-500">Active syllabuses</p>
                  <p className="text-[22px] font-bold text-slate-900">
                    {report.summary.syllabuses_with_progress}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Across All 10 Cambridge Syllabuses */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[14.5px] font-bold text-slate-900">
                Progress Across All 10 Cambridge Syllabuses
              </h3>
              <span className="text-[12.5px] text-slate-500">
                Click any row to inspect its summary below
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {mergedRows.map((row) => {
                const isSelected = row.code === selected.code;
                return (
                  <button
                    key={row.code}
                    type="button"
                    onClick={() => setSelectedCode(row.code)}
                    className={
                      'cursor-pointer rounded-lg border p-3 text-left transition ' +
                      (isSelected
                        ? 'border-indigo-500 bg-indigo-50/40 ring-1 ring-indigo-200'
                        : 'border-slate-200 bg-white hover:border-slate-300')
                    }
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-[13.6px] font-semibold text-slate-900">
                        <span className="mr-1.5 font-mono text-indigo-700">{row.code}</span>
                        {row.label}
                      </span>
                      <span className="text-[12.5px] font-medium text-slate-600">
                        {row.percent}% ({row.mastered}/{row.tracked})
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: row.percent + '%' }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 KPI Tiles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
              <p className="text-[12.5px] text-emerald-700">Syllabus mastery ({selected.code})</p>
              <p className="mt-1 text-[22px] font-bold text-emerald-700">{selected.percent}%</p>
              <p className="mt-0.5 text-[12px] text-slate-500">
                {selected.mastered} mastered · {selected.partial} partial
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
              <p className="text-[12.5px] text-slate-600">Mastered outcomes</p>
              <p className="mt-1 text-[22px] font-bold text-emerald-700">{totalMastered}</p>
              <p className="mt-0.5 text-[12px] text-slate-500">Out of {totalTracked} tracked</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-white p-3.5">
              <p className="text-[12.5px] text-slate-600">Partially mastered</p>
              <p className="mt-1 text-[22px] font-bold text-amber-600">{totalPartial}</p>
              <p className="mt-0.5 text-[12px] text-slate-500">Need Quick Check follow-up</p>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-white p-3.5">
              <p className="text-[12.5px] text-slate-600">Overall portal score</p>
              <p className="mt-1 text-[22px] font-bold text-indigo-700">{overallPct}%</p>
              <p className="mt-0.5 text-[12px] text-slate-500">Across all 10 syllabuses</p>
            </div>
          </div>

          {/* Diagnostic Report: Strengths / Focus / Strategies */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[14.5px] font-bold text-slate-900">Diagnostic Report</h3>
              <span className="text-[12.5px] text-slate-500">
                {totalMastered}/{totalTracked} outcomes mastered
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-[13px] font-semibold text-emerald-700">Strengths</p>
                {strengths.length > 0 ? (
                  <p className="mt-1 text-[13.6px] text-slate-700">
                    {strengths.map((s) => `${s.code} ${s.label} (${s.percent}%)`).join(', ')}
                  </p>
                ) : (
                  <p className="mt-1 text-[13.6px] text-slate-500">
                    Complete at least 70% of outcomes in a syllabus to register it as a strength.
                  </p>
                )}
              </div>
              <div>
                <p className="text-[13px] font-semibold text-amber-700">Focus Areas</p>
                {focusAreas.length > 0 ? (
                  <p className="mt-1 text-[13.6px] text-slate-700">
                    {focusAreas.map((s) => `${s.code} ${s.label} (${s.percent}%)`).join(', ')}
                  </p>
                ) : (
                  <p className="mt-1 text-[13.6px] text-slate-500">
                    No weak started syllabuses detected yet.
                  </p>
                )}
              </div>
            </div>
            <div className="mt-3 border-t border-slate-100 pt-3">
              <p className="text-[13px] font-semibold text-indigo-700">Recommended Study Strategies</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-[13.6px] text-slate-700">
                {totalPartial > 0 ? (
                  <li>
                    Clear {totalPartial} partially mastered outcome(s) first by running their Quick Check quiz and reviewing the mark-scheme wording.
                  </li>
                ) : (
                  <li>
                    Continue progressing through outcomes in {selected.code} {selected.label} and attempt topical worksheets under timed conditions.
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Next 5 to Review */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="text-[14.5px] font-bold text-slate-900">Next 5 to Review</h3>
            <p className="mb-3 text-[12.5px] text-slate-500">
              Syllabuses with partially mastered items surface first.
            </p>
            {reviewQueue.length > 0 ? (
              <div className="space-y-2">
                {reviewQueue.map((item) => (
                  <div
                    key={item.code}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2"
                  >
                    <span className="font-semibold text-slate-900">
                      {item.code} · {item.label}
                    </span>
                    <span className="text-[12.5px] text-slate-600">
                      {item.partial} partial · {item.mastered}/{item.tracked} mastered ({item.percent}%)
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13.6px] text-slate-500">
                No syllabus outcomes are pending review yet.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}