import type { Metadata } from 'next';
import PrivacyContent from './content';

export const metadata: Metadata = {
  title: 'Privacy policy · Hidden Food Spots',
  description: 'How Hidden Food Spots collects, uses and protects your personal data.',
};

export default function PrivacyPage() {
  return <PrivacyContent />;
}
