"""Read-only view of Courtside data for the responsive scoreboard.

School IDs are shared across sports. Ratings, schedules, poll rows, records,
and live scores are always built for one sport at a time.
"""
from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
import logging
from math import isfinite
from pathlib import Path
import re
from zoneinfo import ZoneInfo

import pandas as pd
import streamlit as st

from espn_schedule_fetch import fetch_scoreboard_events
from games_preferences_v213 import calendar_today, parse_logo_setting
from player_stats_ui_v228 import available, load_players, ranked_players
from published_polls_v137 import fetch_polls
from saved_ratings import load_ratings
from transition_research_v227 import newcomer_game

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / 'courtside_ui'
PAGES = ('Home', 'Games', 'Rankings', 'Teams', 'Players', 'Conferences',
         'Tournament', 'Strength', 'Model Lab')
ZONES = ('Central', 'Eastern', 'Mountain', 'Pacific', 'Arizona')
LOG = logging.getLogger(__name__)


def valid_id(value):
    return isinstance(value, str) and re.fullmatch(r'[0-9]{1,12}', value) is not None


def number(value):
    try:
        v = float(value)
        return v if isfinite(v) else None
    except (TypeError, ValueError):
        return None


def scores(row):
    values = [number(row.get(side + ' score')) for side in ('Away', 'Home')]
    if all(v is not None and v >= 0 and v.is_integer() for v in values):
        return [int(v) for v in values]


def event_row(event, parse, projection, ratings, members, now):
    """Use ESPN's orientation and tip time. Never synthesize a past line."""
    row = parse(event)
    if row is None:
        return
    gid, away, home = (str(row[k]) for k in ('Game ID', 'Away ID', 'Home ID'))
    if not all(map(valid_id, (gid, away, home))) or home == away:
        return
    tip = pd.to_datetime(event.get('date'), utc=True, errors='coerce')
    if pd.isna(tip):
        return
    status = row['Status']
    raw = (event.get('status') or {}).get('type') or {}
    detail = str(raw.get('shortDetail') or raw.get('description') or '')
    if status == 'Scheduled':
        if re.search(r'postpon|cancel|delay|suspend|abandon|reschedul|\bppd\b', str(raw), re.I):
            status = detail or 'Postponed'
        elif tip <= now:
            status = 'Update pending'
    d1 = away in members and home in members
    margin, percent = None, None
    hold = d1 and newcomer_game(row, members)
    if (status == 'Scheduled' and d1 and not hold and tip > now
            and raw.get('state') == 'pre' and event.get('timeValid') is not False
            and not re.search(r'\b(TBD|TBA)\b', detail, re.I)):
        line = projection(row, ratings)
        if line and all(number(x) is not None for x in line):
            margin, percent = line[0], round(line[1])
    return dict(id=gid, a=away, h=home, d=row['Date'], t=tip.isoformat(),
                m=margin, p=percent, n=row.get('Venue') == 'Neutral',
                d1=d1, held=hold, status=status,
                clock=detail if status == 'Live' else '',
                untimed=event.get('timeValid') is False or bool(re.search(r'\b(TBD|TBA)\b', detail, re.I)),
                f=scores(row) if status in ('Live', 'Final') else None,
                place=str(row.get('Game location') or ''), watch=str(row.get('Watch') or ''),
                awayName=str(row['Away']), homeName=str(row['Home']))


def _csv(path, columns):
    try:
        return pd.read_csv(path, dtype=str, usecols=columns, keep_default_na=False)
    except (OSError, ValueError, EOFError):
        LOG.warning("Could not read %s", path.name)
        return pd.DataFrame(columns=columns)


@st.cache_data(ttl=300, max_entries=4, show_spinner=False)
def archive(sport):
    frame, meta = load_ratings(sport)
    roster = _csv(ROOT / 'data' / f'{sport}_current_rosters.csv.gz', ['Team ID', 'Team'])
    names = dict(zip(roster['Team ID'], roster['Team']))
    powers = {}
    if frame is not None:
        for row in frame.to_dict('records'):
            tid, power = str(row['Team ID']), number(row['Current power'])
            names[tid] = str(row['Team'])
            if power is not None:
                powers[tid] = power

    season = _csv(ROOT / 'data' / 'ratings' / sport / 'season_2026-27.csv.gz',
                  ['Game ID', 'Date', 'Status', 'Away ID', 'Home ID', 'Away', 'Home',
                   'Away score', 'Home score'])
    finals = {}
    for row in season[season['Status'] == 'Final'].to_dict('records'):
        pair, points = (row['Away ID'], row['Home ID']), scores(row)
        if points and points[0] != points[1] and all(map(valid_id, pair)):
            finals[row['Game ID']] = [row['Date'], *pair, *points]
            names.setdefault(pair[0], row['Away'])
            names.setdefault(pair[1], row['Home'])

    report, players = load_players(sport)
    leaders, scorers = [], {}
    ok = available(report)
    if ok:
        stats = ['PPG', 'RPG', 'APG']
        players = players.dropna(subset=stats)
        for stat in stats:
            board = ranked_players(players, stat, min_games=8, team_ids=set(roster['Team ID']))
            leaders.append([[str(p['Player']), str(p['Team ID']), int(p['GP']),
                             *[round(float(p[s]), 1) for s in stats]]
                            for p in board.head(25).to_dict('records')])
        top = ranked_players(players, 'PPG', min_games=5).groupby('Team ID').head(6)
        for p in top.to_dict('records'):
            scorers.setdefault(str(p['Team ID']), []).append(
                [str(p['Player']), int(p['GP']), *[round(float(p[s]), 1) for s in stats]])
    return dict(names=names, roster=set(roster['Team ID']), powers=powers, finals=finals,
                snapshot=str((meta or {}).get('snapshot_date') or ''),
                players=leaders or [[], [], []], scorers=scorers,
                playersAsOf=str(report.get('last_collection_run_utc') or '') if ok else '')


def team_rows(saved, directory, members, games, polls):
    """Use IDs for every join. Only completed, oriented scores enter the records."""
    names = saved['names'].copy()
    info = {}
    for row in directory.to_dict('records'):
        tid = str(row['Team ID'])
        if valid_id(tid):
            names[tid] = str(row['Team'])
            info[tid] = row
    ids = (members | saved['roster']) & names.keys()
    finals = saved['finals'].copy()
    for g in games:
        names.setdefault(g['a'], g['awayName'])
        names.setdefault(g['h'], g['homeName'])
        if g['status'] == 'Final' and g['f'] and g['f'][0] != g['f'][1]:
            finals[g['id']] = [g['d'], g['a'], g['h'], *g['f']]
    for poll in polls.values():
        for item in poll['rows']:
            names.setdefault(item['id'], item['name'])
            ids.add(item['id'])
    records = {}
    for day, away, home, a, h in sorted(finals.values()):
        for tid, other, points, against in ((away, home, a, h), (home, away, h, a)):
            rec = records.setdefault(tid, [0, 0, []])
            rec[int(points < against)] += 1
            rec[2].append([day[5:], other, points, against])
    powers = saved['powers']
    ranked = sorted(ids & powers.keys(), key=lambda k: (-powers[k], names[k]))
    order = {key: i for i, key in enumerate(ranked, 1)}
    teams = {}
    for tid, full in names.items():
        if not valid_id(tid):
            continue
        row = info.get(tid, {})
        school = str(row.get('School') or full)
        mascot = str(row.get('Nickname') or '')
        w, l, last = records.get(tid, [0, 0, []])
        teams[tid] = dict(n=school, full=full, mascot=mascot if mascot != school else '',
                          color=str(row.get('Color') or ''), r=order.get(tid), p=powers.get(tid),
                          w=w, l=l, last=last[-4:][::-1] if tid in ids else [],
                          pl=saved['scorers'].get(tid, []))
    return teams, ranked, sorted(ids & teams.keys(), key=lambda k: teams[k]['n'])


def poll_rows(sport):
    result = {}
    for title, poll in fetch_polls(sport).items():
        rows = []
        for entry in poll['rows'].to_dict('records'):
            tid = str(entry['Team ID'])
            if valid_id(tid):
                rows.append(dict(id=tid, name=str(entry['Team']), rank=int(entry['Rank']),
                                 change=str(entry['Movement']), previous=str(entry['Previous poll']),
                                 points=number(entry['Points']), record=str(entry['Record'] or '')))
        result[title] = dict(date=str(poll.get('date') or '')[:10], rows=rows)
    return result


@st.cache_data(ttl=90, max_entries=10, show_spinner=False)
def current_scores(sport, day):
    return fetch_scoreboard_events(sport, day)


def scoreboard(sport, anchor, end, parse, projection, directory_fn, membership_fn, day_fn):
    now = datetime.now(timezone.utc)
    et = now.astimezone(ZoneInfo('America/New_York')).date()
    notices = []
    saved = archive(sport)
    if not saved['snapshot']:
        notices.append('Power ratings are unavailable.')
    if not saved['finals']:
        notices.append('Season records are incomplete.')
    try:
        directory = directory_fn(sport, presentation=True)
    except Exception:
        directory = pd.DataFrame()
        notices.append('The team directory is offline. Showing saved names.')
    try:
        _, membership, _, missing = membership_fn(sport)
        members = set(map(str, membership))
        if missing:
            notices.append('Some conference memberships are unavailable. Lines may be missing.')
    except Exception:
        members = set()
        notices.append('D1 membership is unavailable. Model lines are paused.')
    try:
        polls = poll_rows(sport)
    except Exception:
        polls = {}
        LOG.warning("Published poll feed unavailable for %s", sport)
    days = [anchor + timedelta(days=i) for i in range(min(7, (end-anchor).days+1))]
    def read_day(day):
        fresh = et - timedelta(days=1) <= day <= et
        return (current_scores if fresh else day_fn)(sport, day)

    games, failed, partial = {}, [], []
    with ThreadPoolExecutor(max_workers=4) as pool:
        tasks = [(d, pool.submit(read_day, d)) for d in days]
        for day, future in tasks:
            try:
                events = future.result()
            except Exception:
                failed.append(day.isoformat())
                continue
            if len(events) >= 500:
                partial.append(day.isoformat())
            for event in events:
                try:
                    g = event_row(event, parse, projection, saved['powers'], members, now)
                except (KeyError, AttributeError, IndexError, TypeError, ValueError):
                    g = None
                if not g:
                    partial.append(day.isoformat())
                elif g['d'] == day.isoformat():
                    games[g['id']] = g
    slate = sorted(games.values(), key=lambda g: g['t'])
    # A slow network response may have crossed tipoff while the slate loaded.
    cutoff = datetime.now(timezone.utc)
    for g in slate:
        if g['status'] == 'Scheduled' and datetime.fromisoformat(g['t']) <= cutoff:
            g.update(status='Update pending', m=None, p=None)
    teams, ranked, ids = team_rows(saved, directory, members, slate, polls)
    return dict(g=slate, teams=teams, rank=ranked, directory=ids, polls=polls,
                dates=[d.isoformat() for d in days], failed=failed, partial=sorted(set(partial)),
                notices=notices, snapshot=saved['snapshot'], players=saved['players'],
                playersAsOf=saved['playersAsOf'])


def handle_request(state, action, start, end):
    """Accept navigation only. Favorites never enter server state or a shared cache."""
    if not isinstance(action, dict):
        return
    kind = action.get('kind')
    if kind == 'division' and action.get('div') in ('mens', 'womens'):
        state['cs_board_league'] = "Women's" if action['div'] == 'womens' else "Men's"
    if action.get('zone') in ZONES:
        state['cs_board_zone'] = action['zone']
    try:
        anchor = date.fromisoformat(str(action.get('date', '')))
        if not start <= anchor <= end:
            return
    except ValueError:
        return
    if kind == 'date':
        state['cs_board_day'] = anchor if not action.get('today') else None
    if kind == 'tools' and action.get('page') in PAGES:
        state['cs_full_tools'] = True
        state['courtside_requested_page'] = action['page']
        state['courtside_division'] = state.get('cs_board_league', "Men's")
        state['courtside_timezone'] = state.get('cs_board_zone', 'Central')
        if isinstance(action.get('logos'), bool):
            state['courtside_logo_preference'] = action['logos']
            state['courtside_logos_enabled'] = action['logos']
        for key in ('courtside_requested_team_id', 'courtside_requested_team',
                    'courtside_selected_game', 'courtside_selected_game_payload'):
            state.pop(key, None)
        tid, gid = action.get('team'), action.get('game')
        if action['page'] == 'Teams' and valid_id(tid):
            state['courtside_requested_team_id'] = tid
        if action['page'] == 'Games':
            state['cs_calendar_anchor'] = anchor
            state['cs213_calendar_manual'] = True
            state['cs_calendar_span'] = 'Selected day'
            state['courtside_games_page'] = 1
            if valid_id(gid):
                state['courtside_selected_game'] = gid


@st.cache_resource(show_spinner=False)
def _component():
    return st.components.v2.component(
        'courtside_board',
        css=(ASSETS / 'board.css').read_text(encoding='utf-8'),
        js=(ASSETS / 'board.js').read_text(encoding='utf-8'),
    )


def render_board(sports, start, end, parse, projection, directory, membership, day_fn):
    st.markdown("""<style>
    [data-testid="stMainBlockContainer"]{padding:0!important;max-width:none!important}
    [data-testid="stHeader"]{display:none}
    [data-testid="stMain"]{background:#f3f5f8}
    [data-testid="stVerticalBlock"]{gap:0}
    </style>""", unsafe_allow_html=True)
    state = st.session_state

    def receive():
        action = state.get('cs_live_board', {}).get('request')
        handle_request(state, action, start, end)
        if isinstance(action, dict) and action.get('kind') == 'polls':
            fetch_polls.clear()
        if isinstance(action, dict) and action.get('kind') == 'refresh':
            current_scores.clear()
            day_fn.clear()

    @st.fragment(run_every="120s")
    def live():
        if state.get('cs_full_tools'):
            st.rerun()
        league = state.get('cs_board_league', "Men's")
        zone = state.get('cs_board_zone', 'Central')
        today = min(end, max(start, calendar_today(zone)))
        day = state.get('cs_board_day') or today
        payload = scoreboard(sports[league], day, end, parse, projection,
                             directory, membership, day_fn)
        payload.update(div='womens' if league == "Women's" else 'mens',
                       start=start.isoformat(), end=end.isoformat(), today=today.isoformat(),
                       zone=zone, logos=parse_logo_setting(st.query_params.get('logos', '1')))
        _component()(key='cs_live_board', data=payload, on_request_change=receive)

    live()
