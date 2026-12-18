import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import {
  BadGatewayException,
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { z } from 'zod';
import { ENV, type Env } from '../../platform/config/env';

/** Said when there is no key, so the phone can tell you this isn't set up yet. */
export const NOT_SET_UP = 'not-set-up';

/**
 * Asks Claude one question about a photo, some text, or both, and gets back an answer in the shape of
 * `schema`. Only labels (F4) and estimated meals (F6) use it. The key never leaves the server.
 */
@Injectable()
export class ClaudeService {
  private readonly client: Anthropic | undefined;

  constructor(@Inject(ENV) env: Env) {
    this.client = env.ANTHROPIC_API_KEY
      ? new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 60_000 })
      : undefined;
  }

  get ready(): boolean {
    return this.client !== undefined;
  }

  /** Throws 503 with `not-set-up` when there is no key, and 502 when Claude gives no usable answer. */
  async ask<T extends z.ZodType>(
    schema: T,
    { system, text, photo }: { system: string; text: string; photo?: string | null },
  ): Promise<z.infer<T>> {
    if (!this.client) throw new ServiceUnavailableException(NOT_SET_UP);
    const content: Anthropic.Beta.BetaContentBlockParam[] = [];
    if (photo) {
      content.push({
        type: 'image',
        source: { type: 'base64', media_type: 'image/jpeg', data: photo },
      });
    }
    content.push({ type: 'text', text });
    const response = await this.client.beta.messages.parse({
      model: 'claude-opus-5-5',
      max_tokens: 16_000,
      // On a refusal the API tries again on another model, inside the same call.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages: [{ role: 'user', content }],
      output_config: { effort: 'medium', format: betaZodOutputFormat(schema) },
    });
    if (response.stop_reason === 'refusal' || !response.parsed_output) {
      throw new BadGatewayException('No usable answer');
    }
    return response.parsed_output;
  }
}
