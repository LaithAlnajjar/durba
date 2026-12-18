import Link from 'next/link';
import { DeadEnd } from '@/features/dead-end/dead-end';
import { Logo } from '@/shared/logo';
import { ThemeToggle } from '@/shared/theme-toggle';

export default function NotFound() {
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
      <main id="main" className="mx-auto max-w-xl px-5 py-16 sm:py-24">
        <div className="mb-10 max-w-md">
          <DeadEnd />
        </div>
        <h1 className="text-5xl">This street doesn’t go anywhere</h1>
        <p className="mt-3 text-lg text-muted">
          There’s no page here. The guide may have moved or not been written yet.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href="/" className="main-button">
            Back home
          </Link>
          <Link href="/learn" className="text-accent underline underline-offset-4">
            See all guides
          </Link>
        </div>
      </main>
    </>
  );
}
