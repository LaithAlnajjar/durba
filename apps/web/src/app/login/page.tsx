import type { Metadata } from 'next';
import { LoginForm } from '@/features/auth/login-form';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-sm">
        <h1 className="mb-8 font-serif text-3xl font-semibold">Life tracker</h1>
        <LoginForm />
      </div>
    </main>
  );
}
