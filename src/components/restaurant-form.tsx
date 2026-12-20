'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Upload, X } from 'lucide-react';
import { apiGet, apiPatch, apiPost, apiPut, uploadImages } from '@/lib/api';
import { errorMessage, resolveImage } from '@/lib/format';
import { PRICE_RANGES, X_FACTORS } from '@/lib/constants';
import type { Cuisine, MenuCategory, Restaurant } from '@/lib/types';
import { useI18n, useUi } from '@/components/providers';
import { Button, Field, Input, Select, SmartImage, Textarea, Toggle } from '@/components/ui';

type FormState = {
  name: string;
  description: string;
  countryOfOrigin: string;
  addressLine: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
  email: string;
  website: string;
  whatsappNumber: string;
  zaloNumber: string;
  googleMapsUrl: string;
  coverImageUrl: string;
  priceRange: string;
  socialFacebookUrl: string;
  socialInstagramUrl: string;
  socialTikTokUrl: string;
  viralVideoUrls: string;
  influencerReviewUrls: string;
  bestPhotoSpot: string;
  creatorTableConditions: string;
  signatureDishId: string;
};

function initialForm(r?: Restaurant | null): FormState {
  return {
    name: r?.name || '',
    description: r?.description || '',
    countryOfOrigin: r?.country_of_origin || '',
    addressLine: r?.address_line || '',
    city: r?.city || '',
    state: r?.state || '',
    country: r?.country || '',
    postalCode: r?.postal_code || '',
    phone: r?.phone || '',
    email: r?.email || '',
    website: r?.website || '',
    whatsappNumber: r?.whatsapp_number || '',
    zaloNumber: r?.zalo_number || '',
    googleMapsUrl: r?.google_maps_url || '',
    coverImageUrl: r?.cover_image_url || '',
    priceRange: r?.price_range || '',
    socialFacebookUrl: r?.social_facebook_url || '',
    socialInstagramUrl: r?.social_instagram_url || '',
    socialTikTokUrl: r?.social_tiktok_url || '',
    viralVideoUrls: (r?.viral_video_urls || []).join('\n'),
    influencerReviewUrls: (r?.influencer_review_urls || []).join('\n'),
    bestPhotoSpot: r?.best_photo_spot || '',
    creatorTableConditions: r?.creator_table_conditions || '',
    signatureDishId: r?.signature_dish_id || '',
  };
}

function lines(value: string): string[] {
  return value
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function RestaurantForm({
  restaurant,
  onSaved,
  onCancel,
}: {
  restaurant?: Restaurant | null;
  onSaved: (restaurant: Restaurant) => void;
  onCancel?: () => void;
}) {
  const { t, locale } = useI18n();
  const { toast } = useUi();
  const editing = Boolean(restaurant?.id);
  const [form, setForm] = useState<FormState>(() => initialForm(restaurant));
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [cuisineIds, setCuisineIds] = useState<Set<string>>(
    new Set((restaurant?.cuisines || []).map((c) => c.id)),
  );
  const [xFactors, setXFactors] = useState<Set<string>>(new Set(restaurant?.x_factors || []));
  const [creatorTable, setCreatorTable] = useState(Boolean(restaurant?.creator_table_available));
  const [reservationEnabled, setReservationEnabled] = useState(
    Boolean(restaurant?.reservation_enabled),
  );
  const [menuItems, setMenuItems] = useState<{ id: string; name: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (key: keyof FormState) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    apiGet<Cuisine[]>('/cuisines', { lang: locale })
      .then((list) => setCuisines(Array.isArray(list) ? list : []))
      .catch(() => undefined);
  }, [locale]);

  useEffect(() => {
    if (!restaurant?.id) return;
    apiGet<MenuCategory[]>(`/owner/restaurants/${restaurant.id}/menu`, {
      includeUnavailable: 'true',
    })
      .then((cats) => {
        const flat: { id: string; name: string }[] = [];
        for (const c of cats || []) {
          for (const item of c.items || []) flat.push({ id: item.id, name: item.name });
        }
        setMenuItems(flat);
      })
      .catch(() => undefined);
  }, [restaurant?.id]);

  const uploadCover = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const urls = await uploadImages([file]);
      if (urls[0]) {
        setForm((prev) => ({ ...prev, coverImageUrl: urls[0] }));
        toast('success', t('owner.coverPhoto'));
      }
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const toggleIn = (
    setter: React.Dispatch<React.SetStateAction<Set<string>>>,
    id: string,
  ) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const submit = async () => {
    if (form.name.trim().length < 2) {
      toast('error', t('owner.restaurantName'));
      return;
    }
    setSaving(true);
    try {
      const nullable = (v: string) => (v.trim() ? v.trim() : null);
      const body = {
        name: form.name.trim(),
        description: nullable(form.description),
        countryOfOrigin: nullable(form.countryOfOrigin),
        addressLine: nullable(form.addressLine),
        city: nullable(form.city),
        state: nullable(form.state),
        country: nullable(form.country),
        postalCode: nullable(form.postalCode),
        phone: nullable(form.phone),
        email: nullable(form.email),
        website: nullable(form.website),
        whatsappNumber: nullable(form.whatsappNumber),
        zaloNumber: nullable(form.zaloNumber),
        googleMapsUrl: nullable(form.googleMapsUrl),
        coverImageUrl: nullable(form.coverImageUrl),
        priceRange: nullable(form.priceRange),
        socialFacebookUrl: nullable(form.socialFacebookUrl),
        socialInstagramUrl: nullable(form.socialInstagramUrl),
        socialTikTokUrl: nullable(form.socialTikTokUrl),
        viralVideoUrls: lines(form.viralVideoUrls),
        influencerReviewUrls: lines(form.influencerReviewUrls),
        bestPhotoSpot: nullable(form.bestPhotoSpot),
        creatorTableAvailable: creatorTable,
        creatorTableConditions: creatorTable ? nullable(form.creatorTableConditions) : null,
        xFactors: Array.from(xFactors),
        signatureDishId: form.signatureDishId || null,
        reservationEnabled,
      };
      let saved: Restaurant;
      if (editing && restaurant) {
        saved = await apiPatch<Restaurant>(`/owner/restaurants/${restaurant.id}`, body);
        await apiPut(`/owner/restaurants/${restaurant.id}/cuisines`, {
          cuisineIds: Array.from(cuisineIds),
        });
      } else {
        saved = await apiPost<Restaurant>('/owner/restaurants', {
          ...body,
          cuisineIds: Array.from(cuisineIds),
        });
        if (reservationEnabled) {
          saved = await apiPatch<Restaurant>(`/owner/restaurants/${saved.id}`, {
            reservationEnabled: true,
          });
        }
      }
      toast('success', t('owner.restaurantSaved'));
      onSaved(saved);
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const coverUrl = resolveImage(form.coverImageUrl);

  return (
    <div className="grid gap-5">
      {/* Cover */}
      <div className="rounded-2xl border border-line bg-cream/50 p-4">
        <p className="mb-2 text-sm font-semibold text-ink">{t('owner.coverPhoto')}</p>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="h-36 w-full overflow-hidden rounded-2xl bg-sand sm:w-56">
            {coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={coverUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <SmartImage src={null} className="h-full w-full" />
            )}
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                loading={uploading}
                onClick={() => fileRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" />
                {uploading
                  ? t('owner.uploading')
                  : coverUrl
                    ? t('owner.changePhoto')
                    : t('owner.uploadCover')}
              </Button>
              {coverUrl ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-coral"
                  onClick={() => set('coverImageUrl')('')}
                >
                  <X className="h-3.5 w-3.5" /> {t('owner.removePhoto')}
                </Button>
              ) : null}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => uploadCover(e.target.files?.[0] || null)}
            />
            <Input
              placeholder={t('owner.coverUrl')}
              value={form.coverImageUrl}
              onChange={(e) => set('coverImageUrl')(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t('owner.restaurantName')}
          value={form.name}
          onChange={(e) => set('name')(e.target.value)}
          required
        />
        <Input
          label={t('owner.countryOfOrigin')}
          value={form.countryOfOrigin}
          onChange={(e) => set('countryOfOrigin')(e.target.value)}
        />
      </div>
      <Textarea
        label={t('owner.descriptionMin')}
        rows={3}
        value={form.description}
        onChange={(e) => set('description')(e.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={t('owner.address')} value={form.addressLine} onChange={(e) => set('addressLine')(e.target.value)} />
        <Input label={t('owner.city')} value={form.city} onChange={(e) => set('city')(e.target.value)} />
        <Input label={t('owner.country')} value={form.country} onChange={(e) => set('country')(e.target.value)} />
        <Input label={t('owner.phone')} value={form.phone} onChange={(e) => set('phone')(e.target.value)} />
        <Input
          label={t('owner.contactEmail')}
          type="email"
          value={form.email}
          onChange={(e) => set('email')(e.target.value)}
        />
        <Input label={t('owner.website')} value={form.website} onChange={(e) => set('website')(e.target.value)} />
        <Input label={t('owner.whatsapp')} value={form.whatsappNumber} onChange={(e) => set('whatsappNumber')(e.target.value)} />
        <Input label={t('owner.zalo')} value={form.zaloNumber} onChange={(e) => set('zaloNumber')(e.target.value)} />
      </div>
      <Input label={t('owner.mapsUrl')} value={form.googleMapsUrl} onChange={(e) => set('googleMapsUrl')(e.target.value)} />

      <Field label={t('owner.priceRange')}>
        <div className="flex flex-wrap gap-2">
          {PRICE_RANGES.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => set('priceRange')(form.priceRange === p ? '' : p)}
              className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
                form.priceRange === p
                  ? 'border-coral bg-sage text-ink'
                  : 'border-line bg-white text-ink hover:border-coral'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </Field>

      {/* Cuisines */}
      <Field label={t('restaurant.cuisines')}>
        <div className="flex flex-wrap gap-2">
          {cuisines.map((c) => {
            const selected = cuisineIds.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleIn(setCuisineIds, c.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-bold transition ${
                  selected
                    ? 'border-coral bg-sage text-ink'
                    : 'border-line bg-white text-ink hover:border-coral'
                }`}
              >
                {selected ? <Check className="h-3.5 w-3.5 text-coral" /> : null}
                {c.name}
              </button>
            );
          })}
          {cuisines.length === 0 ? (
            <span className="text-xs text-muted">{t('common.loading')}</span>
          ) : null}
        </div>
      </Field>

      {/* Social proof */}
      <div className="rounded-2xl border border-line p-4">
        <h3 className="mb-3 text-sm font-extrabold text-ink">{t('owner.socialMedia')}</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Facebook" value={form.socialFacebookUrl} onChange={(e) => set('socialFacebookUrl')(e.target.value)} />
          <Input label="Instagram" value={form.socialInstagramUrl} onChange={(e) => set('socialInstagramUrl')(e.target.value)} />
          <Input label="TikTok" value={form.socialTikTokUrl} onChange={(e) => set('socialTikTokUrl')(e.target.value)} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Textarea
            label={t('owner.viralVideos')}
            rows={3}
            value={form.viralVideoUrls}
            onChange={(e) => set('viralVideoUrls')(e.target.value)}
          />
          <Textarea
            label={t('owner.influencerReviews')}
            rows={3}
            value={form.influencerReviewUrls}
            onChange={(e) => set('influencerReviewUrls')(e.target.value)}
          />
        </div>
      </div>

      {/* Creator features */}
      <div className="rounded-2xl border border-line p-4">
        <h3 className="mb-3 text-sm font-extrabold text-ink">{t('owner.creatorFeatures')}</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('owner.bestPhotoSpot')} value={form.bestPhotoSpot} onChange={(e) => set('bestPhotoSpot')(e.target.value)} />
          <Select
            label={t('owner.signatureDish')}
            value={form.signatureDishId}
            onChange={(e) => set('signatureDishId')(e.target.value)}
          >
            <option value="">—</option>
            {menuItems.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="mt-3 grid gap-3">
          <Toggle
            checked={creatorTable}
            onChange={setCreatorTable}
            label={t('owner.creatorTable')}
          />
          {creatorTable ? (
            <Textarea
              label={t('owner.creatorConditions')}
              rows={2}
              value={form.creatorTableConditions}
              onChange={(e) => set('creatorTableConditions')(e.target.value)}
            />
          ) : null}
        </div>
      </div>

      {/* X factors */}
      <Field label={t('owner.xFactors')}>
        <div className="flex flex-wrap gap-2">
          {Object.entries(X_FACTORS).map(([code, label]) => {
            const selected = xFactors.has(code);
            return (
              <button
                key={code}
                type="button"
                onClick={() => toggleIn(setXFactors, code)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  selected
                    ? 'border-teal-500 bg-teal-50 text-teal-800'
                    : 'border-line bg-white text-ink hover:border-teal-400'
                }`}
              >
                {selected ? '✓ ' : ''}
                {label}
              </button>
            );
          })}
        </div>
      </Field>

      <Toggle
        checked={reservationEnabled}
        onChange={setReservationEnabled}
        label={t('owner.acceptReservations')}
      />

      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        {onCancel ? (
          <Button variant="ghost" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
        ) : null}
        <Button size="lg" loading={saving} onClick={submit}>
          {t('owner.saveRestaurant')}
        </Button>
      </div>
    </div>
  );
}
