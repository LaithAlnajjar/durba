import {
  type ExerciseInput,
  exerciseInputSchema,
  type HealthLog,
  healthIdSchema,
  type Plan,
  planSchema,
  type WeighInInput,
  type WorkoutInput,
  weighInInputSchema,
  weighInParamsSchema,
  workoutInputSchema,
} from '@lt/shared';
import { Body, Controller, Delete, Get, HttpCode, Param, Put } from '@nestjs/common';
import { ZodPipe } from '../../platform/http/zod.pipe';
import type { AuthUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/current-user.decorator';
import { HealthService } from './health.service';

const IdParams = () => Param(new ZodPipe(healthIdSchema));
const DateParams = () => Param(new ZodPipe(weighInParamsSchema));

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
}
