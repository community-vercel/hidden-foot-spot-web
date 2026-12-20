'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { apiGet, apiRequest } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import type { Cuisine, Restaurant } from '@/lib/types';
import { useAuth, useI18n } from '@/components/providers';
import { RestaurantCard } from '@/components/cards';
import {
  Button,
  EmptyState,
  ErrorState,
  PageLoader,
  Select,
  inputCls,
} from '@/components/ui';

const PAGE_LIMIT = 12;

function RestaurantsClient() {
  const { t, locale } = useI18n();
  const { isLoggedIn } = useAuth();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('search') || '');
  const [cuisineSlug, setCuisineSlug] = useState(searchParams.get('cuisine') || '');
  const [priceRange, setPriceRange] = useState('');
  const [sort, setSort] = useState('featured');
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [items, setItems] = useState<Restaurant[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<number | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    setQuery(searchParams.get('search') || '');
    setCuisineSlug(searchParams.get('cuisine') || '');
  }, [searchParams]);

  useEffect(() => {
    apiGet<Cuisine[]>('/cuisines', { lang: locale })
      .then((list) => setCuisines(Array.isArray(list) ? list : []))
      .catch(() => undefined);
  }, [locale]);

  const fetchPage = useCallback(
    async (nextPage: number) => {
      const id = ++requestId.current;
      if (nextPage === 1) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }
      try {
        const res = await apiRequest<Restaurant[]>('/restaurants', {
          query: {
            lang: locale,
            search: query.trim() || undefined,
            cuisine: cuisineSlug || undefined,
            priceRange: priceRange || undefined,
            sort,
            page: nextPage,
            limit: PAGE_LIMIT,
          },
        });
        if (id !== requestId.current) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setItems((prev) => (nextPage === 1 ? list : [...prev, ...list]));
        setPage(nextPage);
        const pagination = res.meta?.pagination as Record<string, unknown> | undefined;
        const totalPages = Number(pagination?.totalPages || 0);
        setHasMore(
          pagination?.hasNextPage !== undefined
            ? Boolean(pagination.hasNextPage)
            : totalPages
              ? nextPage < totalPages
              : list.length >= PAGE_LIMIT,
        );
      } catch (err) {
        if (id !== requestId.current) return;
        if (nextPage === 1) setError(errorMessage(err));
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [locale, query, cuisineSlug, priceRange, sort],
  );

  // Fetch on filter changes (debounced for text search).
  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      fetchPage(1);
    }, 350);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [fetchPage, isLoggedIn]);

  const clearFilters = () => {
    setQuery('');
    setCuisineSlug('');
    setPriceRange('');
    setSort('featured');
  };

  const hasFilters = Boolean(query.trim() || cuisineSlug || priceRange || sort !== 'featured');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral">
          {t('nav.explore')}
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-ink sm:text-4xl">
          {t('restaurants.title')}
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted">{t('home.featuredSubtitle')}</p>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 rounded-full border border-line bg-white p-1.5 pl-4 shadow-sm">
        <Search className="h-5 w-5 shrink-0 text-coral" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('restaurants.searchHint')}
          className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ink outline-none placeholder:text-muted/70"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="rounded-full p-1.5 text-muted hover:bg-cream"
            aria-label={t('common.clearFilters')}
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* Cuisine chips */}
      <div className="hide-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCuisineSlug('')}
          className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition ${
            !cuisineSlug
              ? 'border-coral bg-coral text-white'
              : 'border-line bg-white text-ink hover:border-coral'
          }`}
        >
          {t('common.all')}
        </button>
        {cuisines.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCuisineSlug(c.slug)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition ${
              cuisineSlug === c.slug
                ? 'border-coral bg-coral text-white'
                : 'border-line bg-white text-ink hover:border-coral'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="w-40">
          <Select
            label={t('common.price')}
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
          >
            <option value="">{t('common.anyPrice')}</option>
            {['$', '$$', '$$$', '$$$$'].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-48">
          <Select label={t('common.sortBy')} value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">{t('restaurants.sortFeatured')}</option>
            <option value="newest">{t('restaurants.sortNewest')}</option>
            <option value="rating">{t('restaurants.sortRating')}</option>
            <option value="name">{t('restaurants.sortName')}</option>
            <option value="distance">{t('restaurants.sortDistance')}</option>
          </Select>
        </div>
        {hasFilters ? (
          <Button variant="ghost" size="sm" className="mb-0.5" onClick={clearFilters}>
            <SlidersHorizontal className="h-3.5 w-3.5" /> {t('common.clearFilters')}
          </Button>
        ) : null}
      </div>

      {/* Results */}
      <div className="mt-8">
        {loading ? (
          <PageLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchPage(1)} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Search className="h-6 w-6" />}
            title={t('restaurants.noResults')}
            subtitle={t('restaurants.noResultsSubtitle')}
            action={
              <Button variant="outline" onClick={clearFilters}>
                {t('common.clearFilters')}
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((r) => (
                <RestaurantCard key={r.id} restaurant={r} />
              ))}
            </div>
            {hasMore ? (
              <div className="mt-8 text-center">
                <Button
                  variant="outline"
                  loading={loadingMore}
                  onClick={() => fetchPage(page + 1)}
                >
                  {t('common.viewAll')}
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

export default function RestaurantsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <RestaurantsClient />
    </Suspense>
  );
}
