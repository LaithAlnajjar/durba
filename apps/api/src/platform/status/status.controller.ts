import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { sql } from 'drizzle-orm';
import { Public } from '../../modules/auth/public.decorator';
import type { Database } from '../db/client';
import { DB } from '../db/db.module';

const READY_TIMEOUT_MS = 3_000;

@SkipThrottle()
@Controller('status')
export class StatusController {
  constructor(@Inject(DB) private readonly db: Database) {}

  @Public()
  @Get('live')
  live(): { status: 'ok' } {
    return { status: 'ok' };
  }

  @Public()
  @Get('ready')
  ready(): Promise<{ status: 'ok' }> {
    return this.checkDb();
  }

  @Public()
  @Get()
  check(): Promise<{ status: 'ok' }> {
    return this.checkDb();
  }

  private async checkDb(): Promise<{ status: 'ok' }> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        this.db.execute(sql`select 1`),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('DB healthcheck timed out')), READY_TIMEOUT_MS);
        }),
      ]);
    } catch {
      throw new ServiceUnavailableException({ status: 'db_unavailable' });
    } finally {
      if (timer) clearTimeout(timer);
    }
    return { status: 'ok' };
  }
}
