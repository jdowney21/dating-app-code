# Relationship readiness assessment

A private, optional set of reflection questions. It is **not** a test, score, diagnosis or clinically validated instrument.

Code: `dating-backend/src/readiness/` · Screen: `src/screens/ReadinessAssessmentScreen.tsx` · Flag: `readiness.assessment` · Consent: `readiness.assessment`

## What it covers
Fifteen categories, each with three original, gender-neutral questions (45 in total, bank version `2026.12.1`):

1. Emotional reciprocity
2. Emotional availability
3. Emotional self-regulation
4. Personal accountability
5. Social support networks
6. Independent interests and hobbies
7. Conflict resolution
8. Communication consistency
9. Boundary recognition and respect
10. Shared mental load
11. Relationship expectations
12. Initiative and mutual effort
13. Healthy interdependence
14. Dating intentions
15. Dating burnout awareness

Formats: situational, multiple choice, Likert, preference, and optional free-text reflection. Every question can be skipped.

**Licensing:** all questions were written for this project. None are copied or adapted from proprietary or licensed instruments.

## Calculation methodology: there is no score
- Each answer option carries a **theme**: a neutral, self-described sentence such as "A small circle suits you." Some options also carry an optional **growth invitation**.
- `summarizeAssessment()` (`readiness-summary.ts`) only collects themes per category and reports how complete the category is. A category is `not_started`, `partial`, or `explored` once at least 2 questions are answered.
- Nothing is weighted, summed, ranked or compared with other people.
- Sensitive circumstances never get a "growth" nudge. That covers being a single parent, an introvert, grieving, recently divorced, disabled or neurodivergent, or having a small circle. This is checked by the fairness suite.
- Reassessment creates a new assessment. `diffSummaries()` shows which self-descriptions were added or dropped. Editing a completed assessment is recorded as a correction (`correctedAt`).

## Data flow
```mermaid
sequenceDiagram
  participant U as User
  participant App
  participant API as /readiness
  participant DB
  U->>App: Open Grow → Start
  App->>API: GET /readiness/questions (no consent needed)
  App->>API: POST /consent {readiness.assessment}
  App->>API: POST /readiness/assessments (resume or start)
  loop each question
    App->>API: PUT …/responses/:key {optionIds | reflection | skipped}
    API->>DB: response (reflection AES-256-GCM encrypted)
  end
  App->>API: POST …/complete
  App->>API: GET /growth/dashboard (themes, progress, changes)
```

## Limitations
- The themes describe what someone **says** about themselves. They say nothing about how that person behaves, and nothing about how compatible they are with anyone.
- Not validated. Research on established relationships does **not** validate predictions about prospective partners (see [research-references](research-references.md)).
- English only.

## Privacy
Answers are visible only to their owner. They are never used for matching or compatibility, and they are deleted when consent is withdrawn. See [privacy-and-consent](privacy-and-consent.md).

## Tests
- `question-bank.spec.ts`: at least 40 questions, every category covered, unique ids, no score/points/weight fields, no gendered or banned words.
- `readiness-summary.spec.ts`.
- `test/readiness.e2e-spec.ts`: full flow, encryption at rest, validation, correction, reassessment, cross-user 404s, deletion on withdrawal.
