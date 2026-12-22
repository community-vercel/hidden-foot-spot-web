import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Hidden Food Spots',
    short_name: 'Hidden Food Spots',
    description:
      'Discover food that feels like home. Find hidden restaurants, local gems and upcoming food events.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [
      { src: '/logo-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/logo-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/logo-180.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
