'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Heart,
  MapPin,
  Search,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { apiGet, apiPost } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import type { HomeData } from '@/lib/types';
import { useAuth, useI18n, useUi } from '@/components/providers';
import { EventCard, FavoriteButton, RestaurantCard } from '@/components/cards';
import { MobileAppDownload } from '@/components/mobile-app-download';
import { Button, ErrorState, PageLoader, SmartImage } from '@/components/ui';

export default function HomePage() {
  const { t, locale } = useI18n();
  const { isLoggedIn, isCustomer, isOwner } = useAuth();
  const { toast } = useUi();
  const router = useRouter();

  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [swipeIndex, setSwipeIndex] = useState(0);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const swipeRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiGet<HomeData>('/content/home', { lang: locale });
      setData(res || {});
      setSwipeIndex(0);
      const favs = new Set<string>();
      for (const r of res?.featured_restaurants || []) {
        if (r.is_favorite) favs.add(r.id);
      }
      setSavedIds(favs);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [locale]);

  useEffect(() => {
    load();
  }, [load, isLoggedIn]);

  const featured = data?.featured_restaurants || [];
  const events = data?.upcoming_events || [];
  const cuisines = data?.cuisines || [];

  const search = (value?: string) => {
    const q = (value ?? query).trim();
    router.push(q ? `/restaurants?search=${encodeURIComponent(q)}` : '/restaurants');
  };

  const scrollToSwipe = () => {
    swipeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const saveSwipe = async () => {
    const current = featured[swipeIndex];
    if (!current) return;
    setSwipeIndex((i) => i + 1);
    if (!isLoggedIn || !isCustomer) {
      toast('info', t('guest.saveSpot'));
      router.push('/login');
      return;
    }
    if (savedIds.has(current.id)) return;
    try {
      await apiPost(`/favorites/${current.id}`);
      setSavedIds((prev) => new Set(prev).add(current.id));
      toast('success', t('success.saved'));
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  const passSwipe = () => setSwipeIndex((i) => i + 1);

  if (loading && !data) return <PageLoader />;
  if (error && !data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState message={error} onRetry={load} />
      </div>
    );
  }

  const heroCovers = featured
    .map((r) => r.cover_image_url)
    .filter(Boolean)
    .slice(0, 3) as string[];
  const heroSpot = featured[0];
  const currentSwipe = swipeIndex < featured.length ? featured[swipeIndex] : null;
  const counter =
    featured.length === 0
      ? '00 / 00'
      : `${String(Math.min(swipeIndex + 1, featured.length)).padStart(2, '0')} / ${String(featured.length).padStart(2, '0')}`;

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-line bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-20">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-medium text-coral">
              <span className="h-1.5 w-1.5 rounded-full bg-coral" />
              {t('home.eyebrow')}
            </p>
            <h1 className="mt-4 whitespace-pre-line text-4xl font-semibold leading-[1.1] text-ink sm:text-5xl lg:text-[52px]">
              {t('home.heroTitle')}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
              {t('home.heroBody')}
            </p>

            <form
              className="mt-8 flex min-w-0 items-center gap-2 rounded-2xl border-2 border-ink/15 bg-white p-1.5 pl-3.5 shadow-[0_12px_32px_-14px_rgba(28,25,23,0.3)] transition focus-within:border-coral focus-within:shadow-[0_14px_36px_-12px_rgba(211,82,59,0.4)] sm:gap-3 sm:p-2 sm:pl-5"
              onSubmit={(e) => {
                e.preventDefault();
                search();
              }}
            >
              <Search className="h-6 w-6 shrink-0 text-coral" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('home.searchHint')}
                aria-label={t('home.searchHint')}
                className="w-0 min-w-0 flex-1 bg-transparent py-2.5 text-sm text-ink outline-none placeholder:text-muted/70 sm:py-3 sm:text-base"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-coral px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-coraldark sm:px-7 sm:py-3 sm:text-base"
              >
                {t('home.findFood')}
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                href="/restaurants"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition hover:text-coral"
              >
                {t('home.letsExplore')} <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={scrollToSwipe}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-ink"
              >
                {t('home.helpChoose')}
              </button>
            </div>

            <div className="mt-8 flex items-center gap-3 border-t border-line pt-6">
              <span className="flex">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </span>
              <span className="whitespace-pre-line text-sm leading-snug text-muted">
                {t('home.reviewers')}
              </span>
            </div>
          </div>

          <div className="relative min-w-0">
            {heroCovers.length >= 3 ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-2xl bg-sand">
                  <SmartImage src={heroCovers[0]} alt="" className="h-full w-full" />
                  {heroSpot ? (
                    <Link
                      href={`/restaurants/${heroSpot.slug || heroSpot.id}`}
                      className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-xl bg-white/95 px-4 py-3 shadow-sm backdrop-blur sm:right-auto sm:min-w-[260px]"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink">
                          {heroSpot.name}
                        </span>
                        {heroSpot.city ? (
                          <span className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                            <MapPin className="h-3 w-3" /> {heroSpot.city}
                          </span>
                        ) : null}
                      </span>
                      {heroSpot.google_rating ? (
                        <span className="flex shrink-0 items-center gap-1 text-sm font-medium text-ink">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {Number(heroSpot.google_rating).toFixed(1)}
                        </span>
                      ) : null}
                    </Link>
                  ) : null}
                </div>
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
                  <SmartImage src={heroCovers[1]} alt="" className="h-full w-full" />
                </div>
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
                  <SmartImage src={heroCovers[2]} alt="" className="h-full w-full" />
                </div>
              </div>
            ) : heroCovers.length > 0 ? (
              <div className="overflow-hidden rounded-2xl border border-line bg-sand">
                <SmartImage src={heroCovers[0]} alt="" className="aspect-[4/3] w-full" />
              </div>
            ) : (
              <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-2xl border border-line bg-sand text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="" className="h-20 w-20 object-contain" />
                <p className="mt-3 text-sm font-medium text-ink">{t('app.goodFood')}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Cuisines */}
      {cuisines.length ? (
        <section className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-5 sm:px-6 lg:px-8">
            <span className="mr-1 text-sm font-medium text-ink">{t('home.browseCuisine')}:</span>
            {cuisines.map((c) => (
              <Link
                key={c.id}
                href={`/restaurants?cuisine=${encodeURIComponent(c.slug)}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm text-muted transition hover:border-ink/30 hover:text-ink"
              >
                <UtensilsCrossed className="h-3.5 w-3.5 text-coral" />
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8 lg:pt-16">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-coral">
              {t('home.featuredEyebrow')}
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-ink sm:text-3xl">
              {t('home.featuredTitle')}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted">{t('home.featuredSubtitle')}</p>
          </div>
          <Link
            href="/restaurants"
            className="hidden shrink-0 items-center gap-1.5 rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-ink transition hover:bg-sand sm:inline-flex"
          >
            {t('home.viewAllRestaurants')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {featured.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center">
            <h3 className="text-base font-semibold text-ink">{t('home.noFeatured')}</h3>
            <p className="mt-1 text-sm text-muted">{t('home.noFeaturedSubtitle')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((r) => (
              <RestaurantCard
                key={r.id}
                restaurant={{ ...r, is_favorite: r.is_favorite || savedIds.has(r.id) }}
              />
            ))}
          </div>
        )}
        <div className="mt-6 text-center sm:hidden">
          <Link href="/restaurants" className="text-sm font-medium text-coral">
            {t('home.viewAllRestaurants')} →
          </Link>
        </div>
      </section>

      {/* Swipe */}
      <section ref={swipeRef} className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_340px] lg:items-center">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-coral">
                {t('home.swipeEyebrow')}
              </p>
              <h2 className="mt-2 whitespace-pre-line text-2xl font-semibold leading-tight text-ink sm:text-3xl">
                {t('home.swipeTitle')}
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
                {t('home.swipeBody')}
              </p>
              <p className="mt-5 text-xs text-muted">
                {t('home.tasteRules')} · {t('home.swipeHint')}
              </p>
            </div>

            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-medium text-muted">{counter}</span>
                {currentSwipe ? (
                  <FavoriteButton
                    restaurantId={currentSwipe.id}
                    initial={currentSwipe.is_favorite || savedIds.has(currentSwipe.id)}
                    size="sm"
                  />
                ) : null}
              </div>

              {featured.length === 0 ? (
                <div className="rounded-xl border border-line bg-cream p-6 text-center text-sm text-muted">
                  {t('home.noSpots')}
                </div>
              ) : currentSwipe ? (
                <>
                  <Link
                    href={`/restaurants/${currentSwipe.slug || currentSwipe.id}`}
                    className="flex items-stretch overflow-hidden rounded-xl border border-line bg-white transition hover:shadow-[0_12px_32px_rgba(28,25,23,0.08)]"
                  >
                    <div className="aspect-square w-28 shrink-0 overflow-hidden bg-sand sm:w-36">
                      <SmartImage
                        src={currentSwipe.cover_image_url}
                        alt={currentSwipe.name}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-center p-3 sm:p-3.5">
                      <p className="text-xs font-medium text-coral">
                        {currentSwipe.cuisines?.[0]?.name || t('home.hiddenSpot')}
                      </p>
                      <h3 className="mt-0.5 truncate text-base font-semibold text-ink">{currentSwipe.name}</h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                        {currentSwipe.google_rating ? (
                          <span className="flex items-center gap-1 font-medium text-ink">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {Number(currentSwipe.google_rating).toFixed(1)}
                          </span>
                        ) : null}
                        {currentSwipe.price_range ? <span>{currentSwipe.price_range}</span> : null}
                        {currentSwipe.city ? (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" /> {currentSwipe.city}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </Link>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <Button variant="dark" onClick={passSwipe}>
                      <X className="h-4 w-4" /> {t('home.pass')}
                    </Button>
                    <Button variant="outline" onClick={saveSwipe}>
                      <Heart className="h-4 w-4 fill-coral text-coral" /> {t('home.save')}
                    </Button>
                  </div>
                  <div className="mt-2 text-center">
                    <Link
                      href={`/restaurants/${currentSwipe.slug || currentSwipe.id}`}
                      className="text-sm font-medium text-muted underline underline-offset-4 transition hover:text-ink"
                    >
                      {t('home.viewRestaurant')}
                    </Link>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-line bg-white p-6 text-center">
                  <Heart className="mx-auto h-8 w-8 text-coral" />
                  <h3 className="mt-3 text-base font-semibold text-ink">
                    {t('home.swipeDoneTitle')}
                  </h3>
                  <p className="mt-1 text-sm text-muted">{t('home.swipeDoneBody')}</p>
                  <Button variant="outline" className="mt-4" onClick={() => setSwipeIndex(0)}>
                    {t('home.startAgain')}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Events */}
      {events.length ? (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
          <div className="mb-7 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold text-ink sm:text-3xl">
              {t('event.upcoming')}
            </h2>
            <Link
              href="/events"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-ink transition hover:bg-sand"
            >
              {t('common.viewAll')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, 6).map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Steps */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="mb-7">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-coral">
            {t('home.stepsEyebrow')}
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-ink sm:text-3xl">
            {t('home.stepsTitle')}
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { n: '01', title: t('home.step1Title'), body: t('home.step1Body') },
            { n: '02', title: t('home.step2Title'), body: t('home.step2Body') },
            { n: '03', title: t('home.step3Title'), body: t('home.step3Body') },
          ].map((step) => (
            <div key={step.n} className="rounded-xl border border-line bg-white p-6">
              <span className="text-sm font-medium text-coral">{step.n}</span>
              <h3 className="mt-3 text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center rounded-2xl bg-ink px-6 py-14 text-center text-white">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-white/60">
            {t('home.ctaEyebrow')}
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
            {t('home.ctaTitle')}
          </h2>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/restaurants"
              className="inline-flex items-center gap-2 rounded-lg bg-coral px-6 py-3 text-sm font-medium text-white transition hover:bg-coraldark"
            >
              {t('home.ctaButton')} <ArrowRight className="h-4 w-4" />
            </Link>
            {!isOwner ? (
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/10"
              >
                {t('auth.createAccount')}
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <MobileAppDownload />
    </div>
  );
}
