import type { Metadata } from 'next';
import { getHomeChapters } from '@/features/home/chapters';
import { getQuestionRefs } from '@/features/review/questions';
import { Today } from '@/features/today/today';

export const metadata: Metadata = { title: { absolute: 'Durba' } };

/** Home when signed in. Visitors are shown the landing page here instead (see `proxy.ts`). */
export default function TodayPage() {
  return <Today chapters={getHomeChapters()} questions={getQuestionRefs()} />;
}
