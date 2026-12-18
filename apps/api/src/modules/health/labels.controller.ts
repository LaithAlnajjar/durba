import { type LabelRequest, labelRequestSchema, type ReadLabel } from '@lt/shared';
import {
  BadGatewayException,
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { ZodPipe } from '../../platform/http/zod.pipe';
import { ClaudeService } from './claude.service';

/** Said when the photo shows no nutrition label, so the phone can ask for another. */
export const NO_LABEL = 'no-label';

/** What Claude is asked to fill in: the label as it is printed. It is turned into per 100 g in `checked`. */
const answerSchema = z.object({
  readable: z.boolean().describe('False if the photo shows no nutrition label that can be read'),
  name: z.string().describe('The product name, short, in English'),
  brand: z.string().describe('The brand, or an empty string if none is visible'),
  basis: z
    .enum(['100g', 'serving'])
    .describe('What the numbers below are for: 100 g (or 100 ml), or one serving'),
  servingGrams: z
    .number()
    .nullable()
    .describe('What one serving weighs in grams (ml count as grams), or null if not printed'),
  energy: z.number(),
  energyUnit: z.enum(['kcal', 'kJ']),
  protein: z.number().describe('Grams'),
  carbs: z.number().describe('Grams of total carbohydrate'),
  fat: z.number().describe('Grams of total fat'),
  fibre: z.number().nullable().describe('Grams, or null if the label does not say'),
  servings: z
    .array(z.object({ name: z.string(), grams: z.number() }))
    .describe('Ways it is measured, like "1 bar" = 40 g, or the whole pack, as printed'),
});
type Answer = z.infer<typeof answerSchema>;

const SYSTEM = `You read the nutrition label on a food package from a photo, for one person's food log. The label may be in Arabic, English or both.

Read:
- the product name and brand, if they can be seen; write the name short and in English, translating from Arabic if that's all there is;
- the energy, protein, total carbohydrate, total fat and fibre, exactly as printed.

How to read it:
- If the label has a column per 100 g (or per 100 ml) and one per serving, read the per 100 g column and set basis to 100g.
- If it gives only per serving, read that column, set basis to serving, and give what one serving weighs in servingGrams. Count ml as grams.
- Give energy in kcal when the label prints kcal (Arabic: سعرات حرارية or كيلو كالوري). Use kJ (كيلو جول) only when no kcal is printed.
- Arabic labels: بروتين is protein, كربوهيدرات carbohydrate, دهون fat, ألياف fibre. Read Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩) as numbers, and a comma as a decimal point when it is one.
- Total carbohydrate, not sugars. Total fat, not saturated. If fibre isn't printed, leave it null.
- List the serving sizes that are printed, like "1 bar" with its grams, and the whole pack if its weight is printed.
- Never guess numbers that aren't on the label. If no nutrition label can be read, set readable to false and the numbers to zero.`;

/** kJ in one kcal. */
const KJ_PER_KCAL = 4.184;
/** How far the kcal may be from what the macros add up to. Labels round, and fibre and sugar alcohols add a little. */
const MACRO_SLACK = 0.25;

/** Reads a photo of a nutrition label (F4). Photos are never stored. */
@Controller('health/labels')
export class LabelsController {
  constructor(private readonly claude: ClaudeService) {}

  /** Whether there is a key, so the phone can offer typing it in by hand when there isn't. */
  @Get('ready')
  ready(): { ready: boolean } {
    return { ready: this.claude.ready };
  }

  // Each one costs money, so a stuck loop on a phone can't run up a bill.
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post()
  @HttpCode(200)
  async read(@Body(new ZodPipe(labelRequestSchema)) body: LabelRequest): Promise<ReadLabel> {
    const request = { system: SYSTEM, text: 'The photo shows the label.', photo: body.photo };
    // A reading that doesn't add up is asked again once.
    for (let tries = 0; tries < 2; tries++) {
      const answer = await this.claude.ask(answerSchema, request);
      if (!answer.readable) throw new UnprocessableEntityException(NO_LABEL);
      const label = checked(answer);
      if (label) return label;
    }
    throw new BadGatewayException('No usable answer');
  }
}

/**
 * The label per 100 g, or undefined when it can't be right: a number out of range, a serving with no
 * weight, more than 100 g of nutrients in 100 g, or kcal that don't match the macros.
 */
export function checked(answer: Answer): ReadLabel | undefined {
  const printed = [answer.energy, answer.protein, answer.carbs, answer.fat, answer.fibre ?? 0];
  if (!printed.every((n) => Number.isFinite(n) && n >= 0)) return undefined;
  let scale = 1;
  if (answer.basis === 'serving') {
    const grams = answer.servingGrams;
    if (!grams || !Number.isFinite(grams) || grams <= 0 || grams > 5000) return undefined;
    scale = 100 / grams;
  }
  const kcal = (answer.energyUnit === 'kJ' ? answer.energy / KJ_PER_KCAL : answer.energy) * scale;
  const protein = answer.protein * scale;
  const carbs = answer.carbs * scale;
  const fat = answer.fat * scale;
  const fibre = answer.fibre === null ? null : answer.fibre * scale;

  // Pure fat is 900 kcal per 100 g, and 100 g can't hold more than 100 g of anything.
  if (kcal > 950 || protein + carbs + fat + (fibre ?? 0) > 105) return undefined;
  const fromMacros = protein * 4 + carbs * 4 + fat * 9;
  if (Math.abs(fromMacros - kcal) > Math.max(30, kcal * MACRO_SLACK)) return undefined;

  return {
    name: answer.name.trim().slice(0, 80) || 'Food',
    brand: answer.brand.trim().slice(0, 80),
    per100g: {
      kcal: Math.round(kcal),
      protein: tenth(protein),
      carbs: tenth(carbs),
      fat: tenth(fat),
      fibre: fibre === null ? null : tenth(fibre),
    },
    servings: answer.servings
      .map((s) => ({ name: s.name.trim().slice(0, 80), grams: tenth(s.grams) }))
      .filter((s) => s.name !== '' && s.grams > 0 && s.grams <= 5000)
      .slice(0, 10),
  };
}

const tenth = (n: number) => Math.round(n * 10) / 10;
