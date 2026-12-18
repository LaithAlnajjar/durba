'use client';

import { useHealth } from '@/shared/health/health';
import { SignInLink } from '@/shared/sign-in-link';

/** One line when something is only on this phone. Nothing when all is well. */
export function Sending() {
  const { waiting, problem, full } = useHealth();
  const text = full
    ? 'This phone has no room to keep your sets. Don’t close this page before you finish.'
    : waiting.length === 0
      ? undefined
      : problem === 'refused'
        ? 'Something couldn’t be saved to your account. It’s still on this phone.'
        : problem
          ? 'Saved on this phone, not sent yet.'
          : undefined;
  return (
    <p role="status" className="health-note mt-3 empty:mt-0">
      {text}
      {problem === 'signed-out' && (
        <>
          {' '}
          <SignInLink className="font-semibold text-ink underline">Sign in</SignInLink> to send your
          workouts.
        </>
      )}
    </p>
  );
}
