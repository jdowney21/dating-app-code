# Architecture Assessment — Privacy, Trust & Dating Intelligence

Status: draft for product-owner review · Branch: `feature/privacy-trust-dating-intelligence` · Assessed: 2026-12-15

This assessment covers the code on branch `pc-work` and the fixes on `claude/pc-work-fixes-*`. That is the code that runs on the owner's PC. `main` holds only the original scaffold.

The repository has no `CLAUDE.md`. Apart from the stock NestJS README it also has no project documentation, no CI configuration, no deployment configuration beyond a `Dockerfile` and `docker-compose.yml`, and no tests beyond the NestJS template's.

---

## 1. Current architecture

```
┌──────────────────────────── Expo app "Flick" (SDK 53, RN 0.79, React 19) ─────────────────────────────┐
│ App.tsx: bottom tabs  Home (video feed) · Discover (grid) · Chat (stack) · Coach (stack) · Profile     │
│ src/api/*.api.ts  → axios apiClient (src/api/client.ts) — sends hard-coded header x-user-id            │
│ src/hooks/use*.ts → per-resource data hooks                                                            │
│ src/components/*  → design system pieces (Button, Avatar, GradientHeader, MessageBubble, sheets…)      │
│ src/theme/*       → colors, spacing, typography, shadows tokens                                        │
└───────────────────────────────────────────────┬────────────────────────────────────────────────────────┘
                                                │ HTTP/JSON (no auth, CORS *)
┌───────────────────────────────────────────────▼────────────────────────────────────────────────────────┐
│ NestJS 11 backend (dating-backend/)                                                                    │
│ CurrentUserMiddleware: req.userId = header x-user-id || Jessie's id   ← trust boundary is the client  │
│ Modules: users, matches, videos(+S3 upload), video-likes, comments, messages, flagged-messages,        │
│          behavior, blocks, reports, lessons, coach, vibe(legacy)                                       │
│ TypeORM 0.3 · Postgres · synchronize: true (no migrations) · seed data in onModuleInit                 │
│ Global HttpExceptionFilter · no ValidationPipe · no rate limiting · no roles                           │
└───────────────┬───────────────────────────────────────────────┬────────────────────────────────────────┘
                │                                               │
        Postgres (single schema)                     AWS S3 bucket (videos, public URLs)
```

### Frontend
- **Stack:** Expo managed workflow (SDK 53), React Navigation 7 (tabs + stacks), axios, `expo-video`, `expo-image-picker`, `expo-linear-gradient` and `@gorhom/bottom-sheet`.
- **No native build configuration:** there is no `eas.json` and no `ios/` or `android/` folders. The app runs in Expo Go and on the web.
- **Design system:** theme tokens live in `src/theme/*`, reusable components in `src/components/*`, and the styling is a pink→orange gradient. New screens must reuse these.
- **Identity:** `src/api/client.ts` and `src/hooks/useMessages.ts` hard-code `CURRENT_USER_ID`.
- **Unused or misconfigured:** `react-native-dotenv` is still registered in `babel.config.js`, although Expo's `EXPO_PUBLIC_*` variables make it unnecessary. `react-native-deck-swiper` and `lodash` are installed but unused.

### Backend
- **Stack:** NestJS 11 + TypeORM + Postgres. Each feature is a module with `controller / service / entity / dto`.
- **`@CurrentUser()` decorator** (`src/common/decorators/current-user.decorator.ts`): the single place the backend reads identity from. When real authentication arrives, it changes here.
- **Seed data:** there are seed users, videos, lessons and messages, but the seed messages use a fake `matchId` (`match-jessie-jordan-001`) that doesn't match the UUID IDs in the `match_entity` table.
- **Uploads:** `UploadService` streams uploads to S3. The returned URLs are public, and there is no signing or expiry.
- **Docker:** the `Dockerfile` uses `node:18`, which has reached end-of-life.

### AI integrations
- There are **no external AI providers.** `coach.service.ts` gives rule-based keyword advice.
- **Private message text reaches the coach.** The client copies the text of flagged messages into the coach request (`ConversationScreen.goToCoach` → `CoachScreen` → `POST /coach`).
- The owner plans to build their own LLM later. Today there is no provider abstraction for it to plug into.

### Deployment
- There is no hosting, no CI and no infrastructure as code. The app has never been built for iOS.
- Local only: `docker-compose.yml` (backend + `postgres:15`), or a locally installed Postgres.

---

## 2. Existing functionality to reuse or extend

| Existing piece | Location | Reuse for | Required change |
|---|---|---|---|
| `FlaggedMessage` + `FlagReasonSheet` + `useFlaggedMessages` | backend `flagged-messages/`, `src/components/FlagReasonSheet.tsx` | Seed of the **Evidence Vault**. The "flag this message" interaction is the natural "preserve" entry point. | Store a reference and an encrypted snapshot of the message, not a free-text copy. Add the original timestamp and IDs, a hash chain and ownership checks. Stop auto-creating safety events. |
| `Report` entity, `ReportsService` | backend `reports/` | **Reporting intake** | Add new reasons (scam, impersonation, unauthorized publication, external URL evidence), evidence links, a case workflow and human review. Stop instant score deductions. |
| `Block` + feed filtering | backend `blocks/`, `videos.service.ts` | Exclusion lists for analytics and moderation | Extend filtering to matches, messages, comments and profiles. |
| `BehavioralEvent` + `BehaviorService` | backend `behavior/` | Becomes a **moderation safety signal** only | Move it under moderation. Cut its link to public alerts and the civility score. Weight signals by how reliable each reporter is. |
| `HeadsUpCard`, `getBehaviorAlert` | `src/components/HeadsUpCard.tsx`, `VideoFeedItem`, `DiscoverScreen` | UI pattern for a **private compatibility note** | Retire its current role as a crowd-sourced accusation, which conflicts with "No automatic public accusations". |
| `civilityScore` | `user.entity.ts`, `ProfileScreen` | Nothing in public | Retire, or keep as a private signal visible only to moderators. The spec forbids public numeric scores, and this one is easy to game. |
| Coach module + `CoachScreen` + lessons | backend `coach/`, `lessons/` | **AI insight layer A** (self-awareness) | Add a `CoachProvider` interface for the owner's own LLM, an encrypted coaching store and consent gates. |
| `@CurrentUser()` decorator | backend `common/` | Every authorization check | Back it with real authentication (JWT). |
| `User.intent`, `genderPreference` | `user.entity.ts` | Declared relationship intent for compatibility | Add declared communication preferences. |
| `MatchEntity.createIfNotExists`, `VideoLikesService` mutual-like logic | backend `matches/`, `video-likes/` | Match lifecycle events for analytics | Add `status` and `unmatchedAt`; emit events. |
| `MessageBubble` flag affordance | `src/components/MessageBubble.tsx` | "Preserve as evidence" action | Relabel the action and add the privacy notice. |
| Theme + components | `src/theme`, `src/components` | All new UI | None |

---

## 3. Findings that block or conflict with the initiative

Severity scale: **B** = blocker, **H** = high, **M** = medium.

| # | Finding | Severity | Why it matters |
|---|---|---|---|
| F1 | **No authentication.** Identity is the client-supplied `x-user-id` header, so anyone can act as anyone. | B | Every requirement about authorization, reauthentication, audited access and cross-account leakage depends on real identity. |
| F2 | `GET /messages/:matchId` does no participant check, and `POST /messages` and `POST /comments` accept `senderId`/`userId` from the request body. | B | Anyone can read or forge private conversations. |
| F3 | `PATCH`/`DELETE /flagged-messages/:id` have no ownership check. | H | Another user could edit or destroy someone's evidence. |
| F4 | Two unique reporters automatically show a **public "heads up" alert** about a person. Reports and flags instantly lower `civilityScore`. Removing a flag does not reverse the event. | H | This conflicts with "no automatic public accusations", "human review" and "protection against coordinated false reporting". Two colluding accounts can brand anyone. |
| F5 | Flagging a message (private documentation) automatically creates a safety event against the sender. | H | Mixes the evidence and moderation domains, and turns private notes into accusations. |
| F6 | Flagged message text goes to the coach. | M | Evidence and coaching data must stay separate. This should require explicit, per-use consent. |
| F7 | `synchronize: true` and no migrations. | H | The spec requires migrations and rollback, and auto-sync can drop columns. |
| F8 | No `ValidationPipe` or DTO validation, and no rate limiting. | H | Opens the door to injection of unexpected fields (for example, a user setting their own `isPremium` or `civilityScore` via `PATCH /users/me`) and to spam and gaming. |
| F9 | S3 video URLs are public and permanent. | M | Conflicts with "prevent unauthorized media downloads where feasible". |
| F10 | Expo SDK 53 with no development build. | H | The iOS screenshot prevention and app-switcher protection APIs only exist in newer `expo-screen-capture` versions, and custom native capture detection needs a development build (EAS). |
| F11 | Seed `matchId` mismatch, and the Chat list is hard-coded. | M | Messaging must work for real before analytics on it means anything. |
| F12 | The legacy `vibe` module uses integer IDs and is unused by the app. | M | Remove it, or fold it into the new domains, to avoid confusion. |
| F13 | `node:18` in the Dockerfile; `NODE_TLS_REJECT_UNAUTHORIZED` handling. | M | Upgrade to Node 22 LTS. The TLS override is now opt-in but must never reach production. |

**Conclusion:** the initiative needs a **Phase 0 — Foundations** before Phase 1: authentication, authorization fixes, validation, migrations, feature flags, audit logging, an Expo SDK upgrade and EAS development builds. See `implementation-roadmap.md`.

---

## 4. Missing technical dependencies

| Need | Recommendation | Notes |
|---|---|---|
| Authentication | `@nestjs/jwt` + `passport-jwt`, short-lived access tokens and rotating refresh tokens. Passwords hashed with `argon2`. **Sign in with Apple** (required by App Store guideline 4.8 when other social logins are offered). | Store tokens on the device with `expo-secure-store`. |
| Reauthentication | `expo-local-authentication` (Face ID / Touch ID / device PIN) plus a server-side short-lived "step-up" token | Needed before evidence export |
| Validation | `class-validator` + `class-transformer`, and a global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })` | |
| Rate limiting | `@nestjs/throttler` | Anti-spam and anti-gaming |
| Migrations | TypeORM migrations CLI, with a baseline migration generated from the current entities | Turn `synchronize` off |
| Feature flags | An in-house `feature_flags` table with a `FeatureFlagsService` and a `GET /config/flags` endpoint | No vendor needed at this scale |
| Encryption at rest | Envelope encryption: AWS KMS key encryption keys plus per-record data encryption keys (AES-256-GCM via Node `crypto`). S3 SSE-KMS for media. | AWS is already in the stack. Postgres disk encryption comes from the managed provider. |
| Jobs and scheduling | `@nestjs/schedule` to start; BullMQ + Redis once load requires it | Metric computation, retention purges |
| Audit logging | An append-only `audit_log` table with hash chaining | Moderator access, exports |
| Screen capture | Upgrade to `expo-screen-capture` ≥ 58 (Expo SDK 58) | See `privacy-and-consent.md` §Platform |
| Capture-state UI | A small Expo Module exposing iOS `UIScreen.isCaptured` / `capturedDidChangeNotification` to JavaScript, unless the upgraded package exposes it | Needs a development build |
| Signed media | S3 presigned GET URLs or CloudFront signed URLs | |
| Moderator console | A separate admin web app (Expo web or Vite + React) behind role-based access control, with the API under `/admin` | |
| AI provider abstraction | A `CoachProvider` / `InsightNarrator` interface with the rule-based implementation as the default | The owner's own LLM drops in later |
| Testing | Jest (already present), `@testcontainers/postgresql` for integration tests, `@faker-js/faker` for synthetic data, Maestro for device end-to-end tests | |
| Builds | EAS Build + EAS Submit, plus an Apple Developer account | |

---

## 5. Files that will require modification

**Backend (`dating-backend/`)**
- `src/main.ts`: `ValidationPipe`, helmet, CORS allow-list, throttler.
- `src/app.module.ts`: new modules (`auth`, `privacy`, `evidence`, `moderation`, `analytics`, `insights`, `feature-flags`, `audit`).
- `src/config/database.config.ts`: `synchronize: false`, migrations path, per-domain DB roles.
- `src/common/middleware/current-user.middleware.ts`: replaced by a JWT guard.
- `src/common/decorators/current-user.decorator.ts`: kept, but reads from the verified token.
- `src/messages/*`: participant authorization, server-side `senderId`, event emission, encryption.
- `src/comments/*`: server-side `userId`.
- `src/matches/*`: user pair, status, unmatch, participant checks.
- `src/flagged-messages/*`: migrated into `src/evidence/*`.
- `src/reports/*`: migrated into `src/moderation/*`.
- `src/behavior/*`: moved under moderation, with alerts and score coupling removed.
- `src/users/*`: auth fields, account status and pause, privacy settings; `isPremium`/`civilityScore` no longer writable.
- `src/coach/*`: provider interface and consent gates.
- `src/videos/*`: signed URLs, watermark metadata.
- `src/vibe/*`: removed.
- New: `src/migrations/*`, `test/*`.
- `Dockerfile`: Node 22.

**Frontend (root)**
- `App.tsx`: auth flow, privacy provider, app-switcher protection, routes for the vault, insights and settings.
- `src/api/client.ts`: bearer token, refresh, no hard-coded user.
- `src/hooks/useMessages.ts`: no hard-coded sender.
- `src/screens/ConversationScreen.tsx`: capture protection, privacy notice, "preserve" action.
- `src/screens/ProfileScreen.tsx`: insight preview and publish controls; civility score display removed.
- `src/screens/CoachScreen.tsx`: consent, protection.
- `src/screens/ChatScreen.tsx`: real match list.
- `src/components/HeadsUpCard.tsx`, `VideoFeedItem.tsx`, `DiscoverScreen.tsx`: alerts replaced by private compatibility notes.
- `src/components/MessageBubble.tsx`, `FlagReasonSheet.tsx`: preserve and report flow.
- `app.json`: plugins (`expo-screen-capture`, `expo-secure-store`, `expo-local-authentication`), iOS bundle ID, Android package.
- `package.json`: SDK upgrade and new dependencies.
- `babel.config.js`: remove the dotenv plugin.
- New: `src/privacy/*` (PrivacyProvider, `useSensitiveScreen`, Watermark, PrivacyNotice), `src/screens/EvidenceVault*.tsx`, `src/screens/Insights*.tsx`, `src/screens/PrivacySettingsScreen.tsx`, `eas.json`.

**New app:** `admin/` (moderator console).
