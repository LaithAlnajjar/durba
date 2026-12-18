import type { Metadata } from 'next';
import { EstimateMeal } from '@/features/estimate/estimate';

export const metadata: Metadata = { title: 'Estimate a meal' };

export default function EstimatePage() {
  return <EstimateMeal />;
}
