'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Compass, Store, UserPlus } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import type { AppUser, Tokens } from '@/lib/types';
import { useAuth, useI18n, useUi } from '@/components/providers';
import { Button, Input, PageLoader } from '@/components/ui';
import { GoogleSignInButton } from '@/components/google-sign-in';

interface SignupStep {
  idToken: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'owner';
}

function RegisterForm() {
  const { t, locale } = useI18n();
  const { adoptAuth, isLoggedIn, isOwner, ready } = useAuth();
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
  const [signupStep, setSignupStep] = useState<SignupStep | null>(null);
  const [signupBusy, setSignupBusy] = useState(false);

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

  const routeByRole = (userRole?: string) => {
    router.push(next || (userRole === 'owner' ? '/owner' : userRole === 'admin' ? '/profile' : '/'));
  };

  const continueWithGoogle = async (idToken: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{
        user?: AppUser;
        tokens?: Tokens;
        requiresSignup?: boolean;
        profile?: { fullName?: string; email?: string };
      }>('/auth/google', {
        method: 'POST',
        body: { idToken, preferredLanguage: locale },
        auth: false,
      });
      if (res.data.requiresSignup) {
        setSignupStep({
          idToken,
          name: res.data.profile?.fullName || '',
          email: res.data.profile?.email || '',
          phone: '',
          role,
        });
        return;
      }
      if (res.data.user && res.data.tokens) {
        adoptAuth({ user: res.data.user, tokens: res.data.tokens });
      }
      toast('success', res.message || t('auth.signInTitle'));
      routeByRole(res.data.user?.role);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const completeSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupStep) return;
    if (signupStep.phone.trim().length < 5) {
      setError(t('auth.googlePhoneRequired'));
      return;
    }
    setSignupBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ user: AppUser; tokens: Tokens }>('/auth/google/complete', {
        method: 'POST',
        auth: false,
        body: {
          idToken: signupStep.idToken,
          phone: signupStep.phone.trim(),
          role: signupStep.role,
          preferredLanguage: locale,
        },
      });
      adoptAuth(res.data);
      toast('success', t('auth.createAccount'));
      routeByRole(res.data.user?.role);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSignupBusy(false);
    }
  };

  if (!ready) return <PageLoader />;

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-y-auto overflow-x-hidden bg-gradient-to-b from-cream via-white to-white px-4 py-2 sm:px-6 sm:py-3">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-coral/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-sage blur-3xl"
      />
      <div className="relative w-full max-w-md">
      <div className="text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-line bg-white p-1.5 shadow-lg shadow-ink/5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" className="h-full w-full object-contain" />
        </div>
        <h1 className="mt-1 text-xl font-black tracking-tight text-ink">
          {signupStep ? t('auth.googleSignupTitle') : t('auth.joinTitle')}
        </h1>
        <p className="mx-auto mt-0.5 max-w-xs text-xs leading-snug text-muted">
          {signupStep ? t('auth.googleSignupSubtitle') : t('auth.signUpSubtitle')}
        </p>
      </div>

      {signupStep ? (
        <form
          onSubmit={completeSignup}
          className="mt-2 grid gap-2 rounded-2xl border border-line bg-white p-3 shadow-xl shadow-ink/5 [&_input]:py-2 [&_label]:mb-1 [&_label]:text-xs"
        >
          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-800">
              {error}
            </p>
          ) : null}
          <Input label={t('auth.fullName')} value={signupStep.name} readOnly />
          <Input label={t('auth.email')} type="email" value={signupStep.email} readOnly />
          <Input
            label={t('auth.phone')}
            type="tel"
            autoComplete="tel"
            value={signupStep.phone}
            onChange={(e) => setSignupStep({ ...signupStep, phone: e.target.value })}
            required
          />
          <div>
            <p className="mb-1 text-xs font-semibold text-ink">{t('auth.iAm')}</p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { value: 'customer', label: t('auth.roleCustomerShort'), Icon: Compass },
                  { value: 'owner', label: t('auth.roleOwnerShort'), Icon: Store },
                ] as const
              ).map(({ value, label, Icon }) => {
                const selected = signupStep.role === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setSignupStep({ ...signupStep, role: value })}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-center text-xs font-extrabold transition ${
                      selected
                        ? 'border-coral bg-sage text-ink'
                        : 'border-line bg-white text-muted hover:bg-cream'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${selected ? 'text-coral' : 'text-muted'}`} />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          <Button type="submit" size="md" className="mt-0.5 w-full" loading={signupBusy}>
            {t('auth.googleComplete')}
          </Button>
        </form>
      ) : (
        <>
          <form
            onSubmit={submit}
            className="mt-2 grid gap-2 rounded-2xl border border-line bg-white p-3 shadow-xl shadow-ink/5 [&_input]:py-2 [&_label]:mb-1 [&_label]:text-xs"
          >
            {error ? (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-800">
                {error}
              </p>
            ) : null}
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
              <p className="mb-1 text-xs font-semibold text-ink">{t('auth.iAm')}</p>
              <div className="grid grid-cols-2 gap-2">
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
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-center text-xs font-extrabold transition ${
                        selected
                          ? 'border-coral bg-sage text-ink'
                          : 'border-line bg-white text-muted hover:bg-cream'
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${selected ? 'text-coral' : 'text-muted'}`} />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button type="submit" size="md" className="mt-0.5 w-full" loading={busy}>
              <UserPlus className="h-4 w-4" /> {t('auth.createAccount')}
            </Button>
          </form>

          <div className="mt-2">
            <GoogleSignInButton onCredential={continueWithGoogle} disabled={busy} />
          </div>

          <p className="mt-2 text-center text-xs text-muted">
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
