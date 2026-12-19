import type {
  CheckIn,
  Exercise,
  Food,
  FoodDay,
  FoodEntry,
  HealthLog,
  Meal,
  Nutrients,
  Plan,
  WeighIn,
  Workout,
} from '@lt/shared';
import { checkInDate } from './check-in-rules';
import { dateOfDay, dayOfDate } from './days';
import { localDate } from './fasting-rules';
import { nutrientsOf } from './food-rules';

/*
 * What a visitor sees in Health: four weeks of someone training upper/lower four times a week, eating
 * at home and at family, and losing about a third of a kilo a week. It is dated from today, so it
 * always looks current. Nothing in it is saved anywhere.
 */

/** Ids look like the phone's own, so nothing downstream treats the sample differently. */
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const WEEKS = 4;

// Training ------------------------------------------------------------------------------------------

interface Lift {
  exercise: Omit<Exercise, 'id' | 'otherNames' | 'hidden' | 'unit'>;
  /** What was lifted the first time in the sample, and how much more every second time. */
  from: number | null;
  by: number;
}

const lift = (
  name: string,
  muscles: Exercise['muscles'],
  equipment: Exercise['equipment'],
  [repMin, repMax]: [number, number],
  from: number | null,
  by: number,
): Lift => ({
  exercise: { name, muscles, equipment, step: by || 2.5, repMin, repMax },
  from,
  by,
});

// Dumbbells are both hands together, as the log keeps them.
const DAYS: { name: string; lifts: Lift[] }[] = [
  {
    name: 'Upper A',
    lifts: [
      lift('Bench press', ['chest', 'triceps'], 'barbell', [6, 8], 72.5, 2.5),
      lift('Barbell row', ['back', 'biceps'], 'barbell', [8, 10], 62.5, 2.5),
      lift('Overhead press', ['shoulders', 'triceps'], 'barbell', [6, 8], 42.5, 2.5),
      lift('Lat pulldown', ['back', 'biceps'], 'cable', [10, 12], 55, 5),
      lift('Bicep curl', ['biceps'], 'dumbbell', [10, 12], 24, 0),
    ],
  },
  {
    name: 'Lower A',
    lifts: [
      lift('Squat', ['quads', 'glutes'], 'barbell', [5, 8], 95, 2.5),
      lift('Romanian deadlift', ['hamstrings', 'glutes'], 'barbell', [8, 10], 85, 5),
      lift('Leg press', ['quads', 'glutes'], 'machine', [10, 12], 160, 10),
      lift('Leg curl', ['hamstrings'], 'machine', [10, 12], 45, 5),
      lift('Calf raise', ['calves'], 'machine', [12, 15], 70, 5),
    ],
  },
  {
    name: 'Upper B',
    lifts: [
      lift('Incline dumbbell press', ['chest', 'shoulders'], 'dumbbell', [8, 10], 56, 4),
      lift('Pull-up', ['back', 'biceps'], 'bodyweight', [6, 10], null, 0),
      lift('Seated row', ['back', 'biceps'], 'cable', [10, 12], 60, 5),
      lift('Lateral raise', ['shoulders'], 'dumbbell', [12, 15], 20, 0),
      lift('Triceps pressdown', ['triceps'], 'cable', [10, 12], 30, 2.5),
    ],
  },
  {
    name: 'Lower B',
    lifts: [
      lift('Deadlift', ['back', 'hamstrings', 'glutes', 'lower-back'], 'barbell', [4, 6], 125, 5),
      lift('Bulgarian split squat', ['quads', 'glutes'], 'dumbbell', [8, 10], 32, 4),
      lift('Leg extension', ['quads'], 'machine', [10, 12], 55, 5),
      lift('Hip thrust', ['glutes'], 'barbell', [8, 10], 100, 10),
      lift('Hanging leg raise', ['abs'], 'bodyweight', [10, 15], null, 0),
    ],
  },
];

const LIFTS = DAYS.flatMap((d) => d.lifts);
const EXERCISES: Exercise[] = LIFTS.map((l, i) => ({
  ...l.exercise,
  id: id(100 + i),
  otherNames: [],
  unit: 'kg' as const,
  hidden: false,
})).toSorted((a, b) => a.name.localeCompare(b.name));
const exerciseId = (name: string) => EXERCISES.find((e) => e.name === name)?.id ?? id(0);

const PLAN: Plan = {
  perWeek: 4,
  workouts: DAYS.map((d, i) => ({
    id: id(10 + i),
    name: d.name,
    exercises: d.lifts.map((l) => ({ exerciseId: exerciseId(l.exercise.name), sets: 3 })),
  })),
};

/** Sunday, Monday, Wednesday and Thursday: weeks start on Sunday here, as in Jordan. */
const TRAINING_WEEKDAYS = [0, 1, 3, 4];

/** Sets for the `time`th time an exercise was done: more reps each time, then more weight. */
function setsOf({ exercise, from, by }: Lift, time: number) {
  const { repMin, repMax } = exercise;
  const heavier = Math.floor(time / 2);
  const weight = from === null ? null : from + by * heavier;
  // Just after going up, the top of the range is out of reach; the time after, it's nearly there.
  const top = time % 2 === 0 ? repMin + 1 : repMax;
  const reps = [top, top - (by === 0 ? 0 : 1), Math.max(repMin, top - 2)];
  if (from === null) reps.splice(0, 3, top + heavier, top + heavier - 1, top + heavier - 2);
  return reps.map((r) => ({ weight, reps: Math.min(r, repMax + 2) }));
}

function workouts(today: Date): Workout[] {
  const done: Workout[] = [];
  const times = new Map<Lift, number>();
  let turn = 0;
  for (let back = WEEKS * 7 - 1; back >= 1; back -= 1) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back, 18, 20);
    if (!TRAINING_WEEKDAYS.includes(day.getDay())) continue;
    const plan = DAYS[turn % DAYS.length];
    const planWorkout = PLAN.workouts[turn % DAYS.length];
    turn += 1;
    if (!plan || !planWorkout) continue;
    const minutes = 62 + ((turn * 7) % 15);
    done.push({
      id: id(1000 + turn),
      planWorkoutId: planWorkout.id,
      name: plan.name,
      startedAt: day.toISOString(),
      finishedAt: new Date(day.getTime() + minutes * 60_000).toISOString(),
      exercises: plan.lifts.map((l) => {
        const time = times.get(l) ?? 0;
        times.set(l, time + 1);
        return {
          exerciseId: exerciseId(l.exercise.name),
          unit: 'kg' as const,
          sets: setsOf(l, time),
          note: '',
        };
      }),
    });
  }
  return done.toReversed();
}

// Weight --------------------------------------------------------------------------------------------

/** The day-to-day ups and downs, mostly water and salt, in kg. Fixed, so the sample never jumps. */
const NOISE = [
  0.3, -0.2, 0.5, 0.1, -0.4, 0.2, 0.6, -0.1, -0.3, 0.4, 0, -0.5, 0.3, 0.2, -0.2, 0.7, 0.1, -0.4,
  -0.1, 0.3, 0.5, -0.3, 0, 0.2, -0.2, 0.4, -0.1, 0.1,
];
/** Days without a weigh-in, counted back from today: about five a week, as the goal asks. */
const SKIPPED = new Set([2, 6, 9, 13, 17, 20, 24, 26]);

function weighIns(today: string): WeighIn[] {
  const end = dayOfDate(today);
  const all: WeighIn[] = [];
  for (let back = WEEKS * 7 - 1; back >= 0; back -= 1) {
    if (SKIPPED.has(back)) continue;
    const kg = 83.4 + back * 0.05 + (NOISE[back] ?? 0);
    all.push({ date: dateOfDay(end - back), kg: Math.round(kg * 10) / 10 });
  }
  return all;
}

// Food ----------------------------------------------------------------------------------------------

const per100 = (kcal: number, protein: number, carbs: number, fat: number, fibre: number | null) =>
  ({ kcal, protein, carbs, fat, fibre }) satisfies Nutrients;

/** Foods weighed on the kitchen scale, per 100 g. */
const FOODS: (Omit<Food, 'id' | 'brand' | 'barcode' | 'sourceId' | 'recipe' | 'hidden'> & {
  key: string;
})[] = [
  {
    key: 'oats',
    name: 'Rolled oats',
    source: 'usda',
    per100g: per100(379, 13.2, 67.7, 6.5, 10.1),
    servings: [],
  },
  {
    key: 'yoghurt',
    name: 'Greek yoghurt, 0% fat',
    source: 'own',
    per100g: per100(59, 10.3, 3.6, 0.4, 0),
    servings: [{ name: '1 pot', grams: 170 }],
  },
  {
    key: 'banana',
    name: 'Banana',
    source: 'usda',
    per100g: per100(89, 1.1, 22.8, 0.3, 2.6),
    servings: [{ name: '1 medium', grams: 118 }],
  },
  {
    key: 'eggs',
    name: 'Eggs, boiled',
    source: 'usda',
    per100g: per100(155, 12.6, 1.1, 10.6, 0),
    servings: [{ name: '1 egg', grams: 50 }],
  },
  {
    key: 'labneh',
    name: 'Labneh',
    source: 'label',
    per100g: per100(158, 7.5, 4.8, 12, 0),
    servings: [],
  },
  {
    key: 'khubz',
    name: 'Arabic bread (khubz)',
    source: 'label',
    per100g: per100(275, 9.1, 55.7, 1.2, 2.2),
    servings: [{ name: '1 loaf', grams: 90 }],
  },
  {
    key: 'ful',
    name: 'Ful medames with olive oil',
    source: 'own',
    per100g: per100(118, 6.2, 13.6, 4.3, 4.8),
    servings: [],
  },
  {
    key: 'hummus',
    name: 'Hummus',
    source: 'off',
    per100g: per100(177, 7.9, 14.3, 9.6, 6),
    servings: [],
  },
  {
    key: 'chicken',
    name: 'Chicken breast, grilled',
    source: 'usda',
    per100g: per100(165, 31, 0, 3.6, 0),
    servings: [],
  },
  {
    key: 'rice',
    name: 'White rice, cooked',
    source: 'usda',
    per100g: per100(130, 2.7, 28.2, 0.3, 0.4),
    servings: [],
  },
  {
    key: 'fattoush',
    name: 'Fattoush',
    source: 'own',
    per100g: per100(92, 1.8, 9.5, 5.4, 2.1),
    servings: [],
  },
  {
    key: 'whey',
    name: 'Whey protein',
    source: 'label',
    per100g: per100(380, 78, 7.5, 5.2, 0),
    servings: [{ name: '1 scoop', grams: 30 }],
  },
  {
    key: 'apple',
    name: 'Apple',
    source: 'usda',
    per100g: per100(52, 0.3, 13.8, 0.2, 2.4),
    servings: [],
  },
  {
    key: 'lentil',
    name: 'Lentil soup (shorbat adas)',
    source: 'own',
    per100g: per100(76, 4.4, 11.6, 1.5, 3),
    servings: [],
  },
  {
    key: 'kofta',
    name: 'Kofta with tahini, baked',
    source: 'own',
    per100g: per100(205, 15.2, 4.5, 14.1, 0.8),
    servings: [],
  },
  {
    key: 'dates',
    name: 'Medjool dates',
    source: 'usda',
    per100g: per100(277, 1.8, 75, 0.2, 6.7),
    servings: [{ name: '1 date', grams: 24 }],
  },
  {
    key: 'salmon',
    name: 'Salmon, baked',
    source: 'usda',
    per100g: per100(206, 22.1, 0, 12.4, 0),
    servings: [],
  },
  {
    key: 'potato',
    name: 'Potatoes, roasted',
    source: 'usda',
    per100g: per100(149, 2.5, 22, 5.6, 2.3),
    servings: [],
  },
];
const FOOD_LIST: Food[] = FOODS.map(({ key: _, ...f }, i) => ({
  ...f,
  id: id(200 + i),
  brand: '',
  barcode: null,
  sourceId: null,
  recipe: null,
  hidden: false,
}));

type Eaten =
  | [key: string, grams: number]
  | {
      name: string;
      likely: Nutrients;
      low: number;
      high: number;
      parts: [string, number][];
      said: string;
    };

/** Meals guessed from a description, because rough beats nothing. */
const MANSAF: Eaten = {
  name: 'Mansaf',
  likely: { kcal: 980, protein: 58, carbs: 88, fat: 43, fibre: 2 },
  low: 820,
  high: 1180,
  parts: [
    ['Lamb on the bone', 200],
    ['Rice', 250],
    ['Jameed sauce', 150],
    ['Shrak bread', 30],
    ['Toasted almonds and pine nuts', 10],
  ],
  said: 'Mansaf at my family’s, one full plate with the jameed poured over',
};
const FALAFEL: Eaten = {
  name: 'Falafel sandwich',
  likely: { kcal: 540, protein: 17, carbs: 66, fat: 23, fibre: 9 },
  low: 440,
  high: 660,
  parts: [
    ['Khubz', 80],
    ['Falafel, 4 pieces', 100],
    ['Tahini sauce', 30],
    ['Tomato, pickles and parsley', 60],
  ],
  said: 'Falafel sandwich from the place near work, tahini and pickles',
};

/** A week of days, Sunday first. Friday is lunch at the family's. */
const WEEK: Partial<Record<Meal, Eaten[]>>[] = [
  {
    breakfast: [
      ['oats', 60],
      ['yoghurt', 200],
      ['banana', 120],
    ],
    lunch: [
      ['chicken', 200],
      ['rice', 220],
      ['fattoush', 200],
    ],
    snacks: [
      ['whey', 35],
      ['apple', 180],
    ],
    dinner: [
      ['ful', 250],
      ['khubz', 90],
    ],
  },
  {
    breakfast: [
      ['eggs', 150],
      ['labneh', 50],
      ['khubz', 90],
    ],
    lunch: [FALAFEL],
    snacks: [
      ['whey', 35],
      ['dates', 48],
    ],
    dinner: [
      ['salmon', 180],
      ['potato', 250],
      ['fattoush', 150],
    ],
  },
  {
    breakfast: [
      ['oats', 60],
      ['yoghurt', 200],
      ['banana', 120],
    ],
    lunch: [
      ['kofta', 250],
      ['rice', 180],
    ],
    snacks: [
      ['whey', 35],
      ['apple', 180],
    ],
    dinner: [
      ['lentil', 400],
      ['khubz', 60],
    ],
  },
  {
    breakfast: [
      ['ful', 250],
      ['khubz', 90],
      ['eggs', 100],
    ],
    lunch: [
      ['chicken', 220],
      ['rice', 220],
      ['hummus', 80],
    ],
    snacks: [
      ['yoghurt', 170],
      ['dates', 48],
    ],
    dinner: [
      ['eggs', 100],
      ['labneh', 60],
      ['khubz', 60],
    ],
  },
  {
    breakfast: [
      ['oats', 60],
      ['yoghurt', 200],
      ['banana', 120],
    ],
    lunch: [FALAFEL],
    snacks: [['whey', 35]],
    dinner: [
      ['chicken', 200],
      ['potato', 250],
      ['fattoush', 150],
    ],
  },
  {
    breakfast: [
      ['eggs', 150],
      ['labneh', 50],
      ['khubz', 90],
    ],
    lunch: [MANSAF],
    dinner: [
      ['yoghurt', 200],
      ['apple', 180],
    ],
  },
  {
    breakfast: [
      ['oats', 60],
      ['yoghurt', 200],
      ['banana', 120],
    ],
    lunch: [
      ['kofta', 250],
      ['rice', 180],
      ['fattoush', 150],
    ],
    snacks: [['whey', 35]],
    dinner: [
      ['lentil', 400],
      ['khubz', 60],
    ],
  },
];
const MEAL_HOURS: Partial<Record<Meal, number>> = {
  breakfast: 8,
  lunch: 14,
  snacks: 17,
  dinner: 20,
};

function food(today: Date): { entries: FoodEntry[]; days: FoodDay[] } {
  const entries: FoodEntry[] = [];
  const days: FoodDay[] = [];
  for (let back = 13; back >= 0; back -= 1) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back);
    const date = localDate(day);
    const plan = WEEK[day.getDay()] ?? {};
    // Today, breakfast and lunch are in; the rest of the day is still to come.
    const shown = (Object.keys(plan) as Meal[]).filter(
      (meal) => back > 0 || meal === 'breakfast' || meal === 'lunch',
    );
    for (const meal of shown) {
      for (const eaten of plan[meal] ?? []) {
        const loggedAt = new Date(day);
        loggedAt.setHours(MEAL_HOURS[meal] ?? 12, 10);
        entries.push({
          id: id(10_000 + entries.length),
          date,
          meal,
          loggedAt: loggedAt.toISOString(),
          size: null,
          ...entryOf(eaten),
        });
      }
    }
    if (back > 0)
      days.push({ date, closed: back === 4 ? 'partial' : 'complete', notFasting: false });
  }
  return { entries, days };
}

function entryOf(
  eaten: Eaten,
): Pick<FoodEntry, 'name' | 'foodId' | 'grams' | 'nutrients' | 'estimate'> {
  if (Array.isArray(eaten)) {
    const [key, grams] = eaten;
    const at = FOODS.findIndex((f) => f.key === key);
    const found = FOOD_LIST[at];
    if (!found) throw new Error(`No sample food ${key}`);
    const nutrients = nutrientsOf(found.per100g, grams);
    return { name: found.name, foodId: found.id, grams, nutrients, estimate: null };
  }
  return {
    name: eaten.name,
    foodId: null,
    grams: null,
    nutrients: eaten.likely,
    estimate: {
      low: eaten.low,
      high: eaten.high,
      parts: eaten.parts.map(([name, grams]) => ({ name, grams })),
      description: eaten.said,
    },
  };
}

// Goal and check-ins --------------------------------------------------------------------------------

function checkIns(log: HealthLog, today: string): CheckIn[] {
  const last = dayOfDate(checkInDate(log, today));
  const start = dayOfDate(log.phases[0]?.start ?? today);
  const all: CheckIn[] = [];
  const steps: Omit<CheckIn, 'date'>[] = [
    {
      suggested: 2450,
      reason: 'Your weight went down 0.2 kg on 2,600 kcal a day, slower than your goal.',
      maintenance: 2620,
      decision: 'accepted',
      kcal: 2450,
      unusual: false,
      note: '',
    },
    {
      suggested: 2350,
      reason: 'Your weight went down 0.3 kg on 2,450 kcal a day, still a little slow.',
      maintenance: 2580,
      decision: 'changed',
      kcal: 2300,
      unusual: false,
      note: 'Rounding down, Friday lunches run big.',
    },
    {
      suggested: null,
      reason: 'You’re losing 0.4 kg a week, right on your goal, so the target stays.',
      maintenance: 2590,
      decision: 'accepted',
      kcal: 2300,
      unusual: false,
      note: '',
    },
  ];
  for (let day = last, i = steps.length - 1; day > start && i >= 0; day -= 7, i -= 1) {
    const step = steps[i];
    if (step) all.unshift({ ...step, date: dateOfDay(day) });
  }
  return all;
}

/** Four weeks of Health, ending today. */
export function sampleLog(now: Date): HealthLog {
  const today = localDate(now);
  const start = dateOfDay(dayOfDate(today) - WEEKS * 7 + 1);
  const { entries, days } = food(now);
  const log: HealthLog = {
    exercises: EXERCISES,
    plan: PLAN,
    workouts: workouts(now),
    weighIns: weighIns(today),
    foods: FOOD_LIST,
    foodEntries: entries,
    days,
    phases: [
      {
        id: id(1),
        goal: 'lose',
        start,
        end: null,
        targetKg: 80,
        ratePerWeek: -0.5,
        proteinPerKg: 2,
        note: 'Lean out before summer without losing strength.',
      },
    ],
    settings: {
      body: { sex: 'male', birthYear: now.getFullYear() - 29, heightCm: 178, activity: 1.55 },
      kcal: 2300,
      protein: null,
      checkInDay: 0,
      fasting: null,
      city: null,
      restSeconds: null,
    },
    checkIns: [],
    runs: [],
    waists: [
      { date: start, cm: 92.5 },
      { date: dateOfDay(dayOfDate(start) + 14), cm: 91.5 },
    ],
  };
  return { ...log, checkIns: checkIns(log, today) };
}
