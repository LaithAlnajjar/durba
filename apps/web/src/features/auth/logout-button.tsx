'use client';

import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { clearAllPending } from '@/shared/progress/pending-reads';

export function LogoutButton() {
  const [failed, setFailed] = useState(false);

  async function logout() {
    setFailed(false);
    const response = await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null);
    // 401 means the session had already ended.
    if (response && (response.ok || response.status === 401)) {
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
