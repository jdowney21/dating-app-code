import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { createApp, synthUser } from './helpers/app';

describe('Growth dashboard (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp('readiness.assessment,growth.dashboard');
  });
  afterAll(async () => {
    delete process.env.FEATURE_FLAGS;
    await app.close();
  });

  it('shows consent_needed sections instead of data when nothing is granted', async () => {
    const u = synthUser(app);
    const res = await u.get('/growth/dashboard').expect(200);
    const s = res.body.sections;
    expect(s.assessment).toEqual({
      status: 'consent_needed',
      purpose: 'readiness.assessment',
    });
    expect(s.goals.status).toBe('consent_needed');
    expect(s.burnout.status).toBe('consent_needed');
    expect(JSON.stringify(res.body.sections)).not.toMatch(/score|rank|rating/i);
  });

  it('needs coach.private consent to store goals and check-ins', async () => {
    const u = synthUser(app);
    await u
      .post('/growth/goals', { title: 'Plan one date a week' })
      .expect(403);
    await u.post('/growth/checkins', { energy: 3 }).expect(403);
  });

  it('stores goals encrypted at rest and only for their owner', async () => {
    const a = synthUser(app);
    const b = synthUser(app);
    await a.consent('coach.private').expect(201);
    await b.consent('coach.private').expect(201);

    const goal = await a
      .post('/growth/goals', { title: 'Ask more follow-up questions' })
      .expect(201);
    expect(goal.body.title).toBe('Ask more follow-up questions');

    const ds = app.get(DataSource);
    const rows: { titleCiphertext: string }[] = await ds.query(
      'SELECT "titleCiphertext" FROM personal_growth_goals WHERE id = $1',
      [goal.body.id],
    );
    expect(rows[0].titleCiphertext).toMatch(/^v1:/);
    expect(rows[0].titleCiphertext).not.toContain('follow-up');

    await b
      .patch(`/growth/goals/${goal.body.id}`, { status: 'done' })
      .expect(404);
    await b.del(`/growth/goals/${goal.body.id}`).expect(404);
    expect((await b.get('/growth/goals').expect(200)).body).toEqual([]);

    const done = await a
      .patch(`/growth/goals/${goal.body.id}`, { status: 'done' })
      .expect(200);
    expect(done.body.status).toBe('done');

    await a.post('/growth/goals', { title: '' }).expect(400);
    await a.post('/growth/goals', { title: 'x', extra: 1 }).expect(400);
  });

  it('records burnout check-ins with validation and encrypted notes', async () => {
    const u = synthUser(app);
    await u.consent('coach.private').expect(201);
    await u.post('/growth/checkins', { energy: 9 }).expect(400);
    const c = await u
      .post('/growth/checkins', { energy: 2, note: 'Feeling tired of swiping' })
      .expect(201);
    expect(c.body.energy).toBe(2);

    const ds = app.get(DataSource);
    const rows: { noteCiphertext: string }[] = await ds.query(
      'SELECT "noteCiphertext" FROM burnout_checkins WHERE id = $1',
      [c.body.id],
    );
    expect(rows[0].noteCiphertext).not.toContain('swiping');

    const dash = await u.get('/growth/dashboard').expect(200);
    expect(dash.body.sections.burnout.status).not.toBe('consent_needed');
  });

  it('lets users hide dashboard sections and rejects unknown ones', async () => {
    const u = synthUser(app);
    await u
      .put('/growth/settings', { hiddenSections: ['history'] })
      .expect(200);
    const dash = await u.get('/growth/dashboard').expect(200);
    expect(dash.body.sections.history).toEqual({ status: 'hidden' });
    await u
      .put('/growth/settings', { hiddenSections: ['leaderboard'] })
      .expect(400);
  });

  it('reflects self-described assessment answers in the dashboard', async () => {
    const u = synthUser(app);
    await u.consent('readiness.assessment').expect(201);
    const qs = (await u.get('/readiness/questions').expect(200)).body as {
      questionKey: string;
      options: { id: string }[];
    }[];
    const started = await u.post('/readiness/assessments').expect(201);
    const q = qs.find((x) => x.options.length > 0)!;
    await u
      .put(
        `/readiness/assessments/${started.body.id}/responses/${q.questionKey}`,
        {
          optionIds: [q.options[0].id],
        },
      )
      .expect(200);
    const dash = await u.get('/growth/dashboard').expect(200);
    expect(dash.body.sections.assessment.progress.answered).toBe(1);
    expect(Array.isArray(dash.body.sections.growth.notYetExplored)).toBe(true);
  });

  it('deletes goals and check-ins when coach.private consent is withdrawn', async () => {
    const u = synthUser(app);
    await u.consent('coach.private').expect(201);
    await u.post('/growth/goals', { title: 'Rest this weekend' }).expect(201);
    await u.post('/growth/checkins', { energy: 4 }).expect(201);
    await u.del('/consent/coach.private').expect(200);

    const ds = app.get(DataSource);
    const goals: unknown[] = await ds.query(
      'SELECT id FROM personal_growth_goals WHERE "userId" = $1',
      [u.id],
    );
    const checkins: unknown[] = await ds.query(
      'SELECT id FROM burnout_checkins WHERE "userId" = $1',
      [u.id],
    );
    expect(goals).toHaveLength(0);
    expect(checkins).toHaveLength(0);
  });
});

describe('Growth dashboard with flag off (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createApp('');
  });
  afterAll(async () => {
    delete process.env.FEATURE_FLAGS;
    await app.close();
  });

  it('returns 404 for every growth route', async () => {
    const u = synthUser(app);
    await u.get('/growth/dashboard').expect(404);
    await u.post('/growth/goals', { title: 'x' }).expect(404);
  });
});
