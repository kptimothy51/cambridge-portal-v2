import type { MetadataRoute } from 'next';
import { SEO_SYLLABUSES } from '@/lib/seo-syllabuses';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cambridge-portal.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE_URL}/syllabuses`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];
  const syllabusRoutes: MetadataRoute.Sitemap = SEO_SYLLABUSES.map((s) => ({
    url: `${BASE_URL}/syllabuses/${s.code}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: s.group === 'KS3' ? 0.85 : 0.9,
  }));
  return [...staticRoutes, ...syllabusRoutes];
}