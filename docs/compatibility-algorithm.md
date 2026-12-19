# Compatibility algorithm (shadow mode)

Code: `dating-backend/src/compatibility/` · Flags: `compatibility.shadow` (log only) and `compatibility.visible` (show). **Both are off.**

## Inputs
The only input is what **both** people declared on the preferences screen, across 10 dimensions:
- communication style
- emotional support
- independence
- communication frequency
- social lifestyle
- conflict style
- shared responsibility
- relationship intent
- personal space
- planning and initiative

Each answer carries an importance: important, flexible or dealbreaker (shown to users as "Must-have").

The comparison needs `matching.personalization` consent from both people. It never uses assessments, coaching, analytics, check-ins, inferred traits, photos, age or any notion of desirability.

## Methodology (`compare.ts`)
For each dimension:
- **unknown** if either person did not answer;
- **aligned** if both chose the same option, explained as "You both {aligned text}." For example, "You both value maintaining independent hobbies and time." or "You both prefer consistent communication throughout the week.";
- **close** if either chose a flexible value (flexible, mix, balanced, open, some), or the two answers are neighbours on an ordered dimension (communication style, emotional support, independence, social lifestyle, personal space, relationship intent);
- otherwise **different**, explained as "You have different expectations around {topic}. This may be worth discussing." If either person marked the dimension as a must-have, the explanation says it matters a lot and `mustHaveDiffers` is set to true.

There is **no overall score**, and the result is symmetric. A must-have difference only adds an explanation: no code path filters, hides or reorders anyone. Which dimensions count as ordered, and which values count as flexible, is a **provisional product assumption**.

## Shadow mode data flow
```mermaid
sequenceDiagram
  participant App
  participant Videos as GET /videos
  participant C as CompatibilityService
  participant DB
  App->>Videos: feed request
  Videos->>Videos: build feed (unchanged logic)
  Videos-->>App: feed (returned immediately)
  Videos--)C: shadowLog(viewer, candidates) [not awaited]
  C->>C: flag on? viewer + candidate consented?
  C->>DB: compatibility_shadow {status counts only}
```

- Only status counts are stored, never preference values or explanations.
- At most 50 candidates are logged per feed load, and rows are pruned after 30 days.
- If either person withdraws consent, their rows are deleted.
- Logging errors are swallowed, so they never affect the feed.
- **Regression tests** check that the feed is byte-identical with the flag on and off, both in `test/compatibility.e2e-spec.ts` and in the fairness e2e run with ten users.

## Visible mode
`GET /compatibility/:userId` returns `unavailable` unless both people shared preferences. It does not say which of them has not. The flag stays off until the shadow data has been reviewed.

## Limitations and outstanding decisions
- Declared preferences may not match how people actually behave.
- The ordinal and flexible groupings are judgement calls.
- Ranking by compatibility is **not** implemented, and would need a separate fairness review.
