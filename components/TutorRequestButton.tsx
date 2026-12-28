'use client';

import { useEffect, useRef, useState } from 'react';

export interface TutorSyllabusOption {
  code: string;
  label: string;
  level: 'KS3' | 'IGCSE' | 'AS & A Level';
}

export const TUTOR_SYLLABUSES: TutorSyllabusOption[] = [
  { code: '0862', label: 'Lower Secondary Mathematics (0862)', level: 'KS3' },
  { code: '0893', label: 'Lower Secondary Science (0893)', level: 'KS3' },
  { code: '0580', label: 'IGCSE Mathematics (0580)', level: 'IGCSE' },
  { code: '0610', label: 'IGCSE Biology (0610)', level: 'IGCSE' },
  { code: '0620', label: 'IGCSE Chemistry (0620)', level: 'IGCSE' },
  { code: '0625', label: 'IGCSE Physics (0625)', level: 'IGCSE' },
  { code: '9700', label: 'AS & A Level Biology (9700)', level: 'AS & A Level' },
  { code: '9701', label: 'AS & A Level Chemistry (9701)', level: 'AS & A Level' },
  { code: '9702', label: 'AS & A Level Physics (9702)', level: 'AS & A Level' },
  { code: '9709', label: 'AS & A Level Mathematics (9709)', level: 'AS & A Level' },
];

const GOOGLE_FORM_BASE_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScFrbfKGpINAWdfDx3Tu38cxtT5fkesDESs6bZjliAUMa5EoQ/viewform';

const SYLLABUS_ENTRY_ID = '';

interface TutorRequestButtonProps {
  defaultSyllabusCode?: string;
  variant?: 'hero' | 'topbar';
  label?: string;
}

function buildFormUrl(syllabusLabel: string): string {
  try {
    const url = new URL(GOOGLE_FORM_BASE_URL);
    if (SYLLABUS_ENTRY_ID) {
      url.searchParams.set(SYLLABUS_ENTRY_ID, syllabusLabel);
    }
    return url.toString();
  } catch {
    return GOOGLE_FORM_BASE_URL;
  }
}

export default function TutorRequestButton({
  defaultSyllabusCode = '0580',
  variant = 'topbar',
  label = 'Request tutor',
}: TutorRequestButtonProps) {
  const initial =
    TUTOR_SYLLABUSES.find((s) => s.code === defaultSyllabusCode) ??
    TUTOR_SYLLABUSES[2];

  const [open, setOpen] = useState(false);
  const [selectedCode, setSelectedCode] = useState(initial.code);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedCode(initial.code);
  }, [initial.code]);

  useEffect(() => {
    if (!open) return;
    function handleOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const activeSyllabus =
    TUTOR_SYLLABUSES.find((s) => s.code === selectedCode) ?? initial;
  const formUrl = buildFormUrl(activeSyllabus.label);

  const triggerClass =
    variant === 'hero'
      ? 'inline-flex items-center justify-center rounded-xl border border-indigo-200 bg-[#eff6ff] px-4 py-2.5 font-medium text-[#4f46e5] hover:bg-indigo-100'
      : 'inline-flex items-center justify-center rounded-lg border border-indigo-200 bg-[#eff6ff] px-3 py-1.5 font-medium text-[#4f46e5] hover:bg-indigo-100';

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={triggerClass}
      >
        {label}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Request a private online tutor"
          className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 text-left text-slate-900 shadow-lg"
        >
          <p className="font-semibold text-slate-900">
            Private online tutor
          </p>
          <p className="mt-0.5 text-slate-600">
            Choose your syllabus to open the request form.
          </p>

          <label className="mt-3 flex flex-col gap-1">
            <span className="font-medium text-slate-700">Syllabus</span>
            <select
              value={selectedCode}
              onChange={(e) => setSelectedCode(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900"
            >
              {(['KS3', 'IGCSE', 'AS & A Level'] as const).map((group) => (
                <optgroup key={group} label={group}>
                  {TUTOR_SYLLABUSES.filter((s) => s.level === group).map(
                    (item) => (
                      <option key={item.code} value={item.code}>
                        {item.label}
                      </option>
                    )
                  )}
                </optgroup>
              ))}
            </select>
          </label>

          <a
            href={formUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-[#4f46e5] px-3 py-2 font-medium text-white hover:bg-indigo-700"
          >
            Open tutor request form
          </a>
        </div>
      ) : null}
    </div>
  );
}