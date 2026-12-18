import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';
import { ENV, type Env } from './platform/config/env';
import { createCsrfMiddleware } from './platform/http/csrf';

function securityHeaders(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  if (req.path !== '/health' && !req.path.startsWith('/health/')) {
    res.setHeader('Cache-Control', 'no-store');
  }
  next();
}

/** The whole API, not yet listening. The tests start the same one. */
export async function createApp(): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    // Idle keep-alive connections from the reverse proxy would otherwise hold up every restart.
    forceCloseConnections: true,
  });
  const env = app.get<Env>(ENV);

  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(securityHeaders);
  app.use(createCsrfMiddleware(env.APP_ORIGIN));
  app.useBodyParser('json', { limit: '64kb' });
  app.use(cookieParser());
  app.enableShutdownHooks();
  return app;
}
