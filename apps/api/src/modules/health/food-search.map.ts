import { barcodeSchema, type FoundFood, type Nutrients } from '@lt/shared';

/** What Open Food Facts says about a product. Every field may be missing. */
export interface OffProduct {
  code?: string;
  product_name?: string;
  /** A list from the search, a comma-separated text from a product page. */
  brands?: string[] | string;
  serving_size?: string;
  serving_quantity?: number | string;
  nutriments?: Record<string, number | string | undefined>;
}

/** What FoodData Central says about a food, in a search. */
export interface UsdaFood {
  fdcId: number;
  description?: string;
  brandOwner?: string | null;
  foodNutrients?: { nutrientId: number; unitName?: string; value?: number }[];
}

const KJ_PER_KCAL = 4.184;

/** A product as a found food, or null when it has no name or doesn't say its calories and protein. */
export function fromOff(product: OffProduct): FoundFood | null {
  const n = product.nutriments ?? {};
  const kj = numberOf(n['energy-kj_100g']);
  const kcal = numberOf(n['energy-kcal_100g']) ?? (kj === undefined ? undefined : kj / KJ_PER_KCAL);
  const protein = numberOf(n.proteins_100g);
  const name = text(product.product_name);
  if (!product.code || !name || kcal === undefined || protein === undefined) return null;

  const brands = Array.isArray(product.brands) ? product.brands : (product.brands ?? '').split(',');
  // The search names brands like `xx:Al Raii`.
  const brand = text(brands[0]?.replace(/^[a-z]{2}:/, ''));
  const grams = numberOf(product.serving_quantity);
  const serving = text(product.serving_size);
  return {
    source: 'off',
    sourceId: product.code,
    name,
    brand,
    barcode: barcodeSchema.safeParse(product.code).success ? product.code : null,
    per100g: nutrients({
      kcal,
      protein,
      carbs: numberOf(n.carbohydrates_100g),
      fat: numberOf(n.fat_100g),
      fibre: numberOf(n.fiber_100g),
    }),
    servings: serving && grams && grams <= 5000 ? [{ name: serving, grams }] : [],
  };
}

/** USDA's numbers for each nutrient. Foundation foods often give only the Atwater calories. */
const ENERGY = [1008, 2047, 2048];
const ENERGY_KJ = 1062;
const PROTEIN = 1003;
const FAT = 1004;
const CARBS = 1005;
const FIBRE = 1079;

/** A USDA food as a found food, or null when it doesn't say its calories and protein. */
export function fromUsda(food: UsdaFood): FoundFood | null {
  const all = food.foodNutrients ?? [];
  const value = (id: number) => all.find((n) => n.nutrientId === id)?.value;
  const kj = value(ENERGY_KJ);
  const kcal =
    ENERGY.map(value).find((v) => v !== undefined) ??
    (kj === undefined ? undefined : kj / KJ_PER_KCAL);
  const protein = value(PROTEIN);
  const name = text(food.description);
  if (!name || kcal === undefined || protein === undefined) return null;
  return {
    source: 'usda',
    sourceId: String(food.fdcId),
    name,
    brand: text(food.brandOwner ?? ''),
    barcode: null,
    per100g: nutrients({
      kcal,
      protein,
      carbs: value(CARBS),
      fat: value(FAT),
      fibre: value(FIBRE),
    }),
    servings: [],
  };
}

/** Both lists, taking turns, so neither source hides the other. */
export function mergeFound(off: FoundFood[], usda: FoundFood[], most = 20): FoundFood[] {
  const merged: FoundFood[] = [];
  for (let i = 0; i < Math.max(off.length, usda.length); i++) {
    const a = off[i];
    const b = usda[i];
    if (a) merged.push(a);
    if (b) merged.push(b);
  }
  return merged.slice(0, most);
}

function nutrients(n: {
  kcal: number;
  protein: number;
  carbs: number | undefined;
  fat: number | undefined;
  fibre: number | undefined;
}): Nutrients {
  // Within what the API accepts, since some products are typed in wrong.
  const grams = (x: number) => Math.min(100, Math.max(0, Math.round(x * 10) / 10));
  return {
    kcal: Math.min(900, Math.max(0, Math.round(n.kcal))),
    protein: grams(n.protein),
    carbs: grams(n.carbs ?? 0),
    fat: grams(n.fat ?? 0),
    fibre: n.fibre === undefined ? null : grams(n.fibre),
  };
}

function numberOf(value: number | string | undefined): number | undefined {
  const n = typeof value === 'string' ? Number(value) : value;
  return n === undefined || !Number.isFinite(n) || n < 0 ? undefined : n;
}

/** Trimmed to what a name may be. */
const text = (value: string | undefined) => (value ?? '').trim().slice(0, 80);
