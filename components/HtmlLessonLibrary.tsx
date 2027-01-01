'use client';

import { useEffect, useMemo, useState } from 'react';
import WorksheetWorkingPad from '@/components/WorksheetWorkingPad';
import { BookOpen, ChevronDown, ChevronRight, ExternalLink, FileQuestion, Search, X } from 'lucide-react';

export interface HtmlLibraryItem {
  id: string;
  category: 'notes' | 'paper3_tq' | 'paper4_tq';
  tier: 'Core' | 'Extended' | 'All';
  paperKey: 'p3' | 'p4' | 'notes';
  packName: string;
  topicNum: string;
  topicTitle: string;
  subtopicCode: string;
  title: string;
  fileName: string;
  storageName: string;
  sizeBytes?: number;
  uploadedAt?: string;
}

interface HtmlLessonLibraryProps {
  scopeKey: string;
  mode: 'notes' | 'questions' | 'worksheets';
}

export default function HtmlLessonLibrary({ scopeKey, mode }: HtmlLessonLibraryProps) {
  const [items, setItems] = useState<HtmlLibraryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'All' | 'Core' | 'Extended'>('All');
  const [openTopics, setOpenTopics] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<HtmlLibraryItem | null>(null);

  useEffect(() => {
    setSelected(null);
    setQuery('');
    setTierFilter('All');
    if (!scopeKey) {
      setItems([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch('/api/notes/html-library?scopeKey=' + encodeURIComponent(scopeKey))
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data?.items) ? (data.items as HtmlLibraryItem[]) : [];
        setItems(list);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [scopeKey]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (mode === 'notes') {
        if (item.category !== 'notes') return false;
      } else {
        if (item.category === 'notes') return false;
        if (tierFilter === 'Core' && item.category !== 'paper3_tq') return false;
        if (tierFilter === 'Extended' && item.category !== 'paper4_tq') return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.topicTitle.toLowerCase().includes(q) ||
        item.subtopicCode.toLowerCase().includes(q) ||
        item.packName.toLowerCase().includes(q)
      );
    });
  }, [items, mode, tierFilter, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, { key: string; topicNum: string; topicTitle: string; list: HtmlLibraryItem[] }>();
    for (const item of filtered) {
      const key = item.topicNum + '|' + item.topicTitle;
      const existing = map.get(key);
      if (existing) existing.list.push(item);
      else map.set(key, { key, topicNum: item.topicNum, topicTitle: item.topicTitle, list: [item] });
    }
    return Array.from(map.values()).sort((a, b) => a.topicNum.localeCompare(b.topicNum));
  }, [filtered]);

  useEffect(() => {
    if (grouped.length > 0 && Object.keys(openTopics).length === 0) {
      setOpenTopics({ [grouped[0].key]: true });
    }
  }, [grouped, openTopics]);

  const modeCount = useMemo(
    () => items.filter((item) => (mode === 'notes' ? item.category === 'notes' : item.category !== 'notes')).length,
    [items, mode]
  );

  if (!loading && modeCount === 0) {
    return null;
  }

  const heading =
    mode === 'notes'
      ? 'Interactive HTML Notes & Visual Lessons'
      : mode === 'questions'
        ? 'Interactive Topical Question Packs (Paper Bank)'
        : 'Interactive Topical Question Worksheets';

  const subtitle =
    mode === 'notes'
      ? 'Grouped by topic and subtopic. Click any lesson to open it right here.'
      : 'Filter by Core (Paper 3) or Extended (Paper 4) and launch any interactive question set.';

  const accentBorder =
    mode === 'notes'
      ? 'border-indigo-200 bg-indigo-50/40'
      : mode === 'questions'
        ? 'border-amber-200 bg-amber-50/40'
        : 'border-sky-200 bg-sky-50/40';

  const viewUrl = selected
    ? '/api/notes/html-view?file=' + encodeURIComponent(selected.storageName)
    : '';

  return (
    <section className={'rounded-2xl border p-4 shadow-2xs sm:p-5 ' + accentBorder}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            {mode === 'notes' ? (
              <BookOpen className="h-4 w-4 text-indigo-700" aria-hidden="true" />
            ) : (
              <FileQuestion className="h-4 w-4 text-[#0B5ED7]" aria-hidden="true" />
            )}
            <h3 className="text-[15px] font-bold text-[#0F172A]">
              {heading}
            </h3>
            <span className="font-mono text-[12px] font-semibold tabular-nums text-[#475569]">
              ({filtered.length})
            </span>
          </div>
          <p className="mt-0.5 text-[12.5px] text-[#475569]">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode !== 'notes' && (
            <div className="flex items-center gap-1 rounded-lg bg-white p-1 ring-1 ring-slate-200">
              {(['All', 'Core', 'Extended'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={
                    'cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1 text-[12px] font-semibold transition ' +
                    (tierFilter === tier
                      ? 'bg-[#0B5ED7] text-white'
                      : 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]')
                  }
                >
                  {tier === 'Core' ? 'Core · P3' : tier === 'Extended' ? 'Ext · P4' : 'All'}
                </button>
              ))}
            </div>
          )}

          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topic or code (e.g. 3.2)..."
              className="w-56 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-7 text-[12.5px] text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B5ED7] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-2 cursor-pointer text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {selected ? (
        <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium text-[#475569]">
                Topic {selected.topicNum}: {selected.topicTitle} &middot;{' '}
                {selected.category === 'notes' ? 'Interactive Notes' : selected.category === 'paper3_tq' ? 'Core Paper 3' : 'Extended Paper 4'}
              </p>
              <h4 className="truncate text-[14.5px] font-bold text-[#0F172A]">{selected.title}</h4>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-[#0F172A] hover:bg-slate-50"
              >
                &larr; Back to topics
              </button>
              <a
                href={viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5ED7] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#094db3]"
              >
                <span>Open full screen</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <iframe
            src={viewUrl}
            title={selected.title}
            sandbox="allow-scripts allow-forms allow-popups"
            className="h-[700px] w-full rounded-lg border border-slate-200 bg-white"
          />
          <WorksheetWorkingPad lessonId={selected.id} lessonTitle={selected.title} topicLabel={'Topic ' + selected.topicNum + ': ' + selected.topicTitle} />
        </div>
      ) : loading ? (
        <p className="mt-4 text-[13px] text-[#475569]">Loading interactive lesson library...</p>
      ) : grouped.length === 0 ? (
        <p className="mt-4 text-[13px] text-[#475569]">No interactive lessons matched “{query}”.</p>
      ) : (
        <div className="mt-4 space-y-2.5">
          {grouped.map((group) => {
            const expanded = Boolean(openTopics[group.key]) || Boolean(query.trim());
            return (
              <div key={group.key} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => setOpenTopics((prev) => ({ ...prev, [group.key]: !prev[group.key] }))}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-slate-50"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {expanded ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#0B5ED7]" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    )}
                    <span className="font-mono text-[12px] font-bold tabular-nums text-[#0B5ED7]">
                      Topic {group.topicNum}
                    </span>
                    <span className="truncate text-[13.5px] font-semibold text-[#0F172A]">
                      {group.topicTitle}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[11.5px] tabular-nums text-[#475569]">
                    {group.list.length} {group.list.length === 1 ? 'lesson' : 'lessons'}
                  </span>
                </button>

                {expanded && (
                  <div className="grid grid-cols-1 gap-2 border-t border-slate-100 bg-[#F8FAFC] p-3 md:grid-cols-2 lg:grid-cols-3">
                    {group.list.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelected(item)}
                        className="group flex cursor-pointer flex-col items-start gap-1 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-[#0B5ED7]/50 hover:bg-blue-50/40"
                      >
                        <span className="flex w-full items-center justify-between gap-2 text-[11px] font-semibold">
                          <span className="font-mono text-[#0B5ED7]">
                            {item.subtopicCode || item.topicNum}
                          </span>
                          <span className={item.category === 'paper3_tq' ? 'text-emerald-700' : item.category === 'paper4_tq' ? 'text-indigo-700' : 'text-[#475569]'}>
                            {item.category === 'paper3_tq' ? 'Core · P3' : item.category === 'paper4_tq' ? 'Ext · P4' : 'Notes'}
                          </span>
                        </span>
                        <span className="line-clamp-2 text-[13px] font-semibold text-[#0F172A] group-hover:text-[#0B5ED7]">
                          {item.title}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}