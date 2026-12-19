import type { Metadata } from 'next';
import { Food } from '@/features/food/food';

export const metadata: Metadata = { title: 'Food' };

export default function FoodPage() {
  return <Food />;
}
