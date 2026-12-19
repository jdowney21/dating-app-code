# Implementation Roadmap

> **Status update (branch `feature/relationship-readiness`):** the consent ledger, audit log, feature flags, field encryption and migrations (part of Phase 0) are built, along with the Phase 3 analytics engine (metadata only), Phase 4A private insights (coach reflections + growth dashboard), Phase 4C compatibility (shadow mode) and Phase 4B public profile insights (behind a disabled flag). All of it is merged with the Relationship Readiness plan. **Still outstanding:** real authentication (the core of Phase 0), Phases 1, 2 and 5. See [../relationship-readiness-implementation-plan.md](../relationship-readiness-implementation-plan.md).

Effort is given in developer-weeks for one experienced full-stack developer working with AI assistance. Treat it as a planning estimate, not a commitment.

## 1. Recommended order

```
Phase 0  Foundations ───────────┐  (blocks everything)
Phase 1  Capture protection ────┤  ships early: no data collection, big trust win
Phase 2  Evidence Vault + reporting v2
Phase 5  Trust & safety console (moderation must exist before reports scale)
Phase 3  Analytics engine (consent first)
Phase 4A Private self-awareness insights
Phase 4C Private compatibility notes
Phase 4B Public profile insights (last: most reputational risk)
```

**Why this order:**
- **Phase 0 first:** nothing about authorization can be true until identity is real.
- **Phase 1 next:** it is independent and collects no data.
- **Phases 2 and 5 together:** evidence without someone reviewing reports is a dead end.
- **Phase 3 before 4:** insights need metrics with enough history behind them.
- **4B last:** public insights carry the most reputational risk.

## 2. Phases, scope and complexity

| Phase | Scope | Complexity | Estimate |
|---|---|---|---|
| **0. Foundations** | JWT auth + Sign in with Apple + email/password; `expo-secure-store`; remove `x-user-id`; participant checks on messages, comments and flagged messages; `ValidationPipe` + DTO validation; throttler; migrations baseline (`synchronize` off); fix the seed `matchId` and a real Chat list; feature-flag service; audit log; Expo SDK 53 → 58 upgrade; EAS development builds; Node 22; drop `vibe`; account deletion (an App Store requirement) | **L** | 4–6 wks |
| **1. Capture protection** | `PrivacyProvider`, `useSensitiveScreen`; Android `FLAG_SECURE`; iOS screenshot listener + notice; iOS capture overlay (small Expo Module for `isCaptured`); app-switcher blur; optional watermark; non-selectable text; signed media URLs; web limitations banner; accessibility pass | **M** | 2–3 wks |
| **2. Evidence Vault + reporting v2** | `evidence` schema, envelope encryption with KMS, server-side snapshots, hash chain, vault UI, "preserve before block/unmatch", export (PDF/JSON + manifest) with biometric step-up, retention jobs, new report categories, external URLs, attaching vault items, migrating `flagged_message` and `report` | **L** | 4–5 wks |
| **5. Trust & safety** | `moderation` schema; cases, actions, appeals; role-based access control (moderator / senior / admin); admin web console; case-scoped access; reliability weighting; ring and retaliation detection; retire HeadsUp alerts and the `civilityScore` coupling; enforcement notices to users | **XL** | 5–7 wks |
| **3. Analytics engine** | Consent UI + ledger; event emitter on messaging and match lifecycle; `analytics` schema with a restricted role; nightly job; metric library + confidence; exclusions and gap handling; "My insights data" screen; deletion on revoke | **L** | 3–4 wks |
| **4A. Self-awareness** | Narrator interface; rule-based narrator; facts payload; validator; insight cards in the Coach tab; `coaching` schema with encryption | **M** | 2 wks |
| **4C. Compatibility** | Declared-preference onboarding; comparison rules; private note on profile and video view; share-consent | **M** | 2 wks |
| **4B. Profile insights** | Templates, preview / publish / hide / dispute flows, badges and explanations, 14-day cadence, dispute queue in moderation | **M** | 2 wks |
| **Own LLM integration** | `OwnLlmNarrator` / `OwnLlmCoach`, hosting, evaluation harness | **L** (depends on the model) | 3+ wks |

**Total:** roughly 24–32 developer-weeks before the own-LLM work. An external security review is recommended before the Phase 2 and 5 launches.

## 3. Expected infrastructure and AI costs (early stage, approximate)

Prices change, so verify them before purchasing. Nothing has been purchased.

| Item | Estimate | Notes |
|---|---|---|
| Apple Developer Program | $99 / year | Required for TestFlight and the App Store |
| Google Play Console | $25 one-time | If Android ships |
| API hosting (Render, Railway, Fly or AWS App Runner) | $10–50 / month | One small instance to start |
| Managed Postgres | $15–60 / month | Needs encryption at rest, backups and point-in-time recovery |
| AWS S3 + CloudFront (video) | $5–100+ / month | **Biggest variable.** Video bandwidth scales with users. Transcoding (MediaConvert) costs extra if added. |
| AWS KMS | About $1 / key / month + request fees | 3–5 keys (evidence, moderation, coaching, messages) |
| Redis / queue (later) | $0–30 / month | Only when nightly jobs need it |
| Expo EAS | Free tier to start; paid plan if build queues are too slow | |
| Error monitoring (Sentry or similar) | $0–30 / month | Scrub PII |
| Transactional email (auth, export notices) | $0–20 / month | |
| **AI: rule-based (phases 4A/C at launch)** | $0 | Recommended until the own LLM is ready |
| **AI: self-hosted LLM** | About $300–1,500+ / month for an always-on GPU; less with scale-to-zero or serverless GPUs | Depends heavily on model size |
| **AI: hosted API (interim alternative)** | Typically cents to a few dollars per thousand short generations | Needs zero-retention terms; see `ai-governance.md` |
| External security review / pen test | $3k–15k one-time | Recommended before the vault launches |
| Legal review (privacy policy, retention, minors) | Varies | Strongly recommended for a dating app |

## 4. Privacy and security risks (summary)

1. No authentication today: every private feature is moot until Phase 0 ships.
2. The crowd-sourced "heads up" alerts and the instant `civilityScore` deductions are a fairness and defamation risk, open to abuse by report rings.
3. Even bucketed insights can identify people in a small user base, so raise the thresholds at launch.
4. Users and reviewers may over-trust screenshot prevention. Keep the copy honest.
5. Evidence and coaching stores are high-value targets, so they need envelope encryption, step-up reauthentication and audit.
6. Moderator insider access must be case-scoped and logged.
7. AI may hallucinate or attach labels to people, so it gets facts-only inputs, a validator and template fallback.
8. Secrets hygiene: a token was previously committed to the public repo and must be rotated. Consider making the repo private.

See `threat-model.md` for the full list.

## 5. Questions requiring product-owner decisions

1. **iOS screenshot blocking:** ship `preventScreenCaptureAsync`'s secure-layer technique (public APIs, undocumented behavior), or detection + notice only?
2. **Documenting abuse:** should Android allow screenshots on the Evidence Vault and report screens (documentation), or rely on in-app preserve and export only?
3. **Web build:** disable sensitive screens on web, or allow them with a warning banner?
4. **Watermarks:** off by default for everyone, or suggested during onboarding?
5. **HeadsUp alerts:** remove completely, or replace with moderator-approved, neutral safety interstitials ("This account is under review", shown only after human confirmation)?
6. **`civilityScore`:** delete it, or keep it as a moderator-only internal signal? It currently shows on the user's own profile.
7. **Message encryption:** application-level encryption of all message bodies (stronger, but complicates moderation and search), or database-level encryption only plus application-level encryption for the vault, reports and coaching?
8. **Retention defaults:** evidence 2 years? Closed cases 3 years? Audit log 7 years? Coaching 180 days? Messages after unmatch?
9. **External URL evidence:** store links only, or offer archival snapshots (adds crawling cost and legal considerations)?
10. **Login methods:** email + password + Sign in with Apple, or phone/SMS (costs money per verification)?
11. **AI before the own LLM:** stay rule-based, or use a hosted API with zero-retention terms in the interim?
12. **Moderation staffing:** who reviews reports at launch (the owner? contractors?), and what response time do we promise?
13. **Age assurance:** 18+ only. Self-declared birth date, or an ID verification vendor?
14. **Android:** ship on Android at launch or iOS only? This affects the testing matrix and the Play Console.
15. **Repository visibility:** make the GitHub repo private before security-sensitive code lands?
16. **Jurisdictions:** which countries at launch? This drives GDPR, CCPA and other consent and retention rules.

## 6. Guardrails for implementation sessions

- Work only on `feature/privacy-trust-dating-intelligence` or sub-branches. Never push to `main`.
- No deployments, production migrations or purchases without explicit approval.
- Each major capability goes behind its feature flag, defaulting to off.
- Real user conversations are never used in tests.
