'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CalendarDays,
  ChevronDown,
  Compass,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Ticket,
  User as UserIcon,
  X,
  Check,
} from 'lucide-react';
import { useAuth, useI18n, useUi } from '@/components/providers';
import { Modal } from '@/components/ui';

export function SiteHeader() {
  const { t, locale, setLocale, languages } = useI18n();
  const { user, ready, isLoggedIn, isCustomer, isOwner, signOut } = useAuth();
  const { toast } = useUi();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setUserOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const links = [
    { href: '/', label: t('nav.home'), icon: Home },
    { href: '/restaurants', label: t('nav.explore'), icon: Compass },
    { href: '/events', label: t('nav.events'), icon: CalendarDays },
    ...(isCustomer
      ? [
          { href: '/bookings', label: t('nav.bookings'), icon: Ticket },
          { href: '/favorites', label: t('nav.saved'), icon: Heart },
        ]
      : []),
    ...(isOwner ? [{ href: '/owner', label: t('nav.dashboard'), icon: LayoutDashboard }] : []),
  ];

  const handleSignOut = async () => {
    await signOut();
    toast('success', t('nav.signOut'));
    router.push('/');
  };

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  const localeLabel = locale.toUpperCase();

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line/80 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Hidden Food Spots" className="h-10 w-10 shrink-0 object-contain" />
            <span className="truncate text-[15px] font-black leading-tight tracking-tight text-ink sm:text-base">
              {t('app.name')}
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold transition ${
                    isActive(link.href)
                      ? 'bg-white text-coral shadow-sm'
                      : 'text-ink/75 hover:bg-white/70 hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLangOpen(true)}
              className="flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-2 text-xs font-extrabold text-ink hover:bg-sand"
              aria-label={t('common.language')}
            >
              <span className="text-coral">{localeLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 text-muted" />
            </button>

            {ready && isLoggedIn && user ? (
              <div className="relative" ref={userRef}>
                <button
                  type="button"
                  onClick={() => setUserOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-2.5 hover:bg-sand"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage text-sm font-black text-ink">
                    {(user.full_name || user.email || '?').slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[110px] truncate text-xs font-bold text-ink sm:block">
                    {user.full_name || user.email}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted" />
                </button>
                {userOpen ? (
                  <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-xl">
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-extrabold text-ink">
                        {user.full_name || user.email}
                      </p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                    <div className="my-1 h-px bg-line" />
                    <Link
                      href="/profile"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-cream"
                    >
                      <UserIcon className="h-4 w-4" /> {t('nav.profile')}
                    </Link>
                    {isOwner ? (
                      <Link
                        href="/owner"
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-cream"
                      >
                        <LayoutDashboard className="h-4 w-4" /> {t('nav.dashboard')}
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-coral hover:bg-cream"
                    >
                      <LogOut className="h-4 w-4" /> {t('nav.signOut')}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : ready ? (
              <Link
                href="/login"
                className="hidden items-center rounded-full bg-coral px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-coraldark sm:inline-flex"
              >
                {t('nav.signIn')}
              </Link>
            ) : null}

            <button
              type="button"
              className="rounded-full border border-line bg-white p-2 text-ink lg:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={t('common.menu')}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="border-t border-line bg-cream px-4 pb-5 pt-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-bold ${
                      isActive(link.href) ? 'bg-sage text-ink' : 'text-ink hover:bg-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 text-coral" />
                    {link.label}
                  </Link>
                );
              })}
              {!isLoggedIn ? (
                <Link
                  href="/login"
                  className="mt-2 flex items-center justify-center rounded-full bg-coral px-4 py-3 text-sm font-bold text-white"
                >
                  {t('nav.signIn')}
                </Link>
              ) : (
                <Link
                  href="/profile"
                  className="flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-bold text-ink hover:bg-white"
                >
                  <UserIcon className="h-4 w-4 text-coral" />
                  {t('nav.profile')}
                </Link>
              )}
            </div>
          </div>
        ) : null}
      </header>

      <Modal open={langOpen} onClose={() => setLangOpen(false)} title={t('language.appTitle')} maxWidth="max-w-md">
        <p className="mb-4 text-sm text-muted">{t('language.chooseBlurb')}</p>
        <div className="grid max-h-[55vh] gap-2 overflow-y-auto pr-1">
          {(languages.length
            ? languages
            : [{ code: 'en', name: 'English', native_name: 'English' }]
          ).map((lang) => {
            const selected = locale === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={async () => {
                  await setLocale(lang.code);
                  setLangOpen(false);
                }}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                  selected ? 'border-coral bg-sage' : 'border-line bg-white hover:bg-cream'
                }`}
              >
                <span className="w-9 text-xs font-extrabold text-coral">
                  {lang.code.toUpperCase()}
                </span>
                <span className="flex-1 text-sm font-bold text-ink">
                  {lang.native_name || lang.name}
                </span>
                {selected ? <Check className="h-4 w-4 text-coral" /> : null}
              </button>
            );
          })}
        </div>
      </Modal>
    </>
  );
}
