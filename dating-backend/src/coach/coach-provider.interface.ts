/**
 * A pluggable source of dating-coach advice.
 *
 * The app ships with a rule-based provider. To use your own LLM later,
 * implement this interface and bind it to COACH_PROVIDER in coach.module.ts.
 */
export interface CoachInput {
  message: string;
  premium: boolean;
  /** Past vibe-check messages, only supplied for premium users. */
  vibeHistory?: string[];
}

export interface CoachAdvice {
  advice: string;
}

export interface CoachProvider {
  getAdvice(input: CoachInput): Promise<CoachAdvice>;
}

export const COACH_PROVIDER = Symbol('COACH_PROVIDER');
