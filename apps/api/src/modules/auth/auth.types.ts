import type { Request } from 'express';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
}

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
  sessionId: string;
}
