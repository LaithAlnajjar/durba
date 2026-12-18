import { type Estimate, type EstimateRequest, estimateRequestSchema } from '@lt/shared';
import { BadGatewayException, Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { ZodPipe } from '../../platform/http/zod.pipe';
import { ClaudeService } from './claude.service';

/** What Claude is asked to fill in. Limits are checked afterwards, in `checked`. */
const answerSchema = z.object({
  name: z.string().describe('A short name for the meal, like "Mansaf at home"'),
  parts: z
    .array(
      z.object({
        name: z.string(),
        grams: z.number().nullable().describe('Rough cooked weight eaten, or null for a drink'),
      }),
    )
    .describe('What is on the plate, one line each'),
  low: z.number().describe('kcal if the portions were on the small side'),
  likely: z.object({
    kcal: z.number(),
    protein: z.number(),
    carbs: z.number(),
    fat: z.number(),
    fibre: z.number().nullable(),
  }),
  high: z.number().describe('kcal if the portions or the oil were on the big side'),
  question: z
    .string()
    .nullable()
    .describe('One short question, only if its answer would move the likely kcal a lot'),
});
type Answer = z.infer<typeof answerSchema>;

const SYSTEM = `You estimate what is in a meal that could not be weighed, for one person's food log. You get a photo, a description, or both.

Work out:
- what is on the plate, part by part, with a rough cooked weight in grams for each part as eaten (null for a drink you can't weigh);
- the calories if the portions were small (low), most likely (likely), and big (high);
- protein, carbs, fat and fibre in grams for the likely amount.

How to judge:
- Judge portion sizes from the plate, the cutlery, hands and other things in the photo. A dinner plate is about 26 cm across.
- Middle Eastern home cooking is common: mansaf, maqluba, musakhan, kabsa, mujaddara, stuffed vegetables, mezze, flatbread, shawarma, falafel, knafeh. Home cooking usually has more oil, ghee or butter than it looks, and rice is often cooked in fat. Count it.
- Be honest about what you can't see. A range that is too narrow is worse than a wide one: oil, sauces and hidden portions make the high number much higher than the low one. The likely number sits between them.
- The likely kcal must match its macros: protein × 4 + carbs × 4 + fat × 9, within a few percent.
- If one thing you can't tell would change the likely number by more than about 20% (how much rice there was, whether it was fried, how many pieces), ask about it in one short, plain question, the way a friend would ask. Otherwise leave the question null. Never ask more than one question, and never ask about something the person already said.
- If the person has already answered a question, use the answer and leave the question null.
- Name the meal and each part in plain English, short, as the person would say it.
- If the photo shows no food, return an empty list of parts, zero calories and no question.`;

/** How far the likely kcal may be from what its macros add up to. Fibre and alcohol explain a little. */
const MACRO_SLACK = 0.25;

/** Estimates a meal from a photo, a description, or both (F6). Photos are never stored. */
@Controller('health/estimates')
export class EstimatesController {
  constructor(private readonly claude: ClaudeService) {}

  /** Whether there is a key, so the phone can offer only sizes when there isn't. */
  @Get('ready')
  ready(): { ready: boolean } {
    return { ready: this.claude.ready };
  }

  // Each one costs money, so a stuck loop on a phone can't run up a bill.
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post()
  @HttpCode(200)
  async estimate(
    @Body(new ZodPipe(estimateRequestSchema)) body: EstimateRequest,
  ): Promise<Estimate> {
    const request = {
      system: SYSTEM,
      text: textOf(body),
      photo: body.photo,
    };
    // An answer that doesn't add up is asked again once.
    for (let tries = 0; tries < 2; tries++) {
      const estimate = checked(await this.claude.ask(answerSchema, request), body.answer !== null);
      if (estimate) return estimate;
    }
    throw new BadGatewayException('No usable answer');
  }
}

function textOf({ photo, description, answer }: EstimateRequest): string {
  const lines = [
    photo ? 'The photo shows the meal.' : 'There is no photo.',
    description.trim() ? `What I said about it: ${description.trim()}` : 'I said nothing about it.',
  ];
  if (answer) lines.push(`You asked: ${answer.question}`, `My answer: ${answer.answer}`);
  return lines.join('\n');
}

/**
 * The answer, tidied to fit a food entry, or undefined when it doesn't make sense: the range is out of
 * order, or the calories don't match the macros. After an answer, no second question is asked.
 */
export function checked(answer: Answer, answered: boolean): Estimate | undefined {
  const { low, high, likely } = answer;
  const numbers = [low, high, likely.kcal, likely.protein, likely.carbs, likely.fat];
  if (!numbers.every((n) => Number.isFinite(n) && n >= 0 && n <= 20_000)) return undefined;
  if (!(low <= likely.kcal && likely.kcal <= high)) return undefined;
  const fromMacros = likely.protein * 4 + likely.carbs * 4 + likely.fat * 9;
  if (Math.abs(fromMacros - likely.kcal) > Math.max(60, likely.kcal * MACRO_SLACK))
    return undefined;

  const question = answer.question?.trim().slice(0, 500);
  return {
    name: answer.name.trim().slice(0, 80) || 'Meal',
    parts: answer.parts
      .map((p) => ({
        name: p.name.trim().slice(0, 80),
        grams: p.grams && p.grams > 0 ? Math.min(Math.round(p.grams), 10_000) : null,
      }))
      .filter((p) => p.name !== '')
      .slice(0, 20),
    low: Math.round(low),
    high: Math.round(high),
    likely: {
      kcal: Math.round(likely.kcal),
      protein: tenth(likely.protein),
      carbs: tenth(likely.carbs),
      fat: tenth(likely.fat),
      fibre: likely.fibre === null || likely.fibre < 0 ? null : tenth(Math.min(likely.fibre, 2000)),
    },
    question: answered || !question ? null : question,
  };
}

const tenth = (n: number) => Math.round(n * 10) / 10;
