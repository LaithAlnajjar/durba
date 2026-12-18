import type { FoundFood } from '@lt/shared';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ENV, type Env } from '../../platform/config/env';
import { fromOff, fromUsda, mergeFound, type OffProduct, type UsdaFood } from './food-search.map';

/** A plain name, so nothing about you goes with the search. Open Food Facts asks for one. */
const HEADERS = { 'user-agent': 'Durba/1.0', accept: 'application/json' };
/** A slow source shouldn't hold up the other. */
const WAIT_MS = 5000;
const PER_SOURCE = 10;
const OFF_FIELDS = 'code,product_name,brands,nutriments,serving_size,serving_quantity';

/**
 * Searches Open Food Facts, which has packaged products from the Middle East too, and USDA FoodData
 * Central, which has plain ingredients. Nothing found is saved until you use it.
 */
@Injectable()
export class FoodSearchService {
  private readonly logger = new Logger(FoodSearchService.name);

  constructor(@Inject(ENV) private readonly env: Env) {}

  /** What both sources found. If one fails or is slow, the other's still come back. */
  async search(q: string): Promise<FoundFood[]> {
    const [off, usda] = await Promise.all([
      this.get<{ hits?: OffProduct[] }>(
        `https://search.openfoodfacts.org/search?${new URLSearchParams({ q, page_size: String(PER_SOURCE), fields: OFF_FIELDS })}`,
      ),
      this.get<{ foods?: UsdaFood[] }>(
        `https://api.nal.usda.gov/fdc/v1/foods/search?${new URLSearchParams({
          query: q,
          dataType: 'Foundation,SR Legacy',
          pageSize: String(PER_SOURCE),
          api_key: this.env.USDA_API_KEY,
        })}`,
      ),
    ]);
    return mergeFound(
      (off?.hits ?? []).flatMap((p) => fromOff(p) ?? []),
      (usda?.foods ?? []).flatMap((f) => fromUsda(f) ?? []),
    );
  }

  /** The product with this barcode, or null when Open Food Facts doesn't know it. */
  async barcode(code: string): Promise<FoundFood | null> {
    const found = await this.get<{ status?: number; product?: OffProduct }>(
      `https://world.openfoodfacts.org/api/v2/product/${code}?fields=${OFF_FIELDS}`,
    );
    if (found?.status !== 1 || !found.product) return null;
    return fromOff({ ...found.product, code: found.product.code ?? code });
  }

  /** The answer, or undefined when the source failed or was too slow. */
  private async get<T>(url: string): Promise<T | undefined> {
    try {
      const response = await fetch(url, {
        headers: HEADERS,
        signal: AbortSignal.timeout(WAIT_MS),
      });
      // An unknown barcode is a 404 with a body that says so.
      if (!response.ok && response.status !== 404) throw new Error(`${response.status}`);
      return (await response.json()) as T;
    } catch (error) {
      this.logger.warn(`${new URL(url).host}: ${error instanceof Error ? error.message : error}`);
      return undefined;
    }
  }
}
