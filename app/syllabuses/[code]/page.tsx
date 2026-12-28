import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SEO_SYLLABUSES, getSeoSyllabus } from '@/lib/seo-syllabuses';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cambridge-portal.vercel.app';

export function generateStaticParams() {
  return SEO_SYLLABUSES.map((s) => ({ code: s.code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const syllabus = getSeoSyllabus(code);
  if (!syllabus) return {};

  const title = `Cambridge ${syllabus.code} ${syllabus.title} · Revision & Papers`;
  const url = `${BASE_URL}/syllabuses/${syllabus.code}`;

  return {
    title,
    description: syllabus.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: syllabus.description,
      url,
      siteName: 'Cambridge Made Easy',
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: syllabus.description,
    },
  };
}

export default async function SyllabusLandingPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const syllabus = getSeoSyllabus(code);
  if (!syllabus) notFound();

  const related = syllabus.relatedCodes
    .map((c) => getSeoSyllabus(c))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: `Cambridge ${syllabus.code} ${syllabus.title}`,
    courseCode: syllabus.code,
    description: syllabus.description,
    educationalLevel: syllabus.group,
    provider: {
      '@type': 'EducationalOrganization',
      name: 'Cambridge Made Easy',
      sameAs: BASE_URL,
    },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
      courseWorkload: `PT${syllabus.weeklyHours}H`,
    },
    about: syllabus.topics.map((topic) => ({
      '@type': 'Thing',
      name: topic,
    })),
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link href="/" className="font-bold text-slate-900 tracking-tight whitespace-nowrap">
            Cambridge Made Easy
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/syllabuses" className="text-slate-600 hover:text-slate-900 whitespace-nowrap">
              All syllabuses
            </Link>
            <Link
              href={`/login?syllabus=${syllabus.code}`}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 whitespace-nowrap"
            >
              Open in portal
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-slate-500">
            <span className="font-mono font-semibold text-indigo-700">Cambridge {syllabus.code}</span>
            <span aria-hidden="true">·</span>
            <span>{syllabus.group}</span>
            <span aria-hidden="true">·</span>
            <span>{syllabus.yearRange}</span>
            <span aria-hidden="true">·</span>
            <span>{syllabus.examSeries}</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {syllabus.code} {syllabus.title} Revision Guide
          </h1>

          <p className="text-slate-600 leading-relaxed max-w-3xl">{syllabus.description}</p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={`/login?syllabus=${syllabus.code}`}
              className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
            >
              Revise {syllabus.code} interactively
            </Link>
            <Link
              href="/login?role=parent"
              className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold hover:bg-slate-50"
            >
              Parent &amp; teacher lookup
            </Link>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Isolated Paper Structure</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-4 font-semibold">Paper</th>
                  <th className="py-2.5 pr-4 font-semibold">Tier / Level</th>
                  <th className="py-2.5 pr-4 font-semibold">Duration</th>
                  <th className="py-2.5 font-semibold">Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {syllabus.papers.map((paper) => (
                  <tr key={paper.label}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">{paper.label}</td>
                    <td className="py-3 pr-4 text-slate-600">{paper.tier}</td>
                    <td className="py-3 pr-4 font-mono tabular-nums text-slate-700">{paper.duration}</td>
                    <td className="py-3 font-mono tabular-nums text-slate-700">{paper.marks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">Core Topics Covered</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {syllabus.topics.map((topic) => (
                <li
                  key={topic}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-medium text-slate-800"
                >
                  {topic}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="text-base font-semibold text-slate-900">Key Assessed Skills</h2>
              <ul className="list-disc pl-4 space-y-1.5 text-slate-700">
                {syllabus.keySkills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2.5">
              <h2 className="text-base font-semibold text-slate-900">Related Syllabuses</h2>
              <ul className="space-y-1.5">
                {related.map((r) => (
                  <li key={r.code}>
                    <Link
                      href={`/syllabuses/${r.code}`}
                      className="font-medium text-indigo-700 hover:underline"
                    >
                      <span className="font-mono mr-1.5">{r.code}</span>
                      {r.title} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}