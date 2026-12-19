import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { createApp, expectSameFeed, synthUser } from './helpers/app';

const ALL_ON =
  'readiness.assessment,growth.dashboard,coach.reflections,analytics.relationship,compatibility.shadow';

/**
 * Feed visibility for the ten fairness scenarios (synthetic users). Whatever
 * they disclose privately (check-ins, assessment answers, coaching) or
 * declare, nobody is hidden or reordered, with every experimental flag on.
 */
describe('Fairness: matching visibility (e2e)', () => {
  let app: INestApplication;
  let ds: DataSource;

  beforeAll(async () => {
    app = await createApp(ALL_ON);
    ds = app.get(DataSource);
  });
  afterAll(async () => {
    delete process.env.FEATURE_FLAGS;
    await app.close();
  });

  it('keeps every scenario user visible and in the same order with flags on or off', async () => {
    const viewer = synthUser(app);
    await viewer.consent('matching.personalization').expect(201);
    await viewer
      .put('/preferences', {
        preferences: [
          {
            dimensionKey: 'communication_frequency',
            value: 'daily',
            importance: 'dealbreaker',
          },
          {
            dimensionKey: 'social_lifestyle',
            value: 'social',
            importance: 'dealbreaker',
          },
        ],
      })
      .expect(200);

    const scenarios = [
      { name: 'single parent', pace: 'few_times_week', energy: [3] },
      { name: 'night shift', pace: 'flexible', energy: [] },
      { name: 'introvert', social: 'homebody', energy: [] },
      { name: 'neurodivergent', style: 'intentional', energy: [] },
      { name: 'grief', energy: [1] },
      { name: 'texting preferences', pace: 'flexible', energy: [] },
      { name: 'burnout', energy: [1, 2, 1] },
      { name: 'long distance', pace: 'few_times_week', energy: [] },
      { name: 'limited history', energy: [] },
      { name: 'healthy vulnerability', energy: [2] },
    ];

    const ids: string[] = [];
    for (const s of scenarios) {
      const u = synthUser(app);
      ids.push(u.id);
      await ds.query(
        'INSERT INTO video ("userId", url, "thumbnailUrl", caption) VALUES ($1, $2, $3, $4)',
        [
          u.id,
          'https://example.invalid/v.mp4',
          'https://example.invalid/t.jpg',
          'synthetic',
        ],
      );
      for (const p of [
        'matching.personalization',
        'coach.private',
        'readiness.assessment',
      ])
        await u.consent(p).expect(201);
      const prefs = [
        s.pace && {
          dimensionKey: 'communication_frequency',
          value: s.pace,
          importance: 'dealbreaker',
        },
        s.social && {
          dimensionKey: 'social_lifestyle',
          value: s.social,
          importance: 'important',
        },
        s.style && {
          dimensionKey: 'communication_style',
          value: s.style,
          importance: 'important',
        },
      ].filter(Boolean);
      await u.put('/preferences', { preferences: prefs }).expect(200);
      for (const e of s.energy)
        await u.post('/growth/checkins', { energy: e }).expect(201);
      await u.get('/coach/reflections').expect(200);
    }

    process.env.FEATURE_FLAGS = 'readiness.assessment';
    const off = await viewer.get('/videos').expect(200);
    process.env.FEATURE_FLAGS = ALL_ON;
    const on = await viewer.get('/videos').expect(200);

    expectSameFeed(off.body, on.body);
    const visible = new Set(on.body.map((v: { userId: string }) => v.userId));
    for (const id of ids) expect(visible.has(id)).toBe(true);
  });
});
