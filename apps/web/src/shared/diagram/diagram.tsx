import { diagrams } from '@lt/content';
import { MessagesDrawing } from './messages';
import { PartsDrawing } from './parts';

/** A drawing from `packages/content/diagrams`. The caption stands below it. */
export function Diagram({ id, caption }: { id: string; caption?: string }) {
  const diagram = diagrams[id];
  if (!diagram) throw new Error(`Unknown diagram: ${id}`);
  return (
    <figure className="diagram">
      {diagram.kind === 'parts' ? (
        <PartsDrawing diagram={diagram} />
      ) : (
        <MessagesDrawing diagram={diagram} />
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
