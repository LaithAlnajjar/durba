import { describe, expect, it } from 'vitest';
import { curriculum, systemDesign, topics } from './curriculum';

const ARABIC_SCRIPT = /[\u0600-\u06FF]/;

describe('curriculum street signs', () => {
  it('gives every part an Arabic sign name', () => {
    for (const part of [...curriculum, ...systemDesign]) {
      expect(part.arabic.trim(), `part "${part.title}" needs an Arabic name`).toMatch(
        ARABIC_SCRIPT,
      );
    }
  });

  it('gives every topic an Arabic sign name', () => {
    for (const topic of topics) {
      expect(topic.arabic.trim(), `topic "${topic.slug}" needs an Arabic name`).toMatch(
        ARABIC_SCRIPT,
      );
    }
  });
});
