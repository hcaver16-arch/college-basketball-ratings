"""Use V233's fixed preseason anchor, retaining the old model as a control."""
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

import numpy as np
import pandas as pd

from prior_transition_research_v229 import anchored_ridge, normalize
from rating_engine import make_combined

MODEL = "anchored_ridge8_v262"
LEGACY = "legacy_blend_v262"
HALF = "half_ridge8_half_legacy_v262"
RIDGE = 8.0


def official_table(previous, current_fit, games, effects=None, *, asof=None):
    """Keep the old model's team universe and exact same-input counterfactual.

    The first two frames come from calculate_power. Only the optional, local
    Model Lab scenario supplies effects. Production always uses unadjusted priors.
    """
    out = make_combined(previous, current_fit, effects or {})
    # An empty early-season fit can leave these columns as object dtype.
    for column in ("Current power", "On-court rating"):
        out[column] = pd.to_numeric(out[column], errors="raise").astype(float)
    out["Legacy power"] = out["Current power"]
    has_prior = out["Team ID"].isin(previous["Team ID"])
    priors = out.loc[has_prior].set_index("Team ID")["Preseason rating"].to_dict()
    if not priors or len(priors) != has_prior.sum() or out["Team ID"].duplicated().any():
        raise ValueError("Missing or duplicate anchor IDs")
    finals = normalize(games, "Official Ridge 8")
    today = datetime.now(timezone.utc).astimezone(ZoneInfo("America/New_York")).date()
    if not finals.empty and (finals.Day.min().isoformat() < "2026-11-01"
                             or finals.Day.max() > min(asof or today, today)):
        raise ValueError("Final outside the eligible 2026-27 window")
    fit = anchored_ridge(priors, finals, ridge=RIDGE)
    # V233 publishes only teams with an actual prior. Keep the previous
    # fallback for other opponents and keep the V227 forecast hold in force.
    out["Power model"] = np.where(has_prior, MODEL, "legacy_no_prior")
    out.loc[has_prior, "Current power"] = out.loc[has_prior, "Team ID"].map(fit)
    if not np.isfinite(out[["Current power", "Legacy power"]].to_numpy()).all():
        raise ValueError("Invalid official or control power")

    # Conditional on fitted opponents, the direct prior contribution is
    # 8/(8+n). Solve the same normal equation for average adjusted performance.
    counts = pd.concat([finals["Home ID"], finals["Away ID"]]).value_counts()
    n = out["Team ID"].map(counts).fillna(0).astype(int)
    out.loc[has_prior, "Games played"] = n[has_prior]
    out.loc[has_prior, "Preseason weight"] = RIDGE / (RIDGE + n[has_prior])
    out.loc[has_prior, "On-court weight"] = 1 - out.loc[has_prior, "Preseason weight"]
    power = out["Current power"]
    change = power - out["Preseason rating"]
    adjusted = power + RIDGE * change / n.where(n > 0)
    out.loc[has_prior, "On-court rating"] = adjusted[has_prior]
    out["Rating change"] = change
    return out.sort_values(["Current power", "Team ID"], ascending=[False, True]).reset_index(drop=True)
