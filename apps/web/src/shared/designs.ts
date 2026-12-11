import { join } from 'node:path';
import { allDesigns, type Design } from '@lt/content';

let designs: Design[] | undefined;

/** Every system design problem, in practice order. Read again on each request in dev. */
export function getDesigns(): Design[] {
  if (!designs || process.env.NODE_ENV !== 'production') {
    designs = allDesigns(join(process.cwd(), '../../packages/content/designs'));
  }
  return designs;
}
