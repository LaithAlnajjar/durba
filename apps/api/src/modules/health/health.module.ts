import { Module } from '@nestjs/common';
import { ClaudeService } from './claude.service';
import { EstimatesController } from './estimates.controller';
import { FoodSearchController } from './food-search.controller';
import { FoodSearchService } from './food-search.service';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { LabelsController } from './labels.controller';

@Module({
  controllers: [HealthController, EstimatesController, FoodSearchController, LabelsController],
  providers: [HealthService, ClaudeService, FoodSearchService],
})
export class HealthModule {}
