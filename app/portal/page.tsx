'use client';

import { useMemo, useState } from 'react';
import {
  SUBJECTS,
  paperStorageKey,
  type PaperDef,
  type Qualification,
} from '@/lib/syllabus-config';

const LEVELS: Qualification[] = [
  'Year 7',
  'Year 8',
  'Year 9',
  'IGCSE',
  'AS Level',
  'A Level',
];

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

  const [checkedOutcomes, setCheckedOutcomes] = useState<Record<string, boolean>>({});

  function handleLevelChange(nextLevel: Qualification) {
    setLevel(nextLevel);
    const nextSubjects = SUBJECTS.filter((s) => s.level === nextLevel);
    const firstSubject = nextSubjects[0];
    if (firstSubject) {
      setSubjectCode(firstSubject.code);
      setPaperId(firstSubject.papers[0].id);
    }
  }

  function handleSubjectChange(nextCode: string) {
    setSubjectCode(nextCode);
    const nextSubject = subjectsForLevel.find((s) => s.code === nextCode);
    if (nextSubject) {
      setPaperId(nextSubject.papers[0].id);
    }
  }

  const activeKey =
    activeSubject && activePaper
      ? paperStorageKey(level, activeSubject.code, activePaper.id)
      : '';

  const sampleOutcomes = [
    { id: `${activeKey}:core-1`, tier: 'Core', text: 'Define key terms and recall core syllabus facts' },
    { id: `${activeKey}:supp-1`, tier: 'Supplement', text: 'Apply concepts to unfamiliar multi-step exam problems' },
  ];

  return (
    <main className="mx-auto max-w-5xl p-6 space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Cambridge Made Easy Portal</h1>
        <p className="text-sm text-gray-600">
          Isolated storage key: <code className="font-mono">{activeKey}</code>
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-sm font-medium">Qualification / Year</span>
          <select
            value={level}
            onChange={(e) => handleLevelChange(e.target.value as Qualification)}
            className="w-full rounded border p-2 bg-white text-black"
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
            className="w-full rounded border p-2 bg-white text-black"
          >
            {subjectsForLevel.map((subj) => (
              <option key={`${subj.level}-${subj.code}`} value={subj.code}>
                {subj.code} — {subj.name}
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
              className={`rounded px-3 py-1.5 text-sm font-medium border ${
                isActive
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-gray-300'
              }`}
            >
              {paper.label}
            </button>
          );
        })}
      </nav>

      <section className="rounded border p-4 space-y-3">
        <h2 className="text-lg font-semibold">01 · Concepts &amp; Outcomes</h2>
        {sampleOutcomes.map((item) => (
          <label key={item.id} className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(checkedOutcomes[item.id])}
              onChange={(e) =>
                setCheckedOutcomes((prev) => ({
                  ...prev,
                  [item.id]: e.target.checked,
                }))
              }
              className="mt-1"
            />
            <span>
              <strong>{item.tier}:</strong> {item.text}
            </span>
          </label>
        ))}
      </section>
    </main>
  );
}
