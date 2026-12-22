import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy policy · Hidden Food Spots',
  description:
    'How Hidden Food Spots collects, uses and protects your personal data.',
};

const SECTIONS = [
  {
    id: 'information',
    title: '1. Information we collect',
    body: [
      'When you create an account, we collect your name, email address, chosen password and, if you provide it, your phone number. Your password is stored in a secure hashed form; we never store it as plain text.',
      'When you use the website or app, we store the details you enter: table reservation requests, event ticket requests, favourite restaurants, and restaurant or event information you add as a restaurant owner.',
      'We also keep limited technical data needed to run the service and keep it safe, such as server logs and security records.',
    ],
  },
  {
    id: 'use',
    title: '2. How we use your information',
    body: [
      'We use your data to create and manage your account, send verification and password reset codes, confirm your bookings, show your saved spots, and let restaurant owners manage reservations for their tables and events.',
      'We use your email address to send service messages that you requested, such as verification codes and booking confirmations. We do not send marketing emails without your permission.',
    ],
  },
  {
    id: 'sharing',
    title: '3. When we share information',
    body: [
      'When you request a table or event tickets, the restaurant owner receives the details needed to handle your booking: your name, contact details, booking date and time, number of guests, and any special request you write.',
      'We do not sell your personal data. We only share data with service providers that help us run the platform (for example hosting, database and email delivery), and only to the extent needed to provide the service, or when the law requires it.',
    ],
  },
  {
    id: 'storage',
    title: '4. How long we keep your data',
    body: [
      'We keep your account data while your account is active. You can ask us to delete your account, and we will remove your personal data unless we need to keep certain records by law or to resolve a dispute.',
      'Booking records are kept for as long as needed to handle the reservation, event entry and any related questions.',
    ],
  },
  {
    id: 'cookies',
    title: '5. Cookies and local storage',
    body: [
      'We use the browser storage needed to keep you signed in and to remember your language and session. We do not use advertising cookies or track you across other websites.',
    ],
  },
  {
    id: 'rights',
    title: '6. Your rights',
    body: [
      'You can view and update your profile data from your profile page. You may also contact us to request a copy of your data, ask us to correct it, or ask us to delete it. We will answer within a reasonable time and within the limits of applicable law.',
    ],
  },
  {
    id: 'security',
    title: '7. Security',
    body: [
      'We protect your data with reasonable technical and organisational measures. No service is fully secure, so please keep your password private and do not share it. If you believe your account was accessed by someone else, contact us right away.',
    ],
  },
  {
    id: 'children',
    title: '8. Children',
    body: [
      'Hidden Food Spots is not intended for children under 13. If you believe a child has created an account, please contact us and we will remove it.',
    ],
  },
  {
    id: 'changes',
    title: '9. Changes to this policy',
    body: [
      'We may update this policy as the service changes. When we make important changes, we will update the date at the top of this page. Please review it from time to time.',
    ],
  },
  {
    id: 'contact',
    title: '10. Contact',
    body: [
      'If you have questions about this privacy policy or your personal data, contact us at info@hiddenfoodspots.com or through our contact page.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-coral">Legal</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            Privacy policy
          </h1>
          <p className="mt-3 text-sm text-muted">Last updated: 22 December 2026</p>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted">
            This policy explains what data Hidden Food Spots collects, why we collect it, and how
            you can control it. By using our website or app, you agree to this policy.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-10">
          {SECTIONS.map((section) => (
            <div key={section.id} id={section.id}>
              <h2 className="text-xl font-semibold text-ink">{section.title}</h2>
              {section.body.map((paragraph, i) => (
                <p key={i} className="mt-3 text-sm leading-relaxed text-muted">
                  {paragraph}
                </p>
              ))}
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-line pt-6 text-sm text-muted">
          <Link href="/contact" className="font-medium text-coral hover:underline">
            Contact us
          </Link>{' '}
          if you have any questions about this policy.
        </div>
      </section>
    </div>
  );
}
