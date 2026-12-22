import type { Metadata } from 'next';
import PrivacyContent from './content';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Privacy policy',
  description: 'How Hidden Food Spots collects, uses and protects your personal data.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return <PrivacyContent />;
}
