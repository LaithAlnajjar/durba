import { z } from 'zod';

const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value);

const optionalBool = z.preprocess(
  emptyToUndefined,
  z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
);

const optionalOrigin = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .transform((raw, ctx) => {
      let url: URL;
      try {
        url = new URL(raw);
      } catch {
        ctx.addIssue({ code: 'custom', message: 'APP_ORIGIN must be a valid http(s) origin' });
        return z.NEVER;
      }
      if (
        (url.protocol !== 'http:' && url.protocol !== 'https:') ||
        url.pathname !== '/' ||
        url.search !== '' ||
        url.hash !== ''
      ) {
        ctx.addIssue({
          code: 'custom',
          message: 'APP_ORIGIN must be an http:// or https:// origin with no path, query or hash',
        });
        return z.NEVER;
      }
      return url.origin;
    })
    .optional(),
);

export function parseTrustProxy(value: string): boolean | number | string {
  const trimmed = value.trim();
  if (trimmed === 'false') return false;
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  return trimmed;
}

const PLACEHOLDER_SECRET_MARKERS = ['change-me', 'ci-only-secret-', 'only-for-tests-'];

export function isWeakOrPlaceholderSecret(secret: string): boolean {
  const lower = secret.toLowerCase();
  if (PLACEHOLDER_SECRET_MARKERS.some((marker) => lower.includes(marker))) return true;
  return new Set(secret).size < 8;
}

const rawEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    DATABASE_URL: z.url(),
    DATABASE_SSL: optionalBool,
    AUTH_SECRET: z.string().min(32, 'AUTH_SECRET must be at least 32 characters'),
    HOST: z.preprocess(emptyToUndefined, z.string().trim().min(1).default('127.0.0.1')),
    PORT: z.coerce.number().int().positive().default(4100),
    COOKIE_SECURE: optionalBool,
    ALLOW_REGISTRATION: optionalBool,
    TRUST_PROXY: z.preprocess(
      emptyToUndefined,
      z.string().trim().min(1).default('loopback').transform(parseTrustProxy),
    ),
    APP_ORIGIN: optionalOrigin,
    /** For reading nutrition labels and estimating meals. Without it, those two say they aren't set up. */
    ANTHROPIC_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    /** For USDA FoodData Central. `DEMO_KEY` works, with only a few searches an hour. */
    USDA_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).default('DEMO_KEY')),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production' && isWeakOrPlaceholderSecret(data.AUTH_SECRET)) {
      ctx.addIssue({
        code: 'custom',
        path: ['AUTH_SECRET'],
        message: 'AUTH_SECRET must not be a placeholder or low-entropy value in production',
      });
    }
  })
  .transform((data) => {
    const isProd = data.NODE_ENV === 'production';
    return {
      ...data,
      DATABASE_SSL: data.DATABASE_SSL ?? false,
      COOKIE_SECURE: data.COOKIE_SECURE ?? isProd,
      ALLOW_REGISTRATION: data.ALLOW_REGISTRATION ?? !isProd,
    };
  });

export type Env = z.infer<typeof rawEnvSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = rawEnvSchema.safeParse(source);
  if (!parsed.success) {
    throw new Error(`Invalid environment:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}

export const ENV = Symbol('ENV');
