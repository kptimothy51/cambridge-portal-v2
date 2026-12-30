import ExamDiagnosticPlanner from '@/components/ExamDiagnosticPlanner';
import { BILLING_PLANS } from '@/lib/billing-plans';
import Link from 'next/link';
import LandingShowcase from '@/components/LandingShowcase';
import TutorRequestButton from '@/components/TutorRequestButton';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-6 space-y-12">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          <Link
            href="/"
            className="whitespace-nowrap shrink-0 text-base font-bold tracking-tight text-slate-900"
          >
            Cambridge Made Easy
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <Link href="/syllabuses" className="whitespace-nowrap shrink-0 transition hover:text-slate-900">
              Syllabuses
            </Link>
            <a href="#features" className="whitespace-nowrap shrink-0 transition hover:text-slate-900">
              How it works
            </a>
            <a href="#pricing" className="whitespace-nowrap shrink-0 transition hover:text-slate-900">
              Pricing
            </a>
            <Link href="/login?role=parent" className="whitespace-nowrap shrink-0 transition hover:text-slate-900">
              Parents
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/login"
              className="hidden whitespace-nowrap text-sm font-medium text-slate-700 transition hover:text-slate-900 sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/login?role=learner"
              className="whitespace-nowrap shrink-0 rounded-lg bg-[#4f46e5] px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

        <section className="mx-auto max-w-2xl pt-4 text-center space-y-5">
          <h1
            className="hero-title-19 font-bold tracking-tight text-slate-900"
            style={{ fontSize: '40px', lineHeight: 1.15 }}
          >
            Your personal revision portal for{' '}
            <span
              className="italic text-[#4f46e5]"
              style={{ fontSize: '40px', lineHeight: 1.15 }}
            >
              Science Cambridge exams
            </span>
          </h1>
          <p className="mx-auto max-w-xl text-slate-600">
            Track KS3, IGCSE, and AS &amp; A Level learning outcomes, spot weak subtopics
            automatically, and practice topical past-paper worksheets in one place.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/login?role=learner"
              className="rounded-full bg-[#4f46e5] px-7 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              I&apos;m a learner
            </Link>
            <Link
              href="/login?role=parent"
              className="rounded-full border border-slate-300 bg-white px-7 py-3 font-semibold text-slate-800 shadow-sm transition hover:bg-slate-100"
            >
              I&apos;m a parent or teacher
            </Link>
            <TutorRequestButton variant="hero" label="Request tutor" />
          </div>
        </section>

        <LandingShowcase />

        <section id="diagnostic" className="scroll-mt-24 space-y-5 rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 via-white to-emerald-50/70 p-5 sm:p-8">
        <div className="space-y-1.5">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-indigo-700">
            Interactive Preview · Try In 10 Seconds
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Find your exact revision hours &amp; exam roadmap before you sign up
          </h2>
        </div>

        <ExamDiagnosticPlanner mode="preview" />

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
          <div className="space-y-1">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-emerald-700">
              Beyond Plain PDFs · Interactive Lessons
            </p>
            <h3 className="text-[16px] font-bold text-slate-900">
              Explore visual diagrams, step-by-step calculators &amp; instant quizzes
            </h3>
            <p className="text-[13.6px] text-slate-600">
              Browse all 10 Cambridge syllabuses including 9701 A Level Chemistry (Born–Haber cycles, orbital repulsion &amp; live checks).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="/syllabuses/9701"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-[13.6px] font-semibold text-white transition hover:bg-emerald-700"
            >
              Explore 9701 Chemistry →
            </a>
            <a
              href="/syllabuses"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-[13.6px] font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              All 10 Syllabuses
            </a>
          </div>
        </div>
      </section>

      <section id="features" className="space-y-6">
          <div className="grid grid-cols-1 items-center gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">
            <div className="space-y-3">
              <p className="font-mono font-semibold text-[#4f46e5]">
                01 · HEATMAP &amp; DIAGNOSTIC REPORT
              </p>
              <h2 className="font-bold text-slate-900">
                Start at the right subtopic, with a report that adapts
              </h2>
              <p className="text-slate-600">
                Switch between Core and Extended tiers on IGCSE subjects (0580, 0610, 0620, 0625),
                toggle outcomes as Mastered, Partially Mastered, or Uncheck, and read an automatic
                report listing strengths, priority gaps, and study strategies.
              </p>
              <div className="rounded-2xl border border-emerald-200 bg-[#ecfdf5] p-4 space-y-2">
                <div className="flex items-center justify-between font-semibold text-emerald-950">
                  <span>Subtopic readiness</span>
                  <span className="font-mono tabular-nums">84%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                  <div className="h-full w-5/6 bg-emerald-600" />
                </div>
              </div>
            </div>
            <img
              src="/images/chemistry.webp"
              alt="Sciences class at Valley Spur International School"
              className="h-64 w-full rounded-2xl border border-slate-200 object-cover"
            />
          </div>

          <div
            id="reports"
            className="grid grid-cols-1 items-center gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2"
          >
            <img
              src="/images/classroom.webp"
              alt="Small class learning session at Valley Spur International School"
              className="order-2 h-64 w-full rounded-2xl border border-slate-200 object-cover md:order-1"
            />
            <div className="order-1 space-y-3 md:order-2">
              <p className="font-mono font-semibold text-[#4f46e5]">
                02 &amp; 03 · WORKSHEETS &amp; READ-ONLY TRACKING
              </p>
              <h2 className="font-bold text-slate-900">
                Focused practice for learners, calm progress view for parents
              </h2>
              <p className="text-slate-600">
                Learners update checks, take notes, and run topical PDF worksheets with attempt-gated
                answers and a 5-tab symbol bar. Parents and teachers sign in to a read-only
                diagnostic view that never overwrites saved work.
              </p>
            </div>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-24 space-y-6">
        <div className="space-y-2 text-center">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-indigo-700">
            Simple Revision Passes
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Start with a 60-minute free trial, then top up as needed
          </h2>
          <p className="mx-auto max-w-2xl text-[13.6px] text-slate-600">
            Every pass unlocks all 10 Cambridge syllabuses, interactive notes, Paper Bank packs, guided worksheets, and Parent CC milestone alerts.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BILLING_PLANS.map((plan) => {
            const featured = plan.code === 'pass_7d';
            return (
              <div
                key={plan.code}
                className={
                  'flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm ' +
                  (featured
                    ? 'border-indigo-500 ring-1 ring-indigo-200'
                    : 'border-slate-200')
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15.5px] font-bold text-slate-900">
                      {plan.label}
                    </h3>
                    {featured && (
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-indigo-700">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {plan.amountLabel}
                    </span>
                    <span className="text-[13.6px] text-slate-500">
                      / {plan.durationLabel}
                    </span>
                  </div>
                  <p className="mt-2 text-[13.6px] text-slate-600">
                    {plan.note}
                  </p>
                </div>
                <a
                  href="/login?role=learner"
                  className={
                    'mt-5 inline-flex w-full items-center justify-center rounded-lg px-4 py-2 text-[13.6px] font-semibold transition ' +
                    (featured
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50')
                  }
                >
                  Choose {plan.label}
                </a>
              </div>
            );
          })}
        </div>
      </section>

      <section className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-center text-white">
          <img
            src="/images/alevelclass.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
          />
          <div className="relative z-10 mx-auto max-w-md space-y-4">
            <h2 className="font-bold">Ready to start your 60-minute free trial?</h2>
            <p className="text-slate-200">
              Create an email account to save progress across KS3, IGCSE, and AS &amp; A Level. Your 60-minute free trial and paid passes run continuously once started — logging out does not pause the timer.
            </p>
            <Link
              href="/login?role=learner"
              className="inline-block rounded-full bg-[#4f46e5] px-7 py-3 font-semibold text-white transition hover:bg-indigo-700"
            >
              Get started
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}