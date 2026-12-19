import { diffSummaries, summarizeAssessment } from './readiness-summary';
import { QUESTION_BANK } from './question-bank';

const questions = QUESTION_BANK.map((q) => ({
  questionKey: q.id,
  category: q.category,
  format: q.format,
  options: q.options,
}));

describe('readiness summary', () => {
  it('reports not_started for an empty assessment, with no scores anywhere', () => {
    const s = summarizeAssessment(questions, []);
    expect(s.every((c) => c.sufficiency === 'not_started')).toBe(true);
    expect(JSON.stringify(s)).not.toMatch(/score|rank|percentile/i);
  });

  it('turns answers into self-described statements and counts skips', () => {
    const s = summarizeAssessment(questions, [
      {
        questionKey: 'sup-01',
        optionIds: ['f'],
        hasReflection: false,
        skipped: false,
      },
      {
        questionKey: 'sup-02',
        optionIds: ['d'],
        hasReflection: false,
        skipped: false,
      },
      {
        questionKey: 'sup-03',
        optionIds: [],
        hasReflection: false,
        skipped: true,
      },
    ]);
    const sup = s.find((c) => c.category === 'support_network')!;
    expect(sup.answered).toBe(2);
    expect(sup.skipped).toBe(1);
    expect(sup.sufficiency).toBe('explored');
    expect(sup.selfDescribed).toContain('A small circle suits you.');
    expect(sup.growthInvitations).toHaveLength(0); // a small circle is not a growth area
  });

  it('diffs two assessments', () => {
    const before = summarizeAssessment(questions, [
      {
        questionKey: 'brn-01',
        optionIds: ['c'],
        hasReflection: false,
        skipped: false,
      },
    ]);
    const after = summarizeAssessment(questions, [
      {
        questionKey: 'brn-01',
        optionIds: ['b'],
        hasReflection: false,
        skipped: false,
      },
    ]);
    const d = diffSummaries(before, after);
    expect(d[0].category).toBe('burnout');
    expect(d[0].added).toEqual(['Dating feels steady, with ups and downs.']);
    expect(d[0].noLongerSelected).toEqual(['Dating has felt tiring lately.']);
  });
});
