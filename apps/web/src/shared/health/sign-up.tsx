'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useShownPath } from '../shown-path';
import { SignUpTo } from '../sign-in-link';

/*
 * Visitors see a sample week in Health. Anything that would log or change something asks them to make
 * an account instead, and nothing is saved.
 */

let wanted: string | null = null;
const listeners = new Set<() => void>();

/** Asks the visitor to make an account to do `what`, as in "Make an account to …". */
export const askToSignUp = (what: string): void => setWanted(what);

function setWanted(what: string | null): void {
  wanted = what;
  for (const listener of listeners) listener();
}

/** The question itself, over the page. Lives in Health's layout. */
export function SignUpPrompt() {
  const what = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => wanted,
    () => null,
  );
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (what && !dialog.current?.open) dialog.current?.showModal();
  }, [what]);
  if (!what) return null;
  return (
    <dialog
      ref={dialog}
      className="health-sign-up"
      aria-label="Keep it with an account"
      onClose={() => setWanted(null)}
    >
      <SignUpTo health>{what}</SignUpTo>
      <button
        type="button"
        className="health-sign-up-close"
        aria-label="Close"
        onClick={() => dialog.current?.close()}
      >
        <X size={20} aria-hidden />
      </button>
    </dialog>
  );
}

/** Says on every page that a visitor is looking at a sample, not at anyone's real log. */
export function SampleBand() {
  const pathname = useShownPath();
  if (pathname === '/health/setup') return null;
  return (
    <p className="health-sample hidden visitor:flex">
      <b>Sample week</b>
      <span>
        <Link href={`/register?${new URLSearchParams({ next: pathname })}`}>Sign up</Link> to keep
        your own
      </span>
    </p>
  );
}
