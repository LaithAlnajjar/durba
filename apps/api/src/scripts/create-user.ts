/**
 * Creates the account, or resets its password if the email exists (revoking active sessions).
 * Usage: pnpm user:create -- --email you@example.com [--name "Your Name"]
 * The password is prompted for (hidden) unless LT_PASSWORD is set.
 */
import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline';
import { parseArgs } from 'node:util';
import { PASSWORD_MAX, PASSWORD_MIN } from '@lt/shared';
import { and, eq, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { sessions, users } from '../modules/auth/auth.schema';
import { hashPassword } from '../modules/auth/passwords';
import { loadEnv } from '../platform/config/env';
import { createDatabase } from '../platform/db/client';

function promptHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: stdin, output: stdout, terminal: true });
    const write = (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput;
    (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => {
      write.call(rl, s.startsWith(question) ? s : '');
    };
    rl.question(question, (answer) => {
      rl.close();
      stdout.write('\n');
      resolve(answer);
    });
  });
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    args: process.argv.slice(2).filter((arg) => arg !== '--'),
    options: { email: { type: 'string' }, name: { type: 'string' } },
    allowPositionals: true,
  });
  const email = z.email().trim().toLowerCase().parse(values.email);
  const password =
    process.env.LT_PASSWORD ?? (await promptHidden(`Password (min ${PASSWORD_MIN} chars): `));
  if (password.trim().length < PASSWORD_MIN) {
    throw new Error(`Password must have at least ${PASSWORD_MIN} non-whitespace characters`);
  }
  if (password.length > PASSWORD_MAX) {
    throw new Error(`Password must be at most ${PASSWORD_MAX} characters`);
  }

  const env = loadEnv();
  const { db, pool } = createDatabase(env.DATABASE_URL, { ssl: env.DATABASE_SSL });
  const passwordHash = await hashPassword(password);

  await db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({ email, passwordHash, displayName: values.name ?? null })
      .onConflictDoUpdate({
        target: users.email,
        set: { passwordHash, ...(values.name ? { displayName: values.name } : {}) },
      })
      .returning({ id: users.id });
    if (!user) throw new Error('Failed to create or update user');

    // Revoke any active sessions when resetting an existing user's password.
    await tx
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessions.userId, user.id), isNull(sessions.revokedAt)));
  });

  await pool.end();
  console.log(`Account ready: ${email}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
