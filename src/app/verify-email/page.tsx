'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { MailCheck, RotateCw, ShieldCheck } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import type { AppUser, Tokens } from '@/lib/types';
import { useAuth, useI18n, useUi } from '@/components/providers';
import { Button, Input, PageLoader } from '@/components/ui';

function VerifyEmailForm() {
  const { t } = useI18n();
  const { adoptAuth, isLoggedIn, isOwner, ready } = useAuth();
  const { toast } = useUi();
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = (searchParams.get('email') || '').trim();
  const next = searchParams.get('next');

  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (ready && isLoggedIn) {
      router.replace(next || (isOwner ? '/owner' : '/'));
    }
  }, [ready, isLoggedIn, isOwner, next, router]);

  useEffect(() => {
    if (ready && !email) {
      router.replace('/register');
    }
  }, [ready, email, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      setError(t('auth.otpInvalid'));
      return;
    }
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const res = await apiRequest<{ user: AppUser; tokens: Tokens }>(
        '/auth/verify-email',
        {
          method: 'POST',
          auth: false,
          body: { email, code: cleanCode },
        },
      );
      adoptAuth(res.data);
      toast('success', res.message || t('auth.verifyTitle'));
      const role = res.data.user?.role;
      router.push(next || (role === 'owner' ? '/owner' : role === 'admin' ? '/profile' : '/'));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setResending(true);
    setError(null);
    setInfo(null);
    try {
      const res = await apiRequest<{ email: string }>('/auth/resend-verification', {
        method: 'POST',
        auth: false,
        body: { email },
      });
      setInfo(res.message || t('auth.codeSent'));
      toast('success', res.message || t('auth.codeSent'));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setResending(false);
    }
  };

  if (!ready || !email) return <PageLoader />;

  const registerHref = `/register${next ? `?next=${encodeURIComponent(next)}` : ''}`;
  const loginHref = `/login${next ? `?next=${encodeURIComponent(next)}` : ''}`;

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:px-6">
      <div className="text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" className="mx-auto h-24 w-24 object-contain" />
        <h1 className="mt-4 text-3xl font-black tracking-tight text-ink">
          {t('auth.verifyTitle')}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {t('auth.verifySubtitle', { email })}
        </p>
      </div>

      <form
        onSubmit={submit}
        className="mt-7 grid gap-4 rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6"
      >
        {error ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-800">
            {error}
          </p>
        ) : null}
        {info ? (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-800">
            {info}
          </p>
        ) : null}

        <div className="flex items-center gap-2 rounded-2xl border border-line bg-cream px-3.5 py-2.5 text-sm text-ink">
          <MailCheck className="h-4 w-4 shrink-0 text-coral" />
          <span className="truncate font-bold">{email}</span>
        </div>

        <Input
          label={t('auth.otpCode')}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          placeholder="123456"
          className="text-center text-2xl font-black tracking-[0.5em]"
          required
        />
        <p className="-mt-2 text-xs leading-relaxed text-muted">{t('auth.verifyHint')}</p>

        <Button type="submit" size="lg" className="mt-1 w-full" loading={busy}>
          <ShieldCheck className="h-4 w-4" /> {t('auth.verifyButton')}
        </Button>

        <button
          type="button"
          onClick={resend}
          disabled={resending || busy}
          className="inline-flex items-center justify-center gap-1.5 text-sm font-extrabold text-coral hover:underline disabled:opacity-50"
        >
          <RotateCw className={`h-4 w-4 ${resending ? 'animate-spin' : ''}`} />
          {t('auth.resendCode')}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        <Link href={registerHref} className="font-extrabold text-coral hover:underline">
          {t('auth.changeEmail')}
        </Link>
        {' · '}
        <Link href={loginHref} className="font-extrabold text-coral hover:underline">
          {t('auth.signInLink')}
        </Link>
      </p>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <VerifyEmailForm />
    </Suspense>
  );
}
