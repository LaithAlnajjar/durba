import type { Metadata } from 'next';
import { LogoutButton } from '@/features/auth/logout-button';
import { You } from '@/features/you/you';

export const metadata: Metadata = { title: 'You' };

export default function YouPage() {
  return <You signOut={<LogoutButton />} />;
}
