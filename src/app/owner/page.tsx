'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, Plus, Store } from 'lucide-react';
import { apiGet } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import type { Restaurant } from '@/lib/types';
import { useI18n } from '@/components/providers';
import { AuthGuard } from '@/components/guards';
import {
  Button,
  EmptyState,
  ErrorState,
  PageLoader,
  SmartImage,
  StatusBadge,
} from '@/components/ui';

function OwnerHome() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<Restaurant[]>('/owner/restaurants', { lang: locale });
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral">
            {t('nav.dashboard')}
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-ink sm:text-4xl">
            {t('owner.myRestaurants')}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {t('owner.restaurantsCount', { count: String(items.length) })}
          </p>
        </div>
        <Link
          href="/owner/restaurants/new"
          className="inline-flex items-center gap-2 rounded-full bg-coral px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-coraldark"
        >
          <Plus className="h-4 w-4" /> {t('owner.newRestaurant')}
        </Link>
      </div>

      <div className="mt-8">
        {loading ? (
          <PageLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Store className="h-6 w-6" />}
            title={t('owner.noRestaurants')}
            subtitle={t('owner.noRestaurantsSubtitle')}
            action={
              <Link
                href="/owner/restaurants/new"
                className="inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 text-sm font-bold text-white hover:bg-coraldark"
              >
                <Plus className="h-4 w-4" /> {t('owner.newRestaurant')}
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((r) => (
              <div
                key={r.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm"
              >
                <div className="relative h-40 bg-sand">
                  <SmartImage src={r.cover_image_url} alt={r.name} className="h-full w-full" />
                  <span className="absolute right-3 top-3">
                    <StatusBadge status={r.status} />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-lg font-extrabold leading-snug text-ink">{r.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                    <MapPin className="h-3.5 w-3.5 text-coral" />
                    {[r.city, r.country].filter(Boolean).join(', ') || '—'}
                  </p>
                  {r.completion ? (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs font-bold text-muted">
                        <span>{t('owner.profileCompletion')}</span>
                        <span className="text-ink">{r.completion.percentage}%</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sand">
                        <div
                          className="h-full rounded-full bg-coral"
                          style={{ width: `${Math.min(100, r.completion.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ) : null}
                  {r.rejection_reason ? (
                    <p className="mt-2 text-xs font-semibold text-red-600">
                      {t('owner.rejected', { reason: r.rejection_reason })}
                    </p>
                  ) : null}
                  <div className="mt-auto flex gap-2 pt-4">
                    <Link
                      href={`/owner/restaurants/${r.id}`}
                      className="inline-flex flex-1 items-center justify-center rounded-full bg-coral px-4 py-2.5 text-sm font-bold text-white hover:bg-coraldark"
                    >
                      {t('owner.manage')}
                    </Link>
                    {r.slug ? (
                      <Link
                        href={`/restaurants/${r.slug}`}
                        className="inline-flex items-center justify-center rounded-full border border-line bg-white px-4 py-2.5 text-sm font-bold text-ink hover:bg-sand"
                      >
                        {t('home.viewRestaurant')}
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function OwnerPage() {
  return (
    <AuthGuard role="owner">
      <OwnerHome />
    </AuthGuard>
  );
}
