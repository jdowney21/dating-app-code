# AI coach architecture

The existing coach (`POST /coach`, keyword-based tips) is **unchanged**. A new private reflections capability has been added next to it.

Code: `dating-backend/src/coach/{reflections.*, select-reflections.ts, reflection-templates.ts, insight-narrator.ts, language-guard.ts}` · Flag: `coach.reflections` · Consent: `coach.private`. Message patterns are used only if the user has also granted `analytics.behavioral`.

## Pipeline
```mermaid
flowchart LR
  M[Own metrics\nanalytics.behavioral] --> S
  K[Own check-ins\ncoach.private] --> S
  S[selectReflections\npure, sustained-only] --> CD{cooldown 14d}
  CD --> N[InsightNarrator\ndefault: TemplateNarrator]
  N --> G{checkLanguage}
  G -- fail --> T[reviewed template text]
  G -- ok --> DB[(coaching_insights)]
  T --> DB
  DB --> UI[Dashboard: text, why, dismiss]
```

## Prompt templates (reviewed text; no model is called today)
| Key | Trigger | Text |
|---|---|---|
| `metric.initiative` | `initiation_balance = mostly_you` (sustained) | "You've initiated most of your recent conversations. How important is shared initiative to you?" |
| `metric.pace_needs` | pace differs from stated preference | "Would you like to explore ways to communicate your needs while respecting someone else's availability?" |
| `change.initiative_shared` | was `mostly_you`, now `shared` | Recognises the positive change |
| `checkin.low_energy` | ≥ 2 check-ins with energy ≤ 2 within 14 days | Affirms that a break is healthy; suggests friends or hobbies |
| `content.support_given` | **not available** (needs content) | "You've spent several conversations supporting this person…" |
| `content.support_sought` | **not available** | "You've shared several challenges recently…" |

Each reflection shows a "Why am I seeing this?" explanation, and its stored `basis` holds only counts and buckets.

## Pluggable narrator (for the owner's future LLM)
`InsightNarrator.narrate(template, facts)` receives only the template and the numeric or bucket facts. It never receives message text, assessment reflections or goal titles. Its output **must** pass `checkLanguage()`; if it fails, the reviewed template text is used instead, and only the template key is logged. A suggested system prompt for a future model:

> You rewrite one short private reflection for a dating-app user. Keep the meaning of TEMPLATE. Be warm, gender-neutral and non-judgemental; end with a question or an invitation. Never diagnose, label personality or attachment, mention scores or rankings, refer to the other person's character, tell the user what to decide, or write a message for them to send. FACTS are counts only. Output one or two sentences.

## Guardrails
- No diagnoses, no labels, no ranking (`BANNED_TERMS`).
- Never impersonates the user, never sends messages, never makes decisions on the user's behalf.
- Never shown to matches, and never used in matching or compatibility.
- Prompts, messages and disclosures are never logged.

## Limitations
- Templates are generic.
- The two content-based examples can't trigger until content analysis exists, which needs consent from all participants.
- Inference cost is $0 today. See the cost estimate in the [implementation plan](relationship-readiness-implementation-plan.md#8-estimated-operational-costs).
