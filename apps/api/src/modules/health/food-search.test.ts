import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Env } from '../../platform/config/env';
import { fromOff, fromUsda, mergeFound, type OffProduct, type UsdaFood } from './food-search.map';
import { FoodSearchService } from './food-search.service';

/** Answers saved from each source, trimmed. Tests never go to the network. */
const samples = JSON.parse(
  readFileSync(new URL('food-search.samples.json', import.meta.url), 'utf8'),
) as {
  off: { hits: OffProduct[] };
  offProduct: { status: number; product: OffProduct };
  offUnknown: object;
  usda: { foods: UsdaFood[] };
};

describe('Open Food Facts', () => {
  it('reads a product from the search', () => {
    expect(fromOff(samples.off.hits[0] as OffProduct)).toEqual({
      source: 'off',
      sourceId: '3800221975241',
      name: 'Labneh Al Raii',
      brand: 'Al Raii',
      barcode: '3800221975241',
      per100g: { kcal: 197, protein: 5, carbs: 3.8, fat: 18, fibre: null },
      servings: [{ name: '1 portion (100 g)', grams: 100 }],
    });
  });

  it('works out the calories from kilojoules when that is all it says', () => {
    const laban = fromOff(samples.off.hits[3] as OffProduct);
    expect(laban?.per100g.kcal).toBe(60);
    expect(laban?.servings).toEqual([{ name: '1 bottle (180 ml)', grams: 180 }]);
  });

  it('leaves out products with no name or no numbers', () => {
    const found = samples.off.hits.flatMap((p) => fromOff(p) ?? []);
    expect(found.map((f) => f.name)).toEqual(['Labneh Al Raii', 'Labneh', 'Labneh', 'Laban']);
  });

  it('reads a product page, where numbers may be text', () => {
    expect(fromOff(samples.offProduct.product)).toMatchObject({
      name: 'Labneh Al Raii',
      brand: 'Al Raii',
      per100g: { kcal: 197, protein: 5 },
      servings: [{ name: '1 portion (100 g)', grams: 100 }],
    });
  });

  it('keeps numbers within what can be true', () => {
    const wrong = fromOff({
      code: '12345678',
      product_name: 'Typo',
      nutriments: { 'energy-kcal_100g': 4000, proteins_100g: 250 },
    });
    expect(wrong?.per100g).toEqual({ kcal: 900, protein: 100, carbs: 0, fat: 0, fibre: null });
  });
});

describe('USDA', () => {
  it('reads a food', () => {
    expect(fromUsda(samples.usda.foods[0] as UsdaFood)).toEqual({
      source: 'usda',
      sourceId: '168914',
      name: 'Rice noodles, cooked',
      brand: '',
      barcode: null,
      per100g: { kcal: 108, protein: 1.8, carbs: 24, fat: 0.2, fibre: 1 },
      servings: [],
    });
  });

  it('uses the Atwater calories of Foundation foods, which have no other', () => {
    const chicken = samples.usda.foods.find((f) => f.fdcId === 2646170) as UsdaFood;
    expect(fromUsda(chicken)?.per100g).toEqual({
      kcal: 106,
      protein: 22.5,
      carbs: 0,
      fat: 1.9,
      fibre: null,
    });
  });

  it('leaves out a food without calories', () => {
    expect(fromUsda({ fdcId: 1, description: 'Water', foodNutrients: [] })).toBeNull();
  });
});

it('takes turns between the sources', () => {
  const off = samples.off.hits.flatMap((p) => fromOff(p) ?? []);
  const usda = samples.usda.foods.flatMap((f) => fromUsda(f) ?? []);
  const merged = mergeFound(off.slice(0, 2), usda.slice(0, 3));
  expect(merged.map((f) => f.source)).toEqual(['off', 'usda', 'off', 'usda', 'usda']);
  expect(mergeFound(off, usda, 3)).toHaveLength(3);
});

describe('the search', () => {
  const service = new FoodSearchService({ USDA_API_KEY: 'DEMO_KEY' } as Env);
  afterEach(() => vi.unstubAllGlobals());

  it('still shows one source when the other fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url.includes('openfoodfacts')) throw new Error('timed out');
        return Response.json(samples.usda);
      }),
    );
    const found = await service.search('rice');
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((f) => f.source === 'usda')).toBe(true);
  });

  it('sends a plain name and no more', async () => {
    const fetch = vi.fn(async () => Response.json(samples.offProduct));
    vi.stubGlobal('fetch', fetch);
    await service.barcode('3800221975241');
    expect(fetch).toHaveBeenCalledWith(
      'https://world.openfoodfacts.org/api/v2/product/3800221975241?fields=code,product_name,brands,nutriments,serving_size,serving_quantity',
      expect.objectContaining({
        headers: { 'user-agent': 'Durba/1.0', accept: 'application/json' },
      }),
    );
  });

  it('says when a barcode is unknown', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json(samples.offUnknown, { status: 404 })),
    );
    expect(await service.barcode('00000017')).toBeNull();
  });
});
