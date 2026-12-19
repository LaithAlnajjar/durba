import type { Metadata } from 'next';
import { HealthSetup } from '@/features/goal/setup';

export const metadata: Metadata = { title: 'Set up Health' };

export default function HealthSetupPage() {
  return <HealthSetup />;
}
