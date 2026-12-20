'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CalendarDays, Heart, MapPin, Star } from 'lucide-react';
import { apiDelete, apiPost } from '@/lib/api';
import { errorMessage, fmtDate, fmtMoney } from '@/lib/format';
import type { EventItem, Restaurant } from '@/lib/types';
import { useAuth, useI18n, useUi } from '@/components/providers';
import { SmartImage, StatusBadge } from '@/components/ui';

export function FavoriteButton({
  restaurantId,
  initial,
  size = 'md',
  className = '',
}: {
  restaurantId: string;
  initial?: boolean | null;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const { isLoggedIn, isCustomer } = useAuth();
  const { t } = useI18n();
  const { toast } = useUi();
  const router = useRouter();
  const [fav, setFav] = useState(Boolean(initial));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setFav(Boolean(initial));
  }, [initial]);

  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    if (!isLoggedIn || !isCustomer) {
      toast('info', t('guest.saveFavorites'));
      router.push('/login');
      return;
    }
    const next = !fav;
    setFav(next);
    setBusy(true);
    try {
      if (next) await apiPost(`/favorites/${restaurantId}`);
      else await apiDelete(`/favorites/${restaurantId}`);
    } catch (err) {
      setFav(!next);
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const boxSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-label={fav ? t('home.removeSaved') : t('home.saveSpot')}
      title={fav ? t('home.removeSaved') : t('home.saveSpot')}
      className={`flex ${boxSize} items-center justify-center rounded-full bg-white/95 shadow-sm transition hover:scale-105 disabled:opacity-60 ${className}`}
    >
      <Heart
        className={`${iconSize} ${fav ? 'fill-coral text-coral' : 'text-ink'}`}
      />
    </button>
  );
}

export function RestaurantCard({
  restaurant,
  showFavorite = true,
}: {
  restaurant: Restaurant;
  showFavorite?: boolean;
}) {
  const { t } = useI18n();
  const r = restaurant;
  const href = `/restaurants/${r.slug || r.id}`;
  const cuisine = r.cuisines?.[0]?.name || (r.is_featured ? t('home.localGem') : t('home.hiddenSpot'));
  const city = r.city || r.address_line || r.country || '';
  const rating = r.google_rating ? Number(r.google_rating) : null;

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative h-44 overflow-hidden bg-sand">
        <SmartImage
          src={r.cover_image_url}
          alt={r.name}
          className="h-full w-full transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-coral">
          {cuisine}
        </span>
        {showFavorite ? (
          <div className="absolute right-3 top-3">
            <FavoriteButton restaurantId={r.id} initial={r.is_favorite} size="sm" />
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2 text-xs text-muted">
          <span className="truncate">
            {[r.cuisines?.map((c) => c.name).join(' · '), r.price_range].filter(Boolean).join(' · ') ||
              t('home.hiddenSpot')}
          </span>
          {rating ? (
            <span className="ml-auto flex shrink-0 items-center gap-1 font-extrabold text-coral">
              <Star className="h-3.5 w-3.5 fill-coral" /> {rating.toFixed(1)}
            </span>
          ) : null}
        </div>
        <h3 className="mt-1.5 text-lg font-extrabold leading-snug text-ink group-hover:text-coral">
          {r.name}
        </h3>
        {r.description ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{r.description}</p>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-sm">
          <span className="flex min-w-0 items-center gap-1 font-semibold text-ink">
            <MapPin className="h-4 w-4 shrink-0 text-coral" />
            <span className="truncate">{city}</span>
          </span>
          {r.price_range ? (
            <span className="shrink-0 text-xs font-bold text-muted">
              {t('home.pricePerPerson', { price: r.price_range })}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

export function EventCard({ event }: { event: EventItem }) {
  const { t } = useI18n();
  const e = event;
  const href = `/events/${e.slug || e.id}`;
  const cover = e.cover_image_url || e.restaurant_cover_image_url;
  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative h-40 overflow-hidden bg-sand">
        <SmartImage
          src={cover}
          alt={e.title}
          className="h-full w-full transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-coral px-2.5 py-1 text-[11px] font-bold text-white">
          <CalendarDays className="h-3 w-3" /> {fmtDate(e.event_date)}
        </span>
        {e.status && e.status !== 'published' ? (
          <span className="absolute right-3 top-3">
            <StatusBadge status={e.status} />
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-ink group-hover:text-coral">
          {e.title}
        </h3>
        {e.restaurant_name ? (
          <p className="mt-1 flex items-center gap-1 text-xs text-muted">
            <MapPin className="h-3.5 w-3.5" /> {e.restaurant_name}
          </p>
        ) : null}
        {e.min_price !== null && e.min_price !== undefined ? (
          <p className="mt-2 text-sm font-extrabold text-coral">
            {t('home.fromPrice', { price: fmtMoney(e.min_price) })}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
