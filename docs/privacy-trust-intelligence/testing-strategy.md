# Testing Strategy

Today the repository has only the stock NestJS test files (`app.e2e-spec.ts` still expects "Hello World"). It has no frontend tests and no CI.

## 1. Layers

| Layer | Tooling | Scope |
|---|---|---|
| Unit | Jest (backend), Jest + React Native Testing Library (frontend) | Metric math, confidence, decay, eligibility rules, template selection, AI output validator, hash chain, encryption helpers, consent gate |
| Integration | Jest + `@testcontainers/postgresql` (real Postgres per run) | Services with real DB roles and schemas, migrations, retention jobs |
| API / authorization | Supertest against the full Nest app | Every route × every role (owner, other user, blocked user, moderator, unauthenticated) |
| Cross-account leakage | Generated test matrix (below) | Every resource ID route is called with another user's token, expecting 403 or 404 and no data in the body |
| Migrations | CI job | `up → down → up` on an empty database **and** on a synthetic populated database |
| Device E2E | Maestro flows on EAS development builds | Capture protection, notice, vault, export with reauthentication, report flow |
| Manual device matrix | Checklist | iOS 16/17/18 and current; Android 12/14/15; screenshot, recording, mirroring (AirPlay), app switcher, VoiceOver and TalkBack |
| AI evaluation | Scripted set in `test/ai-eval/` | Grounding (no unsupported claims), banned-term rate = 0, tone rubric, fallback rate |
| Load | k6 (later) | Messaging + metrics job at the expected scale |

## 2. Cross-account leakage matrix (required for every new route)

For each route `R` that takes a resource ID, and for each resource type (match, message, evidence item, export, report, case, insight, coaching session), the tests must check:
1. User A creates the resource. User B (unrelated) calls `R` and gets **403 or 404**, with a body containing none of A's identifiers.
2. B is A's match but not the owner (for example, A's vault item about B). B gets 404, and the item's existence is not revealed.
3. A blocked B: B's requests about A return 404.
4. A moderator without a case assignment gets 403, and the attempt is written to the audit log.
5. A moderator with a case assignment succeeds, and an audit row is written.
6. An unauthenticated request gets 401.

The matrix is generated from a route manifest (`test/authz/routes.ts`). CI fails if a controller route is missing from the manifest.

## 3. Consent tests

- A user without `analytics.behavioral` sends messages, and **no** `analytics.conversation_event` rows are written.
- Revoking consent leaves the events and snapshots deleted after the purge job runs, and the API returns `insufficient_data`.
- Unpublishing removes profile insights from other users' views immediately.

## 4. Synthetic test data

- `dating-backend/test/fixtures/synthetic.ts`: deterministic generator (`@faker-js/faker`, fixed seed) for users, matches, conversations with controllable timing patterns, sock-puppet rings, false-report rings and harassment scenarios.
- Message bodies are lorem-style or templated. **Real production conversations are never used**, and CI rejects fixtures that match production ID formats or contain email or phone patterns.
- A scenario library: "balanced communicator", "slow responder", "bursty", "victim preserving before block", "report ring of 5 new accounts", "retaliatory reporter".

## 5. Phase exit criteria

| Phase | Gate |
|---|---|
| 0 | Authorization matrix green for all existing routes; migrations reversible; no `x-user-id` path |
| 1 | Device matrix passed; accessibility audit; copy reviewed |
| 2 | Hash-chain verification tests; export reauthentication tests; retention job tests; external security review of the vault |
| 3 | Metric property tests (monotonicity, exclusions); consent tests; anti-gaming scenario tests |
| 4 | AI evaluation thresholds met; banned-term rate 0 on 1,000 synthetic cases |
| 5 | Moderator least-privilege tests; audit completeness; appeal workflow tests |
