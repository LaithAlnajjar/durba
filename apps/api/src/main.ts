import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { loadEnv } from './platform/config/env';

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    // Idle keep-alive connections from the web proxy would otherwise hold up every restart.
    forceCloseConnections: true,
  });
  // Requests arrive through the web app's /api proxy.
  app.set('trust proxy', 'loopback');
  app.use(cookieParser());
  app.enableShutdownHooks();
  await app.listen(env.PORT, '127.0.0.1');
  console.log(`API listening on http://127.0.0.1:${env.PORT}`);
}

void bootstrap();
