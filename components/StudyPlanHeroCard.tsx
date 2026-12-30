'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Award, BookOpen, CheckCircle2, ClipboardCheck, Clock, FileText } from 'lucide-react';

const STEPS = [
  { num: '01', title: 'Review topic notes', detail: 'Structured outcomes, visualisers & concept cards', weight: 30, icon: BookOpen },
  { num: '02', title: 'Practise exam questions', detail: 'Isolated Paper 1, Paper 2 & Paper 4 banks', weight: 34, icon: FileText },
  { num: '03', title: 'Take an online test', detail: 'Topical worksheet with instant mark scheme', weight: 20, icon: ClipboardCheck },
];

export default function StudyPlanHeroCard() {
  const [done, setDone] = useState<number[]>([0, 1, 2]);
  const pct = done.reduce((sum, idx) => sum + STEPS[idx].weight, 0);

  function toggleStep(idx: number) {
    setDone((prev) =>
      prev.includes(idx) ? (prev.length === 1 ? prev : prev.filter((x) => x !== idx)) : [...prev, idx]
    );
  }

  return (
    <section className="border-y border-slate-200 bg-[#F8FAFC] py-12">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <p className="text-[12px] font-bold tracking-[0.12em] text-[#0B5ED7]">
            HOW EVERY LEARNER REVISES
          </p>
          <h2 className="text-[26px] font-extrabold leading-tight tracking-tight text-[#0F172A] sm:text-[30px]">
            A calm, proven 3-step study flow for every syllabus
          </h2>
          <p className="max-w-xl text-[14px] leading-relaxed text-[#475569]">
            Follow your live study plan from concept mastery to isolated past paper practice — with parents kept in the loop automatically.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/syllabuses"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B5ED7] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-xs transition hover:bg-[#094db3]"
            >
              <span>Explore study resources</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/login?mode=signup"
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-[13.5px] font-semibold text-[#0F172A] transition hover:bg-slate-50"
            >
              Create free account
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-[13px] font-medium text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Latest syllabus
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Detailed solutions
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Immediate access
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg pt-4 pb-6 lg:col-span-6 lg:max-w-none lg:pl-8">
          <div className="absolute right-0 top-0 z-20 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 shadow-lg sm:flex">
            <Award className="h-4 w-4 text-[#0B5ED7]" aria-hidden="true" />
            <div>
              <p className="text-[11px] text-[#475569]">Active syllabus</p>
              <p className="text-[12.5px] font-bold text-[#0F172A]">Biology 9700</p>
            </div>
          </div>

          <div className="relative z-10 -rotate-1 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl transition-transform duration-200 hover:rotate-0">
            <div className="border-b border-slate-100 pb-4">
              <p className="text-[12px] font-semibold text-[#0B5ED7]">Your exam preparation</p>
              <h3 className="mt-0.5 text-[20px] font-bold text-[#0F172A]">Prepare with confidence</h3>
            </div>
            <div className="mt-4 space-y-2.5">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isDone = done.includes(idx);
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => toggleStep(idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-left transition hover:border-[#0B5ED7]/40"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className={
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-[12px] font-bold ' +
                          (isDone ? 'bg-[#0B5ED7] text-white' : 'bg-white text-[#475569] ring-1 ring-slate-200')
                        }
                      >
                        {step.num}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13.5px] font-semibold text-[#0F172A]">
                          {step.title}
                        </span>
                        <span className="block truncate text-[12px] text-[#475569]">
                          {step.detail}
                        </span>
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <Icon className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      <CheckCircle2
                        className={'h-4 w-4 ' + (isDone ? 'text-emerald-600' : 'text-slate-300')}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-5 rounded-2xl bg-[#F8FAFC] p-4 ring-1 ring-slate-200/80">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-semibold text-[#0F172A]">Syllabus completion</span>
                <span className="font-mono font-bold tabular-nums text-[#0B5ED7]">{pct}%</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#0B5ED7] transition-all duration-300"
                  style={{ width: pct + '%' }}
                />
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 z-20 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 shadow-lg sm:flex">
            <Clock className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <div>
              <p className="text-[11px] text-[#475569]">Isolated packs</p>
              <p className="text-[12.5px] font-bold text-[#0F172A]">Paper 1 &middot; Paper 2 &middot; Paper 4</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}