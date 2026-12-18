import { barcodeSchema, type FoundFood } from '@lt/shared';
import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { z } from 'zod';
import { ZodPipe } from '../../platform/http/zod.pipe';
import { FoodSearchService } from './food-search.service';

const searchSchema = z.object({ q: z.string().trim().min(2).max(80) });

/** Finds foods in Open Food Facts and USDA. Online only: your own foods are searched on the phone. */
@Controller('health/food-search')
export class FoodSearchController {
  constructor(private readonly foods: FoodSearchService) {}

  @Get()
  search(@Query(new ZodPipe(searchSchema)) { q }: { q: string }): Promise<FoundFood[]> {
    return this.foods.search(q);
  }

  @Get('barcode/:code')
  async barcode(@Param('code', new ZodPipe(barcodeSchema)) code: string): Promise<FoundFood> {
    const found = await this.foods.barcode(code);
    if (!found) throw new NotFoundException('Unknown barcode');
    return found;
  }
}
