/**
 * Mutual comparison of two people's DECLARED relationship preferences.
 *
 * Inputs are only what each person chose to share on the preferences screen.
 * Never used: assessment answers, coaching, analytics, inferred traits,
 * appearance, age, or anything about how desirable someone is.
 *
 * There is no overall score. Each dimension gets aligned / close / different
 * / unknown and a plain explanation. Must-haves (dealbreakers) are explained,
 * never used to hide anyone.
 */
import {
  COMPATIBILITY_DIMENSIONS,
  DimensionDefinition,
  Importance,
} from '../preferences/dimensions';

export type DimensionStatus = 'aligned' | 'close' | 'different' | 'unknown';

export interface DeclaredPreference {
  dimensionKey: string;
  value: string;
  importance: Importance;
}

export interface DimensionComparison {
  dimension: string;
  label: string;
  status: DimensionStatus;
  explanation: string;
  mustHaveDiffers: boolean;
}

export interface ComparisonSummary {
  aligned: number;
  close: number;
  different: number;
  unknown: number;
  mustHaveDiffers: number;
}

/** Values that mean "it depends / either works": close to anything. */
const FLEXIBLE_VALUES = new Set([
  'flexible',
  'mix',
  'balanced',
  'open',
  'some',
]);

/**
 * Dimensions whose options are ordered on a spectrum, so neighbours are
 * "close". Provisional product assumption: see docs/compatibility-algorithm.md.
 */
const ORDINAL = new Set([
  'communication_style',
  'emotional_support',
  'independence',
  'social_lifestyle',
  'personal_space',
  'relationship_intent',
]);

function compareOne(
  dim: DimensionDefinition,
  mine: DeclaredPreference | undefined,
  theirs: DeclaredPreference | undefined,
): DimensionComparison {
  const base = { dimension: dim.key, label: dim.label };
  if (!mine || !theirs) {
    return {
      ...base,
      status: 'unknown',
      explanation: `Not enough shared information about ${dim.topic} yet.`,
      mustHaveDiffers: false,
    };
  }
  const a = dim.options.findIndex((o) => o.value === mine.value);
  const b = dim.options.findIndex((o) => o.value === theirs.value);
  if (a === -1 || b === -1) {
    return {
      ...base,
      status: 'unknown',
      explanation: `Not enough shared information about ${dim.topic} yet.`,
      mustHaveDiffers: false,
    };
  }
  if (a === b) {
    return {
      ...base,
      status: 'aligned',
      explanation: `You both ${dim.options[a].aligned}.`,
      mustHaveDiffers: false,
    };
  }
  const close =
    FLEXIBLE_VALUES.has(mine.value) ||
    FLEXIBLE_VALUES.has(theirs.value) ||
    (ORDINAL.has(dim.key) && Math.abs(a - b) === 1);
  const mustHave =
    mine.importance === 'dealbreaker' || theirs.importance === 'dealbreaker';
  if (close) {
    return {
      ...base,
      status: 'close',
      explanation: `You are fairly close on ${dim.topic}, with some differences worth talking about.`,
      mustHaveDiffers: false,
    };
  }
  return {
    ...base,
    status: 'different',
    explanation: mustHave
      ? `This matters a lot to at least one of you, and you see ${dim.topic} differently. It may be worth talking about early.`
      : `You see ${dim.topic} differently. Many couples handle differences like this by talking them through.`,
    mustHaveDiffers: mustHave,
  };
}

export function comparePreferences(
  mine: DeclaredPreference[],
  theirs: DeclaredPreference[],
): { dimensions: DimensionComparison[]; summary: ComparisonSummary } {
  const dimensions = COMPATIBILITY_DIMENSIONS.map((d) =>
    compareOne(
      d,
      mine.find((p) => p.dimensionKey === d.key),
      theirs.find((p) => p.dimensionKey === d.key),
    ),
  );
  const count = (s: DimensionStatus) =>
    dimensions.filter((d) => d.status === s).length;
  return {
    dimensions,
    summary: {
      aligned: count('aligned'),
      close: count('close'),
      different: count('different'),
      unknown: count('unknown'),
      mustHaveDiffers: dimensions.filter((d) => d.mustHaveDiffers).length,
    },
  };
}
