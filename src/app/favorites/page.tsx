'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, MapPin, Star } from 'lucide-react';
import { apiDelete, apiGet } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import type { Restaurant } from '@/lib/types';
import { useI18n, useUi } from '@/components/providers';
import { AuthGuard } from '@/components/guards';
import { EmptyState, ErrorState, PageLoader, SmartImage } from '@/components/ui';

function FavoritesContent() {
  const { t, locale } = useI18n();
  const { toast, confirm } = useUi();
  const [items, setItems] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<Restaurant[]>('/favorites', {
        lang: locale,
        page: 1,
        limit: 50,
      });
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [locale]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (r: Restaurant) => {
    const ok = await confirm({
      title: t('favorites.removeTitle'),
      message: t('favorites.removeMessage', { name: r.name }),
      confirmLabel: t('common.remove'),
      destructive: true,
    });
    if (!ok) return;
    try {
      await apiDelete(`/favorites/${r.id}`);
      setItems((prev) => prev.filter((x) => x.id !== r.id));
      toast('success', t('success.deleted'));
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral">
        {t('nav.saved')}
      </p>
      <h1 className="mt-1 text-3xl font-black tracking-tight text-ink sm:text-4xl">
        {t('favorites.title')}
      </h1>

      <div className="mt-7">
        {loading ? (
          <PageLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-6 w-6" />}
            title={t('favorites.emptyTitle')}
            subtitle={t('favorites.emptySubtitle')}
            action={
              <Link
                href="/restaurants"
                className="inline-flex rounded-full bg-coral px-5 py-2.5 text-sm font-bold text-white hover:bg-coraldark"
              >
                {t('favorites.discover')}
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((r) => {
              const rating = r.google_rating ? Number(r.google_rating) : null;
              return (
                <div
                  key={r.id}
                  className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm transition hover:shadow-lg"
                >
                  <Link href={`/restaurants/${r.slug || r.id}`} className="block">
                    <div className="relative h-44 overflow-hidden bg-sand">
                      <SmartImage
                        src={r.cover_image_url}
                        alt={r.name}
                        className="h-full w-full transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-coral">
                        {r.cuisines?.[0]?.name || t('home.hiddenSpot')}
                      </span>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(r)}
                    title={t('favorites.removeTitle')}
                    aria-label={t('favorites.removeTitle')}
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm hover:scale-105"
                  >
                    <Heart className="h-4 w-4 fill-coral text-coral" />
                  </button>
                  <div className="flex flex-1 flex-col p-4">
                    <Link
                      href={`/restaurants/${r.slug || r.id}`}
                      className="text-lg font-extrabold leading-snug text-ink hover:text-coral"
                    >
                      {r.name}
                    </Link>
                    {r.description ? (
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">
                        {r.description}
                      </p>
                    ) : null}
                    <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-sm">
                      <span className="flex min-w-0 items-center gap-1 font-semibold text-ink">
                        <MapPin className="h-4 w-4 shrink-0 text-coral" />
                        <span className="truncate">
                          {[r.city, r.country].filter(Boolean).join(', ')}
                        </span>
                      </span>
                      {rating ? (
                        <span className="flex shrink-0 items-center gap-1 font-extrabold text-coral">
                          <Star className="h-3.5 w-3.5 fill-coral" /> {rating.toFixed(1)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function FavoritesPage() {
  return (
    <AuthGuard role="customer">
      <FavoritesContent />
    </AuthGuard>
  );
}
