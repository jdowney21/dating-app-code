import { INDICATORS, evaluateIndicators } from './indicators';
import { checkLanguage } from '../coach/language-guard';

const m = (metricKey: string, bucket: string | null, value: number | null) => ({
  metricKey,
  status: 'available',
  bucket,
  value,
});

describe('profile indicators', () => {
  it('are all positive or neutral and pass the language guard', () => {
    for (const i of INDICATORS) {
      expect(checkLanguage(i.label).ok).toBe(true);
      expect(checkLanguage(i.explanation).ok).toBe(true);
      expect(i.label.toLowerCase()).not.toMatch(
        /\b(rarely|never|low|poor|bad|slow|doesn't|does not|unresponsive|ghost)/,
      );
    }
  });

  it('separates declared preferences from activity', () => {
    const sources = new Set(INDICATORS.map((i) => i.source));
    expect(sources).toEqual(new Set(['declared', 'activity']));
  });

  it('uses declared preferences only for declared indicators', () => {
    const r = evaluateIndicators({
      preferences: [
        { dimensionKey: 'communication_style', value: 'intentional' },
        { dimensionKey: 'independence', value: 'high' },
      ],
      metrics: null,
    });
    const on = r.filter((i) => i.eligible).map((i) => i.key);
    expect(on).toEqual([
      'prefers_intentional_communication',
      'values_independent_interests',
    ]);
  });

  it('offers no activity indicators without activity consent', () => {
    const r = evaluateIndicators({ preferences: [], metrics: null });
    expect(r.filter((i) => i.eligible)).toEqual([]);
  });

  it('shows a neutral "still getting started" with insufficient history', () => {
    const r = evaluateIndicators({
      preferences: [],
      metrics: [
        {
          metricKey: 'initiation_balance',
          status: 'insufficient_data',
          bucket: null,
          value: null,
        },
      ],
    });
    expect(r.filter((i) => i.eligible).map((i) => i.key)).toEqual(['new_here']);
  });

  it('uses sustained activity metrics for activity indicators', () => {
    const r = evaluateIndicators({
      preferences: [],
      metrics: [
        m('initiation_balance', 'shared', 0.5),
        m('replies_sent', 'usually', 0.9),
      ],
    });
    expect(r.filter((i) => i.eligible).map((i) => i.key)).toEqual([
      'initiates_conversations',
      'reciprocal_engagement',
    ]);
  });

  it('shows nothing (not a negative) when activity does not fit', () => {
    const r = evaluateIndicators({
      preferences: [],
      metrics: [
        m('initiation_balance', 'mostly_them', 0.1),
        m('replies_sent', 'often_not', 0.2),
      ],
    });
    expect(r.filter((i) => i.eligible)).toEqual([]);
  });
});
