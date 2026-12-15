import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

// Requires a reachable Postgres (see .env.example / docker-compose.yml).
describe('App (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /matches', () => {
    return request(app.getHttpServer()).get('/matches').expect(200);
  });

  it('POST /coach requires a message', () => {
    return request(app.getHttpServer()).post('/coach').send({}).expect(400);
  });

  it('POST /vibe then GET /vibe returns it', async () => {
    const server = app.getHttpServer();
    const created = await request(server)
      .post('/vibe')
      .send({
        matchId: 1,
        senderId: 1,
        recipientId: 4242,
        message: 'e2e vibe',
        isPublic: false,
      })
      .expect(201);
    const list = await request(server)
      .get('/vibe?recipientId=4242')
      .expect(200);
    const createdId = (created.body as { id: number }).id;
    const vibes = list.body as { id: number }[];
    expect(vibes.some((v) => v.id === createdId)).toBe(true);
  });
});
