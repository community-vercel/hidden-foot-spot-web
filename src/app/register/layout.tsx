import type { Metadata } from 'next';
import { privateMetadata } from '@/lib/seo';

export const metadata: Metadata = privateMetadata('Create account');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
