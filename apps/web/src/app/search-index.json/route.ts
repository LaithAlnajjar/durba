import { getProblems } from '@/features/problems/bank';
import { buildSearchDocs } from '@/features/search/build-index';
import { getChapters } from '@/shared/guides';

export const dynamic = 'force-static';

export function GET(): Response {
  return Response.json(buildSearchDocs(getChapters(), getProblems()));
}
