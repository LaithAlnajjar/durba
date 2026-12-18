import type { Food, FoodInput, Nutrients } from '@lt/shared';
import {
  addNutrients,
  ingredientsOf,
  nutrientsOf,
  recipePer100g,
} from '@/shared/health/food-rules';

/** A portion when you haven't said what yours is. A full plate of a stew or rice dish. */
export const PORTION = 300;
/** The serving a recipe is saved with, so Add food can offer it. */
export const PORTION_NAME = '1 portion';

/** An ingredient as it went into the pot. */
export interface Ingredient {
  foodId: string;
  grams: number;
}

/** A number typed in, or undefined when it isn't one between 0 and `max`. */
export function numberOf(text: string, max: number): number | undefined {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= max ? n : undefined;
}

/** Grams typed in: a number above 0. */
export function gramsOf(text: string, max: number): number | undefined {
  const n = numberOf(text, max);
  return n && n > 0 ? n : undefined;
}

/** Your recipes by name: the ones in use, then the hidden ones. */
export function recipesOf(foods: Food[]): { shown: Food[]; hidden: Food[] } {
  const recipes = foods
    .filter((f) => f.recipe !== null)
    .sort((a, b) => a.name.localeCompare(b.name));
  return { shown: recipes.filter((f) => !f.hidden), hidden: recipes.filter((f) => f.hidden) };
}

/** What a recipe's portion weighs: the one saved with it, or `PORTION`. */
export const portionOf = (food: Pick<Food, 'servings'>): number =>
  food.servings.find((s) => s.name === PORTION_NAME)?.grams ?? PORTION;

/**
 * What the recipe gives as you weigh it: what went in, raw, and, once the pot is weighed, what 100 g
 * and a portion of it give.
 */
export function potNumbers(
  ingredients: Ingredient[],
  foods: Pick<Food, 'id' | 'per100g'>[],
  cookedGrams: number | undefined,
  portionGrams: number,
): { raw: number; total: Nutrients; per100g?: Nutrients; portion?: Nutrients } {
  const found = ingredientsOf({ ingredients, cookedGrams: cookedGrams ?? 1 }, foods);
  const raw = Math.round(found.reduce((sum, i) => sum + i.grams, 0));
  const total = addNutrients(found.map((i) => nutrientsOf(i.per100g, i.grams)));
  if (!cookedGrams || found.length === 0) return { raw, total };
  const per100g = recipePer100g(found, cookedGrams);
  return { raw, total, per100g, portion: nutrientsOf(per100g, portionGrams) };
}

/** A recipe saved as one of your foods, so a portion is logged like any food (F5). */
export function recipeFood(
  recipe: {
    name: string;
    ingredients: Ingredient[];
    cookedGrams: number;
    portionGrams: number;
    hidden: boolean;
  },
  foods: Pick<Food, 'id' | 'per100g'>[],
): FoodInput {
  const { ingredients, cookedGrams } = recipe;
  return {
    name: recipe.name.trim().slice(0, 80),
    brand: '',
    barcode: null,
    source: 'recipe',
    sourceId: null,
    per100g: recipePer100g(ingredientsOf({ ingredients, cookedGrams }, foods), cookedGrams),
    servings: [{ name: PORTION_NAME, grams: recipe.portionGrams }],
    recipe: { ingredients, cookedGrams },
    hidden: recipe.hidden,
  };
}

/**
 * Your foods that match every word typed, for picking an ingredient: names that start with it first.
 * Hidden foods and the recipe itself are left out.
 */
export function findFoods(foods: Food[], query: string, without?: string): Food[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const starts = (f: Food) => (f.name.toLowerCase().startsWith(words[0] ?? '') ? 0 : 1);
  return foods
    .filter((f) => !f.hidden && f.id !== without)
    .filter((f) => {
      const text = `${f.name} ${f.brand}`.toLowerCase();
      return words.every((w) => text.includes(w));
    })
    .sort((a, b) => starts(a) - starts(b) || a.name.localeCompare(b.name))
    .slice(0, 12);
}

/** A food typed in by hand, per 100 g, saved as your own. Undefined until name, kcal and protein are there. */
export function handFood(typed: {
  name: string;
  kcal: string;
  protein: string;
  carbs: string;
  fat: string;
  fibre: string;
}): FoodInput | undefined {
  const kcal = numberOf(typed.kcal, 950);
  const protein = numberOf(typed.protein, 100);
  const optional = (text: string) => (text.trim() === '' ? null : numberOf(text, 100));
  const carbs = optional(typed.carbs);
  const fat = optional(typed.fat);
  const fibre = optional(typed.fibre);
  if (!typed.name.trim() || kcal === undefined || protein === undefined) return undefined;
  if (carbs === undefined || fat === undefined || fibre === undefined) return undefined;
  return {
    name: typed.name.trim().slice(0, 80),
    brand: '',
    barcode: null,
    source: 'own',
    sourceId: null,
    per100g: { kcal: Math.round(kcal), protein, carbs: carbs ?? 0, fat: fat ?? 0, fibre },
    servings: [],
    recipe: null,
    hidden: false,
  };
}
