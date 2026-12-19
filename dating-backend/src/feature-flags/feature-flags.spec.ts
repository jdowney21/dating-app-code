import { parseFlagOverrides } from './feature-flags.service';
import { FEATURE_FLAG_KEYS } from './feature-flag.registry';

describe('feature flags', () => {
  it('parses env overrides', () => {
    expect(parseFlagOverrides('a, b,-c')).toEqual({
      a: true,
      b: true,
      c: false,
    });
    expect(parseFlagOverrides(undefined)).toEqual({});
  });

  it('registers every relationship-readiness capability', () => {
    expect(FEATURE_FLAG_KEYS).toEqual(
      expect.arrayContaining([
        'readiness.assessment',
        'compatibility.shadow',
        'insights.public',
      ]),
    );
  });
});
