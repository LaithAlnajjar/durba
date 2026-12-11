import type { Metadata } from 'next';
import { Doorway } from '@/features/auth/doorway';
import { safeNext } from '@/features/auth/safe-next';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  return <Doorway mode="sign-in" next={safeNext((await searchParams).next)} />;
}
