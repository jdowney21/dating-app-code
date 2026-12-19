/**
 * Output guard for anything the coach, reflections or insights show.
 * Blocks diagnoses, labels and sensitive inferences. Templates are checked in
 * unit tests; any future AI narrator output must pass checkLanguage() at
 * runtime or the template fallback is used.
 */
export const BANNED_TERMS = [
  // diagnoses / clinical labels
  'narcissis',
  'sociopath',
  'psychopath',
  'bipolar',
  'borderline',
  'bpd',
  'adhd',
  'autis',
  'depressed',
  'depression',
  'anxiety disorder',
  'ptsd',
  'personality disorder',
  'disorder',
  'diagnos',
  'mental illness',
  // attachment labels
  'avoidant',
  'anxiously attached',
  'anxious attachment',
  'attachment style',
  'codependen',
  // character labels
  'manipulat',
  'cheater',
  'liar',
  'toxic',
  'red flag',
  'emotionally unavailable',
  'clingy',
  'needy',
  'emotionally dependent',
  'dependency',
  'mankeeping',
  'gaslight',
  // worth / ranking language
  'desirability',
  'worth score',
  'rating',
  'ranked',
  'leaderboard',
] as const;

export function findBannedTerms(text: string): string[] {
  const lower = text.toLowerCase();
  return BANNED_TERMS.filter((t) => lower.includes(t));
}

export function checkLanguage(text: string): { ok: boolean; hits: string[] } {
  const hits = findBannedTerms(text);
  return { ok: hits.length === 0, hits };
}
