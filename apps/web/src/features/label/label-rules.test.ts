import { describe, expect, it } from 'vitest';
import {
  barcodeOf,
  EMPTY,
  kcalOf,
  labelFood,
  numberOf,
  numbersOf,
  per100gOf,
  type Typed,
  typedOf,
} from './label-rules';

describe('kcalOf', () => {
  it('turns kJ into kcal', () => {
    expect(kcalOf(418.4, 'kJ')).toBeCloseTo(100);
    expect(kcalOf(840, 'kJ')).toBeCloseTo(200.8, 1);
    expect(kcalOf(200, 'kcal')).toBe(200);
  });
});

describe('per100gOf', () => {
  it('turns one serving into 100 g', () => {
    // A 40 g bar.
    expect(per100gOf({ kcal: 201, protein: 8, carbs: 24, fat: 8, fibre: 1.2 }, 40)).toEqual({
      kcal: 503,
      protein: 20,
      carbs: 60,
      fat: 20,
      fibre: 3,
    });
  });

  it('keeps fibre unknown, and rounds to a tenth', () => {
    expect(per100gOf({ kcal: 90, protein: 3.3, carbs: 12, fat: 3.1, fibre: null }, 30)).toEqual({
      kcal: 300,
      protein: 11,
      carbs: 40,
      fat: 10.3,
      fibre: null,
    });
  });
});

describe('numberOf', () => {
  it('reads Arabic digits and a decimal comma', () => {
    expect(numberOf('١٢٫٥')).toBe(12.5);
    expect(numberOf('3,4')).toBe(3.4);
    expect(numberOf(' 7 ')).toBe(7);
    expect(numberOf('')).toBeUndefined();
    expect(numberOf('-2')).toBeUndefined();
    expect(numberOf('a')).toBeUndefined();
  });
});

const bar: Typed = {
  ...EMPTY,
  name: 'Date bar',
  per: 'serving',
  servingName: '1 bar',
  servingGrams: '40',
  unit: 'kJ',
  energy: '840',
  protein: '8',
  carbs: '24',
  fat: '8',
  fibre: '',
};

describe('numbersOf', () => {
  it('works out 100 g in kcal from a serving in kJ', () => {
    expect(numbersOf(bar)).toEqual({ kcal: 502, protein: 20, carbs: 60, fat: 20, fibre: null });
  });

  it('needs kcal and protein, and a serving weight when the numbers are per serving', () => {
    expect(numbersOf({ ...bar, energy: '' })).toBeUndefined();
    expect(numbersOf({ ...bar, protein: 'x' })).toBeUndefined();
    expect(numbersOf({ ...bar, servingGrams: '' })).toBeUndefined();
    expect(numbersOf({ ...bar, per: '100g', servingGrams: '' })).toBeDefined();
  });

  it('refuses what 100 g cannot hold, like a serving weight typed wrong', () => {
    expect(numbersOf({ ...bar, servingGrams: '4' })).toBeUndefined();
    expect(numbersOf({ ...bar, per: '100g', unit: 'kcal', energy: '1200' })).toBeUndefined();
  });
});

describe('labelFood', () => {
  it('is your food under the barcode, with the serving you typed and the label’s', () => {
    const food = labelFood(bar, {
      barcode: '6251234567890',
      source: 'label',
      servings: [
        { name: '1 bar', grams: 38 },
        { name: 'Box of 6', grams: 240 },
      ],
    });
    expect(food).toEqual({
      name: 'Date bar',
      brand: '',
      barcode: '6251234567890',
      source: 'label',
      sourceId: null,
      per100g: { kcal: 502, protein: 20, carbs: 60, fat: 20, fibre: null },
      servings: [
        { name: '1 bar', grams: 40 },
        { name: 'Box of 6', grams: 240 },
      ],
      recipe: null,
      hidden: false,
    });
  });

  it('needs a name', () => {
    expect(
      labelFood({ ...bar, name: ' ' }, { barcode: null, source: 'own', servings: [] }),
    ).toBeUndefined();
  });
});

describe('typedOf', () => {
  it('fills the form per 100 g from what was read', () => {
    const typed = typedOf({
      name: 'Labneh',
      brand: 'Al Safi',
      per100g: { kcal: 160, protein: 6, carbs: 4, fat: 13.5, fibre: null },
      servings: [],
    });
    expect(typed).toMatchObject({
      per: '100g',
      unit: 'kcal',
      energy: '160',
      fat: '13.5',
      fibre: '',
    });
    expect(numbersOf(typed)).toEqual({ kcal: 160, protein: 6, carbs: 4, fat: 13.5, fibre: null });
  });
});

describe('barcodeOf', () => {
  it('takes only digits of a barcode’s length', () => {
    expect(barcodeOf('6251234567890')).toBe('6251234567890');
    expect(barcodeOf('12a')).toBeNull();
    expect(barcodeOf(null)).toBeNull();
  });
});
