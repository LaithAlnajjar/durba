import { getChapters } from '@/features/curriculum/guides';
import { buildSearchDocs } from '@/features/search/build-index';

export const dynamic = 'force-static';

export function GET(): Response {
  return Response.json(buildSearchDocs(getChapters()));
}
