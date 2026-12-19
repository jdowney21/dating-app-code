/**
 * Deterministic, metadata-only relationship metrics.
 *
 * Inputs are (sender, timestamp) pairs per conversation: message TEXT is
 * never passed in. Message length, response speed, vocabulary and grammar
 * are deliberately NOT measured and are never treated as signs of maturity.
 *
 * Outputs are private, descriptive observations for the user themselves.
 * They are never shown to other people and never used for ranking.
 */
import { ANALYTICS_CONFIG, AnalyticsConfig } from './config';

export interface MessageMeta {
  senderId: string;
  at: Date;
}

export interface ConversationMeta {
  matchId: string;
  messages: MessageMeta[];
}

export type MetricStatus = 'available' | 'insufficient_data' | 'not_available';
export type Confidence = 'low' | 'medium' | 'high';

export interface Metric {
  key: MetricKey;
  title: string;
  status: MetricStatus;
  /** 0..1 share or rate, only when available. */
  value: number | null;
  bucket: string | null;
  sampleSize: number;
  confidence: Confidence | null;
  /** Plain-language description of what was counted. */
  basis: string;
  reason?: string;
  provisional: true;
}

export type MetricKey =
  | 'initiation_balance'
  | 'replies_received'
  | 'replies_sent'
  | 'pace_vs_preference'
  | 'support_balance'
  | 'follow_up_questions'
  | 'boundary_responses'
  | 'acknowledgment_repair'
  | 'date_planning';

export interface ObservationRow {
  matchId: string;
  messageCount: number;
  userMessageCount: number;
  sessions: number;
  userInitiatedSessions: number;
  firstAt: Date;
  lastAt: Date;
}

export interface ComputeResult {
  conversationsConsidered: number;
  excluded: { reason: string; count: number }[];
  observations: ObservationRow[];
  metrics: Metric[];
}

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

/** Metrics that need conversation content or features that do not exist yet. */
const NOT_AVAILABLE: { key: MetricKey; title: string; reason: string }[] = [
  {
    key: 'support_balance',
    title: 'Support given and received',
    reason:
      'Needs conversation content analysis with consent from everyone in the conversation. Not built.',
  },
  {
    key: 'follow_up_questions',
    title: 'Follow-up questions',
    reason: 'Needs conversation content analysis. Not built.',
  },
  {
    key: 'boundary_responses',
    title: 'Responses to stated boundaries',
    reason: 'Needs conversation content analysis. Not built.',
  },
  {
    key: 'acknowledgment_repair',
    title: 'Acknowledgment and repair after disagreements',
    reason: 'Needs conversation content analysis. Not built.',
  },
  {
    key: 'date_planning',
    title: 'Date planning and follow-through',
    reason: 'The app has no date-planning feature yet.',
  },
];

export function confidenceFor(sample: number, min: number): Confidence {
  if (sample >= min * 4) return 'high';
  if (sample >= min * 2) return 'medium';
  return 'low';
}

function recencyWeight(at: Date, now: Date, cfg: AnalyticsConfig) {
  const ageDays = Math.max(0, (now.getTime() - at.getTime()) / DAY);
  return Math.pow(0.5, ageDays / cfg.halfLifeDays);
}

/** Collapse consecutive messages by the same sender into turns. */
function toTurns(messages: MessageMeta[]) {
  const turns: MessageMeta[] = [];
  for (const m of messages) {
    if (!turns.length || turns[turns.length - 1].senderId !== m.senderId)
      turns.push(m);
  }
  return turns;
}

function sessionsOf(messages: MessageMeta[], cfg: AnalyticsConfig) {
  const starts: MessageMeta[] = [];
  messages.forEach((m, i) => {
    if (
      i === 0 ||
      m.at.getTime() - messages[i - 1].at.getTime() >=
        cfg.sessionGapHours * HOUR
    )
      starts.push(m);
  });
  return starts;
}

function unavailable(
  key: MetricKey,
  title: string,
  basis: string,
  status: MetricStatus,
  sampleSize: number,
  reason: string,
): Metric {
  return {
    key,
    title,
    status,
    value: null,
    bucket: null,
    sampleSize,
    confidence: null,
    basis,
    reason,
    provisional: true,
  };
}

export function computeMetrics(
  userId: string,
  conversations: ConversationMeta[],
  opts: {
    now?: Date;
    statedPace?: string | null;
    excludedCounterpart?: number;
    cfg?: AnalyticsConfig;
  } = {},
): ComputeResult {
  const cfg = opts.cfg ?? ANALYTICS_CONFIG;
  const now = opts.now ?? new Date();
  const since = now.getTime() - cfg.windowDays * DAY;

  let tooShort = 0;
  let neverReplied = 0;
  const eligible: ConversationMeta[] = [];
  for (const c of conversations) {
    const msgs = c.messages
      .filter((m) => m.at.getTime() >= since && m.at.getTime() <= now.getTime())
      .sort((a, b) => a.at.getTime() - b.at.getTime());
    if (!msgs.some((m) => m.senderId === userId)) {
      neverReplied++;
      continue;
    }
    if (msgs.length < cfg.minMessagesPerConversation) {
      tooShort++;
      continue;
    }
    eligible.push({ matchId: c.matchId, messages: msgs });
  }

  const observations: ObservationRow[] = eligible.map((c) => {
    const s = sessionsOf(c.messages, cfg);
    return {
      matchId: c.matchId,
      messageCount: c.messages.length,
      userMessageCount: c.messages.filter((m) => m.senderId === userId).length,
      sessions: s.length,
      userInitiatedSessions: s.filter((m) => m.senderId === userId).length,
      firstAt: c.messages[0].at,
      lastAt: c.messages[c.messages.length - 1].at,
    };
  });

  const enoughConvos = eligible.length >= cfg.minConversations;
  const metrics: Metric[] = [];

  // ── Initiation balance ─────────────────────────────────────────────
  {
    const title = 'Who starts conversations';
    const basis =
      'Share of conversation sessions you started (a new session begins after a quiet gap). Recent sessions count more.';
    let wYou = 0;
    let wAll = 0;
    let sessions = 0;
    for (const c of eligible) {
      for (const s of sessionsOf(c.messages, cfg)) {
        const w = recencyWeight(s.at, now, cfg);
        wAll += w;
        if (s.senderId === userId) wYou += w;
        sessions++;
      }
    }
    if (!enoughConvos || sessions < cfg.minSessions || wAll === 0) {
      metrics.push(
        unavailable(
          'initiation_balance',
          title,
          basis,
          'insufficient_data',
          sessions,
          'Not enough conversations yet to see a pattern.',
        ),
      );
    } else {
      const share = wYou / wAll;
      metrics.push({
        key: 'initiation_balance',
        title,
        status: 'available',
        value: round(share),
        bucket:
          share >= cfg.initiationLeanShare
            ? 'mostly_you'
            : share <= 1 - cfg.initiationLeanShare
              ? 'mostly_them'
              : 'shared',
        sampleSize: sessions,
        confidence: confidenceFor(sessions, cfg.minSessions),
        basis,
        provisional: true,
      });
    }
  }

  // ── Reply follow-through (both directions) ─────────────────────────
  const replyMetric = (
    key: 'replies_received' | 'replies_sent',
    title: string,
    basis: string,
    fromUser: boolean,
  ) => {
    let total = 0;
    let replied = 0;
    for (const c of eligible) {
      const turns = toTurns(c.messages);
      turns.forEach((t, i) => {
        const isUser = t.senderId === userId;
        if (isUser !== fromUser) return;
        const next = turns[i + 1];
        if (
          !next &&
          now.getTime() - t.at.getTime() < cfg.pendingReplyHours * HOUR
        )
          return; // still pending, not missing
        total++;
        if (next) replied++;
      });
    }
    if (!enoughConvos || total < cfg.minTurns) {
      metrics.push(
        unavailable(
          key,
          title,
          basis,
          'insufficient_data',
          total,
          'Not enough conversations yet to see a pattern.',
        ),
      );
      return;
    }
    const rate = replied / total;
    metrics.push({
      key,
      title,
      status: 'available',
      value: round(rate),
      bucket:
        rate >= cfg.repliesUsually
          ? 'usually'
          : rate < cfg.repliesOftenNot
            ? 'often_not'
            : 'sometimes',
      sampleSize: total,
      confidence: confidenceFor(total, cfg.minTurns),
      basis,
      provisional: true,
    });
  };
  replyMetric(
    'replies_received',
    'Replies you received',
    'How often your turns in a conversation got a reply. Recent turns waiting for a reply are not counted.',
    true,
  );
  replyMetric(
    'replies_sent',
    'Replies you sent',
    'How often you replied to the other person’s turns. Not replying is a valid choice.',
    false,
  );

  // ── Pace compared with stated preference ───────────────────────────
  {
    const title = 'Conversation pace compared with what you said you like';
    const basis =
      'Average number of days per week with messages, compared with your stated communication preference. Time of day is never used.';
    const spans = eligible.filter(
      (c) =>
        c.messages[c.messages.length - 1].at.getTime() -
          c.messages[0].at.getTime() >=
        cfg.minSpanDays * DAY,
    );
    if (!opts.statedPace) {
      metrics.push(
        unavailable(
          'pace_vs_preference',
          title,
          basis,
          'not_available',
          spans.length,
          'You have not shared a communication-frequency preference.',
        ),
      );
    } else if (spans.length < cfg.minConversations) {
      metrics.push(
        unavailable(
          'pace_vs_preference',
          title,
          basis,
          'insufficient_data',
          spans.length,
          'Not enough longer conversations yet.',
        ),
      );
    } else {
      const perWeek =
        spans
          .map((c) => {
            const days = new Set(
              c.messages.map((m) => m.at.toISOString().slice(0, 10)),
            );
            const weeks = Math.max(
              1,
              (c.messages[c.messages.length - 1].at.getTime() -
                c.messages[0].at.getTime()) /
                (7 * DAY),
            );
            return days.size / weeks;
          })
          .reduce((a, b) => a + b, 0) / spans.length;
      const observed =
        perWeek >= cfg.paceDailyMinDays
          ? 'daily'
          : perWeek >= cfg.paceFewTimesMinDays
            ? 'few_times_week'
            : 'less_often';
      const aligned =
        opts.statedPace === 'flexible' || opts.statedPace === observed;
      metrics.push({
        key: 'pace_vs_preference',
        title,
        status: 'available',
        value: round(perWeek),
        bucket: aligned ? `aligned:${observed}` : `different:${observed}`,
        sampleSize: spans.length,
        confidence: confidenceFor(spans.length, cfg.minConversations),
        basis,
        provisional: true,
      });
    }
  }

  for (const n of NOT_AVAILABLE)
    metrics.push(unavailable(n.key, n.title, '', 'not_available', 0, n.reason));

  return {
    conversationsConsidered: eligible.length,
    excluded: [
      { reason: 'blocked_or_reported', count: opts.excludedCounterpart ?? 0 },
      { reason: 'you_never_replied', count: neverReplied },
      { reason: 'too_few_messages', count: tooShort },
    ],
    observations,
    metrics,
  };
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}
