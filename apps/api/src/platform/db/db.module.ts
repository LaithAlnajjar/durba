import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common';
import type { Pool } from 'pg';
import { ENV, type Env } from '../config/env';
import { createDatabase } from './client';

export const DB = Symbol('DB');
const POOL = Symbol('POOL');

@Global()
@Module({
  providers: [
    {
      provide: POOL,
      inject: [ENV],
      useFactory: (env: Env) => createDatabase(env.DATABASE_URL, { ssl: env.DATABASE_SSL }),
    },
    {
      provide: DB,
      inject: [POOL],
      useFactory: (created: ReturnType<typeof createDatabase>) => created.db,
    },
  ],
  exports: [DB],
})
export class DbModule implements OnApplicationShutdown {
  constructor(@Inject(POOL) private readonly created: { pool: Pool }) {}

  async onApplicationShutdown(): Promise<void> {
    await this.created.pool.end();
  }
}
