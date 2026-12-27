'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Plus, Settings2 } from 'lucide-react';
import { apiDelete, apiGet, apiPost } from '@/lib/api';
import { errorMessage, fmtDate, fmtTime } from '@/lib/format';
import type { EventItem } from '@/lib/types';
import { useI18n, useUi } from '@/components/providers';
import {
  Button,
  EmptyState,
  ErrorState,
  ImageUpload,
  Input,
  Modal,
  PageLoader,
  SmartImage,
  StatusBadge,
  Textarea,
} from '@/components/ui';

export function EventsTab({ restaurantId }: { restaurantId: string }) {
  const { t } = useI18n();
  const { toast, confirm } = useUi();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<EventItem[]>(`/owner/restaurants/${restaurantId}/events`, {
        page: 1,
        limit: 50,
      });
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    setTitle('');
    setDescription('');
    setEventDate(date);
    setStartTime('18:00');
    setEndTime('');
    setCoverImageUrl('');
    setCreateOpen(true);
  };

  const create = async () => {
    if (title.trim().length < 3) {
      toast('error', t('owner.titleRequired'));
      return;
    }
    if (!eventDate || !startTime) {
      toast('error', t('errors.validation'));
      return;
    }
    setBusy(true);
    try {
      await apiPost(`/owner/restaurants/${restaurantId}/events`, {
        title: title.trim(),
        description: description.trim() || undefined,
        eventDate,
        startTime,
        endTime: endTime || undefined,
        coverImageUrl: coverImageUrl.trim() || undefined,
      });
      toast('success', t('owner.eventCreated'));
      setCreateOpen(false);
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const publish = async (e: EventItem) => {
    try {
      await apiPost(`/owner/events/${e.id}/publish`);
      toast('success', t('owner.eventUpdated'));
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  const cancel = async (e: EventItem) => {
    const ok = await confirm({
      title: t('owner.cancelEvent'),
      message: e.title,
      confirmLabel: t('owner.cancelEvent'),
      destructive: true,
    });
    if (!ok) return;
    try {
      await apiPost(`/owner/events/${e.id}/cancel`);
      toast('success', t('owner.eventUpdated'));
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  const remove = async (e: EventItem) => {
    const ok = await confirm({
      title: t('owner.deleteEvent'),
      message: t('owner.cannotUndo'),
      confirmLabel: t('common.delete'),
      destructive: true,
    });
    if (!ok) return;
    try {
      await apiDelete(`/owner/events/${e.id}`);
      toast('success', t('success.deleted'));
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  if (loading && events.length === 0) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold text-ink">{t('owner.myEvents')}</h2>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> {t('owner.newEvent')}
        </Button>
      </div>

      {events.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title={t('owner.noEvents')}
          subtitle={t('owner.noEventsSubtitle')}
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> {t('owner.newEvent')}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3">
          {events.map((e) => (
            <div key={e.id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-start gap-4">
                <SmartImage
                  src={e.cover_image_url || e.restaurant_cover_image_url}
                  alt={e.title}
                  className="h-16 w-16 shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-ink">{e.title}</p>
                    <StatusBadge status={e.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {fmtDate(e.event_date)} · {fmtTime(e.start_time)}
                    {e.end_time ? ` – ${fmtTime(e.end_time)}` : ''}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={`/owner/events/${e.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-coral px-3.5 py-1.5 text-xs font-bold text-white hover:bg-coraldark"
                    >
                      <Settings2 className="h-3.5 w-3.5" /> {t('owner.manage')}
                    </Link>
                    {e.status === 'draft' ? (
                      <Button size="sm" variant="outline" onClick={() => publish(e)}>
                        {t('owner.publish')}
                      </Button>
                    ) : null}
                    {e.status === 'published' ? (
                      <Button size="sm" variant="outline" onClick={() => cancel(e)}>
                        {t('owner.cancelEvent')}
                      </Button>
                    ) : null}
                    <Button size="sm" variant="ghost" className="text-red-600" onClick={() => remove(e)}>
                      {t('common.delete')}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title={t('owner.newEvent')}>
        <div className="grid gap-4">
          <Input
            label={t('owner.eventTitle')}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            label={t('owner.descriptionOptional')}
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label={t('event.date')}
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
            <Input
              label={t('event.time')}
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
            <Input
              label={`${t('event.time')} (end)`}
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
          <ImageUpload
            label={t('owner.coverPhoto')}
            value={coverImageUrl}
            onChange={setCoverImageUrl}
            previewClassName="h-32 w-full sm:w-56"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button loading={busy} onClick={create}>
              {t('owner.createDraftEvent')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
