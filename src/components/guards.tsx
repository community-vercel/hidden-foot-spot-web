'use client';

import { useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { useAuth, useI18n } from '@/components/providers';
import { EmptyState, PageLoader } from '@/components/ui';

export function AuthGuard({
  children,
  role,
  message,
}: {
  children: ReactNode;
  role?: 'customer' | 'owner';
  message?: string;
}) {
  const { ready, isLoggedIn, isCustomer, isOwner, user } = useAuth();
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();

  const roleOk =
    !role || (role === 'customer' ? isCustomer : isOwner) || user?.role === 'admin' && role === 'customer';

  useEffect(() => {
    if (ready && !isLoggedIn) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [ready, isLoggedIn, router, pathname]);

  if (!ready) return <PageLoader />;

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title={t('guest.signInRequired')}
          subtitle={message || t('guest.signInToContinue')}
          action={
            <Link
              href={`/login?next=${encodeURIComponent(pathname)}`}
              className="inline-flex rounded-full bg-coral px-5 py-2.5 text-sm font-bold text-white hover:bg-coraldark"
            >
              {t('nav.signIn')}
            </Link>
          }
        />
      </div>
    );
  }

  if (!roleOk) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title={
            role === 'owner'
              ? 'Owner account required'
              : role === 'customer'
                ? 'Customer account required'
                : t('errors.forbidden')
          }
          subtitle={
            role === 'owner'
              ? 'Sign in with a restaurant owner account to manage restaurants.'
              : role === 'customer'
                ? 'This page is for customer accounts.'
                : undefined
          }
          action={
            role === 'owner' && isCustomer ? (
              <Link
                href="/"
                className="inline-flex rounded-full bg-coral px-5 py-2.5 text-sm font-bold text-white hover:bg-coraldark"
              >
                {t('nav.home')}
              </Link>
            ) : undefined
          }
        />
      </div>
    );
  }

  return <>{children}</>;
}
