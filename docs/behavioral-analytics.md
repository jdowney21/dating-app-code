# Behavioral analytics (metadata only)

Extends the design in [privacy-trust-intelligence/behavioral-metrics.md](privacy-trust-intelligence/behavioral-metrics.md).

Code: `dating-backend/src/relationship-analytics/` · Flag: `analytics.relationship` · Consent: `analytics.behavioral` · Endpoint: `GET /analytics/me`

## Inputs
From the existing `message` table, only `matchId`, `senderId` and `createdAt` are read. The query uses an explicit `select`, so **message text is never loaded**. An e2e test seeds a canary string into the text and asserts it appears in neither the output nor any table.

Conversations are excluded when:
- the other person is blocked, or has been reported, in either direction;
- the user never sent a message in them;
- they have fewer than 4 messages;
- the messages are older than 60 days.

## Calculation methodology (`metrics.ts`, pure and deterministic)
**Sessions.** A *session* starts with the first message, or with any message sent after a ≥ 12 h quiet gap. **Turns** collapse consecutive messages from the same sender into one.

| Metric | Formula | Buckets | Minimum sample |
|---|---|---|---|
| `initiation_balance` | Σ w(session started by user) / Σ w(all sessions), where w = 0.5^(age days / 21) | ≥ 0.7 `mostly_you`, ≤ 0.3 `mostly_them`, otherwise `shared` | ≥ 3 conversations and ≥ 6 sessions |
| `replies_received` | Share of the user's turns followed by a turn from the other person; a final turn < 72 h old counts as pending, not missing | ≥ 0.8 `usually`, < 0.5 `often_not`, otherwise `sometimes` | ≥ 3 conversations and ≥ 10 turns |
| `replies_sent` | The same in the other direction | same | same |
| `pace_vs_preference` | Mean (distinct active days / weeks spanned) per conversation spanning ≥ 14 days, compared with the stated `communication_frequency` | `aligned:` or `different:` plus `daily` (≥ 4), `few_times_week` (≥ 1.5) or `less_often`; a stated `flexible` always counts as aligned | ≥ 3 such conversations |

Confidence is `low` below 2× the minimum sample, `medium` below 4×, and `high` from 4× upward.

Reported as `not_available`, never guessed:
- `support_balance`, `follow_up_questions`, `boundary_responses` and `acknowledgment_repair` (these need content);
- `date_planning` (there is no feature for it).

**Never measured:** message length, response speed, vocabulary, grammar, time of day, or message frequency treated as maturity. Tests check that time of day and sending bursts of messages do not change results.

All thresholds live in `config.ts`, and every one is marked as a **provisional product assumption requiring validation**.

## Storage
- `behavioral_observations`: per-conversation counts. No text, no counterpart id.
- `reciprocity_metrics`: one row per computation, with model version `analytics.reciprocity 0.1.0-provisional`, kept as history so positive changes can be recognised.
- Results are cached for 24 h.
- Withdrawing consent deletes both tables' rows, plus any reflections derived from them.

## Model limitations
- Timing describes when messages were sent. It does not describe intent, and the other person shapes every conversation as much as the user does.
- The pace calculation uses UTC calendar days.
- Small samples are excluded, but medium samples can still mislead, so confidence is shown with every metric.
- The cache lives in memory (one instance).

## Testing
See `metrics.spec.ts`, `src/fairness/fairness.spec.ts` and `test/reflections.e2e-spec.ts`.
