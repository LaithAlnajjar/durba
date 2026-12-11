import { describe, expect, it } from 'vitest';
import { signSessionToken, verifySessionToken } from './session-token';

const secret = 'test-secret-test-secret-test-secret-123';
const payload = { sid: 's1', sub: 'u1', exp: 2_000 };

describe('session token', () => {
  it('round-trips a valid token', async () => {
    const token = await signSessionToken(payload, secret);
    expect(await verifySessionToken(token, secret, 1_000)).toEqual(payload);
  });

  it('rejects expired tokens', async () => {
    const token = await signSessionToken(payload, secret);
    expect(await verifySessionToken(token, secret, 2_000)).toBeNull();
  });

  it('rejects a tampered payload', async () => {
    const token = await signSessionToken(payload, secret);
    const [, sig] = token.split('.');
    const forged = Buffer.from(JSON.stringify({ ...payload, sub: 'attacker' })).toString(
      'base64url',
    );
    expect(await verifySessionToken(`${forged}.${sig}`, secret, 1_000)).toBeNull();
  });

  it('rejects a token signed with another secret', async () => {
    const token = await signSessionToken(payload, `${secret}-other`);
    expect(await verifySessionToken(token, secret, 1_000)).toBeNull();
  });

  it('rejects malformed input', async () => {
    for (const bad of [undefined, '', 'abc', 'a.b.c', '!!!.???']) {
      expect(await verifySessionToken(bad, secret, 1_000)).toBeNull();
    }
  });
});
