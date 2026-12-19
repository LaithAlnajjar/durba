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

/** Durba's modules. Each account picks the ones it uses. */
export const modules = ['prep', 'health'] as const;
export type Module = (typeof modules)[number];

/** What you told Durba when you started: the modules you use, and whether setting up is behind you. */
export const accountSetupSchema = z.object({
  modules: z
    .array(z.enum(modules))
    .max(modules.length)
    .refine((list) => new Set(list).size === list.length),
  done: z.boolean(),
});
export type AccountSetup = z.infer<typeof accountSetupSchema>;

/** Accounts from before setting up existed use everything, and have nothing left to set up. */
export const SETUP_BEFORE: AccountSetup = { modules: ['prep', 'health'], done: true };
/** A new account starts here, and `/start` asks the rest. */
export const SETUP_NEW: AccountSetup = { modules: [], done: false };

export interface MeResponse {
  id: string;
  email: string;
  displayName: string | null;
  setup: AccountSetup;
}
