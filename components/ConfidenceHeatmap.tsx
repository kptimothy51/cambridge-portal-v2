'use client';

import { useMemo, useState } from 'react';

interface HeatmapOutcome {
  id: string;
  subtopic: string;
  tier: 'Core' | 'Supplement';
  text: string;
}

interface HeatmapTopic {
  id: string;
  title: string;
  outcomes: HeatmapOutcome[];
}

interface ConfidenceHeatmapProps {
  topics: HeatmapTopic[];
  activeTopicId: string;
  selectedSubtopic: string;
  checkedOutcomes: Record<string, boolean>;
  onSelectSubtopic: (topicId: string, subtopic: string) => void;
  onMarkMastered: (outcomeId: string, checked: boolean) => void;
}

interface SubtopicCell {
  key: string;
  topicId: string;
  topicTitle: string;
  subtopic: string;
  total: number;
  mastered: number;
  pct: number;
}

interface GroupedRow {
  rowKey: string;
  ids: string[];
  refs: string[];
  hasSupplement: boolean;
  subtopic: string;
  cleanText: string;
  isMastered: boolean;
}

function splitTrailingRef(rawText: string): { cleanText: string; refCode: string | null } {
  const trimmed = rawText.trim();
  const match = trimmed.match(/^(.*?)\s*\(([A-Za-z]{0,4}\d+(?:\.\d+)*[A-Za-z]?)\)\.?$/);
  if (!match) {
    return { cleanText: trimmed, refCode: null };
  }
  const cleaned = match[1].trim().replace(/\.$/, '');
  return {
    cleanText: cleaned ? cleaned + '.' : trimmed,
    refCode: match[2].toUpperCase(),
  };
}

function normalizeText(rawText: string): string {
  return splitTrailingRef(rawText).cleanText.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export default function ConfidenceHeatmap({
  topics,
  activeTopicId,
  selectedSubtopic,
  checkedOutcomes,
  onSelectSubtopic,
  onMarkMastered,
}: ConfidenceHeatmapProps) {
  const [selectedTier, setSelectedTier] = useState<'Core' | 'Extended'>('Core');

  const activeTopic = useMemo(
    () => topics.find((t) => t.id === activeTopicId) ?? topics[0] ?? null,
    [topics, activeTopicId]
  );

  const hasTierChoice = useMemo(() => {
    if (!activeTopic) return false;
    const hasCore = activeTopic.outcomes.some((o) => o.tier === 'Core');
    const hasSupp = activeTopic.outcomes.some((o) => o.tier === 'Supplement');
    return hasCore && hasSupp;
  }, [activeTopic]);

  const tierOutcomes = useMemo(() => {
    if (!activeTopic) return [] as HeatmapOutcome[];
    if (!hasTierChoice) return activeTopic.outcomes;
    if (selectedTier === 'Core') {
      return activeTopic.outcomes.filter((o) => o.tier === 'Core');
    }
    const suppKeys = new Set(
      activeTopic.outcomes
        .filter((o) => o.tier === 'Supplement')
        .map((o) => (o.subtopic || 'General') + '::' + normalizeText(o.text))
    );
    return activeTopic.outcomes.filter(
      (o) =>
        o.tier === 'Supplement' ||
        !suppKeys.has((o.subtopic || 'General') + '::' + normalizeText(o.text))
    );
  }, [activeTopic, hasTierChoice, selectedTier]);

  const { cells, rows, totalCount, masteredCount } = useMemo(() => {
    if (!activeTopic) {
      return { cells: [] as SubtopicCell[], rows: [] as GroupedRow[], totalCount: 0, masteredCount: 0 };
    }

    const cellMap = new Map<string, SubtopicCell>();
    let mastered = 0;

    for (const o of tierOutcomes) {
      const sub = o.subtopic || 'General';
      const key = activeTopic.id + '::' + sub;
      const cell = cellMap.get(key) ?? {
        key,
        topicId: activeTopic.id,
        topicTitle: activeTopic.title,
        subtopic: sub,
        total: 0,
        mastered: 0,
        pct: 0,
      };
      cell.total += 1;
      if (checkedOutcomes[o.id]) {
        cell.mastered += 1;
        mastered += 1;
      }
      cellMap.set(key, cell);
    }

    const computedCells = Array.from(cellMap.values()).map((c) => ({
      ...c,
      pct: c.total > 0 ? Math.round((c.mastered / c.total) * 100) : 0,
    }));

    const allRefs = new Map<string, string[]>();
    for (const o of activeTopic.outcomes) {
      const { refCode } = splitTrailingRef(o.text);
      if (!refCode) continue;
      const rk = (o.subtopic || 'General') + '::' + normalizeText(o.text);
      const list = allRefs.get(rk) ?? [];
      if (!list.includes(refCode)) list.push(refCode);
      allRefs.set(rk, list);
    }

    const scoped = selectedSubtopic
      ? tierOutcomes.filter((o) => (o.subtopic || 'General') === selectedSubtopic)
      : tierOutcomes;

    const rowMap = new Map<string, GroupedRow>();
    for (const o of scoped) {
      const sub = o.subtopic || 'General';
      const { cleanText, refCode } = splitTrailingRef(o.text);
      const rk = sub + '::' + normalizeText(o.text);
      const checked = Boolean(checkedOutcomes[o.id]);
      const existing = rowMap.get(rk);
      if (!existing) {
        rowMap.set(rk, {
          rowKey: rk,
          ids: [o.id],
          refs: allRefs.get(rk) ?? (refCode ? [refCode] : []),
          hasSupplement: o.tier === 'Supplement',
          subtopic: sub,
          cleanText,
          isMastered: checked,
        });
      } else {
        existing.ids.push(o.id);
        existing.hasSupplement = existing.hasSupplement || o.tier === 'Supplement';
        existing.isMastered = existing.isMastered && checked;
      }
    }

    return {
      cells: computedCells,
      rows: Array.from(rowMap.values()),
      totalCount: tierOutcomes.length,
      masteredCount: mastered,
    };
  }, [activeTopic, tierOutcomes, selectedSubtopic, checkedOutcomes]);

  const pct = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  function toggleRow(ids: string[], checked: boolean) {
    for (const id of ids) onMarkMastered(id, checked);
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            {'Confidence Heatmap' + (activeTopic ? ' — ' + activeTopic.title : '')}
          </h2>
          <p className="text-xs text-slate-500">
            Showing only the selected topic. Scroll below to toggle Mastered or Uncheck.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasTierChoice && (
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setSelectedTier('Core')}
                className={
                  selectedTier === 'Core'
                    ? 'rounded-md bg-[#4f46e5] px-3 py-1 text-xs font-medium text-white'
                    : 'rounded-md px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100'
                }
              >
                Core
              </button>
              <button
                type="button"
                onClick={() => setSelectedTier('Extended')}
                className={
                  selectedTier === 'Extended'
                    ? 'rounded-md bg-[#4f46e5] px-3 py-1 text-xs font-medium text-white'
                    : 'rounded-md px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100'
                }
              >
                Extended
              </button>
            </div>
          )}
          <div className="rounded-full bg-[#eff6ff] px-3 py-1 text-xs font-medium text-[#4f46e5] tabular-nums">
            {masteredCount} / {totalCount} mastered ({pct}%)
          </div>
        </div>
      </div>

      {cells.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {cells.map((cell) => {
            const ring =
              cell.subtopic === selectedSubtopic
                ? ' ring-2 ring-[#4f46e5] border-[#4f46e5]'
                : ' border-slate-200';
            const tone =
              cell.total > 0 && cell.mastered === cell.total
                ? 'bg-[#ecfdf5] text-emerald-950'
                : cell.mastered > 0
                  ? 'bg-[#eff6ff] text-slate-900'
                  : 'bg-white text-slate-800 hover:bg-slate-50';
            const bar =
              cell.total > 0 && cell.mastered === cell.total ? 'bg-emerald-600' : 'bg-[#4f46e5]';
            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => onSelectSubtopic(cell.topicId, cell.subtopic)}
                className={'rounded-lg border p-3 text-left transition ' + tone + ring}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold">{cell.subtopic}</span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums">
                    {cell.mastered}/{cell.total}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-slate-500">{cell.topicTitle}</p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <div className={'h-full transition-all ' + bar} style={{ width: cell.pct + '%' }} />
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="space-y-2 border-t border-slate-100 pt-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            {'Learning Outcomes' +
              (hasTierChoice ? ' (' + selectedTier + ')' : '') +
              (selectedSubtopic ? ' — ' + selectedSubtopic : '')}
          </h3>
          <span className="text-[11px] text-slate-400 tabular-nums">{rows.length} shown (scroll)</span>
        </div>

        {rows.length === 0 ? (
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
            No syllabus outcomes found for this selection.
          </p>
        ) : (
          <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {rows.map((row) => {
              const tierLabel =
                hasTierChoice && (row.hasSupplement || selectedTier === 'Extended')
                  ? 'Extended'
                  : 'Core';
              const refText =
                row.refs.length > 1
                  ? 'i.e. (' + row.refs.join(', ') + ')'
                  : row.refs.length === 1
                    ? '(' + row.refs[0] + ')'
                    : '';
              const liClass = row.isMastered
                ? 'flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2 transition border-emerald-200 bg-[#ecfdf5]'
                : 'flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2 transition border-slate-200 bg-slate-50/70';
              const badgeClass =
                tierLabel === 'Extended'
                  ? 'rounded px-1.5 py-0.5 text-[10px] font-medium bg-slate-200 text-slate-800'
                  : 'rounded px-1.5 py-0.5 text-[10px] font-medium bg-[#eff6ff] text-[#4f46e5]';
              const masterClass = row.isMastered
                ? 'rounded-md px-2.5 py-1.5 text-xs font-medium transition cursor-default bg-emerald-600 text-white'
                : 'rounded-md px-2.5 py-1.5 text-xs font-medium transition bg-[#4f46e5] text-white hover:bg-indigo-700';
              const uncheckClass = row.isMastered
                ? 'rounded-md border px-2.5 py-1.5 text-xs font-medium transition border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-100'
                : 'rounded-md border px-2.5 py-1.5 text-xs font-medium transition cursor-not-allowed border-slate-200 bg-white text-slate-400';

              return (
                <li key={row.rowKey} className={liClass}>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] font-semibold text-slate-800">
                        {row.ids.join(' / ')}
                      </span>
                      <span className={badgeClass}>{tierLabel}</span>
                      <span className="text-[11px] text-slate-500">{row.subtopic}</span>
                    </div>
                    <p className="text-xs text-slate-800">{row.cleanText}</p>
                    {refText !== '' && (
                      <p className="font-mono text-[11px] text-slate-500">{refText}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleRow(row.ids, true)}
                      disabled={row.isMastered}
                      className={masterClass}
                    >
                      {row.isMastered ? 'Mastered' : 'Mark Mastered'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleRow(row.ids, false)}
                      disabled={!row.isMastered}
                      className={uncheckClass}
                    >
                      Uncheck
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}