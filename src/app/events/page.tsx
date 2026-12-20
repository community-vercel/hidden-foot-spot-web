'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Search, X } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import type { EventItem } from '@/lib/types';
import { useAuth, useI18n } from '@/components/providers';
import { EventCard } from '@/components/cards';
import { Button, EmptyState, ErrorState, PageLoader } from '@/components/ui';

const PAGE_LIMIT = 12;

export default function EventsPage() {
  const { t, locale } = useI18n();
  const { isLoggedIn } = useAuth();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('date');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<number | null>(null);
  const requestId = useRef(0);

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
        const res = await apiRequest<EventItem[]>('/events', {
          query: {
            lang: locale,
            search: query.trim() || undefined,
            sort,
            page: nextPage,
            limit: PAGE_LIMIT,
          },
        });
        if (id !== requestId.current) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setEvents((prev) => (nextPage === 1 ? list : [...prev, ...list]));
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
    [locale, query, sort],
  );

  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => fetchPage(1), 350);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [fetchPage, isLoggedIn]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral">
          {t('nav.events')}
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-ink sm:text-4xl">
          {t('event.upcoming')}
        </h1>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-full border border-line bg-white p-1.5 pl-4 shadow-sm">
          <Search className="h-5 w-5 shrink-0 text-coral" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('event.searchHint')}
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
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-full border border-line bg-white px-4 py-3 text-sm font-bold text-ink outline-none focus:border-coral"
          aria-label={t('common.sortBy')}
        >
          <option value="date">{t('event.date')}</option>
          <option value="newest">{t('restaurants.sortNewest')}</option>
          <option value="price">{t('common.price')}</option>
        </select>
      </div>

      <div className="mt-8">
        {loading ? (
          <PageLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchPage(1)} />
        ) : events.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="h-6 w-6" />}
            title={t('event.noEvents')}
            subtitle={t('event.noEventsSubtitle')}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
            {hasMore ? (
              <div className="mt-8 text-center">
                <Button variant="outline" loading={loadingMore} onClick={() => fetchPage(page + 1)}>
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
