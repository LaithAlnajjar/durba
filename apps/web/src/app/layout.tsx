import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/cairo/arabic-700.css';
import '@fontsource-variable/atkinson-hyperlegible-next';
import '@fontsource-variable/atkinson-hyperlegible-next/wght-italic.css';
import '@fontsource-variable/overpass-mono';
import 'katex/dist/katex.min.css';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SHARE_IMAGE } from '@/features/homepage/share';
import { preferencesScript } from '@/shared/preferences-script';

const description =
  'A quiet place to practise: the patterns behind coding interviews, and a training log that learns from you.';

export const metadata: Metadata = {
  // Links in shared cards must be absolute. APP_ORIGIN is the site's address once it has one.
  metadataBase: new URL(process.env.APP_ORIGIN ?? 'http://localhost:3100'),
  title: { default: 'Durba', template: '%s · Durba' },
  description,
  openGraph: { type: 'website', siteName: 'Durba', images: [SHARE_IMAGE] },
  twitter: { card: 'summary_large_image', images: [SHARE_IMAGE] },
  robots: { index: false, follow: false },
  appleWebApp: {
    capable: true,
    title: 'Durba',
    statusBarStyle: 'black-translucent',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#b7d8e2' },
    { media: '(prefers-color-scheme: dark)', color: '#0f282e' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      data-scroll-behavior="smooth"
      lang="en"
      data-theme="dark"
      data-code="python"
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant script, sets theme before paint */}
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
