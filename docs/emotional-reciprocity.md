# Emotional reciprocity and emotional labor

How the app helps people **privately reflect** on possibly one-sided dynamics, without labelling anyone.

## Research-supported vs product hypothesis
| Statement | Status |
|---|---|
| Unequal emotional and relational labor is a recognised theme in relationship research and public discussion | **Conceptual foundation.** The owner supplied three sources; they are not yet verified by us (see [research-references](research-references.md)) |
| Who starts conversation sessions can hint at uneven initiative | **Product hypothesis.** Unvalidated |
| A sustained lean across ≥3 conversations and ≥6 sessions is a "pattern" | **Product hypothesis.** Provisional threshold |
| Message timing says anything about emotional maturity | **Rejected.** Never computed |
| Expressing vulnerability or seeking support indicates dependency | **Rejected.** Never inferred |

## Patterns from the spec and what is implemented
| Pattern | Status |
|---|---|
| One person consistently initiating | **Implemented** (metadata: `initiation_balance`) |
| Disproportionate responsibility for maintaining connection | Partially, through initiation and replies (metadata) |
| Repeated expectations of immediate availability | **Not implemented.** Response speed is deliberately not measured |
| One person taking all planning | `not_available`: no date-planning feature exists |
| Emotionally demanding conversations without reciprocity | `not_available`: needs content analysis |
| One-sided reassurance seeking | `not_available`: needs content analysis |
| Disregard for stated boundaries | `not_available`: needs content analysis |
| One person always managing conflict resolution | `not_available`: needs content analysis |

Content analysis would need consent from **every** participant in a conversation, a model, and a privacy impact assessment. None of these exist, so the `analytics.content` consent cannot be granted.

## Temporary vs sustained
- Metrics need minimum samples across several conversations; below that they report `insufficient_data`.
- Older activity counts less, with a 21-day half-life.
- A single low-energy check-in never triggers a reflection. Two or more within 14 days are needed.
- The same reflection is not repeated within 14 days, and users can dismiss any reflection.

## Coaching for both sides
Each person only ever gets reflections computed from **their own** data, shown to **them**. Nothing is said to, or about, the other person.

## What is never produced
Any of the following: an emotional-dependency rating, a "mankeeping" score, an attachment label, a diagnosis, or anything shown publicly. The language guard (`coach/language-guard.ts`) blocks such terms in all output.

See [ai-coach-architecture](ai-coach-architecture.md) for the reflection templates and [behavioral-analytics](behavioral-analytics.md) for the calculations.
