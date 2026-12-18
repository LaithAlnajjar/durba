import { Module } from '@nestjs/common';
import { ClaudeService } from './claude.service';
import { EstimatesController } from './estimates.controller';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { LabelsController } from './labels.controller';

@Module({
  controllers: [HealthController, EstimatesController, LabelsController],
  providers: [HealthService, ClaudeService],
})
export class HealthModule {}
