import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.url(),
  AUTH_SECRET: z.string().min(32, 'AUTH_SECRET must be at least 32 characters'),
  PORT: z.coerce.number().int().positive().default(4100),
  COOKIE_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  /** For reading nutrition labels and estimating meals. Without it, those two say they aren't set up. */
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
  /** For USDA FoodData Central. `DEMO_KEY` works, with only a few searches an hour. */
  USDA_API_KEY: z.string().min(1).default('DEMO_KEY'),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    throw new Error(`Invalid environment:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}

export const ENV = Symbol('ENV');
