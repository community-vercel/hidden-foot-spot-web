'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Lock,
  Minus,
  Plus,
} from 'lucide-react';
import { apiGet, apiPost } from '@/lib/api';
import { dayOnly, errorMessage, fmtDate, fmtTime, sameDay, ymd } from '@/lib/format';
import type { Availability, Reservation, Restaurant } from '@/lib/types';
import { useAuth, useI18n, useUi } from '@/components/providers';
import {
  Button,
  EmptyState,
  ErrorState,
  Modal,
  PageLoader,
  Textarea,
} from '@/components/ui';

const WEEKDAY_SHORT = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function monthGrid(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const leading = (first.getDay() + 6) % 7; // Monday first
  const cells: (Date | null)[] = [];
  for (let i = 0; i < leading; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(month.getFullYear(), month.getMonth(), d));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function ReservePage() {
  const params = useParams<{ identifier: string }>();
  const identifier = decodeURIComponent(params.identifier || '');
  const router = useRouter();
  const { t, locale } = useI18n();
  const { isLoggedIn, isCustomer } = useAuth();
  const { toast } = useUi();

  const today = useMemo(() => dayOnly(new Date()), []);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [date, setDate] = useState<Date>(today);
  const [month, setMonth] = useState<Date>(new Date(today.getFullYear(), today.getMonth(), 1));
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [loadingRestaurant, setLoadingRestaurant] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [partySize, setPartySize] = useState(2);
  const [request, setRequest] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<Reservation | null>(null);

  const loadRestaurant = useCallback(async () => {
    setLoadingRestaurant(true);
    setError(null);
    try {
      const data = await apiGet<Restaurant>(`/restaurants/${encodeURIComponent(identifier)}`, {
        lang: locale,
      });
      setRestaurant(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingRestaurant(false);
    }
  }, [identifier, locale]);

  useEffect(() => {
    loadRestaurant();
  }, [loadRestaurant]);

  const loadSlots = useCallback(async () => {
    setLoadingSlots(true);
    setSlotsError(null);
    setSelectedTime(null);
    try {
      const data = await apiGet<Availability>(
        `/restaurants/${encodeURIComponent(identifier)}/availability`,
        { date: ymd(date) },
      );
      setAvailability(data);
      const max = data?.settings?.max_party_size ?? 12;
      setPartySize((p) => Math.min(Math.max(p, 1), max || 12));
    } catch (err) {
      setSlotsError(errorMessage(err));
    } finally {
      setLoadingSlots(false);
    }
  }, [identifier, date]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const maxParty = availability?.settings?.max_party_size ?? 12;
  const cells = useMemo(() => monthGrid(month), [month]);
  const lastDate = useMemo(
    () => new Date(today.getFullYear(), today.getMonth(), today.getDate() + 365),
    [today],
  );
  const canPrev = new Date(month.getFullYear(), month.getMonth(), 0) >= new Date(today.getFullYear(), today.getMonth(), 1);
  const canNext = new Date(month.getFullYear(), month.getMonth() + 1, 1) <= new Date(lastDate.getFullYear(), lastDate.getMonth(), 1);
  const isClosedDay = (d: Date) =>
    d < today || d > lastDate;

  const submit = async () => {
    if (!restaurant) return;
    if (!selectedTime) {
      toast('error', t('reserve.chooseTime'));
      return;
    }
    if (!isLoggedIn || !isCustomer) {
      toast('info', t('reserve.signIn'));
      router.push(`/login?next=${encodeURIComponent(`/restaurants/${identifier}/reserve`)}`);
      return;
    }
    setSubmitting(true);
    try {
      const reservation = await apiPost<Reservation>('/reservations', {
        restaurantId: restaurant.id,
        reservationDate: ymd(date),
        reservationTime: selectedTime,
        partySize,
        specialRequest: request.trim() || undefined,
      });
      setSuccess(reservation);
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingRestaurant) return <PageLoader />;
  if (error || !restaurant) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState message={error || t('restaurant.notFound')} onRetry={loadRestaurant} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href={`/restaurants/${restaurant.slug || restaurant.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-coral"
      >
        <ArrowLeft className="h-4 w-4" /> {restaurant.name}
      </Link>
      <h1 className="mt-3 text-3xl font-black tracking-tight text-ink">
        {t('reserve.title', { name: restaurant.name })}
      </h1>

      {/* Calendar */}
      <div className="mt-6 rounded-3xl border border-line bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between px-1">
          <span className="flex items-center gap-2 text-sm font-extrabold text-ink">
            <CalendarDays className="h-4 w-4 text-coral" /> {t('reserve.date')}
          </span>
          <span className="text-xs font-bold text-coral">{fmtDate(ymd(date))}</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
            className="rounded-full p-2 text-ink hover:bg-cream disabled:opacity-30"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="text-sm font-extrabold text-ink">
            {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
            className="rounded-full p-2 text-ink hover:bg-cream disabled:opacity-30"
            aria-label="Next month"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-2 grid grid-cols-7 text-center text-[11px] font-extrabold text-muted">
          {WEEKDAY_SHORT.map((w) => (
            <span key={w} className="py-1">
              {w}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            if (!day) return <span key={i} className="h-10" />;
            const selected = sameDay(day, date);
            const isToday = sameDay(day, today);
            const disabled = isClosedDay(day);
            return (
              <button
                key={i}
                type="button"
                disabled={disabled}
                onClick={() => setDate(day)}
                className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition ${
                  selected
                    ? 'bg-coral font-extrabold text-white shadow-sm'
                    : disabled
                      ? 'text-muted/35'
                      : isToday
                        ? 'border border-coral text-ink hover:bg-sage'
                        : 'text-ink hover:bg-sage'
                }`}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>
      </div>

      {/* Slots */}
      <h2 className="mt-7 mb-3 text-lg font-extrabold text-ink">{t('reserve.availableTimes')}</h2>
      {loadingSlots ? (
        <PageLoader label={t('common.loading')} />
      ) : slotsError ? (
        <ErrorState message={slotsError} onRetry={loadSlots} />
      ) : !availability || !availability.is_open ? (
        <EmptyState
          icon={<Clock className="h-6 w-6" />}
          title={t('restaurant.closedTitle')}
          subtitle={availability?.reason || t('reserve.pickAnother')}
        />
      ) : !availability.reservations_enabled ? (
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title={t('restaurant.unavailableTitle')}
          subtitle={availability.reason || t('reserve.notAccepting')}
        />
      ) : !availability.slots?.length ? (
        <EmptyState
          icon={<Clock className="h-6 w-6" />}
          title={t('reserve.noSlots')}
          subtitle={t('reserve.noSlotsSubtitle')}
        />
      ) : (
        <>
          {availability.opening_time && availability.closing_time ? (
            <p className="mb-2 text-xs text-muted">
              {t('reserve.openHours', {
                open: fmtTime(availability.opening_time),
                close: fmtTime(availability.closing_time),
              })}
            </p>
          ) : null}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {availability.slots.map((slot) => {
              const enabled = Boolean(slot.is_available);
              const selected = selectedTime === slot.time;
              return (
                <button
                  key={slot.time}
                  type="button"
                  disabled={!enabled}
                  onClick={() => setSelectedTime(slot.time)}
                  className={`rounded-2xl border px-2 py-2.5 text-center transition ${
                    selected
                      ? 'border-coral bg-coral text-white shadow-sm'
                      : enabled
                        ? 'border-line bg-white text-ink hover:border-coral'
                        : 'cursor-not-allowed border-transparent bg-sand/60 text-muted/50'
                  }`}
                >
                  <span
                    className={`block text-sm font-extrabold ${enabled ? '' : 'line-through'}`}
                  >
                    {fmtTime(slot.time)}
                  </span>
                  <span className={`block text-[10px] font-semibold ${selected ? 'text-white/90' : 'text-muted'}`}>
                    {enabled ? t('reserve.left', { count: String(slot.remaining) }) : '—'}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-xs text-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {t('reserve.greyedSlots')}
          </p>
        </>
      )}

      {/* Party size */}
      <h2 className="mt-7 mb-3 text-lg font-extrabold text-ink">{t('reserve.partySize')}</h2>
      <div className="flex items-center gap-3 rounded-3xl border border-line bg-white p-3">
        <button
          type="button"
          disabled={partySize <= 1}
          onClick={() => setPartySize((p) => Math.max(1, p - 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-sand text-ink hover:bg-sage disabled:opacity-40"
          aria-label="Fewer guests"
        >
          <Minus className="h-4 w-4" />
        </button>
        <div className="flex-1 text-center">
          <p className="text-base font-extrabold text-ink">
            {t(partySize === 1 ? 'reserve.guestCount' : 'reserve.guestCountPlural', {
              count: String(partySize),
            })}
          </p>
          <p className="text-xs text-muted">
            {t('reserve.maxGuests', { count: String(maxParty) })}
          </p>
        </div>
        <button
          type="button"
          disabled={partySize >= maxParty}
          onClick={() => setPartySize((p) => Math.min(maxParty, p + 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-sand text-ink hover:bg-sage disabled:opacity-40"
          aria-label="More guests"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Special request */}
      <h2 className="mt-7 mb-3 text-lg font-extrabold text-ink">
        {t('reserve.specialRequests')}
      </h2>
      <Textarea
        rows={3}
        placeholder={t('reserve.specialHint')}
        value={request}
        onChange={(e) => setRequest(e.target.value)}
      />

      <div className="mt-7">
        <Button size="lg" className="w-full" loading={submitting} onClick={submit}>
          <Check className="h-4 w-4" /> {t('reserve.confirm')}
        </Button>
        {!isLoggedIn ? (
          <p className="mt-3 text-center text-xs text-muted">{t('reserve.signInNote')}</p>
        ) : null}
      </div>

      {/* Success dialog */}
      <Modal
        open={Boolean(success)}
        onClose={() => {
          setSuccess(null);
          router.push('/bookings');
        }}
        title={t('reserve.submittedTitle')}
        maxWidth="max-w-md"
      >
        {success ? (
          <div className="text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-100">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-500 text-white">
                <Check className="h-8 w-8" />
              </div>
            </div>
            <p className="mt-3 text-sm text-muted">{restaurant.name}</p>
            <div className="mt-4 grid gap-2 rounded-2xl border border-line bg-cream p-4 text-left text-sm">
              {[
                [t('reservation.date'), fmtDate(ymd(date))],
                [t('reservation.time'), fmtTime(selectedTime)],
                [
                  t('reservation.guests'),
                  t(partySize === 1 ? 'reserve.guestCount' : 'reserve.guestCountPlural', {
                    count: String(partySize),
                  }),
                ],
                [
                  t('common.status'),
                  success.status === 'confirmed' ? t('status.confirmed') : t('status.pending'),
                ],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <span className="text-muted">{label}</span>
                  <span className="font-bold text-ink">{value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-extrabold text-ink">
              {t('event.bookingCode', { code: success.code || '—' })}
            </div>
            <Button
              className="mt-5 w-full"
              onClick={() => {
                setSuccess(null);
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
