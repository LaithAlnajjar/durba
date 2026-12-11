/** Enough words to tell two places with the same text apart. */
const CONTEXT = 40;
const LONGEST = 5000;

export interface Quote {
  quote: string;
  /** The words right in front of it. */
  before: string;
}

/** What is selected between two positions, without the space around it. */
export function quoteAt(text: string, from: number, to: number): Quote | undefined {
  const selected = text.slice(from, to);
  const quote = selected.trim().slice(0, LONGEST);
  if (!quote) return undefined;
  const start = from + selected.length - selected.trimStart().length;
  return { quote, before: text.slice(Math.max(0, start - CONTEXT), start) };
}

/** Where a quote is now, or -1 if the guide no longer says it. */
export function findQuote(text: string, { quote, before }: Quote): number {
  const exact = text.indexOf(before + quote);
  return exact === -1 ? text.indexOf(quote) : exact + before.length;
}
