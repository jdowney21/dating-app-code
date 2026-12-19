import { computeMetrics, ConversationMeta } from './metrics';

const ME = 'me';
const NOW = new Date('2026-12-01T12:00:00Z');
const HOUR = 3600_000;
const DAY = 24 * HOUR;

/** Synthetic conversation: each entry is [sender, hoursBeforeNow]. */
function convo(id: string, msgs: [string, number][]): ConversationMeta {
  return {
    matchId: id,
    messages: msgs.map(([s, h]) => ({
      senderId: s,
      at: new Date(NOW.getTime() - h * HOUR),
    })),
  };
}

/** n sessions a day apart, each started by `starter` and answered by the other. */
function sessions(id: string, starters: string[], startHours = 24 * 20) {
  const msgs: [string, number][] = [];
  starters.forEach((s, i) => {
    const other = s === ME ? 'them' : ME;
    const t = startHours - i * 24;
    msgs.push([s, t], [other, t - 1]);
  });
  return convo(id, msgs);
}

const get = (r: ReturnType<typeof computeMetrics>, key: string) =>
  r.metrics.find((m) => m.key === key)!;

describe('computeMetrics', () => {
  it('reports insufficient data for limited interaction history', () => {
    const r = computeMetrics(ME, [sessions('a', [ME, ME, ME])], { now: NOW });
    expect(get(r, 'initiation_balance').status).toBe('insufficient_data');
    expect(get(r, 'initiation_balance').value).toBeNull();
    expect(get(r, 'replies_received').status).toBe('insufficient_data');
  });

  it('detects a sustained initiation lean only across several conversations', () => {
    const r = computeMetrics(
      ME,
      [
        sessions('a', [ME, ME, ME]),
        sessions('b', [ME, ME, ME]),
        sessions('c', [ME, ME, 'them']),
      ],
      { now: NOW },
    );
    const m = get(r, 'initiation_balance');
    expect(m.status).toBe('available');
    expect(m.bucket).toBe('mostly_you');
    expect(m.provisional).toBe(true);
  });

  it('calls evenly started conversations shared', () => {
    const r = computeMetrics(
      ME,
      ['a', 'b', 'c'].map((id) => sessions(id, [ME, 'them', ME, 'them'])),
      { now: NOW },
    );
    expect(get(r, 'initiation_balance').bucket).toBe('shared');
  });

  it('excludes conversations the user never replied to, and too-short ones', () => {
    const r = computeMetrics(
      ME,
      [
        convo('ignored', [
          ['them', 50],
          ['them', 40],
          ['them', 30],
          ['them', 20],
        ]),
        convo('short', [
          [ME, 5],
          ['them', 4],
        ]),
      ],
      { now: NOW },
    );
    expect(r.conversationsConsidered).toBe(0);
    expect(r.excluded).toEqual(
      expect.arrayContaining([
        { reason: 'you_never_replied', count: 1 },
        { reason: 'too_few_messages', count: 1 },
      ]),
    );
  });

  it('ignores messages outside the window', () => {
    const old = sessions('a', [ME, ME, ME, ME], 24 * 200);
    const r = computeMetrics(ME, [old, old, old], { now: NOW });
    expect(r.conversationsConsidered).toBe(0);
  });

  it('does not count a recent unanswered message as missing', () => {
    const c = convo('a', [
      ['them', 30],
      [ME, 29],
      ['them', 28],
      [ME, 1],
    ]);
    const r = computeMetrics(ME, [c, c, c], { now: NOW });
    // 3 x 2 of my turns, the last of each is still pending -> 3 counted
    expect(get(r, 'replies_received').sampleSize).toBe(3);
  });

  it('treats a flexible pace preference as aligned with any pace', () => {
    const slow = convo('a', [
      [ME, 24 * 30],
      ['them', 24 * 29],
      [ME, 24 * 15],
      ['them', 24 * 1],
    ]);
    const r = computeMetrics(
      ME,
      [slow, { ...slow, matchId: 'b' }, { ...slow, matchId: 'c' }],
      {
        now: NOW,
        statedPace: 'flexible',
      },
    );
    expect(get(r, 'pace_vs_preference').bucket).toMatch(/^aligned:/);
  });

  it('reports pace as not available when no preference was shared', () => {
    const r = computeMetrics(ME, [], { now: NOW });
    expect(get(r, 'pace_vs_preference').status).toBe('not_available');
  });

  it('marks content-based metrics as not available rather than guessing', () => {
    const r = computeMetrics(ME, [], { now: NOW });
    for (const k of [
      'support_balance',
      'follow_up_questions',
      'boundary_responses',
      'acknowledgment_repair',
      'date_planning',
    ]) {
      expect(get(r, k).status).toBe('not_available');
      expect(get(r, k).value).toBeNull();
    }
  });

  it('never measures message length or speed (the input has no text)', () => {
    const keys = computeMetrics(ME, [], { now: NOW }).metrics.map((m) => m.key);
    expect(keys.join(' ')).not.toMatch(/length|speed|latency|vocab|grammar/);
    void DAY;
  });
});
