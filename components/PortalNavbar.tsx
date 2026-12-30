'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Atom,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  FileText,
  FlaskConical,
  Search,
  X,
} from 'lucide-react';
import { SEO_SYLLABUSES, type SeoSyllabus } from '@/lib/seo-syllabuses';

type ProgramMenuKey = 'KS3' | 'IGCSE' | 'AS Level' | 'A Level';
const PROGRAMS: ProgramMenuKey[] = ['KS3', 'IGCSE', 'AS Level', 'A Level'];

function getSubjects(program: ProgramMenuKey): SeoSyllabus[] {
  if (program === 'KS3') return SEO_SYLLABUSES.filter((s) => s.group === 'KS3');
  if (program === 'IGCSE') return SEO_SYLLABUSES.filter((s) => s.group === 'IGCSE');
  return SEO_SYLLABUSES.filter((s) => s.group === 'AS & A Level');
}

function getSubjectIcon(code: string) {
  if (code === '9709' || code === '0580' || code === '0862') return Calculator;
  if (code === '9700' || code === '0610') return Activity;
  if (code === '9701' || code === '0620') return FlaskConical;
  if (code === '9702' || code === '0625') return Atom;
  return BookOpen;
}

function getSubjectTint(code: string) {
  if (code === '9709' || code === '0580' || code === '0862') return 'bg-blue-50 text-[#0B5ED7]';
  if (code === '9700' || code === '0610') return 'bg-emerald-50 text-emerald-700';
  if (code === '9701' || code === '0620') return 'bg-sky-50 text-sky-700';
  if (code === '9702' || code === '0625') return 'bg-indigo-50 text-indigo-700';
  return 'bg-amber-50 text-amber-700';
}

export default function PortalNavbar() {
  const [openMenu, setOpenMenu] = useState<ProgramMenuKey | null>(null);
  const [hoveredCode, setHoveredCode] = useState<string>('9709');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const closeTimerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const menuSubjects = useMemo(() => (openMenu ? getSubjects(openMenu) : []), [openMenu]);
  const activeSubject = useMemo(
    () => menuSubjects.find((s) => s.code === hoveredCode) || menuSubjects[0] || null,
    [menuSubjects, hoveredCode]
  );

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEO_SYLLABUSES;
    return SEO_SYLLABUSES.filter(
      (s) =>
        s.code.includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.shortTitle.toLowerCase().includes(q) ||
        s.group.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (searchOpen) window.setTimeout(() => inputRef.current?.focus(), 40);
  }, [searchOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setSearchOpen(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function cancelClose() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function scheduleClose() {
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => setOpenMenu(null), 160);
  }

  function handleOpen(program: ProgramMenuKey) {
    cancelClose();
    setOpenMenu(program);
    const list = getSubjects(program);
    if (list.length > 0) setHoveredCode(list[0].code);
  }

  return (
    <header
      className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm"
      onMouseLeave={scheduleClose}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link
          href="/"
          onClick={() => setOpenMenu(null)}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B5ED7] text-[12px] font-extrabold tracking-tight text-white shadow-xs">
            CM
          </span>
          <span className="text-[15px] font-bold tracking-tight text-[#0F172A]">
            Cambridge Made Easy
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Programmes">
          {PROGRAMS.map((program) => {
            const isOpen = openMenu === program;
            return (
              <button
                key={program}
                type="button"
                onMouseEnter={() => handleOpen(program)}
                onClick={() => (isOpen ? setOpenMenu(null) : handleOpen(program))}
                aria-expanded={isOpen}
                className={
                  'flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-3.5 py-2 text-[13.5px] font-semibold transition-colors ' +
                  (isOpen
                    ? 'bg-blue-50 text-[#0B5ED7]'
                    : 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]')
                }
              >
                <span>{program}</span>
                <ChevronDown
                  className={'h-3.5 w-3.5 transition-transform ' + (isOpen ? 'rotate-180' : '')}
                  aria-hidden="true"
                />
              </button>
            );
          })}
          <Link
            href="/#pricing"
            onClick={() => setOpenMenu(null)}
            className="whitespace-nowrap rounded-lg px-3.5 py-2 text-[13.5px] font-semibold text-[#475569] transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
          >
            Pricing
          </Link>
          <Link
            href="/login?role=parent"
            onClick={() => setOpenMenu(null)}
            className="whitespace-nowrap rounded-lg px-3.5 py-2 text-[13.5px] font-semibold text-[#475569] transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
          >
            Parents
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setSearchOpen((v) => !v);
            }}
            aria-label="Search syllabuses"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-[#475569] transition hover:border-slate-300 hover:text-[#0F172A]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
          <Link
            href="/login"
            className="hidden shrink-0 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-[#0F172A] transition hover:bg-slate-50 sm:inline-flex"
          >
            Log in
          </Link>
          <Link
            href="/login?mode=signup"
            className="shrink-0 whitespace-nowrap rounded-lg bg-[#0B5ED7] px-4 py-2 text-[13px] font-semibold text-white shadow-xs transition hover:bg-[#094db3]"
          >
            Sign up
          </Link>
        </div>
      </div>

      {openMenu && activeSubject && (
        <div
          className="absolute inset-x-0 top-16 z-40 border-b border-slate-200 bg-white shadow-xl"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <div className="mx-auto grid max-w-7xl grid-cols-12 px-4 py-6 sm:px-6">
            <div className="col-span-12 space-y-1 pr-6 md:col-span-5 md:border-r md:border-slate-200">
              <p className="mb-3 px-3 text-[12px] font-semibold text-[#475569]">
                {openMenu} syllabuses
              </p>
              {menuSubjects.map((s) => {
                const Icon = getSubjectIcon(s.code);
                const isActive = s.code === activeSubject.code;
                return (
                  <Link
                    key={s.code}
                    href={'/syllabuses/' + s.code}
                    onMouseEnter={() => setHoveredCode(s.code)}
                    onClick={() => setOpenMenu(null)}
                    className={
                      'flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors ' +
                      (isActive ? 'bg-blue-50 text-[#0B5ED7]' : 'text-[#0F172A] hover:bg-slate-50')
                    }
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className={
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ' +
                          getSubjectTint(s.code)
                        }
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13.5px] font-semibold">
                          {s.shortTitle}{' '}
                          <span className="font-mono text-[12px] opacity-80">({s.code})</span>
                        </span>
                        <span className="block truncate text-[12px] text-[#475569]">
                          {s.papers.length} papers &middot; {s.topics.length} topics
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>

            <div className="col-span-12 mt-5 md:col-span-7 md:mt-0 md:pl-8">
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-[12px] text-[#475569]">
                    {openMenu} &middot; Code <span className="font-mono">{activeSubject.code}</span> &middot; {activeSubject.examSeries}
                  </p>
                  <h3 className="mt-0.5 text-[18px] font-bold text-[#0F172A]">
                    {activeSubject.title} ({activeSubject.code})
                  </h3>
                </div>
                <Link
                  href={'/syllabuses/' + activeSubject.code}
                  onClick={() => setOpenMenu(null)}
                  className="whitespace-nowrap text-[13px] font-semibold text-[#0B5ED7] hover:underline"
                >
                  Open syllabus guide &rarr;
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { label: 'Heat map', desc: 'Track mastered & weak topics live', icon: Activity },
                  { label: 'Outcomes', desc: 'Notes, mindmaps, visualisers & comics', icon: BookOpen },
                  { label: 'Paper bank', desc: 'Isolated Paper 1–6 past papers', icon: FileText },
                  { label: 'Worksheets', desc: 'Topical drills with mark schemes', icon: ClipboardCheck },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={'/portal?syllabus=' + activeSubject.code}
                      onClick={() => setOpenMenu(null)}
                      className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 transition hover:border-[#0B5ED7]/40 hover:bg-blue-50/40"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#0B5ED7] ring-1 ring-slate-200">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-[13.5px] font-semibold text-[#0F172A] group-hover:text-[#0B5ED7]">
                          {item.label}
                        </span>
                        <span className="block text-[12px] text-[#475569]">{item.desc}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#475569]">
                <span className="font-semibold text-[#0F172A]">Papers:</span>
                {activeSubject.papers.map((p) => (
                  <Link
                    key={p.label}
                    href={'/syllabuses/' + activeSubject.code}
                    onClick={() => setOpenMenu(null)}
                    className="text-[#0B5ED7] hover:underline"
                  >
                    {p.label.split('·')[0].trim()}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {searchOpen && (
        <div className="absolute inset-x-0 top-16 z-40 border-b border-slate-200 bg-white shadow-xl">
          <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 focus-within:border-[#0B5ED7]">
              <Search className="h-4 w-4 shrink-0 text-[#475569]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search syllabus code or subject (e.g. 9700, Chemistry, 0580)..."
                className="w-full bg-transparent text-[13.5px] text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 grid max-h-72 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
              {searchResults.map((s) => (
                <Link
                  key={s.code}
                  href={'/syllabuses/' + s.code}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 transition hover:border-[#0B5ED7]/40 hover:bg-blue-50/40"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold text-[#0F172A]">
                      {s.title}
                    </span>
                    <span className="text-[11.5px] text-[#475569]">
                      {s.group} &middot; <span className="font-mono">{s.code}</span>
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}