import type { Metadata } from 'next';
import { Today } from '@/features/today/today';

export const metadata: Metadata = { title: 'Health' };

/** Health's home: today's training, food and weight. */
export default function HealthTodayPage() {
  return <Today />;
}
