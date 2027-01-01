"""Offline regression tests for scheduled roster reconciliation."""
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import Mock

import pandas as pd

from refresh_current_rosters import (
    COLUMNS, SEASON, SPORTS, choose_teams, recent_minutes, refresh,
)
from roster_tracking import read_roster

NOW = datetime(2026, 12, 31, 18, tzinfo=timezone.utc)


def roster(tid, start=1, stop=11):
    return pd.DataFrame([
        [tid, "School", str(i), f"Player {i}", "G", "Junior", 2027, "https://example.edu"]
        for i in range(start, stop)
    ], columns=COLUMNS)


def fixture(root, sport):
    path = root / f"{sport}_current_rosters.csv.gz"
    pd.concat([roster("7"), roster("8")]).to_csv(path, index=False)
    folder = root / "player_stats_v228" / SEASON
    folder.mkdir(parents=True, exist_ok=True)
    games, coverage = [], []
    for game, player, elapsed, mins in [
        ("a", "11", 1, 20), ("b", "12", 2, 0), ("c", "13", 15, 30),
        ("d", "14", 3, 20), ("e", "15", 1, 10), ("f", "16", 2, 15),
    ]:
        day = NOW - timedelta(days=elapsed)
        base = {"Game ID": game, "Team ID": "7", "Division": sport.split("-")[0],
                "Game start UTC": day.isoformat()}
        games.append({**base, "Player ID": player, "Minutes": mins})
        checked = NOW + timedelta(hours=1) if game == "e" else day + timedelta(hours=3)
        coverage.append({**base, "Team ID": "8" if game == "f" else "7",
                         "Checked at UTC": checked.isoformat(),
                         "Status": "unverified" if game == "d" else "verified"})
    pd.DataFrame(games + [games[0]]).to_csv(folder / f"{sport}_games.csv.gz", index=False)
    pd.DataFrame(coverage).to_csv(folder / f"{sport}_coverage.csv", index=False)
    return path


class Rotation(unittest.TestCase):
    def test_all_teams_rotate_even_with_persistent_gaps(self):
        schools = [str(i) for i in range(365)]
        state = {}
        for day in range(7):
            now = NOW + timedelta(days=day)
            selected = choose_teams(schools, state, {"99": {"1": 80}, "7": {"2": 60}}, now)
            self.assertEqual(len(set(selected)), 60)
            if not day:
                self.assertEqual(selected[:2], ["99", "7"])
            for tid in selected:
                state[tid] = {"last_attempt_utc": now.isoformat()}
            self.assertFalse(set(selected).intersection(choose_teams(schools, state, {}, now)))
        self.assertEqual(set(state), set(schools))

    def test_current_read_checks_provider_metadata(self):
        http = Mock()
        for metadata in [{"team": {"id": "8"}}, {"season": {"year": 2026}}]:
            http.get.return_value.json.return_value = metadata
            with self.assertRaises(ValueError):
                read_roster(SPORTS[0], "7", "Seven", 2027, session=http, verify_identity=True)

    def test_reconcile_both_divisions_without_dropping_omitted_ids(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for sport in SPORTS:
                path = fixture(root, sport)
                self.assertEqual(recent_minutes(root, sport, NOW), {("7", "11"): 20.0})
                other = root / f"{sport}_previous_stats.csv.gz"
                other.write_bytes(b"prior data must stay unchanged")
                fetch = Mock(return_value=roster("7", 2, 12))
                report = refresh(root, sport, {"7": "Seven"}, NOW, fetch)
                fetch.assert_called_once_with(sport, "7", "Seven", 2027, verify_identity=True)
                self.assertEqual((report["missing_before"], report["missing_after"]), (1, 0))
                self.assertEqual(report["teams"]["7"]["retained_absent_ids"], ["1"])
                current = pd.read_csv(path, dtype=str)
                self.assertEqual(len(current), 21)
                self.assertFalse(current.duplicated(["Team ID", "Player ID"]).any())
                self.assertEqual(other.read_bytes(), b"prior data must stay unchanged")
                saved = path.read_bytes()
                refresh(root, sport, {"7": "Seven"}, NOW, fetch)
                self.assertEqual(fetch.call_count, 1)
                self.assertEqual(path.read_bytes(), saved)

    def test_bad_response_preserves_current_team_and_flags_gap(self):
        for bad in [pd.DataFrame(), roster("7", 1, 4), roster("7", 31, 41),
                    roster("8"), roster("7").assign(**{"Roster season": 2026}), OSError("offline")]:
            with tempfile.TemporaryDirectory() as tmp:
                path = fixture(Path(tmp), SPORTS[0])
                before = path.read_bytes()
                fetch = Mock(side_effect=bad) if isinstance(bad, Exception) else Mock(return_value=bad)
                report = refresh(Path(tmp), SPORTS[0], {"7": "Seven"}, NOW, fetch)
                self.assertEqual(report["failed"], 1)
                self.assertNotIn("last_success_utc", report["teams"]["7"])
                self.assertEqual(report["missing_after"], 1)
                self.assertEqual(path.read_bytes(), before)

    def test_partial_failure_does_not_lose_other_schools(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            path = fixture(root, SPORTS[0])
            def fetch(sport, team, name, year, **kwargs):
                if team == "7":
                    raise OSError("timeout")
                return roster("8", 1, 12)
            report = refresh(root, SPORTS[0], {"7": "Seven", "8": "Eight"}, NOW, fetch)
            self.assertEqual(report["succeeded"], 1)
            self.assertEqual(report["failed"], 1)
            self.assertEqual(report["missing_active_minutes_14d_by_team_and_player"], {"7": {"11": 20}})
            self.assertEqual(len(pd.read_csv(path)), 21)

    def test_missing_minutes_are_unknown_and_rotation_continues(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            sport = SPORTS[1]
            fixture(root, sport)
            (root / "player_stats_v228" / SEASON / f"{sport}_coverage.csv").unlink()
            report = refresh(root, sport, {"7": "Seven"}, NOW, Mock(return_value=roster("7")))
            self.assertEqual(report["succeeded"], 1)
            self.assertTrue(report["minutes_error"])
            self.assertIsNone(report["verified_active_ids_14d"])
            self.assertIsNone(report["missing_after"])

    def test_both_producers_capture_before_committing(self):
        for name in ("track_prospective_v97", "track_roster_prospective_v109"):
            workflow = Path(f".github/workflows/{name}.yml").read_text()
            start = workflow.index("python prospective_archive_v97.py")
            capture = workflow.index("python independent_roster_prospective_v203.py")
            publish = workflow.index("git commit")
            self.assertLess(start, capture)
            self.assertLess(capture, publish)
            self.assertIn("continue-on-error: true", workflow[start:capture])
            self.assertIn("--after-v97", workflow[capture:publish])
            self.assertIn("independent_roster_pairs_v203.csv", workflow[capture:publish])
            self.assertIn("group: courtside-v97-prospective", workflow)


if __name__ == "__main__":
    unittest.main()
