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

export interface MeResponse {
  id: string;
  email: string;
  displayName: string | null;
}
