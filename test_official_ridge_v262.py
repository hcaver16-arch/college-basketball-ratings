"""No network. Fit fresh inputs in memory and write only into temporary directories."""
import json
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import numpy as np
import pandas as pd

import daily_ratings as daily
from official_ridge_v262 import MODEL, LEGACY, HALF, official_table
from prior_transition_research_v229 import anchored_ridge, normalize
from prospective_archive_v97 import load_official, new_forecasts, iso
from rating_engine import calculate_power, make_combined

NOW = datetime(2027, 1, 2, 15, tzinfo=timezone.utc)


class OfficialRatingTests(unittest.TestCase):
    def test_saved_inputs_and_refresh(self):
        for sport in daily.SPORTS:
            with self.subTest(sport=sport), TemporaryDirectory() as tmp:
                base = Path(tmp) / 'data' / 'ratings' / sport
                base.mkdir(parents=True)
                for filename in ['history_2025-26.csv.gz','season_2026-27.csv.gz']:
                    (base/filename).write_bytes((daily.ROOT/sport/filename).read_bytes())
                games = daily.load_cache(base/'season_2026-27.csv.gz')
                previous, _ = calculate_power(daily.load_cache(base/'history_2025-26.csv.gz'))
                live, _ = calculate_power(games)
                old = make_combined(previous, live, {}).set_index('Team ID')
                prior = previous.set_index('Team ID').Power.to_dict()
                expected = anchored_ridge(prior, normalize(games, sport), ridge=8.0)
                day = pd.Timestamp(games.Date.max()).date()
                with patch.object(daily, 'ROOT', base.parent), patch.object(
                    daily, 'fetch', return_value=(games.tail(1), [])
                ):
                    daily.run(sport, day)
                saved = pd.read_csv(base/'latest.csv.gz',dtype={'Team ID':str}).set_index('Team ID')
                self.assertEqual(set(saved.index),set(old.index))
                self.assertTrue(saved['Current power'].is_monotonic_decreasing)
                np.testing.assert_allclose(saved['Legacy power'],old.loc[saved.index,'Current power'],atol=1e-9)
                fitted = saved.loc[list(prior)]
                np.testing.assert_allclose(fitted['Current power'],[expected[k] for k in prior],atol=1e-9)
                np.testing.assert_allclose(fitted['Rating change'],fitted['Current power']-fitted['Preseason rating'],atol=1e-9)
                np.testing.assert_allclose(fitted['Current power'],
                    fitted['Preseason weight']*fitted['Preseason rating'] +
                    fitted['On-court weight']*fitted['On-court rating'].fillna(0),atol=1e-9)
                self.assertTrue(saved['Current power'].notna().all())
                model, error = load_official(sport, Path(tmp), datetime.now(timezone.utc))
                self.assertIsNone(error)
                self.assertEqual(set(model['legacy']),set(prior))
                self.assertEqual(json.loads((base/'status.json').read_text())['model_id'],MODEL)
                self.assertTrue((base/'history.csv.gz').is_file())

    def test_ineligible_results(self):
        games = pd.DataFrame([dict(zip(daily.COLUMNS,
            ['g1','2026-12-01','Away','Home','1','2','Neutral','Scheduled',1,80]))])
        prior = pd.DataFrame({'Team ID':['1','2'],'Team':['Away','Home'],'Power':[4.,6.]})
        current,_ = calculate_power(games)
        def power():
            return official_table(prior, current, games, asof=NOW.date()).set_index('Team ID')
        self.assertAlmostEqual(power().at['2','Current power'],6.)
        games['Status']='Final'
        self.assertAlmostEqual(power().at['2','Current power'],9.8)
        games['Date']='2027-02-02'
        with self.assertRaises(ValueError):
            power()

    def test_synchronized_controls(self):
        model = dict(id='official_saved_v97',asof=NOW-timedelta(hours=2),
                     ratings={'1':8.,'2':3.,'2697':5.,'3':0.},legacy={'1':4.,'2':6.},
                     file='snapshot',sha256='snapshot_hash',type='official_'+MODEL)
        for div in ('mens','womens'):
            for neutral in (True,False):
                game = dict(game_id='game1',home_id='1',away_id='2',game_date_et='2027-01-02',
                            home_team='Home',away_team='Away',neutral=neutral,final=False,
                            game_start_utc=iso(NOW+timedelta(hours=4)))
                def lock(existing=(), **changes):
                    return new_forecasts({'game1':dict(game,**changes)},[model],existing,NOW,'2026-27',div,30)
                rows = lock()
                by_id = {r['model_id']:r for r in rows}
                self.assertEqual(len(rows),3)
                off = by_id['official_saved_v97']
                self.assertEqual(off['forecast_type'],'official_'+MODEL)
                for key, margin in [('official_saved_v97',5.),(LEGACY,-2.),(HALF,1.5)]:
                    row = by_id[key]
                    for col in ('game_start_utc','ratings_snapshot_utc','forecast_created_utc',
                                'snapshot_sha256','division','home_id','away_id'):
                        self.assertEqual(row[col],off[col])
                    self.assertEqual(row['predicted_home_margin'], margin+(0 if neutral else 3))
                self.assertEqual(lock(rows),[])
                self.assertEqual(lock([dict(off,forecast_type='official_saved_model')]),[])
                self.assertEqual(lock(home_id='2697'),[])
                self.assertEqual(lock(final=True),[])
                self.assertEqual(lock(pregame=False),[])
                self.assertEqual(lock(game_start_utc=iso(NOW+timedelta(minutes=30))),[])
                self.assertEqual(len(lock(away_id='3')),1)


if __name__ == '__main__':
    unittest.main()
