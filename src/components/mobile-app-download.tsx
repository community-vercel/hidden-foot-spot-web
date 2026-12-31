'use client';

import {
  Bell,
  CalendarCheck,
  Check,
  ChevronLeft,
  Heart,
  Home,
  MapPin,
  Search,
  Smartphone,
  Star,
  User,
} from 'lucide-react';
import { useI18n } from '@/components/providers';

// The Android app is distributed as a downloadable APK release.
export const IOS_APP_URL = '#';
export const ANDROID_APP_URL = '/hidden_food_spots.apk';

function AppleLogo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M16.37 12.65c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.77-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.83-.81-3.01-.79-1.55.02-2.98.9-3.78 2.28-1.61 2.8-.41 6.94 1.16 9.21.77 1.11 1.68 2.36 2.88 2.31 1.16-.05 1.59-.75 2.99-.75 1.39 0 1.79.75 3.01.73 1.24-.02 2.03-1.13 2.79-2.24.88-1.28 1.24-2.53 1.26-2.59-.03-.01-2.42-.93-2.44-3.68-.02-.06 0 0 0 0ZM14.05 5.98c.64-.77 1.07-1.85.95-2.92-.92.04-2.03.61-2.69 1.38-.59.68-1.11 1.77-.97 2.82 1.02.08 2.07-.52 2.71-1.28Z" />
    </svg>
  );
}

function AndroidLogo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M6.2 9.4a.9.9 0 0 1 .9.9v5.4a.9.9 0 1 1-1.8 0v-5.4a.9.9 0 0 1 .9-.9Zm11.6 0a.9.9 0 0 1 .9.9v5.4a.9.9 0 1 1-1.8 0v-5.4a.9.9 0 0 1 .9-.9ZM7.6 9.1h8.8v7.6a.9.9 0 0 1-.9.9h-.8v2a.9.9 0 1 1-1.8 0v-2h-1.8v2a.9.9 0 1 1-1.8 0v-2h-.8a.9.9 0 0 1-.9-.9V9.1Zm.1-.9c.3-1.65 1.55-2.83 3.05-3.13L10.03 3.6a.3.3 0 0 1 .5-.3l.85 1.62c.2-.03.41-.05.62-.05s.42.02.62.05l.85-1.62a.3.3 0 0 1 .5.3l-.72 1.47c1.5.3 2.75 1.48 3.05 3.13H7.7Zm3.1-1.8a.45.45 0 1 0 0-.9.45.45 0 0 0 0 .9Zm3.1 0a.45.45 0 1 0 0-.9.45.45 0 0 0 0 .9Z" />
    </svg>
  );
}

function StoreButton({
  href,
  icon,
  small,
  store,
  label,
  download,
}: {
  href: string;
  icon: React.ReactNode;
  small: string;
  store: string;
  label: string;
  download?: boolean;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      download={download ? 'hidden_food_spots.apk' : undefined}
      className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white px-5 py-3 text-left text-ink transition hover:border-coral hover:bg-cream"
    >
      {icon}
      <span className="flex flex-col leading-tight">
        <span className="text-[11px] text-muted">{small}</span>
        <span className="text-base font-semibold">{store}</span>
      </span>
    </a>
  );
}

function PhoneFrame({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[2rem] border-[6px] border-[#0d0c0b] bg-cream shadow-2xl shadow-black/50 ${className}`}
    >
      <div className="pointer-events-none absolute left-1/2 top-1.5 z-10 h-3.5 w-16 -translate-x-1/2 rounded-full bg-[#0d0c0b]" />
      {children}
    </div>
  );
}

function HomeScreen() {
  const { t } = useI18n();
  return (
    <div className="flex h-full flex-col bg-cream">
      <div className="px-3 pb-1.5 pt-6">
        <div className="flex items-center justify-between text-[9px] font-semibold text-ink">
          <span>9:41</span>
          <span className="tracking-tight text-muted">5G</span>
        </div>
        <div className="mt-2.5 flex items-center justify-between">
          <div>
            <p className="text-[9px] text-muted">{t('mobileApp.screenCity')}</p>
            <p className="text-[11px] font-semibold text-ink">Hidden Food Spots</p>
          </div>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-coral text-white">
            <Heart className="h-3 w-3" />
          </span>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1.5 text-[9px] text-muted shadow-sm">
          <Search className="h-3 w-3" /> {t('mobileApp.screenSearch')}
        </div>
        <div className="mt-2 flex gap-1.5 text-[8px] font-medium">
          <span className="rounded-full bg-coral px-2 py-0.5 text-white">
            {t('mobileApp.screenChip1')}
          </span>
          <span className="rounded-full bg-white px-2 py-0.5 text-ink shadow-sm">
            {t('mobileApp.screenChip2')}
          </span>
          <span className="rounded-full bg-white px-2 py-0.5 text-ink shadow-sm">
            {t('mobileApp.screenChip3')}
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-2 overflow-hidden px-3">
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/app/food-pho.jpg" alt="" className="h-24 w-full object-cover" />
          <div className="p-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold text-ink">Pho Thin Da Nang</p>
              <span className="flex items-center gap-0.5 text-[8px] font-semibold text-ink">
                <Star className="h-2.5 w-2.5 fill-coral text-coral" /> 4.9
              </span>
            </div>
            <p className="mt-0.5 text-[8px] text-muted">Vietnamese · 1.2 km</p>
            <p className="mt-1 inline-block rounded-full bg-sage px-1.5 py-0.5 text-[7px] font-medium text-ink">
              {t('mobileApp.screenOpen')}
            </p>
          </div>
        </div>
        <div className="flex gap-2 rounded-xl bg-white p-1.5 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/app/food-grill.jpg"
            alt=""
            className="h-11 w-11 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-[9px] font-semibold text-ink">Lantern Alley Cafe</p>
            <p className="text-[8px] text-muted">Coffee · 800 m</p>
            <p className="flex items-center gap-0.5 text-[8px] font-medium text-ink">
              <Star className="h-2.5 w-2.5 fill-coral text-coral" /> 4.7
            </p>
          </div>
        </div>
      </div>

      <div className="mt-1 flex items-center justify-around border-t border-line bg-white px-3 pb-1.5 pt-1.5">
        <span className="flex flex-col items-center gap-0.5 text-[7px] font-medium text-coral">
          <Home className="h-3.5 w-3.5" /> {t('mobileApp.screenHome')}
        </span>
        <span className="flex flex-col items-center gap-0.5 text-[7px] text-muted">
          <Heart className="h-3.5 w-3.5" /> {t('mobileApp.screenSaved')}
        </span>
        <span className="flex flex-col items-center gap-0.5 text-[7px] text-muted">
          <CalendarCheck className="h-3.5 w-3.5" /> {t('mobileApp.screenBook')}
        </span>
        <span className="flex flex-col items-center gap-0.5 text-[7px] text-muted">
          <User className="h-3.5 w-3.5" /> {t('mobileApp.screenMe')}
        </span>
      </div>
    </div>
  );
}

function DetailScreen() {
  const { t } = useI18n();
  return (
    <div className="flex h-full flex-col bg-cream">
      <div className="flex items-center justify-between px-2.5 pb-1.5 pt-6 text-[8px] font-semibold text-ink">
        <span>9:41</span>
        <span className="text-muted">5G</span>
      </div>
      <div className="flex items-center gap-1 px-2.5 pb-2">
        <ChevronLeft className="h-3 w-3 text-coral" />
        <p className="text-[9px] font-semibold text-ink">Hidden Food Spots</p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/app/food-table.jpg" alt="" className="h-28 w-full object-cover" />
      <div className="flex-1 px-2.5 pt-2">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold text-ink">Lantern Alley Cafe</p>
          <span className="flex items-center gap-0.5 text-[8px] font-semibold text-ink">
            <Star className="h-2.5 w-2.5 fill-coral text-coral" /> 4.8
          </span>
        </div>
        <p className="mt-1 text-[7px] leading-relaxed text-muted">
          {t('mobileApp.screenDetail')}
        </p>
        <div className="mt-2 grid grid-cols-3 gap-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/app/food-pho.jpg" alt="" className="h-9 w-full rounded-md object-cover" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/app/food-grill.jpg" alt="" className="h-9 w-full rounded-md object-cover" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/app/food-table.jpg" alt="" className="h-9 w-full rounded-md object-cover" />
        </div>
      </div>
      <div className="p-2.5">
        <p className="rounded-xl bg-coral py-1.5 text-center text-[8px] font-medium text-white">
          {t('mobileApp.screenReserve')}
        </p>
      </div>
    </div>
  );
}

function BookingScreen() {
  const { t } = useI18n();
  return (
    <div className="flex h-full flex-col bg-cream">
      <div className="flex items-center justify-between px-2.5 pb-1.5 pt-6 text-[8px] font-semibold text-ink">
        <span>9:41</span>
        <span className="text-muted">5G</span>
      </div>
      <div className="flex items-center gap-1 px-2.5 pb-2">
        <ChevronLeft className="h-3 w-3 text-coral" />
        <p className="text-[9px] font-semibold text-ink">{t('mobileApp.screenBooking')}</p>
      </div>
      <div className="px-2.5">
        <p className="flex items-center justify-center gap-1 rounded-lg bg-[#3f8f5c] py-1.5 text-[8px] font-medium text-white">
          <Check className="h-3 w-3" /> {t('mobileApp.screenBooked')}
        </p>
        <div className="mt-2 flex items-center justify-between rounded-lg bg-white px-2 py-1.5 text-[8px] text-ink shadow-sm">
          {t('mobileApp.screenDate')} <span className="text-muted">▾</span>
        </div>
        <div className="mt-2 flex gap-1.5 text-[8px] font-medium">
          <span className="rounded-lg bg-white px-2 py-1 text-ink shadow-sm">18:00</span>
          <span className="rounded-lg bg-coral px-2 py-1 text-white">19:00</span>
          <span className="rounded-lg bg-white px-2 py-1 text-ink shadow-sm">20:00</span>
        </div>
        <div className="mt-2 flex items-center justify-between rounded-lg bg-white px-2 py-1.5 text-[8px] text-ink shadow-sm">
          {t('mobileApp.screenGuests')} <span className="text-coral">2 ›</span>
        </div>
      </div>
      <div className="mt-auto p-2.5">
        <p className="rounded-xl bg-coral py-1.5 text-center text-[8px] font-medium text-white">
          {t('mobileApp.screenConfirm')}
        </p>
      </div>
    </div>
  );
}

export function MobileAppDownload({
  iosUrl = IOS_APP_URL,
  androidUrl = ANDROID_APP_URL,
}: {
  iosUrl?: string;
  androidUrl?: string;
}) {
  const { t } = useI18n();
  const features = [
    { icon: MapPin, label: t('mobileApp.feature1') },
    { icon: Heart, label: t('mobileApp.feature2') },
    { icon: CalendarCheck, label: t('mobileApp.feature3') },
    { icon: Bell, label: t('mobileApp.feature4') },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
        {/* Soft colour glows behind the phones */}
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-coral/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-sage/20 blur-3xl" />

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
          <div className="mx-auto max-w-xl min-w-0 text-center lg:mx-0 lg:text-left">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-[#ff9b86]">
              <Smartphone className="h-4 w-4" /> {t('mobileApp.eyebrow')}
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl">
              {t('mobileApp.title')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
              {t('mobileApp.body')}
            </p>

            <div className="mt-5 hidden grid-cols-2 gap-2.5 sm:grid sm:gap-3">
              {features.map((f) => (
                <div
                  key={f.label}
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-coral/20 text-[#ff9b86]">
                    <f.icon className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-medium text-white sm:text-sm">{f.label}</span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
              <StoreButton
                href={iosUrl}
                icon={<AppleLogo />}
                small={t('mobileApp.iosSmall')}
                store={t('mobileApp.iosStore')}
                label={t('mobileApp.iosLabel')}
              />
              <StoreButton
                href={androidUrl}
                icon={<AndroidLogo />}
                small={t('mobileApp.androidSmall')}
                store={t('mobileApp.androidStore')}
                label={t('mobileApp.androidLabel')}
                download
              />
            </div>
          </div>

          {/* Phone mockups (hidden on phones to keep the download buttons simple) */}
          <div className="relative mx-auto hidden w-full max-w-md items-end justify-center pb-1 sm:flex">
            <PhoneFrame className="hidden h-[340px] w-[160px] -rotate-6 translate-y-5 sm:block">
              <DetailScreen />
            </PhoneFrame>
            <PhoneFrame className="z-10 h-[400px] w-[190px] shadow-black/70 sm:-mx-8">
              <HomeScreen />
            </PhoneFrame>
            <PhoneFrame className="hidden h-[340px] w-[160px] rotate-6 translate-y-5 sm:block">
              <BookingScreen />
            </PhoneFrame>
          </div>
        </div>
      </div>
    </section>
  );
}
