import type {
  Food,
  FoodEntry,
  FoodEntryInput,
  FoodInput,
  FoundFood,
  HealthLog,
  Meal,
  Nutrients,
} from '@lt/shared';
import { dateOfDay, dayOfDate } from '@/shared/health/days';
import { mealsOn, whenEaten } from '@/shared/health/fasting-rules';
import { nutrientsOf } from '@/shared/health/food-rules';

/** How far back "frequent" looks. */
const FREQUENT_DAYS = 60;

/**
 * Your quickest foods: the ones you have most often at this meal, then the ones you had last (F2).
 * Each food shows once, and hidden ones don't show.
 */
export function quickFoods(
  log: Pick<HealthLog, 'foods' | 'foodEntries'>,
  meal: Meal,
  today: string,
): { frequent: Food[]; recent: Food[] } {
  const shown = new Map(log.foods.filter((f) => !f.hidden).map((f) => [f.id, f]));
  const since = dateOfDay(dayOfDate(today) - FREQUENT_DAYS);
  const counts = new Map<string, number>();
  for (const e of log.foodEntries) {
    if (e.foodId && e.meal === meal && e.date > since) {
      counts.set(e.foodId, (counts.get(e.foodId) ?? 0) + 1);
    }
  }
  const frequent = [...counts]
    .filter(([id, count]) => count >= 2 && shown.has(id))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id]) => shown.get(id) as Food);

  const recent: Food[] = [];
  for (const e of newestFirst(log.foodEntries)) {
    const food = e.foodId ? shown.get(e.foodId) : undefined;
    if (food && !frequent.includes(food) && !recent.includes(food)) recent.push(food);
    if (recent.length === 8) break;
  }
  return { frequent, recent };
}

/** The grams you had last time, or the food's first serving, or 100. */
export function usualGrams(food: Food, entries: FoodEntry[]): number {
  const last = newestFirst(entries).find((e) => e.foodId === food.id && e.grams !== null);
  return last?.grams ?? food.servings[0]?.grams ?? 100;
}

const newestFirst = (entries: FoodEntry[]) =>
  entries.toSorted((a, b) => Date.parse(b.loggedAt) - Date.parse(a.loggedAt));

/** Your foods that have every word you typed in their name or brand, the ones that start with it first. */
export function searchOwn(foods: Food[], text: string): Food[] {
  const wanted = text.trim().toLowerCase();
  if (wanted === '') return [];
  const words = wanted.split(/\s+/);
  return foods
    .filter((f) => {
      const about = `${f.name} ${f.brand}`.toLowerCase();
      return !f.hidden && words.every((w) => about.includes(w));
    })
    .sort(
      (a, b) =>
        Number(b.name.toLowerCase().startsWith(wanted)) -
        Number(a.name.toLowerCase().startsWith(wanted)),
    );
}

/** The one of your foods that a found food was copied into, if you've used it before. */
export const yoursOf = (found: FoundFood, foods: Food[]): Food | undefined =>
  foods.find(
    (f) =>
      (f.source === found.source && f.sourceId === found.sourceId) ||
      (found.barcode !== null && f.barcode === found.barcode),
  );

/** What a search found that isn't among your foods already, since those show first. */
export const newFound = (found: FoundFood[], foods: Food[]): FoundFood[] =>
  found.filter((f) => !yoursOf(f, foods));

/** Your food with this barcode, so a scan works without a connection. */
export const byBarcode = (foods: Food[], barcode: string): Food | undefined =>
  foods.find((f) => f.barcode === barcode);

/** A found food, as it is copied into your own the first time you use it (F3). */
export const foodOf = (found: FoundFood): FoodInput => ({
  name: found.name,
  brand: found.brand,
  barcode: found.barcode,
  source: found.source,
  sourceId: found.sourceId,
  per100g: found.per100g,
  servings: found.servings,
  recipe: null,
  hidden: false,
});

/** What you eat of a food. It keeps its own numbers. */
export function entryOf(
  food: Food,
  to: { date: string; meal: Meal; grams: number },
  now: Date,
): FoodEntryInput {
  return {
    date: to.date,
    meal: to.meal,
    name: food.name,
    foodId: food.id,
    grams: to.grams,
    nutrients: nutrientsOf(food.per100g, to.grams),
    estimate: null,
    size: null,
    loggedAt: now.toISOString(),
  };
}

/** A food typed in by hand, with its numbers for 100 g or for one serving of `grams`. */
export function handFood(typed: {
  name: string;
  brand: string;
  barcode: string | null;
  numbers: Nutrients;
  /** Null when the numbers are for 100 g. */
  serving: { name: string; grams: number } | null;
}): FoodInput {
  const { serving, numbers } = typed;
  return {
    name: typed.name.trim(),
    brand: typed.brand.trim(),
    barcode: typed.barcode,
    source: 'own',
    sourceId: null,
    per100g: serving ? nutrientsOf(numbers, (100 * 100) / serving.grams) : numbers,
    servings: serving ? [serving] : [],
    recipe: null,
    hidden: false,
  };
}

/**
 * The day and meal Add food opens on: what the address says, else when food eaten now belongs
 * (while fasting, after midnight is the evening before), else the meal of the time of day.
 */
export function addTo(
  log: HealthLog,
  now: Date,
  asked: { date: string | null; meal: string | null },
): { date: string; meal: Meal } {
  const eaten = whenEaten(log, now);
  const date = asked.date ?? eaten.date;
  const meals = mealsOn(log, date);
  const meal = meals.find((m) => m === asked.meal) ?? eaten.meal ?? mealAt(now.getHours(), meals);
  return { date, meal: meals.includes(meal) ? meal : (meals[0] as Meal) };
}

/** The meal of the time of day. */
export function mealAt(hour: number, meals: Meal[]): Meal {
  if (meals.includes('suhoor')) return hour < 12 ? 'suhoor' : hour < 21 ? 'iftar' : 'evening';
  if (hour < 11) return 'breakfast';
  if (hour < 16) return 'lunch';
  if (hour < 21) return 'dinner';
  return 'snacks';
}
