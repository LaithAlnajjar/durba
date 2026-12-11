/** A drawing in a system design guide, written as data so that every drawing looks the same. */
export type Diagram = PartsDiagram | MessagesDiagram;

/** Boxes and arrows. Three columns fit on a phone. */
export interface PartsDiagram {
  kind: 'parts';
  /** What the drawing shows, for readers who can't see it. */
  label: string;
  parts: Part[];
  links: Link[];
}

interface Part {
  id: string;
  title: string;
  /** Column and row of its middle. Halves are fine. */
  at: [number, number];
  /** Drawn as a plain box unless it is one of these. */
  look?: 'person' | 'store' | 'queue' | 'class';
  /** Small lines under the title. For a class, what it knows and does. */
  lines?: string[];
  /** The part the text is about. */
  here?: boolean;
}

interface Link {
  from: string;
  to: string;
  text?: string;
  /** Dashed: it happens later, or only sometimes. */
  later?: boolean;
}

/** Who says what to whom, from top to bottom. */
export interface MessagesDiagram {
  kind: 'messages';
  label: string;
  /** Three fit on a phone. */
  actors: string[];
  steps: Step[];
}

type Step =
  | {
      from: string;
      to: string;
      text: string;
      /** Dashed, like an answer. */
      answer?: boolean;
      /** It never arrives. */
      lost?: boolean;
    }
  | { by: string; text: string };

/** What is wrong with a drawing, such as an arrow to a part that isn't there. */
export function mistakesIn(diagram: Diagram): string[] {
  if (diagram.kind === 'messages') {
    const named = diagram.steps.flatMap((s) => ('by' in s ? [s.by] : [s.from, s.to]));
    return named.filter((name) => !diagram.actors.includes(name)).map((name) => `no actor ${name}`);
  }
  const ids = diagram.parts.map((p) => p.id);
  return [
    ...ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `${id} is there twice`),
    ...diagram.links
      .flatMap((l) => [l.from, l.to])
      .filter((id) => !ids.includes(id))
      .map((id) => `no part ${id}`),
  ];
}
