import type { MetadataRoute } from 'next';
import type { EventItem, Restaurant } from '@/lib/types';
import { SITE_URL, fetchPublicApi } from '@/lib/seo';

export const revalidate = 3600;

const staticPaths: { path: string; priority: number; changeFrequency: 'daily' | 'weekly' | 'monthly' }[] = [
  { path: '/', priority: 1, changeFrequency: 'daily' },
  { path: '/restaurants', priority: 0.9, changeFrequency: 'daily' },
  { path: '/events', priority: 0.9, changeFrequency: 'daily' },
  { path: '/about', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/privacy', priority: 0.3, changeFrequency: 'monthly' },
];

async function fetchAll<T>(path: string, query: Record<string, string | number> = {}): Promise<T[]> {
  const all: T[] = [];
  const limit = 100;
  for (let page = 1; page <= 50; page += 1) {
    const data = await fetchPublicApi<T[]>(path, { query: { ...query, page, limit }, revalidate: 3600 });
    if (!Array.isArray(data) || data.length === 0) break;
    all.push(...data);
    if (data.length < limit) break;
  }
  return all;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const [restaurants, events] = await Promise.all([
    fetchAll<Restaurant>('/restaurants'),
    fetchAll<EventItem>('/events', { includePast: 'true' }),
  ]);

  const pages: MetadataRoute.Sitemap = staticPaths.map((item) => ({
    url: `${SITE_URL}${item.path}`,
    lastModified: now,
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }));

  for (const r of restaurants) {
    const key = r.slug || r.id;
    if (!key) continue;
    pages.push({
      url: `${SITE_URL}/restaurants/${encodeURIComponent(key)}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  for (const e of events) {
    const key = e.slug || e.id;
    if (!key) continue;
    pages.push({
      url: `${SITE_URL}/events/${encodeURIComponent(key)}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  return pages;
}
