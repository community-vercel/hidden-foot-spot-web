import type { Metadata } from 'next';
import HomeContent from './home-content';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Discover hidden restaurants and local food spots',
  description:
    'Find hidden restaurants, local gems and upcoming food events in Da Nang. Search by dish or cuisine, save favourites and book a table.',
  path: '/',
});

export default function HomePage() {
  return <HomeContent />;
}
