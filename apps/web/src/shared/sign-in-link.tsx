'use client';

import Link from 'next/link';
import { type ReactNode, useEffect, useRef } from 'react';
import { LogoMark } from './logo';
import { useShownPath } from './shown-path';

/** Goes to the sign-in page, and back here afterwards. */
export function SignInLink({ className, children }: { className?: string; children: ReactNode }) {
  const pathname = useShownPath();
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

/**
 * What a visitor sees when they try to keep something: an invitation to make an account, and a way in
 * for those who have one. Both come back to this page afterwards.
 */
export function SignUpTo({
  children,
  focus = false,
  health = false,
}: {
  /** What the account is for, after "Make an account to". */
  children: string;
  /** Whether it appeared because of something the visitor did, so they hear it at once. */
  focus?: boolean;
  /** In Health's room: its round cards and coral button. */
  health?: boolean;
}) {
  const pathname = useShownPath();
  const next = new URLSearchParams({ next: pathname });
  const box = useRef<HTMLDivElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when it first appears
  useEffect(() => {
    if (focus) box.current?.focus();
  }, []);
  return (
    <div
      ref={box}
      tabIndex={focus ? -1 : undefined}
      className={`flex max-w-2xl gap-4 bg-raised p-5 outline-none sm:gap-5 sm:p-6 ${health ? 'rounded-[1.375rem]' : 'rounded-md shadow-[inset_0_0_0_1px_var(--line)]'}`}
    >
      <LogoMark className="mt-1 h-auto w-7 flex-none self-start text-heading" />
      <div className="grid gap-2">
        <p className="font-display text-2xl font-bold leading-tight text-heading">
          Keep it with an account
        </p>
        <p className="text-lg">
          Make an account to {children}. It only takes an email and a password.
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link
            href={`/register?${next}`}
            className={health ? 'health-main !min-h-12 !w-auto' : 'main-button'}
          >
            Create an account
          </Link>
          <Link
            href={`/login?${next}`}
            className="text-lg text-accent underline underline-offset-4"
          >
            I have one: sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
