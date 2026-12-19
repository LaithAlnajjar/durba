import type { Metadata } from 'next';
import { Recipes } from '@/features/recipes/recipes';

export const metadata: Metadata = { title: 'Recipes' };

export default function RecipesPage() {
  return <Recipes />;
}
