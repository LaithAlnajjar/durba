/**
 * Sections read but not yet saved to the account. They wait in the browser, so reading still counts
 * when the API is down. Guides read before accounts kept progress used the same keys.
 */
const PREFIX = 'lt:read:/learn/';

export interface PendingRead {
  topic: string;
  chapter: string;
  sections: string[];
}

const keyOf = (topic: string, chapter: string) => `${PREFIX}${topic}/${chapter}`;

export function parsePending(key: string, saved: string | null): PendingRead | undefined {
  const [topic, chapter, ...rest] = key.startsWith(PREFIX)
    ? key.slice(PREFIX.length).split('/')
    : [];
  if (!topic || !chapter || rest.length > 0) return undefined;
  try {
    const sections: unknown = JSON.parse(saved ?? '[]');
    if (!Array.isArray(sections)) return undefined;
    return { topic, chapter, sections: sections.filter((s) => typeof s === 'string') };
  } catch {
    return undefined;
  }
}

export function pendingReads(): PendingRead[] {
  return Object.keys(localStorage).flatMap(
    (key) => parsePending(key, localStorage.getItem(key)) ?? [],
  );
}

export function addPending({ topic, chapter, sections }: PendingRead): PendingRead {
  const key = keyOf(topic, chapter);
  const waiting = parsePending(key, localStorage.getItem(key))?.sections ?? [];
  const all = { topic, chapter, sections: [...new Set([...waiting, ...sections])] };
  localStorage.setItem(key, JSON.stringify(all.sections));
  return all;
}

export function clearPending({ topic, chapter, sections }: PendingRead): void {
  const key = keyOf(topic, chapter);
  const left = parsePending(key, localStorage.getItem(key))?.sections.filter(
    (s) => !sections.includes(s),
  );
  if (left?.length) localStorage.setItem(key, JSON.stringify(left));
  else localStorage.removeItem(key);
}

/** Drop every unsent reading entry from this browser (used on sign-out). */
export function clearAllPending(): void {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(PREFIX)) localStorage.removeItem(key);
  }
}
