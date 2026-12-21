'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, KeyRound, MailCheck, RotateCw, ShieldCheck } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import { useI18n, useUi } from '@/components/providers';
import { Button, Input } from '@/components/ui';

function ForgotPasswordForm() {
  const { t } = useI18n();
  const { toast } = useUi();
  const router = useRouter();

  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError(t('auth.validEmail'));
      return;
    }
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const res = await apiRequest<{ email: string }>('/auth/forgot-password', {
        method: 'POST',
        auth: false,
        body: { email: email.trim() },
      });
      setEmail(email.trim());
      setStep('reset');
      setInfo(res.message || t('auth.forgotSent'));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      setError(t('auth.otpInvalid'));
      return;
    }
    if (newPassword.length < 8) {
      setError(t('auth.atLeast8'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ email: string }>('/auth/reset-password', {
        method: 'POST',
        auth: false,
        body: { email, code: cleanCode, newPassword },
      });
      toast('success', res.message || t('auth.resetSuccess'));
      router.push('/login');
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
      const res = await apiRequest<{ email: string }>('/auth/forgot-password', {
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

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:px-6">
      <div className="text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" className="mx-auto h-24 w-24 object-contain" />
        <h1 className="mt-4 text-3xl font-black tracking-tight text-ink">
          {step === 'email' ? t('auth.forgotTitle') : t('auth.resetTitle')}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {step === 'email'
            ? t('auth.forgotSubtitle')
            : t('auth.resetSubtitle', { email })}
        </p>
      </div>

      {step === 'email' ? (
        <form
          onSubmit={sendCode}
          className="mt-7 grid gap-4 rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6"
        >
          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-800">
              {error}
            </p>
          ) : null}
          <Input
            label={t('auth.email')}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
          <Button type="submit" size="lg" className="mt-1 w-full" loading={busy}>
            <KeyRound className="h-4 w-4" /> {t('auth.forgotSend')}
          </Button>
        </form>
      ) : (
        <form
          onSubmit={resetPassword}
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
          <Input
            label={t('auth.newPassword')}
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            hint={t('auth.atLeast8')}
            required
          />
          <Input
            label={t('auth.confirmPassword')}
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <p className="-mt-2 text-xs leading-relaxed text-muted">{t('auth.verifyHint')}</p>

          <Button type="submit" size="lg" className="mt-1 w-full" loading={busy}>
            <ShieldCheck className="h-4 w-4" /> {t('auth.resetButton')}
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
      )}

      <p className="mt-5 text-center text-sm text-muted">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 font-extrabold text-coral hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> {t('auth.backToLogin')}
        </Link>
      </p>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
