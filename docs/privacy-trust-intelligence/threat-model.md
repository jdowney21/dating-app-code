# Threat Model

Method: assets × actors, with STRIDE noted per threat. "Today" marks risks present in the current code.

## 1. Assets

1. Private messages
2. Profile media
3. Evidence Vault items
4. Reports and moderation records
5. Coaching conversations
6. Behavioral metrics and insights
7. Consent records
8. Credentials and sessions
9. Encryption keys
10. The audit log

## 2. Actors

| Actor | Goal |
|---|---|
| **Content farmer** | Screenshots dates and chats for social media views or money |
| **Harasser / stalker** | Track activity times, find someone after a block, intimidate |
| **Scammer** | Romance or financial fraud, moving the conversation off-platform |
| **False-report ring** | Several accounts reporting one person to get them banned or branded |
| **Retaliator** | Files a report right after being reported |
| **Analytics gamer** | Inflates their own insights with sock puppets |
| **Curious or malicious insider** | A moderator browsing private data |
| **Account takeover** | Stolen phone or credentials, used to export a victim's vault |
| **External attacker** | API abuse, injection, key theft |
| **Prompt injector** | Gets the AI to leak data or say harmful things |

## 3. Threats and mitigations

| # | Threat | STRIDE | Today | Mitigation |
|---|---|---|---|---|
| T1 | Impersonate any user by setting the `x-user-id` header | S | **Yes** | JWT authentication; header removed (Phase 0) |
| T2 | Read anyone's conversation via `GET /messages/:matchId` | I | **Yes** | Participant check on every message route; cross-account tests |
| T3 | Forge messages or comments by setting `senderId`/`userId` | S/T | **Yes** | Server-assigned author; DTO whitelist |
| T4 | Edit or delete another user's flagged messages | T | **Yes** | Owner check; evidence becomes append-only |
| T5 | Set your own `isPremium` / `civilityScore` via `PATCH /users/me` | E | **Likely** (no whitelist) | `ValidationPipe` whitelist; read-only fields |
| T6 | Two colluding accounts trigger a public "heads up" alert | T/R | **Yes** | Alerts retired; human review; reliability weighting |
| T7 | Screenshot or record a private chat | I | Yes | Phase 1 protections, notice, watermark (deterrence, not prevention) |
| T8 | Media scraping through permanent public S3 URLs | I | **Yes** | Signed URLs, short TTL, private bucket |
| T9 | Infer someone's schedule from insights | I | n/a | Buckets only, 14-day publication cadence, no time-of-day data |
| T10 | Account takeover exports the vault | I | n/a | Step-up reauthentication, single-use expiring links, export notification **to the owner**, audit |
| T11 | Tampering with evidence (by the user or an insider) | T/R | n/a | Server-built snapshots, hash chain, append-only, export manifest |
| T12 | A moderator browses data outside a case | I/E | n/a | Case-scoped access, reason prompts, audit, second-person review of access logs |
| T13 | Coordinated false reports | T | **Yes** | Clustering (time window, account age, device and IP hashes), reliability scores, human review, appeals |
| T14 | Retaliatory reports | T | Yes | Detection of reports filed right after being reported, plus reviewer context |
| T15 | Sock-puppet metric inflation | T | n/a | Distinct-counterpart rules, caps, reciprocity, account-age exclusion |
| T16 | Prompt injection through coach input | I/T | n/a | Facts-only narrator; user text as data; no tools; output validation |
| T17 | KMS key or DB credential leak | I | `.env` once committed | Secrets in a secret manager; key rotation; separate DB roles; no secrets in git; leaked token rotated |
| T18 | Disabled TLS verification reaches production | I | Opt-in now | Startup check refuses `ALLOW_INSECURE_TLS` when `NODE_ENV=production` |
| T19 | DoS and spam | D | **Yes** | Throttler, upload limits (100 MB already), WAF at the edge |
| T20 | Missing audit trail for moderator actions | R | Yes | `audit.log` hash chain; no UPDATE/DELETE grants |
| T21 | Over-collection beyond consent | I | n/a | Server-side consent checks at write time; unit tests on every collector |

## 4. Encryption design

- **In transit:** TLS 1.2+ everywhere, HSTS, and no insecure TLS override in production.
- **At rest:**
  - Managed Postgres storage encryption, plus application-level **envelope encryption** for `evidence.item.payload_ciphertext`, report descriptions, coaching messages and (if approved) message bodies.
  - A per-domain KMS key encryption key wraps a per-record data key (AES-256-GCM, a random 96-bit IV, the record ID as AAD).
  - Rotation: new key encryption key versions take effect for new writes, and old ones are rewrapped lazily.
- **Media:** private S3 bucket, SSE-KMS, short-lived presigned GET URLs.
- **Keys:** never in the repository or the database. Loaded through IAM roles in production.

## 5. Residual risks (accepted, documented)

- Photos of the screen taken with another device, and rooted or jailbroken devices.
- Encrypting message bodies at the application level makes server-side moderation search harder. The moderator view decrypts on demand inside an audited case.
- A small user base makes even bucketed insights more identifying, so the thresholds may need raising at launch.
