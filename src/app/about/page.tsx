import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Heart, MapPin, UtensilsCrossed } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About us · Hidden Food Spots',
  description:
    'Hidden Food Spots helps you find local restaurants, hidden gems and food events in Da Nang.',
};

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-coral">About us</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-ink sm:text-4xl lg:text-5xl">
            Good food should be easy to find.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted">
            Hidden Food Spots is a guide to the restaurants that make a city worth exploring. We
            collect local spots, hidden gems and food events in one place, so you spend less time
            searching and more time eating.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold text-ink">Why we built it</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              A new city is full of choices. Big review sites show the same famous places again and
              again. The best meals often sit in small family kitchens, side streets and local
              neighbourhoods.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              We wanted one simple place to find those spots. Real restaurants. Clear menus and
              opening hours. Photos you can trust. And a way to save the places you want to try.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-ink">What you can do here</h2>
            <ul className="mt-4 space-y-4">
              {[
                {
                  icon: UtensilsCrossed,
                  title: 'Discover restaurants',
                  body: 'Search by dish, cuisine, price or city. Read menus, photos and opening hours before you go.',
                },
                {
                  icon: Heart,
                  title: 'Save your favourites',
                  body: 'Keep a list of spots you love or want to try, and come back to them any time.',
                },
                {
                  icon: CalendarDays,
                  title: 'Book tables and events',
                  body: 'Request a table at a restaurant or reserve tickets for food events and tasting nights.',
                },
                {
                  icon: MapPin,
                  title: 'Find your way',
                  body: 'Get the address and directions, so getting there is the easy part.',
                },
              ].map((item) => {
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
          {[
            {
              title: 'Local first',
              body: 'We focus on places that locals love, not only the places with the longest queues.',
            },
            {
              title: 'Clear and honest',
              body: 'Restaurant pages are kept up to date by the owners and our team, with real photos and menus.',
            },
            {
              title: 'Made for sharing',
              body: 'A good meal is better with friends. Save spots, book a table and invite others to join.',
            },
          ].map((value) => (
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
            <h2 className="text-2xl font-semibold">Ready for your next meal?</h2>
            <p className="mt-2 text-sm text-white/70">
              Explore restaurants or create an account to save your favourites.
            </p>
          </div>
          <Link
            href="/restaurants"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-coral px-5 py-3 text-sm font-medium text-white transition hover:bg-coraldark"
          >
            Explore restaurants <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
