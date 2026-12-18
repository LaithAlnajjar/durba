import { randomUUID } from 'node:crypto';
import { type Algorithm, hash, type Options, verify } from '@node-rs/argon2';

/** Algorithm.Argon2id (2) from @node-rs/argon2; literal avoids TS2748 on ambient const enum. */
const ARGON2ID: Algorithm = 2;

/** argon2id with OWASP-recommended parameters. */
const OPTIONS: Options = {
  algorithm: ARGON2ID,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
};

/** Cap concurrent Argon2id operations (~19 MiB each) so bursts can't OOM a small VPS. */
const MAX_CONCURRENT_HASHES = 4;
let activeHashes = 0;
const waiters: (() => void)[] = [];

async function withHashSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (activeHashes >= MAX_CONCURRENT_HASHES) {
    await new Promise<void>((resolve) => waiters.push(resolve));
  }
  activeHashes += 1;
  try {
    return await fn();
  } finally {
    activeHashes -= 1;
    waiters.shift()?.();
  }
}

// Verified against when the email is unknown, so both failures take the same time.
let dummyHash: Promise<string> | undefined;

function getDummyHash(): Promise<string> {
  if (!dummyHash) {
    dummyHash = hashPassword(randomUUID()).catch((error: unknown) => {
      // Never cache a rejected promise so a transient failure can recover.
      dummyHash = undefined;
      throw error;
    });
  }
  return dummyHash;
}

/** Pre-warms the dummy hash used for unknown-email timing parity. */
export async function warmDummyHash(): Promise<void> {
  await getDummyHash();
}

export function hashPassword(password: string): Promise<string> {
  return withHashSlot(() => hash(password, OPTIONS));
}

export async function verifyPassword(
  passwordHash: string | null,
  password: string,
): Promise<boolean> {
  const target = passwordHash ?? (await getDummyHash());
  try {
    const ok = await withHashSlot(() => verify(target, password));
    return passwordHash !== null && ok;
  } catch {
    return false;
  }
}
