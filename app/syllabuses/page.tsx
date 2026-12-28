import Link from 'next/link';
import type { Metadata } from 'next';
import { SEO_SYLLABUSES } from '@/lib/seo-syllabuses';

export const metadata: Metadata = {
  title: 'All 10 Cambridge Syllabuses · KS3, IGCSE & A Level Guides | Cambridge Made Easy',
  description:
    'Browse public revision guides, isolated paper structures, and topic roadmaps for Cambridge 0862, 0893, 0580, 0610, 0620, 0625, 9700, 9701, 9702, and 9709.',
};

export default function SyllabusesDirectoryPage() {
  const groups: Array<'KS3' | 'IGCSE' | 'AS & A Level'> = ['KS3', 'IGCSE', 'AS & A Level'];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link href="/" className="font-bold text-slate-900 tracking-tight whitespace-nowrap">
            Cambridge Made Easy
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-slate-600 hover:text-slate-900 whitespace-nowrap">
              Home
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 whitespace-nowrap"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div className="max-w-2xl space-y-2">
          <p className="text-indigo-700 font-medium">Public Syllabus Directory</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Cambridge International Science &amp; Maths Guides
          </h1>
          <p className="text-slate-600">
            Explore paper structures, topic maps, and direct revision links across all 10 supported Cambridge syllabus codes.
          </p>
        </div>

        {groups.map((group) => {
          const items = SEO_SYLLABUSES.filter((s) => s.group === group);
          return (
            <section key={group} className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900 border-b border-slate-200 pb-2">{group}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {items.map((s) => (
                  <article
                    key={s.code}
                    className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col gap-3 hover:border-indigo-300 transition-colors"
                  >
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="font-mono font-semibold text-indigo-700">{s.code}</span>
                      <span>{s.yearRange}</span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 leading-snug">{s.title}</h3>
                    <p className="text-slate-600 leading-relaxed">{s.description}</p>
                    <div className="font-mono tabular-nums text-slate-500 pt-2 border-t border-slate-100">
                      {s.papers.length} papers · {s.weeklyHours} hrs/wk
                    </div>
                    <Link
                      href={`/syllabuses/${s.code}`}
                      className="mt-auto pt-1 font-semibold text-indigo-700 hover:underline"
                    >
                      Open {s.code} guide →
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}