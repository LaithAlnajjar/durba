import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/shared/logo';
import { ThemeToggle } from '@/shared/theme-toggle';

export const metadata: Metadata = { title: 'Offline' };

export default function OfflinePage() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="site-header">
        <div className="site-bar">
          <Logo />
          <div className="site-actions">
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-[36rem] px-5 py-20">
        <h1 className="text-5xl font-bold">You’re offline</h1>
        <p className="mt-4 text-lg text-muted">
          This page hasn’t been saved on this device yet. Pages you’ve already opened stay readable
          without a connection.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/learn" className="main-button">
            Open guides
          </Link>
          <Link href="/problems" className="quiet-button">
            Problems
          </Link>
          <Link href="/design" className="quiet-button">
            System design
          </Link>
        </div>
      </main>
    </>
  );
}
