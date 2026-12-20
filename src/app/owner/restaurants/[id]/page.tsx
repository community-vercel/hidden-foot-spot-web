'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  Languages,
  Send,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { apiGet, apiPost } from '@/lib/api';
import { errorMessage, fmtDate, fmtTime } from '@/lib/format';
import type { OwnerDashboard, Restaurant } from '@/lib/types';
import { useI18n, useUi } from '@/components/providers';
import { AuthGuard } from '@/components/guards';
import {
  Button,
  ErrorState,
  PageLoader,
  SmartImage,
  StatusBadge,
} from '@/components/ui';
import { RestaurantForm } from '@/components/restaurant-form';
import { ReservationsTab } from '@/components/owner/reservations-tab';
import { EventsTab } from '@/components/owner/events-tab';
import { MenuTab } from '@/components/owner/menu-tab';
import { TastingTab } from '@/components/owner/tasting-tab';
import { GalleryTab } from '@/components/owner/gallery-tab';
import { HoursTab } from '@/components/owner/hours-tab';

type TabKey = 'overview' | 'reservations' | 'events' | 'menu' | 'tasting' | 'gallery' | 'hours' | 'profile';

function OwnerRestaurant() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { t, locale } = useI18n();
  const { toast } = useUi();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [dashboard, setDashboard] = useState<OwnerDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabKey>('overview');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [r, d] = await Promise.all([
        apiGet<Restaurant>(`/owner/restaurants/${id}`, { lang: locale }),
        apiGet<OwnerDashboard>(`/owner/restaurants/${id}/dashboard`),
      ]);
      setRestaurant(r);
      setDashboard(d || null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, locale]);

  useEffect(() => {
    load();
  }, [load]);

  const submitForReview = async () => {
    setBusy(true);
    try {
      await apiPost(`/owner/restaurants/${id}/submit`);
      toast('success', t('owner.submitted'));
      await load();
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const autoTranslate = async () => {
    setBusy(true);
    try {
      const result = await apiPost<Record<string, unknown>>('/owner/translations/translate', {
        entityType: 'restaurant',
        entityId: id,
      });
      toast(
        'success',
        t('owner.translationResult', {
          translated: String(result?.translated ?? 0),
          failed: String(result?.failed ?? 0),
        }),
      );
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading && !restaurant) return <PageLoader />;
  if (error || !restaurant) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState message={error || t('errors.generic')} onRetry={load} />
      </div>
    );
  }

  const r = restaurant;
  const completion = dashboard?.completion || r.completion;
  const upcoming = dashboard?.upcoming_reservations || [];
  const counts = dashboard?.reservations || {};
  const bookingCounts = dashboard?.event_bookings || {};
  const statReservations = Object.values(counts).reduce((a, b) => a + Number(b || 0), 0);
  const statPending = Number(counts.pending || 0);
  const statTicketBookings = Object.values(bookingCounts).reduce(
    (a, b) => a + Number(b || 0),
    0,
  );
  const menuItems = dashboard?.menu?.items ?? 0;
  const photoCount = dashboard?.menu?.photos ?? 0;

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'overview', label: t('owner.overview') },
    { key: 'reservations', label: t('owner.reservationsTab') },
    { key: 'events', label: t('owner.eventsTab') },
    { key: 'menu', label: t('owner.menuTab') },
    { key: 'tasting', label: t('owner.tastingMenus') },
    { key: 'gallery', label: t('owner.photos') },
    { key: 'hours', label: t('owner.hoursBookingSettings') },
    { key: 'profile', label: t('owner.editProfile') },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/owner"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-coral"
      >
        <ArrowLeft className="h-4 w-4" /> {t('owner.myRestaurants')}
      </Link>

      {/* Header */}
      <div className="mt-4 flex flex-col gap-4 rounded-3xl border border-line bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <SmartImage
          src={r.cover_image_url}
          alt={r.name}
          className="h-24 w-full shrink-0 rounded-2xl sm:w-32"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-ink">{r.name}</h1>
            <StatusBadge status={r.status} />
            {r.is_featured ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-700">
                <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> Featured
              </span>
            ) : null}
          </div>
          {r.rejection_reason ? (
            <p className="mt-1.5 text-sm font-semibold text-red-600">
              {t('owner.rejected', { reason: r.rejection_reason })}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            {r.slug ? (
              <Link
                href={`/restaurants/${r.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-sand"
              >
                <ExternalLink className="h-3.5 w-3.5" /> {t('home.viewRestaurant')}
              </Link>
            ) : null}
            <Button size="sm" variant="outline" loading={busy} onClick={autoTranslate}>
              <Languages className="h-3.5 w-3.5" /> {t('owner.autoTranslate')}
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="hide-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition ${
              tab === item.key
                ? 'border-coral bg-coral text-white shadow-sm'
                : 'border-line bg-white text-ink hover:border-coral'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'overview' ? (
          <div className="grid gap-5">
            {completion ? (
              <div className="rounded-2xl border border-line bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-ink">
                    {t('owner.profileCompletion')}
                  </h2>
                  <span className="text-sm font-extrabold text-coral">
                    {t('owner.percentComplete', { percent: String(completion.percentage) })}
                  </span>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-sand">
                  <div
                    className="h-full rounded-full bg-coral transition-all"
                    style={{ width: `${Math.min(100, completion.percentage)}%` }}
                  />
                </div>
                <p className="mt-3 text-sm text-muted">
                  {completion.is_complete
                    ? t('owner.profileCompleteHint')
                    : t('owner.missing', { items: (completion.missing || []).join(', ') })}
                </p>
                {r.status === 'draft' || r.status === 'rejected' ? (
                  <Button className="mt-4" loading={busy} onClick={submitForReview}>
                    <Send className="h-4 w-4" /> {t('owner.submitAdmin')}
                  </Button>
                ) : r.status === 'pending' ? (
                  <p className="mt-3 text-xs font-semibold text-amber-700">
                    {t('owner.submitForReview')} · {t('status.pending')}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div>
              <h2 className="mb-3 text-base font-extrabold text-ink">{t('owner.atAGlance')}</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {[
                  [t('owner.statReservations'), statReservations, CalendarDays],
                  [t('owner.statPending'), statPending, CalendarDays],
                  [t('owner.statTicketBookings'), statTicketBookings, CalendarDays],
                  [t('owner.statMenuItems'), menuItems, UtensilsCrossed],
                  [t('owner.statPhotos'), photoCount, Star],
                ].map(([label, value, Icon]) => {
                  const IconComp = Icon as typeof CalendarDays;
                  return (
                    <div key={String(label)} className="rounded-2xl border border-line bg-white p-4">
                      <IconComp className="h-4 w-4 text-coral" />
                      <p className="mt-2 text-2xl font-black text-ink">{String(value)}</p>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
                        {String(label)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-base font-extrabold text-ink">{t('owner.upcomingReservations')}</h2>
              {upcoming.length === 0 ? (
                <p className="mt-2 text-sm text-muted">{t('owner.noUpcomingReservations')}</p>
              ) : (
                <div className="mt-3 grid gap-2">
                  {upcoming.slice(0, 5).map((x) => (
                    <div
                      key={x.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream/70 px-3.5 py-2.5 text-sm"
                    >
                      <span className="font-bold text-ink">
                        {x.customer_name || x.code || t('owner.guestCount', { count: String(x.party_size || 0) })}
                      </span>
                      <span className="text-muted">
                        {fmtDate(x.reservation_date)} {fmtTime(x.reservation_time)} ·{' '}
                        {t('owner.guestCount', { count: String(x.party_size || 0) })}
                      </span>
                      <StatusBadge status={x.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setTab('menu')}>
                <UtensilsCrossed className="h-4 w-4" /> {t('owner.menu')}
              </Button>
              <Button variant="outline" onClick={() => setTab('gallery')}>
                {t('owner.galleryPhotos')}
              </Button>
              <Button variant="outline" onClick={() => setTab('reservations')}>
                {t('owner.reservations')}
              </Button>
              <Button variant="outline" onClick={() => setTab('events')}>
                {t('owner.events')}
              </Button>
            </div>
          </div>
        ) : tab === 'reservations' ? (
          <ReservationsTab restaurantId={id} />
        ) : tab === 'events' ? (
          <EventsTab restaurantId={id} />
        ) : tab === 'menu' ? (
          <MenuTab restaurantId={id} />
        ) : tab === 'tasting' ? (
          <TastingTab restaurantId={id} />
        ) : tab === 'gallery' ? (
          <GalleryTab restaurantId={id} />
        ) : tab === 'hours' ? (
          <HoursTab restaurantId={id} />
        ) : (
          <div className="rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6">
            <RestaurantForm
              restaurant={r}
              onSaved={async (saved) => {
                setRestaurant({ ...r, ...saved });
                await load();
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function OwnerRestaurantPage() {
  return (
    <AuthGuard role="owner">
      <OwnerRestaurant />
    </AuthGuard>
  );
}
