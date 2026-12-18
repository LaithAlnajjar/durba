import { createApp } from './app';
import { loadEnv } from './platform/config/env';

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const app = await createApp();
  app.enableShutdownHooks();
  const server = await app.listen(env.PORT, env.HOST);
  // Keep alive longer than Caddy's default 60s upstream idle timeout to avoid 502 races.
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
  console.log(`API listening on http://${env.HOST}:${env.PORT}`);
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
