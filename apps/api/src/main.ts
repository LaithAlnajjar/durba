import { createApp } from './app';
import { loadEnv } from './platform/config/env';

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const app = await createApp();
  await app.listen(env.PORT, '127.0.0.1');
  console.log(`API listening on http://127.0.0.1:${env.PORT}`);
}

void bootstrap();
