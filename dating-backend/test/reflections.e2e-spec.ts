import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { randomUUID } from 'crypto';
import { createApp, synthUser } from './helpers/app';

/** Synthetic message text; must never appear in analytics output or tables. */
const CANARY = 'CANARY-PRIVATE-TEXT-7f3a';
const HOUR = 3600_000;

/**
 * Insert a synthetic conversation: `starters` lists who opens each session
 * (one session per day, each answered an hour later by the other person).
 */
async function seedConversation(
  ds: DataSource,
  me: string,
  them: string,
  starters: ('me' | 'them')[],
) {
  const matchId = randomUUID();
  const base = Date.now() - 20 * 24 * HOUR;
  for (let i = 0; i < starters.length; i++) {
    const first = starters[i] === 'me' ? me : them;
    const second = first === me ? them : me;
    const t = base + i * 24 * HOUR;
    for (const [sender, at] of [
      [first, t],
      [second, t + HOUR],
    ] as const) {
      await ds.query(
        'INSERT INTO message ("matchId", "senderId", text, "createdAt") VALUES ($1, $2, $3, $4)',
        [matchId, sender, `${CANARY} ${i}`, new Date(at)],
      );
    }
  }
  return matchId;
}

describe('Relationship analytics + coach reflections (e2e)', () => {
  let app: INestApplication;
  let ds: DataSource;

  beforeAll(async () => {
    app = await createApp(
      'growth.dashboard,analytics.relationship,coach.reflections',
    );
    ds = app.get(DataSource);
  });
  afterAll(async () => {
    delete process.env.FEATURE_FLAGS;
    await app.close();
  });

  async function userWithPattern() {
    const u = synthUser(app);
    const partners = [randomUUID(), randomUUID(), randomUUID()];
    for (const p of partners)
      await seedConversation(ds, u.id, p, ['me', 'me', 'me']);
    return { u, partners };
  }

  it('needs analytics.behavioral consent', async () => {
    const u = synthUser(app);
    const res = await u.get('/analytics/me').expect(403);
    expect(res.body.code).toBe('consent_required');
  });

  it('computes metadata-only metrics without ever reading message text', async () => {
    const { u } = await userWithPattern();
    await u.consent('analytics.behavioral').expect(201);
    const res = await u.get('/analytics/me').expect(200);

    expect(res.body.conversationsConsidered).toBe(3);
    const init = res.body.metrics.find(
      (m: { key: string }) => m.key === 'initiation_balance',
    );
    expect(init.status).toBe('available');
    expect(init.bucket).toBe('mostly_you');
    expect(res.body.config.provisional).toBe(true);
    expect(JSON.stringify(res.body)).not.toContain(CANARY);

    for (const table of ['behavioral_observations', 'reciprocity_metrics']) {
      const rows: unknown[] = await ds.query(
        `SELECT * FROM ${table} WHERE "userId" = $1`,
        [u.id],
      );
      expect(rows.length).toBeGreaterThan(0);
      expect(JSON.stringify(rows)).not.toContain(CANARY);
    }
  });

  it('excludes conversations with blocked people', async () => {
    const { u, partners } = await userWithPattern();
    await u.consent('analytics.behavioral').expect(201);
    await u.post(`/users/${partners[0]}/block`).expect(201);
    const res = await u.get('/analytics/me?refresh=true').expect(200);
    expect(res.body.conversationsConsidered).toBe(2);
    expect(res.body.excluded).toContainEqual({
      reason: 'blocked_or_reported',
      count: 1,
    });
  });

  it('offers the initiative reflection once, privately, and lets the user dismiss it', async () => {
    const { u } = await userWithPattern();
    await u.consent('analytics.behavioral').expect(201);
    await u.get('/coach/reflections').expect(403); // coach.private missing
    await u.consent('coach.private').expect(201);

    const res = await u.get('/coach/reflections').expect(200);
    expect(res.body.usesMessagePatterns).toBe(true);
    const keys = res.body.items.map(
      (i: { templateKey: string }) => i.templateKey,
    );
    expect(keys).toEqual(['metric.initiative']);
    expect(res.body.items[0].text).toContain('shared initiative');
    expect(res.body.unavailable.map((x: { key: string }) => x.key)).toEqual([
      'content.support_given',
      'content.support_sought',
    ]);

    // Not duplicated on the next visit.
    const again = await u.get('/coach/reflections').expect(200);
    expect(again.body.items).toHaveLength(1);

    const other = synthUser(app);
    await other.consent('coach.private').expect(201);
    await other
      .post(`/coach/reflections/${res.body.items[0].id}/dismiss`)
      .expect(404);

    await u
      .post(`/coach/reflections/${res.body.items[0].id}/dismiss`)
      .expect(204);
    const after = await u.get('/coach/reflections').expect(200);
    expect(after.body.items).toHaveLength(0);
  });

  it('does not use message patterns without analytics.behavioral consent', async () => {
    const { u } = await userWithPattern();
    await u.consent('coach.private').expect(201);
    const res = await u.get('/coach/reflections').expect(200);
    expect(res.body.usesMessagePatterns).toBe(false);
    expect(res.body.items).toEqual([]);
  });

  it('treats repeated low-energy check-ins as a pattern, but not a single one', async () => {
    const u = synthUser(app);
    await u.consent('coach.private').expect(201);
    await u.post('/growth/checkins', { energy: 1 }).expect(201);
    expect((await u.get('/coach/reflections').expect(200)).body.items).toEqual(
      [],
    );
    await u.post('/growth/checkins', { energy: 2 }).expect(201);
    const res = await u.get('/coach/reflections').expect(200);
    expect(
      res.body.items.map((i: { templateKey: string }) => i.templateKey),
    ).toEqual(['checkin.low_energy']);
  });

  it('deletes observations, metrics and derived reflections on withdrawal', async () => {
    const { u } = await userWithPattern();
    await u.consent('analytics.behavioral').expect(201);
    await u.consent('coach.private').expect(201);
    await u.get('/coach/reflections').expect(200);
    await u.del('/consent/analytics.behavioral').expect(200);

    for (const table of ['behavioral_observations', 'reciprocity_metrics']) {
      const rows: unknown[] = await ds.query(
        `SELECT 1 FROM ${table} WHERE "userId" = $1`,
        [u.id],
      );
      expect(rows).toHaveLength(0);
    }
    const insights: unknown[] = await ds.query(
      `SELECT 1 FROM coaching_insights WHERE "userId" = $1 AND "templateKey" LIKE 'metric.%'`,
      [u.id],
    );
    expect(insights).toHaveLength(0);
    await u.get('/analytics/me').expect(403);
  });

  it('leaves the existing coach chat unchanged', async () => {
    const u = synthUser(app);
    const res = await u
      .post('/coach', { prompt: 'first date ideas' })
      .expect(201);
    expect(typeof res.body.advice).toBe('string');
  });
});

describe('Relationship analytics with flags off (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createApp('');
  });
  afterAll(async () => {
    delete process.env.FEATURE_FLAGS;
    await app.close();
  });

  it('returns 404 for analytics and reflections', async () => {
    const u = synthUser(app);
    await u.consent('analytics.behavioral').expect(201);
    await u.consent('coach.private').expect(201);
    await u.get('/analytics/me').expect(404);
    await u.get('/coach/reflections').expect(404);
  });
});
