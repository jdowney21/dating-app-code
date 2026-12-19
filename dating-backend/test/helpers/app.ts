import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { randomUUID } from 'crypto';
import { AppModule } from '../../src/app.module';

export async function createApp(flags: string): Promise<INestApplication> {
  process.env.FEATURE_FLAGS = flags;
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
}

/** A synthetic user: random id, never a real account. */
export function synthUser(app: INestApplication) {
  const id = randomUUID();
  const h = { 'x-user-id': id };
  const server = app.getHttpServer();
  return {
    id,
    get: (url: string) => request(server).get(url).set(h),
    post: (url: string, body: object = {}) =>
      request(server).post(url).set(h).send(body),
    put: (url: string, body: object = {}) =>
      request(server).put(url).set(h).send(body),
    patch: (url: string, body: object = {}) =>
      request(server).patch(url).set(h).send(body),
    del: (url: string) => request(server).delete(url).set(h),
    consent: (purpose: string, granted = true) =>
      request(server).post('/consent').set(h).send({ purpose, granted }),
  };
}

/**
 * Feed regression check that tolerates videos other test files insert in
 * parallel between the two requests: every item of `before` must appear in
 * `after`, unchanged and in the same relative order.
 */
export function expectSameFeed(
  before: { id: string }[],
  after: { id: string }[],
) {
  const ids = new Set(before.map((v) => v.id));
  const common = after.filter((v) => ids.has(v.id));
  if (JSON.stringify(common) !== JSON.stringify(before))
    throw new Error('Feed changed between requests');
}
