import type { Food, FoodInput, Nutrients, ReadLabel } from '@lt/shared';

/** kJ in one kcal. */
export const KJ_PER_KCAL = 4.184;

/** A label's numbers as typed or corrected on the page. Strings stay as typed until saved. */
export interface Typed {
  name: string;
  brand: string;
  /** What the numbers are for: 100 g, or one serving of `servingGrams`. */
  per: '100g' | 'serving';
  servingName: string;
  servingGrams: string;
  unit: 'kcal' | 'kJ';
  energy: string;
  protein: string;
  carbs: string;
  fat: string;
  fibre: string;
}

export const EMPTY: Typed = {
  name: '',
  brand: '',
  per: '100g',
  servingName: '1 serving',
  servingGrams: '',
  unit: 'kcal',
  energy: '',
  protein: '',
  carbs: '',
  fat: '',
  fibre: '',
};

/** kcal from what a label prints. */
export const kcalOf = (energy: number, unit: Typed['unit']): number =>
  unit === 'kJ' ? energy / KJ_PER_KCAL : energy;

/** Numbers for one serving of `grams`, as numbers for 100 g. Calories whole, the rest to a tenth. */
export function per100gOf(serving: Nutrients, grams: number): Nutrients {
  const of = (n: number) => Math.round((n * 1000) / grams) / 10;
  return {
    kcal: Math.round((serving.kcal * 100) / grams),
    protein: of(serving.protein),
    carbs: of(serving.carbs),
    fat: of(serving.fat),
    fibre: serving.fibre === null ? null : of(serving.fibre),
  };
}

/** A number typed in, or undefined when it isn't one. Arabic digits and a decimal comma are read too. */
export function numberOf(text: string): number | undefined {
  const western = text
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[,٫]/, '.');
  const n = Number(western);
  return western !== '' && Number.isFinite(n) && n >= 0 ? n : undefined;
}

/** What was read, ready to check. It is per 100 g, in kcal. */
export const typedOf = (label: ReadLabel): Typed => ({
  ...EMPTY,
  name: label.name,
  brand: label.brand,
  energy: String(label.per100g.kcal),
  protein: String(label.per100g.protein),
  carbs: String(label.per100g.carbs),
  fat: String(label.per100g.fat),
  fibre: label.per100g.fibre === null ? '' : String(label.per100g.fibre),
});

/**
 * The numbers per 100 g, in kcal, or undefined while one is missing or can't be right: kcal and protein
 * are needed, and 100 g can't give more than 950 kcal or hold more than 100 g of anything.
 */
export function numbersOf(typed: Typed): Nutrients | undefined {
  const energy = numberOf(typed.energy);
  const protein = numberOf(typed.protein);
  const optional = (text: string) => (text.trim() === '' ? null : numberOf(text));
  const carbs = optional(typed.carbs);
  const fat = optional(typed.fat);
  const fibre = optional(typed.fibre);
  if (energy === undefined || protein === undefined) return undefined;
  if (carbs === undefined || fat === undefined || fibre === undefined) return undefined;
  const printed = {
    kcal: kcalOf(energy, typed.unit),
    protein,
    carbs: carbs ?? 0,
    fat: fat ?? 0,
    fibre,
  };
  let per100g = { ...printed, kcal: Math.round(printed.kcal) };
  if (typed.per === 'serving') {
    const grams = numberOf(typed.servingGrams);
    if (!grams || grams > 5000) return undefined;
    per100g = per100gOf(printed, grams);
  }
  const { kcal, protein: p, carbs: c, fat: f } = per100g;
  return kcal <= 950 && p <= 100 && c <= 100 && f <= 100 ? per100g : undefined;
}

/**
 * The food to save under the barcode, or undefined until it can be. `source` is `label` when it was
 * read from a photo and `own` when typed by hand. A serving you typed in is kept with the label's.
 */
export function labelFood(
  typed: Typed,
  {
    barcode,
    source,
    servings,
  }: { barcode: string | null; source: 'label' | 'own'; servings: Food['servings'] },
): FoodInput | undefined {
  const per100g = numbersOf(typed);
  if (!per100g || !typed.name.trim()) return undefined;
  const grams = numberOf(typed.servingGrams);
  const typedServing =
    typed.per === 'serving' && grams && typed.servingName.trim()
      ? [{ name: typed.servingName.trim().slice(0, 80), grams }]
      : [];
  const kept = servings.filter((s) => !typedServing.some((t) => t.name === s.name));
  return {
    name: typed.name.trim().slice(0, 80),
    brand: typed.brand.trim().slice(0, 80),
    barcode,
    source,
    sourceId: null,
    per100g,
    servings: [...typedServing, ...kept].slice(0, 10),
    recipe: null,
    hidden: false,
  };
}

/** A barcode from the address, if it looks like one. */
export const barcodeOf = (text: string | null): string | null =>
  text && /^\d{6,14}$/.test(text) ? text : null;
