'use client';

import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Check, Clock, Users, X } from 'lucide-react';
import { apiGet, apiPatch } from '@/lib/api';
import { errorMessage, fmtDate, fmtTime } from '@/lib/format';
import type { Reservation } from '@/lib/types';
import { useI18n, useUi } from '@/components/providers';
import {
  Button,
  EmptyState,
  ErrorState,
  Modal,
  PageLoader,
  StatusBadge,
  Textarea,
} from '@/components/ui';

export function ReservationsTab({ restaurantId }: { restaurantId: string }) {
  const { t } = useI18n();
  const { toast, confirm } = useUi();
  const [items, setItems] = useState<Reservation[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState<Reservation | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<Reservation[]>(
        `/owner/restaurants/${restaurantId}/reservations`,
        { status: statusFilter || undefined, page: 1, limit: 50 },
      );
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [restaurantId, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openDetail = (r: Reservation) => {
    setActive(r);
    setNote(r.owner_note || '');
  };

  const setStatus = async (r: Reservation, next: string) => {
    if (next === 'cancelled' || next === 'declined') {
      const ok = await confirm({
        title: t('common.confirm'),
        message: `${t('status.' + next)} — ${r.code || ''}`,
        confirmLabel: t('common.confirm'),
        destructive: true,
      });
      if (!ok) return;
    }
    setBusy(true);
    try {
      await apiPatch(`/owner/reservations/${r.id}`, {
        status: next,
        ownerNote: note.trim() || undefined,
      });
      toast('success', t('status.' + next) || t('common.save'));
      setActive(null);
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const saveNote = async () => {
    if (!active) return;
    setBusy(true);
    try {
      await apiPatch(`/owner/reservations/${active.id}`, { ownerNote: note.trim() });
      toast('success', t('common.save'));
      setActive(null);
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading && items.length === 0) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold text-ink">{t('owner.reservationsTab')}</h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-ink outline-none focus:border-coral"
        >
          <option value="">{t('common.all')}</option>
          {['pending', 'confirmed', 'completed', 'declined', 'cancelled'].map((s) => (
            <option key={s} value={s}>
              {t(`status.${s}`) === `status.${s}` ? s : t(`status.${s}`)}
            </option>
          ))}
        </select>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title={t('owner.noReservations')}
          subtitle={t('owner.noReservationsSubtitle')}
        />
      ) : (
        <div className="grid gap-3">
          {items.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => openDetail(r)}
              className="rounded-2xl border border-line bg-white p-4 text-left transition hover:border-coral/60 hover:shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-ink">
                  {r.customer_name || r.code || t('owner.customer')}
                </span>
                <StatusBadge status={r.status} />
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-coral" /> {fmtDate(r.reservation_date)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-coral" /> {fmtTime(r.reservation_time)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-coral" />{' '}
                  {t('owner.guestCount', { count: String(r.party_size || 0) })}
                </span>
                {r.code ? <span className="font-bold text-ink">{r.code}</span> : null}
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal open={Boolean(active)} onClose={() => setActive(null)} title={t('owner.reservationDetails')}>
        {active ? (
          <div className="grid gap-4">
            <div className="flex items-center justify-between gap-2">
              <StatusBadge status={active.status} />
              {active.code ? (
                <span className="text-sm font-extrabold tracking-wider text-ink">{active.code}</span>
              ) : null}
            </div>
            <div className="grid gap-2 rounded-2xl border border-line bg-cream/60 p-4 text-sm">
              {[
                [t('reservation.date'), fmtDate(active.reservation_date)],
                [t('reservation.time'), fmtTime(active.reservation_time)],
                [
                  t('reservation.guests'),
                  t('owner.guestCount', { count: String(active.party_size || 0) }),
                ],
                [t('bookings.tables'), String(active.tables_count || 1)],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <span className="text-muted">{label}</span>
                  <span className="font-bold text-ink">{value}</span>
                </div>
              ))}
            </div>
            {active.customer_name || active.customer_email || active.customer_phone ? (
              <div className="grid gap-1.5 rounded-2xl border border-line p-4 text-sm">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">
                  {t('owner.customer')}
                </p>
                {active.customer_name ? <p className="font-bold text-ink">{active.customer_name}</p> : null}
                {active.customer_email ? <p className="text-muted">{active.customer_email}</p> : null}
                {active.customer_phone ? <p className="text-muted">{active.customer_phone}</p> : null}
              </div>
            ) : null}
            {active.special_request ? (
              <div className="rounded-2xl border border-line p-4 text-sm">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">
                  {t('reservation.specialRequest')}
                </p>
                <p className="mt-1 text-ink">{active.special_request}</p>
              </div>
            ) : null}
            <Textarea
              label={t('owner.ownerNote')}
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="flex flex-wrap justify-end gap-2">
              {active.status === 'pending' ? (
                <>
                  <Button variant="dangerOutline" disabled={busy} onClick={() => setStatus(active, 'declined')}>
                    <X className="h-4 w-4" /> {t('owner.declineReservation')}
                  </Button>
                  <Button disabled={busy} onClick={() => setStatus(active, 'confirmed')}>
                    <Check className="h-4 w-4" /> {t('status.confirmed')}
                  </Button>
                </>
              ) : null}
              {active.status === 'confirmed' ? (
                <>
                  <Button variant="dangerOutline" disabled={busy} onClick={() => setStatus(active, 'cancelled')}>
                    {t('status.cancelled')}
                  </Button>
                  <Button disabled={busy} onClick={() => setStatus(active, 'completed')}>
                    <Check className="h-4 w-4" /> {t('owner.completeReservation')}
                  </Button>
                </>
              ) : null}
              <Button variant="outline" loading={busy} onClick={saveNote}>
                {t('common.save')}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
