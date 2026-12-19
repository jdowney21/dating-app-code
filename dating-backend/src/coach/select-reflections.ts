import { Metric } from '../relationship-analytics/metrics';
import { LOW_ENERGY } from './reflection-templates';

export interface ReflectionCandidate {
  templateKey: string;
  basis: { fact: string; value: string | number }[];
}

const DAY = 24 * 60 * 60 * 1000;

/**
 * Pure selection logic. A reflection is only suggested for a SUSTAINED
 * pattern: metrics must be `available` (past their minimum sample sizes),
 * and a single check-in is never enough. Isolated interactions never trigger.
 */
export function selectReflections(input: {
  metrics: Metric[] | null;
  previousInitiationBucket: string | null;
  checkins: { energy: number; createdAt: Date }[];
  now?: Date;
}): ReflectionCandidate[] {
  const now = input.now ?? new Date();
  const out: ReflectionCandidate[] = [];
  const m = (key: string) =>
    input.metrics?.find((x) => x.key === key && x.status === 'available');

  const initiation = m('initiation_balance');
  if (initiation?.bucket === 'mostly_you') {
    out.push({
      templateKey: 'metric.initiative',
      basis: [
        { fact: 'sessions_considered', value: initiation.sampleSize },
        { fact: 'share_started_by_you', value: initiation.value ?? 0 },
      ],
    });
  }
  if (
    initiation?.bucket === 'shared' &&
    input.previousInitiationBucket === 'mostly_you'
  ) {
    out.push({
      templateKey: 'change.initiative_shared',
      basis: [{ fact: 'sessions_considered', value: initiation.sampleSize }],
    });
  }

  const pace = m('pace_vs_preference');
  if (pace?.bucket?.startsWith('different:')) {
    out.push({
      templateKey: 'metric.pace_needs',
      basis: [
        { fact: 'conversations_considered', value: pace.sampleSize },
        { fact: 'observed_pace', value: pace.bucket.split(':')[1] },
      ],
    });
  }

  const since = now.getTime() - LOW_ENERGY.windowDays * DAY;
  const low = input.checkins.filter(
    (c) => c.createdAt.getTime() >= since && c.energy <= LOW_ENERGY.maxEnergy,
  );
  if (low.length >= LOW_ENERGY.minCheckins) {
    out.push({
      templateKey: 'checkin.low_energy',
      basis: [{ fact: 'low_energy_checkins', value: low.length }],
    });
  }
  return out;
}
