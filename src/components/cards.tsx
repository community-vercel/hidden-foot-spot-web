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

  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]';
  const boxSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-label={fav ? t('home.removeSaved') : t('home.saveSpot')}
      title={fav ? t('home.removeSaved') : t('home.saveSpot')}
      className={`flex ${boxSize} items-center justify-center rounded-full bg-white/95 shadow-sm ring-1 ring-black/5 transition hover:bg-white disabled:opacity-60 ${className}`}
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
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white transition hover:border-ink/20 hover:shadow-[0_12px_32px_rgba(28,25,23,0.08)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        <SmartImage
          src={r.cover_image_url}
          alt={r.name}
          className="h-full w-full transition duration-500 group-hover:scale-[1.03]"
        />
        {showFavorite ? (
          <div className="absolute right-3 top-3">
            <FavoriteButton restaurantId={r.id} initial={r.is_favorite} size="sm" />
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2 text-xs text-muted">
          <span className="truncate">{cuisine}</span>
          {rating ? (
            <span className="ml-auto flex shrink-0 items-center gap-1 font-medium text-ink">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {rating.toFixed(1)}
            </span>
          ) : null}
        </div>
        <h3 className="mt-1.5 text-base font-semibold leading-snug text-ink transition group-hover:text-coral">
          {r.name}
        </h3>
        {r.description ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{r.description}</p>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-sm">
          <span className="flex min-w-0 items-center gap-1.5 text-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{city}</span>
          </span>
          {r.price_range ? (
            <span className="shrink-0 text-xs font-medium text-muted">{r.price_range}</span>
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
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white transition hover:border-ink/20 hover:shadow-[0_12px_32px_rgba(28,25,23,0.08)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-sand">
        <SmartImage
          src={cover}
          alt={e.title}
          className="h-full w-full transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1 text-xs font-medium text-ink shadow-sm">
          <CalendarDays className="h-3.5 w-3.5 text-coral" /> {fmtDate(e.event_date)}
        </span>
        {e.status && e.status !== 'published' ? (
          <span className="absolute right-3 top-3">
            <StatusBadge status={e.status} />
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-ink transition group-hover:text-coral">
          {e.title}
        </h3>
        {e.restaurant_name ? (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
            <MapPin className="h-3.5 w-3.5" /> {e.restaurant_name}
          </p>
        ) : null}
        {e.min_price !== null && e.min_price !== undefined ? (
          <p className="mt-3 text-sm font-medium text-ink">
            {t('home.fromPrice', { price: fmtMoney(e.min_price) })}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
