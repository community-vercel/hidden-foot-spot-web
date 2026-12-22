import type { Metadata } from 'next';

export const SITE_NAME = 'Hidden Food Spots';
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://hiddenfoodspots.com'
).replace(/\/$/, '');
export const DEFAULT_DESCRIPTION =
  'Discover food that feels like home. Find hidden restaurants, local gems and upcoming food events in Da Nang.';
export const DEFAULT_IMAGE = `${SITE_URL}/logo.png`;

const UPSTREAM_API = (
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api/v1'
).replace(/\/$/, '');
const API_ORIGIN = /^https?:\/\//i.test(UPSTREAM_API)
  ? UPSTREAM_API.replace(/\/api\/v1\/?$/, '')
  : '';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (value: string) => UUID_RE.test(value);

export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function absoluteImage(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  if (!API_ORIGIN) return absoluteUrl(url);
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function truncate(text: string | null | undefined, max = 160): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Server-side GET against the public API. Returns null on any failure. */
export async function fetchPublicApi<T>(
  path: string,
  options: { query?: Record<string, string | number | undefined>; revalidate?: number } = {},
): Promise<T | null> {
  const url = new URL(`${UPSTREAM_API}${path.startsWith('/') ? path : `/${path}`}`);
  if (options.query) {
    for (const [key, value] of Object.entries(options.query)) {
      if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
    }
  }
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      next: { revalidate: options.revalidate ?? 300 },
    });
    if (!res.ok) return null;
    const payload = (await res.json()) as { success?: boolean; data?: T };
    return payload?.success ? (payload.data as T) : null;
  } catch {
    return null;
  }
}

interface PageSeo {
  title: string;
  description?: string;
  path: string;
  image?: string | null;
  imageAlt?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
  keywords?: string[];
}

export function pageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  image,
  imageAlt,
  type = 'website',
  noIndex = false,
  keywords,
}: PageSeo): Metadata {
  const url = absoluteUrl(path);
  const imageUrl = absoluteImage(image) || DEFAULT_IMAGE;
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} · ${SITE_NAME}`;
  return {
    title: fullTitle,
    description,
    keywords,
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type,
      url,
      title: fullTitle,
      description,
      siteName: SITE_NAME,
      images: [{ url: imageUrl, alt: imageAlt || title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [imageUrl],
    },
  };
}

export function privateMetadata(title: string): Metadata {
  return {
    title,
    robots: { index: false, follow: false },
  };
}

export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
