'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Compass, Store, UserPlus } from 'lucide-react';
import { apiRequest, getStoredAuth } from '@/lib/api';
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

function RegisterForm() {
  const { t, locale } = useI18n();
  const { adoptAuth, refreshUser, isLoggedIn, isOwner, ready } = useAuth();
  const { toast } = useUi();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'customer' | 'owner'>('customer');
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
    if (!fullName.trim() || !email.trim() || password.length < 8) {
      setError(t('errors.validation'));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ email: string; requiresVerification: boolean }>(
        '/auth/register',
        {
          method: 'POST',
          auth: false,
          body: {
            fullName: fullName.trim(),
            email: email.trim(),
            password,
            role,
            preferredLanguage: locale,
            phone: phone.trim() || undefined,
          },
        },
      );
      toast('success', res.message || t('auth.codeSent'));
      const query = new URLSearchParams({ email: res.data?.email || email.trim() });
      if (next) query.set('next', next);
      router.push(`/verify-email?${query.toString()}`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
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
        body: { idToken, role, preferredLanguage: locale },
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
      const userRole = res.data.user?.role;
      router.push(next || (userRole === 'owner' ? '/owner' : '/'));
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
      const userRole = res.data?.user?.role;
      router.push(next || (userRole === 'owner' ? '/owner' : '/'));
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
          {phoneStep ? t('auth.googleSignupTitle') : t('auth.joinTitle')}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {phoneStep ? t('auth.googleSignupSubtitle') : t('auth.signUpSubtitle')}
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
          label={t('auth.fullName')}
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <Input
          label={t('auth.email')}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label={t('auth.passwordMin')}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />
        <Input
          label={t('auth.phoneOptional')}
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <div>
          <p className="mb-2 text-sm font-semibold text-ink">{t('auth.iAm')}</p>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { value: 'customer', label: t('auth.roleCustomerShort'), Icon: Compass },
                { value: 'owner', label: t('auth.roleOwnerShort'), Icon: Store },
              ] as const
            ).map(({ value, label, Icon }) => {
              const selected = role === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRole(value)}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border px-3 py-3.5 text-center text-xs font-extrabold transition ${
                    selected
                      ? 'border-coral bg-sage text-ink'
                      : 'border-line bg-white text-muted hover:bg-cream'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${selected ? 'text-coral' : 'text-muted'}`} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <Button type="submit" size="lg" className="mt-1 w-full" loading={busy}>
          <UserPlus className="h-4 w-4" /> {t('auth.createAccount')}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        {t('auth.haveAccountPrompt')}{' '}
        <Link
          href={`/login${next ? `?next=${encodeURIComponent(next)}` : ''}`}
          className="font-extrabold text-coral hover:underline"
        >
          {t('auth.signInLink')}
        </Link>
      </p>
      </>
      )}
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <RegisterForm />
    </Suspense>
  );
}
