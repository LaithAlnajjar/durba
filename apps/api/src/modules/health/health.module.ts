import { Module } from '@nestjs/common';
import { ClaudeService } from './claude.service';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

@Module({
  controllers: [HealthController],
  providers: [HealthService, ClaudeService],
})
export class HealthModule {}
