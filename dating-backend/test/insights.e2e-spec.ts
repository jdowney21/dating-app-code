import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { createApp, synthUser } from './helpers/app';

type User = ReturnType<typeof synthUser>;

async function declare(u: User) {
  await u.consent('matching.personalization').expect(201);
  await u
    .put('/preferences', {
      preferences: [
        {
          dimensionKey: 'communication_style',
          value: 'intentional',
          importance: 'important',
        },
      ],
    })
    .expect(200);
}

describe('Profile insights, flag on for testing only (e2e)', () => {
  let app: INestApplication;
  let ds: DataSource;

  beforeAll(async () => {
    app = await createApp('readiness.assessment,insights.public');
    ds = app.get(DataSource);
  });
  afterAll(async () => {
    delete process.env.FEATURE_FLAGS;
    await app.close();
  });

  it('needs explicit opt-in to preview or publish', async () => {
    const u = synthUser(app);
    await u.get('/insights/me/preview').expect(403);
    await u.post('/insights/me/publish', { keys: [] }).expect(403);
  });

  it('shows indicators to the owner before anything is public', async () => {
    const u = synthUser(app);
    const viewer = synthUser(app);
    await declare(u);
    await u.consent('insights.public').expect(201);

    const preview = await u.get('/insights/me/preview').expect(200);
    const intentional = preview.body.indicators.find(
      (i: { key: string }) => i.key === 'prefers_intentional_communication',
    );
    expect(intentional).toMatchObject({
      eligible: true,
      state: 'not_published',
      source: 'declared',
    });
    expect(preview.body.unavailable[0].key).toBe('follows_through_plans');

    // Opted in, but nothing is published yet.
    expect(
      (await viewer.get(`/insights/${u.id}`).expect(200)).body.indicators,
    ).toEqual([]);
  });

  it('publishes only eligible indicators, and others see only label + source', async () => {
    const u = synthUser(app);
    const viewer = synthUser(app);
    await declare(u);
    await u.consent('insights.public').expect(201);

    await u
      .post('/insights/me/publish', { keys: ['values_independent_interests'] })
      .expect(400);
    await u.post('/insights/me/publish', { keys: ['made_up'] }).expect(400);
    await u
      .post('/insights/me/publish', {
        keys: ['prefers_intentional_communication'],
      })
      .expect(201);

    const pub = await viewer.get(`/insights/${u.id}`).expect(200);
    expect(pub.body.indicators).toEqual([
      {
        key: 'prefers_intentional_communication',
        label: 'Prefers intentional communication',
        source: 'declared',
      },
    ]);
  });

  it('removes an indicator when it stops applying', async () => {
    const u = synthUser(app);
    const viewer = synthUser(app);
    await declare(u);
    await u.consent('insights.public').expect(201);
    await u
      .post('/insights/me/publish', {
        keys: ['prefers_intentional_communication'],
      })
      .expect(201);
    await u
      .put('/preferences', {
        preferences: [
          {
            dimensionKey: 'communication_style',
            value: 'mix',
            importance: 'flexible',
          },
        ],
      })
      .expect(200);
    expect(
      (await viewer.get(`/insights/${u.id}`).expect(200)).body.indicators,
    ).toEqual([]);
  });

  it('supports hide, appeal (hidden immediately, encrypted) and removal', async () => {
    const u = synthUser(app);
    const viewer = synthUser(app);
    await declare(u);
    await u.consent('insights.public').expect(201);
    const keys = ['prefers_intentional_communication'];
    await u.post('/insights/me/publish', { keys }).expect(201);

    await u.post('/insights/me/hide', { key: keys[0] }).expect(201);
    expect(
      (await viewer.get(`/insights/${u.id}`).expect(200)).body.indicators,
    ).toEqual([]);

    await u.post('/insights/me/publish', { keys }).expect(201);
    expect(
      (await viewer.get(`/insights/${u.id}`).expect(200)).body.indicators,
    ).toHaveLength(1);

    await u
      .post('/insights/me/appeal', {
        key: keys[0],
        message: 'This is out of date',
      })
      .expect(201);
    expect(
      (await viewer.get(`/insights/${u.id}`).expect(200)).body.indicators,
    ).toEqual([]);
    const appeals: { messageCiphertext: string }[] = await ds.query(
      'SELECT "messageCiphertext" FROM insight_appeals WHERE "userId" = $1',
      [u.id],
    );
    expect(appeals[0].messageCiphertext).not.toContain('out of date');

    await u.del('/insights/me').expect(204);
    const rows: unknown[] = await ds.query(
      'SELECT 1 FROM profile_insights WHERE "userId" = $1 UNION ALL SELECT 1 FROM insight_appeals WHERE "userId" = $1',
      [u.id],
    );
    expect(rows).toHaveLength(0);
  });

  it('hides everything when consent is withdrawn, and from blocked people', async () => {
    const u = synthUser(app);
    const viewer = synthUser(app);
    await declare(u);
    await u.consent('insights.public').expect(201);
    await u
      .post('/insights/me/publish', {
        keys: ['prefers_intentional_communication'],
      })
      .expect(201);

    await u.post(`/users/${viewer.id}/block`).expect(201);
    expect(
      (await viewer.get(`/insights/${u.id}`).expect(200)).body.indicators,
    ).toEqual([]);

    await u.del('/consent/insights.public').expect(200);
    const rows: unknown[] = await ds.query(
      'SELECT 1 FROM profile_insights WHERE "userId" = $1',
      [u.id],
    );
    expect(rows).toHaveLength(0);
  });

  it('never exposes counts, metrics or explanations publicly', async () => {
    const u = synthUser(app);
    const viewer = synthUser(app);
    await declare(u);
    await u.consent('insights.public').expect(201);
    await u
      .post('/insights/me/publish', {
        keys: ['prefers_intentional_communication'],
      })
      .expect(201);
    const body = JSON.stringify(
      (await viewer.get(`/insights/${u.id}`).expect(200)).body,
    );
    expect(body).not.toMatch(/explanation|sampleSize|value|score|metric/i);
  });
});

describe('Profile insights with flag off (default) (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createApp('');
  });
  afterAll(async () => {
    delete process.env.FEATURE_FLAGS;
    await app.close();
  });

  it('returns 404 for all routes', async () => {
    const u = synthUser(app);
    await u.consent('insights.public').expect(201);
    await u.get('/insights/me/preview').expect(404);
    await u.get(`/insights/${u.id}`).expect(404);
  });
});
