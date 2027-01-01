"""Rotate ESPN current-season rosters independently of prior-season repairs.

Only a roster response can supply roster rows. Recent verified V228 minutes
prioritize missing IDs. Omitted players stay on file pending confirmation.
"""
import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pandas as pd

from archive_roster_batch import directory
from roster_tracking import COLUMNS, read_roster

SEASON = "2026-27"
SPORTS = ("mens-college-basketball", "womens-college-basketball")
KEYS = ["Team ID", "Player ID"]
GAME = ["Division", "Game ID", "Team ID", "Game start UTC"]
WINDOW = timedelta(days=14)


def recent_minutes(data, sport, now):
    folder = data / "player_stats_v228" / SEASON
    games = pd.read_csv(folder / f"{sport}_games.csv.gz", dtype=str,
                        usecols=GAME + ["Player ID", "Minutes"])
    coverage = pd.read_csv(folder / f"{sport}_coverage.csv", dtype=str,
                           usecols=GAME + ["Checked at UTC", "Status"])
    checked = pd.to_datetime(coverage["Checked at UTC"], utc=True, errors="coerce", format="mixed")
    start = pd.to_datetime(coverage["Game start UTC"], utc=True, errors="coerce", format="mixed")
    valid = coverage.loc[
        coverage["Division"].eq(sport.split("-")[0]) & coverage["Status"].eq("verified")
        & start.ge(now - WINDOW) & start.lt(checked) & checked.le(now), GAME
    ]
    lines = games.merge(valid, on=GAME, validate="many_to_one").dropna(subset=KEYS)
    lines["Minutes"] = pd.to_numeric(lines["Minutes"], errors="coerce")
    lines = lines.loc[lines["Minutes"].gt(0)].drop_duplicates(GAME + ["Player ID"])
    return lines.groupby(KEYS)["Minutes"].sum().to_dict()


def differences(rosters, minutes):
    listed = set(rosters[KEYS].itertuples(index=False, name=None))
    gaps = {}
    for (team, player), played in sorted(minutes.items()):
        if (team, player) not in listed:
            gaps.setdefault(team, {})[player] = float(played)
    return gaps


def choose_teams(schools, state, gaps, now, limit=60):
    # Even if the same discrepancies persist, reserve at least 53 of 60
    # places for the oldest attempts. A complete rotation takes <= 7 daily runs.
    def attempted(tid):
        return state.get(tid, {}).get("last_attempt_utc", "")

    ready = [tid for tid in schools if not attempted(tid)
             or now - datetime.fromisoformat(attempted(tid)) >= timedelta(days=1)]
    ready.sort(key=lambda tid: (attempted(tid), tid))
    priority = sorted((tid for tid in ready if tid in gaps),
                      key=lambda tid: (attempted(tid), -sum(gaps[tid].values())))[:min(7, limit // 4)]
    return (priority + [tid for tid in ready if tid not in priority])[:limit]


def validate(frame, tid, previous):
    if frame.empty or not set(COLUMNS).issubset(frame):
        raise ValueError("Empty or incomplete current roster")
    if not (frame["Team ID"].eq(tid).all() and frame["Roster season"].astype(str).eq("2027").all()
            and frame["Player ID"].str.fullmatch(r"[0-9]+", na=False).all()
            and not frame["Player ID"].duplicated().any()
            and frame["Player"].fillna("").str.strip().ne("").all()
            and frame["Player"].ne("Unknown").all()):
        raise ValueError("Invalid team, season or player identity")
    if not 8 <= len(frame) <= 30 or len(frame) < len(previous) * .75:
        raise ValueError(f"Suspect roster size {len(frame)} after {len(previous)}")
    if previous and len(previous.intersection(frame["Player ID"])) < len(previous) / 2:
        raise ValueError("Too few returning player IDs for an in-season refresh")


def refresh(data, sport, schools, now, fetch=read_roster, limit=60):
    path = data / f"{sport}_current_rosters.csv.gz"
    report = data / "roster_refresh" / SEASON / f"{sport}.json"
    state = json.loads(report.read_text())["teams"] if report.exists() else {}
    roster = pd.read_csv(path, dtype=str, keep_default_na=False)
    if (not set(COLUMNS).issubset(roster) or roster.duplicated(KEYS).any()
            or not roster["Roster season"].eq("2027").all()):
        raise ValueError("Invalid archived current roster")
    minutes_error = None
    try:
        minutes = recent_minutes(data, sport, now)
        if not minutes:
            raise ValueError("No recent verified minutes available")
    except (OSError, ValueError) as error:
        # Missing game data should not stop the regular roster rotation.
        minutes, minutes_error = {}, str(error)[:180]
        print(f"::warning::Playing time reconciliation unavailable for {sport} ({minutes_error})")
    before = differences(roster, minutes)
    selected = choose_teams(schools, state, before, now, limit)
    stamp = now.isoformat()

    def read_team(tid):
        try:
            rows = fetch(sport, tid, schools[tid], 2027, verify_identity=True)
            previous = set(roster.loc[roster["Team ID"].eq(tid), "Player ID"])
            validate(rows, tid, previous)
            return tid, rows, None
        except (ValueError, TypeError, KeyError, AttributeError, OSError) as error:
            return tid, None, str(error)[:180]

    updates, errors = [], {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        for tid, rows, error in pool.map(read_team, selected):
            entry = state.setdefault(tid, {})
            entry["last_attempt_utc"] = stamp
            if rows is None:
                errors[tid] = error
                entry["error"] = error
                continue
            entry.pop("error", None)
            entry["last_success_utc"] = stamp
            updates.append(rows[COLUMNS])
    if updates:
        # A missing name is not evidence of a departure. Retain previously
        # sourced rows, and list omissions separately for manual review.
        incoming = pd.concat(updates, ignore_index=True)
        for tid, group in incoming.groupby("Team ID"):
            old_ids = set(roster.loc[roster["Team ID"].eq(tid), "Player ID"])
            state[tid]["retained_absent_ids"] = sorted(old_ids - set(group["Player ID"]))
        merged = pd.concat([roster, incoming], ignore_index=True).drop_duplicates(KEYS, keep="last")
        merged = merged.sort_values(KEYS).reset_index(drop=True)
        if not roster.sort_values(KEYS).reset_index(drop=True).equals(merged.astype(str)):
            tmp = path.with_suffix(".tmp")
            merged.to_csv(tmp, index=False, compression={"method": "gzip", "mtime": 0})
            tmp.replace(path)
        roster = merged

    after = differences(roster, minutes)
    summary = {
        "season": SEASON, "sport": sport, "checked_utc": stamp,
        "attempted": len(selected), "succeeded": len(updates), "failed": len(errors),
        "teams_in_directory": len(schools),
        "teams_checked": sum(bool(state.get(t, {}).get("last_success_utc")) for t in schools),
        "minutes_error": minutes_error,
        "verified_active_ids_14d": None if minutes_error else len(minutes),
        "missing_before": None if minutes_error else sum(map(len, before.values())),
        "missing_after": None if minutes_error else sum(map(len, after.values())),
        "missing_active_minutes_14d_by_team_and_player": None if minutes_error else after,
        "teams": state,
    }
    report.parent.mkdir(parents=True, exist_ok=True)
    tmp = report.with_suffix(".tmp")
    tmp.write_text(json.dumps(summary, indent=2, sort_keys=True) + "\n")
    tmp.replace(report)
    print(sport, {k: v for k, v in summary.items() if not isinstance(v, dict)}, flush=True)
    for tid, error in errors.items():
        print(f"::warning::Retained {sport} roster for ID {tid} ({error})")
    return summary


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sport", choices=SPORTS, required=True)
    sport = parser.parse_args().sport
    data = Path(__file__).resolve().parent / "data"
    schools = directory(sport).set_index("Team ID")["Team"].to_dict()
    if len(schools) < 200:
        raise RuntimeError(f"Incomplete D1 directory for {sport}")
    result = refresh(data, sport, schools, datetime.now(timezone.utc))
    if result["attempted"] and not result["succeeded"]:
        raise RuntimeError(f"All current roster requests failed for {sport}")
