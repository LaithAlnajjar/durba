'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** Goes to the sign-in page, and back here afterwards. */
export function SignInLink({ className, children }: { className?: string; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <Link href={`/login?${new URLSearchParams({ next: pathname })}`} className={className}>
      {children}
    </Link>
  );
}

/** The one line a visitor sees where something would be saved. */
export function SignInTo({ children = 'save your progress' }: { children?: string }) {
  return (
    <p className="text-lg">
      <SignInLink className="text-accent underline underline-offset-4">Sign in</SignInLink> to{' '}
      {children}.
    </p>
  );
}
