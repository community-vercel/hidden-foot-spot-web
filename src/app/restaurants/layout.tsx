import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Restaurants & hidden food spots',
  description: 'Find hidden restaurants and local food spots in Da Nang. Search by dish, cuisine, price or city, read menus and book a table.',
  path: '/restaurants',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
