import type { MetadataRoute } from 'next';

/** Lets you add Durba to the home screen of a phone. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Durba',
    short_name: 'Durba',
    description: 'The patterns behind coding and system design interviews',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#0f282e',
    theme_color: '#0f282e',
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { src: '/icon-512.png', type: 'image/png', sizes: '512x512' },
      { src: '/icon-maskable.png', type: 'image/png', sizes: '512x512', purpose: 'maskable' },
    ],
  };
}
