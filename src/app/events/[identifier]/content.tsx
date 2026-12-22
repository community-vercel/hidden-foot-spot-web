'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Flag,
  MapPin,
  Minus,
  Plus,
  Ticket,
} from 'lucide-react';
import { apiGet, apiPost } from '@/lib/api';
import { errorMessage, fmtDate, fmtMoney, fmtTime } from '@/lib/format';
import type { EventBooking, EventItem } from '@/lib/types';
import { useAuth, useI18n, useUi } from '@/components/providers';
import { ReportModal } from '@/components/report-modal';
import {
  Button,
  ErrorState,
  Modal,
  PageLoader,
  SmartImage,
  StatusBadge,
  Textarea,
} from '@/components/ui';

export default function EventDetailPage() {
  const params = useParams<{ identifier: string }>();
  const identifier = decodeURIComponent(params.identifier || '');
  const router = useRouter();
  const { t, locale } = useI18n();
  const { isLoggedIn, isCustomer } = useAuth();
  const { toast } = useUi();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [request, setRequest] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<EventBooking | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<EventItem>(`/events/${encodeURIComponent(identifier)}`, {
        lang: locale,
      });
      setEvent(data);
      const initial: Record<string, number> = {};
      for (const ticket of data?.ticket_types || []) initial[ticket.id] = 0;
      setQty(initial);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [identifier, locale]);

  useEffect(() => {
    load();
  }, [load]);

  const total = useMemo(() => {
    if (!event) return 0;
    let sum = 0;
    for (const ticket of event.ticket_types || []) {
      sum += Number(ticket.price || 0) * (qty[ticket.id] || 0);
    }
    return sum;
  }, [event, qty]);

  const currency = event?.ticket_types?.[0]?.currency || 'USD';

  const book = async () => {
    if (!event) return;
    if (!isLoggedIn || !isCustomer) {
      toast('info', t('event.signInToBook'));
      router.push(`/login?next=${encodeURIComponent(`/events/${identifier}`)}`);
      return;
    }
    const items = Object.entries(qty)
      .filter(([, value]) => value > 0)
      .map(([ticketTypeId, quantity]) => ({ ticketTypeId, quantity }));
    if (!items.length) {
      toast('error', t('event.selectTicket'));
      return;
    }
    setSubmitting(true);
    try {
      const result = await apiPost<EventBooking>(`/events/${event.id}/bookings`, {
        items,
        specialRequest: request.trim() || undefined,
      });
      setBooking(result);
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;
  if (error || !event) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState message={error || t('event.notFound')} onRetry={load} />
      </div>
    );
  }

  const e = event;
  const cover = e.cover_image_url || e.restaurant_cover_image_url;
  const tickets = e.ticket_types || [];
  const canBook = isLoggedIn && isCustomer;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-coral"
      >
        <ArrowLeft className="h-4 w-4" /> {t('common.back')}
      </button>

      <div className="relative mt-4 h-56 overflow-hidden rounded-[28px] bg-sand sm:h-80">
        <SmartImage src={cover} alt={e.title} className="h-full w-full" />
        <div className="absolute right-4 top-4 flex gap-2">
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            title={t('restaurant.report')}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-ink shadow-sm hover:scale-105"
          >
            <Flag className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-black leading-tight tracking-tight text-ink">
              {e.title}
            </h1>
            {e.status ? <StatusBadge status={e.status} /> : null}
          </div>

          <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-ink">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-coral" /> {fmtDate(e.event_date)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-coral" /> {fmtTime(e.start_time)}
              {e.end_time ? ` – ${fmtTime(e.end_time)}` : ''}
            </span>
            {e.min_price !== null && e.min_price !== undefined ? (
              <span className="font-extrabold text-coral">
                {t('home.fromPrice', { price: fmtMoney(e.min_price) })}
              </span>
            ) : null}
          </div>

          {e.restaurant_name ? (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5">
              <SmartImage
                src={e.restaurant_cover_image_url}
                alt={e.restaurant_name}
                className="h-14 w-14 shrink-0 rounded-xl"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-ink">{e.restaurant_name}</p>
                <p className="truncate text-xs text-muted">
                  {[e.restaurant_city, e.restaurant_country].filter(Boolean).join(', ')}
                </p>
              </div>
              {e.restaurant_slug ? (
                <Link
                  href={`/restaurants/${e.restaurant_slug}`}
                  className="flex items-center gap-0.5 text-xs font-bold text-coral"
                >
                  {t('common.viewAll')} <ChevronRight className="h-4 w-4" />
                </Link>
              ) : null}
            </div>
          ) : null}

          {e.restaurant_google_maps_url ? (
            <a
              href={e.restaurant_google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-ink hover:bg-sand"
            >
              <MapPin className="h-4 w-4 text-coral" /> {t('event.openInMaps')}
            </a>
          ) : null}

          {e.description ? (
            <section className="mt-7">
              <h2 className="text-xl font-black text-ink">{t('event.about')}</h2>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink/85">
                {e.description}
              </p>
            </section>
          ) : null}
        </div>

        {/* Ticket booking panel */}
        <aside className="rounded-3xl border border-line bg-white p-5 lg:sticky lg:top-24 lg:self-start">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
            <Ticket className="h-5 w-5 text-coral" /> {t('event.tickets')}
          </h2>

          {tickets.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{t('event.noTicketsAvailable')}</p>
          ) : (
            <div className="mt-4 grid gap-3">
              {tickets.map((ticket) => {
                const q = qty[ticket.id] || 0;
                const remaining = ticket.quantity_remaining ?? 0;
                const soldOut = remaining <= 0;
                return (
                  <div key={ticket.id} className="rounded-2xl border border-line bg-cream/60 p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-extrabold text-ink">{ticket.name}</p>
                        {ticket.description ? (
                          <p className="mt-0.5 text-xs text-muted">{ticket.description}</p>
                        ) : null}
                      </div>
                      <span className="shrink-0 text-sm font-extrabold text-coral">
                        {fmtMoney(ticket.price, ticket.currency || 'USD')}
                      </span>
                    </div>
                    <p className={`mt-1.5 text-xs ${soldOut ? 'font-bold text-red-600' : 'text-muted'}`}>
                      {soldOut
                        ? t('event.soldOut')
                        : t('event.remaining', {
                            count: String(remaining),
                            price: fmtMoney(ticket.price, ticket.currency || 'USD'),
                          })}
                    </p>
                    <div className="mt-2 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={soldOut || q <= 0}
                        onClick={() => setQty((prev) => ({ ...prev, [ticket.id]: Math.max(0, (prev[ticket.id] || 0) - 1) }))}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white text-ink hover:bg-sand disabled:opacity-35"
                        aria-label="Remove one"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-extrabold text-ink">{q}</span>
                      <button
                        type="button"
                        disabled={soldOut || q >= remaining || q >= 50}
                        onClick={() => setQty((prev) => ({ ...prev, [ticket.id]: Math.min(remaining, 50, (prev[ticket.id] || 0) + 1) }))}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white text-ink hover:bg-sand disabled:opacity-35"
                        aria-label="Add one"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tickets.length ? (
            <>
              <div className="mt-4">
                <Textarea
                  label={t('event.specialRequests')}
                  rows={3}
                  placeholder={t('event.specialHint')}
                  value={request}
                  onChange={(ev) => setRequest(ev.target.value)}
                />
              </div>
              <Button className="mt-4 w-full" loading={submitting} onClick={book}>
                <Ticket className="h-4 w-4" />
                {total > 0
                  ? t('event.bookTicketsTotal', { total: fmtMoney(total, currency) })
                  : t('event.bookTickets')}
              </Button>
              {!canBook ? (
                <p className="mt-2 text-center text-xs text-muted">{t('event.signInToBook')}</p>
              ) : null}
            </>
          ) : null}
        </aside>
      </div>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        entityType="event"
        entityId={e.id}
      />

      <Modal
        open={Boolean(booking)}
        onClose={() => {
          setBooking(null);
          router.push('/bookings');
        }}
        title={t('event.submittedTitle')}
        maxWidth="max-w-md"
      >
        {booking ? (
          <div className="text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-100">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-500 text-white">
                <Check className="h-8 w-8" />
              </div>
            </div>
            <p className="mt-3 text-sm text-muted">{booking.event_title || e.title}</p>
            <div className="mt-4 grid gap-2 rounded-2xl border border-line bg-cream p-4 text-left text-sm">
              {[
                [t('reservation.date'), fmtDate(booking.event_date || e.event_date)],
                [t('reservation.time'), fmtTime(booking.start_time || e.start_time)],
                [
                  t('event.tickets'),
                  booking.items?.length
                    ? booking.items.map((i) => `${i.quantity} × ${i.ticket_name || i.name || 'Ticket'}`).join(', ')
                    : '—',
                ],
                [
                  t('common.status'),
                  booking.status ? t(`status.${booking.status}`) === `status.${booking.status}` ? booking.status : t(`status.${booking.status}`) : '—',
                ],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <span className="text-muted">{label}</span>
                  <span className="text-right font-bold text-ink">{value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3">
              <p className="text-sm font-extrabold text-ink">
                {t('event.bookingCode', { code: booking.code || '—' })}
              </p>
              <p className="mt-1 text-xs font-bold text-ink">
                {t('event.totalLabel', {
                  total: fmtMoney(booking.total_amount, booking.currency || currency),
                })}
              </p>
            </div>
            <Button
              className="mt-5 w-full"
              onClick={() => {
                setBooking(null);
                router.push('/bookings');
              }}
            >
              {t('common.done')}
            </Button>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
