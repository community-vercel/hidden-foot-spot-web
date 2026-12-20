'use client';

import Link from 'next/link';
import { useAuth, useI18n } from '@/components/providers';

export function SiteFooter() {
  const { t } = useI18n();
  const { isOwner } = useAuth();
  return (
    <footer className="mt-16 border-t border-line bg-sand">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" className="h-9 w-9 object-contain" />
            <span className="text-base font-black text-ink">{t('app.name')}</span>
          </div>
          <p className="mt-2 text-sm text-muted">{t('home.footerTagline')}</p>
          <p className="mt-4 text-xs text-muted">{t('home.madeIn')}</p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
              {t('nav.explore')}
            </p>
            <Link href="/restaurants" className="font-semibold text-ink hover:text-coral">
              {t('nav.restaurants')}
            </Link>
            <Link href="/events" className="font-semibold text-ink hover:text-coral">
              {t('nav.events')}
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
              {t('profile.account')}
            </p>
            <Link href="/bookings" className="font-semibold text-ink hover:text-coral">
              {t('nav.bookings')}
            </Link>
            <Link href="/favorites" className="font-semibold text-ink hover:text-coral">
              {t('nav.saved')}
            </Link>
            <Link href="/profile" className="font-semibold text-ink hover:text-coral">
              {t('nav.profile')}
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
              {t('nav.restaurants')}
            </p>
            {isOwner ? (
              <Link href="/owner" className="font-semibold text-ink hover:text-coral">
                {t('nav.dashboard')}
              </Link>
            ) : (
              <Link href="/register" className="font-semibold text-ink hover:text-coral">
                {t('auth.roleOwnerShort')}
              </Link>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-line/70 px-4 py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} {t('app.name')}
      </div>
    </footer>
  );
}
