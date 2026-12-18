import { Module } from '@nestjs/common';
import { ClaudeService } from './claude.service';
import { EstimatesController } from './estimates.controller';
import { FoodSearchController } from './food-search.controller';
import { FoodSearchService } from './food-search.service';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

@Module({
  controllers: [HealthController, EstimatesController, FoodSearchController],
  providers: [HealthService, ClaudeService, FoodSearchService],
})
export class HealthModule {}
