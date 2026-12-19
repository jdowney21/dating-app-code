/**
 * Relationship analytics configuration.
 *
 * EVERY value here is a provisional product assumption, not a research
 * finding. None has been validated. They exist so behaviour is explicit,
 * reviewable and easy to change. See docs/behavioral-analytics.md.
 */
export const ANALYTICS_CONFIG = {
  /** Only messages from the last N days are considered. */
  windowDays: 60,
  /** Older sessions count less: weight = 0.5 ^ (ageDays / halfLifeDays). */
  halfLifeDays: 21,
  /** Stored metrics are reused until they expire, then recomputed. */
  metricTtlHours: 24,
  /** A message after this many quiet hours starts a new "session". */
  sessionGapHours: 12,
  /** A reply is "pending", not missing, if the last turn is newer than this. */
  pendingReplyHours: 72,

  /** Conversations with fewer messages than this are ignored. */
  minMessagesPerConversation: 4,
  /** Pattern metrics need at least this many eligible conversations... */
  minConversations: 3,
  /** ...and at least this many sessions (initiation) or turns (replies). */
  minSessions: 6,
  minTurns: 10,
  /** Pace needs conversations spanning at least this many weeks. */
  minSpanDays: 14,

  /** Initiation share at or above this is "mostly you"; at or below 1-x is "mostly them". */
  initiationLeanShare: 0.7,
  /** Reply follow-through buckets. */
  repliesUsually: 0.8,
  repliesOftenNot: 0.5,
  /** Active days per week per conversation for each pace bucket. */
  paceDailyMinDays: 4,
  paceFewTimesMinDays: 1.5,

  provisional: true,
} as const;

export type AnalyticsConfig = typeof ANALYTICS_CONFIG;
