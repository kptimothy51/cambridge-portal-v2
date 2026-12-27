'use client';

import { useState } from 'react';

interface CarbonProcess {
  id: string;
  label: string;
  direction: 'to-air' | 'from-air';
}

const CARBON_PROCESSES: CarbonProcess[] = [
  { id: 'photo', label: 'Photosynthesis', direction: 'from-air' },
  { id: 'resp', label: 'Respiration', direction: 'to-air' },
  { id: 'comb', label: 'Combustion', direction: 'to-air' },
  { id: 'decomp', label: 'Decomposition', direction: 'to-air' },
];

function MantleConvectionWidget() {
  const [heat, setHeat] = useState<number>(60);
  const driftPx = Math.round((heat - 20) * 0.28);
  const arrowStroke = heat >= 70 ? '#4f46e5' : '#2563eb';
  const coreGlow = heat >= 70 ? '#fb923c' : '#fdba74';

  return (
    <div className="space-y-3 rounded-xl border border-blue-200 border-b-4 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13.6px] font-semibold uppercase tracking-wider text-indigo-700">
          Interactive Diagram · 9ESp.01 Mantle Convection
        </span>
        <span className="rounded-full border border-blue-200 bg-sky-50 px-2.5 py-0.5 font-mono text-[13.6px] font-semibold text-blue-800">
          Heat: {heat}%
        </span>
      </div>

      <svg
        viewBox="0 0 360 155"
        className="w-full rounded-lg border border-blue-100 bg-sky-50/50"
        role="img"
        aria-label="Mantle convection currents moving two tectonic plates apart"
      >
        <rect
          x={52 - driftPx}
          y="22"
          width="116"
          height="16"
          rx="4"
          fill="#4f46e5"
        />
        <rect
          x={192 + driftPx}
          y="22"
          width="116"
          height="16"
          rx="4"
          fill="#4f46e5"
        />
        <text
          x={110 - driftPx}
          y="15"
          textAnchor="middle"
          fontSize="10"
          fill="#1e293b"
          fontWeight="600"
        >
          Left Plate
        </text>
        <text
          x={250 + driftPx}
          y="15"
          textAnchor="middle"
          fontSize="10"
          fill="#1e293b"
          fontWeight="600"
        >
          Right Plate
        </text>

        <path
          d="M 170 116 L 170 50 L 76 50 L 76 112"
          fill="none"
          stroke={arrowStroke}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon points="170,44 164,54 176,54" fill={arrowStroke} />
        <polygon points="76,118 70,108 82,108" fill={arrowStroke} />

        <path
          d="M 190 116 L 190 50 L 284 50 L 284 112"
          fill="none"
          stroke={arrowStroke}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon points="190,44 184,54 196,54" fill={arrowStroke} />
        <polygon points="284,118 278,108 290,108" fill={arrowStroke} />

        <rect x="0" y="124" width="360" height="31" fill={coreGlow} />
        <text
          x="180"
          y="143"
          textAnchor="middle"
          fontSize="11"
          fill="#7c2d12"
          fontWeight="700"
        >
          Deep Mantle Heat Source (hot rock rises, cools, sinks)
        </text>
      </svg>

      <label className="block space-y-1 text-[13.6px] font-medium text-slate-700">
        <span>Adjust mantle heat to move the plates:</span>
        <input
          type="range"
          min={20}
          max={100}
          value={heat}
          onChange={(e) => setHeat(Number(e.target.value))}
          className="w-full accent-indigo-600"
        />
      </label>
    </div>
  );
}

function CarbonCycleSorterWidget({
  onAllCorrect,
}: {
  onAllCorrect?: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Record<string, 'to-air' | 'from-air'>>(
    {}
  );

  const unplaced = CARBON_PROCESSES.filter((p) => !placed[p.id]);
  const correctCount = CARBON_PROCESSES.filter(
    (p) => placed[p.id] === p.direction
  ).length;

  function placeInto(bucket: 'to-air' | 'from-air') {
    if (!selectedId) return;
    const next = { ...placed, [selectedId]: bucket };
    setPlaced(next);
    setSelectedId(null);

    const nextCorrect = CARBON_PROCESSES.filter(
      (p) => next[p.id] === p.direction
    ).length;
    if (nextCorrect === CARBON_PROCESSES.length && onAllCorrect) {
      onAllCorrect();
    }
  }

  function resetSorter() {
    setPlaced({});
    setSelectedId(null);
  }

  return (
    <div className="space-y-3 rounded-xl border border-blue-200 border-b-4 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13.6px] font-semibold uppercase tracking-wider text-indigo-700">
          Interactive Sorter · 9ESc.01 Carbon Cycle
        </span>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[13.6px] font-semibold text-emerald-800">
          {correctCount}/{CARBON_PROCESSES.length} Sorted
        </span>
      </div>

      <svg
        viewBox="0 0 360 66"
        className="w-full rounded-lg border border-blue-100 bg-sky-50/50"
        role="img"
        aria-label="Carbon dioxide exchange between atmosphere and living organisms"
      >
        <rect x="14" y="14" width="122" height="38" rx="10" fill="#dbeafe" stroke="#93c5fd" />
        <text x="75" y="37" textAnchor="middle" fontSize="11" fill="#1e3a8a" fontWeight="700">
          Atmosphere CO2
        </text>

        <path d="M 144 26 L 214 26" stroke="#4f46e5" strokeWidth="2.5" />
        <polygon points="218,26 210,21 210,31" fill="#4f46e5" />

        <path d="M 216 42 L 146 42" stroke="#059669" strokeWidth="2.5" />
        <polygon points="142,42 150,37 150,47" fill="#059669" />

        <rect x="224" y="14" width="122" height="38" rx="10" fill="#d1fae5" stroke="#6ee7b7" />
        <text x="285" y="37" textAnchor="middle" fontSize="11" fill="#065f46" fontWeight="700">
          Plants &amp; Fuel
        </text>
      </svg>

      {unplaced.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {unplaced.map((item) => {
            const active = selectedId === item.id;
            const chipClass = active
              ? 'rounded-full border border-indigo-600 bg-indigo-600 px-3 py-1 text-[13.6px] font-semibold text-white'
              : 'rounded-full border border-blue-200 bg-sky-50 px-3 py-1 text-[13.6px] font-semibold text-slate-800 hover:bg-blue-50';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={chipClass}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {(
          [
            ['from-air', 'Removes CO2 from air'],
            ['to-air', 'Releases CO2 to air'],
          ] as const
        ).map(([bucket, heading]) => {
          const items = CARBON_PROCESSES.filter((p) => placed[p.id] === bucket);
          return (
            <button
              key={bucket}
              type="button"
              onClick={() => placeInto(bucket)}
              className="space-y-1.5 rounded-xl border border-blue-200 bg-sky-50/40 p-3 text-left transition hover:border-indigo-400"
            >
              <span className="block text-[13.6px] font-semibold text-slate-700">
                {heading}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {items.map((it) => {
                  const isRight = it.direction === bucket;
                  const tagClass = isRight
                    ? 'cme-mastered rounded-full border px-2.5 py-0.5 text-[13.6px] font-semibold'
                    : 'rounded-full border border-rose-300 bg-rose-50 px-2.5 py-0.5 text-[13.6px] font-semibold text-rose-700';
                  return (
                    <span key={it.id} className={tagClass}>
                      {it.label}
                    </span>
                  );
                })}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 text-[13.6px] text-slate-600">
        <span>
          {selectedId
            ? 'Tap one of the two boxes above to place it.'
            : 'Tap a process pill, then tap its matching box.'}
        </span>
        <button
          type="button"
          onClick={resetSorter}
          className="rounded border border-blue-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-sky-50"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export default function ConceptVisuals({
  outcomeText,
  onAllCorrect,
}: {
  outcomeText: string;
  onAllCorrect?: () => void;
}) {
  if (outcomeText.includes('9ESp.01')) {
    return <MantleConvectionWidget />;
  }
  if (outcomeText.includes('9ESc.01')) {
    return <CarbonCycleSorterWidget onAllCorrect={onAllCorrect} />;
  }
  return null;
}
