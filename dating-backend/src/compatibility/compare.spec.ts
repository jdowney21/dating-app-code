import { comparePreferences, DeclaredPreference } from './compare';
import { checkLanguage } from '../coach/language-guard';
import { COMPATIBILITY_DIMENSIONS } from '../preferences/dimensions';

const p = (
  dimensionKey: string,
  value: string,
  importance: DeclaredPreference['importance'] = 'important',
): DeclaredPreference => ({ dimensionKey, value, importance });

const dim = (r: ReturnType<typeof comparePreferences>, key: string) =>
  r.dimensions.find((d) => d.dimension === key)!;

describe('comparePreferences', () => {
  it('covers every dimension and gives no overall score', () => {
    const r = comparePreferences([], []);
    expect(r.dimensions).toHaveLength(COMPATIBILITY_DIMENSIONS.length);
    expect(r.summary.unknown).toBe(COMPATIBILITY_DIMENSIONS.length);
    expect(Object.keys(r.summary)).not.toContain('score');
    expect(JSON.stringify(r)).not.toMatch(/score|percent|rank/i);
  });

  it('marks identical answers aligned with a shared explanation', () => {
    const r = comparePreferences(
      [p('communication_style', 'intentional')],
      [p('communication_style', 'intentional')],
    );
    const d = dim(r, 'communication_style');
    expect(d.status).toBe('aligned');
    expect(d.explanation).toMatch(/^You both /);
  });

  it('treats neighbouring or flexible answers as close', () => {
    expect(
      dim(
        comparePreferences(
          [p('independence', 'high')],
          [p('independence', 'balanced')],
        ),
        'independence',
      ).status,
    ).toBe('close');
    expect(
      dim(
        comparePreferences(
          [p('communication_frequency', 'flexible')],
          [p('communication_frequency', 'daily')],
        ),
        'communication_frequency',
      ).status,
    ).toBe('close');
  });

  it('explains must-have differences without any suppression flag', () => {
    const r = comparePreferences(
      [p('relationship_intent', 'long_term', 'dealbreaker')],
      [p('relationship_intent', 'casual')],
    );
    const d = dim(r, 'relationship_intent');
    expect(d.status).toBe('different');
    expect(d.mustHaveDiffers).toBe(true);
    expect(r.summary.mustHaveDiffers).toBe(1);
    expect(Object.keys(d)).not.toEqual(
      expect.arrayContaining(['hide', 'suppress', 'exclude']),
    );
  });

  it('produces the explanation examples from the product spec', () => {
    const r = comparePreferences(
      [
        p('independence', 'high'),
        p('communication_frequency', 'daily'),
        p('personal_space', 'lots'),
      ],
      [
        p('independence', 'high'),
        p('communication_frequency', 'daily'),
        p('personal_space', 'little'),
      ],
    );
    expect(dim(r, 'independence').explanation).toContain(
      'You both value maintaining independent hobbies',
    );
    expect(dim(r, 'communication_frequency').explanation).toBe(
      'You both prefer consistent communication throughout the week.',
    );
    expect(dim(r, 'personal_space').explanation).toBe(
      'You have different expectations around personal space. This may be worth discussing.',
    );
  });

  it('only one side answering is unknown, not different', () => {
    const r = comparePreferences([p('conflict_style', 'talk_now')], []);
    expect(dim(r, 'conflict_style').status).toBe('unknown');
  });

  it('is symmetric', () => {
    const a = [
      p('social_lifestyle', 'homebody'),
      p('conflict_style', 'written'),
    ];
    const b = [
      p('social_lifestyle', 'social'),
      p('conflict_style', 'talk_now'),
    ];
    expect(comparePreferences(a, b).summary).toEqual(
      comparePreferences(b, a).summary,
    );
  });

  it('uses only guard-approved language in every explanation', () => {
    for (const d of COMPATIBILITY_DIMENSIONS) {
      for (const o1 of d.options) {
        for (const o2 of d.options) {
          const r = comparePreferences(
            [p(d.key, o1.value, 'dealbreaker')],
            [p(d.key, o2.value)],
          );
          expect(checkLanguage(dim(r, d.key).explanation).ok).toBe(true);
        }
      }
    }
  });
});
