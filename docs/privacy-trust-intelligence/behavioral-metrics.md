# Behavioral Metrics Specification

All metrics are **deterministic**, computed by `AnalyticsService` from `analytics.conversation_event` (metadata only), and only for users with `analytics.behavioral` consent. Message bodies are never read.

## 1. Global parameters (configurable per environment)

| Parameter | Default | Notes |
|---|---|---|
| `window_days` | 90 | User-selectable 30 / 90 / 180 |
| `half_life_days` | 30 | Exponential decay weight `w = 0.5^(age_days / half_life)` |
| `min_conversations` | 8 | Eligible conversations in the window |
| `min_counterparts` | 4 | Distinct counterparts. Stops one relationship from defining you. |
| `max_weight_per_counterpart` | 0.25 | No single counterpart contributes more than 25% of a metric's weight |
| `min_confidence_public` | 0.8 | Required for layer B (profile) |
| `min_confidence_private` | 0.6 | Required for layers A and C |
| `gap_threshold_days` | 7 | Inactivity longer than this is removed from time calculations |
| Recompute cadence | nightly + on demand (rate-limited) | Snapshots carry `computed_at` |

## 2. Eligibility and exclusions

A conversation is **eligible** when all of the following hold:
- Both people sent at least one message, so declining or ignoring unwanted messages is **never** counted against anyone.
- The counterpart is not blocked by or blocking the user.
- There is no report between them, pending or upheld.
- The counterpart is not flagged as spam or low-trust by moderation.
- The match was not created and unmatched within 10 minutes.

Events during `analytics.activity_gap` periods (pauses, inactivity longer than 7 days) are dropped from latency and consistency metrics.

## 3. Metrics

| Metric | Definition | Output |
|---|---|---|
| `median_reply_latency` | Weighted median of `reply_latency_s` over eligible replies. A reply is the user's first message after one or more counterpart messages. Overnight time is **not** removed (no sleep schedule is inferred). | Bucket: `<1h`, `1–6h`, `6–24h`, `1–3d`, `>3d` |
| `initiation_rate` | Share of eligible conversations where the user sent the first message | Bucket: `mostly_others` (<30%), `balanced` (30–70%), `mostly_self` (>70%) |
| `consistency` | Coefficient of variation of the user's daily message counts across active days in active conversations | `steady` (CV < 0.6), `varies` (0.6–1.2), `bursty` (> 1.2) |
| `reciprocity` | Per conversation, min(user msgs, counterpart msgs) / max(...), then the weighted mean | `reciprocal` (> 0.6), `uneven` |
| `continuity` | Share of eligible conversations that last ≥ 3 days with ≥ 10 total messages | `often_continues`, `sometimes`, `rarely` |
| `date_follow_through` | Dates **both** sides confirmed attending ÷ dates both sides confirmed planning. Requires ≥ 3 planned dates. | `follows_through` (≥ 80%), `sometimes`, `insufficient` |
| `pattern_change` | Difference between the current and previous window for each metric | Private only (layer A): "replying faster than last quarter" |

User-declared inputs (`privacy.declared_preference`): `comm_frequency` (daily / few_times_week / flexible), `plan_style` (in_advance / spontaneous / either), `conversation_length` (short / long), `intent` (existing `User.intent`). These are **self-described** and never mixed with observed metrics.

## 4. Confidence

For bucketed proportions (initiation, continuity, follow-through), take the Wilson score interval at 90%. Confidence is the fraction of that interval that falls inside the reported bucket.

For medians (latency), bootstrap the median 200 times on weighted samples. Confidence is the share of bootstrap medians that fall in the reported bucket.

If confidence is below the threshold, or the minimum samples aren't met, the result is `insufficient_data` and nothing is shown.

## 5. Anti-manipulation

- Use **distinct counterparts**, cap per-counterpart weight, and require reciprocity. Sock-puppet spam therefore adds almost nothing.
- Counterparts younger than 7 days, or flagged by moderation as coordinated or fake, are excluded retroactively (`excluded = true`).
- Rate limits on message sending (throttler) and on recomputation.
- Public insights change at most once per 14 days, which hides fine-grained activity and slows gaming.

## 6. Privacy guards

- Raw timestamps never leave the analytics domain. APIs return only buckets, sample sizes and confidence.
- No "last active", no hour-of-day or day-of-week patterns, and no per-match metrics shown to the counterpart.
- No inference of sensitive characteristics, and no clustering of users into personality types.
- **No composite score.** Every metric stands alone, and there is no ranking.

## 7. Approved public templates (layer B)

| Template key | Text | Shown when |
|---|---|---|
| `reply.within_day` | "Typically responds within a day" | `median_reply_latency` ∈ {<1h, 1–6h, 6–24h}, confidence ≥ 0.8 |
| `reply.few_days` | "Usually replies within a few days" | bucket `1–3d` |
| `initiates.often` | "Regularly starts conversations" | `initiation_rate` = mostly_self |
| `consistency.varies` | "Communication frequency varies" | consistency ∈ {varies, bursty} |
| `consistency.steady` | "Keeps a steady conversation rhythm" | consistency = steady |
| `self.plans_ahead` | "Prefers making plans in advance" *(self-described)* | declared `plan_style=in_advance` |
| `self.spontaneous` | "Enjoys spontaneous plans" *(self-described)* | declared `plan_style=spontaneous` |
| `self.long_convos` | "Prefers longer conversations" *(self-described)* | declared `conversation_length=long` |

Each insight shows a badge (**Observed**, or **Self-described**) and an ⓘ explanation, such as "Based on replies in 12 conversations over the last 90 days." Nothing negative is published: "slow to reply" style templates do not exist.
