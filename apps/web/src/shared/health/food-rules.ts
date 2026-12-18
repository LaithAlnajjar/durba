import type { FoodEntry, FoodInput, Nutrients } from '@lt/shared';

export const NO_NUTRIENTS: Nutrients = { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: null };

/** What `grams` of a food give, from its numbers per 100 g. */
export function nutrientsOf(per100g: Nutrients, grams: number): Nutrients {
  const of = (n: number) => round((n * grams) / 100);
  return {
    kcal: Math.round((per100g.kcal * grams) / 100),
    protein: of(per100g.protein),
    carbs: of(per100g.carbs),
    fat: of(per100g.fat),
    fibre: per100g.fibre === null ? null : of(per100g.fibre),
  };
}

/** Everything added up. Fibre stays unknown only when nothing said how much there was. */
export function addNutrients(all: Nutrients[]): Nutrients {
  return all.reduce(
    (total, n) => ({
      kcal: total.kcal + n.kcal,
      protein: round(total.protein + n.protein),
      carbs: round(total.carbs + n.carbs),
      fat: round(total.fat + n.fat),
      fibre: n.fibre === null ? total.fibre : round((total.fibre ?? 0) + n.fibre),
    }),
    NO_NUTRIENTS,
  );
}

/** What was eaten on one day. */
export const dayTotal = (entries: FoodEntry[], date: string): Nutrients =>
  addNutrients(entries.filter((e) => e.date === date).map((e) => e.nutrients));

/**
 * A recipe's numbers per 100 g of the finished pot (F5): everything that went in, spread over what the
 * pot weighed cooked. Water that boils off or soaks in changes the weight, not the calories.
 */
export function recipePer100g(
  ingredients: { per100g: Nutrients; grams: number }[],
  cookedGrams: number,
): Nutrients {
  const pot = addNutrients(ingredients.map((i) => nutrientsOf(i.per100g, i.grams)));
  return nutrientsOf(pot, (100 * 100) / cookedGrams);
}

/** The recipe of a food, with each ingredient found among your foods. Missing ones are left out. */
export function ingredientsOf(
  recipe: NonNullable<FoodInput['recipe']>,
  foods: { id: string; per100g: Nutrients }[],
): { per100g: Nutrients; grams: number }[] {
  return recipe.ingredients.flatMap(({ foodId, grams }) => {
    const food = foods.find((f) => f.id === foodId);
    return food ? [{ per100g: food.per100g, grams }] : [];
  });
}

const round = (n: number) => Math.round(n * 10) / 10;
