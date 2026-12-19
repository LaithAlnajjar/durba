import { z } from 'zod';

export const SESSION_COOKIE = 'lt_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

/** Long enough that no rules about symbols are needed. */
export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 1024;

export const loginRequestSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1).max(PASSWORD_MAX),
});
export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const registerRequestSchema = loginRequestSchema.extend({
  password: z
    .string()
    .min(PASSWORD_MIN)
    .max(PASSWORD_MAX)
    .refine((v) => v.trim().length >= PASSWORD_MIN, {
      message: `Password must have at least ${PASSWORD_MIN} non-whitespace characters`,
    }),
});
export type RegisterRequest = z.infer<typeof registerRequestSchema>;

/** Durba's rooms. Each is set up the first time you use it. */
export const modules = ['prep', 'health'] as const;
export type Module = (typeof modules)[number];

/** The languages Prep shows code in. */
export const codeLanguages = ['python', 'typescript', 'java'] as const;
export type CodeLanguage = (typeof codeLanguages)[number];

/**
 * The rooms that are set up. Health is set up once its setup is finished or skipped; Prep once you
 * pick the language for code, which it asks the first time it shows some.
 */
export const accountSetupSchema = z.object({
  setUp: z
    .array(z.enum(modules))
    .max(modules.length)
    .refine((list) => new Set(list).size === list.length),
  code: z.enum(codeLanguages).optional(),
});
export type AccountSetup = z.infer<typeof accountSetupSchema>;

/** A new account starts here. */
export const SETUP_NEW: AccountSetup = { setUp: [] };

export interface MeResponse {
  id: string;
  email: string;
  displayName: string | null;
  setup: AccountSetup;
}
