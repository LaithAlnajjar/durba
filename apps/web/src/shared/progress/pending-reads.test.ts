import { expect, it } from 'vitest';
import { parsePending } from './pending-reads';

it('reads what older versions saved, and ignores anything else', () => {
  const key = 'lt:read:/learn/hashing/counting';
  expect(parsePending(key, '["start","cost"]')).toEqual({
    topic: 'hashing',
    chapter: 'counting',
    sections: ['start', 'cost'],
  });
  expect(parsePending(key, 'not json')).toBeUndefined();
  expect(parsePending('lt:theme', '["x"]')).toBeUndefined();
  expect(parsePending('lt:read:/learn/hashing', '["x"]')).toBeUndefined();
});
