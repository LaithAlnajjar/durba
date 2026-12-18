import type { MeResponse } from '@lt/shared';
import type { Request } from 'express';

export type AuthUser = MeResponse;

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
  sessionId: string;
}
