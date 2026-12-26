'use client';

import { useMemo, useState } from 'react';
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

const SEED_BY_SCOPE: Record<string, TopicItem[]> = {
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
    'year-7:0862': YEAR_7_0862_TOPICS,
  'year-8:0862': YEAR_8_0862_TOPICS,
  'year-9:0862': YEAR_9_0862_TOPICS,
    'year-7:0893': YEAR_7_0893_TOPICS,
  'year-8:0893': YEAR_8_0893_TOPICS,
  'year-9:0893': YEAR_9_0893_TOPICS,


};

function makeStarterTopics(scopeKey: string): TopicItem[] {
  if (SEED_BY_SCOPE[scopeKey]) {
    return SEED_BY_SCOPE[scopeKey];
  }
  return [
    {
      id: `${scopeKey}:topic-1`,
      title: 'Topic 1 · Foundations',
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
  const topics = topicsByScope[scopeKey] ?? makeStarterTopics(scopeKey);

  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const activeTopic =
    topics.find((t) => t.id === selectedTopicId) ?? topics[0] ?? null;

  const subtopics = useMemo(() => {
    if (!activeTopic) return [];
    return Array.from(new Set(activeTopic.outcomes.map((o) => o.subtopic)));
  }, [activeTopic]);

  const [selectedSubtopic, setSelectedSubtopic] = useState<string>('ALL');
  const visibleOutcomes = useMemo(() => {
    if (!activeTopic) return [];
    if (selectedSubtopic === 'ALL') return activeTopic.outcomes;
    return activeTopic.outcomes.filter((o) => o.subtopic === selectedSubtopic);
  }, [activeTopic, selectedSubtopic]);

  const [checkedOutcomes, setCheckedOutcomes] = useState<Record<string, boolean>>({});
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newSubtopic, setNewSubtopic] = useState('');
  const [newTier, setNewTier] = useState<Tier>('Core');
  const [newOutcomeText, setNewOutcomeText] = useState('');

  function updateScopeTopics(updater: (current: TopicItem[]) => TopicItem[]) {
    setTopicsByScope((prev) => {
      const current = prev[scopeKey] ?? makeStarterTopics(scopeKey);
      return { ...prev, [scopeKey]: updater(current) };
    });
  }

  function handleLevelChange(nextLevel: Qualification) {
    setLevel(nextLevel);
    const nextSubjects = SUBJECTS.filter((s) => s.level === nextLevel);
    const firstSubject = nextSubjects[0];
    if (firstSubject) {
      setSubjectCode(firstSubject.code);
      setPaperId(firstSubject.papers[0].id);
    }
    setSelectedTopicId('');
    setSelectedSubtopic('ALL');
  }

  function handleSubjectChange(nextCode: string) {
    setSubjectCode(nextCode);
    const nextSubject = subjectsForLevel.find((s) => s.code === nextCode);
    if (nextSubject) {
      setPaperId(nextSubject.papers[0].id);
    }
    setSelectedTopicId('');
    setSelectedSubtopic('ALL');
  }

  function handleAddTopic() {
    const title = newTopicTitle.trim();
    if (!title) return;
    const id = `${scopeKey}:topic-${Date.now()}`;
    updateScopeTopics((current) => [...current, { id, title, outcomes: [] }]);
    setSelectedTopicId(id);
    setSelectedSubtopic('ALL');
    setNewTopicTitle('');
  }

  function handleDeleteSelectedTopic() {
    if (!activeTopic) return;
    updateScopeTopics((current) =>
      current.filter((t) => t.id !== activeTopic.id)
    );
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

    updateScopeTopics((current) =>
      current.map((t) =>
        t.id === activeTopic.id
          ? { ...t, outcomes: [...t.outcomes, item] }
          : t
      )
    );
    setNewOutcomeText('');
  }

  function handleDeleteOutcome(outcomeId: string) {
    if (!activeTopic) return;
    updateScopeTopics((current) =>
      current.map((t) =>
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
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Cambridge Made Easy Portal</h1>
        <p className="text-sm text-gray-600">
          Isolated storage key: <code className="font-mono">{activeKey}</code>
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block space-y-1">
          <span className="text-sm font-medium">Qualification / Year</span>
          <select
            value={level}
            onChange={(e) => handleLevelChange(e.target.value as Qualification)}
            className="w-full rounded border bg-white p-2 text-black"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium">Subject</span>
          <select
            value={activeSubject?.code ?? ''}
            onChange={(e) => handleSubjectChange(e.target.value)}
            className="w-full rounded border bg-white p-2 text-black"
          >
            {subjectsForLevel.map((subj) => (
              <option key={`${subj.level}-${subj.code}`} value={subj.code}>
                {subj.code} — {subj.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium">Topic</span>
          <select
            value={activeTopic?.id ?? ''}
            onChange={(e) => {
              setSelectedTopicId(e.target.value);
              setSelectedSubtopic('ALL');
            }}
            className="w-full rounded border bg-white p-2 text-black"
          >
            {topics.length === 0 ? (
              <option value="">No topics yet</option>
            ) : (
              topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.title}
                </option>
              ))
            )}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium">Subtopic</span>
          <select
            value={selectedSubtopic}
            onChange={(e) => setSelectedSubtopic(e.target.value)}
            className="w-full rounded border bg-white p-2 text-black"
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

      <nav className="flex flex-wrap gap-2 border-b pb-3">
        {activeSubject?.papers.map((paper) => {
          const isActive = paper.id === activePaper?.id;
          return (
            <button
              key={paper.id}
              type="button"
              onClick={() => setPaperId(paper.id)}
              className={`rounded border px-3 py-1.5 text-sm font-medium ${
                isActive
                  ? 'border-black bg-black text-white'
                  : 'border-gray-300 bg-white text-black'
              }`}
            >
              {paper.label}
            </button>
          );
        })}
      </nav>

      <section className="space-y-4 rounded border p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">
            01 · Concepts &amp; Learning Outcomes
          </h2>
          <button
            type="button"
            onClick={handleDeleteSelectedTopic}
            disabled={!activeTopic}
          >
            Delete Selected Topic
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <input type="text" value={newTopicTitle} onChange={(e) => setNewTopicTitle(e.target.value)} placeholder="New topic name" className="min-w-64 flex-1 rounded border bg-white p-2 text-sm text-black" />
          <button type="button" onClick={handleAddTopic} className="rounded bg-black px-3 py-2 text-sm font-medium text-white">+ Add Topic</button>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
          <input type="text" value={newSubtopic} onChange={(e) => setNewSubtopic(e.target.value)} placeholder="Subtopic (e.g. 1.1 Microscopy)" className="rounded border bg-white p-2 text-sm text-black" />
          <select value={newTier} onChange={(e) => setNewTier(e.target.value as Tier)} className="rounded border bg-white p-2 text-sm text-black">
            <option value="Core">Core</option>
            <option value="Supplement">Supplement</option>
          </select>
          <input type="text" value={newOutcomeText} onChange={(e) => setNewOutcomeText(e.target.value)} placeholder="Learning outcome text" className="rounded border bg-white p-2 text-sm text-black sm:col-span-2" />
        </div>
        <button type="button" onClick={handleAddOutcome} disabled={!activeTopic} className="rounded bg-black px-3 py-2 text-sm font-medium text-white disabled:opacity-40">+ Add Subtopic / Learning Outcome</button>
        <div className="space-y-2 border-t pt-3">
          {visibleOutcomes.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-3 rounded border p-2.5">
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" checked={Boolean(checkedOutcomes[item.id])} onChange={(e) => setCheckedOutcomes((prev) => ({ ...prev, [item.id]: e.target.checked }))} className="mt-1" />
                <span><strong>{item.subtopic}</strong> ({item.tier}): {item.text}</span>
              </label>
              <button type="button" onClick={() => handleDeleteOutcome(item.id)} className="shrink-0 rounded border border-red-200 px-2 py-0.5 text-xs text-red-700">Delete</button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
