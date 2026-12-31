'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { LogIn } from 'lucide-react';
import { ApiError, apiRequest, getStoredAuth } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import type { AppUser, Tokens } from '@/lib/types';
import { useAuth, useI18n, useUi } from '@/components/providers';
import { Button, Input, PageLoader } from '@/components/ui';
import { GoogleSignInButton } from '@/components/google-sign-in';

interface PhoneStep {
  name: string;
  email: string;
  phone: string;
}

function LoginForm() {
  const { t, locale } = useI18n();
  const { adoptAuth, refreshUser, isLoggedIn, isOwner, ready } = useAuth();
  const { toast } = useUi();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phoneStep, setPhoneStep] = useState<PhoneStep | null>(null);
  const [phoneBusy, setPhoneBusy] = useState(false);

  useEffect(() => {
    if (ready && isLoggedIn) {
      router.replace(next || (isOwner ? '/owner' : '/'));
    }
  }, [ready, isLoggedIn, isOwner, next, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError(t('errors.validation'));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ user: AppUser; tokens: Tokens }>('/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password },
        auth: false,
      });
      adoptAuth(res.data);
      toast('success', t('auth.signInTitle'));
      const role = res.data.user?.role;
      router.push(next || (role === 'owner' ? '/owner' : role === 'admin' ? '/profile' : '/'));
    } catch (err) {
      if (err instanceof ApiError && err.code === 'EMAIL_NOT_VERIFIED') {
        const query = new URLSearchParams({ email: email.trim() });
        if (next) query.set('next', next);
        router.push(`/verify-email?${query.toString()}`);
        return;
      }
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const routeByRole = (role?: string) => {
    router.push(next || (role === 'owner' ? '/owner' : role === 'admin' ? '/profile' : '/'));
  };

  const continueWithGoogle = async (idToken: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{
        user: AppUser;
        tokens: Tokens;
        requiresPhone: boolean;
      }>('/auth/google', {
        method: 'POST',
        body: { idToken, preferredLanguage: locale },
        auth: false,
      });
      adoptAuth(res.data);
      if (res.data.requiresPhone) {
        setPhoneStep({
          name: res.data.user?.full_name || '',
          email: res.data.user?.email || '',
          phone: '',
        });
        return;
      }
      toast('success', res.message || t('auth.signInTitle'));
      routeByRole(res.data.user?.role);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const completePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneStep || phoneStep.phone.trim().length < 5) {
      setError(t('auth.googlePhoneRequired'));
      return;
    }
    setPhoneBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ user: AppUser }>('/auth/me', {
        method: 'PATCH',
        body: { phone: phoneStep.phone.trim() },
      });
      const stored = getStoredAuth();
      if (stored && res.data?.user) {
        adoptAuth({ user: res.data.user, tokens: stored.tokens });
      } else {
        await refreshUser();
      }
      toast('success', t('auth.createAccount'));
      routeByRole(res.data?.user?.role);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPhoneBusy(false);
    }
  };

  if (!ready) return <PageLoader />;

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:px-6">
      <div className="text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" className="mx-auto h-24 w-24 object-contain" />
        <h1 className="mt-4 text-3xl font-black tracking-tight text-ink">
          {phoneStep ? t('auth.googleSignupTitle') : t('auth.signInTitle')}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {phoneStep ? t('auth.googleSignupSubtitle') : t('auth.welcomeSubtitle')}
        </p>
      </div>

      {phoneStep ? (
        <form
          onSubmit={completePhone}
          className="mt-7 grid gap-4 rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6"
        >
          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-800">
              {error}
            </p>
          ) : null}
          <Input label={t('auth.fullName')} value={phoneStep.name} readOnly />
          <Input label={t('auth.email')} type="email" value={phoneStep.email} readOnly />
          <Input
            label={t('auth.phone')}
            type="tel"
            autoComplete="tel"
            value={phoneStep.phone}
            onChange={(e) => setPhoneStep({ ...phoneStep, phone: e.target.value })}
            required
          />
          <Button type="submit" size="lg" className="mt-1 w-full" loading={phoneBusy}>
            {t('auth.googleComplete')}
          </Button>
        </form>
      ) : (
      <>
      <form
        onSubmit={submit}
        className="mt-7 grid gap-4 rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6"
      >
        {error ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-800">
            {error}
          </p>
        ) : null}
        <GoogleSignInButton onCredential={continueWithGoogle} disabled={busy} />
        <Input
          label={t('auth.email')}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
        />
        <div>
          <Input
            label={t('auth.password')}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div className="mt-1.5 text-right">
            <Link
              href={`/forgot-password${next ? `?next=${encodeURIComponent(next)}` : ''}`}
              className="text-xs font-extrabold text-coral hover:underline"
            >
              {t('auth.forgotPassword')}
            </Link>
          </div>
        </div>
        <Button type="submit" size="lg" className="mt-1 w-full" loading={busy}>
          <LogIn className="h-4 w-4" /> {t('nav.signIn')}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        {t('auth.noAccountPrompt')}{' '}
        <Link
          href={`/register${next ? `?next=${encodeURIComponent(next)}` : ''}`}
          className="font-extrabold text-coral hover:underline"
        >
          {t('auth.signUpLink')}
        </Link>
      </p>
      </>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <LoginForm />
    </Suspense>
  );
}
