import type { Metadata } from 'next';
import { Goal } from '@/features/goal/goal';

export const metadata: Metadata = { title: 'Goal' };

export default function GoalPage() {
  return <Goal />;
}
