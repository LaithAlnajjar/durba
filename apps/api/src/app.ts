import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

/** The whole API, not yet listening. The tests start the same one. */
export async function createApp(): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    // Idle keep-alive connections from the web proxy would otherwise hold up every restart.
    forceCloseConnections: true,
  });
  // Requests arrive through the web app's /api proxy.
  app.set('trust proxy', 'loopback');
  app.use(cookieParser());
  app.enableShutdownHooks();
  return app;
}
