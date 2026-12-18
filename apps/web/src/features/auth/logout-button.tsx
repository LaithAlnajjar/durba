'use client';

import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { unsent } from '@/shared/health/health';
import { clearKept } from '@/shared/health/kept';
import { clearAllPending } from '@/shared/progress/pending-reads';

export function LogoutButton() {
  const [failed, setFailed] = useState(false);

  async function logout() {
    setFailed(false);
    const lost =
      unsent() > 0 && 'Some of your training is only on this phone. Sign out and lose it?';
    if (lost && !window.confirm(lost)) return;
    const response = await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null);
    // 401 means the session had already ended.
    if (response && (response.ok || response.status === 401)) {
      clearKept();
      clearAllPending();
      window.location.assign('/');
    } else setFailed(true);
  }

  return (
    <button
      type="button"
      onClick={logout}
      aria-label={failed ? "Couldn't sign out. Try again" : 'Sign out'}
      title={failed ? "Couldn't sign out. Try again" : 'Sign out'}
      className={`icon-button ${failed ? 'text-danger' : ''}`}
    >
      <LogOut size={18} aria-hidden />
    </button>
  );
}
