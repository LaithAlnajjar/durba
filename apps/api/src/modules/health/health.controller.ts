import {
  type CheckInInput,
  checkInInputSchema,
  type DayInput,
  dateParamsSchema,
  dayInputSchema,
  type ExerciseInput,
  exerciseInputSchema,
  type FoodEntryInput,
  type FoodInput,
  foodEntryInputSchema,
  foodInputSchema,
  type HealthLog,
  type HealthRunInput,
  type HealthSettings,
  healthIdSchema,
  healthRunInputSchema,
  healthSettingsSchema,
  type PhaseInput,
  type Plan,
  phaseInputSchema,
  planSchema,
  type WaistInput,
  type WeighInInput,
  type WorkoutInput,
  waistInputSchema,
  weighInInputSchema,
  workoutInputSchema,
} from '@lt/shared';
import { Body, Controller, Delete, Get, HttpCode, Param, Put } from '@nestjs/common';
import { ZodPipe } from '../../platform/http/zod.pipe';
import type { AuthUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/current-user.decorator';
import { HealthService } from './health.service';

const IdParams = () => Param(new ZodPipe(healthIdSchema));
const DateParams = () => Param(new ZodPipe(dateParamsSchema));

@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Get('log')
  log(@CurrentUser() user: AuthUser): Promise<HealthLog> {
    return this.health.log(user.id);
  }

  @Put('exercises/:id')
  @HttpCode(204)
  saveExercise(
    @CurrentUser() user: AuthUser,
    @IdParams() { id }: { id: string },
    @Body(new ZodPipe(exerciseInputSchema)) body: ExerciseInput,
  ): Promise<void> {
    return this.health.saveExercise(user.id, id, body);
  }

  @Put('plan')
  @HttpCode(204)
  savePlan(
    @CurrentUser() user: AuthUser,
    @Body(new ZodPipe(planSchema)) body: Plan,
  ): Promise<void> {
    return this.health.savePlan(user.id, body);
  }

  @Put('workouts/:id')
  @HttpCode(204)
  saveWorkout(
    @CurrentUser() user: AuthUser,
    @IdParams() { id }: { id: string },
    @Body(new ZodPipe(workoutInputSchema)) body: WorkoutInput,
  ): Promise<void> {
    return this.health.saveWorkout(user.id, id, body);
  }

  @Delete('workouts/:id')
  @HttpCode(204)
  removeWorkout(@CurrentUser() user: AuthUser, @IdParams() { id }: { id: string }): Promise<void> {
    return this.health.removeWorkout(user.id, id);
  }

  @Put('weigh-ins/:date')
  @HttpCode(204)
  saveWeighIn(
    @CurrentUser() user: AuthUser,
    @DateParams() { date }: { date: string },
    @Body(new ZodPipe(weighInInputSchema)) { kg }: WeighInInput,
  ): Promise<void> {
    return this.health.saveWeighIn(user.id, date, kg);
  }

  @Delete('weigh-ins/:date')
  @HttpCode(204)
  removeWeighIn(
    @CurrentUser() user: AuthUser,
    @DateParams() { date }: { date: string },
  ): Promise<void> {
    return this.health.removeWeighIn(user.id, date);
  }

  @Put('foods/:id')
  @HttpCode(204)
  saveFood(
    @CurrentUser() user: AuthUser,
    @IdParams() { id }: { id: string },
    @Body(new ZodPipe(foodInputSchema)) body: FoodInput,
  ): Promise<void> {
    return this.health.saveFood(user.id, id, body);
  }

  @Put('food-entries/:id')
  @HttpCode(204)
  saveFoodEntry(
    @CurrentUser() user: AuthUser,
    @IdParams() { id }: { id: string },
    @Body(new ZodPipe(foodEntryInputSchema)) body: FoodEntryInput,
  ): Promise<void> {
    return this.health.saveFoodEntry(user.id, id, body);
  }

  @Delete('food-entries/:id')
  @HttpCode(204)
  removeFoodEntry(
    @CurrentUser() user: AuthUser,
    @IdParams() { id }: { id: string },
  ): Promise<void> {
    return this.health.removeFoodEntry(user.id, id);
  }

  @Put('days/:date')
  @HttpCode(204)
  saveDay(
    @CurrentUser() user: AuthUser,
    @DateParams() { date }: { date: string },
    @Body(new ZodPipe(dayInputSchema)) body: DayInput,
  ): Promise<void> {
    return this.health.saveDay(user.id, date, body);
  }

  @Put('phases/:id')
  @HttpCode(204)
  savePhase(
    @CurrentUser() user: AuthUser,
    @IdParams() { id }: { id: string },
    @Body(new ZodPipe(phaseInputSchema)) body: PhaseInput,
  ): Promise<void> {
    return this.health.savePhase(user.id, id, body);
  }

  @Delete('phases/:id')
  @HttpCode(204)
  removePhase(@CurrentUser() user: AuthUser, @IdParams() { id }: { id: string }): Promise<void> {
    return this.health.removePhase(user.id, id);
  }

  @Put('settings')
  @HttpCode(204)
  saveSettings(
    @CurrentUser() user: AuthUser,
    @Body(new ZodPipe(healthSettingsSchema)) body: HealthSettings,
  ): Promise<void> {
    return this.health.saveSettings(user.id, body);
  }

  @Put('check-ins/:date')
  @HttpCode(204)
  saveCheckIn(
    @CurrentUser() user: AuthUser,
    @DateParams() { date }: { date: string },
    @Body(new ZodPipe(checkInInputSchema)) body: CheckInInput,
  ): Promise<void> {
    return this.health.saveCheckIn(user.id, date, body);
  }

  @Delete('check-ins/:date')
  @HttpCode(204)
  removeCheckIn(
    @CurrentUser() user: AuthUser,
    @DateParams() { date }: { date: string },
  ): Promise<void> {
    return this.health.removeCheckIn(user.id, date);
  }

  @Put('runs/:id')
  @HttpCode(204)
  saveRun(
    @CurrentUser() user: AuthUser,
    @IdParams() { id }: { id: string },
    @Body(new ZodPipe(healthRunInputSchema)) body: HealthRunInput,
  ): Promise<void> {
    return this.health.saveRun(user.id, id, body);
  }

  @Delete('runs/:id')
  @HttpCode(204)
  removeRun(@CurrentUser() user: AuthUser, @IdParams() { id }: { id: string }): Promise<void> {
    return this.health.removeRun(user.id, id);
  }

  @Put('waists/:date')
  @HttpCode(204)
  saveWaist(
    @CurrentUser() user: AuthUser,
    @DateParams() { date }: { date: string },
    @Body(new ZodPipe(waistInputSchema)) { cm }: WaistInput,
  ): Promise<void> {
    return this.health.saveWaist(user.id, date, cm);
  }

  @Delete('waists/:date')
  @HttpCode(204)
  removeWaist(
    @CurrentUser() user: AuthUser,
    @DateParams() { date }: { date: string },
  ): Promise<void> {
    return this.health.removeWaist(user.id, date);
  }
}
