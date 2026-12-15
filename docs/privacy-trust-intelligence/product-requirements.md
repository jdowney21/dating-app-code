# Product Requirements — Privacy, Trust & Dating Intelligence

Status: draft for review. Open decisions are marked **[DECISION]** and collected in `implementation-roadmap.md` §Questions.

## Vision

Flick should encourage authentic dating, protect people from becoming content for someone else's social media, promote accountability, and offer compatibility insight people can actually use. People should feel safe being vulnerable here.

**Principles, in priority order:** personal safety → informed consent → privacy → transparency → user autonomy → engagement.

**Non-goals:**
- Guaranteeing that screenshots are impossible.
- Public desirability or "quality" scores.
- Diagnosing or labeling people.
- Notifying people about screenshots.
- Training AI on private data.

## Personas

| Persona | Need |
|---|---|
| **Dater** | Talk openly without ending up on TikTok. Understand their own patterns. |
| **Evaluator** | Know whether a match's communication style fits theirs before investing time. |
| **Person being harassed** | Preserve proof quickly, before blocking, and report it safely. |
| **Moderator** | Review cases with only the information needed, make fair decisions, and leave an audit trail. |
| **Reported person** | Be treated fairly, see the outcome of enforcement against them, and appeal. |

---

## Phase 1 — Privacy and screen-capture protection

Feature flag: `privacy.capture_protection` (on by default once released; it collects no data).

| ID | Requirement | Acceptance criteria |
|---|---|---|
| P1.1 | Sensitive screens are marked declaratively (`useSensitiveScreen('messages')`). | Covered screens: profile detail, conversation, shared photo viewer, coach chat, personal-info settings, Evidence Vault, report flow, insights. |
| P1.2 | Android: `FLAG_SECURE` on sensitive screens. | Screenshots and recordings come out black. The recents preview is blank. Cleared when the user leaves the screen. |
| P1.3 | iOS: screenshot detection via `UIApplication.userDidTakeScreenshotNotification` (exposed through `expo-screen-capture` `addScreenshotListener`). | After a screenshot, the privacy notice appears to the **person who took it only**. Nothing is sent to the other user. |
| P1.4 | iOS: screen recording and mirroring detection (`UIScreen.isCaptured`). | While a capture is active, sensitive content is replaced by an obscuring overlay with the notice. Content returns when the capture stops. |
| P1.5 | iOS: screenshot prevention through `preventScreenCaptureAsync` (SDK ≥ 58). | Behavior documented in the limitations; **[DECISION]** whether to ship it (it relies on secure-field rendering behavior that Apple does not document). |
| P1.6 | App-switcher protection: iOS `enableAppSwitcherProtectionAsync` blur; Android via `FLAG_SECURE`. | No sensitive content is visible in the app switcher. |
| P1.7 | Optional pseudonymous dynamic watermark: a faint, tiled, rotating per-viewer code (for example `fl-7Q2K · 14:32`) over photos and conversations. | Off by default; a user turns it on for their own content. The code maps to a viewer only through a server lookup available to moderators. It never shows names, emails or IDs. It meets contrast and VoiceOver requirements (decorative, hidden from screen readers). |
| P1.8 | Copy and download controls. | Message text is not selectable. No "save image" on shared photos. Media is served through short-lived signed URLs. The user can still copy their **own** messages. |
| P1.9 | Accessibility is preserved. | VoiceOver and TalkBack still read protected content. Overlays don't trap focus. Dynamic Type is supported. Reduced Motion disables the watermark drift. |
| P1.10 | Safety documentation is never blocked. | Every protected screen has a visible "Save to Evidence Vault" action. The report flow itself is **not** capture-blocked on iOS, so people can document abuse. **[DECISION]** whether to also allow screenshots inside the vault and report screens on Android. |
| P1.11 | Privacy notice copy. | Exact text: *"Private conversations aren't public content. Please respect the privacy of the people you meet here."* Shown on first open of a conversation, after a detected screenshot, during a detected recording, and in onboarding. |
| P1.12 | Honest messaging. | The UI and docs never claim screenshots are impossible. The wording is "We make capturing harder and remind people to be respectful." |
| P1.13 | Web build | Documented as unprotected (see `privacy-and-consent.md`). Sensitive screens show the notice. **[DECISION]** whether to disable sensitive screens on web entirely. |
| P1.14 | No screenshot notifications to the other user | Hard requirement. Screenshot events are not stored server-side by default. |

## Phase 2 — Private Evidence Vault and reporting

Feature flag: `evidence.vault` and `moderation.reporting_v2`.

| ID | Requirement | Acceptance criteria |
|---|---|---|
| E2.1 | Preserve selected messages or a whole conversation. | Multi-select in the conversation, or "Preserve entire conversation". The snapshot stores message IDs, sender IDs, **server** timestamps, match ID, the capture time and the app version. |
| E2.2 | Preserve profile information. | Snapshot of the counterpart's public profile fields and media references at capture time. |
| E2.3 | Preserve before blocking or unmatching. | Block and unmatch sheets offer "Save conversation to your vault first" (checked by default). |
| E2.4 | Access after unmatching or blocking | Vault items stay readable by their owner, independent of match status. |
| E2.5 | Secure export | PDF and JSON bundle with a manifest of SHA-256 hashes. Requires reauthentication (biometric or password) within the last 5 minutes. The download link expires after 15 minutes and works once. |
| E2.6 | Tamper evidence | Each item stores `content_hash` and `prev_hash` (a per-owner hash chain), and the export includes a verification manifest. The server-side snapshot comes from the database, not the client. |
| E2.7 | Report categories | Harassment, threats, financial scam, impersonation, unsolicited sexual content, unauthorized publication of private interactions, underage, spam, other. |
| E2.8 | External URLs | Up to 10 social media URLs per report, with platform detection and an optional note. URLs are stored, not crawled, unless a moderator requests it. **[DECISION]** whether to offer archival fetching. |
| E2.9 | No notification to the reported party | Saving evidence never notifies anyone. Filing a report doesn't notify the reported party until enforcement, and even then never reveals who reported. |
| E2.10 | Encryption | TLS 1.2+ in transit. Envelope encryption (KMS + AES-256-GCM) at rest for snapshot payloads. Media through SSE-KMS. |
| E2.11 | Authorization | Only the owner reads their own vault. Moderators see vault items **only** when the owner attaches them to a report, and every access is logged. |
| E2.12 | Retention | Default retention is 2 years, user-configurable between 90 days and 5 years, plus "delete now". A legal hold blocks deletion while a case is open. **[DECISION]** on the defaults. |
| E2.13 | No AI training | Evidence and reports are excluded from every training and analytics dataset by schema separation and policy. |

## Phase 3 — Behavioral analytics engine

Feature flag: `analytics.engine`. Collection is **off** until the user grants the `analytics.behavioral` consent. Details are in `behavioral-metrics.md`.

| ID | Requirement |
|---|---|
| A3.1 | Metrics are computed only from metadata events (sent, received, initiated, date proposed or confirmed). Message bodies are never read. |
| A3.2 | Granular consent: (a) compute private insights, (b) show observed insights on my profile, (c) use my data in other people's compatibility notes. Each can be revoked independently, and revoking deletes the derived data. |
| A3.3 | Rolling window (default 90 days, configurable 30–180), time decay (half-life of 30 days), minimum sample sizes and confidence thresholds before display. |
| A3.4 | Exclusions: blocked, reported (pending or upheld), moderation-flagged and spam-suspected counterparts, and conversations the user never replied to. |
| A3.5 | Paused accounts and inactive gaps longer than 7 days are removed from time-based metrics. |
| A3.6 | No exact timestamps or "last seen" exposure. Public outputs are coarse buckets only. |
| A3.7 | Anti-manipulation: count unique counterparts, cap the contribution per counterpart, require a reciprocal reply, and ignore counterparts flagged as low-trust. |
| A3.8 | Users can see every metric about themselves, with an explanation. |

## Phase 4 — AI dating insights

Feature flags: `insights.self` (A), `insights.profile` (B), `insights.compatibility` (C). Details are in `ai-governance.md`.

| Layer | Visible to | Consent | Source |
|---|---|---|---|
| **A. Self-awareness** | The owner only | `analytics.behavioral` + `insights.self` | Deterministic metrics + declared preferences + optional coaching context. AI phrases a reflective question. |
| **B. Profile insights** | Potential matches | Explicit opt-in **per insight** after preview | Approved templates only. No free-form AI text in public. Each insight is labeled **Observed** (from behavior) or **Self-described** (from the user). |
| **C. Compatibility** | The evaluator only | The evaluator's consent plus the subject's `analytics.share_compat` | Comparison of the evaluator's declared preferences with the subject's published, or share-consented, buckets. AI explains the comparison. |

Requirements:
- **B:** preview, hide, dispute and "why am I seeing this" for every insight. A disputed insight is hidden until resolved.
- **All layers:** every insight has an explanation listing its inputs ("Based on 14 conversations over 90 days").
- **Prohibited:** diagnoses, labels (narcissist, manipulator, cheater, emotionally unavailable…), and inference of orientation, health, disability or any other sensitive characteristic.
- **Coaching:** coaching conversations never feed layers B or C.
- **Deletion:** opting out deletes the derived data within 30 days, and the user can request immediate deletion.

## Phase 5 — Trust and safety

Feature flag: `moderation.console`.

| ID | Requirement |
|---|---|
| T5.1 | Case types: harassment, threats, financial scams, impersonation, repeated boundary violations, unsolicited sexual content, unauthorized distribution of private interactions, retaliatory or fraudulent reports. |
| T5.2 | Safety signals live in the moderation domain only. They never feed compatibility analytics, and analytics never feed enforcement. |
| T5.3 | No automatic public accusations. The current "heads up" alert is retired (or replaced by neutral, moderator-approved safety interstitials **[DECISION]**). |
| T5.4 | Automation may only triage, rate-limit or temporarily restrict, and only for clear-cut categories such as spam bursts. Suspensions, bans and visible labels require human review. |
| T5.5 | Appeals: the reported person gets the decision, the policy cited and an appeal path. A second moderator reviews the appeal. |
| T5.6 | Every moderator view and action is written to the hash-chained audit log, and reviewers see the reason for each access. |
| T5.7 | Coordinated false reporting: reporter-reliability weighting, clustering of reports by time window and account age, and detection of retaliation ("reported right after being reported"). |
| T5.8 | Privacy-preserving console: pseudonymous IDs by default, content shown only within the case, PII revealed on demand with a recorded reason, and no bulk export. |
| T5.9 | User content and AI inputs are treated as untrusted: escaped rendering, prompt-injection defenses and attachment scanning. |

## Feature flags summary

| Flag | Default | Data collection |
|---|---|---|
| `privacy.capture_protection` | on after QA | none |
| `privacy.watermark` | off | none |
| `evidence.vault` | off → beta | user-initiated |
| `moderation.reporting_v2` | off → beta | user-initiated |
| `moderation.console` | off (staff only) | — |
| `analytics.engine` | off | needs per-user consent |
| `insights.self` / `insights.profile` / `insights.compatibility` | off | needs per-user consent |
