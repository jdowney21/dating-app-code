import { QUESTION_BANK, READINESS_CATEGORIES } from './question-bank';
import { BANNED_TERMS } from '../coach/language-guard';

describe('Relationship readiness question bank', () => {
  it('has at least 40 questions', () => {
    expect(QUESTION_BANK.length).toBeGreaterThanOrEqual(40);
  });

  it('covers every category with at least 2 questions', () => {
    for (const cat of Object.keys(READINESS_CATEGORIES)) {
      expect(
        QUESTION_BANK.filter((q) => q.category === cat).length,
      ).toBeGreaterThanOrEqual(2);
    }
  });

  it('uses every required format', () => {
    const formats = new Set(QUESTION_BANK.map((q) => q.format));
    for (const f of [
      'situational',
      'multiple_choice',
      'likert',
      'preference',
      'reflection',
    ]) {
      expect(formats.has(f as never)).toBe(true);
    }
  });

  it('has unique question ids and unique option ids per question', () => {
    const ids = QUESTION_BANK.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of QUESTION_BANK) {
      const opt = q.options.map((o) => o.id);
      expect(new Set(opt).size).toBe(opt.length);
    }
  });

  it('never scores answers: options carry statements, not points', () => {
    for (const q of QUESTION_BANK) {
      for (const o of q.options) {
        expect(Object.keys(o).sort()).toEqual(
          expect.arrayContaining(['id', 'label', 'theme']),
        );
        expect(o).not.toHaveProperty('score');
        expect(o).not.toHaveProperty('points');
        expect(o).not.toHaveProperty('weight');
      }
    }
  });

  it('non-reflection questions offer at least 3 options; reflections offer none', () => {
    for (const q of QUESTION_BANK) {
      if (q.format === 'reflection') expect(q.options).toHaveLength(0);
      else expect(q.options.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('contains no gendered or diagnostic language', () => {
    const gendered =
      /\b(he|she|him|her|his|hers|boyfriend|girlfriend|husband|wife|man|woman|men|women|guy|girl)\b/i;
    for (const q of QUESTION_BANK) {
      const text = [
        q.prompt,
        ...q.options.flatMap((o) => [o.label, o.theme, o.growth ?? '']),
      ].join(' ');
      expect(text).not.toMatch(gendered);
      for (const term of BANNED_TERMS)
        expect(text.toLowerCase()).not.toContain(term);
    }
  });
});
