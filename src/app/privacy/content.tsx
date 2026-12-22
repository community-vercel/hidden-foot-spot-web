'use client';

import Link from 'next/link';
import { useI18n } from '@/components/providers';

const SECTION_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const SECTIONS: { id: string; titleKey: string; bodyKey: string }[] = SECTION_IDS.map((n) => ({
  id: `section-${n}`,
  titleKey: `privacy.s${n}Title`,
  bodyKey: `privacy.s${n}Body`,
}));

export default function PrivacyContent() {
  const { t } = useI18n();

  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-coral">
            {t('privacy.eyebrow')}
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            {t('privacy.title')}
          </h1>
          <p className="mt-3 text-sm text-muted">{t('privacy.updated')}</p>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted">
            {t('privacy.intro')}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-10">
          {SECTIONS.map((section) => (
            <div key={section.id} id={section.id}>
              <h2 className="text-xl font-semibold text-ink">{t(section.titleKey)}</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">
                {t(section.bodyKey)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-line pt-6 text-sm text-muted">
          <Link href="/contact" className="font-medium text-coral hover:underline">
            {t('privacy.footer')}
          </Link>
        </div>
      </section>
    </div>
  );
}
