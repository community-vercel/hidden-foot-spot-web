'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Ticket, Users, Wallet, X } from 'lucide-react';
import { apiGet, apiPatch } from '@/lib/api';
import { errorMessage, fmtDate, fmtMoney, fmtTime } from '@/lib/format';
import type { EventBooking, Reservation } from '@/lib/types';
import { useI18n, useUi } from '@/components/providers';
import { AuthGuard } from '@/components/guards';
import { Button, EmptyState, ErrorState, PageLoader, SmartImage, StatusBadge } from '@/components/ui';

function BookingsContent() {
  const { t, locale } = useI18n();
  const { toast, confirm } = useUi();
  const [tab, setTab] = useState<'tables' | 'tickets'>('tables');
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [bookings, setBookings] = useState<EventBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, bks] = await Promise.all([
        apiGet<Reservation[]>('/reservations', { page: 1, limit: 50 }),
        apiGet<EventBooking[]>('/event-bookings', { page: 1, limit: 50 }),
      ]);
      setReservations(Array.isArray(res) ? res : []);
      setBookings(Array.isArray(bks) ? bks : []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cancelReservation = async (r: Reservation) => {
    const ok = await confirm({
      title: t('bookings.cancelTitle'),
      message: t('bookings.cancelMessage', {
        code: r.code || t('bookings.thisReservation'),
        restaurant: r.restaurant_name || t('bookings.restaurantFallback'),
      }),
      confirmLabel: t('bookings.cancelConfirm'),
      destructive: true,
    });
    if (!ok) return;
    try {
      await apiPatch(`/reservations/${r.id}/cancel`);
      toast('success', t('success.cancelled'));
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  const cancelBooking = async (b: EventBooking) => {
    const ok = await confirm({
      title: t('bookings.cancelBookingTitle'),
      message: t('bookings.cancelBookingMessage', {
        code: b.code || t('bookings.thisBooking'),
      }),
      confirmLabel: t('bookings.cancelBookingConfirm'),
      destructive: true,
    });
    if (!ok) return;
    try {
      await apiPatch(`/event-bookings/${b.id}/cancel`);
      toast('success', t('success.cancelled'));
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral">
        {t('nav.bookings')}
      </p>
      <h1 className="mt-1 text-3xl font-black tracking-tight text-ink sm:text-4xl">
        {t('bookings.title')}
      </h1>

      <div className="mt-6 inline-flex rounded-full bg-sand p-1">
        {(
          [
            ['tables', t('bookings.tables')],
            ['tickets', t('bookings.tickets')],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`rounded-full px-5 py-2 text-sm font-extrabold transition ${
              tab === value ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading ? (
          <PageLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : tab === 'tables' ? (
          reservations.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="h-6 w-6" />}
              title={t('bookings.noTables')}
              subtitle={t('bookings.noTablesSubtitle')}
              action={
                <Link
                  href="/restaurants"
                  className="inline-flex rounded-full bg-coral px-5 py-2.5 text-sm font-bold text-white hover:bg-coraldark"
                >
                  {t('nav.exploreRestaurants')}
                </Link>
              }
            />
          ) : (
            <div className="grid gap-3">
              {reservations.map((r) => {
                const canCancel = r.status === 'pending' || r.status === 'confirmed';
                const href = r.restaurant_slug ? `/restaurants/${r.restaurant_slug}` : null;
                return (
                  <div key={r.id} className="rounded-3xl border border-line bg-white p-4">
                    <div className="flex items-start gap-4">
                      <SmartImage
                        src={r.restaurant_cover_image_url}
                        alt={r.restaurant_name || ''}
                        className="h-20 w-20 shrink-0 rounded-2xl"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          {href ? (
                            <Link
                              href={href}
                              className="text-base font-extrabold leading-snug text-ink hover:text-coral"
                            >
                              {r.restaurant_name || t('bookings.restaurantFallback')}
                            </Link>
                          ) : (
                            <span className="text-base font-extrabold leading-snug text-ink">
                              {r.restaurant_name || t('bookings.restaurantFallback')}
                            </span>
                          )}
                          <StatusBadge status={r.status} />
                        </div>
                        <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-muted">
                          <CalendarDays className="h-3.5 w-3.5 text-coral" />
                          {fmtDate(r.reservation_date)} · {fmtTime(r.reservation_time)}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-muted">
                          <Users className="h-3.5 w-3.5 text-coral" />
                          {r.party_size} {t('common.guest')}(s)
                        </p>
                        {r.code ? (
                          <p className="mt-1 text-xs font-extrabold tracking-wider text-ink">
                            {r.code}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    {canCancel ? (
                      <div className="mt-3 flex justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-coral"
                          onClick={() => cancelReservation(r)}
                        >
                          <X className="h-3.5 w-3.5" /> {t('bookings.cancelConfirm')}
                        </Button>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={<Ticket className="h-6 w-6" />}
            title={t('bookings.noTickets')}
            subtitle={t('bookings.noTicketsSubtitle')}
            action={
              <Link
                href="/events"
                className="inline-flex rounded-full bg-coral px-5 py-2.5 text-sm font-bold text-white hover:bg-coraldark"
              >
                {t('nav.events')}
              </Link>
            }
          />
        ) : (
          <div className="grid gap-3">
            {bookings.map((b) => {
              const canCancel = b.status !== 'cancelled';
              const href = b.event_slug ? `/events/${b.event_slug}` : null;
              return (
                <div key={b.id} className="rounded-3xl border border-line bg-white p-4">
                  <div className="flex items-start gap-4">
                    <SmartImage
                      src={b.event_cover_image_url}
                      alt={b.event_title || ''}
                      className="h-20 w-20 shrink-0 rounded-2xl"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        {href ? (
                          <Link
                            href={href}
                            className="text-base font-extrabold leading-snug text-ink hover:text-coral"
                          >
                            {b.event_title || t('bookings.eventFallback')}
                          </Link>
                        ) : (
                          <span className="text-base font-extrabold leading-snug text-ink">
                            {b.event_title || t('bookings.eventFallback')}
                          </span>
                        )}
                        <StatusBadge status={b.status} />
                      </div>
                      <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-muted">
                        <CalendarDays className="h-3.5 w-3.5 text-coral" /> {fmtDate(b.event_date)}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-muted">
                        <Wallet className="h-3.5 w-3.5 text-coral" />
                        {fmtMoney(b.total_amount, b.currency || 'USD')}
                      </p>
                      {b.code ? (
                        <p className="mt-1 text-xs font-extrabold tracking-wider text-ink">
                          {b.code}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  {canCancel ? (
                    <div className="mt-3 flex justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-coral"
                        onClick={() => cancelBooking(b)}
                      >
                        <X className="h-3.5 w-3.5" /> {t('bookings.cancelBookingConfirm')}
                      </Button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BookingsPage() {
  return (
    <AuthGuard role="customer" message={undefined}>
      <BookingsContent />
    </AuthGuard>
  );
}
