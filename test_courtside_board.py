"""Board contracts. All network input is replaced by deterministic fixtures."""
from datetime import date, datetime, timezone, timedelta
from unittest import TestCase, main
from unittest.mock import Mock, patch

import pandas as pd

import courtside_board as board


class BoardTests(TestCase):
    def setUp(self):
        self.now = datetime(2027, 1, 1, 18, tzinfo=timezone.utc)
        self.row = {'Game ID': '100', 'Away ID': '2641', 'Home ID': '2132',
                    'Date': '2027-01-01', 'Status': 'Scheduled',
                    'Venue': 'Home', 'Away': 'Texas Tech', 'Home': 'Cincinnati'}
        self.project = Mock(return_value=(1.5, 55.0))

    def event(self, minutes=60, status='Scheduled', detail=''):
        tip = (self.now + timedelta(minutes=minutes)).isoformat()
        raw = {'date': tip, 'status': {'type': {'state': 'pre', 'shortDetail': detail}}}
        return board.event_row(raw, lambda _: dict(self.row, Status=status),
                               self.project, {}, {'2641', '2132', '2697'}, self.now)

    def test_live_final_missing_and_held_lines(self):
        for args in [(-5,), (0,), (1, 'Live'), (1, 'Final'),
                     (10, 'Scheduled', 'Postponed'), (10, 'Scheduled', 'TBD')]:
            self.assertIsNone(self.event(*args)['m'])
        self.row['Away ID'] = '2697'
        self.assertTrue(self.event()['held'])
        self.row['Away ID'] = '33'
        self.assertFalse(self.event()['d1'])
        self.project.assert_not_called()
        self.row['Away ID'] = '2641'
        self.assertEqual(self.event()['m'], 1.5)
        self.project.assert_called_once()

    def test_game_records_follow_final_team_ids(self):
        self.row.update({'Home score': 62, 'Away score': 78})
        final = self.event(-120, 'Final')
        self.assertEqual(final['f'], [78, 62])
        ids = {'2641', '2132'}
        saved = dict(roster=ids, names={'2641': 'Texas Tech', '2132': 'Cincinnati'},
                     powers={'2641': 11, '2132': 16}, scorers={},
                     finals={'100': ['2027-01-01', '2132', '2641', 62, 78]})
        teams, ranks, _ = board.team_rows(saved, pd.DataFrame(), ids, [final], {})
        self.assertEqual(teams['2641']['w'], 1)
        self.assertEqual(teams['2132']['l'], 1)
        self.assertEqual(ranks, ['2132', '2641'])

    def test_navigation_keeps_divisions_separate(self):
        state = {}
        def send(**action):
            board.handle_request(state, dict(date='2027-01-01', **action),
                                 date(2026, 11, 1), date(2027, 4, 12))
        send(kind='division', div='womens')
        send(kind='tools', page='Teams', team='2641')
        self.assertEqual(state['courtside_division'], "Women's")
        self.assertEqual(state['courtside_requested_team_id'], '2641')
        send(kind='division', div='mens')
        send(kind='tools', page='Games', game='100')
        self.assertNotIn('courtside_requested_team_id', state)
        self.assertEqual(state['courtside_division'], "Men's")
        self.assertEqual(state['courtside_selected_game'], '100')
        send(kind='tools', page='javascript:invalid')
        self.assertEqual(state['courtside_requested_page'], 'Games')

    def test_texas_tech_ids_and_polls(self):
        for division in ('mens', 'womens'):
            saved = board.archive(division + '-college-basketball')
            self.assertIn('2641', saved['roster'])
            self.assertIn('Texas Tech', saved['names']['2641'])
        frame = pd.DataFrame([{'Team ID': '2641', 'Team': 'Texas Tech', 'Rank': 15,
                               'Movement': 'NEW', 'Previous poll': 'NR', 'Points': 123, 'Record': '9-0'}])
        payload = {'AP Top 25': {'rows': frame, 'date': '2026-12-28'}}
        with patch.object(board, 'fetch_polls', return_value=payload):
            polls = board.poll_rows('womens-college-basketball')
        self.assertEqual(polls['AP Top 25']['rows'][0]['change'], 'NEW')
        self.assertNotIn('Coaches Poll', polls)


if __name__ == '__main__':
    main()
