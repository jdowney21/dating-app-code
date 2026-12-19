import { REFLECTION_TEMPLATES } from './reflection-templates';
import { selectReflections } from './select-reflections';
import { checkLanguage } from './language-guard';
import { Metric } from '../relationship-analytics/metrics';

const metric = (key: string, bucket: string, status = 'available'): Metric =>
  ({
    key,
    title: key,
    status,
    value: 0.8,
    bucket,
    sampleSize: 12,
    confidence: 'medium',
    basis: '',
    provisional: true,
  }) as Metric;

const NOW = new Date('2026-12-01T00:00:00Z');
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86400_000);

describe('reflection templates', () => {
  it('include the four example reflections from the product spec', () => {
    const texts = REFLECTION_TEMPLATES.map((t) => t.text).join('\n');
    expect(texts).toContain('How important is shared initiative to you?');
    expect(texts).toContain(
      'Do you feel that your own experiences are receiving similar attention?',
    );
    expect(texts).toContain("asking how they're doing, too");
    expect(texts).toContain("respecting someone else's availability");
  });

  it('all pass the language guard and use no gendered words', () => {
    for (const t of REFLECTION_TEMPLATES) {
      expect(checkLanguage(t.text)).toEqual({ ok: true, hits: [] });
      expect(checkLanguage(t.why).ok).toBe(true);
      expect(t.text.toLowerCase()).not.toMatch(
        /\b(he|she|him|her|his|hers|man|woman|men|women|girl|guy)\b/,
      );
    }
  });
});

describe('selectReflections', () => {
  it('suggests nothing without sustained data', () => {
    expect(
      selectReflections({
        metrics: [
          metric('initiation_balance', 'mostly_you', 'insufficient_data'),
        ],
        previousInitiationBucket: null,
        checkins: [{ energy: 1, createdAt: daysAgo(1) }],
        now: NOW,
      }),
    ).toEqual([]);
  });

  it('suggests the initiative reflection for a sustained lean', () => {
    const r = selectReflections({
      metrics: [metric('initiation_balance', 'mostly_you')],
      previousInitiationBucket: null,
      checkins: [],
      now: NOW,
    });
    expect(r.map((c) => c.templateKey)).toEqual(['metric.initiative']);
  });

  it('recognises a positive change', () => {
    const r = selectReflections({
      metrics: [metric('initiation_balance', 'shared')],
      previousInitiationBucket: 'mostly_you',
      checkins: [],
      now: NOW,
    });
    expect(r.map((c) => c.templateKey)).toEqual(['change.initiative_shared']);
  });

  it('treats one low-energy check-in as temporary, two as a pattern', () => {
    const one = selectReflections({
      metrics: null,
      previousInitiationBucket: null,
      checkins: [{ energy: 1, createdAt: daysAgo(1) }],
      now: NOW,
    });
    expect(one).toEqual([]);
    const two = selectReflections({
      metrics: null,
      previousInitiationBucket: null,
      checkins: [
        { energy: 1, createdAt: daysAgo(1) },
        { energy: 2, createdAt: daysAgo(5) },
      ],
      now: NOW,
    });
    expect(two.map((c) => c.templateKey)).toEqual(['checkin.low_energy']);
  });

  it('never selects content-based reflections', () => {
    const r = selectReflections({
      metrics: [
        metric('initiation_balance', 'mostly_you'),
        metric('pace_vs_preference', 'different:less_often'),
        metric('support_balance', 'x'),
      ],
      previousInitiationBucket: null,
      checkins: [],
      now: NOW,
    });
    expect(r.some((c) => c.templateKey.startsWith('content.'))).toBe(false);
  });

  it('keeps basis facts free of message text', () => {
    const r = selectReflections({
      metrics: [metric('pace_vs_preference', 'different:daily')],
      previousInitiationBucket: null,
      checkins: [],
      now: NOW,
    });
    for (const c of r)
      for (const b of c.basis) expect(String(b.value).length).toBeLessThan(40);
  });
});
