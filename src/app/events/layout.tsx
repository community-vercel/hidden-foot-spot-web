import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Food events & tasting nights',
  description: 'Find upcoming food events, tasting nights and supper clubs in Da Nang. See dates, menus and book tickets.',
  path: '/events',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
