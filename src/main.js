import * as E from './engine.js';
import * as St from './story.js';
import { CITIES, STAGES, STAGE_RANK, RANKS } from './empire.js';
import { COMPANIES, RUN } from './deals.js';
import { icon, face, map, cityArt } from './art.js';
import * as store from './store.js';
import { play, setSound } from './sound.js';
import * as X from './extras.js';
import * as P from './play.js';

const $ = s => document.querySelector(s), app = $('#app'), hud = $('#hud'), panel = $('#panel'), dock = $('#dock'), screen_ = $('#screen'), goal = $('#goal');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let prof = store.profile(), S = null, tab = 'today', shut = false, world = null, sure = null, news = true, toastT = 0, back = null, free = { level: 'fair', cash: 10e6, founder: 'hustler', year: null, years: [] }, using = null, going = null, firm = null, selling = null, buyer = '', skipping = false, allGoals = false;
setSound(prof.sound);

// ---------- words ----------
export const money = n => { const s = n < 0 ? '\u2212' : '', a = Math.abs(n); const f = (x, d) => x.toFixed(d).replace(/\.0+$/, ''); return s + '₦' + (a >= 999.5e6 ? f(a / 1e9, a < 1e10 ? 2 : 1) + 'bn' : a >= 999500 ? f(a / 1e6, a < 1e8 ? 1 : 0) + 'm' : Math.round(a / 1e3) + 'k'); };
const plus = n => (n > 0 ? '+' : '') + money(n), tone = n => n >= 0 ? 'good' : 'bad', nm = v => E.base(v).name;
const months = r => r === Infinity ? 'Growing' : r >= 24 ? '24+ months' : r < 1 ? 'Under 1 month' : `${r.toFixed(1)} months`;
const b = (act, label, o = {}) => `<button class="btn ${o.c || ''}" data-do="${act}" ${o.off ? 'disabled' : ''}>${label}${o.s ? `<small>${o.s}</small>` : ''}</button>`;
const pips = n => `<span class="pips" role="img" aria-label="Skill ${n} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const starRow = n => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => icon('star', i <= n ? 'on' : 'off')).join('')}</span>`;
const COLS = { research: '#38b6a4', build: '#f08a3c', sell: '#e2506c', money: '#4d86d1', law: '#9270b8' };
const bot = r => `<svg class="bot" viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="13" fill="${COLS[r]}"/><rect x="9" y="12" width="26" height="21" rx="9" fill="#f7f3e6"/><rect x="13" y="17" width="18" height="10" rx="5" fill="#12302e"/><circle cx="18" cy="22" r="2" fill="#8ff0dc"/><circle cx="26" cy="22" r="2" fill="#8ff0dc"/><path d="M22 12V6" stroke="#f7f3e6" stroke-width="2.5"/></svg>`;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }

// ---------- saving ----------
const slot = () => S.mode === 'story' ? 'story' : S.daily ? 'daily' : 'free';
const today = () => { const d = new Date(); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
const fetchGame = k => { const s = store.load(k); return s && E.upgrade(s); };
const keep = () => { if (S) store.save(slot(), S); };
const keepProf = () => store.save('profile', prof);

// ---------- top bar and goals ----------
function drawHud() {
  const n = E.net(S), r = E.runway(S), end = S.deadline ? ` of ${S.deadline}` : '';
  hud.innerHTML = `<div class="cash num"><small>Cash</small>${money(S.cash)}</div>
  <div class="st num"><small>Monthly</small><b class="${tone(n)}">${plus(n)}</b></div>
  <div class="st num"><small>${r === Infinity ? 'Runway' : 'Lasts'}</small><b class="${r < 3 ? 'bad' : r === Infinity ? 'good' : ''}">${months(r)}</b></div>
  <div class="st num wide"><small>Public trust</small>${Math.round(S.trust)}</div><div class="st num wide"><small>Dollar rate</small>₦${Math.round(S.fx)}</div>
  <div class="gap"></div><div class="st num"><small>Month</small>${S.month}${end}</div><button data-do="menu" aria-label="Menu">${icon('gear')}</button>`;
}
function hint() {
  if (S.ideas.some(i => i.eyed) && S.mode === 'story' && S.ch < 6) return 'Apex wants an idea on your board. Build it or test it this month, or play a card to protect it.';
  if (S.mode !== 'story' || S.ch > 1) return '';
  const L = E.live(S), bld = S.ventures.some(v => v.stage === 'building'), has = r => S.agents.some(a => a.role === r), tested = S.ideas.filter(i => i.tests.some(t => t !== 'survey'));
  if (E.runway(S) < 2.5 && L.length) return 'Cash is short. Close what loses money, or borrow on the Money page.';
  if (L.length && !has('sell')) return 'You have a product and nobody selling it. Hire a seller on the Team page.';
  if (L.length) return 'Sellers bring customers. A sales campaign speeds things up. Then end the month.';
  if (bld) return 'Your builder is at work. End the month, and save some cash for a seller.';
  if (S.ideas.some(i => i.test)) return 'A test is running. End the month to hear the answer.';
  const g = tested.find(i => i.mu >= 56); if (g) return `The evidence for ${nm(g)} is good. Build it.`;
  if (tested.length) return 'That one looks weak. Pass on it and test another.';
  return 'Pick an idea and run interviews or a paid pilot before you build anything.';
}
function drawGoal() {
  const g = St.goalState(S).map(x => S.mode !== 'story' && x.money ? { ...x, t: `Net worth of ${money(x.want)}` } : x), h = hint(), f = (x, m) => m ? money(x) : x;
  const next = S.mode !== 'story' && RANKS[S.rank + 1]; if (!g.length) { goal.innerHTML = `<div class="goals"><b>${RANKS[S.rank].name}</b>. Nobody is above you.</div>`; return; }
  const left = g.filter(x => !x.done), tight = innerWidth < 900 && !allGoals && g.length > 1, list = tight ? left.slice(0, 1) : g;
  goal.innerHTML = (S.over ? '' : `<button class="goals" data-do="goals" aria-expanded="${!tight}" aria-label="Goals, ${g.length - left.length} of ${g.length} done">${tight ? `<div><b>${g.length - left.length}/${g.length}</b><span>${next ? `<b>${next.name}:</b> ` : ''}${left[0] ? left[0].t : next ? 'ready. End the month' : 'All goals met'}</span><span>${left[0] && left[0].want !== 1 ? f(left[0].have, left[0].money) : ''}</span></div>` : (next ? `<b>Next rank: ${next.name}</b>` : '') + list.map(x => `<div class="${x.done ? 'done' : ''}">${icon(x.done ? 'tick' : 'star')}<span>${x.t}</span><span>${x.done ? 'Done' : x.want === 1 ? '' : `${f(x.have, x.money)}`}</span></div>`).join('')}</button>`) + (h ? `<div class="hint">${face('orch')}<span>${h}</span></div>` : '');
}

// ---------- pages ----------
const TABS = { today: ['Today', 'sun'], ideas: ['Ideas', 'idea'], products: ['Products', 'box'], team: ['Team', 'team'], tower: ['Tower', 'tower'], empire: ['Empire', 'map'], money: ['Money', 'money'] };
const newsCard = () => { const r = S.report; if (!r) return ''; return `<div class="news"><h4><span>Month ${r.m} closed</span><span class="num ${tone(r.net)}">${plus(r.net)}</span></h4>${r.news.length ? `<ul>${r.news.map(n => `<li class="${n.tone}">${n.t}${n.id && E.byId(S, n.id) ? ` <button data-do="tab:${S.ideas.some(i => i.id === n.id) ? 'ideas' : 'products'}">Open</button>` : ''}</li>`).join('')}</ul>` : '<span>A quiet month.</span>'}</div>`; };
const meter = i => { const [lo, hi] = E.range(i), pos = E.WORTH; return `<div class="meter ${i.sd < 13 ? 'sure' : ''}" role="img" aria-label="Demand somewhere from ${lo} to ${hi} out of 100. Worth building from about ${pos}."><b style="left:${lo}%;width:${Math.max(3, hi - lo)}%"></b><i style="left:${pos}%" data-l="Worth building from here"></i></div>`; };

const does = c => typeof c.does === 'function' ? c.does(S) : c.does;
const cardHtml = (k, act, note) => { const c = X.CARDS[k]; return `<button class="fav" data-do="${act}" ${note ? 'data-dim="1"' : ''}>${icon(c.icon)}<b>${c.name}</b><small>${does(c)}${note ? ` <em>${note}</em>` : ''}</small></button>`; };
function race() {
  const me = E.monthlyRevenue(S), rx = S.rex.rev, top = Math.max(me, rx, 1); if (S.tier < 3 || E.owns(S, 'apex')) return '';
  return `<div class="card"><b>${me > rx ? 'You are ahead of Apex' : 'Apex is ahead of you'}</b>${[['You', me, 'var(--teal)'], ['Apex', rx, 'var(--red)']].map(([t, v, c]) => `<div class="race"><span>${t}</span><div class="bar"><b style="width:${100 * v / top}%;background:${c}"></b></div><b class="num">${money(v)}</b></div>`).join('')}${S.flags.bet > S.month ? `<p class="small">Your bet with Rex is due in ${S.flags.bet - S.month} month${S.flags.bet - S.month > 1 ? 's' : ''}.</p>` : ''}</div>`;
}
const PAGES = {
  today() {
    const story = S.mode === 'story' && !S.ch, jobs = [];
    for (const i of S.ideas.filter(i => i.eyed)) jobs.push([`Apex wants ${nm(i)}`, 'Build it or test it this month', 'ideas']);
    if (!S.ideas.some(i => i.test) && E.freeResearchers(S) && !S.ventures.some(v => v.stage === 'building')) jobs.push(['Test an idea', 'A researcher is free', 'ideas']);
    const good = S.ideas.find(i => i.mu >= 56 && i.tests.some(t => t !== 'survey')); if (good) jobs.push([`Build ${nm(good)}`, 'The evidence is good', 'ideas']);
    if (E.live(S).some(v => !E.ventureTeam(S, v).some(a => a.role === 'sell'))) jobs.push(['A product has no seller', 'It will barely grow', S.agents.length < E.desks(S) ? 'team' : 'products']);
    for (const v of E.live(S).filter(v => v.bad >= 3)) jobs.push([`${nm(v)} keeps losing money`, 'Fix it or close it', 'products']);
    if (E.live(S).some(v => !v.reg.af && !E.expandBlock(S, v, 'af'))) jobs.push(['A product is ready to travel', 'Look at the map', 'map']);
    if (E.empire(S)) { const k = Object.keys(COMPANIES).find(k => !E.companyLocked(S, k) && !S.cos[k].stake && S.cos[k].seen < 28 && E.companyPrice(S, k) * .55 < S.cash); if (k) jobs.push([`${COMPANIES[k].name} is going cheap`, 'Read the books before you buy', 'deals']); const w = E.controlled(S).find(k => E.companyIncome(S, k) < 0); if (w) jobs.push([`${COMPANIES[w].name} is losing you money`, S.cos[w].run === 'invest' ? 'That is the price of investing in it' : 'Invest in it, or sell it', 'deals']); }
    if (S.mode === 'free') { const best = Math.max(...Object.keys(CITIES).filter(k => !E.cityLocked(S, k)).map(k => CITIES[k].stage)); if (best > CITIES[S.hq].stage && Object.keys(CITIES).some(k => CITIES[k].stage === best && S.cash > E.movePrice(S, k))) jobs.unshift(['You can move your headquarters', 'Bigger cities bring bigger ideas', 'empire']); }
    return `<header><h2>Today</h2><span class="soft small">Trust ${Math.round(S.trust)}, dollar ₦${Math.round(S.fx)}</span></header>${newsCard()}
    ${jobs.length ? `<div class="card">${jobs.slice(0, 4).map(([t, d, k]) => `<button class="job" data-do="tab:${k}"><span><b>${t}</b><small>${d}</small></span><span aria-hidden="true">›</span></button>`).join('')}</div>` : S.month > 1 ? '<div class="card"><p>Nothing is waiting for you. Skip ahead until something happens.</p></div>' : ''}
    ${S.missions.length ? `<h3>Missions</h3><div class="card">${S.missions.map(m => { const M = X.MISSIONS[m.k], at = Math.max(0, Math.min(M.n, M.at(S, m))); return `<div class="mission"><b>${X.missionText(S, m)}</b><span class="soft small">${M.n > 1 ? `${at} of ${M.n}. ` : ''}${m.left} month${m.left === 1 ? '' : 's'} left</span><div class="bar"><b style="width:${100 * at / M.n}%"></b></div></div>`; }).join('')}<p class="small soft">Each one lets you pick a favour card.</p></div>` : ''}
    ${story ? '' : `<h3>Favour cards</h3>${S.hand.length ? `<div class="hand">${S.hand.map(k => cardHtml(k, X.playable(S, k) ? 'use:' + k : 'cannot:' + k, X.playable(S, k) ? '' : k === 'away' ? 'Use it when an event comes up.' : 'No use for it right now.')).join('')}</div>` : '<p class="soft">None in hand. Finish a mission to pick one.</p>'}`}
    ${race() ? '<h3>The street</h3>' + race() : ''}`;
  },
  ideas() {
    const fr = E.freeResearchers(S);
    return `<header><h2>Ideas</h2><span class="soft small">${fr ? `${fr} researcher${fr > 1 ? 's' : ''} free` : 'No researcher free'}</span></header>` + S.ideas.map(i => {
      const x = E.base(i), [lo, hi] = E.range(i), t = i.tests.length ? 'Tested: ' + i.tests.map(k => (E.TESTS[k]?.name || 'Market gossip').toLowerCase()).join(', ') : 'Not tested. This is only the pitch.';
      const test = k => { const T = E.TESTS[k]; return b(`test:${i.id}:${k}`, T.name, { s: money(T.cost), off: S.cash < T.cost || (T.needs && !fr) }); };
      return `<article class="card"><div class="top"><span class="badge">${icon(x.icon)}</span><div><h4>${x.name}</h4><span class="soft small">${t}</span></div><span class="r small soft">${i.left <= 1 ? '<span class="bad">Last month</span>' : i.left + ' months left'}</span></div>
      ${i.eyed ? '<p class="bad"><b>Apex wants this. Build it or test it this month, or lose it.</b></p>' : ''}<p>${x.pitch}</p>${meter(i)}<div class="small"><b>Demand ${lo} to ${hi}.</b> <span class="soft">Could earn ${money(E.earn(i, lo))} to ${money(E.earn(i, hi))} a month in Nigeria.</span></div>
      <div class="tags"><span>${i.work} units of building</span>${x.power ? '<span>Needs steady power</span>' : ''}${x.rule ? '<span>Watched by regulators</span>' : ''}${x.dollar ? '<span>Dollar costs</span>' : ''}</div>
      ${i.test ? `<div class="row"><b>${E.TESTS[i.test.kind].name} running. Answer at month end.</b></div>` : `<div class="row">${test('survey')}${test('talk')}${test('pilot')}</div>
      <div class="row">${b(`build:${i.id}:1`, 'Build it fully', { c: 'main', s: `${money(E.buildPrice(S, i, 1))}, better quality`, off: S.cash < E.buildPrice(S, i, 1) })}${b(`build:${i.id}:0`, 'Build it lean', { c: 'main', s: `${money(E.buildPrice(S, i, 0))}, 40% faster`, off: S.cash < E.buildPrice(S, i, 0) })}${b('pass:' + i.id, 'Pass', { c: 'thin' })}</div>`}</article>`;
    }).join('') + '<p class="soft small">Surveys run high because people are polite. Interviews and pilots need a researcher.</p>';
  },
  products() {
    const V = S.ventures.filter(v => v.stage !== 'dropped');
    if (!V.length) return `<header><h2>Products</h2></header><div class="card"><p>Nothing here yet. Build an idea and it moves to this page.</p><div class="row">${b('tab:ideas', 'See ideas', { c: 'main' })}</div></div>`;
    return `<header><h2>Products</h2><span class="soft small num">${money(E.monthlyRevenue(S))} a month</span></header>` + V.map(v => {
      const x = E.base(v), team = E.ventureTeam(S, v), who = team.length ? team.map(a => `${esc(a.name)}, ${E.ROLES[a.role].name.toLowerCase()}`).join('; ') : 'Nobody is assigned';
      const close = sure === 'drop' + v.id ? b('drop:' + v.id, 'Yes, close it', { c: 'warn' }) + b('unsure', 'Keep it') : b('sure:drop' + v.id, v.stage === 'live' ? 'Close product' : 'Stop building', { c: 'thin' });
      if (v.stage === 'building') { const p = Math.min(100, 100 * v.done / v.need); return `<article class="card"><div class="top"><span class="badge b">${icon(x.icon)}</span><div><h4>${x.name}</h4><span class="soft small">Being built${v.full ? '' : ', lean version'}</span></div><span class="r num">${Math.round(p)}%</span></div><div class="bar"><b style="width:${p}%"></b></div><p class="small soft">${who}</p><div class="row">${close}</div></article>`; }
      const n = E.ventureNet(S, v), rev = E.ventureRevenue(S, v), potential = Object.keys(v.reg).filter(k => !v.reg[k].setup).reduce((s, k) => s + E.cap(S, v, k), 0), c = E.pushCost(S, v), fr = E.freshness(v);
      return `<article class="card"><div class="top"><span class="badge ${n < 0 ? 'r' : ''}">${icon(x.icon)}</span><div><h4>${x.name}</h4><span class="soft small">Live for ${v.age} month${v.age === 1 ? '' : 's'}</span></div><span class="r num ${tone(n)}">${plus(n)}<br><small class="soft">after costs</small></span></div>
      <div class="facts"><div><b class="num">${money(rev)}</b>sales a month</div><div><b class="${v.q < 45 ? 'bad' : ''}">${Math.round(v.q)}</b>quality</div><div><b>${Math.round(100 * Math.min(1, rev / Math.max(1, potential)))}%</b>of its market won</div></div>
      <p class="small soft">${who}</p>${v.pressure > .05 ? `<p class="small bad">Rivals are holding back ${Math.round(v.pressure * 100)}% of its market.</p>` : ''}${fr < 1 ? '<p class="small bad">Tastes are moving on. Its market is shrinking.</p>' : ''}
      <div class="row"><div class="seg" style="flex:1" role="group" aria-label="Price">${Object.entries(E.PRICES).map(([k, p]) => `<button data-do="price:${v.id}:${k}" aria-pressed="${v.price === k}">${p.name}</button>`).join('')}</div></div><p class="small soft">${E.PRICES[v.price].name} price. ${E.PRICES[v.price].note}.</p>
      <div class="row">${b('push:' + v.id, v.pushed ? 'Campaign running' : 'Sales campaign', { s: money(c), off: v.pushed || S.cash < c })}${S.tier > 3 || E.has(S, 'africa') ? b('tab:map', 'New markets') : ''}${E.empire(S) ? b('sell:' + v.id, 'Sell it', { off: S.flags.sold === S.month }) : ''}${close}</div></article>`;
    }).join('') + (E.spread(S) > 1 ? `<p class="small bad">Looking after more than three products makes each one ${Math.round((E.spread(S) - 1) * 100)}% dearer to run.</p>` : '');
  },
  team() {
    const V = S.ventures.filter(v => v.stage !== 'dropped'), d = E.desks(S);
    const row = (a, mine) => { const c = E.agentCost(S, a); return `<article class="card"><div class="agent">${bot(a.role)}<div><h4>${esc(a.name)}</h4><span class="soft small">${E.ROLES[a.role].name} ${pips(a.skill)}</span></div><div class="r num" style="text-align:right"><b>${money(c)}</b><br><small class="soft">a month</small></div></div>
      <p class="small soft">${E.ROLES[a.role].does} ${a.trait === 'steady' ? '' : `<b>${E.TRAITS[a.trait].name}.</b> ${E.TRAITS[a.trait].note}.`}</p>
      ${mine ? `<div class="row">${['build', 'sell'].includes(a.role) ? `<label style="flex:1 1 170px"><span class="small soft">Works on</span><select id="as${a.id}" data-assign="${a.id}"><option value="">Nothing yet</option>${V.map(v => `<option value="${v.id}" ${a.on === v.id ? 'selected' : ''}>${nm(v)}</option>`).join('')}</select></label>` : ''}${a.skill < 5 ? b('train:' + a.id, 'Upgrade', { s: money(E.trainCost(S, a)), off: S.cash < E.trainCost(S, a) || a.trained === S.month }) : ''}${sure === 'fire' + a.id ? b('fire:' + a.id, 'Yes, release', { c: 'warn' }) + b('unsure', 'Keep') : b('sure:fire' + a.id, 'Release', { c: 'thin' })}</div>`
        : `<div class="row">${b('hire:' + a.id, 'Hire', { c: 'main', s: 'First month up front', off: S.cash < c || S.agents.length >= d })}</div>`}</article>`; };
    return `<header><h2>Team</h2><span class="soft small">${S.agents.length} of ${d} desks used</span></header>${S.agents.map(a => row(a, 1)).join('')}<h3>For hire this month</h3>${S.agents.length >= d ? '<p class="small bad" style="margin-bottom:8px">Every desk is taken. Add a floor to hire more.</p>' : ''}${S.pool.map(a => row(a)).join('')}`;
  },
  deals() {
    const all = Object.keys(COMPANIES), own = all.filter(k => S.cos[k].stake), inc = E.income(S);
    const card = k => { const C = COMPANIES[k], c = S.cos[k], no = E.companyLocked(S, k), tags = [c.stake ? `<span class="on">You own ${Math.round(c.stake * 100)}%</span>` : '', c.team > S.month ? '<span class="on">Working together</span>' : '', c.lic > S.month ? '<span class="on">Pays you</span>' : '', !no && c.seen < 30 ? '<span>Cheap</span>' : '', !no && c.seen > 75 ? '<span>Expensive</span>' : ''].join('');
      return `<button class="firm" data-do="firm:${k}" ${no ? 'data-dim="1"' : ''}><span class="badge ${C.rival ? 'r' : ''}" ${C.colour && !C.rival ? `style="background:${C.colour};color:#12302e"` : ''}>${icon(no ? 'lock' : C.icon)}</span><span><b>${C.name}</b><small>${no ? no : C.sector}</small>${tags ? `<span class="tags">${tags}</span>` : ''}</span><b class="num">${money(E.companyPrice(S, k))}</b></button>`; };
    const list = f => all.filter(f).sort((a, b) => COMPANIES[a].rank - COMPANIES[b].rank).map(card).join('');
    return seg('deals') + `<header><h2>Companies</h2></header><div class="card facts" style="margin-top:0"><div><b>${money(E.holdings(S))}</b>your shares are worth</div><div><b class="${tone(inc)}">${plus(inc)}</b>a month from them</div><div><b>${E.controlled(S).length}</b>under your control</div></div>
    ${own.length ? `<h3>Yours, all or in part</h3>${own.map(card).join('')}` : ''}<h3>Competitors</h3><p class="soft small" style="margin-bottom:8px">Work with them, sell to them, or buy them out.</p>${list(k => COMPANIES[k].rival && !S.cos[k].stake)}<h3>Other sectors</h3><p class="soft small" style="margin-bottom:8px">Own more than half to run a company yourself. It then counts as one of your businesses.</p>${list(k => !COMPANIES[k].rival && !S.cos[k].stake)}`;
  },
  empire() {
    const r = S.rank, next = RANKS[r + 1], here = CITIES[S.hq], rich = E.richList(S), at = rich.findIndex(x => x.you), n = 1 + S.offices.length;
    const needs = E.rankNeeds(S).map(x => `<div class="need"><span>${icon(x.have >= x.want ? 'tick' : 'star', x.have >= x.want ? 'on' : '')}${x.t}</span><b class="num">${x.money ? `${money(x.have)} of ${money(x.want)}` : `${x.have} of ${x.want}`}</b><div class="bar"><b style="width:${100 * Math.min(1, x.have / x.want)}%"></b></div></div>`).join('');
    const card = k => { const c = CITIES[k], no = E.cityLocked(S, k), hq = S.hq === k, br = S.offices.includes(k); return `<button class="place ${hq ? 'hq' : br ? 'br' : ''}" data-do="city:${k}" ${no ? 'data-dim="1"' : ''}>${cityArt(k)}<span class="flag">${hq ? 'Headquarters' : br ? 'Branch' : no ? icon('lock') : money(c.cost)}</span><b>${c.short}</b><small>${c.does}</small></button>`; };
    return seg('empire') + `<div class="rank"><div class="rk"><span>Rank ${r + 1} of ${RANKS.length}</span><h2>${RANKS[r].name}</h2></div><div class="steps" role="img" aria-label="Rank ${r + 1} of ${RANKS.length}">${RANKS.map((_, i) => `<i class="${i < r ? 'past' : i === r ? 'now' : ''}"></i>`).join('')}</div>${next ? `<p><b>To become ${next.name}</b></p>${needs}<p class="small opens">Opens: ${next.opens.join('. ')}.${newFirms(r + 1) ? ` Buy into ${newFirms(r + 1)}.` : ''}</p>` : '<p>You have reached the top. Everything is open.</p>'}</div>
    <div class="card facts" style="margin-top:0"><div><b>${money(E.value(S))}</b>net worth</div><div><b>${E.paying(S)}</b>businesses in profit</div><div><b>${n}</b>${n > 1 ? 'cities' : 'city'}</div></div>
    <h3>Where you run it from</h3><p class="soft small" style="margin-bottom:8px">Your headquarters is in ${here.name}. Bigger cities bring bigger ideas and higher rents. A branch gives half of a city\u2019s gift and ${E.BRANCH_DESKS} desks.</p>
    ${STAGES.slice(1).map((t, i) => { const s = i + 1, lock = r < STAGE_RANK[s]; return `<h4 class="stage">${t}${lock ? `<span>${icon('lock')}Opens at ${RANKS[STAGE_RANK[s]].name}</span>` : ''}</h4><div class="places">${Object.keys(CITIES).filter(k => CITIES[k].stage === s || (s === 1 && k === 'yaba')).map(card).join('')}</div>`; }).join('')}
    <h3>The rich list</h3><div class="card rich">${rich.map((x, i) => i < at - 3 || i > at + 2 ? '' : `<div class="${x.you ? 'me' : ''}"><b>${i + 1}</b><span>${x.name}<small>${x.trade}</small></span><b class="num">${money(x.worth)}</b></div>`).join('')}</div>
    <div class="row">${b('tab:map', 'Where your products sell')}</div>`;
  },
  tower() {
    const mine = S.floors.map(f => `<div class="line"><b>${E.FLOORS[f].name}</b><span class="num soft small">${money(rentOf(f))} a month</span><span class="soft small">${E.FLOORS[f].does}</span></div>`).join('');
    const buy = Object.entries(E.FLOORS).filter(([k]) => !E.has(S, k) && !((k === 'africa' || k === 'global') && S.tier < 4)).map(([k, f]) => `<article class="card"><h4>${f.name}</h4><p class="soft">${f.does}</p><div class="tags"><span>${f.desks} desk${f.desks === 1 ? '' : 's'}</span><span>${money(rentOf(k))} a month</span></div><div class="row">${b('floor:' + k, 'Add this floor', { c: 'main', s: E.rankFor(S, k) || money(f.cost), off: S.cash < f.cost || !!E.rankFor(S, k) || (k === 'global' && !E.has(S, 'africa')) })}</div></article>`).join('');
    const lm = S.mode === 'free' ? `<h3>Landmarks</h3>${E.rankFor(S, 'mark') ? `<p class="small bad" style="margin-bottom:4px">${E.rankFor(S, 'mark')}.</p>` : ''}<p class="soft small" style="margin-bottom:8px">What the city will remember you for. One at a time.</p>` + Object.entries(E.LANDMARKS).map(([k, l]) => { const done = S.built.includes(k), on = S.project?.k === k; return `<article class="card"><h4>${l.name}</h4><p class="soft">${l.does}</p><div class="row">${done ? `<b class="good">Built</b>` : on ? `<b>${S.project.left} months to go</b>` : b('mark:' + k, 'Begin', { c: 'main', s: `${money(l.cost)}, ${l.months} months`, off: S.cash < l.cost || !!S.project || !!E.rankFor(S, 'mark') })}</div></article>`; }).join('') : '';
    return seg('tower') + `<header><h2>Your tower</h2><span class="soft small">${S.floors.length} floor${S.floors.length > 1 ? 's' : ''}</span></header><div class="card">${mine}</div><h3>Add a floor</h3>${buy || '<p class="soft">Every floor is built.</p>'}${lm}`;
  },
  map() {
    const L = E.live(S), af = L.filter(v => v.reg.af && !v.reg.af.setup), reach = af.length ? Math.min(1, .12 + af.reduce((n, v) => n + E.regionRevenue(S, v, 'af'), 0) / 4e7) : 0, gl = L.some(v => v.reg.gl && !v.reg.gl.setup), fr = E.freeResearchers(S);
    const cards = L.map(v => `<article class="card"><div class="top"><span class="badge">${icon(E.base(v).icon)}</span><div><h4>${nm(v)}</h4><span class="soft small num">Nigeria ${money(E.regionRevenue(S, v, 'ng'))} a month</span></div><span></span></div>${['af', 'gl'].map(k => {
      const R = E.REGIONS[k], r = v.reg[k], kn = v.know[k], no = E.expandBlock(S, v, k);
      if (r) return `<div class="line"><b>${R.name}</b><span class="num">${r.setup ? `Opens in ${r.setup} month${r.setup > 1 ? 's' : ''}` : money(E.regionRevenue(S, v, k)) + ' a month'}</span></div>`;
      if (k === 'gl' && !v.reg.af) return '';
      return `<div class="line"><b>${R.name}</b><span class="small ${kn === undefined ? 'soft' : kn >= 55 ? 'good' : 'bad'}">${kn === undefined ? 'Demand unknown' : `Demand near ${kn}. Could earn ${money(E.earn(v, kn, R.mult))}`}</span></div><div class="row" style="margin-top:0">${v.study === k ? '<b class="small">Study running. Answer at month end.</b>' : kn === undefined ? b(`study:${v.id}:${k}`, 'Study it', { s: money(E.STUDY_COST), off: S.cash < E.STUDY_COST || !fr }) : ''}${b(`expand:${v.id}:${k}`, 'Open there', { c: 'main', s: no && no !== 'Not enough cash' ? no : `${money(E.borderCost(S, k))}, ${R.months} months`, off: !!no })}</div>`;
    }).join('')}</article>`).join('');
    return `<header><h2>Where you sell</h2></header>${map(reach, gl)}<p class="small soft" style="margin:8px 0 12px">What works in Lagos may not travel. Sales abroad also protect you when the naira falls.</p>${cards || '<div class="card">Launch a product in Nigeria first.</div>'}`;
  },
  money() {
    const c = E.costs(S), n = E.net(S), parts = [['Agents', c.agents], ['Products', c.products], ['Rent', c.rent], ['Fuel and power', c.fuel], ['Branch offices', c.offices], ['Loan interest', c.interest], ['Your pay', c.pay]].filter(p => p[1] > 0), lim = E.creditLimit(S), usd = S.usd * S.fx;
    const step = Math.max(5e5, Math.round(Math.max(S.cash, 0) * .25 / 5e5) * 5e5), h = S.hist.slice(-24);
    const mx = Math.max(...h.map(x => x.cash), 1), mn = Math.min(0, ...h.map(x => x.cash)), X = i => h.length < 2 ? 0 : i * 400 / (h.length - 1), Y = v => 112 - 104 * (v - mn) / (mx - mn);
    const inv = (t, note, val, act) => `<div class="line"><b>${t}</b><b class="num">${money(val)}</b><span class="soft small">${note}</span><span></span></div><div class="row" style="margin:0 0 10px">${b(act + ':in:' + step, 'Put in ' + money(step), { off: S.cash < step })}${b(act + ':out:1e15', 'Take it all out', { off: val < 1 })}</div>`;
    return `<header><h2>Money</h2><span class="num ${tone(n)}"><b>${plus(n)}</b> a month</span></header>
    <div class="card"><b>Cash, month by month</b><svg class="chart" viewBox="0 0 400 120" preserveAspectRatio="none" role="img" aria-label="Cash over the last ${h.length} months, now ${money(S.cash)}"><path d="M0 ${Y(0)}H400" stroke="#8a9c98" vector-effect="non-scaling-stroke"/><path d="M${h.map((x, i) => `${X(i).toFixed(1)} ${Y(x.cash).toFixed(1)}`).join('L')}" fill="none" stroke="#1b6f68" stroke-width="4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
    <div class="facts"><div><b>${money(E.monthlyRevenue(S) + E.income(S))}</b>${E.empire(S) ? 'sales and shares' : 'sales'}</div><div><b>${money(c.total)}</b>costs</div><div><b>${money(E.value(S))}</b>your share is worth</div></div></div>
    <div class="card"><b>Where it goes each month</b>${parts.sort((x, y) => y[1] - x[1]).map(([t, v]) => `<div style="margin-top:10px;display:flex;justify-content:space-between"><span>${t}</span><b class="num">${money(v)}</b></div><div class="bar" style="margin-top:3px"><b style="width:${100 * v / c.total}%"></b></div>`).join('')}<p class="soft small">Agents are billed in dollars, at ₦${Math.round(S.fx)} today. Public trust is ${Math.round(S.trust)} of 100.</p></div>
    <div class="card"><b>Bank loan</b><p class="soft small">${S.debt ? `You owe ${money(S.debt)}, costing ${money(c.interest)} a month.` : `Costs ${(E.rateOf(S) * 100).toFixed(1)}% a month until you repay it.`} The bank will lend ${money(lim)} more.</p><div class="row">${b('borrow:1e6', 'Borrow ₦1m', { off: lim < 1e6 })}${lim >= 4e6 ? b('borrow:' + lim / 2, 'Borrow ' + money(lim / 2)) : ''}${b('repay:' + Math.min(S.debt, 1e6), 'Repay ' + money(Math.min(S.debt || 1e6, 1e6)), { off: !S.debt || S.cash < Math.min(S.debt, 1e6) })}${S.debt > 1e6 ? b('repay:1e15', 'Repay all you can', { off: S.cash <= 0 }) : ''}</div></div>
    ${S.mode === 'free' ? `<div class="card"><b>Spare cash</b>${inv('Savings bills', `Safe. Grows ${(E.BILL_RATE * 100).toFixed(1)}% a month.`, S.bills, 'bills')}${inv('Dollars', 'Rises when the naira falls. 3% to buy.', usd, 'usd')}${inv('Startup fund', `Rises more, falls more. ${S.fund ? `Last month ${S.fundLast >= 0 ? '+' : '\u2212'}${Math.abs(S.fundLast * 100).toFixed(0)}%.` : 'You can lose a lot of it.'}`, S.fund, 'fund')}</div>
    <div class="card"><b>Your own pay</b><p class="soft small">Money you pay yourself is yours even if the company fails, but it shortens the runway. You have taken home ${money(S.purse)}.</p><div class="row"><div class="seg" style="flex:1" role="group" aria-label="Your pay each month">${E.PAY.map((p, i) => `<button data-do="pay:${i}" aria-pressed="${S.pay === i}">${p ? money(p) : 'None'}</button>`).join('')}</div></div></div>` : ''}`;
  },
};
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

const rentOf = f => E.FLOORS[f].rent * (E.empire(S) ? CITIES[S.hq].rent : 1);
const seg = on => E.empire(S) ? `<div class="seg two" role="group" aria-label="Parts of your empire"><button data-do="tab:empire" aria-pressed="${on === 'empire'}">Cities</button><button data-do="tab:deals" aria-pressed="${on === 'deals'}">Companies</button><button data-do="tab:tower" aria-pressed="${on === 'tower'}">Floors</button></div>` : '';
function draw(top) {
  if (!S) return; const y = panel.scrollTop, f = document.activeElement?.dataset?.do;
  drawHud(); drawGoal();
  panel.innerHTML = PAGES[tab](); panel.classList.toggle('shut', shut); panel.scrollTop = top ? 0 : y;
  const dot = { ideas: S.ideas.some(i => i.left <= 1 && i.mu > 50), team: E.live(S).length && !S.agents.some(a => a.role === 'sell') && S.agents.length < E.desks(S), products: E.live(S).some(v => v.bad >= 3), today: S.ideas.some(i => i.eyed) };
  if (S.ideas.some(i => i.eyed)) dot.ideas = true;
  dock.innerHTML = `<div class="end"><button class="go" data-do="end">End month ${S.month}</button><button class="ff" data-do="ahead" aria-label="Skip ahead until something happens">Skip ahead</button></div>` + Object.entries(TABS).filter(([k]) => k !== (E.empire(S) ? 'tower' : 'empire')).map(([k, [t, i]]) => `<button data-do="tab:${k}" aria-current="${(tab === k || (tab === 'map' && k === 'products') || (['tower', 'deals'].includes(tab) && k === 'empire')) && !shut}">${icon(i)}${t}${dot[k] ? '<i aria-label="needs attention"></i>' : ''}</button>`).join('');
  if (f) document.querySelector(`[data-do="${CSS.escape(f)}"]`)?.focus({ preventScroll: true });
  showWorld();
}
function showWorld() {
  const s = S || demo; const [a, c] = SKY[(s.month - 1) % 4]; $('#stage').style.setProperty('--sky1', a); $('#stage').style.setProperty('--sky2', c);
  if (world) world.update(s, f => E.FLOORS[f].desks, S && E.empire(s) ? CITIES[s.hq].short.toUpperCase() : '', S ? E.controlled(s).filter(k => COMPANIES[k].colour).slice(0, 7).map(k => COMPANIES[k].colour) : []);
  else $('#plain').innerHTML = [...s.floors].reverse().map(f => `<i>${E.FLOORS[f].name}</i>`).join('');
}
const SKY = [['#5cc3c9', '#d8f1e4'], ['#2f93b5', '#bfe8ee'], ['#e8664f', '#ffd9a0'], ['#10363f', '#3b7b7d']];
// The tower on the title screen, just for show.
const demo = E.newGame({ seed: 4, floors: ['lab', 'power', 'sales', 'africa'], rival: 60, agents: [['build', 3], ['research', 3], ['sell', 3], ['build', 2], ['research', 2], ['research', 4], ['law', 3], ['money', 3], ['sell', 2], ['sell', 4], ['sell', 3], ['build', 4], ['research', 3], ['sell', 2]] }); demo.month = 3;

// ---------- screens ----------
function view(v) { app.dataset.view = v; for (const e of [hud, panel, dock]) e.hidden = v !== 'game'; goal.innerHTML = ''; cams(); requestAnimationFrame(() => world?.size()); }
function cams() { let c = $('.cams'); if (!c) { c = document.createElement('div'); c.className = 'cams'; c.innerHTML = '<button data-do="turn:-.3" aria-label="Turn left">‹</button><button data-do="turn:.3" aria-label="Turn right">›</button><button data-do="zoom:1.2" aria-label="Zoom out">−</button><button data-do="zoom:.83" aria-label="Zoom in">+</button><button class="big" data-do="big" aria-label="Bigger or smaller view of the tower">⤢</button>'; $('#stage').append(c); } c.hidden = app.dataset.view !== 'game' || !world; }
function show(html, shade) { screen_.className = shade ? 'shade' : ''; screen_.innerHTML = html; screen_.scrollTop = 0; app.inert = !!html; if (html && !html.startsWith('<div class="title')) screen_.querySelector('[autofocus],button')?.focus({ preventScroll: true }); }
function titleScreen() {
  S = null; view('title'); showWorld(); const s = fetchGame('story'), f = fetchGame('free'), dd = prof.daily[today()], d0 = fetchGame('daily'), dg = d0 && !d0.over && d0.daily === today(), n = Math.min(7, Object.keys(prof.done).length);
  const live = s && !s.over;
  show(`<div class="title"><div><h1>Venture<br>Tower</h1><p class="say">One floor in Lagos. The whole world to win.</p></div><div class="menu">
  ${f && !f.over ? `<button class="go" data-do="resume:free">Continue your empire<small>${RANKS[f.rank].name}, ${CITIES[f.hq].short}. Net worth ${money(E.value(f))}</small></button>` : '<button class="go" data-do="freeset">Build an empire<small>Rise from Hustler to Legend, city by city</small></button>'}
  <button class="btn" data-do="${live ? 'resume:story' : 'chapters'}">${live ? 'Continue the story' : n ? 'Story' : 'Start the story'}<small>${live ? `${St.CHAPTERS[s.ch].name}, month ${s.month}` : `Eight chapters, each harder than the last`}</small></button>
  <div class="two">${b(dg ? 'resume:daily' : 'daily', dg ? 'Continue today\u2019s challenge' : 'Today\u2019s challenge', { s: dd ? `Best ${money(dd)}` : '18 months, one score' })}${b('trophies', 'Trophies', { s: `${Object.keys(prof.trophies).length} of ${Object.keys(X.TROPHIES).length}` })}</div>
  <div class="two">${live ? b('chapters', 'Chapters') : b('how', 'How to play')}${f && !f.over ? b('freeset', 'New empire') : b('menu', 'Settings')}</div>${live || (f && !f.over) ? `<div class="links">${live ? '<button data-do="how">How to play</button>' : ''}${f && !f.over ? '<button data-do="menu">Settings</button>' : ''}</div>` : ''}</div></div>`);
}
function chapters() {
  view('title'); const open = Object.keys(prof.done).length;
  show(`<div class="full"><div class="sheet-in"><div class="head" style="display:flex;justify-content:space-between;gap:12px"><h2>The story</h2><button class="x" data-do="title" aria-label="Back">✕</button></div><p class="soft" style="margin:6px 0 8px">Finish a chapter to open the next. Come back any time for more stars.</p>${St.CHAPTERS.map((c, i) => { const d = prof.done[i], lock = i > open; return `<button class="chap ${d ? 'done' : ''}" data-do="chapter:${i}" ${lock ? 'disabled' : ''}><b>${i + 1}</b><span><strong>${c.name}</strong><span class="soft small">${lock ? 'Finish the chapter before' : c.goals.map(g => g.t).join('. ')}</span></span>${d ? starRow(d.stars) : lock ? icon('lock') : '<span></span>'}</button>`; }).join('')}</div></div>`);
}
let scene = null;
function talk(lines, then, skip = 'Skip') { scene = { lines, i: 0, then, skip }; line(); }
function line() {
  const [w, t] = scene.lines[scene.i], c = St.CAST[w], last = scene.i === scene.lines.length - 1;
  show(`<div class="talk"><div class="who">${face(w)}<div class="tag">${c.name}<small>${c.role}</small></div></div><p class="say">${t}</p><div class="row">${last ? '' : b('skip', scene.skip, { c: 'thin' })}<button class="btn go" data-do="next" autofocus>${last ? 'Begin' : 'Next'}</button></div></div>`, 1);
}
function startChapter(n) {
  const perks = St.CHAPTERS.slice(0, n).map((c, i) => c.perks[prof.perks[i]]).filter(Boolean);
  S = E.newGame({ ...St.chapterOptions(n, perks), seed: (Date.now() ^ (n * 7919)) | 0 }); tab = 'today'; shut = false; news = true; view('game'); draw(1);
  talk(St.CHAPTERS[n].intro, () => brief(n));
}
function brief(n) {
  const c = St.CHAPTERS[n];
  show(`<div class="sheet"><p class="soft">Chapter ${n + 1}</p><h2>${c.name}</h2><p style="margin:12px 0;font-size:18px">${c.lesson}</p><div class="card">${c.goals.map(g => `<div class="line"><b>${g.t}</b><span></span></div>`).join('')}<div class="line"><span class="soft">All of these within ${c.months} months, without running out of cash</span><span></span></div></div><div class="row"><button class="btn go" data-do="close" autofocus>Start month 1</button></div></div>`, 1);
}
function trophyPage() {
  view('title'); const n = Object.keys(prof.trophies).length;
  show(`<div class="full"><div class="head" style="display:flex;justify-content:space-between;gap:12px"><h2>Trophies</h2><button class="x" data-do="title" aria-label="Back">✕</button></div><p class="soft" style="margin:6px 0 12px">${n} of ${Object.keys(X.TROPHIES).length}. Trophies open new founders for your empire.</p><div class="pick">${Object.entries(X.TROPHIES).map(([k, t]) => `<div class="troph ${prof.trophies[k] ? 'got' : ''}">${icon(prof.trophies[k] ? 'star' : 'lock')}<b>${t[0]}</b><small>${t[1]}</small></div>`).join('')}</div></div>`);
}
function daily() {
  const d = today(), r = { r: d }, fk = Object.keys(X.FOUNDERS), yk = Object.keys(X.SEASONS); for (let i = 0; i < 5; i++) E.rnd(r);
  const f = X.FOUNDERS[fk[Math.floor(E.rnd(r) * fk.length)]], y = yk[Math.floor(E.rnd(r) * yk.length)]; begin2(f, y, 'fair', 10e6, d); S.daily = d; keep();
  show(`<div class="sheet"><p class="soft">Today\u2019s challenge</p><h2>${X.SEASONS[y].name}</h2><p style="margin:10px 0">${X.SEASONS[y].note}.</p><p>You are <b>${f.name}</b>. ${f.note}</p><p style="margin:10px 0">Eighteen months. Your score is what your share is worth, plus anything you paid yourself. Play it as often as you like today.</p><div class="row"><button class="btn go" data-do="close" autofocus>Open the doors</button></div></div>`, 1);
}
function begin2(f, year, level, cash, seed) {
  const y = X.SEASONS[year]; S = E.newGame({ mode: 'free', level, cash: cash + (y.cash || 0), seed, agents: f.agents, trust: f.trust, flags: f.flags, cards: f.cards || 2, mods: [y.mod, f.mod || {}], often: y.often, slide: y.drift, rival: y.rival });
  S.year = year; tab = 'today'; shut = false; view('game'); draw(1); keep();
}
function freeSet() {
  view('title'); if (!free.years.length) { const k = Object.keys(X.SEASONS); while (free.years.length < 3) { const x = k[Math.floor(Math.random() * k.length)]; if (!free.years.includes(x)) free.years.push(x); } free.year = free.years[0]; } const got = Object.keys(prof.trophies).length; const cash = [[5e6, 'Tight', 'Little room for mistakes'], [10e6, 'Standard', 'About a year to find your feet'], [25e6, 'Well backed', 'Try bigger bets early']];
  show(`<div class="full"><div class="head" style="display:flex;justify-content:space-between;gap:12px"><h2>Build an empire</h2><button class="x" data-do="title" aria-label="Back">✕</button></div><p class="soft" style="margin-top:6px">No deadline. Raise your net worth and your number of businesses to climb eight ranks. Each one opens something new: other cities to run the business from, new markets, landmarks.</p>
  <h3 style="margin-top:20px">How hard</h3><div class="pick">${Object.entries(E.LEVELS).map(([k, l]) => `<button data-do="fl:${k}" aria-pressed="${free.level === k}"><b>${l.name}</b><small>${l.note}</small></button>`).join('')}</div>
  <h3 style="margin-top:20px">Who are you?</h3><div class="pick">${Object.entries(X.FOUNDERS).map(([k, f]) => `<button data-do="ff:${k}" aria-pressed="${free.founder === k}" ${f.need > got ? 'disabled' : ''}><b>${f.name}</b><small>${f.need > got ? `Opens at ${f.need} trophies` : f.note}</small></button>`).join('')}</div>
  <h3 style="margin-top:20px">What kind of year?</h3><div class="pick">${free.years.map(k => `<button data-do="fy:${k}" aria-pressed="${free.year === k}"><b>${X.SEASONS[k].name}</b><small>${X.SEASONS[k].note}</small></button>`).join('')}</div>
  <h3 style="margin-top:20px">Starting cash</h3><div class="pick">${cash.map(([n, t, d]) => `<button data-do="fc:${n}" aria-pressed="${free.cash === n}"><b>${money(n)}</b><small>${t}. ${d}.</small></button>`).join('')}</div>
  <div class="row" style="margin-top:22px"><button class="btn go" style="min-height:58px;font-size:19px" data-do="freestart">Open the doors</button></div>${store.load('free') && !store.load('free').over ? '<p class="small bad" style="margin-top:8px">This replaces the empire you have now.</p>' : ''}</div>`);
}
function eventScreen() {
  const e = E.eventOf(S), x = E.eventCtx(S), t = typeof e.title === 'function' ? e.title(S, x) : e.title; play('event');
  show(`<div class="event"><div class="box"><div class="hd">${face(e.who)}<div><small>${St.CAST[e.who].name}</small><h2>${esc(t)}</h2></div></div><div class="bd"><p>${esc(e.text(S, x))}</p>${(S.event.order || e.choices.map((_, i) => i)).map(i => { const c = e.choices[i]; if (c.when && !c.when(S, x)) return ''; const k = E.choiceCost(S, c); return `<button class="opt" data-do="choose:${i}" ${k && k > S.cash ? 'disabled' : ''}><b><span>${esc(c.t)}</span>${k ? `<span class="num">${money(k)}</span>` : ''}</b><small>${k && k > S.cash ? 'You cannot afford this' : c.h || ''}</small></button>`; }).join('')}${S.hand.includes('away') && X.playable(S, 'away') ? `<button class="opt cardopt" data-do="useaway"><b><span>Play “Make it go away”</span></b><small>Uses up the card</small></button>` : ''}<p class="small soft" style="margin-top:10px">You have ${money(S.cash)}. ${E.runway(S) === Infinity ? 'You are making money each month.' : `At this rate it lasts ${months(E.runway(S)).toLowerCase()}.`}</p></div></div></div>`, 1);
}
function outcome(who, t) { show(`<div class="event"><div class="box"><div class="hd">${face(who)}<div><small>What happened</small><h2>${esc(t)}</h2></div></div><div class="bd"><div class="row" style="margin:0"><button class="btn go" data-do="after" autofocus>Carry on</button></div></div></div></div>`, 1); }

// ---------- the end of a run ----------
function report() {
  const d = E.decisionScore(S), won = S.over?.won, story = S.mode === 'story', c = story ? St.CHAPTERS[S.ch] : null, stars = won ? St.stars(S, d.total) : 0;
  const uniq = a => [...new Map(a.map(x => [x.text, x])).values()], bad = uniq(S.dec.filter(x => x.text && x.good <= .35 && x.kind !== 'cash').sort((a, b) => a.good - b.good || b.m - a.m)).slice(0, 4), low = S.dec.filter(x => x.kind === 'cash' && x.good < .3).length, good = uniq(S.dec.filter(x => x.text && x.good >= .9)).slice(-3);
  const why = { cash: 'The cash ran out', closed: 'You closed the doors', time: 'The time ran out', daily: 'Eighteen months are up' }[S.over?.why];
  if (story && won) { const p = prof.done[S.ch]; prof.done[S.ch] = { stars: Math.max(stars, p?.stars || 0), score: Math.max(d.total, p?.score || 0) }; keepProf(); }
  if (!story) { prof.best = Math.max(prof.best, E.value(S)); keepProf(); }
  const perks = story && won && c.perks.length ? `<h3 style="margin-top:20px">What do you take with you?</h3><div class="pick">${c.perks.map((p, i) => `<button data-do="perk:${i}" aria-pressed="${prof.perks[S.ch] === i}"><b>${p.t}</b><small>${p.d}</small></button>`).join('')}</div>` : '';
  if (d.total >= 90 && S.month > 6) give('tidy'); if (won && S.ch === 7) give('story');
  const score = Math.max(0, E.value(S)) + S.purse;
  if (S.daily) { give('daily'); if (!prof.daily[S.daily] || prof.daily[S.daily] < score) prof.daily[S.daily] = score; prof.daily = Object.fromEntries(Object.entries(prof.daily).slice(-30)); keepProf(); }
  play(won || S.daily ? 'win' : 'bad'); if (won) world?.party();
  show(`<div class="full"><p class="soft">${story ? `Chapter ${S.ch + 1}: ${c.name}` : S.daily ? 'Today\u2019s challenge' : `${RANKS[S.rank].name}, ${CITIES[S.hq].short}. ${E.LEVELS[S.level].name.toLowerCase()}. ${X.SEASONS[S.year]?.name || ''}`}</p><h2>${won ? (S.ch === 7 ? 'The whole world, from Yaba' : 'Chapter complete') : why}</h2>${won ? `<div style="margin-top:8px">${starRow(stars)}</div><p class="small soft">One star for finishing, one for sound decisions (75 or more), one for finishing two months early.</p>` : `<p style="margin-top:8px">${S.over.why === 'time' ? 'You were still standing, just not there yet. ' : ''}You lasted ${S.month - 1} months. Here is what your decisions looked like, whatever luck did with them.</p>`}
  ${S.daily ? `<div class="card"><b style="font-size:22px">Your score is ${money(score)}</b><p>Your best today is ${money(prof.daily[S.daily])}. Everyone who plays today gets the same ideas and the same founder, so you can compare.</p><div class="row">${b('sharescore', 'Copy my result')}</div></div>` : ''}
  <div class="score"><b>${d.total}</b><span><strong>Decision score</strong><br>Judged on what you knew at the time, not on how it turned out.</span></div>
  <div class="card">${Object.entries(E.TRAITS_JUDGED).map(([k, t]) => `<div class="trait"><b>${t.name}</b><div class="bar"><b style="width:${d.by[k] ?? 0}%"></b></div><b class="num">${d.by[k] ?? '–'}</b><small>${d.by[k] === null ? 'It never came up.' : t.ask}</small></div>`).join('')}</div>
  ${bad.length || low ? `<h3 style="margin-top:20px">Decisions that cost you</h3><div class="card">${low ? `<div class="line"><span>You ended ${low} month${low > 1 ? 's' : ''} with less than three months of cash.</span><span></span></div>` : ''}${bad.map(x => `<div class="line"><span>${esc(x.text)}</span><span class="soft small">Month ${x.m}</span></div>`).join('')}</div>` : ''}
  ${good.length ? `<h3 style="margin-top:20px">Decisions worth repeating</h3><div class="card">${good.map(x => `<div class="line"><span>${esc(x.text)}</span><span class="soft small">Month ${x.m}</span></div>`).join('')}</div>` : ''}
  ${story ? '' : `<div class="card"><div class="facts"><div><b>${money(S.purse)}</b>you paid yourself</div><div><b>${money(Math.max(0, E.value(S)))}</b>your share at the end</div><div><b>${money(prof.best)}</b>your best ever</div></div></div>`}${perks}
  <div class="row" style="margin-top:20px">${story ? (won ? (S.ch < 7 ? `<button class="btn go" data-do="chapter:${S.ch + 1}">Next chapter</button>` : `<button class="btn go" data-do="freeset">Build an empire</button>`) + b('chapter:' + S.ch, 'Play it again') : `<button class="btn go" data-do="chapter:${S.ch}">Try again</button>`) : S.daily ? '<button class="btn go" data-do="daily">Try today again</button>' : '<button class="btn go" data-do="freeset">Start another</button>'}${b('title', 'Main menu')}</div></div>`);
}
const paint = (h, shade) => { show(h, shade); drawHud(); showWorld(); };
// Anything waiting to be played or picked, in order. Returns false when nothing is.
function waiting() {
  if (S.over) return false;
  if (S.pending[0]) { ({ launch: P.launch, match: P.match }[S.pending[0].t] || P.lights)(S, paint, after, money); return true; }
  if (S.deal) { P.deal(S, paint, after, money); return true; }
  if (S.up) { rankScreen(); return true; }
  if (S.draft) { draftScreen(); return true; }
  if (S.event) { eventScreen(); return true; }
  return false;
}
const newFirms = r => { const n = Object.values(COMPANIES).filter(c => c.rank === r).map(c => c.name); return n.length > 1 ? `${n.slice(0, -1).join(', ')} or ${n.at(-1)}` : n[0] || ''; };
const gauge = (t, n, c) => `<div class="gauge"><span>${t}</span><div class="bar"><b style="width:${n}%;${c ? `background:${c}` : ''}"></b></div><b>${n < 20 ? 'Failing' : n < 38 ? 'Weak' : n < 60 ? 'Average' : n < 78 ? 'Strong' : 'Booming'}</b></div>`;
function firmScreen(k) {
  firm = k; const C = COMPANIES[k], c = S.cos[k], no = E.companyLocked(S, k), open = E.booksOpen(S, k), all = E.companyPrice(S, k), run = c.stake > .5, left = E.shareLeft(S, k), full = E.owns(S, k), opt = (act, t, d, price, off) => `<button class="opt" data-do="${act}" ${off ? 'disabled' : ''}><b><span>${t}</span>${price ? `<span class="num">${price}</span>` : ''}</b><small>${d}</small></button>`;
  const buy = [.1, .25, .51].filter(x => x < left - .01 && !(x === .51 && run)).map(x => x === .51 ? Math.max(.01, .51 - c.stake) : x).filter((x, i, a) => a.indexOf(x) === i), shares = [...buy, left].filter(x => x > .004);
  const pct = x => Math.round(x * 100) + '%', gap = c.form - c.seen;
  show(`<div class="sheet"><div class="head"><div class="firmhd"><span class="badge ${C.rival ? 'r' : ''}" ${C.colour && !C.rival ? `style="background:${C.colour};color:#12302e"` : ''}>${icon(C.icon)}</span><div><h2>${C.name}</h2><p class="soft">${C.sector}${C.owner && !full ? `. Run by ${C.owner}` : ''}</p></div></div><button class="x" data-do="closeor" aria-label="Close">✕</button></div><p>${C.say}</p>
  <div class="card">${gauge('What people say', c.seen)}${open ? gauge('What the books say', c.form, 'var(--sun)') + `<p class="small ${gap > 6 ? 'good' : gap < -6 ? 'bad' : 'soft'}">${gap > 6 ? 'Doing better than people think. The price should rise.' : gap < -6 ? 'Doing worse than people think. The price should fall.' : 'About what people think.'} It makes ${plus(E.companyProfit(S, k))} a month.</p>` : `<p class="small soft">The price follows what people say. Only the books show how it is really doing.</p>`}
  <div class="facts"><div><b>${money(all)}</b>price for all of it</div><div><b>${pct(c.stake)}</b>is yours</div><div><b class="${c.stake ? tone(E.companyIncome(S, k)) : ''}">${c.stake || c.lic > S.month ? plus(E.companyIncome(S, k)) : '₦0'}</b>a month to you</div></div></div>
  <p class="small"><b>${C.rival ? 'Own all of it' : 'Own more than half'}:</b> ${C.does}.</p>${no ? `<p style="margin-top:10px"><b>${no}.</b></p>` : `
  ${run ? `<h3 style="margin-top:16px">How you run it</h3><div class="seg" role="group" aria-label="How you run it">${Object.entries(RUN).map(([r, x]) => `<button data-do="run:${r}" aria-pressed="${c.run === r}">${x.name}</button>`).join('')}</div><p class="small soft" style="margin-top:6px">${RUN[c.run].note}</p>` : ''}
  ${open ? '' : opt('books', 'Read the books', 'See how it is really doing, for three months', money(E.booksCost(S, k)), S.cash < E.booksCost(S, k))}
  ${C.rival && !full ? `<h3 style="margin-top:16px">Deals with ${C.owner}</h3><p class="small soft">${c.rel > 15 ? 'They like you.' : c.rel < -15 ? 'They are annoyed with you.' : 'They have no strong feelings about you.'}</p>
  ${opt('team', 'Work together for six months', c.team > S.month ? `${c.team - S.month} months left` : c.rel < -20 ? 'They do not trust you enough' : `Your products grow 10% faster${k === 'apex' ? ', and Rex leaves your ideas alone' : ''}. They get a little stronger too.`, money(E.teamCost(S, k)), c.team > S.month || c.rel < -20 || S.cash < E.teamCost(S, k))}
  ${opt('licence', 'Let them use your product', c.lic > S.month ? `${c.lic - S.month} months left` : c.rel < -20 ? 'They do not trust you enough' : !E.live(S).length ? 'You need a live product' : 'They pay every month for eight months, and learn to compete with your best one', '+' + money(E.licenceFee(S, k)) + ' a month', c.lic > S.month || c.rel < -20 || !E.live(S).length)}
  ${opt('poach', 'Hire away their best agent', S.month - c.poach < 6 ? 'They are watching their people closely' : S.agents.length >= E.desks(S) ? 'You have no free desk' : 'Skill 4 or 5, and they will be furious', money(E.poachCost(S, k)), S.month - c.poach < 6 || S.agents.length >= E.desks(S) || S.cash < E.poachCost(S, k))}
  ${opt('offer', 'Buy them out', E.offerBlock(S, k) || 'They name a price. You haggle.', 'about ' + money(E.askPrice(S, k)), !!E.offerBlock(S, k))}` : ''}
  ${shares.length ? `<h3 style="margin-top:16px">Buy shares</h3>${C.rival ? '<p class="small soft">Up to 49%. After that they only sell the whole company.</p>' : ''}<div class="row">${shares.map(x => b('buyshare:' + x, x === left && !C.rival ? (c.stake ? 'All the rest' : 'All of it') : pct(x), { s: `${money(E.sharePrice(S, k, x))}${!run && c.stake + x > .5 ? ', control' : ''}`, off: S.cash < E.sharePrice(S, k, x) })).join('')}</div>` : ''}
  ${c.stake ? `<h3 style="margin-top:16px">Sell shares</h3><div class="row">${c.stake > .2 ? b('sellshare:' + c.stake / 2, 'Half of yours', { s: money(all * c.stake / 2 * .95) }) : ''}${sure === 'sellall' ? b('sellshare:1', 'Yes, sell everything', { c: 'warn' }) : b('sellsure', 'All of yours', { s: money(all * c.stake * .95) })}</div>` : ''}`}<p class="small soft" style="margin-top:12px">You have ${money(S.cash)}.</p></div>`, 1);
}
function sellScreen(id, k) {
  selling = id; const v = E.byId(S, id), list = E.buyers(S, id), n = E.ventureNet(S, v), x = k === undefined ? null : list.find(b => b.k === k);
  show(`<div class="sheet"><div class="head"><h2>Sell ${nm(v)}</h2><button class="x" data-do="closeor" aria-label="Close">✕</button></div><p>It makes ${plus(n)} a month after costs, with quality ${Math.round(v.q)}. ${n < 0 ? 'It is losing money, so any price beats closing it.' : 'It pays its way. Keeping it is usually worth more, unless you need the cash or see trouble coming.'}</p>
  ${x ? `<p class="big" style="margin-top:12px">${x.name} asks how it is really doing.</p><button class="opt" data-do="sale:0"><b><span>Show them everything</span><span class="num">${money(x.offer)}</span></b><small>An honest price. They will remember it kindly.</small></button><button class="opt" data-do="sale:1"><b><span>Say it has never been better</span><span class="num">${money(x.offer * 1.5)}</span></b><small>More money now. They will probably find out.</small></button><p class="small soft" style="margin-top:10px">Either way you can haggle next. One sale a month, so if they walk out you wait.</p><div class="row">${b('sell:' + id, 'Other buyers')}</div>` : `<h3 style="margin-top:16px">Who is interested</h3>${list.map(b => `<button class="opt" data-do="buyer:${b.k}"><b><span>${b.name}</span><span class="num">${money(b.offer)}</span></b><small>${b.k ? `It would make them ${v.mu >= 55 ? 'stronger' : 'weaker, if anything'}` : 'Pays in cash, asks nothing, tells nobody'}</small></button>`).join('')}`}</div>`, 1);
}
function rankScreen() {
  const r = RANKS[S.up], next = RANKS[S.up + 1], at = E.richList(S).findIndex(x => x.you) + 1; play('win'); world?.party();
  show(`<div class="sheet rankup"><p>You have a new rank</p><h2>${r.name}</h2><div class="steps">${RANKS.map((_, i) => `<i class="${i < S.up ? 'past' : i === S.up ? 'now' : ''}"></i>`).join('')}</div><p>Net worth ${money(E.value(S))}. Number ${at} on the rich list.</p><div class="card"><b>Now open</b><ul>${[...r.opens, ...(newFirms(S.up) ? [`Buy into ${newFirms(S.up)}`] : [])].map(o => `<li>${o}</li>`).join('')}</ul></div>${next ? `<p class="small">Next: ${next.name}, at a net worth of ${money(next.worth)}.</p>` : ''}<div class="row"><button class="btn go" data-do="rankok" autofocus>Choose a gift</button></div></div>`, 1);
}
function cityScreen(k) {
  going = k; const c = CITIES[k], no = E.cityLocked(S, k), hq = S.hq === k, br = S.offices.includes(k), old = CITIES[S.hq], mp = E.movePrice(S, k), op = E.officePrice(k), rent = c => S.floors.reduce((n, f) => n + E.FLOORS[f].rent, 0) * S.mod.cost * c.rent, back = E.officeSale(k), sell = old.home ? 0 : old.cost * .6;
  const facts = `<div class="card facts"><div><b>${money(rent(c))}</b>rent a month</div><div><b>×${c.size}</b>size of new ideas</div><div><b>${money(E.officeKeep(k) * S.mod.cost)}</b>a branch costs a month</div></div>`;
  const act = hq ? '<p><b>This is your headquarters.</b></p>' : no ? `<p><b>${no}.</b></p>` : `<button class="opt" data-do="move:1" ${S.cash < mp || S.flags.moved === S.month ? 'disabled' : ''}><b><span>Move here, keep ${old.short} as a branch</span><span class="num">${money(mp)}</span></b><small>Everyone and every floor comes along. Work slows for one month. ${old.short} then costs ${money(E.officeKeep(S.hq) * S.mod.cost)} a month.</small></button>
    <button class="opt" data-do="move:0" ${S.cash < mp || S.flags.moved === S.month ? 'disabled' : ''}><b><span>Move here, ${old.home ? 'hand back the keys to' : 'sell'} ${old.short}</span><span class="num">${money(mp - sell)}</span></b><small>${sell ? `You need ${money(mp)} first, then the sale brings back ${money(sell)}.` : 'Mama Tola gets her roof back. You get nothing for it.'} You lose its half gift and the city.</small></button>
    ${br ? `<button class="opt" data-do="selloffice" ${S.agents.length > E.desks(S) - E.BRANCH_DESKS ? 'disabled' : ''}><b><span>Close this branch</span><span class="num">+${money(back)}</span></b><small>${S.agents.length > E.desks(S) - E.BRANCH_DESKS ? 'Your agents need those desks.' : 'You lose half its gift, its desks and the city.'}</small></button>` : `<button class="opt" data-do="openoffice" ${S.cash < op || !S.rank ? 'disabled' : ''}><b><span>Open a branch here</span><span class="num">${money(op)}</span></b><small>${S.rank ? `Half the gift and ${E.BRANCH_DESKS} more desks. Your headquarters stays in ${old.short}.` : `Opens when you are ${RANKS[1].name}.`}</small></button>`}`;
  show(`<div class="sheet"><div class="cityhd">${cityArt(k)}</div><div class="head"><div><h2>${c.name}</h2><p class="soft">${c.say}</p></div><button class="x" data-do="closeor" aria-label="Close">✕</button></div><p><b>${c.does}.</b></p>${facts}${act}<p class="small soft" style="margin-top:10px">You have ${money(S.cash)}.</p></div>`, 1);
}
function draftScreen() {
  const d = S.draft; play('win');
  show(`<div class="sheet"><p class="soft">${d.m ? 'Mission complete' : 'A gift for your new rank'}</p><h2>${d.m ? X.missionText(S, d.m) : `Congratulations, ${RANKS[S.rank].name}`}</h2><p style="margin:8px 0 12px">Pick one card to keep. ${S.hand.length >= X.HAND || S.hand.length > 3 ? '<b class="bad">Your hand is full, so you can only take the money.</b>' : ''}</p><div class="hand">${d.o.map(k => cardHtml(k, 'take:' + k)).join('')}</div><div class="row">${b('take:', `Take ${money(Math.max(4e5, E.unit(S) * .6))} instead`)}</div></div>`, 1);
}
function useCard(k) {
  const t = X.targets(S, k), c = X.CARDS[k]; if (!t) return said(E.playCard(S, k)) && (play('win'), world?.party(), toast(`${c.name} played`));
  using = k; show(`<div class="sheet"><div class="head"><h2>${c.name}</h2><button class="x" data-do="closeor" aria-label="Close">✕</button></div><p style="margin-bottom:8px">${does(c)}</p>${t.map(x => `<button class="opt" data-do="on:${x.id}"><b><span>${x.role ? esc(x.name) : nm(x)}</span></b><small>${x.role ? `${E.ROLES[x.role].name}, skill ${x.skill}` : x.stage === 'idea' ? `Demand ${E.range(x).join(' to ')}` : x.stage === 'building' ? `${Math.round(100 * x.done / x.need)}% built` : `Quality ${Math.round(x.q)}, ${money(E.ventureRevenue(S, x))} a month`}</small></button>`).join('')}</div>`, 1);
}
function trophies() {
  if (!S) return; const won = Object.entries(X.TROPHIES).filter(([k, t]) => !prof.trophies[k] && t[2]?.(S)); for (const [k] of won) prof.trophies[k] = 1;
  if (won.length) { const n = Object.keys(prof.trophies).length, f = Object.values(X.FOUNDERS).find(f => f.need && f.need <= n && f.need > n - won.length); keepProf(); toast(`Trophy: ${won.slice(0, 2).map(([, t]) => t[0]).join(', ')}${won.length > 2 ? ` and ${won.length - 2} more` : ''}${f ? `. New founder: ${f.name}` : ''}`); play('win'); }
}
const give = k => { if (!prof.trophies[k]) { prof.trophies[k] = 1; keepProf(); toast(`Trophy: ${X.TROPHIES[k][0]}`); } };
function after() {
  trophies(); keep(); if (waiting()) return;
  const was = S.over; St.settle(S); keep();
  if (S.over) return S.over.won && !was ? talk(St.CHAPTERS[S.ch].win, report, 'Skip') : report();
  if (S.flags.justWon) { S.flags.justWon = 0; prof.legends++; keepProf(); keep(); play('win'); draw(1); return show(`<div class="sheet"><h2>From Yaba to the world</h2><p style="margin:12px 0;font-size:18px">You became a Legend in ${S.flags.champion} months, worth ${money(E.value(S))}, with offices in ${1 + S.offices.length} cities. There is no deadline, so keep going. Is there a landmark you have not built?</p><div class="row"><button class="btn go" data-do="close" autofocus>Keep building</button></div></div>`, 1); }
  show(''); draw();
}
function endMonth() {
  sure = null; news = true; E.endMonth(S); play('month'); E.autoAssign(S);
  tab = 'today'; if (S.daily && S.month > 18 && !S.over) S.over = { won: false, why: 'daily' };
  if (S.report?.net > 0) world?.coins();
  if (!S.event && !S.pending.length) St.settle(S); keep(); draw(1); trophies();
  if (S.over) S.over.won ? talk(St.CHAPTERS[S.ch].win, report) : report(); else if (S.flags.justWon) after(); else waiting();
}
// Ends months one after another until there is something to decide.
function skipAhead() {
  if (skipping) return; let n = 0; skipping = true;
  const step = () => {
    if (!S || !skipping) { skipping = false; return; }
    endMonth(); n++; const r = S?.report;
    const stop = !S || S.over || S.event || S.pending.length || S.draft || S.deal || S.up || r.news.some(x => x.tone) || S.ideas.some(i => i.eyed) || E.runway(S) < 3 || n >= 6;
    if (stop) { skipping = false; if (n > 1) toast(`${n} months went by`); } else setTimeout(step, 420);
  }; step();
}
function how() {
  show(`<div class="sheet"><div class="head"><h2>How to play</h2><button class="x" data-do="closeor" aria-label="Close">✕</button></div>
  <div class="card"><b>Each month</b><p>Test ideas, build the good ones, find customers, then press End month. Tests, building and sales all move forward together.</p></div>
  <div class="card"><b>Your empire</b><p>Raise your net worth and your number of profitable businesses to climb eight ranks. New ranks open new cities. Move your headquarters there for bigger ideas, or open branches. A rank is never taken away.</p></div>
  <div class="card"><b>Companies</b><p>Buy shares in clubs, farms, mines and more, or deal with competitors. Prices follow what people say. Read the books to see the truth. You can lose everything you put in.</p></div>
  <div class="card"><b>Demand</b><p>Every idea has a true demand from 0 to 100 that you cannot see. The bar shows the likely range. Tests make it narrower. Below about 46 a product rarely pays for itself.</p></div>
  <div class="card"><b>Money</b><p>Agents are billed in dollars, so their naira cost moves with the rate. If the cash runs out once, you get one rescue. The second time is the end.</p></div>
  <div class="card"><b>Launch days, interviews and haggles</b><p>You play these yourself. Read the odds and the people, and know when to stop.</p></div>
  <div class="card"><b>Missions and favour cards</b><p>Finish a mission to pick a card. Cards bend the rules once, so keep one for a bad month.</p></div>
  <div class="card"><b>Rex</b><p>From chapter 5, and in your empire, Apex takes good ideas off your board. You get one month\u2019s warning.</p></div>
  <div class="card"><b>Your decision score</b><p>You are judged on what you knew when you chose. A good decision with bad luck still counts as good.</p></div><p class="small soft">Every business, person and figure in this game is invented. It does not give financial advice.</p></div>`, 1);
}
function menu() {
  const inGame = !!S;
  show(`<div class="sheet"><div class="head"><h2>${inGame ? 'Paused' : 'Settings'}</h2><button class="x" data-do="closeor" aria-label="Close">✕</button></div>
  <div class="row">${b('sound', prof.sound ? 'Sound is on' : 'Sound is off')}${b('how', 'How to play')}</div>${inGame ? `<div class="row">${S.mode === 'story' ? b('chapter:' + S.ch, 'Restart chapter') : b('giveup', 'Finish and see report')}${b('title', 'Save and exit')}</div>` : ''}
  <h3 style="margin:22px 0 6px;font-size:21px">Move your game to another device</h3><p class="soft small">The game saves on this device after every decision. Copy this code to keep a spare or carry on elsewhere.</p><div class="row">${b('copy', 'Copy save code')}</div>
  <textarea id="code" rows="2" style="margin-top:10px" aria-label="Paste a save code" placeholder="Paste a save code here"></textarea><div class="row">${sure === 'import' ? b('import', 'Yes, replace my saves', { c: 'warn' }) + b('unsure2', 'Cancel') : b('import', 'Load this code')}</div></div>`, 1);
}

// ---------- buttons ----------
const said = r => { if (r) { toast(r); play('bad'); } else play('tap'); sure = null; keep(); draw(); return !r; };
const onFirm = (r, t) => { if (r) { play('bad'); return toast(r); } play('good'); sure = null; const y = screen_.querySelector('.sheet')?.scrollTop || 0; keep(); draw(); firmScreen(firm); const q = screen_.querySelector('.sheet'); if (q) q.scrollTop = y; if (t) toast(typeof t === 'function' ? t() : t); trophies(); };
const ACT = {
  title: titleScreen, chapters, freeset: freeSet, how, menu: () => { sure = null; menu(); }, close: () => { show(''); draw(1); keep(); }, closeor: () => S ? (show(''), draw()) : titleScreen(),
  resume: k => { S = fetchGame(k); if (!S) return titleScreen(); news = true; shut = false; tab = 'today'; view('game'); draw(1); show(''); if (S.over) report(); else waiting(); },
  chapter: n => startChapter(+n), next: () => { play('tap'); if (++scene.i < scene.lines.length) line(); else scene.then(); }, skip: () => scene.then(),
  fl: k => { free.level = k; const y = screen_.scrollTop; freeSet(); screen_.scrollTop = y; }, fc: n => { free.cash = +n; const y = screen_.scrollTop; freeSet(); screen_.scrollTop = y; },
  ff: k => { free.founder = k; const y = screen_.scrollTop; freeSet(); screen_.scrollTop = y; }, fy: k => { free.year = k; const y = screen_.scrollTop; freeSet(); screen_.scrollTop = y; },
  freestart: () => { begin2(X.FOUNDERS[free.founder], free.year, free.level, free.cash, Date.now() | 0); free.years = []; show(''); }, daily, trophies: trophyPage,
  sharescore: () => { const t = `Venture Tower, challenge of ${String(S.daily).replace(/(\d{4})(\d\d)(\d\d)/, '$3/$2/$1')}: ${money(Math.max(0, E.value(S)) + S.purse)}, decision score ${E.decisionScore(S).total}.`; (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => toast('Copied')).catch(() => toast(t)); },
  p: (a, x) => P.acts[a]?.(x), ahead: skipAhead, use: useCard, cannot: k => toast(k === 'away' ? 'Keep it for when trouble arrives' : 'There is nothing to use it on right now'),
  on: id => { const k = using; using = null; show(''); if (said(E.playCard(S, k, +id))) { play('win'); world?.party(); toast(`${X.CARDS[k].name} played`); } },
  useaway: () => { E.playCard(S, 'away'); play('win'); outcome('tola', 'You mention it to someone, who mentions it to someone. By evening it was never a problem.'); },
  take: k => { const r = E.takeCard(S, k); if (r) return toast(r); play('good'); after(); },
  tab: k => { play('tap'); if (k === tab && innerWidth < 900) shut = !shut; else shut = false; tab = k; sure = null; draw(1); if (innerWidth < 900) requestAnimationFrame(() => world?.size()); },
  end: () => { endMonth(); }, choose: i => { const e = E.eventOf(S), r = E.choose(S, +i); if (!r) return; keep(); drawHud(); showWorld(); play('tap'); r.text ? outcome(e.who, r.text) : after(); }, after,
  test: (i, k) => { if (said(E.testIdea(S, +i, k)) && k === 'talk') P.interview(S, +i, paint, () => { trophies(); keep(); show(''); draw(); }); }, build: (i, f) => { if (said(E.buildIdea(S, +i, f === '1'))) { toast('Building has begun'); } }, pass: i => said(E.passIdea(S, +i)), drop: i => said(E.dropVenture(S, +i)),
  sure: k => { sure = k; draw(); }, unsure: () => { sure = null; draw(); }, unsure2: () => { sure = null; menu(); },
  price: (i, p) => said(E.setPrice(S, +i, p)), push: i => said(E.pushSales(S, +i)), study: (i, k) => said(E.study(S, +i, k)), expand: (i, k) => { if (said(E.expand(S, +i, k))) play('good'); },
  hire: i => { if (said(E.hire(S, +i))) play('good'); }, fire: i => said(E.fire(S, +i)), train: i => said(E.train(S, +i)), floor: k => { if (said(E.buyFloor(S, k))) { play('floor'); toast(`${E.FLOORS[k].name} added`); if (innerWidth < 900) { shut = true; draw(); requestAnimationFrame(() => world?.size()); } } },
  mark: k => said(E.startLandmark(S, k)), borrow: n => said(E.borrow(S, +n)), repay: n => said(E.repay(S, +n)), pay: n => said(E.setPay(S, +n)),
  bills: (d, n) => said(d === 'in' ? E.save(S, +n) : E.unsave(S, +n)), usd: (d, n) => said(d === 'in' ? E.buyUsd(S, +n) : E.sellUsd(S, +n)), fund: (d, n) => said(d === 'in' ? E.buyFund(S, +n) : E.sellFund(S, +n)),
  firm: k => { sure = null; play('tap'); firmScreen(k); }, sell: id => { play('tap'); sellScreen(+id); }, buyer: (k = '') => { buyer = k; sellScreen(selling, k); }, sellsure: () => { sure = 'sellall'; const y = screen_.scrollTop; firmScreen(firm); screen_.scrollTop = y; },
  sale: lie => { const r = E.openSale(S, selling, buyer, lie === '1'); if (r) return toast(r); keep(); waiting(); },
  offer: () => { const r = E.makeOffer(S, firm); if (r) return toast(r); keep(); waiting(); },
  books: () => onFirm(E.checkBooks(S, firm), 'The books are open'), team: () => onFirm(E.teamUp(S, firm), 'You are working together'), licence: () => onFirm(E.license(S, firm), 'They will pay you every month'), poach: () => onFirm(E.poach(S, firm), () => { const a = S.agents.at(-1); return `${a.name}, ${E.ROLES[a.role].name.toLowerCase()} of skill ${a.skill}, starts today`; }),
  buyshare: x => { const had = S.cos[firm].stake > .5; onFirm(E.buyShare(S, firm, +x), () => S.cos[firm].stake > .5 && !had ? `${COMPANIES[firm].name} is under your control` : 'Shares bought'); if (S.cos[firm].stake > .5 && !had) world?.party(); }, sellshare: x => onFirm(E.sellShare(S, firm, +x), 'Shares sold'), run: r => onFirm(E.setRun(S, firm, r)),
  city: k => cityScreen(k), rankok: () => { S.up = 0; if (!S.draft) E.offerCards(S, 'rank'); after(); },
  move: keep => { const k = going, r = E.moveTo(S, k, keep === '1'); if (r) return toast(r); show(''); tab = 'empire'; if (innerWidth < 900) shut = true; said(null); play('floor'); world?.party(); toast(`Welcome to ${CITIES[k].short}`); trophies(); requestAnimationFrame(() => world?.size()); },
  openoffice: () => { const k = going, r = E.openOffice(S, k); if (r) return toast(r); show(''); said(null); play('good'); toast(`${CITIES[k].short} office open`); trophies(); },
  selloffice: () => { const k = going, r = E.sellOffice(S, k); if (r) return toast(r); show(''); said(null); toast(`${CITIES[k].short} office closed`); },
  goals: () => { allGoals = !allGoals; drawGoal(); }, big: () => { shut = !shut; draw(); requestAnimationFrame(() => world?.size()); },
  turn: d => world?.turn(+d), zoom: k => world?.zoomBy(+k), sound: () => { prof.sound = !prof.sound; setSound(prof.sound); keepProf(); play('good'); menu(); },
  giveup: () => { S.over = { won: false, why: 'closed' }; keep(); report(); }, perk: i => { prof.perks[S.ch] = +i; keepProf(); play('good'); screen_.querySelectorAll('[data-do^="perk:"]').forEach((e, n) => e.setAttribute('aria-pressed', n === +i)); },
  copy: () => { const t = store.exportCode(), box = $('#code'); (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => toast('Save code copied')).catch(() => { box.value = t; box.select(); toast('Select the code and copy it'); }); },
  import: () => { const v = $('#code').value; if (sure !== 'import') { if (!v.trim()) return toast('Paste a code first'); sure = 'import'; menu(); $('#code').value = v; return; } sure = null; if (store.importCode(v)) { prof = store.profile(); setSound(prof.sound); toast('Game loaded'); titleScreen(); } else { menu(); toast('That code is not complete'); } },
};
document.addEventListener('click', e => { const t = e.target.closest('[data-do]'); if (!t || t.disabled) return; const [a, ...r] = t.dataset.do.split(':'); ACT[a]?.(...r); });
document.addEventListener('change', e => { const t = e.target.closest('[data-assign]'); if (t) said(E.assign(S, +t.dataset.assign, +t.value)); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && screen_.querySelector('[data-do=closeor]')) ACT.closeor(); });

// ---------- start ----------
const mirror = window.claude?.hot; // keeps the page where it was when a new version arrives
mirror?.snapshot?.(() => ({ in: S && !S.over ? slot() : '' }));
function begin(d) { if (d?.in && store.load(d.in)) ACT.resume(d.in); else titleScreen(); }
mirror?.ready ? mirror.ready(begin) : begin(mirror?.data);
document.fonts?.load('40px "Lilita One"').catch(() => {}).then(() => import('./world.js')).then(m => {
  world = m.createWorld($('#world'), { still, side: () => app.dataset.view === 'title' && innerWidth >= 900 ? .17 : 0, lift: () => app.dataset.view === 'title' ? .06 : innerWidth < 900 ? .07 : .05, onFloor: () => { if (S && !screen_.innerHTML) { tab = 'tower'; shut = false; draw(1); } } }); P.setParty(() => world.party()); world.size(); cams(); showWorld(); window.vt = { world, get S() { return S; } };
}).catch(err => { console.warn('3D is not available, using the simple tower.', err); $('#world').hidden = true; $('#plain').hidden = false; showWorld(); });
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {}); // refused inside a sandboxed page, which is fine
