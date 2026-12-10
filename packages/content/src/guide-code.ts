type Language = 'python' | 'typescript';

export interface CodeUnit {
  language: Language;
  /** The file and line where the unit starts. */
  name: string;
  code: string;
  /** Parsed but not run: an excerpt, or a mistake shown on purpose. */
  fragment: boolean;
}

/**
 * Finds the code in a guide that can be run on its own. A block marked `check` holds assertions for
 * the blocks of the same language since the previous check. A block marked `fragment` stands alone
 * and is only parsed. Anything else must be followed by a check.
 */
export function codeUnits(file: string, body: string, bodyStartsAt = 1): CodeUnit[] {
  const units: CodeUnit[] = [];
  const pending: Record<Language, { name: string; code: string[] } | undefined> = {
    python: undefined,
    typescript: undefined,
  };

  for (const block of fencedBlocks(body)) {
    const name = `${file}:${block.line + bodyStartsAt - 1}`;
    if (block.meta.includes('fragment')) {
      units.push({ language: block.language, name, code: block.code, fragment: true });
      continue;
    }
    const unit = pending[block.language] ?? { name, code: [] };
    unit.code.push(block.code);
    if (block.meta.includes('check')) {
      units.push({
        language: block.language,
        name: unit.name,
        code: unit.code.join('\n'),
        fragment: false,
      });
      pending[block.language] = undefined;
    } else {
      pending[block.language] = unit;
    }
  }

  for (const unit of Object.values(pending)) {
    if (unit) throw new Error(`${unit.name}: this code has no check after it`);
  }
  return units;
}

function fencedBlocks(body: string) {
  const blocks: { language: Language; meta: string[]; code: string; line: number }[] = [];
  let open: { language: string; meta: string[]; line: number; code: string[] } | undefined;
  for (const [i, line] of body.split('\n').entries()) {
    if (!line.startsWith('```')) {
      open?.code.push(line);
    } else if (open) {
      const { language, code, ...rest } = open;
      if (language === 'python' || language === 'typescript') {
        blocks.push({ ...rest, language, code: code.join('\n') });
      }
      open = undefined;
    } else {
      const [language = '', ...meta] = line.slice(3).trim().split(/\s+/);
      open = { language, meta, line: i + 1, code: [] };
    }
  }
  return blocks;
}
