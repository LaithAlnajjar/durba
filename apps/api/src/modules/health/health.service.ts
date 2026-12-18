import {
  type CheckInInput,
  type DayInput,
  DEFAULT_SETTINGS,
  type ExerciseInput,
  type FoodEntry,
  type FoodEntryInput,
  type FoodInput,
  type HealthLog,
  type HealthRun,
  type HealthRunInput,
  type HealthSettings,
  type PhaseInput,
  type Plan,
  type Workout,
  type WorkoutInput,
} from '@lt/shared';
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';
import type { Database } from '../../platform/db/client';
import { DB } from '../../platform/db/db.module';
import {
  checkIns,
  days,
  exercises,
  foodEntries,
  foods,
  phases,
  plans,
  runs,
  settings,
  waists,
  weighIns,
  workouts,
} from './health.schema';

@Injectable()
export class HealthService {
  constructor(@Inject(DB) private readonly db: Database) {}

  async log(userId: string): Promise<HealthLog> {
    const mine = (table: { userId: AnyPgColumn }) => eq(table.userId, userId);
    const [known, [plan], done, weights, food, eaten, closed, goals, [set], checked, ran, waist] =
      await Promise.all([
        this.db.select().from(exercises).where(mine(exercises)).orderBy(asc(exercises.name)),
        this.db.select().from(plans).where(mine(plans)),
        this.db.select().from(workouts).where(mine(workouts)).orderBy(desc(workouts.startedAt)),
        this.db
          .select({ date: weighIns.date, kg: weighIns.kg })
          .from(weighIns)
          .where(mine(weighIns))
          .orderBy(asc(weighIns.date)),
        this.db.select().from(foods).where(mine(foods)).orderBy(asc(foods.name)),
        this.db
          .select()
          .from(foodEntries)
          .where(mine(foodEntries))
          .orderBy(asc(foodEntries.date), asc(foodEntries.loggedAt)),
        this.db.select().from(days).where(mine(days)).orderBy(asc(days.date)),
        this.db.select().from(phases).where(mine(phases)).orderBy(asc(phases.start)),
        this.db.select().from(settings).where(mine(settings)),
        this.db.select().from(checkIns).where(mine(checkIns)).orderBy(asc(checkIns.date)),
        this.db.select().from(runs).where(mine(runs)).orderBy(desc(runs.startedAt)),
        this.db
          .select({ date: waists.date, cm: waists.cm })
          .from(waists)
          .where(mine(waists))
          .orderBy(asc(waists.date)),
      ]);
    return {
      exercises: known.map(withoutUser),
      plan: { perWeek: plan?.perWeek ?? null, workouts: plan?.workouts ?? [] },
      workouts: done.map(toWorkout),
      weighIns: weights,
      foods: food.map(withoutUser),
      foodEntries: eaten.map(toFoodEntry),
      days: closed.map(withoutUser),
      phases: goals.map(withoutUser),
      settings: set?.value ?? DEFAULT_SETTINGS,
      checkIns: checked.map(withoutUser),
      runs: ran.map(toRun),
      waists: waist,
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

  async saveFood(userId: string, id: string, food: FoodInput): Promise<void> {
    await this.db
      .insert(foods)
      .values({ userId, id, ...food })
      .onConflictDoUpdate({ target: [foods.userId, foods.id], set: food });
  }

  async saveFoodEntry(userId: string, id: string, entry: FoodEntryInput): Promise<void> {
    const row = { ...entry, loggedAt: new Date(entry.loggedAt) };
    await this.db
      .insert(foodEntries)
      .values({ userId, id, ...row })
      .onConflictDoUpdate({ target: [foodEntries.userId, foodEntries.id], set: row });
  }

  async removeFoodEntry(userId: string, id: string): Promise<void> {
    await this.db
      .delete(foodEntries)
      .where(and(eq(foodEntries.userId, userId), eq(foodEntries.id, id)));
  }

  async saveDay(userId: string, date: string, day: DayInput): Promise<void> {
    await this.db
      .insert(days)
      .values({ userId, date, ...day })
      .onConflictDoUpdate({ target: [days.userId, days.date], set: day });
  }

  async savePhase(userId: string, id: string, phase: PhaseInput): Promise<void> {
    await this.db
      .insert(phases)
      .values({ userId, id, ...phase })
      .onConflictDoUpdate({ target: [phases.userId, phases.id], set: phase });
  }

  async removePhase(userId: string, id: string): Promise<void> {
    await this.db.delete(phases).where(and(eq(phases.userId, userId), eq(phases.id, id)));
  }

  async saveSettings(userId: string, value: HealthSettings): Promise<void> {
    await this.db
      .insert(settings)
      .values({ userId, value })
      .onConflictDoUpdate({ target: settings.userId, set: { value } });
  }

  async saveCheckIn(userId: string, date: string, checkIn: CheckInInput): Promise<void> {
    await this.db
      .insert(checkIns)
      .values({ userId, date, ...checkIn })
      .onConflictDoUpdate({ target: [checkIns.userId, checkIns.date], set: checkIn });
  }

  async removeCheckIn(userId: string, date: string): Promise<void> {
    await this.db.delete(checkIns).where(and(eq(checkIns.userId, userId), eq(checkIns.date, date)));
  }

  async saveRun(userId: string, id: string, run: HealthRunInput): Promise<void> {
    const row = { ...run, startedAt: new Date(run.startedAt) };
    await this.db
      .insert(runs)
      .values({ userId, id, ...row })
      .onConflictDoUpdate({ target: [runs.userId, runs.id], set: row });
  }

  async removeRun(userId: string, id: string): Promise<void> {
    await this.db.delete(runs).where(and(eq(runs.userId, userId), eq(runs.id, id)));
  }

  async saveWaist(userId: string, date: string, cm: number): Promise<void> {
    await this.db
      .insert(waists)
      .values({ userId, date, cm })
      .onConflictDoUpdate({ target: [waists.userId, waists.date], set: { cm } });
  }

  async removeWaist(userId: string, date: string): Promise<void> {
    await this.db.delete(waists).where(and(eq(waists.userId, userId), eq(waists.date, date)));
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

function withoutUser<T extends { userId: string }>({ userId: _, ...row }: T): Omit<T, 'userId'> {
  return row;
}

function toWorkout({ userId: _, ...row }: typeof workouts.$inferSelect): Workout {
  return {
    ...row,
    startedAt: row.startedAt.toISOString(),
    finishedAt: row.finishedAt.toISOString(),
  };
}

function toFoodEntry({ userId: _, ...row }: typeof foodEntries.$inferSelect): FoodEntry {
  return { ...row, loggedAt: row.loggedAt.toISOString() };
}

function toRun({ userId: _, ...row }: typeof runs.$inferSelect): HealthRun {
  return { ...row, startedAt: row.startedAt.toISOString() };
}
