'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flag,
  Heart,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  Upload,
} from 'lucide-react';
import { apiGet, apiPost, uploadImages } from '@/lib/api';
import { errorMessage, fmtMoney, fmtTime, resolveImage } from '@/lib/format';
import { slugify } from '@/lib/seo';
import { X_FACTORS } from '@/lib/constants';
import type { Restaurant } from '@/lib/types';
import { useAuth, useI18n, useUi } from '@/components/providers';
import { FavoriteButton } from '@/components/cards';
import { ReportModal } from '@/components/report-modal';
import {
  Button,
  ErrorState,
  GalleryLightbox,
  Modal,
  PageLoader,
  SmartImage,
  StatusBadge,
  Textarea,
} from '@/components/ui';

export default function RestaurantDetailPage() {
  const params = useParams<{ identifier: string }>();
  const identifier = decodeURIComponent(params.identifier || '');
  const router = useRouter();
  const { t, locale } = useI18n();
  const { isLoggedIn, isCustomer } = useAuth();
  const { toast } = useUi();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [reviews, setReviews] = useState<Record<string, unknown>[]>([]);
  const [attribution, setAttribution] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [photoModal, setPhotoModal] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<Restaurant>(`/restaurants/${encodeURIComponent(identifier)}`, {
        lang: locale,
      });
      setRestaurant(data);
      setPhotoIndex(0);
      setReviews([]);
      setAttribution(null);
      if (data?.id) {
        apiGet<{ reviews?: Record<string, unknown>[]; attribution?: string }>(
          `/restaurants/${encodeURIComponent(identifier)}/google-reviews`,
        )
          .then((res) => {
            setReviews(Array.isArray(res?.reviews) ? res.reviews : []);
            setAttribution(res?.attribution || null);
          })
          .catch(() => undefined);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [identifier, locale]);

  useEffect(() => {
    load();
  }, [load, isLoggedIn]);

  const photos = useMemo(() => {
    if (!restaurant) return [];
    if (restaurant.photos && restaurant.photos.length) return restaurant.photos;
    if (restaurant.cover_image_url) return [{ id: 'cover', url: restaurant.cover_image_url }];
    return [];
  }, [restaurant]);

  // Auto-advance the cover gallery.
  useEffect(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (photos.length <= 1) return;
    timerRef.current = window.setInterval(() => {
      setPhotoIndex((i) => (i + 1) % photos.length);
    }, 5000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [photos.length]);

  const openPhotoModal = () => {
    if (!isLoggedIn) {
      toast('info', t('guest.signInToContinue'));
      router.push('/login');
      return;
    }
    if (!isCustomer) {
      toast('info', t('guest.saveFavorites'));
      return;
    }
    setPhotoFile(null);
    setPhotoPreview('');
    setPhotoCaption('');
    setPhotoModal(true);
  };

  const onPickFile = (file: File | null) => {
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const submitGuestPhoto = async () => {
    if (!restaurant || !photoFile) return;
    setUploading(true);
    try {
      const urls = await uploadImages([photoFile]);
      if (!urls.length) throw new Error('Upload failed.');
      await apiPost(
        `/restaurants/${encodeURIComponent(restaurant.slug || restaurant.id)}/guest-photos`,
        { url: urls[0], caption: photoCaption.trim() || undefined },
      );
      toast('success', t('restaurant.photoPending'));
      setPhotoModal(false);
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const launch = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (loading) return <PageLoader />;
  if (error || !restaurant) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState message={error || t('restaurant.notFound')} onRetry={load} />
      </div>
    );
  }

  const r = restaurant;
  const rating = r.google_rating ? Number(r.google_rating) : null;
  const canReserve = r.status === 'approved' && Boolean(r.reservation_enabled);
  const reserveLabel =
    r.status !== 'approved'
      ? t('restaurant.notAccepting')
      : r.reservation_enabled
        ? t('restaurant.reserve')
        : t('restaurant.reservationsUnavailable');
  const today = new Date().getDay();
  const locationLine = [r.address_line, r.city, r.country].filter(Boolean).join(', ');
  const hasCreator =
    Boolean(r.best_photo_spot) || Boolean(r.creator_table_available) || Boolean(r.signature_dish);

  return (
    <div className="pb-28">
      {/* Top bar */}
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-coral"
        >
          <ArrowLeft className="h-4 w-4" /> {t('common.back')}
        </button>
      </div>

      {/* Gallery */}
      <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="relative h-[300px] overflow-hidden rounded-[28px] bg-sand sm:h-[420px]">
          {photos.length ? (
            <button
              type="button"
              className="block h-full w-full"
              onClick={() => setLightbox(photoIndex)}
              aria-label={t('restaurant.gallery')}
            >
              <SmartImage
                src={photos[Math.min(photoIndex, photos.length - 1)]?.url}
                alt={r.name}
                className="h-full w-full"
              />
            </button>
          ) : null}
          {photos.length > 1 ? (
            <>
              <div className="absolute right-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-bold text-white">
                <Camera className="mr-1 inline h-3.5 w-3.5" />
                {photoIndex + 1} / {photos.length}
              </div>
              <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
                {photos.slice(0, 8).map((p, i) => (
                  <button
                    key={p.id || i}
                    type="button"
                    aria-label={`Photo ${i + 1}`}
                    onClick={() => setPhotoIndex(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === photoIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </>
          ) : null}
          <div className="absolute left-4 top-4 flex gap-2">
            <FavoriteButton restaurantId={r.id} initial={r.is_favorite} />
            <button
              type="button"
              onClick={openPhotoModal}
              title={t('restaurant.sharePhoto')}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-ink shadow-sm hover:scale-105"
            >
              <Camera className="h-5 w-5" />
            </button>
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
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 pt-7 sm:px-6 lg:grid-cols-[1fr_340px] lg:px-8">
        {/* Main column */}
        <div>
          <div className="flex flex-wrap items-start gap-3">
            <h1 className="text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl">
              {r.name}
            </h1>
            {r.is_featured ? (
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-700">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> Featured
              </span>
            ) : null}
            {r.status && r.status !== 'approved' ? <StatusBadge status={r.status} /> : null}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {r.price_range ? (
              <span className="rounded-full bg-sand px-3 py-1 text-xs font-bold text-ink">
                {r.price_range}
              </span>
            ) : null}
            {rating ? (
              <span className="rounded-full bg-sand px-3 py-1 text-xs font-bold text-ink">
                ★ {rating.toFixed(1)}
                {r.google_review_count ? ` (${r.google_review_count})` : ''}
              </span>
            ) : null}
            {r.country_of_origin ? (
              <span className="rounded-full bg-sand px-3 py-1 text-xs font-bold text-ink">
                {t('restaurant.origin', { country: r.country_of_origin })}
              </span>
            ) : null}
          </div>

          {rating ? (
            <div className="mt-4 rounded-2xl border border-line bg-white p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-2xl font-black text-ink">{rating.toFixed(1)}</span>
                <span className="flex">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-line'
                      }`}
                    />
                  ))}
                </span>
                <span className="text-sm font-semibold text-muted">
                  {r.google_review_count ? `${r.google_review_count} reviews` : 'No reviews yet'}
                </span>
              </div>
              {reviews.length ? (
                <div className="mt-3 grid gap-3">
                  {reviews.slice(0, 3).map((review, idx) => (
                    <div key={idx} className="border-t border-line pt-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-ink">
                          {String(review.author_name || 'Guest')}
                        </span>
                        {review.rating ? (
                          <span className="text-xs font-bold text-amber-600">★ {String(review.rating)}</span>
                        ) : null}
                      </div>
                      {review.text ? (
                        <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-muted">
                          {String(review.text)}
                        </p>
                      ) : null}
                      {review.relative_time_description ? (
                        <p className="mt-1 text-[11px] text-muted">
                          {String(review.relative_time_description)}
                        </p>
                      ) : null}
                    </div>
                  ))}
                  {attribution ? <p className="text-[11px] text-muted">{attribution}</p> : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {r.cuisines?.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {r.cuisines.map((c) => (
                <Link
                  key={c.id}
                  href={`/restaurants?cuisine=${encodeURIComponent(c.slug)}`}
                  className="rounded-full bg-sage/80 px-3 py-1 text-xs font-bold text-ink hover:bg-sage"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          ) : null}

          {locationLine ? (
            <p className="mt-4 flex items-start gap-2 text-sm font-medium text-ink">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sand">
                <MapPin className="h-4 w-4 text-coral" />
              </span>
              {locationLine}
            </p>
          ) : null}

          {r.description ? (
            <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-ink/85">
              {r.description}
            </p>
          ) : null}

          {/* X factors */}
          {r.x_factors?.length ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {r.x_factors.map((code) => (
                <span
                  key={code}
                  className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800"
                >
                  ✦ {X_FACTORS[code] || code}
                </span>
              ))}
            </div>
          ) : null}

          {hasCreator ? (
            <div className="mt-5 grid gap-2 rounded-2xl border border-line bg-white p-4 text-sm">
              {r.signature_dish ? (
                <p className="flex items-center gap-2 font-bold text-ink">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {t('restaurant.signatureDish', { name: r.signature_dish.name })}
                </p>
              ) : null}
              {r.best_photo_spot ? (
                <p className="flex items-start gap-2 text-ink">
                  <Camera className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                  {t('restaurant.bestPhotoSpot')}: {r.best_photo_spot}
                </p>
              ) : null}
              {r.creator_table_available ? (
                <p className="flex items-start gap-2 text-ink">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                  {r.creator_table_conditions
                    ? `${t('restaurant.creatorTable')}: ${r.creator_table_conditions}`
                    : t('restaurant.creatorTableAvailable')}
                </p>
              ) : null}
            </div>
          ) : null}

          {/* Social links */}
          {r.social_facebook_url ||
          r.social_instagram_url ||
          r.social_tiktok_url ||
          r.viral_video_urls?.length ||
          r.influencer_review_urls?.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {r.social_facebook_url ? (
                <button
                  type="button"
                  onClick={() => launch(r.social_facebook_url!)}
                  className="rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-sand"
                >
                  Facebook
                </button>
              ) : null}
              {r.social_instagram_url ? (
                <button
                  type="button"
                  onClick={() => launch(r.social_instagram_url!)}
                  className="rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-sand"
                >
                  Instagram
                </button>
              ) : null}
              {r.social_tiktok_url ? (
                <button
                  type="button"
                  onClick={() => launch(r.social_tiktok_url!)}
                  className="rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-sand"
                >
                  TikTok
                </button>
              ) : null}
              {(r.viral_video_urls || []).map((url, i) => (
                <button
                  key={`v-${i}`}
                  type="button"
                  onClick={() => launch(url)}
                  className="rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-sand"
                >
                  ▶ {t('restaurant.viralVideo')}
                </button>
              ))}
              {(r.influencer_review_urls || []).map((url, i) => (
                <button
                  key={`r-${i}`}
                  type="button"
                  onClick={() => launch(url)}
                  className="rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-sand"
                >
                  ★ {t('restaurant.influencerReview')}
                </button>
              ))}
            </div>
          ) : null}

          {/* Contact */}
          {r.google_maps_url || r.phone || r.email || r.whatsapp_number || r.zalo_number ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {r.google_maps_url ? (
                <Button variant="outline" size="sm" onClick={() => launch(r.google_maps_url!)}>
                  <MapPin className="h-4 w-4 text-coral" /> {t('restaurant.directions')}
                </Button>
              ) : null}
              {r.phone ? (
                <Button variant="outline" size="sm" onClick={() => launch(`tel:${r.phone}`)}>
                  <Phone className="h-4 w-4 text-coral" /> {t('restaurant.call')}
                </Button>
              ) : null}
              {r.email ? (
                <Button variant="outline" size="sm" onClick={() => launch(`mailto:${r.email}`)}>
                  <Mail className="h-4 w-4 text-coral" /> {t('restaurant.email')}
                </Button>
              ) : null}
              {r.whatsapp_number ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => launch(`https://wa.me/${r.whatsapp_number!.replace(/[^0-9]/g, '')}`)}
                >
                  <MessageCircle className="h-4 w-4 text-coral" /> WhatsApp
                </Button>
              ) : null}
              {r.zalo_number ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => launch(`https://zalo.me/${r.zalo_number!.replace(/[^0-9]/g, '')}`)}
                >
                  <MessageCircle className="h-4 w-4 text-coral" /> Zalo
                </Button>
              ) : null}
            </div>
          ) : null}

          {/* Tasting menus */}
          {r.tasting_menus?.length ? (
            <section className="mt-9">
              <h2 className="mb-4 text-2xl font-black tracking-tight text-ink">
                {t('restaurant.tastingMenus')}
              </h2>
              <div className="grid gap-4">
                {r.tasting_menus.map((menu) => (
                  <div key={menu.id} className="rounded-2xl border border-line bg-white p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-extrabold text-ink">{menu.name}</h3>
                      <span className="text-base font-extrabold text-coral">
                        {fmtMoney(menu.price_vnd, 'VND')}
                      </span>
                    </div>
                    {menu.description ? (
                      <p className="mt-1.5 text-sm text-muted">{menu.description}</p>
                    ) : null}
                    {menu.welcome_drink_included ? (
                      <p className="mt-2 text-xs font-semibold text-ink">
                        {menu.welcome_drink_description
                          ? `${t('restaurant.welcomeDrink')}: ${menu.welcome_drink_description}`
                          : t('restaurant.welcomeDrink')}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-muted">
                      {menu.min_guests ?? 1}–{menu.max_guests ?? 10} {t('reservation.guests')}
                    </p>
                    {menu.courses?.length ? (
                      <ul className="mt-3 grid gap-1.5 text-sm text-ink/80">
                        {menu.courses.map((course, i) => (
                          <li key={course.id || i}>
                            • {course.name}
                            {course.is_optional ? ` (${t('common.optional')})` : ''}
                            {course.description ? ` — ${course.description}` : ''}
                            {course.dietary_notes ? ` · ${course.dietary_notes}` : ''}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {menu.dietary_notes ? (
                      <p className="mt-2 text-xs text-muted">
                        {t('restaurant.dietaryNotes')}: {menu.dietary_notes}
                      </p>
                    ) : null}
                    <p className="mt-2 text-[11px] italic text-muted">
                      {t('restaurant.payAtRestaurant')}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* Menu */}
          {r.menu?.length ? (
            <section id="menu" className="mt-9 scroll-mt-24">
              <h2 className="mb-4 text-2xl font-black tracking-tight text-ink">
                {t('restaurant.menu')}
              </h2>
              <div className="grid gap-6">
                {r.menu.map((category) => (
                  <div key={category.id}>
                    <h3 className="text-base font-extrabold text-coral">{category.name}</h3>
                    {category.description ? (
                      <p className="mt-0.5 text-xs text-muted">{category.description}</p>
                    ) : null}
                    <div className="mt-2 grid gap-2">
                      {(category.items || []).map((item) => (
                        <div
                          key={item.id}
                          id={`dish-${slugify(item.name)}`}
                          className="flex scroll-mt-24 gap-4 rounded-2xl border border-line bg-white p-3.5"
                        >
                          {item.image_url ? (
                            <SmartImage
                              src={item.image_url}
                              alt={item.name}
                              className="h-20 w-20 shrink-0 rounded-xl"
                            />
                          ) : null}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-3">
                              <h4 className="text-sm font-extrabold text-ink">{item.name}</h4>
                              <span className="shrink-0 text-sm font-extrabold text-ink">
                                {fmtMoney(item.price, item.currency || 'VND')}
                              </span>
                            </div>
                            {item.description ? (
                              <p className="mt-1 text-sm leading-relaxed text-muted">{item.description}</p>
                            ) : null}
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {item.is_signature ? (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                  Signature
                                </span>
                              ) : null}
                              {item.is_vegetarian ? (
                                <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-ink">
                                  Vegetarian
                                </span>
                              ) : null}
                              {item.is_vegan ? (
                                <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-ink">
                                  Vegan
                                </span>
                              ) : null}
                              {item.is_gluten_free ? (
                                <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-bold text-ink">
                                  Gluten free
                                </span>
                              ) : null}
                              {item.is_nut_free ? (
                                <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-bold text-ink">
                                  Nut free
                                </span>
                              ) : null}
                            </div>
                            {item.dietary_notes ? (
                              <p className="mt-1 text-xs text-muted">{item.dietary_notes}</p>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* Upcoming events */}
          {r.upcoming_events?.length ? (
            <section className="mt-9">
              <h2 className="mb-4 text-2xl font-black tracking-tight text-ink">
                {t('event.upcoming')}
              </h2>
              <div className="grid gap-3">
                {r.upcoming_events.map((e) => (
                  <Link
                    key={e.id}
                    href={`/events/${e.slug || e.id}`}
                    className="flex items-center gap-4 rounded-2xl border border-line bg-white p-3 transition hover:shadow-md"
                  >
                    <SmartImage
                      src={e.cover_image_url || e.restaurant_cover_image_url}
                      alt={e.title}
                      className="h-16 w-16 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-ink">{e.title}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {e.event_date} · {fmtTime(e.start_time)}
                        {e.min_price !== null && e.min_price !== undefined
                          ? ` · ${t('home.fromPrice', { price: fmtMoney(e.min_price) })}`
                          : ''}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        {/* Side column */}
        <aside className="grid content-start gap-5 lg:sticky lg:top-24 lg:self-start">
          {r.reservation_enabled && r.status === 'approved' ? (
            <Link
              href={`/restaurants/${r.slug || r.id}/reserve`}
              className="hidden items-center justify-center gap-2 rounded-full bg-coral px-5 py-3.5 text-[15px] font-bold text-white shadow-sm hover:bg-coraldark lg:inline-flex"
            >
              <CalendarDays className="h-4 w-4" /> {t('restaurant.reserve')}
            </Link>
          ) : null}

          {r.opening_hours?.length ? (
            <div className="rounded-3xl border border-line bg-white p-5">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-ink">
                <Clock className="h-4 w-4 text-coral" /> {t('restaurant.openingHours')}
              </h3>
              <div className="mt-3 grid gap-1.5 text-sm">
                {r.opening_hours.map((h) => {
                  const isToday = h.day_of_week === today;
                  return (
                    <div
                      key={h.day_of_week}
                      className={`flex justify-between gap-3 ${isToday ? 'font-extrabold text-ink' : 'text-ink/75'}`}
                    >
                      <span>{['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][h.day_of_week]}</span>
                      <span className={h.is_closed ? 'text-red-600' : ''}>
                        {h.is_closed ? t('restaurant.closed') : `${fmtTime(h.open_time)} – ${fmtTime(h.close_time)}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {r.google_rating ? (
            <div className="rounded-3xl border border-line bg-white p-5 text-sm text-muted">
              <p className="font-bold text-ink">{t('restaurant.reviews')}</p>
              <p className="mt-1">
                ★ {Number(r.google_rating).toFixed(1)}
                {r.google_review_count ? ` · ${r.google_review_count} reviews` : ''}
              </p>
            </div>
          ) : null}
        </aside>
      </div>

      {/* Reserve sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 p-3 backdrop-blur lg:hidden">
        <div className="mx-auto max-w-6xl px-1">
          {canReserve ? (
            <Link
              href={`/restaurants/${r.slug || r.id}/reserve`}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-coral px-5 py-3.5 text-[15px] font-bold text-white"
            >
              <CalendarDays className="h-4 w-4" /> {reserveLabel}
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="w-full rounded-full bg-line px-5 py-3.5 text-[15px] font-bold text-muted"
            >
              {reserveLabel}
            </button>
          )}
        </div>
      </div>

      {/* Lightbox */}
      {lightbox !== null ? (
        <GalleryLightbox
          photos={photos}
          index={lightbox}
          onChange={setLightbox}
          onClose={() => setLightbox(null)}
        />
      ) : null}

      {/* Report */}
      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        entityType="restaurant"
        entityId={r.id}
      />

      {/* Guest photo modal */}
      <Modal
        open={photoModal}
        onClose={() => setPhotoModal(false)}
        title={t('restaurant.sharePhoto')}
      >
        <div className="grid gap-4">
          {photoPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoPreview}
              alt="Preview"
              className="h-48 w-full rounded-2xl object-cover"
            />
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-cream text-muted hover:bg-sand"
            >
              <Upload className="h-6 w-6" />
              <span className="text-sm font-bold">{t('owner.uploadPhoto')}</span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onPickFile(e.target.files?.[0] || null)}
          />
          {photoPreview ? (
            <button
              type="button"
              className="text-xs font-bold text-coral"
              onClick={() => fileRef.current?.click()}
            >
              {t('owner.changePhoto')}
            </button>
          ) : null}
          <Textarea
            label={t('owner.captionOptional')}
            rows={2}
            value={photoCaption}
            onChange={(e) => setPhotoCaption(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setPhotoModal(false)}>
              {t('common.cancel')}
            </Button>
            <Button loading={uploading} disabled={!photoFile} onClick={submitGuestPhoto}>
              {t('common.submit')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
