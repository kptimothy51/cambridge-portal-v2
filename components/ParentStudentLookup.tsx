'use client';

import { useState } from 'react';
import { SEO_SYLLABUSES } from '@/lib/seo-syllabuses';

interface ParentSyllabusRow {
  scope_key: string;
  syllabus_code: string;
  mastered: number;
  partial: number;
  tracked: number;
  updated_at: string | null;
}

interface ParentLookupData {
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
  perSyllabus: ParentSyllabusRow[];
}

export default function ParentStudentLookup({
  onSelectSyllabusCode,
}: {
  onSelectSyllabusCode?: (code: string) => void;
}) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ParentLookupData | null>(null);
  const [activeCode, setActiveCode] = useState<string>('0610');

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned) {
      setError('Enter a learner email address to view their report.');
      return;
    }

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const res = await fetch(`/api/parent/student?email=${encodeURIComponent(cleaned)}`, {
        method: 'GET',
        cache: 'no-store',
      });
      const json = (await res.json().catch(() => ({}))) as ParentLookupData & { error?: string };
      if (!res.ok) {
        setError(json.error || `No learner account found for "${cleaned}".`);
        return;
      }
      setData(json);
    } catch {
      setError('Could not reach the lookup service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const totalTracked = data ? data.summary.mastered + data.summary.partial : 0;
  const overallPercent =
    data && totalTracked > 0
      ? Math.round(((data.summary.mastered + data.summary.partial * 0.5) / totalTracked) * 100)
      : 0;

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-blue-200 bg-white p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Parent &amp; Teacher Student Lookup</h2>
            <p className="text-slate-600 mt-0.5">
              Enter a learner&apos;s email address to open their read-only Diagnostic Report and syllabus mastery progress.
            </p>
          </div>
          {data && (
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold hover:bg-slate-50 transition-colors"
            >
              Print report
            </button>
          )}
        </div>

        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter learner email address"
            className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {loading ? 'Looking up...' : 'Look up learner'}
          </button>
        </form>

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-red-700 font-medium">
            {error}
          </p>
        )}
      </div>

      {data && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-slate-500">Read-only Diagnostic Report</p>
              <h3 className="text-xl font-bold text-slate-900 mt-0.5">{data.student.email}</h3>
              <p className="text-slate-600 mt-0.5">
                Plan: <strong className="text-slate-800">{data.student.active_plan}</strong>
                {data.student.updated_at ? ` · Last active ${new Date(data.student.updated_at).toLocaleDateString()}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <div className="text-right">
                <p className="text-slate-500">Mastery rate</p>
                <p className="text-2xl font-bold text-indigo-700 tabular-nums">{overallPercent}%</p>
              </div>
              <div className="text-right">
                <p className="text-slate-500">Mastered</p>
                <p className="text-2xl font-bold text-emerald-700 tabular-nums">{data.summary.mastered}</p>
              </div>
              <div className="text-right">
                <p className="text-slate-500">Partial</p>
                <p className="text-2xl font-bold text-amber-700 tabular-nums">{data.summary.partial}</p>
              </div>
            </div>
          </div>

          {!data.scoped_per_user && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-amber-900">
              Note: outcome progress is currently stored per syllabus code in <code className="font-mono">portal_state</code>. Adding per-user keys will isolate this view strictly to {data.student.email}.
            </p>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="font-semibold text-slate-900">Progress Across All 10 Cambridge Syllabuses</h4>
              <span className="text-slate-500">Click any syllabus to focus the heatmap below</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SEO_SYLLABUSES.map((syl) => {
                const match = data.perSyllabus.filter((r) => r.syllabus_code === syl.code);
                const mastered = match.reduce((sum, r) => sum + r.mastered, 0);
                const partial = match.reduce((sum, r) => sum + r.partial, 0);
                const tracked = mastered + partial;
                const pct = tracked > 0 ? Math.round(((mastered + partial * 0.5) / tracked) * 100) : 0;
                const selected = activeCode === syl.code;

                return (
                  <button
                    key={syl.code}
                    type="button"
                    onClick={() => {
                      setActiveCode(syl.code);
                      onSelectSyllabusCode?.(syl.code);
                    }}
                    className={`text-left rounded-lg border p-3.5 transition-colors ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/40'
                        : 'border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        <span className="font-mono text-indigo-700 mr-1.5">{syl.code}</span>
                        {syl.shortTitle}
                      </span>
                      <span className="font-mono tabular-nums text-slate-700">
                        {tracked > 0 ? `${pct}% (${mastered} mastered · ${partial} partial)` : '0 tracked'}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}