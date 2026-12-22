import type { EventItem, MenuItem, Restaurant } from '@/lib/types';
import { SITE_NAME, absoluteImage, absoluteUrl, slugify, truncate } from '@/lib/seo';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const clean = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

function menuItemNode(item: MenuItem, restaurantUrl: string) {
  return {
    '@type': 'MenuItem',
    name: item.name,
    ...(clean(item.description) ? { description: item.description } : {}),
    ...(absoluteImage(item.image_url) ? { image: absoluteImage(item.image_url) } : {}),
    url: `${restaurantUrl}#dish-${slugify(item.name)}`,
    ...(item.price !== null && item.price !== undefined
      ? {
          offers: {
            '@type': 'Offer',
            price: Number(item.price),
            priceCurrency: item.currency || 'VND',
          },
        }
      : {}),
  };
}

export function buildRestaurantJsonLd(r: Restaurant, url: string) {
  const name = r.name;
  const address = {
    '@type': 'PostalAddress',
    ...(clean(r.address_line) ? { streetAddress: r.address_line } : {}),
    ...(clean(r.city) ? { addressLocality: r.city } : {}),
    ...(clean(r.state) ? { addressRegion: r.state } : {}),
    ...(clean(r.postal_code) ? { postalCode: r.postal_code } : {}),
    ...(clean(r.country) ? { addressCountry: r.country } : {}),
  };

  const images = [
    r.cover_image_url,
    ...(r.photos || []).map((p) => p.url),
  ]
    .map((p) => absoluteImage(p))
    .filter((p): p is string => Boolean(p));
  const uniqueImages = Array.from(new Set(images)).slice(0, 10);

  const openingHours = (r.opening_hours || [])
    .filter((h) => !h.is_closed && h.open_time && h.close_time)
    .map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${DAY_NAMES[h.day_of_week] || 'Monday'}`,
      opens: String(h.open_time).slice(0, 5),
      closes: String(h.close_time).slice(0, 5),
    }));

  const menuSections = (r.menu || [])
    .filter((category) => (category.items || []).length > 0)
    .map((category) => ({
      '@type': 'MenuSection',
      name: category.name,
      ...(clean(category.description) ? { description: category.description } : {}),
      hasMenuItem: (category.items || []).map((item) => menuItemNode(item, url)),
    }));

  const rating = r.google_rating !== null && r.google_rating !== undefined
    ? Number(r.google_rating)
    : null;

  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name,
    url,
    ...(clean(r.description) ? { description: r.description } : {}),
    ...(uniqueImages.length ? { image: uniqueImages } : {}),
    ...(clean(r.cover_image_url) ? { logo: absoluteImage(r.cover_image_url) } : {}),
    ...(clean(r.phone) ? { telephone: r.phone } : {}),
    ...(clean(r.email) ? { email: r.email } : {}),
    ...(clean(r.website) ? { sameAs: [r.website] } : {}),
    ...(clean(r.price_range) ? { priceRange: r.price_range } : {}),
    address,
    ...(r.latitude !== null && r.latitude !== undefined && r.longitude !== null && r.longitude !== undefined
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: Number(r.latitude),
            longitude: Number(r.longitude),
          },
        }
      : {}),
    ...(r.google_maps_url ? { hasMap: r.google_maps_url } : {}),
    ...(r.cuisines?.length ? { servesCuisine: r.cuisines.map((c) => c.name) } : {}),
    ...(openingHours.length ? { openingHoursSpecification: openingHours } : {}),
    ...(rating && rating > 0 && r.google_review_count
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: rating,
            reviewCount: Number(r.google_review_count),
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(menuSections.length
      ? {
          hasMenu: {
            '@type': 'Menu',
            name: `${name} menu`,
            url: `${url}#menu`,
            hasMenuSection: menuSections,
          },
        }
      : {}),
    ...(clean(r.social_facebook_url) || clean(r.social_instagram_url) || clean(r.social_tiktok_url)
      ? {
          sameAs: [
            r.social_facebook_url,
            r.social_instagram_url,
            r.social_tiktok_url,
            r.website,
          ].filter((v): v is string => clean(v)),
        }
      : {}),
  };
}

export function buildEventJsonLd(e: EventItem, url: string) {
  const startDate = clean(e.event_date)
    ? `${e.event_date}${clean(e.start_time) ? `T${String(e.start_time).slice(0, 8)}` : ''}`
    : undefined;
  const endDate = clean(e.event_date) && clean(e.end_time)
    ? `${e.event_date}T${String(e.end_time).slice(0, 8)}`
    : undefined;

  const tickets = (e.ticket_types || []).filter((ticket) => ticket.is_active !== false);

  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: e.title,
    url,
    ...(clean(e.description) ? { description: truncate(e.description, 5000) } : {}),
    ...(absoluteImage(e.cover_image_url) ? { image: [absoluteImage(e.cover_image_url)] } : {}),
    ...(startDate ? { startDate } : {}),
    ...(endDate ? { endDate } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: e.restaurant_name || SITE_NAME,
      ...(clean(e.restaurant_city) || clean(e.restaurant_country)
        ? {
            address: {
              '@type': 'PostalAddress',
              ...(clean(e.restaurant_city) ? { addressLocality: e.restaurant_city } : {}),
              ...(clean(e.restaurant_country) ? { addressCountry: e.restaurant_country } : {}),
            },
          }
        : {}),
    },
    ...(e.restaurant_name
      ? {
          organizer: {
            '@type': 'Organization',
            name: e.restaurant_name,
            ...(e.restaurant_slug
              ? { url: absoluteUrl(`/restaurants/${e.restaurant_slug}`) }
              : {}),
          },
        }
      : {}),
    ...(tickets.length
      ? {
          offers: tickets.map((ticket) => ({
            '@type': 'Offer',
            name: ticket.name,
            price: Number(ticket.price || 0),
            priceCurrency: ticket.currency || 'VND',
            availability:
              (ticket.quantity_remaining ?? 1) > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/SoldOut',
            url,
            validFrom: e.event_date || undefined,
          })),
        }
      : {}),
  };
}
