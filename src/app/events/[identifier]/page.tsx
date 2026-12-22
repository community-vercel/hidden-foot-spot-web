import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import EventContent from './content';
import type { EventItem } from '@/lib/types';
import {
  absoluteUrl,
  fetchPublicApi,
  isUuid,
  jsonLdScript,
  pageMetadata,
  truncate,
} from '@/lib/seo';
import { buildEventJsonLd } from '@/lib/schema';

interface Props {
  params: Promise<{ identifier: string }>;
}

async function getEvent(identifier: string): Promise<EventItem | null> {
  return fetchPublicApi<EventItem>(`/events/${encodeURIComponent(identifier)}`, {
    query: { lang: 'en' },
    revalidate: 300,
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { identifier } = await params;
  const event = await getEvent(decodeURIComponent(identifier));
  if (!event) {
    return { title: 'Event not found', robots: { index: false, follow: false } };
  }
  const slug = event.slug || event.id;
  const where = [event.restaurant_name, event.restaurant_city].filter(Boolean).join(', ');
  const description =
    truncate(event.description, 160) ||
    `${event.title}${where ? ` at ${where}` : ''}${event.event_date ? ` on ${event.event_date}` : ''}. See details and book tickets on Hidden Food Spots.`;

  return pageMetadata({
    title: `${event.title}${where ? ` — ${where}` : ''}`,
    description,
    path: `/events/${encodeURIComponent(slug)}`,
    image: event.cover_image_url || event.restaurant_cover_image_url,
    imageAlt: event.title,
    keywords: [event.title, 'food event', event.restaurant_name, event.restaurant_city].filter(
      Boolean,
    ) as string[],
    type: 'article',
    noIndex: event.status !== 'published',
  });
}

export default async function EventDetailPage({ params }: Props) {
  const { identifier: rawIdentifier } = await params;
  const identifier = decodeURIComponent(rawIdentifier);

  let event: EventItem | null = null;
  if (isUuid(identifier)) {
    event = await getEvent(identifier);
    if (event?.slug) redirect(`/events/${encodeURIComponent(event.slug)}`);
  } else {
    event = await getEvent(identifier);
    if (!event) notFound();
  }

  const slug = event?.slug || identifier;
  const url = absoluteUrl(`/events/${encodeURIComponent(slug)}`);

  return (
    <>
      {event ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript(buildEventJsonLd(event, url)),
          }}
        />
      ) : null}
      <EventContent />
    </>
  );
}
