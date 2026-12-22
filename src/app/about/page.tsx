import type { Metadata } from 'next';
import AboutContent from './content';

export const metadata: Metadata = {
  title: 'About us · Hidden Food Spots',
  description:
    'Hidden Food Spots helps you find local restaurants, hidden gems and food events in Da Nang.',
};

export default function AboutPage() {
  return <AboutContent />;
}
