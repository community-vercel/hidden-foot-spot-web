'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiGet, apiPut } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import { DAY_NAMES } from '@/lib/constants';
import type { OpeningHour, ReservationSettings } from '@/lib/types';
import { useI18n, useUi } from '@/components/providers';
import {
  Button,
  ErrorState,
  Input,
  PageLoader,
  Select,
  Toggle,
} from '@/components/ui';

type HourDraft = {
  dayOfWeek: number;
  isClosed: boolean;
  openTime: string;
  closeTime: string;
};

type SettingsDraft = {
  isEnabled: boolean;
  autoConfirm: boolean;
  slotDurationMinutes: string;
  maxGuestsPerSlot: string;
  maxTablesPerSlot: string;
  capacityBasis: string;
  pendingBlocksCapacity: boolean;
  minNoticeHours: string;
  advanceBookingDays: string;
  maxPartySize: string;
};

export function HoursTab({ restaurantId }: { restaurantId: string }) {
  const { t } = useI18n();
  const { toast } = useUi();
  const [hours, setHours] = useState<HourDraft[]>([]);
  const [settings, setSettings] = useState<SettingsDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [rawHours, rawSettings] = await Promise.all([
        apiGet<OpeningHour[]>(`/owner/restaurants/${restaurantId}/hours`),
        apiGet<ReservationSettings>(`/owner/restaurants/${restaurantId}/reservation-settings`),
      ]);
      const byDay = new Map<number, OpeningHour>();
      for (const h of rawHours || []) byDay.set(h.day_of_week, h);
      const nextHours: HourDraft[] = [];
      for (let d = 0; d < 7; d++) {
        const h = byDay.get(d);
        nextHours.push({
          dayOfWeek: d,
          isClosed: h ? Boolean(h.is_closed) : true,
          openTime: h?.open_time ? String(h.open_time).slice(0, 5) : '11:00',
          closeTime: h?.close_time ? String(h.close_time).slice(0, 5) : '22:00',
        });
      }
      setHours(nextHours);
      const s = rawSettings || {};
      setSettings({
        isEnabled: s.is_enabled !== false,
        autoConfirm: Boolean(s.auto_confirm),
        slotDurationMinutes: String(s.slot_duration_minutes ?? 30),
        maxGuestsPerSlot: String(s.max_guests_per_slot ?? 20),
        maxTablesPerSlot: String(s.max_tables_per_slot ?? 10),
        capacityBasis: s.capacity_basis || 'seats',
        pendingBlocksCapacity: s.pending_blocks_capacity !== false,
        minNoticeHours: String(s.min_notice_hours ?? 2),
        advanceBookingDays: String(s.advance_booking_days ?? 30),
        maxPartySize: String(s.max_party_size ?? 12),
      });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    load();
  }, [load]);

  const updateHour = (day: number, patch: Partial<HourDraft>) => {
    setHours((prev) => prev.map((h) => (h.dayOfWeek === day ? { ...h, ...patch } : h)));
  };

  const save = async () => {
    if (!settings) return;
    setBusy(true);
    try {
      await apiPut(`/owner/restaurants/${restaurantId}/hours`, {
        hours: hours.map((h) =>
          h.isClosed
            ? { dayOfWeek: h.dayOfWeek, isClosed: true }
            : {
                dayOfWeek: h.dayOfWeek,
                isClosed: false,
                openTime: h.openTime,
                closeTime: h.closeTime,
              },
        ),
      });
      await apiPut(`/owner/restaurants/${restaurantId}/reservation-settings`, {
        isEnabled: settings.isEnabled,
        slotDurationMinutes: Number(settings.slotDurationMinutes) || 30,
        maxGuestsPerSlot: Number(settings.maxGuestsPerSlot) || 20,
        maxTablesPerSlot: Number(settings.maxTablesPerSlot) || 10,
        capacityBasis: settings.capacityBasis,
        pendingBlocksCapacity: settings.pendingBlocksCapacity,
        minNoticeHours: Number(settings.minNoticeHours) || 0,
        advanceBookingDays: Number(settings.advanceBookingDays) || 30,
        maxPartySize: Number(settings.maxPartySize) || 12,
        autoConfirm: settings.autoConfirm,
      });
      toast('success', t('owner.hoursSaved'));
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <PageLoader />;
  if (error || !settings) return <ErrorState message={error || t('errors.generic')} onRetry={load} />;

  return (
    <div className="grid gap-6">
      <div>
        <h2 className="mb-3 text-xl font-extrabold text-ink">{t('restaurant.openingHours')}</h2>
        <div className="grid gap-2">
          {[...hours]
            .sort((a, b) => ((a.dayOfWeek + 6) % 7) - ((b.dayOfWeek + 6) % 7))
            .map((h) => (
              <div
                key={h.dayOfWeek}
                className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-3 sm:flex-row sm:items-center"
              >
                <span className="w-24 text-sm font-extrabold text-ink">
                  {DAY_NAMES[h.dayOfWeek]}
                </span>
                <label className="flex items-center gap-2 text-sm font-semibold text-muted">
                  <input
                    type="checkbox"
                    checked={h.isClosed}
                    onChange={(e) => updateHour(h.dayOfWeek, { isClosed: e.target.checked })}
                    className="h-4 w-4 accent-[#e25b45]"
                  />
                  {t('restaurant.closed')}
                </label>
                {!h.isClosed ? (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      type="time"
                      value={h.openTime}
                      onChange={(e) => updateHour(h.dayOfWeek, { openTime: e.target.value })}
                      className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-coral"
                    />
                    <span className="text-muted">–</span>
                    <input
                      type="time"
                      value={h.closeTime}
                      onChange={(e) => updateHour(h.dayOfWeek, { closeTime: e.target.value })}
                      className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-coral"
                    />
                  </div>
                ) : (
                  <span className="flex-1 text-sm text-muted">{t('restaurant.closed')}</span>
                )}
              </div>
            ))}
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-xl font-extrabold text-ink">{t('owner.reservationSettings')}</h2>
        <div className="grid gap-3">
          <Toggle
            checked={settings.isEnabled}
            onChange={(v) => setSettings({ ...settings, isEnabled: v })}
            label={t('owner.acceptReservations')}
          />
          <Toggle
            checked={settings.autoConfirm}
            onChange={(v) => setSettings({ ...settings, autoConfirm: v })}
            label={t('owner.autoConfirm')}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              label={t('owner.slotDuration')}
              type="number"
              min={15}
              max={240}
              value={settings.slotDurationMinutes}
              onChange={(e) => setSettings({ ...settings, slotDurationMinutes: e.target.value })}
            />
            <Input
              label={t('owner.maxGuestsPerSlot')}
              type="number"
              min={1}
              value={settings.maxGuestsPerSlot}
              onChange={(e) => setSettings({ ...settings, maxGuestsPerSlot: e.target.value })}
            />
            <Input
              label={t('owner.maxTablesPerSlot')}
              type="number"
              min={1}
              value={settings.maxTablesPerSlot}
              onChange={(e) => setSettings({ ...settings, maxTablesPerSlot: e.target.value })}
            />
            <Select
              label={t('owner.capacityBasis')}
              value={settings.capacityBasis}
              onChange={(e) => setSettings({ ...settings, capacityBasis: e.target.value })}
            >
              <option value="seats">{t('owner.capacityBasis_seats')}</option>
              <option value="tables">{t('owner.capacityBasis_tables')}</option>
            </Select>
            <Input
              label={t('owner.minNotice')}
              type="number"
              min={0}
              value={settings.minNoticeHours}
              onChange={(e) => setSettings({ ...settings, minNoticeHours: e.target.value })}
            />
            <Input
              label={t('owner.advanceWindow')}
              type="number"
              min={1}
              value={settings.advanceBookingDays}
              onChange={(e) => setSettings({ ...settings, advanceBookingDays: e.target.value })}
            />
            <Input
              label={t('owner.maxPartySize')}
              type="number"
              min={1}
              value={settings.maxPartySize}
              onChange={(e) => setSettings({ ...settings, maxPartySize: e.target.value })}
            />
          </div>
          <Toggle
            checked={settings.pendingBlocksCapacity}
            onChange={(v) => setSettings({ ...settings, pendingBlocksCapacity: v })}
            label={t('owner.pendingBlocksCapacity')}
          />
        </div>
      </div>

      <div>
        <Button size="lg" loading={busy} onClick={save}>
          {t('owner.saveHours')}
        </Button>
      </div>
    </div>
  );
}
