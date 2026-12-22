'use client';

import { useState } from 'react';
import { Mail, MessageSquare, Send } from 'lucide-react';
import { useI18n } from '@/components/providers';
import { Button, Input, Textarea } from '@/components/ui';

const CONTACT_EMAIL = 'info@hiddenfoodspots.com';

export default function ContactPage() {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError(t('contact.error'));
      return;
    }
    setError(null);
    const defaultSubject = `${t('contact.subject')}: ${name.trim()}`;
    const mailSubject = subject.trim() || defaultSubject;
    const body = `${t('contact.name')}: ${name.trim()}\n${t('contact.email')}: ${email.trim()}\n\n${message.trim()}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      mailSubject,
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const topics = [
    { title: t('contact.topic1Title'), body: t('contact.topic1Body') },
    { title: t('contact.topic2Title'), body: t('contact.topic2Body') },
    { title: t('contact.topic3Title'), body: t('contact.topic3Body') },
  ];

  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-coral">
            {t('contact.eyebrow')}
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            {t('contact.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
            {t('contact.intro')}
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-4xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_1.2fr] lg:px-8">
        <div>
          <h2 className="text-lg font-semibold text-ink">{t('contact.emailTitle')}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{t('contact.emailBody')}</p>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-3 text-sm font-medium text-ink transition hover:bg-sand"
          >
            <Mail className="h-4 w-4 text-coral" /> {CONTACT_EMAIL}
          </a>

          <div className="mt-8 space-y-4">
            {topics.map((item) => (
              <div key={item.title} className="flex gap-3">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                <div>
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-line bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">{t('contact.formTitle')}</h2>
          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {error}
            </p>
          ) : null}
          {sent ? (
            <p className="rounded-lg border border-sage/80 bg-sage px-3.5 py-2.5 text-sm text-ink">
              {t('contact.sent', { email: CONTACT_EMAIL })}
            </p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t('contact.name')}
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('contact.name')}
              required
            />
            <Input
              label={t('contact.email')}
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={`${t('contact.email')}@example.com`}
              required
            />
          </div>
          <Input
            label={t('contact.subject')}
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={t('contact.subjectHint')}
          />
          <Textarea
            label={t('contact.message')}
            name="message"
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t('contact.messageHint')}
            required
          />
          <Button type="submit" size="lg" className="justify-self-start">
            <Send className="h-4 w-4" /> {t('contact.send')}
          </Button>
          <p className="text-xs leading-relaxed text-muted">{t('contact.formNote')}</p>
        </form>
      </section>
    </div>
  );
}
