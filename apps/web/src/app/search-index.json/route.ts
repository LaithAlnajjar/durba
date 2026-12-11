import { companies, glossary } from '@lt/content';
import { getProblems } from '@/features/problems/bank';
import { buildSearchDocs } from '@/features/search/build-index';
import { getDesigns } from '@/shared/designs';
import { getChapters, getCheatSheets } from '@/shared/guides';

export const dynamic = 'force-static';

export function GET(): Response {
  return Response.json(
    buildSearchDocs(
      getChapters(),
      getCheatSheets(),
      getProblems(),
      getDesigns(),
      companies,
      glossary,
    ),
  );
}
