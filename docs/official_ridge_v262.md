# Courtside Ridge 8 rollout

The first successful daily ratings refresh after merge activates the new model for both divisions. Confirm that each ratings status has model_id `anchored_ridge8_v262` and verify the per-team Power model column. Earlier official forecasts, including unplayed games already locked, keep their original values. The first two weeks of the daily 14-day forecast archive may contain a mix of model versions.

## Model

Use the same prior vector, scoring-margin cap of 40, home adjustment of 3, neutral adjustment of zero and ridge penalty of 8 as V233. The fit uses confirmed finals with a recognized venue. For a team with n games, the direct weight on the prior conditional on opponent powers is 8/(8+n). The opponent network also carries information from other priors. The on-court column now describes average opponent- and site-adjusted performance at those fitted powers.

Teams without prior-year evidence retain their previous fallback. West Florida's manual forecast hold remains in place. Roster edits are manual Model Lab scenarios only. The old formula stays in Legacy power.

## Locked comparisons

Use the V97 journal in data/prospective/2026-27. For an eligible new pair of teams the archive records three rows with the same division, game ID, two team IDs, source hash, source time and lock time.

| Model ID | Forecast type | Purpose |
| --- | --- | --- |
| official_saved_v97 | official_anchored_ridge8_v262 | New official line |
| legacy_blend_v262 | research_only | Previous formula at the same time |
| half_ridge8_half_legacy_v262 | research_only | Equal mix of the two team powers, applying site advantage once |

Mixed-prior fixtures carry the official_mixed_prior_coverage tag and are outside the comparison. Earlier official locks never receive new control rows. V233 no longer creates duplicate first forecasts once Ridge 8 is active. V252 ridge 8 serves as a consistency check on new daily locks. V260 retains its own cutoff and roster, minutes and coaching evidence requirements.

## Review

Review both divisions separately. Freeze the three formulas through the first 500 verified paired conference games in each division, subject to data integrity checks. Report interim results separately from the full period. Compare V260 on its own matched subset and check for the same official input time and a lock gap within six hours.

Use the season finals and archived D1 classifications. Check both team IDs on every side, reverse exact swaps for scoring only and exclude changed opponents, conflicting scores or invalid times. Require each source timestamp to precede or equal its lock, and each lock to precede the original and updated scheduled tip. Use the updated time from outcomes and V228 where available. Do not rely on pooled V97 or website summaries for selection. Compare paired absolute error, signed error, winner accuracy, opposite picks and splits by venue and predicted margin. No automatic model changes follow a review.

A future rollback should restore the legacy formula on a new daily refresh, retaining all recorded forecast types and avoiding any archive rewrites.
