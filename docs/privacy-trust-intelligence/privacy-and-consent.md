# Privacy and Consent

## 1. Data inventory

| Data | Domain | Purpose | Legal basis (GDPR-style framing) | Default retention |
|---|---|---|---|---|
| Account and profile | core | Run the service | Contract | Life of account + 30 days |
| Messages | core | Messaging | Contract | Life of match + **[DECISION]** |
| Media (videos, photos) | core / S3 | Profiles | Contract | Life of account |
| Consent ledger | privacy | Proof of consent | Legal obligation | 6 years after withdrawal **[DECISION / legal review]** |
| Evidence Vault | evidence | User safety | Legitimate interest + user request | 2 years (user-configurable 90 days – 5 years); legal hold |
| Reports, cases, actions | moderation | Trust & safety | Legitimate interest / legal obligation | 3 years after case close **[DECISION]** |
| Conversation metadata events | analytics | Insights | **Consent** | Rolling window + 30 days |
| Metric snapshots, insights | analytics / insights | Insights | **Consent** | Until consent withdrawn (deleted within 30 days) |
| Coaching sessions | coaching | Coaching | **Consent** (`coaching.store`) | 180 days default; user can delete anytime |
| Audit log | audit | Accountability | Legal obligation | 7 years **[DECISION]** |

Special-category data (orientation, health and so on) is **not** inferred. `gender` and `genderPreference` are user-declared and used only for matching.

## 2. Consent model

Consents are granular, revocable and versioned. They are stored append-only in `privacy.consent`. The server enforces them on every collection and read path. The client only displays them.

| Purpose key | What the user agrees to | Default | Revoking does |
|---|---|---|---|
| `analytics.behavioral` | Record metadata about my conversations (timing, who started, plans made) to compute private insights | **Off** | Stops collection; deletes events and snapshots within 30 days |
| `insights.self` | Show me AI-phrased reflections about my patterns | Off | Hides and deletes generated texts |
| `insights.profile` | Publish selected insights on my profile (still previewed and chosen one by one) | Off | Unpublishes everything immediately |
| `analytics.share_compat` | Let my buckets be used in compatibility notes for people viewing me | Off | Removes me from others' compatibility notes |
| `coaching.store` | Keep my coaching history so the coach remembers context | Off (session-only memory otherwise) | Deletes stored sessions |
| `coaching.use_evidence` | Per use: let the coach read the specific vault items I attach | Asked each time | n/a |

Rules:
- **Unbundled.** No consent is required to use the app, and declining any of them never restricts core features.
- **Clear wording.** Plain-language screens with "What's collected / What's never collected / Who sees it / How to turn it off".
- **Re-prompt on policy change.** A material change to a purpose bumps `policy_version` and asks again.
- **Self-service access and deletion.** Settings → Privacy → "Download my data" / "Delete my insights" / "Delete my coaching history".

## 3. Screen-capture protection: platform capabilities and limitations

The capabilities below were checked against the `expo-screen-capture` source: v7.1.5 is the version that ships with SDK 53, and v58.0.6 is the latest. Expo's online docs could not be reached from the build environment, so re-check them when implementing.

| Capability | Android | iOS | Web |
|---|---|---|---|
| Block screenshots and recording | **Yes:** `FLAG_SECURE` via `preventScreenCaptureAsync` | **Partial:** v58 renders the window inside a secure text-field layer (iOS 13+), so captures show blank. This uses public UIKit APIs but relies on undocumented behavior that Apple could change. SDK 53's v7.1.5 only obscures **recordings**. | **No** |
| Detect screenshots | `addScreenshotListener`: Android 14+ uses `Activity.ScreenCaptureCallback` (`DETECT_SCREEN_CAPTURE`, normal permission); ≤13 needs media read permission **(not recommended)** | `userDidTakeScreenshotNotification`. Fires **after** the capture, so the image is already saved. | No |
| Detect recording or mirroring | Not exposed. `FLAG_SECURE` already blanks the output. | `UIScreen.isCaptured` + `capturedDidChangeNotification`. Used internally by the package; exposing it to JavaScript needs a small Expo Module. | No |
| App-switcher preview | `FLAG_SECURE` blanks it | `enableAppSwitcherProtectionAsync(blur)` (v58+) | n/a |
| Prevent copying text | `selectable={false}` | Same | CSS `user-select: none`; trivially bypassed |
| Prevent media download | Signed, short-lived URLs; no save action | Same | Same; DevTools can still fetch |
| Works in Expo Go | Basic APIs yes; custom module no | Same | — |

**Limitations to state honestly in the UI and in the App Store description:**
- Anyone can photograph the screen with another device, and nothing prevents that.
- iOS screenshots can only be **detected afterwards**, unless the secure-layer technique is shipped (see the decision in the requirements, P1.5).
- Rooted or jailbroken devices, accessibility-service abuse, and some casting setups can bypass `FLAG_SECURE`.
- The web build offers no meaningful protection. Recommendation: show sensitive screens on web only behind an explicit warning, or not at all.

**Never:**
- Notify the other user about a screenshot.
- Use private APIs.
- Block the vault, the report flow or accessibility features.

## 4. Watermarks

- They are pseudonymous: the code (`fl-` plus 4 base32 characters) is derived as HMAC(server secret, viewer_id ‖ day). Only the server can map it back, and only moderators can look it up, as an audited action.
- They are dynamic: the position drifts slowly and the time shows to the minute, which deters cropping.
- They are off by default; a user opts in for their own content. **[DECISION]** whether women and other at-risk users get a suggestion to turn it on during onboarding.
- They are never used to identify viewers to other users.

## 5. External AI providers

Today there are none: the coach is rule-based. The owner's plan is a self-hosted LLM. If any third-party model is used in the interim, these requirements apply:
- Zero data retention and no training, written into the contract.
- A region that matches the user base.
- No evidence, report or moderation data in prompts.
- Pseudonymized inputs: no names, handles or contact details.
- Documented in the public privacy policy.

See `ai-governance.md`.
