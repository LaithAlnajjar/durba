import { describe, expect, it } from 'vitest';
import { registerRequestSchema } from './auth';
import { readSectionsSchema, runParamsSchema } from './prep';

describe('registerRequestSchema', () => {
  it('accepts normal passphrases and rejects whitespace-only passwords', () => {
    expect(
      registerRequestSchema.safeParse({
        email: 'you@example.com',
        password: 'correct horse battery',
      }).success,
    ).toBe(true);
    expect(
      registerRequestSchema.safeParse({
        email: 'you@example.com',
        password: '            ',
      }).success,
    ).toBe(false);
    expect(
      registerRequestSchema.safeParse({
        email: 'you@example.com',
        password: '   short    ',
      }).success,
    ).toBe(false);
  });
});

describe('prep validation schemas', () => {
  it('rejects control characters in run list names and read sections', () => {
    expect(runParamsSchema.safeParse({ list: 'blind75' }).success).toBe(true);
    expect(runParamsSchema.safeParse({ list: 'My List: Arrays' }).success).toBe(true);
    expect(runParamsSchema.safeParse({ list: 'bad\nname' }).success).toBe(false);
    expect(runParamsSchema.safeParse({ list: 'bad\u0000name' }).success).toBe(false);
    expect(runParamsSchema.safeParse({ list: '   ' }).success).toBe(false);

    expect(readSectionsSchema.safeParse({ sections: ['sliding-window', 'one'] }).success).toBe(
      true,
    );
    expect(readSectionsSchema.safeParse({ sections: ['   '] }).success).toBe(false);
    expect(readSectionsSchema.safeParse({ sections: ['bad\tsection'] }).success).toBe(false);
    expect(readSectionsSchema.safeParse({ sections: ['a'.repeat(121)] }).success).toBe(false);
  });
});
