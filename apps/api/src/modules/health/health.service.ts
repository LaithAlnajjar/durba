import type { Exercise, ExerciseInput, HealthLog, Plan, Workout, WorkoutInput } from '@lt/shared';
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import type { Database } from '../../platform/db/client';
import { DB } from '../../platform/db/db.module';
import { exercises, plans, weighIns, workouts } from './health.schema';

@Injectable()
export class HealthService {
  constructor(@Inject(DB) private readonly db: Database) {}

  async log(userId: string): Promise<HealthLog> {
    const [known, [plan], done, weights] = await Promise.all([
      this.db
        .select()
        .from(exercises)
        .where(eq(exercises.userId, userId))
        .orderBy(asc(exercises.name)),
      this.db.select().from(plans).where(eq(plans.userId, userId)),
      this.db
        .select()
        .from(workouts)
        .where(eq(workouts.userId, userId))
        .orderBy(desc(workouts.startedAt)),
      this.db
        .select({ date: weighIns.date, kg: weighIns.kg })
        .from(weighIns)
        .where(eq(weighIns.userId, userId))
        .orderBy(asc(weighIns.date)),
    ]);
    return {
      exercises: known.map(toExercise),
      plan: { perWeek: plan?.perWeek ?? null, workouts: plan?.workouts ?? [] },
      workouts: done.map(toWorkout),
      weighIns: weights,
    };
  }

  async saveExercise(userId: string, id: string, exercise: ExerciseInput): Promise<void> {
    await this.db
      .insert(exercises)
      .values({ userId, id, ...exercise })
      .onConflictDoUpdate({ target: [exercises.userId, exercises.id], set: exercise });
  }

  async savePlan(userId: string, plan: Plan): Promise<void> {
    await this.checkExercises(
      userId,
      plan.workouts.flatMap((w) => w.exercises.map((e) => e.exerciseId)),
    );
    await this.db
      .insert(plans)
      .values({ userId, ...plan })
      .onConflictDoUpdate({ target: plans.userId, set: plan });
  }

  async saveWorkout(userId: string, id: string, workout: WorkoutInput): Promise<void> {
    await this.checkExercises(
      userId,
      workout.exercises.map((e) => e.exerciseId),
    );
    const row = {
      ...workout,
      startedAt: new Date(workout.startedAt),
      finishedAt: new Date(workout.finishedAt),
    };
    await this.db
      .insert(workouts)
      .values({ userId, id, ...row })
      .onConflictDoUpdate({ target: [workouts.userId, workouts.id], set: row });
  }

  async removeWorkout(userId: string, id: string): Promise<void> {
    await this.db.delete(workouts).where(and(eq(workouts.userId, userId), eq(workouts.id, id)));
  }

  async saveWeighIn(userId: string, date: string, kg: number): Promise<void> {
    await this.db
      .insert(weighIns)
      .values({ userId, date, kg })
      .onConflictDoUpdate({ target: [weighIns.userId, weighIns.date], set: { kg } });
  }

  async removeWeighIn(userId: string, date: string): Promise<void> {
    await this.db.delete(weighIns).where(and(eq(weighIns.userId, userId), eq(weighIns.date, date)));
  }

  /** Refuses an exercise that was never saved, which would leave sets without a name. */
  private async checkExercises(userId: string, ids: string[]): Promise<void> {
    const used = [...new Set(ids)];
    const found = await this.db.$count(
      exercises,
      and(eq(exercises.userId, userId), inArray(exercises.id, used)),
    );
    if (found < used.length) throw new BadRequestException('Unknown exercise');
  }
}

function toExercise({ userId: _, ...row }: typeof exercises.$inferSelect): Exercise {
  return row;
}

function toWorkout({ userId: _, ...row }: typeof workouts.$inferSelect): Workout {
  return {
    ...row,
    startedAt: row.startedAt.toISOString(),
    finishedAt: row.finishedAt.toISOString(),
  };
}
