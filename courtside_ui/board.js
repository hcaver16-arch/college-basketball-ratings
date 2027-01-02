const icons={
 heart:'<path d="M20.8 4.9a5.6 5.6 0 0 0-7.9 0l-.9 1-.9-1a5.6 5.6 0 0 0-7.9 7.9l.9 1L12 21l7.9-7.2.9-1a5.6 5.6 0 0 0 0-7.9Z"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2"/>',
 left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',next:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-4m0-4h.01"/>',
 star:'<path d="m12 2 3.14 6.38 7.05 1.03-5.1 4.97 1.2 7.02L12 18.1l-6.3 3.3 1.2-7.02-5.1-4.97 7.05-1.03Z"/>',
 ball:'<circle cx="12" cy="12" r="9"/><path d="M4 8c4 2 6 6 5 12m6-16c-1 6 1 10 5 12M6 18 18 6M6 6l12 12"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5 5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 check:'<path d="m5 12 4 4L19 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
 sliders:'<path d="M3 7h5m5 0h8M3 17h10m5 0h3"/><circle cx="10.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 settings:'<circle cx="12" cy="12" r="3.3"/><path d="M10 2h4l.7 2.4 2.2 1.3 2.5-.6 2 3.5-1.7 1.8v3.1l1.7 1.8-2 3.5-2.5-.6-2.2 1.3L14 22h-4l-.7-2.5-2.2-1.3-2.5.6-2-3.5 1.7-1.8v-3.1L2.6 8.6l2-3.5 2.5.6 2.2-1.3Z"/>',
 flame:'<path fill="currentColor" stroke="none" d="M13 1c1 6 8 8 8 14a9 9 0 0 1-18 0c0-4 2-6 5-8-.3 3 1 5 2 5C9 7 13 6 13 1Zm0 11c-2 3-5 4-4 7 1 4 7 3 7-1 0-2-1-3-3-6Z"/>'
}
const ico=(i,s=18)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[i]}</svg>`
const brand=`<svg viewBox="0 0 44 42" aria-hidden="true"><g transform="rotate(26 24 21)"><circle cx="24" cy="21" r="18.8" fill="#ff7442"/><g stroke="#0c192e" stroke-width="2.3" fill="none"><path d="M24 2v38M5 21h38M10 8q18 12 0 26M38 8Q20 21 38 34"/></g></g></svg><span>Courtside</span>`
const court=`<svg aria-hidden="true" class="court" viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff" stroke-width="1.4"><defs><g id="paint"><path d="M-25 73H86v114H-25M-26 32v196M-26 42h48m-48 176h48M-5 128H5M-5 132H5M-4 106v48"/><circle cx="86" cy="130" r="40"/><circle cx="7" cy="130" r="5"/><path d="M7 105a25 25 0 1 1 0 50M60 73v-5m-26 5v-5m26 119v5m-26-5v5M-20-48h68a183 183 0 0 1 0 356h-68"/></g></defs><g transform="translate(0 0)"><use href="#paint"/><use href="#paint" transform="translate(800 0) scale(-1 1)"/><path d="M400 0v260" opacity=".6"/><circle cx="400" cy="130" r="84" opacity=".76"/><circle cx="400" cy="130" r="89" opacity=".35"/></g></svg>`
const colors={'12':'123e88','66':'aa152f','2641':'c41f35','2132':'171e2c','356':'e45d22','248':'bb1025','238':'997330','328':'12274a','150':'073b90','130':'11375e','2579':'852439','99':'4b287c','251':'c15313','97':'bf2031','96':'153ba7','164':'b81530','82':'173a87','2057':'c81c3e','127':'12634f','2294':'9a6604','239':'116548','2306':'562f84','2509':'8e7137','204':'ab471e','41':'162849','158':'bd1c31','2535':'1b3968','333':'981335','258':'223773','61':'9a1939','2305':'0b459e','194':'bb1d37','57':'154393','84':'971932','30':'981835','145':'ab1934','2427':'133a88','2506':'173e88','2612':'0d4281','2514':'2a4873','2771':'254887','2363':'167148','315':'5a268a','2529':'a01a32','2561':'115b36','314':'861735','2368':'a31d34','2181':'14428e','93':'203974','2099':'986727','2908':'126b58','2633':'c2530b','26':'17608b','2250':'b21a38','2628':'522483','259':'922448'}
const letters={'12':'A','66':'ISU','2641':'TT','2132':'C','356':'I','248':'UH','238':'V','328':'U','150':'D','130':'M','2579':'SC','99':'LSU','251':'T','97':'L','96':'UK','164':'R','2057':'B','127':'S','2294':'I','2306':'K','239':'BU','41':'U','2509':'P','82':'UIC','30':'SC'}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')

// The school key is intentionally independent of the division. Matchups aren't.
const schoolKey = id => String(id)
const gameKey = (div, id) => div + '-' + id
function schoolIds(values) {
  if (!Array.isArray(values)) return []
  const ids = values.filter(v => typeof v === 'string')
    .map(v => v.replace(/^(mens|womens)-/, ''))
    .filter(v => /^\d{1,12}$/.test(v))
  return [...new Set(ids)]
}

export default function render({parentElement: scope, data: feed, setTriggerValue}) {
 const container = scope.host || scope
 const prev = container.courtside
 const same = prev?.div === feed.div && prev?.anchor === feed.dates[0]
 const dates = feed.dates
 const zones = {Central:'America/Chicago',Eastern:'America/New_York',Mountain:'America/Denver',Pacific:'America/Los_Angeles',Arizona:'America/Phoenix'}
 const state = container.courtside = {
   page:'Home',day:0,logos:feed.logos,compact:false,zone:feed.zone,filter:'All games',
   search:'',find:false,limit:6,stat:0,favs:[],clubs:[],onlyTeams:false,poll:'Courtside Power',
   ...prev, div:feed.div, anchor:dates[0], busy:false
 }
 if (!same) {
   state.day = prev?.anchor===feed.dates[0] ? Math.max(0, dates.indexOf(prev?.date)) : 0
   state.featured = {}
   state.modal = null
 }
 state.date = dates[state.day]
 const prefKey='courtside.preferences.v1'
 function readPrefs() {
   try {
     const prefs=JSON.parse(localStorage.getItem(prefKey)||localStorage.getItem('courtsideConcept1')||'{}')
     for (const k of ['logos','compact']) if (typeof prefs[k]==='boolean') state[k]=prefs[k]
     if (Object.hasOwn(zones,prefs.zone)) state.zone=prefs.zone
     if (Array.isArray(prefs.favs)) state.favs=[...new Set(prefs.favs.filter(x=>/^(mens|womens)-\d+$/.test(x)))]
     if(Array.isArray(prefs.clubs))state.clubs=schoolIds(prefs.clubs)
   } catch { state.noStorage=true }
 }
 readPrefs()
 scope.querySelector('#board')?.remove()
 const root = document.createElement('div')
 root.id='board'
 root.innerHTML=`<header><div class="wrap head" id="head"></div></header>
 <p id="storage-warning" role="status" class="wrap" hidden>Storage is unavailable. Favorites will last for this session.</p>
 <div id="notice" role="status" class="wrap"></div>
 <main class="wrap" id="main"></main>
 <footer class="wrap"><p>Courtside · 2026–27 season · Times shown in <span id="zone"></span>. Game dates follow the Eastern schedule.</p><button data-action="about">About the data ↗</button></footer>
 <dialog id="modal" aria-labelledby="modalheading"></dialog>`
 scope.appendChild(root)
 const $=id=>root.querySelector('#'+id)
 if(state.noStorage)$('storage-warning').hidden=false
 function save(){
   const {logos,compact,zone,favs,clubs}=state
   try{localStorage.setItem(prefKey,JSON.stringify({logos,compact,zone,favs,clubs}))}
   catch{state.noStorage=true;$('storage-warning').hidden=false}
 }
 function request(kind, fields={}){
   if(state.busy)return
   state.busy=true
   $('modal').close()
   $('notice').textContent='Loading…'
   setTriggerValue('request', {kind, zone:state.zone, date:dates[state.day], logos:state.logos, ...fields})
 }
 const data=()=>feed
 function team(id){return feed.teams[id]||{n:'Opponent',full:'Opponent',w:0,l:0,r:null,p:null,last:[],pl:[]}}
 function color(id,home=false){
   let hex=team(id).color
   if(!/^[0-9a-f]{6}$/i.test(hex)||parseInt(hex,16)===0xffffff)hex=colors[id]||(home?'99314c':'1b4987')
   return '#'+hex
 }
function mark(id){
 let t=team(id),txt=letters[id]||(/^[A-Z]{2,4}$/.test(t.n)?t.n:t.n.split(/\s+/).map(x=>x[0]).join('').slice(0,2))
 return `<i class="mark" aria-hidden="true" style="--t:${color(id)};--badge:${['66','2294'].includes(id)?'#ffca44':color(id)}"><b class="${txt.length>2?'triple':txt.length>1?'multi':''}">${esc(txt)}</b>${state.logos&&/^\d+$/.test(id)?`<img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="https://a.espncdn.com/i/teamlogos/ncaa/500/${id}.png" alt="" onload="this.className='ready'" onerror="this.remove()">`:''}</i>`
}
const nm=id=>esc(team(id).n),rank=id=>team(id).r&&team(id).r<=25?`<small>${team(id).r}</small>`:'',rec=id=>team(id).w+team(id).l?team(id).w+'–'+team(id).l:'—'
const rated=x=>x==null?'—':(x>=0?'+':'−')+Math.abs(x).toFixed(2)
const labelDay=(d,short=false)=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',weekday:short?'short':'long',month:short?'short':'long',day:'numeric'})
const tm=g=>g.untimed?'TBD':new Date(g.t).toLocaleTimeString('en-US',{timeZone:zones[state.zone],hour:'numeric',minute:'2-digit'})+' '+(state.zone==='Arizona'?'MST':state.zone[0]+'T')
const dayGames=()=>data().g.filter(g=>g.d===dates[state.day])
const pick=g=>g.m==null?'No D1 line':Math.abs(g.m)<0.05?'Even':nm(g.m>=0?g.h:g.a)+' −'+Math.abs(g.m).toFixed(1)
const key=g=>gameKey(state.div,g.id)
const isStar=g=>state.favs.includes(key(g))
const star=g=>`<button class="icon star ${isStar(g)?'on':''}" data-action="star" data-id="${g.id}" aria-label="${isStar(g)?'Remove from':'Add to'} saved games, ${nm(g.a)} at ${nm(g.h)}" aria-pressed="${isStar(g)}">${ico('star',17)}</button>`

const follows = id => state.clubs.includes(schoolKey(id))
const myTeams = () => data().directory.filter(follows).sort((a,b)=>team(a).n.localeCompare(team(b).n))
const myGame = g => follows(g.a) || follows(g.h)
function heart(id,label=false){
 const on=follows(id)
 const name=esc((on?'Remove '+team(id).n+' from':'Add '+team(id).n+' to')+' My teams')
 return `<button data-action="follow" data-id="${id}" class="clubheart ${on?'chosen':''} ${label?'withlabel':''}" aria-pressed="${on}" aria-label="${name}" title="${name}">${ico('heart',18)}${label?(on?'Favorited':'Favorite'):''}</button>`
}
function myTeamsButton(){
 const count=myTeams().length
 return `<button class="icon quickteams ${count?'hasclubs':''}" data-action="clubs" aria-label="My teams, ${count} favorite${count===1?'':'s'}" title="My teams">${ico('heart',20)}${count?`<span>${count>99?'99+':count}</span>`:''}</button>`
}
function clubsPanel(){
 const ids=myTeams()
 const body=ids.map(id=>{
  const games=data().g.filter(g=>g.a===id||g.h===id)
  const game=games.find(g=>g.d>=dates[state.day])||games.at(-1)
  const info=game?`${labelDay(game.d,true)} · ${game.a===id&&!game.n?'at':'vs.'} ${nm(game.a===id?game.h:game.a)}`:'No games in this week'
  return `<div class="myclub"><button data-action="team" data-id="${id}" class="teamid">${mark(id)}<span><strong>${nm(id)}</strong><small>${info}</small></span></button>${heart(id)}</div>`
 }).join('')
 const group=state.div==='mens'?'Men’s':'Women’s'
 openModal('My teams',`<div class="list club-list"><div class="clubintro">${group} basketball · ${ids.length} favorite${ids.length===1?'':'s'}</div>${body||'<p>Tap the heart beside a school in Teams or Rankings to follow its games here.</p>'}<div class="club-actions">${ids.length?`<button class="club-primary" data-action="clubgames">View team games ${ico('next',16)}</button>`:''}<button class="outline" data-action="browse">${ico('search',16)} Find teams</button></div><p class="club-tip">One heart follows both programs at a school. Removing it unfollows both. Favorites stay in this browser.</p></div>`)
}
function directoryFilter(){
 return `<div class="filters club-filter"><button data-action="scope" data-id="all" class="${state.onlyTeams?'':'active'}" aria-pressed="${!state.onlyTeams}">All teams</button><button data-action="scope" data-id="mine" class="${state.onlyTeams?'active':''}" aria-pressed="${state.onlyTeams}">${ico('heart',15)} My teams (${myTeams().length})</button></div>`
}
function clubSchedule(){
 const ids=myTeams(), games=data().g.filter(myGame)
 const onDate=games.some(g=>g.d===dates[state.day])
 const alternate=dates.filter(d=>d!==dates[state.day]&&games.some(g=>g.d===d))
 const links=alternate.map(d=>`<button class="outline" data-action="day" data-id="${dates.indexOf(d)}">${labelDay(d,true)}</button>`).join('')
 const summary=ids.length?ids.slice(0,4).map(nm).join(' · ')+(ids.length>4?' +'+(ids.length-4):''):'Favorite teams to see their games here.'
 const subtitle=`<div class="team-note"><div class="spread"><span>${summary}</span><button class="jump" data-action="${ids.length?'clubs':'browse'}">${ids.length?'Manage teams':'Find teams'} ${ico('next',15)}</button></div></div>`
 let empty=''
 if(ids.length&&!onDate){
   empty=`<div class="panel blank"><strong>No games for your teams on this date</strong>${links?`Choose another game date<div class="other-days">${links}</div>`:'No other games for these teams this week. Choose another date on the calendar.'}</div>`
 }
 return {note:subtitle+empty,onDate}
}
function changeTeam(id,b){
 if(!data().directory.includes(id))return
 const key=schoolKey(id)
 state.clubs=follows(id)?state.clubs.filter(x=>x!==key):[...state.clubs,key]
 save()
 const profileView=b.classList.contains('withlabel')
 const panel=!!b.closest('.club-list')
 const row=b.closest('.follow-row,.myclub')
 const neighbor=(row?.nextElementSibling?.querySelector('.clubheart')||row?.previousElementSibling?.querySelector('.clubheart'))?.dataset.id
 const modalY=$('modal').scrollTop
 if($('bar'))schedule()
 else if(state.page!=='Players'){
   table()
   scope.querySelector('.club-filter').outerHTML=directoryFilter()
 }
 scope.querySelector('.quickteams').outerHTML=myTeamsButton()
 if(profileView)b.outerHTML=heart(id,true)
 if(panel)clubsPanel()
 if(profileView||panel)$('modal').scrollTop=modalY
 const root=(profileView||panel)?$('modal'):$('results')
 const target=root.querySelector(`.clubheart[data-id="${id}"]`)||root.querySelector(`.clubheart[data-id="${neighbor}"]`)||root.querySelector('[data-action="browse"],[data-action="scope"]')||$('find')
 target?.focus({preventScroll:true})

}


function heading(){
 $('head').innerHTML=`<button class="brand" data-action="page" data-id="Home" aria-label="Courtside home">${brand}</button><nav aria-label="Main navigation">${['Home','Games','Rankings','Players','Teams'].map(p=>`<button data-action="page" data-id="${p}" ${state.page===p?'aria-current="page" class="active"':''}>${p}</button>`).join('')}<button data-action="toolsMenu">More ${ico('down',14)}</button></nav><div class="tools"><div class="switch" role="group" aria-label="Division">${['mens','womens'].map(s=>`<button data-action="div" data-id="${s}" aria-pressed="${state.div===s}" class="${state.div===s?'active':''}">${s==='mens'?'Men’s':'Women’s'}</button>`).join('')}</div>${myTeamsButton()}<button class="icon" aria-label="Display settings" data-action="settings">${ico('settings',21)}</button></div>`
 $('zone').textContent=state.zone+' time'
}

function datebar(g){
 return `<div class="dayline"><div class="daylabel"><h1><button class="datebtn" data-action="date"><span class="longdate">${labelDay(dates[state.day])}</span><span class="shortdate">${labelDay(dates[state.day],true)}</span> ${ico('down',19)}</button></h1><span class="subtitle">${g.length} games &nbsp;·&nbsp; ${g.filter(x=>x.d1).length} D1 matchups</span></div><div class="datenav"><button class="icon" aria-label="Previous day" data-action="day" data-id="${state.day-1}" ${dates[state.day]===feed.start?'disabled':''}>${ico('left')}</button><button data-action="date" class="pick">${ico('cal',16)} Calendar</button><button class="icon" aria-label="Next day" data-action="day" data-id="${state.day+1}" ${dates[state.day]===feed.end?'disabled':''}>${ico('right')}</button></div></div>`
}
function spotlight(games){
 const saved=games.find(g=>g.id===state.featured[dates[state.day]])
 if(saved)return saved
 const priority={Live:0,Scheduled:1,Final:2}
 const interest=g=>{
   const h=team(g.h).p, a=team(g.a).p
   return Math.max(h,a)*.4+Math.min(h,a)*.2-Math.abs(h-a+(g.n?0:3))*.45
 }
 const best=games.filter(g=>g.d1&&!g.held&&Object.hasOwn(priority,g.status)&&team(g.a).r&&team(g.h).r)
   .sort((a,b)=>priority[a.status]-priority[b.status]||interest(b)-interest(a))[0]
 if(best)state.featured[dates[state.day]]=best.id
 return best
}
function gameTime(g){
 if(g.status==='Scheduled')return ico('clock',14)+tm(g)
 if(g.status==='Final')return ico('check',15)+' FINAL'
 if(g.status==='Live')return `<span class="live">● LIVE</span> ${esc(g.clock)}`
 return esc(g.status)
}
function gameNote(g){
 if(g.status==='Live'||g.status==='Final'){
   if(!g.f)return 'Score pending'
   if(g.status==='Final'&&g.f[0]!==g.f[1])return `<b>${nm(g.f[0]>g.f[1]?g.a:g.h)} wins</b>`
   return esc(g.place||'Game in progress')
 }
 if(g.m!=null)return `Model line <b>${pick(g)}</b>`
 if(g.held)return 'New D1 program · line held'
 return g.d1?'Line unavailable':esc(g.place||'Other matchup')
}
function billboard(g,detail=false){
 let ca=color(g.a),ch=color(g.h,true)
 if(ca===ch)ca='#193b70'
 function side(id,pos){return `<div class="side">${mark(id)}<div class="name">${rank(id)}${nm(id)}</div><div class="record">${rec(id)} &nbsp;·&nbsp; ${g.n?'Neutral':pos}</div></div>`}
 const midpoint=g.status==='Scheduled'?`<i>VS</i><span>${tm(g)}</span>`:
   `<i class="finalscore">${g.f?g.f.join('–'):'VS'}</i><small>${esc(g.status)} ${esc(g.clock)}</small>`
 const pct=`<div class="prob"><div class="spread"><span>${100-g.p}%</span><small>Win probability</small><span>${g.p}%</span></div><div class="track" style="--part:${100-g.p}%"></div></div>`
 return `<div class="${detail?'mini':'panel feature'}" style="--away:${ca};--home:${ch}"><div class="arena">${court}<div class="texture"></div>${detail?'':`<div class="spread featuretop"><div class="eyebrow">${ico('flame',16)} Featured matchup</div><button data-action="game" data-id="${g.id}">View matchup ${ico('next',16)}</button></div>`}<div class="contest">${side(g.a,'Away')}<div class="tip">${midpoint}</div>${side(g.h,'Home')}</div></div>${g.m!==null?`<div class="forecast"><div class="pickline"><small>Model line</small><strong>${pick(g)}</strong></div>${pct}</div>`:''}</div>`
}
function ranking(){
 return `<section class="ranks panel"><div class="spread cap"><h2>Power rankings</h2><span>Top 5</span></div><div class="compactRanking">${data().rank.slice(0,5).map((id,i)=>`<button class="rankrow" data-action="team" data-id="${id}"><span class="rank">${team(id).r}</span>${mark(id)}<span>${nm(id)}</span><span class="rating">${rated(team(id).p)}</span></button>`).join('')}</div><button class="jump" data-action="page" data-id="Rankings">Full rankings ${ico('next',17)}</button></section>`
}
function card(g){
 function line(id,q){
  let val=g.f?g.f[q]:g.p===null?'—':(q?g.p:100-g.p)+'%'
  let fav=g.f?g.status==='Final'&&g.f[q]>g.f[1-q]:g.p!=null&&(q?g.p>50:g.p<50)
  return `<span class="line">${mark(id)}<span class="team">${rank(id)}${nm(id)}${follows(id)?`<span class="follow-mark" title="Favorite team">${ico('heart',13)}</span>`:''}</span>${team(id).r?`<span class="rec">${rec(id)}</span>`:''}<span class="pct ${fav?'fav':''} ${g.f?'score':''}">${val}</span></span>`
 }
 return `<article class="game"><div class="spread gametime"><b>${gameTime(g)} ${g.n?'<em>· NEUTRAL</em>':''}</b>${star(g)}</div><button class="gamelink" data-action="game" data-id="${g.id}" aria-label="Open matchup, ${nm(g.a)} ${g.n?'versus':'at'} ${nm(g.h)}">${line(g.a,0)}${line(g.h,1)}<span class="bottom"><span>${gameNote(g)}</span>${ico('next',16)}</span></button></article>`
}
const searchbox=placeholder=>`<div class="searchbox"><input id="find" type="search" aria-label="${placeholder}" value="${esc(state.search)}" placeholder="${placeholder}" autocomplete="off"></div>`
function filtered(f){
 const list=dayGames().filter(g=>[g.a,g.h].some(id=>(team(id).full+' '+team(id).n).toLowerCase().includes(state.search.trim().toLowerCase().replaceAll("’","'"))))
 if(f==='Ranked')return list.filter(g=>[g.a,g.h].some(id=>rank(id)))
 if(f==='Close')return list.filter(g=>g.m!=null&&Math.abs(g.m)<=5).sort((a,b)=>Math.abs(a.m)-Math.abs(b.m))
 if(f==='My teams')return list.filter(myGame)
 if(f==='Saved')return list.filter(isStar)
 return list
}
function filters(){
 return ['All games','Ranked','Close','My teams','Saved'].map(f=>`<button data-action="filter" data-id="${f}" class="${state.filter===f?'active':''}" aria-pressed="${state.filter===f}" title="${f==='Close'?'Model margin within five points':f}">${f==='Saved'?ico('star',14):f==='My teams'?ico('heart',14):''}${f}${['Saved','My teams'].includes(f)&&!filtered(f).length?'':`<span class="count">${filtered(f).length}</span>`}</button>`).join('')+`<button class="find" aria-label="Find a team on this date" data-action="togglefind">${ico(state.find?'close':'search',18)}</button>`
}
function schedule(){
 let games=filtered(state.filter),more=games.length>state.limit,home=state.page==='Home'
 $('bar').innerHTML=filters()
 const club=state.filter==='My teams'?clubSchedule():null
 if(feed.failed.includes(dates[state.day])){
  $('results').innerHTML='<div class="panel blank"><strong>Schedule unavailable for this date</strong><button class="jump" data-action="refresh">Try again</button></div>';return
 }
 if(club&&!club.onDate){$('results').innerHTML=club.note;return}
 $('results').innerHTML=`${club?.note||''}${state.filter==='Close'?'<p class="subtle" style="margin-bottom:12px">Projected margin of five points or fewer, closest first.</p>':''}<div class="grid ${home?'':'gamesview'}">${games.slice(0,state.limit).map(card).join('')||`<div class="panel blank"><strong>${state.filter==='Saved'?'No saved games on this date':'No matching games'}</strong>${state.filter==='Saved'?'Select the star on any game to save it here.':'Try a different date or filter.'}</div>`}</div>${more?`<div class="more"><button class="outline" data-action="more">Show ${Math.min(12,games.length-state.limit)} more games ${ico('down',16)}</button></div>`:''}`
}

function table(){
 const players=state.page==='Players',ranks=state.page==='Rankings',q=state.search.trim().toLowerCase().replaceAll("’","'")
 const poll=ranks&&state.poll!=='Courtside Power'
 const source=feed.polls[state.poll]
 const rowsById=new Map((source?.rows||[]).map(r=>[r.id,r]))
 const order=poll?[...rowsById.keys()]:ranks?feed.rank:feed.directory
 if(poll&&!order.length){
   $('results').innerHTML=`<div class="panel blank"><strong>${esc(state.poll)} unavailable</strong>ESPN hasn’t returned this poll for the selected division.<button class="jump" data-action="polls">Check for updates</button></div>`
   return
 }
 let ids=players?data().players[state.stat].filter(p=>(p[0]+' '+team(p[1]).full).toLowerCase().includes(q)):order.filter(id=>(team(id).full+' '+team(id).n).toLowerCase().includes(q))
 if(!players&&state.onlyTeams)ids=ids.filter(follows)
 if(!players&&!ranks)ids.sort((a,b)=>team(a).n.localeCompare(team(b).n))
 let top=players?['#','Player','PPG','RPG','APG']:['#','Team','Record','Games','Power']
 if(poll)top=['#','Team','Record','Points','Move']
 let rows=ids.slice(0,state.limit).map(x=>{
  const id=players?x[1]:x,t=team(id)
  const pr=rowsById.get(id)
  const line=poll?`<span>${esc(pr.record||rec(id))}${!pr.record&&rec(id)!=='—'?'*':''}</span><span class="wideonly">${pr.points??'—'}</span><span class="movement">${esc(pr.change)}</span>`:players?x.slice(3).map(n=>`<span>${n.toFixed(1)}</span>`).join(''):`<span>${rec(id)}</span><span class="wideonly">${t.w+t.l}</span><span class="rating">${rated(t.p)}</span>`
  const row=`<button data-action="team" data-id="${id}" class="rowbutton"><span class="subtle">${players?data().players[state.stat].indexOf(x)+1:poll?pr.rank:t.r??'—'}</span><span class="teamid">${mark(id)}<span><strong>${esc(players?x[0]:t.n)}</strong><small>${players?nm(id):poll?esc(pr.previous?'Previous '+pr.previous:t.mascot):esc(t.mascot)}</small></span></span>${line}</button>`
  return players?row:`<div class="follow-row">${row}${heart(id)}</div>`
 }).join('')
 const note=poll?`<div class="spread poll-info"><span>${esc(source.date||'Date unavailable')} · Movement since previous poll${source.rows.some(x=>!x.record&&rec(x.id)!=='—')?'<br>* Record from completed games':''}</span><button data-action="polls" class="jump">Refresh poll</button></div>`:''
 if(players&&!feed.playersAsOf){
   $('results').innerHTML='<div class="panel blank"><strong>Leaders temporarily unavailable</strong>Waiting for sufficient recent box scores.</div>'
   return
 }
 $('results').innerHTML=`${note}<div class="panel ${players?'players':'club-table'}"><div class="tablehead">${top.map(t=>`<span class="${['Games','Points'].includes(t)?'wideonly':''}">${t}</span>`).join('')}</div>${rows||(!players&&state.onlyTeams&&!myTeams().length?`<div class="blank"><strong>No favorite teams yet</strong><button data-action="scope" class="jump" data-id="all">Browse all teams ${ico('next')}</button></div>`:'<div class="blank">No matching entries</div>')}</div>${ids.length>state.limit?'<div class="more"><button class="outline" data-action="more">Show more teams ↓</button></div>':''}`
}
function update(){
 root.classList.toggle('compact',state.compact)
 heading()
 const home=state.page==='Home',games=dayGames(),featured=home&&spotlight(games)
 state.date=dates[state.day]
 const notes=[...feed.notices]
 if(feed.partial.includes(state.date))notes.push('Some games may be missing for this date.')
 if(feed.failed.length)notes.push('Schedule unavailable for '+feed.failed.join(', ')+'.')
 $('notice').textContent=notes.join(' ')
 const fullTools=`<button data-action="tools" class="jump" data-id="${state.page}">${({Home:'All insights',Games:'Advanced filters',Rankings:'Detailed rankings',Teams:'Full team center',Players:'Player explorer'})[state.page]} ${ico('next',15)}</button>`

 if(home||state.page==='Games'){
  $('main').innerHTML=datebar(games)+(featured?`<div class="lead">${billboard(featured)}${ranking()}</div>`:'')+`<div class="sectionhead"><h2>${home?'Game schedule':'Games'}</h2><div class="filters" id="bar"></div></div>${state.find?searchbox('Search by team'):''}<div id="results"></div>${home?`<div ${featured?'id="phone"':''} style="margin-top:18px">${ranking()}</div>`:''}<div class="extras">${fullTools}<button class="jump" data-action="refresh">Refresh scores</button></div>`
  schedule()
 }else{
  let players=state.page==='Players', ranks=state.page==='Rankings'
  const tabs=ranks?`<div class="filters rank-switch">${['Courtside Power','AP Top 25','Coaches Poll'].map(name=>`<button data-action="poll" data-id="${name}" class="${state.poll===name?'active':''}" aria-pressed="${state.poll===name}">${name}</button>`).join('')}</div>`:''
  const asOf=feed.snapshot?' · '+esc(feed.snapshot):''
  const subtitle=players?'Top 25 · Minimum 8 games':ranks&&state.poll!=='Courtside Power'?'Published polls':(ranks?feed.rank.length:feed.directory.length)+' teams'+asOf
  $('main').innerHTML=`<div class="dayline"><div class="daylabel"><h1>${players?'Player leaders':state.page==='Teams'?'Team directory':'Rankings'}</h1><span class="subtitle">${subtitle}</span></div>${fullTools}</div>${tabs}${players?`<div class="filters" style="margin-bottom:13px">${['Points','Rebounds','Assists'].map((s,i)=>`<button data-action="stat" data-id="${i}" class="${state.stat===i?'active':''}">${s}</button>`).join('')}</div>`:directoryFilter()}${searchbox(players?'Search leaders or teams':'Search teams')}<div id="results"></div>`
  table()
 }
}


function openModal(title,content,control=''){
 state.modal={title};let m=$('modal');m.innerHTML=`<div class="dialogtitle spread"><h2 id="modalheading">${title}</h2>${control}<button class="icon" data-action="close" aria-label="Close dialog">${ico('close',20)}</button></div>${content}`
 if(!m.open)m.showModal()
 m.scrollTop=0
}
function details(g){
 if(!g)return
 let a=team(g.a),h=team(g.h)
 const row=(l,n,r)=>`<div class="align"><strong>${l}</strong><span>${n}</span><strong>${r}</strong></div>`
 const go=id=>`<button data-action="team" data-id="${id}">${nm(id)} ${ico('next',14)}</button>`
 openModal(labelDay(g.d,true)+' · '+tm(g),billboard(g,true)+`<div class="list"><div class="spread"><h3 style="margin:12px 0">Team comparison</h3>${star(g)}</div>${row(go(g.a),'Team profiles',go(g.h))}${row(a.r||'—','Power rank',h.r||'—')}${row(a.r?rated(a.p):'—','Power rating',h.r?rated(h.p):'—')}${row(a.r?rec(g.a):'—','Record',h.r?rec(g.h):'—')}<p>${g.n?'Neutral court.':nm(g.h)+' is the home team.'} ${esc(g.place)} · ${esc(g.watch)}</p><button class="club-primary deep" data-action="tools" data-id="Games" data-game="${g.id}">Full matchup analysis ${ico('next',16)}</button></div>`)
 state.modal={game:g.id}
}
function profile(id){
 let t=team(id)
 const recent=t.last.map(([day,o,s,v])=>`<div class="statline"><span>${day.replace('-','/')}</span><span>${nm(o)}</span><b style="color:${s>v?'#087858':'#9e3341'}">${s>v?'W':'L'} &nbsp;${s}–${v}</b></div>`).join('')
 const players=t.pl.map(p=>`<div class="rowbutton"><span>${esc(p[0])}</span>${p.slice(2).map(v=>`<span>${v.toFixed(1)}</span>`).join('')}</div>`).join('')
 const next=data().g.filter(g=>g.status==='Scheduled'&&[g.a,g.h].includes(id)).map(g=>`<button class="option" data-action="game" data-id="${g.id}"><span>${g.a===id&&!g.n?'at':'vs.'} ${nm(g.a===id?g.h:g.a)}<small>${labelDay(g.d,true)} · ${tm(g)}</small></span>${ico('next')}</button>`).join('')
 openModal('Team profile',`<div class="teamhero" style="--t:${color(id)}">${mark(id)}<div><h2>${esc(t.full)}</h2><small>${t.r?'#'+t.r+' in power · '+rated(t.p)+' &nbsp;·&nbsp; '+rec(id):'Unranked'}</small></div></div><div class="list">${next?'<h3>Upcoming games</h3>'+next:''}${recent?'<h3>Recent results</h3>'+recent:''}${players?'<h3>Leading scorers</h3><div class="tablehead"><span>Player</span><span>PPG</span><span>RPG</span><span>APG</span></div>'+players:''}<p>${players?'Player averages require at least five appearances.':''}</p>${feed.directory.includes(id)?`<button class="club-primary deep" data-action="tools" data-id="Teams" data-team="${id}">Season schedule &amp; analysis ${ico('next',16)}</button>`:''}</div>`,feed.directory.includes(id)?heart(id,true):'')
 state.modal={team:id}
}

function pageReset(mode='All games'){state.onlyTeams=false;state.filter=mode;state.find=false;state.search='';state.limit=state.page==='Home'?6:state.page==='Games'?24:25;update();root.scrollIntoView({block:'start'})}
root.addEventListener('click',ev=>{
 let b=ev.target.closest('button[data-action]')
 if(!b)return
 let {action:k,id}=b.dataset
 const game=()=>data().g.find(g=>g.id===id)
 if(k==='clubs')clubsPanel()
 if(k==='scope'){
  state.onlyTeams=id==='mine';state.limit=25;state.search='';update()
 }
 if(k==='browse'||k==='clubgames'){
  $('modal').close()
  state.page=k==='browse'?'Teams':'Games'
  pageReset(k==='browse'?'All games':'My teams')
  if(k==='browse')$('find').focus({preventScroll:true})
 }
 if(k==='follow')changeTeam(id,b)
 if(k==='page'){state.page=id;pageReset()}
 if(k==='div'&&id!==state.div){
   state.search=''; state.find=false; state.limit=state.page==='Home'?6:25
   request('division',{div:id})
 }
 if(k==='poll'){
   state.poll=id;state.search='';state.limit=25;update()
 }
 if(k==='refresh'||k==='polls')request(k)
 if(k==='toolsMenu'){
   const pages=['Conferences','Tournament','Strength','Model Lab','Games','Teams','Players','Rankings','Home']
   const labels={Home:'All home insights',Games:'Advanced game filters',Teams:'Full team center',Players:'Player explorer',Rankings:'Detailed rankings'}
   openModal('More from Courtside',`<div class="list">${pages.map(page=>`<button class="option" data-action="tools" data-id="${page}">${labels[page]||page} ${ico('next')}</button>`).join('')}</div>`)
 }
 if(k==='tools'){
   const selected=feed.g.find(g=>g.id===b.dataset.game)
   request('tools',{page:id,team:b.dataset.team,game:b.dataset.game,date:selected?.d||dates[state.day]})
 }
 if(k==='stat'){state.stat=Number(id);pageReset()}
 if(k==='date')openModal('Select game date',`<div class="list"><label class="option">Calendar<input id="jumpDate" type="date" min="${feed.start}" max="${feed.end}" value="${dates[state.day]}"></label>
 <button data-action="today" class="option">Today ${ico('cal')}</button>
 ${dates.map((d,i)=>`<button data-action="day" data-id="${i}" class="option ${state.day===i?'chosen':''}"><span>${labelDay(d)}<small>${feed.failed.includes(d)?'Unavailable':feed.g.filter(g=>g.d===d).length+' games'}</small></span>${state.day===i?ico('check'):''}</button>`).join('')}</div>`)
 if(k==='today'){state.date=feed.today;state.day=0;request('date',{date:feed.today,today:true})}
 if(k==='day'){
   $('modal').close()
   const next=Number(id)
   if(dates[next]){
     state.day=next
     pageReset(state.filter==='My teams'?'My teams':'All games')
   }else{
     const d=new Date(dates[0]+'T12:00:00Z')
     d.setUTCDate(d.getUTCDate()+next)
     request('date',{date:d.toISOString().slice(0,10)})
   }
 }
 if(k==='filter'){state.filter=id;state.limit=state.page==='Home'?6:24;schedule()}
 if(k==='togglefind'){state.find=!state.find;state.search='';update();if(state.find)$('find').focus()}
 if(k==='star'){
  const g=game(),on=isStar(g)
  if(on)state.favs=state.favs.filter(x=>x!==key(g));else state.favs.push(key(g))
  save();if($('bar'))schedule()
  if($('modal').open){details(g);$('modal').querySelector('.star').focus({preventScroll:true})}
  else root.querySelector('article .star[data-id="'+id+'"]')?.focus({preventScroll:true})
 }
 if(k==='more'){state.limit+=($('bar')?12:25);$('bar')?schedule():table()}
 if(k==='game')details(game())
 if(k==='team')profile(id)
 if(k==='settings')openModal('Display settings',`<div class="list"><label class="option">Team logos<input type="checkbox" id="logos" ${state.logos?'checked':''}></label><label class="option">Compact game cards<input type="checkbox" id="compact" ${state.compact?'checked':''}></label><label class="option">Game times<select id="zonePicker">${Object.keys(zones).map(z=>`<option ${state.zone===z?'selected':''}>${z}</option>`).join('')}</select></label><button class="option" data-action="about">About the data ${ico('info')}</button></div>`)
 if(k==='close')$('modal').close()
 if(k==='about')openModal('About the data',`<div class="list"><p>Scores, game times, AP Top 25 and Coaches Poll come from ESPN. Courtside checks for score updates every two minutes. Published polls update independently of the model.</p><p>Power snapshot · ${esc(feed.snapshot||'Unavailable')}. Season records combine saved finals and completed games in the loaded week. Model lines are experimental pregame estimates. No new estimates are shown after tipoff.</p><p>Player statistics · ${esc(feed.playersAsOf?.slice(0,10)||'Waiting for recent box scores')}. Favorites follow both programs at each school. Game stars are division-specific. Both stay in this browser.</p></div>`)
})
$('modal').addEventListener('click',e=>{if(e.target===$('modal')){let b=$('modal').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('modal').close()}})
root.addEventListener('input',e=>{if(e.target.id==='find'){state.search=e.target.value;state.limit=state.page==='Home'?6:25;$('bar')?schedule():table()}})
root.addEventListener('change',e=>{
 if(e.target.id==='jumpDate'){
   if(e.target.value&&e.target.validity.valid){state.date=e.target.value;state.day=0;request('date',{date:e.target.value})}
   return
 }
 if(e.target.id==='zonePicker'){
   state.zone=e.target.value;save();request('zone');return
 }
 else if(['logos','compact'].includes(e.target.id))state[e.target.id]=e.target.checked
 else return
 save();update()
})
$('modal').addEventListener('close',()=>{if(!root.isConnected)return;state.modal=null})
function sync(event){
 if(event.key!==prefKey)return
 readPrefs();update()
 if($('modal').open)restoreModal()
}
function restoreModal(){
 if(state.modal?.team)profile(state.modal.team)
 else if(state.modal?.game)details(feed.g.find(g=>g.id===state.modal.game))
 else if(state.modal?.title==='My teams')clubsPanel()
}
window.addEventListener('storage',sync)
update()
restoreModal()
if(!prev&&state.zone!==feed.zone)request('zone')
return ()=>window.removeEventListener('storage',sync)
}
