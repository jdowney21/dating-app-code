# Privacy and consent: relationship readiness additions

The full design is in [privacy-trust-intelligence/privacy-and-consent.md](privacy-trust-intelligence/privacy-and-consent.md) and [threat-model.md](privacy-trust-intelligence/threat-model.md). This page covers what is **implemented**.

## Consent purposes (`consent/consent.purposes.ts`, policy version `2026-12-rr1`)
| Purpose | Allows | Withdrawal deletes |
|---|---|---|
| `readiness.assessment` | Storing assessment answers | Assessments and responses |
| `coach.private` | Goals, check-ins, reflections | Goals, check-ins, all coaching insights |
| `analytics.behavioral` | Metadata-only patterns | Observations, metrics, metric-derived reflections |
| `analytics.content` | **Cannot be granted.** Not built | – |
| `matching.personalization` | Preferences and compatibility | Preferences; shadow rows where the user is viewer or candidate |
| `insights.public` | Publishing profile clues | Published clues and appeals |

- Everything defaults to off.
- The ledger (`analytics_consent`) is append-only, and consent only counts if it was given under the current policy version.
- Granting, withdrawing and deleting data are all written to `analytics_audit_events`.

## Security measures implemented
- **Encryption at rest:** reflection text, goal titles, check-in notes and appeal messages use AES-256-GCM with per-user AAD (`v1:` format). Production requires `APP_ENCRYPTION_KEY`.
- **Owner-only access:** another user's resources return 404, not 403.
- **Strict validation:** unknown fields cause a 400.
- **Message text is never read** by analytics, and the messaging code is unchanged. Messages are not end-to-end encrypted today; this work neither weakens nor changes that.
- **No logging** of messages, answers, disclosures or prompts.
- **Not used to train models.** No data is used for training. Doing so would need separate, informed authorization.
- **Blocks are honoured:** blocked people are excluded from analytics and can't see a user's public clues.
- **Synthetic data only** in tests.

## Not yet secure
Identity comes from the `x-user-id` header. **No flag should be enabled for real users until JWT authentication exists.**
