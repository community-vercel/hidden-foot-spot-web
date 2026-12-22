import type { Metadata } from 'next';
import { privateMetadata } from '@/lib/seo';
import OnboardingPage from './content';

export const metadata: Metadata = privateMetadata('Restaurant onboarding');

export default function Page() {
  return <OnboardingPage />;
}
