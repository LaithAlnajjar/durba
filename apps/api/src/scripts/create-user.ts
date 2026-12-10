/**
 * Creates the account, or resets its password if the email exists.
 * Usage: pnpm user:create -- --email you@example.com [--name "Your Name"]
 * The password is prompted for (hidden) unless LT_PASSWORD is set.
 */
import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline';
import { parseArgs } from 'node:util';
import { z } from 'zod';
import { users } from '../modules/auth/auth.schema';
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
  const password = process.env.LT_PASSWORD ?? (await promptHidden('Password (min 12 chars): '));
  if (password.length < 12) throw new Error('Password must be at least 12 characters');

  const { db, pool } = createDatabase(loadEnv().DATABASE_URL);
  const passwordHash = await hashPassword(password);
  await db
    .insert(users)
    .values({ email, passwordHash, displayName: values.name ?? null })
    .onConflictDoUpdate({
      target: users.email,
      set: { passwordHash, ...(values.name ? { displayName: values.name } : {}) },
    });
  await pool.end();
  console.log(`Account ready: ${email}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
