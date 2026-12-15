# AI Governance

## 1. Current state

- `CoachService` is rule-based (keyword tips). No model or provider is integrated.
- The owner intends to build or host their own LLM. All AI features are designed around a **provider interface**, so the rule-based implementation keeps working until the model is ready.
- **Risk today:** the client sends the text of flagged private messages to `POST /coach`. In the new design this becomes explicit, per-use consent (`coaching.use_evidence`), and the coach reads the vault item server-side by ID.

## 2. Division of labor: what AI may and may not do

| Task | Who | Why |
|---|---|---|
| Computing metrics | **Deterministic code** | Reproducible and auditable; can't make things up |
| Choosing which insight applies | **Deterministic rules** on buckets and thresholds | Same |
| Public profile insight text (layer B) | **Approved templates only** | No unvetted generated text in public |
| Private reflection phrasing (layer A) | AI, from a structured **facts payload** | A warmer tone is useful in private |
| Compatibility explanation (layer C) | AI, from both parties' **published or share-consented buckets** + the evaluator's declared preferences | Same |
| Coaching chat | AI | Core feature |
| Moderation triage hints | Optional AI **assist**, never a decision maker | Human review is required |

## 3. Interfaces

```ts
interface InsightNarrator {
  // facts: [{ id: 'initiation_rate', bucket: 'mostly_self', sample: 14, window: 90 }, ...]
  narrate(input: { layer: 'self' | 'compat'; facts: Fact[]; declared: Declared[]; locale: string }):
    Promise<{ text: string; citedFactIds: string[] }>;
}
interface CoachProvider { reply(session: CoachSession, userMessage: string): Promise<CoachReply>; }
```

The rule-based implementations ship first. `OwnLlmNarrator` and `OwnLlmCoach` are added later behind the flags `ai.own_llm.narrator` and `ai.own_llm.coach`.

## 4. Output validation (every AI response, before display)

1. **Grounding:** `citedFactIds` must be a non-empty subset of the facts provided. Numbers in the text must match the facts. Otherwise the deterministic template fallback is used.
2. **Banned content** (lexicon + classifier): diagnoses (narcissist, sociopath, bipolar, BPD, ADHD, depressed…), attachment labels (avoidant, anxious-attached…), character labels (manipulator, cheater, liar, toxic, emotionally unavailable, red flag), and inferences about sexuality, health, disability, religion, ethnicity or immigration status. Any hit triggers the fallback and is logged in aggregate.
3. **Framing:** layer A must be phrased as a question or reflection ("How do you feel about…"), not a verdict. Layer C must describe *differences in preferences*, never a judgment of the other person.
4. **Length and format:** at most 280 characters for insights, plain text, no links.

## 5. Data boundaries

| Source | Coach (A) | Self insights (A) | Compatibility (C) | Profile (B) | Training |
|---|---|---|---|---|---|
| Metric buckets (own) | ✓ | ✓ | ✓ (evaluator's own) | ✓ via templates | ✗ |
| Metric buckets (other) | ✗ | ✗ | ✓ only if published or share-consented | — | ✗ |
| Declared preferences | ✓ | ✓ | ✓ | ✓ templates | ✗ |
| Coaching history | ✓ (with `coaching.store`) | ✓ (owner only) | ✗ | ✗ | ✗ |
| Message bodies | Only what the user pastes or attaches | ✗ | ✗ | ✗ | ✗ |
| Evidence / reports / safety signals | Per-use consent only | ✗ | ✗ | ✗ | ✗ |

Training on user data is off by default. If a future model is fine-tuned, that requires a separate opt-in consent, a dataset built only from consented coaching sessions, PII scrubbing and a documented review. Evidence and reports are **never** eligible.

## 6. Prompt-injection and safety

- User text is wrapped as data in prompts, never placed in the system role. The model has no tools that could reach other users' data.
- The narrator gets *facts only* (no free text), which removes the injection surface for layers A and C.
- The coach detects crisis signals (self-harm, imminent danger) and shows static safety resources and the report flow, not generated advice.
- Rate limits and per-user token budgets.

## 7. Provider and data-handling documentation (to be completed per provider)

| Item | Requirement |
|---|---|
| Hosting | Self-hosted LLM (planned). Region and the access list are recorded. |
| Retention | Prompts and outputs are not stored by the provider. App-side storage only under `coaching.store`. |
| Logging | Request IDs and latency only; no prompt text in logs. |
| Evaluation | A fixed synthetic evaluation set (`test/ai-eval/`) for grounding, banned terms and tone, run before every model change |
| Incident handling | Harmful-output reports go to the moderation queue under the "AI output" category |
