'use client';

import { useState } from 'react';
import Link from 'next/link';

type LevelKey = 'ks3' | 'igcse' | 'alevel';

interface LevelInfo {
  label: string;
  subtitle: string;
  items: string[];
  previewCode: string;
  previewTitle: string;
  previewFormula: string;
  previewNote: string;
}

const LEVEL_DATA: Record<LevelKey, LevelInfo> = {
  ks3: {
    label: 'KS3 (Years 7–9)',
    subtitle: 'Lower Secondary foundations with isolated progress per year and syllabus.',
    items: [
      '0862 · Lower Secondary Maths',
      '0893 · Lower Secondary Science',
      '9ESp.01 · Mantle convection',
      '9ESc.01 · Carbon cycle sorter',
      'Number, algebra & geometry',
      'Forces, energy & waves',
      'Cells, ecology & reactions',
      'Quick Check recall prompts',
    ],
    previewCode: '0893 · 9ESp.01',
    previewTitle: 'Mantle Convection & Plate Motion',
    previewFormula: 'Hot rock rises -> spreads -> cools -> sinks',
    previewNote: 'Built-in inline SVG visual paired with Explore Concept and My Notes.',
  },
  igcse: {
    label: 'IGCSE (Core & Extended)',
    subtitle: 'Switch between Core and Extended tiers so only matching outcomes appear.',
    items: [
      '0580 · Mathematics',
      '0610 · Biology',
      '0620 · Chemistry',
      '0625 · Physics',
      'Enzyme rate vs temperature',
      'Exo / endo reaction pathway',
      'Transverse wave v = f * lambda',
      'Quadratic graphs y = ax^2 + c',
    ],
    previewCode: '0625 · Extended',
    previewTitle: 'Transverse Wave Equation',
    previewFormula: 'v = f * lambda',
    previewNote: 'Core & Extended duplicate wording merges cleanly with i.e. (C1.1, E1.1).',
  },
  alevel: {
    label: 'AS & A Level',
    subtitle: 'Paper-isolated mastery tracking, bulk question banks, and PDF worksheets.',
    items: [
      '9700 · Biology',
      '9701 · Chemistry',
      '9702 · Physics',
      '9709 · Mathematics',
      'Paper-isolated storage keys',
      'Mark Mastered / Partially Mastered',
      'Live strengths & gap report',
      'Print-only session report',
    ],
    previewCode: '9709 · Paper 3',
    previewTitle: 'Subtopic Mastery & Diagnostic Report',
    previewFormula: 'Readiness = (Mastered + 0.5 * Partial) / Total',
    previewNote: 'Updates automatically across all 10 syllabuses with zero manual setup.',
  },
};

const HERO_CARDS = [
  {
    code: '9ESp.01',
    title: 'Mantle convection',
    expr: 'Thermal cycle',
    tilt: '-rotate-3',
    tone: 'border-slate-200 bg-white',
  },
  {
    code: '0610',
    title: 'Enzyme rate vs temp',
    expr: 'Optimum peak',
    tilt: '-rotate-1',
    tone: 'border-emerald-200 bg-[#ecfdf5]',
  },
  {
    code: '0580',
    title: 'Quadratic graph',
    expr: 'y = ax^2 + c',
    tilt: 'rotate-0',
    tone: 'border-indigo-200 bg-[#eff6ff]',
  },
  {
    code: '0620',
    title: 'Reaction pathway',
    expr: 'Exo vs Endo',
    tilt: 'rotate-1',
    tone: 'border-slate-200 bg-white',
  },
  {
    code: '0625',
    title: 'Transverse wave',
    expr: 'v = f * lambda',
    tilt: 'rotate-3',
    tone: 'border-indigo-200 bg-[#eff6ff]',
  },
];

export default function LandingShowcase() {
  const [level, setLevel] = useState<LevelKey>('igcse');
  const active = LEVEL_DATA[level];

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3 lg:grid-cols-5">
        {HERO_CARDS.map((card) => (
          <div
            key={card.code}
            className={
              'rounded-2xl border p-4 shadow-sm transition hover:rotate-0 ' +
              card.tone +
              ' ' +
              card.tilt
            }
          >
            <p className="font-mono font-semibold text-[#4f46e5]">{card.code}</p>
            <p className="mt-2 font-semibold text-slate-900">{card.title}</p>
            <div className="mt-4 rounded-xl border border-slate-200/80 bg-white px-3 py-4 text-center font-mono text-slate-800">
              {card.expr}
            </div>
          </div>
        ))}
      </div>

      <section
        id="syllabuses"
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6"
      >
        <div className="text-center space-y-2">
          <h2 className="font-bold text-slate-900">From KS3 to AS &amp; A Level</h2>
          <p className="mx-auto max-w-xl text-slate-600">{active.subtitle}</p>
          <div className="inline-flex flex-wrap justify-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
            {(['ks3', 'igcse', 'alevel'] as LevelKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setLevel(key)}
                className={
                  level === key
                    ? 'rounded-full bg-[#4f46e5] px-4 py-1.5 font-semibold text-white transition'
                    : 'rounded-full px-4 py-1.5 font-medium text-slate-600 transition hover:bg-white'
                }
              >
                {LEVEL_DATA[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <p className="font-semibold text-slate-900">Covered syllabuses &amp; visuals</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {active.items.map((item) => (
                <div
                  key={item}
                  className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-slate-700"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-[#eff6ff] p-6 space-y-3">
            <span className="inline-block rounded-full bg-white px-3 py-1 font-mono font-semibold text-[#4f46e5]">
              {active.previewCode}
            </span>
            <h3 className="font-bold text-slate-900">{active.previewTitle}</h3>
            <div className="rounded-xl border border-indigo-100 bg-white px-4 py-5 text-center font-mono text-slate-900">
              {active.previewFormula}
            </div>
            <p className="text-slate-600">{active.previewNote}</p>
            <Link
              href="/login?role=learner"
              className="inline-block font-semibold text-[#4f46e5] hover:underline"
            >
              Open inside the portal →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}