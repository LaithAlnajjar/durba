import { Module } from '@nestjs/common';
import { ClaudeService } from './claude.service';
import { EstimatesController } from './estimates.controller';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

@Module({
  controllers: [HealthController, EstimatesController],
  providers: [HealthService, ClaudeService],
})
export class HealthModule {}
