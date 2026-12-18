import type { Metadata } from 'next';
import { Label } from '@/features/label/label';

export const metadata: Metadata = { title: 'Read a label' };

export default function LabelPage() {
  return <Label />;
}
