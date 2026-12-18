import { describe, expect, it } from 'vitest';
import { checkCsrf } from './csrf-rules';

describe('checkCsrf', () => {
  const expectedOrigins = ['https://durba.example.com'];

  it('allows safe methods even with cross-site headers', () => {
    for (const method of ['GET', 'HEAD', 'OPTIONS']) {
      expect(
        checkCsrf({
          method,
          secFetchSite: 'cross-site',
          origin: 'https://evil.example',
          expectedOrigins,
        }),
      ).toEqual({ allowed: true });
    }
  });

  it('allows non-browser mutating requests without Origin or Sec-Fetch-Site', () => {
    expect(checkCsrf({ method: 'POST', expectedOrigins })).toEqual({ allowed: true });
  });

  it('allows same-origin mutating requests', () => {
    expect(
      checkCsrf({
        method: 'POST',
        secFetchSite: 'same-origin',
        origin: 'https://durba.example.com',
        expectedOrigins,
      }),
    ).toEqual({ allowed: true });
    expect(
      checkCsrf({
        method: 'DELETE',
        secFetchSite: 'none',
        origin: 'https://durba.example.com',
        expectedOrigins,
      }),
    ).toEqual({ allowed: true });
  });

  it('rejects cross-site and same-site Fetch Metadata on mutating methods', () => {
    for (const secFetchSite of ['cross-site', 'same-site']) {
      expect(
        checkCsrf({
          method: 'POST',
          secFetchSite,
          origin: 'https://durba.example.com',
          expectedOrigins,
        }),
      ).toEqual({ allowed: false, reason: 'Cross-site request blocked' });
    }
  });

  it('rejects mismatched or null Origin headers on mutating methods', () => {
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
      expect(
        checkCsrf({
          method,
          origin: 'https://evil.example',
          expectedOrigins,
        }),
      ).toEqual({ allowed: false, reason: 'Origin mismatch' });
    }
    expect(checkCsrf({ method: 'POST', origin: 'null', expectedOrigins })).toEqual({
      allowed: false,
      reason: 'Origin mismatch',
    });
  });
});
