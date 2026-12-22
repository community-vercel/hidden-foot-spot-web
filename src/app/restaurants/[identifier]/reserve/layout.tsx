import type { Metadata } from 'next';
import { privateMetadata } from '@/lib/seo';

export const metadata: Metadata = privateMetadata('Reserve a table');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
