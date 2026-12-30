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
  selectedTier?: 'Core' | 'Extended';
  onTierChange?: (tier: 'Core' | 'Extended') => void;
  readOnly?: boolean;
}

type MasteryState = 'none' | 'partial' | 'mastered';

interface SubtopicCell {
  key: string;
  topicId: string;
  topicTitle: string;
  subtopic: string;
  total: number;
  mastered: number;
  partial: number;
  unstarted: number;
  pct: number;
}

interface GroupedRow {
  rowKey: string;
  ids: string[];
  refs: string[];
  hasSupplement: boolean;
  subtopic: string;
  cleanText: string;
  state: MasteryState;
}

interface StrategyItem {
  subtopic: string;
  status: string;
  focusText: string;
  action: string;
}

const PARTIAL_SUFFIX = '__partial';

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

function getOutcomeState(checkedOutcomes: Record<string, boolean>, id: string): MasteryState {
  if (checkedOutcomes[id]) return 'mastered';
  if (checkedOutcomes[id + PARTIAL_SUFFIX]) return 'partial';
  return 'none';
}

export default function ConfidenceHeatmap({
  topics,
  activeTopicId,
  selectedSubtopic,
  checkedOutcomes,
  onSelectSubtopic,
  onMarkMastered,
  selectedTier: controlledTier,
  onTierChange,
  readOnly = false,
}: ConfidenceHeatmapProps) {
  const [internalTier, setInternalTier] = useState<'Core' | 'Extended'>('Core');
  const selectedTier = controlledTier ?? internalTier;

  function setSelectedTier(tier: 'Core' | 'Extended') {
    setInternalTier(tier);
    if (onTierChange) onTierChange(tier);
  }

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

  const { cells, rows, totalCount, masteredCount, partialCount } = useMemo(() => {
    if (!activeTopic) {
      return {
        cells: [] as SubtopicCell[],
        rows: [] as GroupedRow[],
        totalCount: 0,
        masteredCount: 0,
        partialCount: 0,
      };
    }

    const cellMap = new Map<string, SubtopicCell>();
    let mastered = 0;
    let partial = 0;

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
        partial: 0,
        unstarted: 0,
        pct: 0,
      };
      cell.total += 1;
      const st = getOutcomeState(checkedOutcomes, o.id);
      if (st === 'mastered') {
        cell.mastered += 1;
        mastered += 1;
      } else if (st === 'partial') {
        cell.partial += 1;
        partial += 1;
      } else {
        cell.unstarted += 1;
      }
      cellMap.set(key, cell);
    }

    const computedCells = Array.from(cellMap.values()).map((c) => ({
      ...c,
      pct: c.total > 0 ? Math.round(((c.mastered + c.partial * 0.5) / c.total) * 100) : 0,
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

    const scoped =
      selectedSubtopic && selectedSubtopic.toUpperCase() !== 'ALL'
        ? tierOutcomes.filter((o) => (o.subtopic || 'General') === selectedSubtopic)
        : tierOutcomes;

    const rowMap = new Map<string, GroupedRow>();
    for (const o of scoped) {
      const sub = o.subtopic || 'General';
      const { cleanText, refCode } = splitTrailingRef(o.text);
      const rk = sub + '::' + normalizeText(o.text);
      const st = getOutcomeState(checkedOutcomes, o.id);
      const existing = rowMap.get(rk);
      if (!existing) {
        rowMap.set(rk, {
          rowKey: rk,
          ids: [o.id],
          refs: allRefs.get(rk) ?? (refCode ? [refCode] : []),
          hasSupplement: o.tier === 'Supplement',
          subtopic: sub,
          cleanText,
          state: st,
        });
      } else {
        existing.ids.push(o.id);
        existing.hasSupplement = existing.hasSupplement || o.tier === 'Supplement';
        if (existing.state === 'mastered' && st === 'mastered') {
          existing.state = 'mastered';
        } else if (existing.state === 'none' && st === 'none') {
          existing.state = 'none';
        } else {
          existing.state = 'partial';
        }
      }
    }

    return {
      cells: computedCells,
      rows: Array.from(rowMap.values()),
      totalCount: tierOutcomes.length,
      masteredCount: mastered,
      partialCount: partial,
    };
  }, [activeTopic, tierOutcomes, selectedSubtopic, checkedOutcomes]);

  const report = useMemo(() => {
    const strengths = cells
      .filter((c) => c.pct >= 75 && c.mastered > 0)
      .sort((a, b) => b.pct - a.pct);

    const weaknesses = cells
      .filter((c) => c.pct < 50)
      .sort((a, b) => a.pct - b.pct);

    const strategies: StrategyItem[] = [];
    const priorityCells = [...cells]
      .filter((c) => c.pct < 100)
      .sort((a, b) => a.pct - b.pct)
      .slice(0, 4);

    for (const cell of priorityCells) {
      const sample = tierOutcomes.find((o) => {
        const sub = o.subtopic || 'General';
        return sub === cell.subtopic && getOutcomeState(checkedOutcomes, o.id) !== 'mastered';
      });
      const focusText = sample ? splitTrailingRef(sample.text).cleanText : cell.subtopic;

      if (cell.partial > 0 && cell.unstarted === 0) {
        strategies.push({
          subtopic: cell.subtopic,
          status: 'Partially mastered (' + cell.pct + '%)',
          focusText,
          action:
            'Run 5 timed questions in 02 · Paper Bank or 03 · Worksheets and check mark-scheme keywords to move from Partial to Mastered.',
        });
      } else if (cell.mastered === 0 && cell.partial === 0) {
        strategies.push({
          subtopic: cell.subtopic,
          status: 'Not started (0%)',
          focusText,
          action:
            'Open Explore Concept and Quick Check in 01 · Outcomes, write one worked summary note, then mark Partially Mastered once understood.',
        });
      } else {
        strategies.push({
          subtopic: cell.subtopic,
          status: 'Mixed progress (' + cell.pct + '%)',
          focusText,
          action:
            'Clear the ' +
            cell.unstarted +
            ' unstarted outcome(s) first using Quick Check, then drill mixed topical PDF questions in 03 · Worksheets.',
        });
      }
    }

    return {
      strengths,
      weaknesses,
      strategies,
      hasAnySelection: masteredCount > 0 || partialCount > 0,
    };
  }, [cells, tierOutcomes, checkedOutcomes, masteredCount, partialCount]);

  const pct =
    totalCount > 0 ? Math.round(((masteredCount + partialCount * 0.5) / totalCount) * 100) : 0;

  function setRowState(ids: string[], next: MasteryState) {
    if (readOnly) return;
    for (const id of ids) {
      if (next === 'mastered') {
        if (checkedOutcomes[id + PARTIAL_SUFFIX]) {
          onMarkMastered(id + PARTIAL_SUFFIX, false);
        }
        onMarkMastered(id, true);
      } else if (next === 'partial') {
        if (checkedOutcomes[id]) {
          onMarkMastered(id, false);
        }
        onMarkMastered(id + PARTIAL_SUFFIX, true);
      } else {
        if (checkedOutcomes[id]) {
          onMarkMastered(id, false);
        }
        if (checkedOutcomes[id + PARTIAL_SUFFIX]) {
          onMarkMastered(id + PARTIAL_SUFFIX, false);
        }
      }
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[13.6px] font-semibold uppercase tracking-wide text-slate-600">
              {'Learning Outcomes' +
                (hasTierChoice ? ' (' + selectedTier + ')' : '') +
                (selectedSubtopic ? ' — ' + selectedSubtopic : '')}
            </h3>
            <span className="text-[13.6px] text-slate-400 tabular-nums">
              {rows.length} shown (scroll)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasTierChoice && (
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedTier('Core')}
                  className={
                    selectedTier === 'Core'
                      ? 'rounded-md bg-[#4f46e5] px-3 py-1 text-[13.6px] font-medium text-white'
                      : 'rounded-md px-3 py-1 text-[13.6px] font-medium text-slate-600 hover:bg-slate-100'
                  }
                >
                  Core
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTier('Extended')}
                  className={
                    selectedTier === 'Extended'
                      ? 'rounded-md bg-[#4f46e5] px-3 py-1 text-[13.6px] font-medium text-white'
                      : 'rounded-md px-3 py-1 text-[13.6px] font-medium text-slate-600 hover:bg-slate-100'
                  }
                >
                  Extended
                </button>
              </div>
            )}
            <div className="rounded-full bg-[#eff6ff] px-3 py-1 text-[13.6px] font-medium text-[#4f46e5] tabular-nums">
              {masteredCount} mastered · {partialCount} partial / {totalCount} ({pct}%)
            </div>
          </div>
        </div>

        {rows.length === 0 ? (
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-[13.6px] text-slate-600">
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
              const liClass =
                row.state === 'mastered'
                  ? 'flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2 transition border-emerald-200 bg-[#ecfdf5]'
                  : row.state === 'partial'
                    ? 'flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2 transition border-indigo-200 bg-[#eff6ff]'
                    : 'flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2 transition border-slate-200 bg-slate-50/70';
              const badgeClass =
                tierLabel === 'Extended'
                  ? 'rounded px-1.5 py-0.5 text-[13.6px] font-medium bg-slate-200 text-slate-800'
                  : 'rounded px-1.5 py-0.5 text-[13.6px] font-medium bg-[#eff6ff] text-[#4f46e5]';
              const masterClass =
                row.state === 'mastered'
                  ? 'rounded-md px-2.5 py-1.5 text-[13.6px] font-medium transition cursor-default bg-emerald-600 text-white'
                  : 'rounded-md px-2.5 py-1.5 text-[13.6px] font-medium transition bg-[#4f46e5] text-white hover:bg-indigo-700';
              const partialClass =
                row.state === 'partial'
                  ? 'rounded-md border px-2.5 py-1.5 text-[13.6px] font-medium transition cursor-default border-[#4f46e5] bg-[#eff6ff] text-[#4f46e5]'
                  : 'rounded-md border px-2.5 py-1.5 text-[13.6px] font-medium transition border-indigo-200 bg-white text-[#4f46e5] hover:bg-[#eff6ff]';
              const uncheckClass =
                row.state !== 'none'
                  ? 'rounded-md border px-2.5 py-1.5 text-[13.6px] font-medium transition border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                  : 'rounded-md border px-2.5 py-1.5 text-[13.6px] font-medium transition cursor-not-allowed border-slate-200 bg-white text-slate-400';

              return (
                <li key={row.rowKey} className={liClass}>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[13.6px] font-semibold text-slate-800">
                        {row.ids.join(' / ')}
                      </span>
                      <span className={badgeClass}>{tierLabel}</span>
                      <span className="text-[13.6px] text-slate-500">{row.subtopic}</span>
                    </div>
                    <p className="text-[13.6px] text-slate-800">{row.cleanText}</p>
                    {refText !== '' && (
                      <p className="font-mono text-[13.6px] text-slate-500">{refText}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setRowState(row.ids, 'mastered')}
                      disabled={readOnly || row.state === 'mastered'}
                      className={masterClass}
                    >
                      {row.state === 'mastered' ? 'Mastered' : 'Mark Mastered'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRowState(row.ids, 'partial')}
                      disabled={readOnly || row.state === 'partial'}
                      className={partialClass}
                    >
                      Partially Mastered
                    </button>
                    <button
                      type="button"
                      onClick={() => setRowState(row.ids, 'none')}
                      disabled={readOnly || row.state === 'none'}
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

      <div className="space-y-2 border-t border-slate-100 pt-3">
        <div>
          <h2 className="text-[13.6px] font-semibold text-slate-900">
            {'Confidence Heatmap' + (activeTopic ? ' — ' + activeTopic.title : '')}
          </h2>
          <p className="text-[13.6px] text-slate-500">
            Emerald = fully mastered, Soft Blue = partially mastered or in progress.
          </p>
        </div>

        {cells.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cells.map((cell) => {
              const ring =
                cell.subtopic === selectedSubtopic
                  ? ' ring-2 ring-[#4f46e5] border-[#4f46e5]'
                  : ' border-slate-200';
              const tone =
                cell.total > 0 && cell.mastered === cell.total
                  ? 'bg-[#ecfdf5] text-emerald-950'
                  : cell.mastered > 0 || cell.partial > 0
                    ? 'bg-[#eff6ff] text-slate-900'
                    : 'bg-white text-slate-800 hover:bg-slate-50';
              const bar =
                cell.total > 0 && cell.mastered === cell.total
                  ? 'bg-emerald-600'
                  : 'bg-[#4f46e5]';

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => onSelectSubtopic(cell.topicId, cell.subtopic)}
                  className={'rounded-lg border p-3 text-left transition ' + tone + ring}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span title={cell.subtopic} className="text-[13.6px] font-semibold leading-snug break-words">{cell.subtopic}</span>
                    <span className="shrink-0 font-mono text-[13.6px] tabular-nums">
                      {cell.mastered}M · {cell.partial}P / {cell.total}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[13.6px] text-slate-500">{cell.topicTitle}</p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className={'h-full transition-all ' + bar}
                      style={{ width: cell.pct + '%' }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[13.6px] font-semibold text-slate-900">
              {'Diagnostic Report' +
                (activeTopic ? ' — ' + activeTopic.title : '') +
                (hasTierChoice ? ' (' + selectedTier + ')' : '')}
            </h2>
            <p className="text-[13.6px] text-slate-500">
              Updates automatically from your Mastered and Partially Mastered selections.
            </p>
          </div>
          <div className="rounded-full bg-[#eff6ff] px-3 py-1 text-[13.6px] font-medium text-[#4f46e5] tabular-nums">
            {'Readiness: ' + pct + '%'}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-emerald-200 bg-[#ecfdf5] p-3 space-y-2">
            <h3 className="text-[13.6px] font-semibold uppercase tracking-wide text-emerald-900">
              {'Strengths (' + report.strengths.length + ')'}
            </h3>
            {report.strengths.length === 0 ? (
              <p className="text-[13.6px] text-emerald-900/80">
                Mark outcomes as Mastered above to populate your strongest subtopics.
              </p>
            ) : (
              <ul className="space-y-1">
                {report.strengths.map((item) => (
                  <li
                    key={item.key}
                    className="flex items-center justify-between gap-2 text-[13.6px] text-emerald-950"
                  >
                    <span title={item.subtopic} className="font-medium leading-snug break-words">{item.subtopic}</span>
                    <span className="shrink-0 font-mono text-[13.6px] tabular-nums">
                      {item.pct + '%'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-lg border border-indigo-200 bg-[#eff6ff] p-3 space-y-2">
            <h3 className="text-[13.6px] font-semibold uppercase tracking-wide text-[#4f46e5]">
              {'Weaknesses & Priority Gaps (' + report.weaknesses.length + ')'}
            </h3>
            {report.weaknesses.length === 0 ? (
              <p className="text-[13.6px] text-slate-700">
                No subtopics below 50% in this view. Keep drilling mixed past-paper questions.
              </p>
            ) : (
              <ul className="space-y-1">
                {report.weaknesses.slice(0, 6).map((item) => (
                  <li
                    key={item.key}
                    className="flex items-center justify-between gap-2 text-[13.6px] text-slate-900"
                  >
                    <span title={item.subtopic} className="font-medium leading-snug break-words">{item.subtopic}</span>
                    <span className="shrink-0 font-mono text-[13.6px] tabular-nums">
                      {item.pct + '%'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2">
          <h3 className="text-[13.6px] font-semibold uppercase tracking-wide text-slate-700">
            Recommended Study Strategies
          </h3>
          {report.strategies.length === 0 ? (
            <p className="text-[13.6px] text-slate-700">
              All outcomes in this topic are marked Mastered. Switch to 03 · Worksheets for a timed full-topic check.
            </p>
          ) : (
            <ul className="space-y-2">
              {report.strategies.map((st) => (
                <li
                  key={st.subtopic}
                  className="rounded-md border border-slate-200 bg-white p-2.5 text-[13.6px] space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">{st.subtopic}</span>
                    <span className="font-mono text-[13.6px] text-[#4f46e5]">{st.status}</span>
                  </div>
                  <p className="text-slate-600">{'Focus: ' + st.focusText}</p>
                  <p className="text-slate-800">{st.action}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}