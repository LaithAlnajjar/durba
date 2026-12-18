import type { FoodEntry, Meal, MealSize, Nutrients } from '@lt/shared';

/** Fewer past meals than this, and the fixed numbers below are used. */
const ENOUGH = 5;
/** Only the latest meals of a kind count, so the sizes follow how you eat now. */
const LATEST = 60;

/** Small, normal and big in kcal, for when there aren't enough meals of your own yet. */
const DEFAULT_KCAL: Record<Meal, [number, number, number]> = {
  breakfast: [300, 500, 750],
  lunch: [450, 700, 1000],
  dinner: [450, 700, 1000],
  snacks: [150, 250, 450],
  suhoor: [350, 550, 800],
  iftar: [600, 900, 1300],
  evening: [250, 450, 700],
};
/** A plain split of the calories when there is nothing of your own: 15% protein, 50% carbs, 35% fat. */
const DEFAULT_SPLIT = { protein: 0.15 / 4, carbs: 0.5 / 4, fat: 0.35 / 9 };

export interface Sizes {
  /** How many of your own meals they come from, or 0 for the fixed numbers. */
  from: number;
  sizes: Record<MealSize, Nutrients>;
}

/**
 * What a small, normal and big meal of this kind is for you (F7): the lower quartile, the median and
 * the upper quartile of your past meals of that kind, each meal being everything logged under it on
 * one day. Meals that were themselves saved by size are left out, so guesses don't feed guesses.
 */
export function sizesOf(entries: FoodEntry[], meal: Meal): Sizes {
  const totals = new Map<string, { kcal: number; protein: number; carbs: number; fat: number }>();
  const guessed = new Set<string>();
  for (const e of entries) {
    if (e.meal !== meal) continue;
    if (e.size !== null) guessed.add(e.date);
    const total = totals.get(e.date) ?? { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    total.kcal += e.nutrients.kcal;
    total.protein += e.nutrients.protein;
    total.carbs += e.nutrients.carbs;
    total.fat += e.nutrients.fat;
    totals.set(e.date, total);
  }
  const meals = [...totals]
    .filter(([date, t]) => !guessed.has(date) && t.kcal > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-LATEST)
    .map(([, t]) => t);

  if (meals.length < ENOUGH) {
    const [small, normal, big] = DEFAULT_KCAL[meal];
    return { from: 0, sizes: sized([small, normal, big], DEFAULT_SPLIT) };
  }
  const kcal = meals.map((m) => m.kcal).sort((a, b) => a - b);
  const all = meals.reduce((sum, m) => sum + m.kcal, 0);
  const per = (key: 'protein' | 'carbs' | 'fat') => meals.reduce((s, m) => s + m[key], 0) / all;
  return {
    from: meals.length,
    sizes: sized([quantile(kcal, 0.25), quantile(kcal, 0.5), quantile(kcal, 0.75)], {
      protein: per('protein'),
      carbs: per('carbs'),
      fat: per('fat'),
    }),
  };
}

function sized(
  [small, normal, big]: number[],
  perKcal: { protein: number; carbs: number; fat: number },
): Record<MealSize, Nutrients> {
  const of = (kcal = 0): Nutrients => {
    const rounded = Math.round(kcal / 10) * 10;
    return {
      kcal: rounded,
      protein: Math.round(rounded * perKcal.protein),
      carbs: Math.round(rounded * perKcal.carbs),
      fat: Math.round(rounded * perKcal.fat),
      fibre: null,
    };
  };
  return { small: of(small), normal: of(normal), big: of(big) };
}

/** The value a fraction of the way through sorted numbers, between the two nearest. */
function quantile(sorted: number[], at: number): number {
  const place = (sorted.length - 1) * at;
  const below = sorted[Math.floor(place)] ?? 0;
  const above = sorted[Math.ceil(place)] ?? below;
  return below + (above - below) * (place - Math.floor(place));
}

/** The meal you are most likely logging at this hour, out of the meals of the day. */
export function mealAt(meals: Meal[], hour: number): Meal {
  const fasting = meals.includes('iftar');
  const guess: Meal = fasting
    ? hour < 6
      ? 'suhoor'
      : hour < 21
        ? 'iftar'
        : 'evening'
    : hour < 11
      ? 'breakfast'
      : hour < 16
        ? 'lunch'
        : hour < 22
          ? 'dinner'
          : 'snacks';
  return meals.includes(guess) ? guess : (meals[0] ?? guess);
}
