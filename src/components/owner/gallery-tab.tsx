'use client';

import { useCallback, useEffect, useState } from 'react';
import { ImagePlus, Plus, Trash2, Upload } from 'lucide-react';
import { apiDelete, apiGet, apiPost, uploadImages } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import { PHOTO_CATEGORIES } from '@/lib/constants';
import type { RestaurantPhoto } from '@/lib/types';
import { useI18n, useUi } from '@/components/providers';
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  PageLoader,
  Select,
  SmartImage,
} from '@/components/ui';

export function GalleryTab({ restaurantId }: { restaurantId: string }) {
  const { t } = useI18n();
  const { toast, confirm } = useUi();
  const [photos, setPhotos] = useState<RestaurantPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('atmosphere');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<RestaurantPhoto[]>(`/owner/restaurants/${restaurantId}/photos`);
      setPhotos(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setFile(null);
    setUrl('');
    setCaption('');
    setCategory('atmosphere');
    setOpen(true);
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && !url.trim()) {
      toast('error', t('owner.imageUrl'));
      return;
    }
    setBusy(true);
    try {
      let finalUrl = url.trim();
      if (file) {
        const urls = await uploadImages([file]);
        if (!urls[0]) throw new Error(t('errors.generic'));
        finalUrl = urls[0];
      }
      await apiPost(`/owner/restaurants/${restaurantId}/photos`, {
        url: finalUrl,
        caption: caption.trim() || undefined,
        category,
      });
      toast('success', t('success.saved'));
      setOpen(false);
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (photo: RestaurantPhoto) => {
    const ok = await confirm({
      title: t('owner.deletePhoto'),
      message: t('owner.deletePhotoMessage'),
      confirmLabel: t('common.delete'),
      destructive: true,
    });
    if (!ok) return;
    try {
      await apiDelete(`/owner/restaurants/${restaurantId}/photos/${photo.id}`);
      toast('success', t('success.deleted'));
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  const categoryLabel = (cat?: string) => {
    if (!cat) return t('photo.atmosphere');
    const key = `photo.${cat}`;
    const label = t(key);
    return label === key ? cat : label;
  };

  if (loading && photos.length === 0) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold text-ink">{t('owner.galleryTitle')}</h2>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> {t('owner.uploadPhoto')}
        </Button>
      </div>

      {photos.length === 0 ? (
        <EmptyState
          icon={<ImagePlus className="h-6 w-6" />}
          title={t('owner.noPhotos')}
          subtitle={t('owner.noPhotosSubtitle')}
          action={
            <Button onClick={openAdd}>
              <Upload className="h-4 w-4" /> {t('owner.uploadPhoto')}
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="group relative overflow-hidden rounded-2xl border border-line bg-white"
            >
              <SmartImage src={photo.url} alt={photo.caption || ''} className="h-40 w-full" />
              <button
                type="button"
                onClick={() => remove(photo)}
                title={t('common.delete')}
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-muted shadow-sm hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <div className="p-2.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-coral">
                  {categoryLabel(photo.category)}
                </p>
                {photo.caption ? (
                  <p className="mt-0.5 truncate text-xs text-muted">{photo.caption}</p>
                ) : null}
                {photo.moderation_status && photo.moderation_status !== 'approved' ? (
                  <p className="mt-0.5 text-[11px] font-bold text-amber-700">
                    {photo.moderation_status}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t('owner.addPhoto')}>
        <form onSubmit={add} className="grid gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-ink">
              {t('owner.uploadPhoto')}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink file:mr-3 file:rounded-full file:border-0 file:bg-coral file:px-4 file:py-1.5 file:text-xs file:font-bold file:text-white"
            />
          </div>
          <Input
            label={t('owner.addPhotoByUrl')}
            placeholder="https://…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <Input
            label={t('owner.captionOptional')}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
          <Select label={t('owner.category')} value={category} onChange={(e) => setCategory(e.target.value)}>
            {PHOTO_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {categoryLabel(cat)}
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={busy}>
              {t('owner.addPhoto')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
