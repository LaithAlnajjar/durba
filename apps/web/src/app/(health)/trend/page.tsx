import type { Metadata } from 'next';
import { Trend } from '@/features/trend/trend';

export const metadata: Metadata = { title: 'Trend' };

export default function TrendPage() {
  return <Trend />;
}
