/** Close enough for the narrow display face, where letters hardly differ in width. */
export const widthOf = (text: string, perLetter = 8) => text.length * perLetter;

/** Breaks a text into lines of at most `most` letters, between words. */
export function wrap(text: string, most: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + word.length < most) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else lines.push(word);
  }
  return lines;
}
