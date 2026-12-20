'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  Plus,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/api';
import { errorMessage, fmtDate, fmtMoney, fmtTime } from '@/lib/format';
import type { EventBooking, EventItem, TicketType } from '@/lib/types';
import { useI18n, useUi } from '@/components/providers';
import { AuthGuard } from '@/components/guards';
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  PageLoader,
  Select,
  SmartImage,
  StatusBadge,
  Textarea,
} from '@/components/ui';

function OwnerEvent() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { t } = useI18n();
  const { toast, confirm } = useUi();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [bookings, setBookings] = useState<EventBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [ticketOpen, setTicketOpen] = useState(false);
  const [tName, setTName] = useState('');
  const [tDesc, setTDesc] = useState('');
  const [tPrice, setTPrice] = useState('');
  const [tQty, setTQty] = useState('');
  const [tCurrency, setTCurrency] = useState('USD');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ev, tk, bk] = await Promise.all([
        apiGet<EventItem>(`/owner/events/${id}`),
        apiGet<TicketType[]>(`/owner/events/${id}/tickets`),
        apiGet<EventBooking[]>(`/owner/events/${id}/bookings`, { page: 1, limit: 50 }),
      ]);
      setEvent(ev);
      setTickets(Array.isArray(tk) ? tk : []);
      setBookings(Array.isArray(bk) ? bk : []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (action: 'publish' | 'cancel' | 'delete') => {
    if (action === 'delete') {
      const ok = await confirm({
        title: t('owner.deleteEvent'),
        message: t('owner.cannotUndo'),
        confirmLabel: t('common.delete'),
        destructive: true,
      });
      if (!ok) return;
    }
    if (action === 'cancel') {
      const ok = await confirm({
        title: t('owner.cancelEvent'),
        message: event?.title,
        confirmLabel: t('owner.cancelEvent'),
        destructive: true,
      });
      if (!ok) return;
    }
    setBusy(true);
    try {
      if (action === 'publish') await apiPost(`/owner/events/${id}/publish`);
      else if (action === 'cancel') await apiPost(`/owner/events/${id}/cancel`);
      else {
        await apiDelete(`/owner/events/${id}`);
        toast('success', t('success.deleted'));
        if (event?.restaurant_id) router.push(`/owner/restaurants/${event.restaurant_id}`);
        else router.push('/owner');
        return;
      }
      toast('success', t('owner.eventUpdated'));
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const createTicket = async () => {
    if (!tName.trim() || tPrice === '' || tQty === '' || Number.isNaN(Number(tPrice)) || Number.isNaN(Number(tQty))) {
      toast('error', t('errors.validation'));
      return;
    }
    setBusy(true);
    try {
      await apiPost(`/owner/events/${id}/tickets`, {
        name: tName.trim(),
        description: tDesc.trim() || undefined,
        price: Number(tPrice),
        currency: tCurrency,
        quantityTotal: Number(tQty),
      });
      toast('success', t('success.saved'));
      setTicketOpen(false);
      setTName('');
      setTDesc('');
      setTPrice('');
      setTQty('');
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteTicket = async (ticket: TicketType) => {
    const ok = await confirm({
      title: t('owner.deleteTicketType'),
      message: t('owner.deleteTicketTypeMessage', { name: ticket.name }),
      confirmLabel: t('common.delete'),
      destructive: true,
    });
    if (!ok) return;
    try {
      await apiDelete(`/owner/tickets/${ticket.id}`);
      toast('success', t('success.deleted'));
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  const updateBooking = async (b: EventBooking, status: 'confirmed' | 'cancelled', ownerNote?: string) => {
    if (status === 'cancelled') {
      const ok = await confirm({
        title: t('status.cancelled'),
        message: b.code || b.customer_name || '',
        confirmLabel: t('common.confirm'),
        destructive: true,
      });
      if (!ok) return;
    }
    setBusy(true);
    try {
      await apiPatch(`/owner/bookings/${b.id}/status`, {
        status,
        ownerNote: ownerNote?.trim() || undefined,
      });
      toast('success', t('owner.bookingUpdated') || t('common.save'));
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading && !event) return <PageLoader />;
  if (error || !event) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState message={error || t('event.notFound')} onRetry={load} />
      </div>
    );
  }

  const e = event;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href={e.restaurant_id ? `/owner/restaurants/${e.restaurant_id}` : '/owner'}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-coral"
      >
        <ArrowLeft className="h-4 w-4" /> {t('owner.eventsTab')}
      </Link>

      {/* Event header */}
      <div className="mt-4 flex flex-col gap-4 rounded-3xl border border-line bg-white p-5 shadow-sm sm:flex-row">
        <SmartImage
          src={e.cover_image_url || e.restaurant_cover_image_url}
          alt={e.title}
          className="h-32 w-full shrink-0 rounded-2xl sm:w-48"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-ink">{e.title}</h1>
            <StatusBadge status={e.status} />
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-4 text-sm font-semibold text-muted">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-coral" /> {fmtDate(e.event_date)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-coral" /> {fmtTime(e.start_time)}
              {e.end_time ? ` – ${fmtTime(e.end_time)}` : ''}
            </span>
          </p>
          {e.description ? (
            <p className="mt-2 line-clamp-2 text-sm text-muted">{e.description}</p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            {e.status === 'draft' ? (
              <Button size="sm" loading={busy} onClick={() => act('publish')}>
                <Check className="h-3.5 w-3.5" /> {t('owner.publish')}
              </Button>
            ) : null}
            {e.status === 'published' ? (
              <Button size="sm" variant="outline" loading={busy} onClick={() => act('cancel')}>
                <X className="h-3.5 w-3.5" /> {t('owner.cancelEvent')}
              </Button>
            ) : null}
            <Button size="sm" variant="ghost" className="text-red-600" onClick={() => act('delete')}>
              <Trash2 className="h-3.5 w-3.5" /> {t('common.delete')}
            </Button>
          </div>
        </div>
      </div>

      {/* Tickets */}
      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-ink">
            <Ticket className="mr-1.5 inline h-5 w-5 text-coral" />
            {t('owner.ticketTypes')}
          </h2>
          <Button size="sm" onClick={() => setTicketOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> {t('owner.addTicketType')}
          </Button>
        </div>
        {tickets.length === 0 ? (
          <EmptyState title={t('event.noTicketsAvailable')} />
        ) : (
          <div className="grid gap-3">
            {tickets.map((ticket) => {
              const total = ticket.quantity_total ?? 0;
              const sold = ticket.quantity_sold ?? 0;
              const pct = total > 0 ? Math.min(100, (sold / total) * 100) : 0;
              return (
                <div key={ticket.id} className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-ink">{ticket.name}</p>
                      {ticket.description ? (
                        <p className="mt-0.5 text-xs text-muted">{ticket.description}</p>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-sm font-extrabold text-coral">
                      {fmtMoney(ticket.price, ticket.currency || 'USD')}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand">
                      <div className="h-full rounded-full bg-coral" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-bold text-muted">
                      {t('owner.soldCount', { sold: String(sold), total: String(total) })}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteTicket(ticket)}
                      className="rounded-full p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
                      aria-label={t('common.delete')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Bookings */}
      <section className="mt-9">
        <h2 className="mb-3 text-xl font-extrabold text-ink">{t('owner.ticketBookings')}</h2>
        {bookings.length === 0 ? (
          <EmptyState title={t('owner.noBookings')} />
        ) : (
          <div className="grid gap-3">
            {bookings.map((b) => (
              <div key={b.id} className="rounded-2xl border border-line bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-ink">
                      {b.customer_name || b.code || t('owner.booking')}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {b.code ? `${b.code} · ` : ''}
                      {b.customer_email || ''}
                      {b.customer_phone ? ` · ${b.customer_phone}` : ''}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                  <span>
                    {(b.items || [])
                      .map((i) => `${i.quantity} × ${i.ticket_name || i.name || 'Ticket'}`)
                      .join(', ') || '—'}
                  </span>
                  <span className="font-extrabold text-ink">
                    {fmtMoney(b.total_amount, b.currency || 'USD')}
                  </span>
                </div>
                {b.special_request ? (
                  <p className="mt-2 rounded-xl bg-cream/70 px-3 py-2 text-xs text-ink">
                    {t('reservation.specialRequest')}: {b.special_request}
                  </p>
                ) : null}
                {b.owner_note ? (
                  <p className="mt-2 text-xs text-muted">
                    {t('owner.ownerNote')}: {b.owner_note}
                  </p>
                ) : null}
                {b.status !== 'cancelled' ? (
                  <div className="mt-3 flex flex-wrap justify-end gap-2">
                    {b.status === 'pending' ? (
                      <Button size="sm" loading={busy} onClick={() => updateBooking(b, 'confirmed')}>
                        <Check className="h-3.5 w-3.5" /> {t('status.confirmed')}
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      variant="dangerOutline"
                      loading={busy}
                      onClick={() => updateBooking(b, 'cancelled')}
                    >
                      <X className="h-3.5 w-3.5" /> {t('status.cancelled')}
                    </Button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Add ticket modal */}
      <Modal open={ticketOpen} onClose={() => setTicketOpen(false)} title={t('owner.addTicketType')}>
        <div className="grid gap-4">
          <Input label={t('owner.name')} value={tName} onChange={(ev) => setTName(ev.target.value)} />
          <Textarea
            label={t('owner.descriptionOptional')}
            rows={2}
            value={tDesc}
            onChange={(ev) => setTDesc(ev.target.value)}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label={t('owner.priceUsd')}
              type="number"
              min={0}
              step="0.01"
              value={tPrice}
              onChange={(ev) => setTPrice(ev.target.value)}
            />
            <Select label="Currency" value={tCurrency} onChange={(ev) => setTCurrency(ev.target.value)}>
              <option value="USD">USD</option>
              <option value="VND">VND</option>
            </Select>
            <Input
              label={t('owner.totalQuantity')}
              type="number"
              min={0}
              value={tQty}
              onChange={(ev) => setTQty(ev.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setTicketOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button loading={busy} onClick={createTicket}>
              {t('owner.create')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function OwnerEventPage() {
  return (
    <AuthGuard role="owner">
      <OwnerEvent />
    </AuthGuard>
  );
}
