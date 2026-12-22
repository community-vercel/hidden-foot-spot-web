import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import RestaurantContent from './content';
import type { Restaurant } from '@/lib/types';
import {
  absoluteUrl,
  fetchPublicApi,
  isUuid,
  jsonLdScript,
  pageMetadata,
  truncate,
} from '@/lib/seo';
import { buildRestaurantJsonLd } from '@/lib/schema';

interface Props {
  params: Promise<{ identifier: string }>;
}

async function getRestaurant(identifier: string): Promise<Restaurant | null> {
  return fetchPublicApi<Restaurant>(`/restaurants/${encodeURIComponent(identifier)}`, {
    query: { lang: 'en' },
    revalidate: 300,
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { identifier } = await params;
  const restaurant = await getRestaurant(decodeURIComponent(identifier));
  if (!restaurant) {
    return { title: 'Restaurant not found', robots: { index: false, follow: false } };
  }
  const slug = restaurant.slug || restaurant.id;
  const location = [restaurant.city, restaurant.country].filter(Boolean).join(', ');
  const cuisines = (restaurant.cuisines || []).map((c) => c.name).join(', ');
  const description =
    truncate(restaurant.description, 160) ||
    `Discover ${restaurant.name}${location ? ` in ${location}` : ''}. See photos, menu, opening hours, reviews and book a table on Hidden Food Spots.`;

  return pageMetadata({
    title: `${restaurant.name}${location ? `, ${location}` : ''}`,
    description,
    path: `/restaurants/${encodeURIComponent(slug)}`,
    image: restaurant.cover_image_url,
    imageAlt: restaurant.name,
    keywords: [
      restaurant.name,
      ...(restaurant.cuisines || []).map((c) => c.name),
      location,
      'restaurant',
    ].filter(Boolean),
    type: 'article',
    noIndex: restaurant.status !== 'approved',
  });
}

export default async function RestaurantDetailPage({ params }: Props) {
  const { identifier: rawIdentifier } = await params;
  const identifier = decodeURIComponent(rawIdentifier);

  let restaurant: Restaurant | null = null;
  if (isUuid(identifier)) {
    restaurant = await getRestaurant(identifier);
    if (restaurant?.slug) redirect(`/restaurants/${encodeURIComponent(restaurant.slug)}`);
  } else {
    restaurant = await getRestaurant(identifier);
    if (!restaurant) notFound();
  }

  const slug = restaurant?.slug || identifier;
  const url = absoluteUrl(`/restaurants/${encodeURIComponent(slug)}`);

  return (
    <>
      {restaurant ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript(buildRestaurantJsonLd(restaurant, url)),
          }}
        />
      ) : null}
      <RestaurantContent />
    </>
  );
}
