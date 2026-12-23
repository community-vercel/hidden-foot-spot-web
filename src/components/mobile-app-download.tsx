'use client';

import { Smartphone } from 'lucide-react';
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
      className="inline-flex items-center gap-3 rounded-xl border border-line bg-white px-5 py-3 text-left text-ink transition hover:border-ink hover:bg-sand"
    >
      {icon}
      <span className="flex flex-col leading-tight">
        <span className="text-[11px] text-muted">{small}</span>
        <span className="text-base font-semibold">{store}</span>
      </span>
    </a>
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
  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center gap-6 rounded-2xl border border-line bg-white px-6 py-10 text-center md:flex-row md:justify-between md:px-10 md:text-left">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-coral">
            <Smartphone className="h-4 w-4" /> {t('mobileApp.eyebrow')}
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-ink sm:text-3xl">
            {t('mobileApp.title')}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{t('mobileApp.body')}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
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
    </section>
  );
}
