# Relationship Readiness — implementation plan and status

Branch: `feature/relationship-readiness` (local commits only; **not pushed, deployed or merged**).
Builds on the design docs in [`privacy-trust-intelligence/`](privacy-trust-intelligence/README.md); this work is the first implementation of that design, merged into one plan with the Relationship Readiness spec.

Related docs: [relationship-readiness](relationship-readiness.md) · [emotional-reciprocity](emotional-reciprocity.md) · [behavioral-analytics](behavioral-analytics.md) · [compatibility-algorithm](compatibility-algorithm.md) · [ai-coach-architecture](ai-coach-architecture.md) · [privacy-and-consent](privacy-and-consent.md) · [algorithm-fairness](algorithm-fairness.md) · [research-references](research-references.md)

## 1. Phases and commits

| Phase | Commit | What it delivered |
|---|---|---|
| 1 | `69542c0` | Feature flags, consent ledger, audit log, model versions, field encryption, migration infrastructure, 45-question bank, readiness assessment API, relationship preferences |
| 2 | `60eb4f0` | Growth dashboard API (goals, burnout check-ins, hideable sections); assessment, dashboard, preferences and privacy screens; frontend component tests |
| 3 | `938e620` | Metadata-only relationship analytics; private coach reflections |
| 4 | `a5b3257` | Compatibility comparison; shadow-mode logging in the feed |
| 5 | `a25a382` | Opt-in profile clues behind a disabled flag |
| 6 | `f3ec965` + docs commit | Fairness suite, regression and smoke tests, screenshots, these docs |

## 2. Architecture

```mermaid
flowchart LR
  subgraph App[Expo app]
    Coach[CoachScreen • Learn • Grow card]
    Profile[ProfileScreen]
    RA[ReadinessAssessment]
    GD[GrowthDashboard]
    RP[RelationshipPreferences]
    CS[ConsentSettings]
    IP[InsightsPreview]
  end
  subgraph API[NestJS backend]
    FF[feature-flags]:::new
    CON[consent]:::new
    AUD[audit]:::new
    RD[readiness]:::new
    PR[preferences]:::new
    GR[growth]:::new
    AN[relationship-analytics]:::new
    CO[coach + reflections]
    CP[compatibility]:::new
    PI[profile-insights]:::new
    VID[videos feed]
    MSG[(message / match / block / report)]
  end
  Coach --> GD
  Profile --> GD
  GD --> RA & RP & CS & IP
  RA --> RD
  GD --> GR
  GD --> CO
  RP --> PR
  CS --> CON
  IP --> PI
  AN -- metadata only --> MSG
  CO --> AN & GR
  CP --> PR
  VID -- shadow log, never alters feed --> CP
  PI --> PR & AN
  classDef new fill:#fff0f3,stroke:#ff5e78
```

Every new module sits behind `FeatureFlagGuard` (unknown or disabled flag returns **404**) and, where it stores or derives personal data, `ConsentGuard` (**403** `{code:'consent_required', purpose}`).

Separation rules, enforced in code:
- Compatibility reads **only** declared preferences. It never reads assessments, coaching, analytics or check-ins.
- Analytics reads **only** `matchId, senderId, createdAt` from `message`. It never reads the text column.
- The coach's private reflections are never exposed to anyone else and never feed into matching.
- Public profile clues show a label and its source only.

### Decisions that favour the existing architecture
| Topic | Decision | Why |
|---|---|---|
| Identity | New endpoints use the existing `@CurrentUser()` (from the `x-user-id` header) | No auth exists yet. When JWT lands, only the decorator's source changes. **Until then nothing here is secure against impersonation** (see risks). |
| Validation | `StrictValidationPipe` applied per new controller, not globally | A global whitelist would strip the bodies of existing undecorated DTOs and break messages, comments and so on. |
| Schema | Additive TypeORM migrations; `DB_SYNCHRONIZE` still defaults to `true` | Keeps the owner's current local workflow working. Turn it off before production. |
| Feed | The existing `GET /videos` is untouched apart from a fire-and-forget shadow call after the result is built | "Do not change live matching results." |
| Coach | Existing `POST /coach` unchanged; reflections are a new controller | Avoid rewriting existing functionality. |
| Phase order | Analytics was built in Phase 3, with the reflections that need it, instead of in Phase 4 | Reflections must fire only on sustained metrics, so they depend on analytics. |

## 3. Database (all additive; 19 new tables, no existing table altered)

```mermaid
erDiagram
  feature_flag { string key PK }
  analytics_consent { uuid id PK string userId string purpose bool granted string policyVersion }
  analytics_audit_events { uuid id PK string userId string action string target }
  model_versions { string key PK string version }
  assessment_versions ||--o{ assessment_questions : has
  assessment_versions ||--o{ relationship_assessments : "answered as"
  relationship_assessments ||--o{ assessment_responses : contains
  compatibility_dimensions ||--o{ relationship_preferences : "chosen in"
  personal_growth_goals { uuid id PK string userId text titleCiphertext }
  burnout_checkins { uuid id PK string userId int energy text noteCiphertext }
  coaching_insights { uuid id PK string userId string templateKey jsonb basis }
  growth_settings { string userId PK jsonb hiddenSections }
  behavioral_observations { uuid id PK string userId string matchId int counts }
  reciprocity_metrics { uuid id PK string userId string metricKey float value string bucket }
  compatibility_shadow { uuid id PK string viewerId string candidateId jsonb summary }
  profile_insights { uuid id PK string userId string indicatorKey }
  insight_appeals { uuid id PK string userId text messageCiphertext }
```

`userId` columns are plain strings, not foreign keys, to match the existing tables (`match.userId`, `message.senderId` and so on).

Migrations, in `dating-backend/src/migrations/`:
1. `1797653059987-RelationshipReadinessFoundations` (10 tables)
2. `1797654673343-GrowthDashboard` (4)
3. `1797655350846-RelationshipAnalytics` (2)
4. `1797655558149-CompatibilityShadow` (1)
5. `1797655798831-ProfileInsights` (2)

Each was verified locally with `migration:run`, then `migration:revert`, then `run` again. Existing rows were kept.

## 4. API contracts (all new; existing routes unchanged)

| Method & path | Flag | Consent | Notes |
|---|---|---|---|
| `GET /config/flags` | – | – | `{flagKey: boolean}` |
| `GET /consent` · `POST /consent {purpose, granted}` · `DELETE /consent/:purpose` | – | – | Withdrawing deletes derived data |
| `GET /readiness/questions` | readiness.assessment | – | 45 questions, options carry no scores |
| `GET /readiness/summary` | readiness.assessment | readiness.assessment | Per-category self-described themes, progress, history, changes |
| `POST /readiness/assessments` | ″ | ″ | Resumes the in-progress assessment or starts a new one |
| `GET /readiness/assessments/:id` | ″ | ″ | 404 if not owner |
| `PUT /readiness/assessments/:id/responses/:questionKey {optionIds?, reflection?, skipped?}` | ″ | ″ | Reflection text encrypted |
| `POST /readiness/assessments/:id/complete` · `DELETE /readiness/assessments/:id` | ″ | ″ / – | |
| `GET /preferences/dimensions` · `GET/PUT /preferences` · `DELETE /preferences` | readiness.assessment | matching.personalization | importance: important / flexible / dealbreaker |
| `GET /growth/dashboard` · `PUT /growth/settings {hiddenSections}` | growth.dashboard | per section | Sections report `consent_needed` or `hidden` |
| `GET/POST /growth/goals` · `PATCH/DELETE /growth/goals/:id` | ″ | coach.private | Titles encrypted |
| `GET/POST /growth/checkins {energy 1–5, note?}` | ″ | coach.private | Notes encrypted |
| `GET /analytics/me[?refresh=true]` | analytics.relationship | analytics.behavioral | Own metrics only; no endpoint for others |
| `GET /coach/reflections` · `POST /coach/reflections/:id/dismiss` | coach.reflections | coach.private | |
| `GET /compatibility/:userId` | compatibility.visible | matching.personalization | `unavailable` unless both people shared |
| `GET /insights/me/preview` · `POST /insights/me/{publish,hide,appeal}` · `DELETE /insights/me` | insights.public | insights.public | |
| `GET /insights/:userId` | insights.public | target's insights.public | Label and source only |

## 5. Feature flag configuration

All flags start **disabled** in the `feature_flag` table and are never flipped automatically. For local testing, override them with `FEATURE_FLAGS` (comma-separated, with `-key` to force a flag off):

```
FEATURE_FLAGS=readiness.assessment,growth.dashboard,coach.reflections,analytics.relationship
```

| Flag | Enables | Recommended rollout |
|---|---|---|
| readiness.assessment | Assessment + preferences APIs | Internal testers first |
| growth.dashboard | Dashboard API + app entry points | With readiness |
| coach.reflections | Reflections | After reviewing template copy |
| analytics.relationship | `/analytics/me` | After a privacy review |
| compatibility.shadow | Shadow logging in the feed | Collect offline data; review before visible |
| compatibility.visible | Visible comparison | **Off until shadow data is reviewed** |
| insights.public | Public profile clues | **Off until reviewed (spec)** |

In production, set flags in the DB (`UPDATE feature_flag SET enabled = true WHERE key = '…'`), not through the env var.

## 6. Testing instructions (local, synthetic data only)

Prerequisites: Postgres running locally, with a `datingapp` database.

```bash
cd dating-backend
npm install
npm run build
npx jest                                    # 96 unit tests, incl. 45 fairness assertions
DB_SYNCHRONIZE=true npx jest --config ./test/jest-e2e.json \
  test/readiness.e2e-spec.ts test/growth.e2e-spec.ts test/reflections.e2e-spec.ts \
  test/compatibility.e2e-spec.ts test/insights.e2e-spec.ts test/fairness.e2e-spec.ts
cd .. && npx jest && npx tsc --noEmit       # frontend component tests + typecheck
```

`test/app.e2e-spec.ts` (the stock "Hello World" test) **failed before this work** and still fails. It was not touched.

To try the screens: run the backend with `FEATURE_FLAGS=readiness.assessment,growth.dashboard,coach.reflections` and start Expo. Then go to Coach → Learn → "Grow: reflect on how you date". Screenshots are in [`screenshots/relationship-readiness/`](screenshots/relationship-readiness/).

## 7. Rollback

1. **Fastest:** turn the flags off. Every new route returns 404, and the app hides its entry points because it reads `/config/flags`.
2. **Code:** revert the branch commits. The only edits to existing code are `app.module.ts` (imports), `coach.module.ts` (new controller), `videos.controller.ts`/`videos.module.ts` (shadow call), `database.config.ts` (env-driven sync and migrations), `CoachScreen`, `ProfileScreen`, `App.tsx` and `package.json`.
3. **Schema:** `npm run migration:revert` five times, newest first. This drops only the new tables.
4. **Data:** users can delete everything themselves by withdrawing consent.

## 8. Estimated operational costs

- **AI inference: $0.** Reflections are reviewed templates (`TemplateNarrator`). No third-party model is called, as requested ("build own LLM later").
- If an owner-hosted LLM narrator is added later, the expected load is tiny: at most one short narration per new reflection, with a 14-day cooldown per template. That is roughly a few calls per active user per month, about 200 input and 60 output tokens each. A rough self-hosting estimate is under $0.001 per user per month on a small GPU instance shared with other work. This figure is **not measured**.
- **Compute and storage:** analytics runs on demand per user, cached for 24 h. Shadow logs are capped at 50 candidates per feed load and pruned after 30 days. Storage is a few KB per active user.
- **No new paid services** were added.

## 9. Known risks

| Risk | Severity | Mitigation / status |
|---|---|---|
| Identity is a client-sent header; anyone can act as anyone | **Critical, blocks launch** | Implement JWT auth before enabling any flag for real users |
| `APP_ENCRYPTION_KEY` falls back to a dev key outside production | High | Production throws without the key; move to KMS |
| `DB_SYNCHRONIZE=true` default | High | Set `DB_SYNCHRONIZE=false` and run migrations in production |
| Thresholds are untested assumptions | Medium | All marked provisional in `relationship-analytics/config.ts`; validate in shadow mode |
| Analytics cache is in memory | Low | Fine for a single instance; move to Redis or the DB before scaling out |
| Seeing a metric can still feel judgemental | Medium | Neutral copy, private only, consent-gated; user research needed |
| Public clues could be gamed | Medium | Activity clues need sustained samples; flag stays off until reviewed |

## 10. Outstanding product decisions

1. Final wording of every reflection and indicator: needs review by a relationship professional and diverse testers.
2. Whether "Usually replies" should be offered at all as a public clue.
3. Real thresholds for initiation lean, reply buckets and pace, to be set after shadow data.
4. Whether compatibility should ever influence ordering. Today it cannot. Any change needs a fairness review.
5. Data retention periods for assessments and check-ins. Currently kept until the user deletes them.
6. Whether and how conversation-content analysis is ever offered. It needs every participant's consent, a model, and a privacy impact assessment.
7. Appeal review workflow and owner. Appeals are stored but there is no admin tool.
8. Date-planning feature. Two metrics and one clue depend on it.

## 11. Remaining gaps (not implemented)

- Real authentication.
- An admin or review tool for appeals and shadow data.
- Content-based metrics: support balance, follow-up questions, boundaries, repair.
- Date-planning metrics.
- An LLM narrator.
- KMS.
- Native device testing (only web export screenshots were taken).
- Push to GitHub, pending the owner's approval.
