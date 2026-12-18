import { describe, expect, it } from 'vitest';
import { loadEnv, parseTrustProxy } from './env';

const BASE = {
  DATABASE_URL: 'postgres://lt:pw@localhost:5442/life_tracker',
  AUTH_SECRET: 'k8M2pQ9xR4vL7nT1wZ6bC3fH5jD0sA8e',
};

describe('loadEnv', () => {
  it('uses safe dev defaults when optional vars are omitted', () => {
    const env = loadEnv({ ...BASE, NODE_ENV: 'development' });
    expect(env.HOST).toBe('127.0.0.1');
    expect(env.PORT).toBe(4100);
    expect(env.COOKIE_SECURE).toBe(false);
    expect(env.ALLOW_REGISTRATION).toBe(true);
    expect(env.TRUST_PROXY).toBe('loopback');
    expect(env.DATABASE_SSL).toBe(false);
    expect(env.APP_ORIGIN).toBeUndefined();
  });

  it('uses fail-closed defaults in production', () => {
    const env = loadEnv({ ...BASE, NODE_ENV: 'production' });
    expect(env.COOKIE_SECURE).toBe(true);
    expect(env.ALLOW_REGISTRATION).toBe(false);
  });

  it('rejects placeholder and low-entropy AUTH_SECRET in production', () => {
    for (const secret of [
      'change-me-to-at-least-32-random-characters',
      'ci-only-secret-00000000000000000000',
      'only-for-tests-only-for-tests-only-for-tests',
      'a'.repeat(40),
    ]) {
      expect(() => loadEnv({ ...BASE, NODE_ENV: 'production', AUTH_SECRET: secret })).toThrow(
        /AUTH_SECRET/,
      );
    }
  });

  it('parses TRUST_PROXY hop counts, false, and CIDR/named presets', () => {
    expect(parseTrustProxy('loopback')).toBe('loopback');
    expect(parseTrustProxy('1')).toBe(1);
    expect(parseTrustProxy('2')).toBe(2);
    expect(parseTrustProxy('false')).toBe(false);
    expect(parseTrustProxy('172.16.0.0/12')).toBe('172.16.0.0/12');
  });

  it('validates and normalizes APP_ORIGIN', () => {
    expect(loadEnv({ ...BASE, APP_ORIGIN: 'https://durba.example.com/' }).APP_ORIGIN).toBe(
      'https://durba.example.com',
    );
    expect(loadEnv({ ...BASE, APP_ORIGIN: '' }).APP_ORIGIN).toBeUndefined();
    expect(() => loadEnv({ ...BASE, APP_ORIGIN: 'https://durba.example.com/app' })).toThrow(
      /APP_ORIGIN/,
    );
    expect(() => loadEnv({ ...BASE, APP_ORIGIN: 'ftp://durba.example.com' })).toThrow(/APP_ORIGIN/);
  });
});
