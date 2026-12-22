// Simulated players. They only use what a real player can see on screen.
import * as E from '../src/engine.js';
import { CITIES } from '../src/empire.js';
import * as X from '../src/extras.js';
import * as St from '../src/story.js';
export function careful(S) {
  const g = r => S.agents.filter(a => a.role === r).length, room = () => E.desks(S) - S.agents.length;
  const okRun = extra => { const n = E.net(S) - extra; return n >= 0 ? S.cash > 1.5e6 : S.cash / -n > 3.5; };
  const hire = role => { const c = S.pool.filter(a => a.role === role).sort((a, b) => b.skill - a.skill)[0]; if (c && c.skill >= 2 && room() > 0 && okRun(E.agentCost(S, c))) E.hire(S, c.id); };
  // stop losers
  for (const v of S.ventures) if (v.stage === 'live' && v.bad >= 3) E.dropVenture(S, v.id);
  if (S.debt && S.cash > S.debt + 5e6) E.repay(S, S.debt);
  const building = S.ventures.filter(v => v.stage === 'building').length;
  if (!g('research')) hire('research'); if (!g('build')) hire('build');
  // evidence, then build
  for (const i of [...S.ideas].sort((a, b) => b.mu * b.P - a.mu * a.P)) {
    const strong = i.tests.some(t => t !== 'survey');
    if (!strong) { if (i.mu > 40 && S.cash > 2.5e6 && !building && (S.cash > 9e6 || !S.ideas.some(j => j.test || (j.mu >= 56 && j.tests.some(t => t !== 'survey'))))) E.testIdea(S, i.id, S.cash > 5e6 ? 'pilot' : 'talk'); }
    else if (i.mu >= 56 && building < 1 && S.cash > 1.5e6) { E.buildIdea(S, i.id, true); break; }
    else if (i.mu < 45) E.passIdea(S, i.id);
  }
  if (S.mode === 'free' && S.cash > 8e6) E.setPay(S, 1);
  const L = E.live(S);
  if (L.length && !g('sell') && room() > 0) { const c = S.pool.filter(a => a.role === 'sell').sort((a, b) => b.skill - a.skill)[0]; if (c && S.cash > 8e5) E.hire(S, c.id); }
  if (L.length && g('sell') < L.length) hire('sell'); if (L.length + building > g('build')) hire('build');
  if (E.monthlyRevenue(S) > 5e6) { hire('money'); if (g('sell') < 2 * L.length) hire('sell'); }
  for (const v of L) {
    if (v.mu >= 66) E.setPrice(S, v.id, 'high');
    for (const k of ['af', 'gl']) if (!v.reg[k] && E.has(S, E.REGIONS[k].floor)) {
      if (v.know[k] === undefined) { if (S.cash > 3e6) E.study(S, v.id, k); }
      else if (v.know[k] >= 50 && S.cash > E.REGIONS[k].cost * 1.4) E.expand(S, v.id, k);
    }
    if (v.age < 8 && okRun(6e5) && S.cash > 3e6) E.pushSales(S, v.id);
  }
  const want = S.mode === 'story' && St.CHAPTERS[S.ch].goals.some(x => /cash/.test(x.t)) && S.month > 6 ? [] : ['sales', 'power', 'africa', 'lab', 'global', 'finance', 'legal'];
  for (const f of want) if (!E.has(S, f)) { if (E.rankFor(S, f)) continue; if (S.cash > E.FLOORS[f].cost + Math.max(3e6, E.costs(S).total * 1.5)) E.buyFloor(S, f); break; }
  if (S.mode === 'free' && (S.floors.length > 1 || S.cash > 1e7)) { // grow the empire with money that is not needed soon
    const spare = S.cash - Math.max(4e6, E.costs(S).total * 3), can = Object.keys(CITIES).filter(k => k !== S.hq && !E.cityLocked(S, k));
    const up = can.filter(k => CITIES[k].stage > CITIES[S.hq].stage && E.movePrice(S, k) < spare).sort((a, b) => CITIES[b].size - CITIES[a].size)[0];
    if (up) E.moveTo(S, up, true); else {
      for (const k in S.cos) { // buy what is better than people think, once the books have been read
        const c = S.cos[k]; if (E.companyLocked(S, k)) continue; if (c.stake && E.booksOpen(S, k) && c.seen > c.form + 14) { E.sellShare(S, k, 1); continue; }
        const free = S.cash - Math.max(6e6, E.costs(S).total * 4); if (c.stake > .5 || E.companyPrice(S, k) * .65 > free) continue;
        if (!E.booksOpen(S, k)) { E.checkBooks(S, k); continue; } if (c.form > c.seen + 4 && c.form > 38) E.buyShare(S, k, .51);
      } const o = can.filter(k => !S.offices.includes(k)).sort((a, b) => CITIES[a].cost - CITIES[b].cost)[0]; if (o && S.rank && E.officePrice(o) < spare) E.openOffice(S, o); }
  }
  E.autoAssign(S);
}
export function reckless(S) { // spends early, never tests
  for (const i of [...S.ideas].sort((a, b) => b.mu - a.mu)) if (S.ventures.filter(v => v.stage === 'building').length < 2) E.buildIdea(S, i.id, false);
  for (const a of [...S.pool]) if (a.role !== 'research') E.hire(S, a.id);
  if (S.cash > 3e6) E.buyFloor(S, 'sales');
  E.autoAssign(S);
}
export const idle = () => {};
export function guesser(S) { // sensible with money, but trusts the pitch
  const i = [...S.ideas].sort((a, b) => b.mu - a.mu)[0];
  if (S.ventures.filter(v => v.stage === 'building').length < 1 && i.mu > 60 && S.cash > 2.5e6) E.buildIdea(S, i.id, true);
  for (const v of S.ventures) if (v.stage === 'live' && v.bad >= 3) E.dropVenture(S, v.id);
  if (E.live(S).length > S.agents.filter(a => a.role === 'sell').length) { const c = S.pool.find(a => a.role === 'sell'); if (c) E.hire(S, c.id); }
  E.autoAssign(S);
}
export function answer(S, how) {
  E.settleQuietly(S); for (const k of [...S.hand]) if (!S.event && X.playable(S, k)) E.playCard(S, k, X.targets(S, k)?.[0]?.id);
  let g = 0;
  while (S.event && g++ < 9) {
    const e = E.eventOf(S), x = E.eventCtx(S);
    const o = e.choices.map((c, n) => ({ n, c, q: c.q === undefined ? .5 : typeof c.q === 'function' ? c.q(S, x) : c.q })).filter(o => (!o.c.when || o.c.when(S, x)) && E.choiceCost(S, o.c) <= Math.max(0, S.cash));
    if (how === 'good') o.sort((a, b) => b.q - a.q); else if (how === 'bad') o.sort((a, b) => a.q - b.q); else o.sort(() => E.rnd(S) - .5);
    if (!E.choose(S, o[0].n)) throw Error('stuck on ' + S.event.id);
    E.settleQuietly(S);
  }
}
export function play(opts, bot, how, max = 60) {
  const S = E.newGame(opts);
  while (!S.over && S.month <= max) { bot(S); E.endMonth(S); answer(S, how); St.settle(S); if (S.flags.justWon) { S.flags.justWon = 0; break; }
    if (!Number.isFinite(S.cash)) throw Error('cash is not a number'); }
  return S;
}
