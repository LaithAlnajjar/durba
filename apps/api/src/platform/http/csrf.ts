import type { NextFunction, Request, Response } from 'express';
import { checkCsrf } from './csrf-rules';

type TrustProxyFn = (addr: string, hopIndex: number) => boolean;

function expectedOriginsFor(req: Request, appOrigin?: string): string[] {
  if (appOrigin) return [appOrigin];

  const origins: string[] = [];
  const host = req.get('host')?.trim();
  if (host) origins.push(`${req.protocol}://${host}`);

  // When behind a trusted local proxy (like Next.js /api rewrites in dev), accept X-Forwarded-Host.
  const trustProxy = req.app.get('trust proxy fn') as TrustProxyFn | undefined;
  const remoteAddress = req.socket.remoteAddress;
  const forwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim();
  if (forwardedHost && remoteAddress && trustProxy?.(remoteAddress, 0)) {
    origins.push(`${req.protocol}://${forwardedHost}`);
  }
  return origins;
}

export function createCsrfMiddleware(appOrigin?: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const decision = checkCsrf({
      method: req.method,
      secFetchSite: req.get('sec-fetch-site'),
      origin: req.get('origin'),
      expectedOrigins: expectedOriginsFor(req, appOrigin),
    });
    if (!decision.allowed) {
      res.status(403).json({
        statusCode: 403,
        message: decision.reason,
        error: 'Forbidden',
      });
      return;
    }
    next();
  };
}
