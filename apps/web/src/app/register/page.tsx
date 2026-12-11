import type { Metadata } from 'next';
import { Doorway } from '@/features/auth/doorway';
import { safeNext } from '@/features/auth/safe-next';

export const metadata: Metadata = { title: 'Create your account' };

export default async function RegisterPage({ searchParams }: PageProps<'/register'>) {
  return <Doorway mode="register" next={safeNext((await searchParams).next)} />;
}
