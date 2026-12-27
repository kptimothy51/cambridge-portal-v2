import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-6 space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-slate-200 bg-white px-5 py-3 shadow-sm">
          <div className="flex items-center gap-6">
            <span className="text-sm font-bold tracking-tight text-slate-900">
              Cambridge Made Easy
            </span>
            <nav className="hidden items-center gap-5 text-xs font-medium text-slate-600 sm:flex">
              <Link href="/portal?role=learner" className="hover:text-[#4f46e5]">
                Syllabuses
              </Link>
              <Link href="/portal?role=parent" className="hover:text-[#4f46e5]">
                Diagnostic Report
              </Link>
            </nav>
          </div>
          <Link
            href="/portal?role=learner"
            className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 transition hover:border-[#4f46e5] hover:text-[#4f46e5]"
          >
            Open Portal
          </Link>
        </header>

        <section className="mx-auto max-w-2xl pt-8 text-center space-y-5">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Your personal revision portal for{' '}
            <span className="italic text-[#4f46e5]">Science Cambridge exams</span>
          </h1>
          <p className="mx-auto max-w-xl text-sm text-slate-600 sm:text-base">
            Track KS3, IGCSE, and AS &amp; A Level learning outcomes, spot weak subtopics
            automatically, and practice topical past-paper worksheets in one place.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/portal?role=learner"
              className="rounded-full bg-[#4f46e5] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              I&apos;m a learner
            </Link>
            <Link
              href="/portal?role=parent"
              className="rounded-full border border-slate-300 bg-white px-7 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-100"
            >
              I&apos;m a parent or teacher
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#4f46e5]">
              10 Syllabuses
            </p>
            <p className="text-sm font-semibold text-slate-900">KS3, IGCSE &amp; AS/A Level</p>
            <p className="text-xs text-slate-600">
              Isolated progress for 0862, 0893, 0580, 0610, 0620, 0625, 9700, 9701, 9702, and 9709.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-[#ecfdf5] p-4 shadow-sm space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900">
              Mastery Heatmap
            </p>
            <p className="text-sm font-semibold text-emerald-950">Core &amp; Extended filter</p>
            <p className="text-xs text-emerald-900">
              Mark outcomes Mastered, Partially Mastered, or Uncheck with instant subtopic bars.
            </p>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-[#eff6ff] p-4 shadow-sm space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#4f46e5]">
              Diagnostic Report
            </p>
            <p className="text-sm font-semibold text-slate-900">Strengths &amp; strategies</p>
            <p className="text-xs text-slate-700">
              Highlights strong subtopics, priority gaps, and next study steps automatically.
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#4f46e5]">
              What&apos;s Inside the Portal
            </p>
            <h2 className="text-xl font-bold text-slate-900">
              Step-by-step revision built around Cambridge mark schemes
            </h2>
            <p className="text-xs text-slate-600 sm:text-sm">
              Every syllabus code and paper tab saves separately so switching subjects never mixes
              your progress, notes, or worksheet attempts.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
              <p className="font-mono text-[11px] font-semibold text-[#4f46e5]">
                01 · HEATMAP &amp; DIAGNOSTIC REPORT
              </p>
              <h3 className="text-sm font-semibold text-slate-900">
                Track every syllabus outcome by subtopic
              </h3>
              <p className="text-xs text-slate-600">
                Switch between Core and Extended tiers on IGCSE subjects (0580, 0610, 0620, 0625),
                toggle outcomes as Mastered, Partially Mastered, or Uncheck, and read an automatic
                report listing strengths, priority gaps, and study strategies.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
              <p className="font-mono text-[11px] font-semibold text-[#4f46e5]">
                02 · CONCEPTS, VISUALS &amp; MY NOTES
              </p>
              <h3 className="text-sm font-semibold text-slate-900">
                Explore Concept, Quick Check &amp; interactive diagrams
              </h3>
              <p className="text-xs text-slate-600">
                Open any outcome drawer to study key concepts, inspect built-in diagrams (mantle
                convection, carbon cycle sorter, enzyme rate vs temperature, reaction pathways,
                transverse waves, and quadratics), test recall, and keep personal notes.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
              <p className="font-mono text-[11px] font-semibold text-[#4f46e5]">
                03 · TOPICAL PDF WORKSHEET RUNNER
              </p>
              <h3 className="text-sm font-semibold text-slate-900">
                Attempt-gated answers &amp; printable session reports
              </h3>
              <p className="text-xs text-slate-600">
                Work through topical past-paper questions using the 5-tab Cambridge symbol bar.
                Answers unlock only after you enter an attempt, with 10-question checkpoints and a
                print-only session summary.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
              <p className="font-mono text-[11px] font-semibold text-[#4f46e5]">
                04 · SEPARATE LEARNER &amp; PARENT VIEWS
              </p>
              <h3 className="text-sm font-semibold text-slate-900">
                Safe read-only tracking for parents and teachers
              </h3>
              <p className="text-xs text-slate-600">
                Learners practice and update their own mastery checks. Parents and teachers open a
                read-only diagnostic view that never overwrites saved progress.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 p-3 space-y-1">
              <p className="text-xs font-semibold text-slate-900">KS3 (Years 7–9)</p>
              <p className="font-mono text-[11px] text-slate-600">
                0862 Lower Secondary Maths
                <br />
                0893 Lower Secondary Science
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 space-y-1">
              <p className="text-xs font-semibold text-slate-900">IGCSE (Core &amp; Extended)</p>
              <p className="font-mono text-[11px] text-slate-600">
                0580 Mathematics · 0610 Biology
                <br />
                0620 Chemistry · 0625 Physics
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 space-y-1">
              <p className="text-xs font-semibold text-slate-900">AS &amp; A Level</p>
              <p className="font-mono text-[11px] text-slate-600">
                9700 Biology · 9701 Chemistry
                <br />
                9702 Physics · 9709 Mathematics
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}