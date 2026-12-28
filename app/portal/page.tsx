'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SUBJECTS,
  paperStorageKey,
  type PaperDef,
  type Qualification,
} from '@/lib/syllabus-config';
import { IGCSE_0580_TOPICS } from '@/lib/seed-0580';
import { IGCSE_0610_TOPICS } from '@/lib/seed-0610';
import { IGCSE_0620_TOPICS } from '@/lib/seed-0620';
import { IGCSE_0625_TOPICS } from '@/lib/seed-0625';
import { AS_9700_TOPICS, A_LEVEL_9700_TOPICS } from '@/lib/seed-9700';
import { AS_9701_TOPICS, A_LEVEL_9701_TOPICS } from '@/lib/seed-9701';
import { AS_9702_TOPICS, A_LEVEL_9702_TOPICS } from '@/lib/seed-9702';
import { AS_9709_TOPICS, A_LEVEL_9709_TOPICS } from '@/lib/seed-9709';
import {
  YEAR_7_0862_TOPICS,
  YEAR_8_0862_TOPICS,
  YEAR_9_0862_TOPICS,
} from '@/lib/seed-0862';
import {
  YEAR_7_0893_TOPICS,
  YEAR_8_0893_TOPICS,
  YEAR_9_0893_TOPICS,
} from '@/lib/seed-0893';
import PaperBulkImporter from '@/components/PaperBulkImporter';
import OutcomeDrawer from '@/components/OutcomeDrawer';
import TopicalWorksheetRunner from '@/components/TopicalWorksheetRunner';
import TrialTimerBanner from '@/components/TrialTimerBanner';
import ConfidenceHeatmap from '@/components/ConfidenceHeatmap';
import ParentStudentLookup from '@/components/ParentStudentLookup';

const LEVELS: Qualification[] = [
  'Year 7',
  'Year 8',
  'Year 9',
  'IGCSE',
  'AS Level',
  'A Level',
];

type Tier = 'Core' | 'Supplement';

interface OutcomeItem {
  id: string;
  subtopic: string;
  tier: Tier;
  text: string;
}

interface TopicItem {
  id: string;
  title: string;
  outcomes: OutcomeItem[];
}

interface SavedSyllabusPayload {
  topics?: TopicItem[];
  checked?: Record<string, boolean>;
}

const SEED_BY_SCOPE: Record<string, TopicItem[]> = {
  'year-7:0862': YEAR_7_0862_TOPICS,
  'year-8:0862': YEAR_8_0862_TOPICS,
  'year-9:0862': YEAR_9_0862_TOPICS,
  'year-7:0893': YEAR_7_0893_TOPICS,
  'year-8:0893': YEAR_8_0893_TOPICS,
  'year-9:0893': YEAR_9_0893_TOPICS,
  'igcse:0580': IGCSE_0580_TOPICS,
  'igcse:0610': IGCSE_0610_TOPICS,
  'igcse:0620': IGCSE_0620_TOPICS,
  'igcse:0625': IGCSE_0625_TOPICS,
  'as-level:9700': AS_9700_TOPICS,
  'a-level:9700': A_LEVEL_9700_TOPICS,
  'as-level:9701': AS_9701_TOPICS,
  'a-level:9701': A_LEVEL_9701_TOPICS,
  'as-level:9702': AS_9702_TOPICS,
  'a-level:9702': A_LEVEL_9702_TOPICS,
  'as-level:9709': AS_9709_TOPICS,
  'a-level:9709': A_LEVEL_9709_TOPICS,
};

function makeStarterTopics(scopeKey: string): TopicItem[] {
  if (SEED_BY_SCOPE[scopeKey]) {
    return SEED_BY_SCOPE[scopeKey];
  }
  return [
    {
      id: `${scopeKey}:topic-1`,
      title: 'Topic 1 - Foundations',
      outcomes: [
        {
          id: `${scopeKey}:lo-1`,
          subtopic: '1.1 Core ideas',
          tier: 'Core',
          text: 'Define key terms and recall core syllabus facts',
        },
        {
          id: `${scopeKey}:lo-2`,
          subtopic: '1.2 Extended application',
          tier: 'Supplement',
          text: 'Apply concepts to unfamiliar multi-step exam problems',
        },
      ],
    },
  ];
}

export default function PortalPage() {
  const [level, setLevel] = useState<Qualification>('IGCSE');
  const subjectsForLevel = useMemo(
    () => SUBJECTS.filter((s) => s.level === level),
    [level]
  );
  const [subjectCode, setSubjectCode] = useState<string>(
    subjectsForLevel[0]?.code ?? '0580'
  );
  const activeSubject = useMemo(
    () =>
      subjectsForLevel.find((s) => s.code === subjectCode) ??
      subjectsForLevel[0],
    [subjectsForLevel, subjectCode]
  );
  const [paperId, setPaperId] = useState<PaperDef['id']>(
    activeSubject?.papers[0]?.id ?? 'p1'
  );
  const activePaper = useMemo(
    () =>
      activeSubject?.papers.find((p) => p.id === paperId) ??
      activeSubject?.papers[0],
    [activeSubject, paperId]
  );

  const scopeKey = `${level.toLowerCase().replace(/\s+/g, '-')}:${
    activeSubject?.code ?? '0580'
  }`;

  const [topicsByScope, setTopicsByScope] = useState<Record<string, TopicItem[]>>({});
  const [checkedOutcomes, setCheckedOutcomes] = useState<Record<string, boolean>>({});
  const [syncLabel, setSyncLabel] = useState<string>('Synced');
  const hydratedScopes = useRef<Set<string>>(new Set());

  const topics = topicsByScope[scopeKey] ?? makeStarterTopics(scopeKey);
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const activeTopic =
    topics.find((t) => t.id === selectedTopicId) ?? topics[0] ?? null;

  const subtopics = useMemo(
    () =>
      activeTopic
        ? Array.from(new Set(activeTopic.outcomes.map((o) => o.subtopic)))
        : [],
    [activeTopic]
  );

      const [selectedTier, setSelectedTier] = useState<'Core' | 'Extended'>('Core');
  const [selectedSubtopic, setSelectedSubtopic] = useState<string>('ALL');
  const visibleOutcomes = useMemo(
    () =>
      !activeTopic
        ? []
        : selectedSubtopic === 'ALL'
          ? activeTopic.outcomes
          : activeTopic.outcomes.filter((o) => { const hasCore = (activeTopic?.outcomes ?? []).some((x: { tier?: string }) => x.tier === 'Core'); const hasSupp = (activeTopic?.outcomes ?? []).some((x: { tier?: string }) => x.tier === 'Supplement'); if (!hasCore || !hasSupp) return true; return selectedTier === 'Core' ? o.tier === 'Core' : o.tier === 'Supplement'; }) .filter((o) => o.subtopic === selectedSubtopic),
    [activeTopic, selectedSubtopic]
  );

  const [newTopicTitle, setNewTopicTitle] = useState('');
    const [activeSection, setActiveSection] = useState<'heatmap' | 'outcomes' | 'questions' | 'worksheets' | 'all' | null>(null);
  const [portalRole, setPortalRole] = useState<'learner' | 'parent' | 'admin'>('learner');
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('role');
    const isAdminSession = window.sessionStorage.getItem('cambridge_portal_admin') === '1';
    if (requested === 'admin' && isAdminSession) {
      setPortalRole('admin');
    } else if (requested === 'parent') {
      setPortalRole('parent');
      setActiveSection('heatmap');
    } else {
      setPortalRole('learner');
    }
  }, []);
  const isAdmin = portalRole === 'admin';
  const isParent = portalRole === 'parent';
  const [newSubtopic, setNewSubtopic] = useState('');
  const [newTier, setNewTier] = useState<Tier>('Core');
  const [newOutcomeText, setNewOutcomeText] = useState('');

  useEffect(() => {
    let cancelled = false;
    setSyncLabel('Loading...');

    fetch(
      `/api/portal/state?scope_key=${encodeURIComponent(
        scopeKey
      )}&paper_tab=syllabus_lo`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { payload?: SavedSyllabusPayload | null } | null) => {
        if (cancelled) return;
        const saved = data?.payload;
        if (saved?.topics && Array.isArray(saved.topics)) {
          setTopicsByScope((prev) => ({ ...prev, [scopeKey]: saved.topics! }));
        }
        if (saved?.checked && typeof saved.checked === 'object') {
          setCheckedOutcomes((prev) => ({ ...prev, ...saved.checked }));
        }
        hydratedScopes.current.add(scopeKey);
        setSyncLabel('Saved');
      })
      .catch(() => {
        if (cancelled) return;
        hydratedScopes.current.add(scopeKey);
        setSyncLabel('Local only');
      });

    return () => {
      cancelled = true;
    };
  }, [scopeKey]);

  function persistScope(
    nextTopics: TopicItem[],
    nextChecked: Record<string, boolean>
  ) {
    if (!hydratedScopes.current.has(scopeKey)) return;
    setSyncLabel('Saving...');
    const scopePrefix = `${scopeKey}:`;
    const scopedChecked: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(nextChecked)) {
      if (k.startsWith(scopePrefix) && v) {
        scopedChecked[k] = true;
      }
    }

    fetch('/api/portal/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scope_key: scopeKey,
        paper_tab: 'syllabus_lo',
        payload: {
          topics: nextTopics,
          checked: scopedChecked,
        },
      }),
    })
      .then((res) => setSyncLabel(res.ok ? 'Saved' : 'Save error'))
      .catch(() => setSyncLabel('Local only'));
  }

  function updateScopeTopics(updater: (current: TopicItem[]) => TopicItem[]) {
    const current = topicsByScope[scopeKey] ?? makeStarterTopics(scopeKey);
    const updated = updater(current);
    setTopicsByScope((prev) => ({ ...prev, [scopeKey]: updated }));
    persistScope(updated, checkedOutcomes);
  }

  function toggleOutcome(outcomeId: string, isChecked: boolean) {
    const nextChecked = { ...checkedOutcomes, [outcomeId]: isChecked };
    setCheckedOutcomes(nextChecked);
    persistScope(topics, nextChecked);
  }

  function handleLevelChange(nextLevel: Qualification) {
    setLevel(nextLevel);
    const first = SUBJECTS.filter((s) => s.level === nextLevel)[0];
    if (first) {
      setSubjectCode(first.code);
      setPaperId(first.papers[0].id);
    }
    setSelectedTopicId('');
    setSelectedSubtopic('ALL');
  }

  function handleSubjectChange(nextCode: string) {
    setSubjectCode(nextCode);
    const next = subjectsForLevel.find((s) => s.code === nextCode);
    if (next) setPaperId(next.papers[0].id);
    setSelectedTopicId('');
    setSelectedSubtopic('ALL');
  }

  function handleAddTopic() {
    const title = newTopicTitle.trim();
    if (!title) return;
    const id = `${scopeKey}:topic-${Date.now()}`;
    updateScopeTopics((c) => [...c, { id, title, outcomes: [] }]);
    setSelectedTopicId(id);
    setSelectedSubtopic('ALL');
    setNewTopicTitle('');
  }

  function handleDeleteSelectedTopic() {
  if (!window.confirm('Are you sure you want to delete this topic and its outcomes?')) {
    return;
  }
    if (!activeTopic) return;
    updateScopeTopics((c) => c.filter((t) => t.id !== activeTopic.id));
    setSelectedTopicId('');
    setSelectedSubtopic('ALL');
  }

  function handleAddOutcome() {
    if (!activeTopic) return;
    const subtopic = newSubtopic.trim();
    const text = newOutcomeText.trim();
    if (!subtopic || !text) return;
    const item: OutcomeItem = {
      id: `${scopeKey}:lo-${Date.now()}`,
      subtopic,
      tier: newTier,
      text,
    };
    updateScopeTopics((c) =>
      c.map((t) =>
        t.id === activeTopic.id
          ? { ...t, outcomes: [...t.outcomes, item] }
          : t
      )
    );
    setNewOutcomeText('');
  }

  function handleDeleteOutcome(outcomeId: string) {
  if (!window.confirm(`Are you sure you want to delete outcome ${outcomeId}?`)) {
    return;
  }
    if (!activeTopic) return;
    updateScopeTopics((c) =>
      c.map((t) =>
        t.id === activeTopic.id
          ? { ...t, outcomes: t.outcomes.filter((o) => o.id !== outcomeId) }
          : t
      )
    );
  }

  const activeKey =
    activeSubject && activePaper
      ? paperStorageKey(level, activeSubject.code, activePaper.id)
      : '';

  return (
    <div className={
      'min-h-screen transition-colors duration-300 ' +
      (activeSection === 'heatmap'
        ? 'bg-blue-50'
        : activeSection === 'outcomes'
          ? 'bg-emerald-50'
          : activeSection === 'questions'
            ? 'bg-indigo-50'
            : activeSection === 'worksheets'
              ? 'bg-sky-50'
              : 'bg-slate-50')
    }>
    <main className="mx-auto max-w-5xl space-y-6 p-6 tabular-nums">
      <div className="space-y-6 print:hidden">
      <header className="cme-callout flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
        <div className="space-y-1">
          <h1>Cambridge Made Easy Portal</h1>
          {isAdmin ? (
            <p className="text-[13.6px] text-blue-900/80">
              Isolated storage key: <code>{activeKey}</code>
            </p>
          ) : (
            <p className="text-[13.6px] text-slate-600">
              Personalised KS3, IGCSE &amp; AS/A Level Revision Workspace
            </p>
          )}
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-[13.6px] font-semibold uppercase tracking-[0.04em] ${
            syncLabel === 'Saved'
              ? 'cme-mastered'
              : 'border-blue-200 bg-white text-blue-800'
          }`}
        >
          {syncLabel}
        </span>
      </header>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block space-y-1">
          <span className="text-[13.6px] font-medium text-slate-700">
            Qualification / Year
          </span>
          <select
            value={level}
            onChange={(e) => handleLevelChange(e.target.value as Qualification)}
            className="w-full rounded-lg border border-blue-200 bg-white p-2 text-slate-900 focus:border-indigo-600 focus:outline-none"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-[13.6px] font-medium text-slate-700">Subject</span>
          <select
            value={activeSubject?.code ?? ''}
            onChange={(e) => handleSubjectChange(e.target.value)}
            className="w-full rounded-lg border border-blue-200 bg-white p-2 text-slate-900 focus:border-indigo-600 focus:outline-none"
          >
            {subjectsForLevel.map((s) => (
              <option key={s.level + '-' + s.code} value={s.code}>
                {s.code} - {s.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-[13.6px] font-medium text-slate-700">Topic</span>
          <select
            value={activeTopic?.id ?? ''}
            onChange={(e) => {
              setSelectedTopicId(e.target.value);
              setSelectedSubtopic('ALL');
            }}
            className="w-full rounded-lg border border-blue-200 bg-white p-2 text-slate-900 focus:border-indigo-600 focus:outline-none"
          >
            {topics.length === 0 ? (
              <option value="">No topics yet</option>
            ) : (
              topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))
            )}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-[13.6px] font-medium text-slate-700">Subtopic</span>
          <select
            value={selectedSubtopic}
            onChange={(e) => setSelectedSubtopic(e.target.value)}
            className="w-full rounded-lg border border-blue-200 bg-white p-2 text-slate-900 focus:border-indigo-600 focus:outline-none"
          >
            <option value="ALL">All subtopics</option>
            {subtopics.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </label>
      </section>

        <TrialTimerBanner />
        {/* PORTAL_4_DASHBOARD */}
        {/* ROLE_AWARE_DASHBOARD */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13.6px]">
          <div>
            {isParent && (
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700">
                Parent / Teacher view (read-only)
              </span>
            )}
          </div>
          <a
            href="/"
            className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-600 transition hover:border-[#4f46e5] hover:text-[#4f46e5]"
          >
            Home
          </a>
        </div>
        <div className={'grid grid-cols-2 gap-2 ' + (isAdmin ? 'sm:grid-cols-5' : isParent ? 'sm:grid-cols-2' : 'sm:grid-cols-4')}>
          <button
            type="button"
            onClick={() => setActiveSection('heatmap')}
            className={'rounded-xl border p-3 text-left transition ' + (activeSection === 'heatmap' ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50')}
          >
            <div className="text-[13.6px] font-semibold uppercase tracking-wide">Heatmap</div>
            <div className="mt-0.5 text-[13.6px] opacity-80">{isParent ? 'Read-only report' : 'Mastery & tier'}</div>
          </button>
          {!isParent && (
            <button
              type="button"
              onClick={() => setActiveSection('outcomes')}
              className={'rounded-xl border p-3 text-left transition ' + (activeSection === 'outcomes' ? 'border-indigo-600 bg-indigo-50 text-indigo-900' : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50')}
            >
              <div className="text-[13.6px] font-semibold uppercase tracking-wide">01 · Outcomes</div>
              <div className="mt-0.5 text-[13.6px] opacity-80">Concepts &amp; LOs</div>
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveSection('questions')}
              className={'rounded-xl border p-3 text-left transition ' + (activeSection === 'questions' ? 'border-amber-600 bg-amber-50 text-amber-950' : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50')}
            >
              <div className="text-[13.6px] font-semibold uppercase tracking-wide">02 · Paper Bank</div>
              <div className="mt-0.5 text-[13.6px] opacity-80">Papers &amp; MS</div>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveSection('worksheets')}
            className={'rounded-xl border p-3 text-left transition ' + (activeSection === 'worksheets' ? 'border-sky-600 bg-sky-50 text-sky-900' : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50')}
          >
            <div className="text-[13.6px] font-semibold uppercase tracking-wide">03 · Worksheets</div>
            <div className="mt-0.5 text-[13.6px] opacity-80">{isParent ? 'Session report' : 'PDF runner'}</div>
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveSection('all')}
              className={'rounded-xl border p-3 text-left transition ' + (activeSection === 'all' ? 'border-[#4f46e5] bg-[#eff6ff] text-[#4f46e5]' : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50')}
            >
              <div className="text-[13.6px] font-semibold uppercase tracking-wide">Show All</div>
              <div className="mt-0.5 text-[13.6px] opacity-80">Stacked view</div>
            </button>
          )}
        </div>

        {/* PORTAL_SECTION_PREVIEW */}
        <div className="rounded-xl bg-white/85 px-4 py-3 text-[13.6px] text-slate-700">
          {activeSection === null && (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-5 shadow-xs">
    <div className="max-w-2xl space-y-1">
      <p className="text-[12px] font-semibold text-[#4f46e5]">Welcome back</p>
      <h2 className="text-xl font-bold text-slate-900 tracking-tight">
        Choose a revision mode for {activeSubject?.code ?? '0580'}
      </h2>
      <p className="text-[13.6px] text-slate-600">
        Pick any card below to jump straight into your workspace. Timer runs continuously once started (logging out does not pause it).
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <button
        type="button"
        onClick={() => setActiveSection('heatmap')}
        className="text-left rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 hover:border-emerald-400 transition-colors"
      >
        <p className="text-[13.6px] font-semibold text-emerald-950">Heatmap &amp; Diagnostic</p>
        <p className="text-[12.5px] text-emerald-900/80 mt-1">
          {isParent ? 'Read-only report & learner lookup.' : 'Review mastered vs weak outcomes and priority queue.'}
        </p>
      </button>

      {!isParent && (
        <button
          type="button"
          onClick={() => setActiveSection('outcomes')}
          className="text-left rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 hover:border-indigo-400 transition-colors"
        >
          <p className="text-[13.6px] font-semibold text-indigo-950">01 · Outcomes</p>
          <p className="text-[12.5px] text-indigo-900/80 mt-1">Explore Quick Check, Mindmap, Notes, and Comics.</p>
        </button>
      )}

      {!isParent && (
        <button
          type="button"
          onClick={() => setActiveSection('questions')}
          className="text-left rounded-xl border border-amber-200 bg-amber-50/70 p-4 hover:border-amber-400 transition-colors"
        >
          <p className="text-[13.6px] font-semibold text-amber-950">02 · Paper Bank</p>
          <p className="text-[12.5px] text-amber-900/80 mt-1">Isolated Paper 1–6 packs and stored mark schemes.</p>
        </button>
      )}

      <button
        type="button"
        onClick={() => setActiveSection('worksheets')}
        className="text-left rounded-xl border border-sky-200 bg-sky-50/70 p-4 hover:border-sky-400 transition-colors"
      >
        <p className="text-[13.6px] font-semibold text-sky-950">03 · Worksheets</p>
        <p className="text-[12.5px] text-sky-900/80 mt-1">
          {isParent ? 'View session report.' : 'Attempt-gated practice with symbol bar and PDF report.'}
        </p>
      </button>
    </div>
  </div>
)}
          {activeSection === 'heatmap' && (
            <div>
              <p className="font-semibold text-[#4f46e5]">Below: Heatmap, Mastery Check &amp; Diagnostic Report</p>
              <p className="mt-0.5 text-slate-600">Scrollable learning outcomes (Mark Mastered, Partially Mastered, Uncheck), Core/Extended tier toggle, subtopic heatmap tiles, and live strengths, weaknesses, and study strategies.</p>
            </div>
          )}
          {activeSection === 'outcomes' && (
            <div>
              <p className="font-semibold text-[#4f46e5]">Below: 01 · Concepts &amp; Learning Outcomes</p>
              <p className="mt-0.5 text-slate-600">Pick subtopics from the dropdown and click Explore Concept for Quick Check, Mindmap & Preview, Interactive Notes, and downloadable Concept Comics.</p>
            </div>
          )}
          {activeSection === 'questions' && (
            <div>
              <p className="font-semibold text-[#4f46e5]">Below: 02 · Isolated Paper Question Bank</p>
              <p className="mt-0.5 text-slate-600">Paste --- pipe-separated MCQ or structured questions saved under the active paper key without mixing papers.</p>
            </div>
          )}
          {activeSection === 'worksheets' && (
            <div>
              <p className="font-semibold text-[#4f46e5]">Below: 03 · Topical PDF Worksheet &amp; Session Report</p>
              <p className="mt-0.5 text-slate-600">Upload topical PDFs (up to 15 pages / 20 MB), use the 5-tab Cambridge symbol bar, attempt-gated answers, 10-question checkpoints, and print-only report.</p>
            </div>
          )}
          {activeSection === 'all' && (
            <div>
              <p className="font-semibold text-[#4f46e5]">Below: All Sections Stacked</p>
              <p className="mt-0.5 text-slate-600">Displays Heatmap + Diagnostic Report, 01 Outcomes, 02 Paper Bank, and 03 Topical Worksheets together on one page.</p>
            </div>
          )}
        </div>
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3 shadow-2xs"><div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3 shadow-2xs">{(activeSection === 'all' || activeSection === 'heatmap') && (
<>{isParent && (<div className="mb-5"><ParentStudentLookup /></div>)}<ConfidenceHeatmap
            readOnly={isParent}
            selectedTier={selectedTier}
            onTierChange={setSelectedTier} topics={topics} activeTopicId={activeTopic?.id ?? ''} selectedSubtopic={selectedSubtopic} checkedOutcomes={checkedOutcomes} onSelectSubtopic={(topicId, sub) => { setSelectedTopicId(topicId); setSelectedSubtopic(sub); }} onMarkMastered={(outcomeId, checked) => toggleOutcome(outcomeId, checked)} /></>
)}</div></div>
      {(activeSection === 'all' || activeSection === 'outcomes') && (
<section className="space-y-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2>01 - Concepts &amp; Learning Outcomes</h2>
          
        </div>

        

        


        <div className="space-y-2.5 border-t border-blue-100 pt-4">
          {visibleOutcomes.length === 0 ? (
            <p className="text-slate-500">
              No learning outcomes in this selection yet.
            </p>
          ) : (
            visibleOutcomes.map((item) => {
              const isDone = Boolean(checkedOutcomes[item.id]);
              const rowClass = isDone
                ? 'flex items-start justify-between gap-3 rounded-lg border p-3.5 transition cme-mastered'
                : 'flex items-start justify-between gap-3 rounded-lg border p-3.5 transition border-blue-100 bg-white hover:border-blue-200';
              const badgeClass =
                item.tier === 'Core'
                  ? 'rounded border px-2 py-0.5 cme-badge-core'
                  : 'rounded border px-2 py-0.5 border-indigo-200 bg-indigo-50 text-[13.6px] font-semibold uppercase tracking-wider text-indigo-700';
              return (
                <div key={item.id} className={rowClass}>
                  <label className="flex flex-1 cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={(e) => toggleOutcome(item.id, e.target.checked)}
                      className="mt-1.5 h-4 w-4 accent-emerald-600"
                    />
                    <div className="space-y-1">
                      <h3 className="flex flex-wrap items-center gap-2">
                        <span>{item.subtopic}</span>
                        <span className={badgeClass}>{item.tier}</span>
                      </h3>
                      <p className={isDone ? 'text-emerald-900' : 'text-slate-700'}>
                        {item.text}
                      </p>
                      <OutcomeDrawer isAdmin={isAdmin} scopeKey={scopeKey} outcomeId={item.id} subtopic={item.subtopic} tier={item.tier} outcomeText={item.text} isMastered={isDone} onMarkMastered={(checked) => toggleOutcome(item.id, checked)} />
                    </div>
                  </label>
                  
                </div>
              );
            })
          )}
        </div>
      </section>
)}
      {activePaper && activeKey && (activeSection === 'all' || activeSection === 'questions') && (
        <PaperBulkImporter
          isAdmin={isAdmin}
          paperKey={activeKey}
          paperLabel={activePaper.label}
          paperKind={activePaper.kind}
          papers={activeSubject?.papers ?? []}
          activePaperId={activePaper.id}
          onSelectPaper={setPaperId}
          selectedSubtopic={selectedSubtopic}
          subtopics={subtopics}
        />
      )}
      </div>
      {activePaper && activeKey && (activeSection === 'all' || activeSection === 'worksheets') && (
        <TopicalWorksheetRunner
          isAdmin={isAdmin}
          paperKey={
            activeKey +
            (activeTopic ? ':' + activeTopic.id : '') +
            (selectedSubtopic !== 'ALL' ? ':' + selectedSubtopic : '')
          }
          paperLabel={
            activePaper.label +
            (selectedSubtopic !== 'ALL' ? ' · ' + selectedSubtopic : '')
          }
          papers={activeSubject?.papers ?? []}
          activePaperId={activePaper.id}
          onSelectPaper={setPaperId}
        />
      )}
    </main>
    </div>
  );
}
