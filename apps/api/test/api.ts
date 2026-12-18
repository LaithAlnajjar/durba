import { randomInt, randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { afterAll, beforeAll } from 'vitest';
import { createApp } from '../src/app';

export const PASSWORD = 'correct horse battery';

let app: NestExpressApplication;
let url: string;

/** Starts the real API once for a test file. */
export function useApi(): void {
  beforeAll(async () => {
    Logger.overrideLogger(['error', 'warn']);
    app = await createApp();
    await app.listen(0, '127.0.0.1');
    url = await app.getUrl();
  });
  afterAll(() => app.close());
}

export const getApp = () => app;
export const getUrl = () => url;

/** A browser: it has its own address, since sign-in is limited by address, and keeps its cookie. */
export class Visitor {
  cookie = '';
  private readonly address = Array.from({ length: 4 }, () => randomInt(1, 255)).join('.');

  async send(
    method: string,
    path: string,
    body?: unknown,
    extraHeaders?: Record<string, string>,
  ): Promise<Response> {
    const response = await fetch(url + path, {
      method,
      headers: {
        'x-forwarded-for': this.address,
        cookie: this.cookie,
        ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
        ...extraHeaders,
      },
      body:
        body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
    });
    const [cookie] = response.headers.getSetCookie();
    if (cookie !== undefined) this.cookie = cookie.split(';')[0] ?? '';
    return response;
  }

  /** The answer to a request that must succeed. */
  async json<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await this.send(method, path, body);
    if (!response.ok) throw new Error(`${method} ${path}: ${response.status}`);
    return (await response.json()) as T;
  }
}

export const newEmail = () => `${randomUUID()}@example.com`;

/** Someone with a new account, signed in. */
export async function signedIn(): Promise<Visitor> {
  const visitor = new Visitor();
  await visitor.json('POST', '/auth/register', { email: newEmail(), password: PASSWORD });
  return visitor;
}
