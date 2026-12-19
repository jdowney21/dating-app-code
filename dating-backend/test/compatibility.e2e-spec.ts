import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { createApp, expectSameFeed, synthUser } from './helpers/app';

type User = ReturnType<typeof synthUser>;

async function withVideo(ds: DataSource, u: User) {
  await ds.query(
    'INSERT INTO video ("userId", url, "thumbnailUrl", caption) VALUES ($1, $2, $3, $4)',
    [
      u.id,
      'https://example.invalid/v.mp4',
      'https://example.invalid/t.jpg',
      'synthetic',
    ],
  );
}

async function sharePrefs(
  u: User,
  prefs: { dimensionKey: string; value: string; importance: string }[],
) {
  await u.consent('matching.personalization').expect(201);
  await u.put('/preferences', { preferences: prefs }).expect(200);
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function waitForRows(ds: DataSource, viewerId: string) {
  for (let i = 0; i < 40; i++) {
    const rows: { candidateId: string; summary: Record<string, number> }[] =
      await ds.query(
        'SELECT "candidateId", summary FROM compatibility_shadow WHERE "viewerId" = $1',
        [viewerId],
      );
    if (rows.length) return rows;
    await wait(50);
  }
  return [];
}

const SHADOW_ON = 'readiness.assessment,compatibility.shadow';

describe('Compatibility in shadow mode (e2e)', () => {
  let shadowApp: INestApplication;
  let ds: DataSource;

  beforeAll(async () => {
    shadowApp = await createApp(SHADOW_ON);
    ds = shadowApp.get(DataSource);
  });
  afterEach(() => {
    process.env.FEATURE_FLAGS = SHADOW_ON;
  });
  afterAll(async () => {
    delete process.env.FEATURE_FLAGS;
    await shadowApp.close();
  });

  it('returns an identical feed with shadow mode on and off, and only logs counts', async () => {
    const viewer = synthUser(shadowApp);
    const candidate = synthUser(shadowApp);
    await withVideo(ds, candidate);
    await sharePrefs(viewer, [
      {
        dimensionKey: 'relationship_intent',
        value: 'long_term',
        importance: 'dealbreaker',
      },
    ]);
    await sharePrefs(candidate, [
      {
        dimensionKey: 'relationship_intent',
        value: 'casual',
        importance: 'important',
      },
    ]);

    // Flags are read per request, so the same app serves both runs.
    process.env.FEATURE_FLAGS = 'readiness.assessment';
    const off = await viewer.get('/videos').expect(200);
    await wait(300);
    expect(
      await ds.query(
        'SELECT 1 FROM compatibility_shadow WHERE "viewerId" = $1',
        [viewer.id],
      ),
    ).toHaveLength(0);
    process.env.FEATURE_FLAGS = SHADOW_ON;
    const on = await viewer.get('/videos').expect(200);
    expectSameFeed(off.body, on.body);
    // A must-have difference never hides the candidate.
    expect(
      on.body.some((v: { userId: string }) => v.userId === candidate.id),
    ).toBe(true);

    const rows = await waitForRows(ds, viewer.id);
    const row = rows.find((r) => r.candidateId === candidate.id)!;
    expect(row.summary.mustHaveDiffers).toBe(1);
    expect(JSON.stringify(rows)).not.toMatch(/long_term|casual|explanation/);
  });

  it('does not log people who have not shared preferences', async () => {
    const viewer = synthUser(shadowApp);
    const candidate = synthUser(shadowApp);
    await withVideo(ds, candidate);
    await sharePrefs(viewer, []);
    await viewer.get('/videos').expect(200);
    await wait(300);
    const rows: { candidateId: string }[] = await ds.query(
      'SELECT "candidateId" FROM compatibility_shadow WHERE "viewerId" = $1',
      [viewer.id],
    );
    expect(rows.find((r) => r.candidateId === candidate.id)).toBeUndefined();
  });

  it('deletes shadow rows when either person withdraws consent', async () => {
    const viewer = synthUser(shadowApp);
    const candidate = synthUser(shadowApp);
    await withVideo(ds, candidate);
    await sharePrefs(viewer, []);
    await sharePrefs(candidate, []);
    await viewer.get('/videos').expect(200);
    expect((await waitForRows(ds, viewer.id)).length).toBeGreaterThan(0);
    await candidate.del('/consent/matching.personalization').expect(200);
    const rows: unknown[] = await ds.query(
      'SELECT 1 FROM compatibility_shadow WHERE "candidateId" = $1',
      [candidate.id],
    );
    expect(rows).toHaveLength(0);
  });

  it('keeps the visible comparison endpoint off (404)', async () => {
    const viewer = synthUser(shadowApp);
    const other = synthUser(shadowApp);
    await sharePrefs(viewer, []);
    await viewer.get(`/compatibility/${other.id}`).expect(404);
  });
});

describe('Visible compatibility, flag on for testing only (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createApp('readiness.assessment,compatibility.visible');
  });
  afterAll(async () => {
    delete process.env.FEATURE_FLAGS;
    await app.close();
  });

  it('explains per dimension when both people shared, without a score', async () => {
    const a = synthUser(app);
    const b = synthUser(app);
    await sharePrefs(a, [
      {
        dimensionKey: 'communication_style',
        value: 'intentional',
        importance: 'important',
      },
    ]);
    await sharePrefs(b, [
      {
        dimensionKey: 'communication_style',
        value: 'intentional',
        importance: 'flexible',
      },
    ]);
    const res = await a.get(`/compatibility/${b.id}`).expect(200);
    expect(res.body.status).toBe('available');
    const d = res.body.dimensions.find(
      (x: { dimension: string }) => x.dimension === 'communication_style',
    );
    expect(d.status).toBe('aligned');
    expect(JSON.stringify(res.body)).not.toMatch(/"score"|percent/i);
  });

  it('is unavailable unless both people shared, without saying who did not', async () => {
    const a = synthUser(app);
    const b = synthUser(app);
    await sharePrefs(a, []);
    const res = await a.get(`/compatibility/${b.id}`).expect(200);
    expect(res.body.status).toBe('unavailable');
    expect(res.body.dimensions).toEqual([]);
  });

  it('requires the viewer to have shared, and a valid id', async () => {
    const a = synthUser(app);
    const b = synthUser(app);
    await a.get(`/compatibility/${b.id}`).expect(403);
    await sharePrefs(a, []);
    await a.get('/compatibility/not-a-uuid').expect(400);
  });
});
