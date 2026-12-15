# Database Design

Target: PostgreSQL 15+ via TypeORM 0.3. Current state: one `public` schema, `synchronize: true`, no migrations, string IDs without foreign keys.

## 1. Principles

1. **Domain separation by Postgres schema.** Each schema has its own database role:

   | Schema | Contents | Role (least privilege) |
   |---|---|---|
   | `core` | users, matches, messages, media, blocks | `app_core` |
   | `privacy` | consents, privacy settings, feature flags | `app_core` (rw), `app_analytics` (read consents only) |
   | `evidence` | vault items, exports, access log | `app_evidence` |
   | `moderation` | reports, cases, actions, appeals, safety signals | `app_moderation` |
   | `analytics` | metadata events, metric snapshots | `app_analytics`, which **cannot** read `core.messages.body`, `evidence` or `coaching` |
   | `insights` | published insights, disputes | `app_insights` |
   | `coaching` | coaching sessions and messages | `app_coaching` |
   | `audit` | append-only audit log | INSERT for all roles; SELECT for `app_audit_reader` only |

   NestJS uses a separate TypeORM `DataSource` per role, so a bug in one module can't query another domain's tables.

2. **Encrypted payload columns.** Sensitive bodies are stored as `bytea` ciphertext plus `key_id` (envelope encryption, see `threat-model.md`). They are never logged.
3. **Real foreign keys and indexes.** Migrate to proper `uuid` foreign keys. The current string columns stay valid UUIDs, so the conversion is cheap.
4. **Soft-delete where audits require it, hard-delete where privacy requires it.** Retention jobs hard-delete expired evidence and derived analytics.
5. **Migrations only.** Set `synchronize: false` and keep migrations in `dating-backend/src/migrations`. Each migration implements `up` and `down`.

## 2. Changes to existing tables (`core`)

| Table | Change |
|---|---|
| `user` | Add `email` (citext, unique), `password_hash` (nullable for Apple sign-in), `account_status` (`active`, `paused`, `deactivated`, `deleted`), `paused_at`, `deleted_at`, `role` (`user`, `moderator`, `senior_moderator`, `admin`), `pseudonym_seed` (watermark codes). Make `isPremium` and `civilityScore` read-only in the API. **[DECISION]** whether to drop `civilityScore` or move it to `moderation.safety_profile`. |
| `auth_identity` (new) | `user_id`, `provider` (`password`, `apple`), `provider_subject`, `created_at` |
| `session` (new) | `id`, `user_id`, `refresh_token_hash`, `device_label`, `created_at`, `last_used_at`, `revoked_at`, `step_up_until` (reauthentication window) |
| `match_entity` → `match` | Rename the columns to `user_a_id` and `user_b_id` (ordered pair, unique). Add `status` (`active`, `unmatched`), `unmatched_at`, `unmatched_by`. Add an index on each user column. |
| `message` | `match_id` becomes a foreign key. The server sets `sender_id`. `text` becomes `body_ciphertext` + `key_id` (**[DECISION]**: application-level encryption of messages adds complexity to search and moderation). Add `client_message_id` (idempotency), `deleted_at`. |
| `video` | Add `s3_key` (no permanent public `url`; signed URL on read) and `visibility`. |
| `comment` | The server sets `user_id`. |
| `block` | Add a foreign key and an index on `blocked_id`. |
| `vibe` | **Drop.** It is legacy, uses integer IDs and nothing uses it. |
| `flagged_message` | Migrated into `evidence.item`, then dropped. |
| `report` | Migrated into `moderation.report`, then dropped. |
| `behavioral_event` | Migrated into `moderation.safety_signal`, then dropped. |

## 3. New tables

### `privacy`
```sql
privacy.feature_flag (key text PK, enabled bool, rollout_pct int, audience jsonb, updated_by uuid, updated_at timestamptz)

privacy.consent (           -- append-only ledger; current state = latest row per (user, purpose)
  id uuid PK, user_id uuid FK, purpose text,   -- e.g. analytics.behavioral, insights.profile, analytics.share_compat, coaching.store
  granted bool, policy_version text, source text, -- 'settings' | 'onboarding'
  created_at timestamptz)
  INDEX (user_id, purpose, created_at DESC)

privacy.settings (user_id PK, watermark_enabled bool default false,
  evidence_retention_days int default 730, analytics_window_days int default 90, updated_at)

privacy.declared_preference (user_id, key, value, updated_at)   -- e.g. comm_frequency=daily, plan_style=in_advance
```

### `evidence`
```sql
evidence.item (
  id uuid PK, owner_id uuid, kind text,          -- 'message' | 'conversation' | 'profile' | 'media' | 'external_url'
  source_match_id uuid NULL, source_ids uuid[],  -- original message / profile IDs
  source_created_at timestamptz[] ,              -- original server timestamps
  captured_at timestamptz default now(),
  payload_ciphertext bytea, key_id text,         -- server-built snapshot (JSON) encrypted
  content_hash bytea,                            -- SHA-256 of canonical plaintext payload
  prev_hash bytea, seq bigint,                   -- per-owner hash chain
  retention_until timestamptz, legal_hold bool default false,
  deleted_at timestamptz NULL)
  UNIQUE (owner_id, seq)

evidence.export (id, owner_id, item_ids uuid[], format text, manifest_hash bytea,
  s3_key text, expires_at timestamptz, downloaded_at timestamptz NULL, step_up_session_id uuid, created_at)

evidence.access_log (id, item_id, actor_id, actor_role, reason text, case_id NULL, created_at)  -- also mirrored to audit
```

### `moderation`
```sql
moderation.report (id, reporter_id, reported_id, category text, description_ciphertext bytea, key_id,
  status text,  -- submitted | triaged | in_review | actioned | dismissed | closed
  created_at)
moderation.report_evidence (report_id, evidence_item_id)       -- reporter explicitly attaches vault items
moderation.report_url (id, report_id, url text, platform text, note text)
moderation.case (id, subject_id, category, priority int, status, assigned_to uuid NULL, opened_at, closed_at)
moderation.case_report (case_id, report_id)
moderation.action (id, case_id, moderator_id, action text,     -- warn | restrict | suspend | ban | dismiss | label_removed
  policy_ref text, rationale text, requires_second_review bool, second_reviewer_id NULL, created_at)
moderation.appeal (id, action_id, appellant_id, statement text, status, reviewer_id, decided_at)
moderation.safety_signal (id, subject_id, source text, signal text, weight numeric, reporter_id NULL, created_at)
moderation.reporter_reliability (user_id PK, upheld int, dismissed int, score numeric, updated_at)
```

### `analytics` (metadata only, no content)
```sql
analytics.conversation_event (
  id bigserial PK, user_id uuid, counterpart_id uuid, match_id uuid,
  event text,      -- conversation_started | message_sent | message_received | reply_sent | date_proposed | date_confirmed | date_attended_confirmed
  occurred_at timestamptz,          -- stored for computation, never exposed
  reply_latency_s int NULL,         -- for reply_sent
  excluded bool default false)      -- set when counterpart becomes blocked/reported/low-trust
  INDEX (user_id, occurred_at)
  -- written only when the user has analytics.behavioral consent

analytics.metric_snapshot (user_id, metric text, window_days int, value numeric, bucket text,
  sample_size int, distinct_counterparts int, confidence numeric, computed_at, PRIMARY KEY (user_id, metric, window_days))

analytics.activity_gap (user_id, start_at, end_at, reason text)   -- pauses / inactivity removed from windows
```

### `insights`
```sql
insights.profile_insight (id, user_id, template_key text, kind text,  -- observed | self_described
  status text,   -- draft | previewed | published | hidden | disputed | retired
  source_snapshot jsonb,  -- metric names + buckets used (no raw events)
  published_at, updated_at)
insights.dispute (id, insight_id, user_id, reason text, status, resolved_at)
```

### `coaching`
```sql
coaching.session (id, user_id, created_at, retention_until)
coaching.message (id, session_id, role text, body_ciphertext bytea, key_id, created_at)
```

### `audit`
```sql
audit.log (id bigserial PK, actor_id, actor_role, action text, target_type text, target_id uuid,
  reason text, request_id text, ip_hash bytea, created_at, prev_hash bytea, entry_hash bytea)
  -- REVOKE UPDATE, DELETE from all app roles
```

## 4. Migration plan

| # | Migration | Down |
|---|---|---|
| 0001 | Baseline: snapshot of the current entities (generated with `synchronize` off, against a copy of the dev database) | n/a (baseline) |
| 0002 | Auth: `user` columns, `auth_identity`, `session` | Drop the new columns and tables |
| 0003 | Match refactor: add `user_a_id`/`user_b_id`, backfill from `userId`/`matchedWith`, add status | Restore the old columns from the new ones |
| 0004 | Message hardening: foreign keys, `client_message_id`; fix seed `matchId` values | Drop the foreign keys and the column |
| 0005 | Schemas + roles: create schemas, roles and grants | Drop the grants, schemas and roles |
| 0006 | Feature flags + consent + settings | Drop |
| 0007 | Evidence tables; copy `flagged_message` rows into `evidence.item` (marked `legacy=true`, not hash-verified) | Copy back, drop |
| 0008 | Moderation tables; migrate `report` and `behavioral_event` | Copy back, drop |
| 0009 | Analytics tables | Drop (derived data only) |
| 0010 | Insights + coaching tables | Drop |
| 0011 | Drop legacy tables (`vibe`, `flagged_message`, `report`, `behavioral_event`) **only after** a release has run on the new tables | Recreate from the 0007/0008 copies |
| 0012 | Message encryption (if approved): add `body_ciphertext`, backfill with a batched job, then drop `text` | Decrypt back into `text` (requires KMS access) |

**Rollback procedure**
1. Every migration runs in a transaction where Postgres allows it.
2. Take a database snapshot before each production migration.
3. Releases are **expand → migrate → contract**: the code reads both shapes for one release before old columns are dropped.
4. `npm run migration:revert` runs the latest `down()`. CI runs `up → down → up` against a scratch database for every migration.
5. Destructive contract migrations (0011, 0012) need explicit sign-off and a verified backup restore.
