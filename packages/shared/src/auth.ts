import { z } from 'zod';

export const SESSION_COOKIE = 'lt_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

export const loginRequestSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1).max(1024),
});
export type LoginRequest = z.infer<typeof loginRequestSchema>;

/** Long enough that no rules about symbols are needed. */
export const PASSWORD_MIN = 12;

export const registerRequestSchema = loginRequestSchema.extend({
  password: z.string().min(PASSWORD_MIN).max(1024),
});
export type RegisterRequest = z.infer<typeof registerRequestSchema>;

export const meResponseSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  displayName: z.string().nullable(),
});
export type MeResponse = z.infer<typeof meResponseSchema>;
