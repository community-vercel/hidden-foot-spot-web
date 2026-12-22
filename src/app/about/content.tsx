'use client';

import Link from 'next/link';
import { ArrowRight, CalendarDays, Heart, MapPin, UtensilsCrossed } from 'lucide-react';
import { useI18n } from '@/components/providers';

export default function AboutContent() {
  const { t } = useI18n();

  const things = [
    { icon: UtensilsCrossed, title: t('about.do1Title'), body: t('about.do1Body') },
    { icon: Heart, title: t('about.do2Title'), body: t('about.do2Body') },
    { icon: CalendarDays, title: t('about.do3Title'), body: t('about.do3Body') },
    { icon: MapPin, title: t('about.do4Title'), body: t('about.do4Body') },
  ];

  const values = [
    { title: t('about.value1Title'), body: t('about.value1Body') },
    { title: t('about.value2Title'), body: t('about.value2Body') },
    { title: t('about.value3Title'), body: t('about.value3Body') },
  ];

  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-coral">
            {t('about.eyebrow')}
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-ink sm:text-4xl lg:text-5xl">
            {t('about.title')}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted">
            {t('about.intro')}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold text-ink">{t('about.whyTitle')}</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">
              {t('about.whyBody')}
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-ink">{t('about.doTitle')}</h2>
            <ul className="mt-4 space-y-4">
              {things.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sage text-coral">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-ink">{item.title}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted">
                        {item.body}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-14 grid gap-5 rounded-2xl border border-line bg-white p-6 sm:grid-cols-3 sm:p-8">
          {values.map((value) => (
            <div key={value.title}>
              <h3 className="text-base font-semibold text-ink">{value.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{value.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-ink p-8 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold">{t('about.ctaTitle')}</h2>
            <p className="mt-2 text-sm text-white/70">{t('about.ctaBody')}</p>
          </div>
          <Link
            href="/restaurants"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-coral px-5 py-3 text-sm font-medium text-white transition hover:bg-coraldark"
          >
            {t('about.ctaButton')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
