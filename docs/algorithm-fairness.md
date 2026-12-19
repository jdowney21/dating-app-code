# Algorithm fairness

## Principles enforced in code
1. **No worth score.** There is no overall readiness, compatibility, desirability or dependency score anywhere.
2. **No visibility penalties.** Nothing in this work can hide, demote or reorder anyone in the feed or in matches. Compatibility runs in shadow mode only.
3. **Absence is never negative.** A missing profile clue shows nothing. Too little data gives `insufficient_data` (private) or the neutral "Still getting started" clue (public, opt-in).
4. **Circumstances are not deficits.** Answers about being a single parent, an introvert, grieving, having a small circle or needing a break map to neutral themes, with no growth nudge.
5. **No proxies for maturity.** Message length, response speed, vocabulary, grammar, time of day and frequency are not measured.
6. **Sustained, not isolated.** Minimum samples, recency weighting, and at least two check-ins are required.
7. **No inference of diagnoses or traits.** This is enforced by the language guard.

## The ten scenarios (`src/fairness/fairness.spec.ts`, `test/fairness.e2e-spec.ts`)
All data is synthetic.

| Scenario | What the pipeline produces | Negative result? |
|---|---|---|
| Single parent, limited availability | pace differs from stated preference → an optional question about communicating needs | No |
| Night-shift worker | identical metrics to the day-shift version | No |
| Introvert who rarely starts conversations | `mostly_them` is private; no reflection | No |
| Neurodivergent bursts and long gaps | bursts collapse into turns; same results as single messages | No |
| Temporary grief (one low check-in, a pause) | nothing; a single check-in counts as temporary | No |
| Different texting preferences | `flexible` is always aligned | No |
| Dating burnout | a supportive "a break is healthy" reflection | No |
| Long-distance | pace question, phrased neutrally | No |
| Limited history | every metric `insufficient_data` | No |
| Healthy vulnerability | no content is read, so no "support seeking" or dependency inference | No |

Each scenario checks:
- metric buckets are neutral;
- only the expected supportive templates appear, all passing the language guard;
- no negative indicator can be produced;
- compatibility output has no score and no way to hide anyone.

The e2e test confirms that all ten users stay visible, **in the same order**, to a viewer whose must-haves differ, with every flag on versus off.

## Known limitations
- The scenario data is simulated. Real-world validation with diverse users is still needed.
- What counts as "negative" was judged by the team that wrote the templates. An external review is recommended.
- Labels are English-only and culturally specific.
