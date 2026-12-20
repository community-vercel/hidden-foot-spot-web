'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CalendarDays,
  Heart,
  MapPin,
  Search,
  Sparkles,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { apiDelete, apiGet, apiPost } from '@/lib/api';
import { errorMessage, fmtDate, fmtMoney } from '@/lib/format';
import type { HomeData, Restaurant } from '@/lib/types';
import { useAuth, useI18n, useUi } from '@/components/providers';
import { EventCard, FavoriteButton, RestaurantCard } from '@/components/cards';
import { Button, ErrorState, PageLoader, SectionTitle, SmartImage } from '@/components/ui';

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
  const currentSwipe = swipeIndex < featured.length ? featured[swipeIndex] : null;
  const counter =
    featured.length === 0
      ? '00 / 00'
      : `${String(Math.min(swipeIndex + 1, featured.length)).padStart(2, '0')} / ${String(featured.length).padStart(2, '0')}`;

  return (
    <div className="pb-4">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-[radial-gradient(circle_at_top_left,#fff7ec,transparent_60%)]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral shadow-sm">
              <Sparkles className="h-3.5 w-3.5" /> {t('home.eyebrow')}
            </p>
            <h1 className="whitespace-pre-line text-4xl font-black leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[56px]">
              {t('home.heroTitle')}
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted">
              {t('home.heroBody')}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/restaurants"
                className="inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-coraldark"
              >
                {t('home.letsExplore')} <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={scrollToSwipe}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3.5 text-[15px] font-bold text-ink transition hover:bg-sand"
              >
                {t('home.helpChoose')}
              </button>
            </div>
            <p className="mt-8 flex items-center gap-2 text-sm text-muted">
              <span className="flex">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </span>
              <span className="whitespace-pre-line font-semibold">{t('home.reviewers')}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {heroCovers.length ? (
              <>
                <div className="col-span-2 h-48 overflow-hidden rounded-[28px] shadow-lg sm:h-60">
                  <SmartImage src={heroCovers[0]} alt="" className="h-full w-full" />
                </div>
                {heroCovers.slice(1, 3).map((src, i) => (
                  <div key={src + i} className="h-36 overflow-hidden rounded-[24px] shadow-md sm:h-44">
                    <SmartImage src={src} alt="" className="h-full w-full" />
                  </div>
                ))}
                {heroCovers.length === 1 ? (
                  <div className="col-span-2 flex h-24 items-center justify-center rounded-[24px] bg-sage text-sm font-extrabold text-ink">
                    {t('app.goodFood')}
                  </div>
                ) : null}
              </>
            ) : (
              <div className="col-span-2 flex h-72 flex-col items-center justify-center rounded-[28px] bg-sage text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="" className="h-24 w-24 object-contain" />
                <p className="mt-3 text-sm font-extrabold text-ink">{t('app.goodFood')}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Search + cuisines */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
            {t('home.searchTitle')}
          </h2>
          <p className="mt-1.5 text-sm text-muted">{t('home.searchSubtitle')}</p>
          <form
            className="mt-5 flex items-center gap-2 rounded-full border border-line bg-white p-2 pl-4 shadow-[0_10px_30px_rgba(43,39,36,0.08)]"
            onSubmit={(e) => {
              e.preventDefault();
              search();
            }}
          >
            <Search className="h-5 w-5 shrink-0 text-coral" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('home.searchHint')}
              className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ink outline-none placeholder:text-muted/70"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-coral px-5 py-2.5 text-sm font-bold text-white hover:bg-coraldark"
            >
              {t('home.findFood')}
            </button>
          </form>
        </div>

        {cuisines.length ? (
          <div className="mt-8">
            <h3 className="text-center text-sm font-extrabold text-ink">{t('home.browseCuisine')}</h3>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {cuisines.map((c) => (
                <Link
                  key={c.id}
                  href={`/restaurants?cuisine=${encodeURIComponent(c.slug)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-ink transition hover:border-coral hover:text-coral"
                >
                  <UtensilsCrossed className="h-3.5 w-3.5 text-coral" />
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow={t('home.featuredEyebrow')}
          title={t('home.featuredTitle')}
          action={
            <Link
              href="/restaurants"
              className="hidden shrink-0 items-center gap-1 rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-ink hover:bg-sand sm:inline-flex"
            >
              {t('home.viewAllRestaurants')} <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <p className="-mt-3 mb-6 max-w-xl text-sm text-muted">{t('home.featuredSubtitle')}</p>
        {featured.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-line bg-white/70 px-6 py-12 text-center">
            <h3 className="text-lg font-extrabold text-ink">{t('home.noFeatured')}</h3>
            <p className="mt-1 text-sm text-muted">{t('home.noFeaturedSubtitle')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((r) => (
              <RestaurantCard key={r.id} restaurant={{ ...r, is_favorite: r.is_favorite || savedIds.has(r.id) }} />
            ))}
          </div>
        )}
        <div className="mt-5 text-center sm:hidden">
          <Link href="/restaurants" className="text-sm font-bold text-coral">
            {t('home.viewAllRestaurants')} →
          </Link>
        </div>
      </section>

      {/* Swipe deck */}
      <section ref={swipeRef} className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-[32px] bg-sage p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-center">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink/70">
                {t('home.swipeEyebrow')}
              </p>
              <h2 className="mt-2 whitespace-pre-line text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl">
                {t('home.swipeTitle')}
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink/80 sm:text-base">
                {t('home.swipeBody')}
              </p>
              <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.14em] text-ink/60">
                {t('home.tasteRules')} · {t('home.swipeHint')}
              </p>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-white/75 px-3 py-1 text-xs font-extrabold text-ink">
                  {counter}
                </span>
                {currentSwipe ? (
                  <FavoriteButton
                    restaurantId={currentSwipe.id}
                    initial={currentSwipe.is_favorite || savedIds.has(currentSwipe.id)}
                    size="sm"
                  />
                ) : null}
              </div>

              {featured.length === 0 ? (
                <div className="rounded-3xl bg-white p-6 text-center text-sm text-muted">
                  {t('home.noSpots')}
                </div>
              ) : currentSwipe ? (
                <>
                  <Link
                    href={`/restaurants/${currentSwipe.slug || currentSwipe.id}`}
                    className="block overflow-hidden rounded-3xl bg-white shadow-lg transition hover:shadow-xl"
                  >
                    <SmartImage
                      src={currentSwipe.cover_image_url}
                      alt={currentSwipe.name}
                      className="h-44 w-full"
                    />
                    <div className="p-4">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-coral">
                        {currentSwipe.cuisines?.[0]?.name || t('home.hiddenSpot')}
                      </p>
                      <h3 className="mt-1 text-xl font-extrabold text-ink">{currentSwipe.name}</h3>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted">
                        {currentSwipe.google_rating ? (
                          <span className="flex items-center gap-1 font-bold text-ink">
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
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <Button variant="dark" onClick={passSwipe}>
                      <X className="h-4 w-4" /> {t('home.pass')}
                    </Button>
                    <Button variant="outline" onClick={saveSwipe}>
                      <Heart className="h-4 w-4 fill-coral text-coral" /> {t('home.save')}
                    </Button>
                  </div>
                  <div className="mt-3 text-center">
                    <Link
                      href={`/restaurants/${currentSwipe.slug || currentSwipe.id}`}
                      className="text-sm font-bold text-ink underline decoration-coral/50 underline-offset-4 hover:text-coral"
                    >
                      {t('home.viewRestaurant')}
                    </Link>
                  </div>
                </>
              ) : (
                <div className="rounded-3xl bg-white p-6 text-center shadow-lg">
                  <Heart className="mx-auto h-9 w-9 text-coral" />
                  <h3 className="mt-3 text-lg font-extrabold text-ink">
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

      {/* Big cravings */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-[32px] bg-sand md:grid-cols-2">
          <div className="relative min-h-[220px]">
            <SmartImage
              src={featured[featured.length - 1]?.cover_image_url}
              alt=""
              className="h-full w-full"
            />
            <span className="absolute bottom-4 left-5 text-base font-extrabold text-white drop-shadow-md">
              {t('home.bigCravingsImage')}
            </span>
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-10">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral">
              {t('home.bigCravingsEyebrow')}
            </p>
            <h2 className="mt-2 whitespace-pre-line text-2xl font-black leading-tight text-ink sm:text-3xl">
              {t('home.bigCravingsTitle')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{t('home.bigCravingsBody')}</p>
            <div className="mt-5">
              <Button onClick={scrollToSwipe}>
                <UtensilsCrossed className="h-4 w-4" /> {t('home.findMyFood')}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <SectionTitle eyebrow={t('home.stepsEyebrow')} title={t('home.stepsTitle')} />
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { n: '01', title: t('home.step1Title'), body: t('home.step1Body') },
            { n: '02', title: t('home.step2Title'), body: t('home.step2Body') },
            { n: '03', title: t('home.step3Title'), body: t('home.step3Body') },
          ].map((step) => (
            <div key={step.n} className="rounded-3xl border border-line bg-white p-6">
              <span className="text-3xl font-black text-coral/30">{step.n}</span>
              <h3 className="mt-2 text-lg font-extrabold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Events */}
      {events.length ? (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
          <SectionTitle
            title={t('event.upcoming')}
            action={
              <Link
                href="/events"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-ink hover:bg-sand"
              >
                {t('common.viewAll')} <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, 6).map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        </section>
      ) : null}

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center rounded-[32px] bg-ink px-6 py-14 text-center text-white">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral">
            {t('home.ctaEyebrow')}
          </p>
          <h2 className="mt-2 max-w-2xl text-3xl font-black leading-tight sm:text-4xl">
            {t('home.ctaTitle')}
          </h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/restaurants"
              className="inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3.5 text-[15px] font-bold text-white hover:bg-coraldark"
            >
              {t('home.ctaButton')} <ArrowRight className="h-4 w-4" />
            </Link>
            {!isOwner ? (
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-[15px] font-bold text-white hover:bg-white/10"
              >
                {t('auth.createAccount')}
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
