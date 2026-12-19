import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './modules/auth/auth.module';
import { HealthModule } from './modules/health/health.module';
import { PrepModule } from './modules/prep/prep.module';
import { ConfigModule } from './platform/config/config.module';
import { DbModule } from './platform/db/db.module';
import { ThrottleCounts, ThrottleGuard } from './platform/http/throttle';
import { StatusController } from './platform/status/status.controller';

@Module({
  imports: [
    ConfigModule,
    DbModule,
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 300 }],
      storage: new ThrottleCounts(),
    }),
    AuthModule,
    PrepModule,
    HealthModule,
  ],
  controllers: [StatusController],
  providers: [{ provide: APP_GUARD, useClass: ThrottleGuard }],
})
export class AppModule {}
