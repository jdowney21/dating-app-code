import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { createApp, synthUser } from './helpers/app';

describe('Relationship readiness (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp('readiness.assessment');
  });
  afterAll(async () => {
    delete process.env.FEATURE_FLAGS;
    await app.close();
  });

  it('exposes flags, with experimental features off unless enabled', async () => {
    const u = synthUser(app);
    const res = await u.get('/config/flags').expect(200);
    expect(res.body['readiness.assessment']).toBe(true);
    expect(res.body['insights.public']).toBe(false);
    expect(res.body['compatibility.visible']).toBe(false);
  });

  it('lists all consent purposes as not granted by default', async () => {
    const u = synthUser(app);
    const res = await u.get('/consent').expect(200);
    expect(res.body.length).toBe(6);
    expect(res.body.every((c: { granted: boolean }) => !c.granted)).toBe(true);
  });

  it('refuses to enable conversation content analysis (not available yet)', async () => {
    const u = synthUser(app);
    const res = await u.consent('analytics.content');
    const row = res.body.find(
      (c: { purpose: string }) => c.purpose === 'analytics.content',
    );
    expect(row.granted).toBe(false);
  });

  it('serves 45 questions without consent, but needs consent to store answers', async () => {
    const u = synthUser(app);
    const qs = await u.get('/readiness/questions').expect(200);
    expect(qs.body.length).toBe(45);
    const denied = await u.post('/readiness/assessments').expect(403);
    expect(denied.body.code ?? denied.body.message?.code).toBeDefined();
  });

  it('saves, skips, completes and summarises an assessment, with reflections encrypted at rest', async () => {
    const u = synthUser(app);
    await u.consent('readiness.assessment').expect(201);
    const a = (await u.post('/readiness/assessments').expect(201)).body;
    await u
      .put(`/readiness/assessments/${a.id}/responses/sup-01`, {
        optionIds: ['a', 'f'],
      })
      .expect(200);
    await u
      .put(`/readiness/assessments/${a.id}/responses/sup-02`, { skipped: true })
      .expect(200);
    await u
      .put(`/readiness/assessments/${a.id}/responses/sup-03`, {
        reflection: 'My sister and long walks',
      })
      .expect(200);

    // validation: unknown option, multiple options on single-choice, unknown fields
    await u
      .put(`/readiness/assessments/${a.id}/responses/rec-01`, {
        optionIds: ['zz'],
      })
      .expect(400);
    await u
      .put(`/readiness/assessments/${a.id}/responses/rec-01`, {
        optionIds: ['a', 'b'],
      })
      .expect(400);
    await u
      .put(`/readiness/assessments/${a.id}/responses/rec-01`, {
        optionIds: ['a'],
        score: 5,
      })
      .expect(400);

    const got = (await u.get(`/readiness/assessments/${a.id}`).expect(200))
      .body;
    expect(
      got.responses.find(
        (r: { questionKey: string }) => r.questionKey === 'sup-03',
      ).reflection,
    ).toBe('My sister and long walks');

    const ds = app.get(DataSource);
    const raw = await ds.query(
      `select "reflectionCiphertext" from assessment_responses where "assessmentId" = $1 and "questionKey" = 'sup-03'`,
      [a.id],
    );
    expect(raw[0].reflectionCiphertext).toMatch(/^v1:/);
    expect(raw[0].reflectionCiphertext).not.toContain('sister');

    await u.post(`/readiness/assessments/${a.id}/complete`).expect(201);
    const summary = (await u.get('/readiness/summary').expect(200)).body;
    const sup = summary.categories.find(
      (c: { category: string }) => c.category === 'support_network',
    );
    expect(sup.answered).toBe(2);
    expect(sup.skipped).toBe(1);
    expect(JSON.stringify(summary)).not.toMatch(/"score"|"rank"/);

    // correction after completion is recorded
    const corrected = (
      await u
        .put(`/readiness/assessments/${a.id}/responses/sup-01`, {
          optionIds: ['b'],
        })
        .expect(200)
    ).body;
    expect(
      corrected.responses.find(
        (r: { questionKey: string }) => r.questionKey === 'sup-01',
      ).correctedAt,
    ).toBeTruthy();

    // reassessment starts a new one and history shows both
    await u.post('/readiness/assessments').expect(201);
    const s2 = (await u.get('/readiness/summary').expect(200)).body;
    expect(s2.history.length).toBe(2);
  });

  it('never lets one user read or change another user’s assessment', async () => {
    const a = synthUser(app);
    const b = synthUser(app);
    await a.consent('readiness.assessment');
    await b.consent('readiness.assessment');
    const asmt = (await a.post('/readiness/assessments').expect(201)).body;
    await a.put(`/readiness/assessments/${asmt.id}/responses/rec-03`, {
      reflection: 'private to A',
    });

    await b.get(`/readiness/assessments/${asmt.id}`).expect(404);
    await b
      .put(`/readiness/assessments/${asmt.id}/responses/rec-01`, {
        optionIds: ['a'],
      })
      .expect(404);
    await b.post(`/readiness/assessments/${asmt.id}/complete`).expect(404);
    await b.del(`/readiness/assessments/${asmt.id}`).expect(404);
    const bSummary = (await b.get('/readiness/summary').expect(200)).body;
    expect(JSON.stringify(bSummary)).not.toContain(asmt.id);
    expect(JSON.stringify(bSummary)).not.toContain('private to A');
  });

  it('deletes all assessment data when consent is withdrawn', async () => {
    const u = synthUser(app);
    await u.consent('readiness.assessment');
    const a = (await u.post('/readiness/assessments').expect(201)).body;
    await u.put(`/readiness/assessments/${a.id}/responses/rec-01`, {
      optionIds: ['a'],
    });
    await u.del('/consent/readiness.assessment').expect(200);

    const ds = app.get(DataSource);
    const [{ count: aCount }] = await ds.query(
      `select count(*)::int as count from relationship_assessments where "userId" = $1`,
      [u.id],
    );
    const [{ count: rCount }] = await ds.query(
      `select count(*)::int as count from assessment_responses where "userId" = $1`,
      [u.id],
    );
    expect(aCount).toBe(0);
    expect(rCount).toBe(0);
    await u.get('/readiness/summary').expect(403);

    const audit = await ds.query(
      `select action from analytics_audit_events where "userId" = $1 order by "createdAt"`,
      [u.id],
    );
    expect(audit.map((r: { action: string }) => r.action)).toEqual(
      expect.arrayContaining([
        'consent.granted',
        'consent.withdrawn',
        'consent.derived_data_deleted',
      ]),
    );
  });

  it('validates relationship preferences and keeps them per user', async () => {
    const a = synthUser(app);
    const b = synthUser(app);
    const dims = (await a.get('/preferences/dimensions').expect(200)).body;
    expect(dims.length).toBe(10);
    await a.put('/preferences', { preferences: [] }).expect(403); // needs consent
    await a.consent('matching.personalization');
    await a
      .put('/preferences', {
        preferences: [
          {
            dimensionKey: 'independence',
            value: 'nope',
            importance: 'important',
          },
        ],
      })
      .expect(400);
    await a
      .put('/preferences', {
        preferences: [
          {
            dimensionKey: 'independence',
            value: 'high',
            importance: 'dealbreaker',
          },
        ],
      })
      .expect(200);
    await b.consent('matching.personalization');
    expect((await b.get('/preferences').expect(200)).body).toEqual([]);
    expect((await a.get('/preferences').expect(200)).body).toHaveLength(1);
  });
});

describe('Relationship readiness with flags off (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createApp('');
  });
  afterAll(async () => {
    delete process.env.FEATURE_FLAGS;
    await app.close();
  });

  it('answers 404 for every readiness route while the flag is off', async () => {
    const u = synthUser(app);
    await u.get('/readiness/questions').expect(404);
    await u.post('/readiness/assessments').expect(404);
    await u.get('/preferences/dimensions').expect(404);
  });
});
