'use client';

import Link from 'next/link';
import { useAuth, useI18n } from '@/components/providers';

export function SiteFooter() {
  const { t } = useI18n();
  const { isOwner } = useAuth();
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr_1fr] lg:px-8">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" className="h-8 w-8 object-contain" />
            <span className="text-[15px] font-semibold text-ink">{t('app.name')}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">{t('home.footerTagline')}</p>
          <p className="mt-2 text-xs text-muted">{t('home.madeIn')}</p>
        </div>

        <div className="flex flex-col gap-2.5 text-sm">
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.1em] text-muted">
            {t('nav.explore')}
          </p>
          <Link href="/restaurants" className="text-ink transition hover:text-coral">
            {t('nav.restaurants')}
          </Link>
          <Link href="/events" className="text-ink transition hover:text-coral">
            {t('nav.events')}
          </Link>
        </div>

        <div className="flex flex-col gap-2.5 text-sm">
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.1em] text-muted">
            {t('profile.account')}
          </p>
          <Link href="/bookings" className="text-ink transition hover:text-coral">
            {t('nav.bookings')}
          </Link>
          <Link href="/favorites" className="text-ink transition hover:text-coral">
            {t('nav.saved')}
          </Link>
          <Link href="/profile" className="text-ink transition hover:text-coral">
            {t('nav.profile')}
          </Link>
        </div>

        <div className="flex flex-col gap-2.5 text-sm">
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.1em] text-muted">
            {t('nav.restaurants')}
          </p>
          {isOwner ? (
            <Link href="/owner" className="text-ink transition hover:text-coral">
              {t('nav.dashboard')}
            </Link>
          ) : (
            <Link href="/register" className="text-ink transition hover:text-coral">
              {t('auth.roleOwnerShort')}
            </Link>
          )}
        </div>

        <div className="flex flex-col gap-2.5 text-sm">
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.1em] text-muted">
            Company
          </p>
          <Link href="/about" className="text-ink transition hover:text-coral">
            About us
          </Link>
          <Link href="/contact" className="text-ink transition hover:text-coral">
            Contact us
          </Link>
          <Link href="/privacy" className="text-ink transition hover:text-coral">
            Privacy policy
          </Link>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-5 text-sm text-muted sm:px-6 lg:px-8">
          © {new Date().getFullYear()} {t('app.name')}
        </div>
      </div>
    </footer>
  );
}
