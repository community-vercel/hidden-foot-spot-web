import type { Metadata } from 'next';
import AboutContent from './content';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'About us',
  description:
    'Hidden Food Spots helps you find local restaurants, hidden gems and food events in Da Nang. Learn why we built it and what you can do here.',
  path: '/about',
});

export default function AboutPage() {
  return <AboutContent />;
}
