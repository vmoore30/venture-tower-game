// The parts you play with your hands: launch day, interviews, the power-cut dash and haggling.
import * as E from './engine.js';
import { CROWD, BUGS } from './extras.js';
import { icon, face } from './art.js';
import { play } from './sound.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const wrap = (hd, sub, who, body) => `<div class="event"><div class="box"><div class="hd">${face(who)}<div><small>${sub}</small><h2>${esc(hd)}</h2></div></div><div class="bd">${body}</div></div></div>`;
let G = null; // the round being played. Never saved: an unfinished round starts again.
export const acts = {};

// ---------- launch day ----------
export function launch(S, show, done) {
  const p = S.pending[0], v = E.byId(S, p.v); if (!v) { S.pending.shift(); return done(); }
  G = { S, show, done, v, p, ...E.launchDeck(S, p), i: 0, pts: 0, bad: 0, seen: [] }; drawLaunch();
}
function drawLaunch() {
  const { v, p, cards, faults, i, pts, bad, seen, over } = G, left = cards.length - i, risk = left ? Math.round(100 * (faults - bad) / left) : 0, where = { ng: 'in Lagos', af: 'across Africa', gl: 'worldwide' }[p.reg];
  const word = pts >= E.LAUNCH.full ? 'Full house' : pts >= E.LAUNCH.big ? 'Big crowd' : pts >= 12 ? 'Good start' : pts ? 'A few people' : 'Doors open';
  const slots = cards.map((c, n) => n < i ? `<i class="${c ? 'yes' : 'no'}">${c ? '+' + c : icon('cross')}</i>` : `<i class="${n === i && !over ? 'next' : ''}"></i>`).join('');
  G.show(wrap(E.base(v).name, `Launch day ${where}`, 'orch', `<div class="tickets">${slots}</div>
  <p class="big ${over === 'crash' ? 'bad' : ''}" aria-live="polite">${seen.length ? esc(seen.at(-1)) : 'People are at the door. Let them in one group at a time.'}</p>
  <div class="facts"><div><b>${pts}%</b>of the market won</div><div><b class="${bad ? 'bad' : ''}">${bad} of 3</b>faults</div><div><b>${over ? '' : risk + '%'}</b>${over ? word : 'chance the next is a fault'}</div></div>
  <div class="crowdbar"><b style="width:${Math.min(100, pts / 45 * 100)}%"></b><s style="left:${E.LAUNCH.big / 45 * 100}%"></s><s style="left:${E.LAUNCH.full / 45 * 100}%"></s></div>
  <div class="row">${over ? `<button class="btn go" data-do="p:done" autofocus>Carry on</button>` : `<button class="btn go" data-do="p:next" autofocus>Let more people in</button><button class="btn main" data-do="p:stop">${pts ? `Close the doors<small>Keep ${pts}%</small>` : `Open quietly<small>A safe ${E.LAUNCH.quiet}%</small>`}</button>`}</div>
  <p class="small soft" style="margin-top:10px">Three faults and you lose the day. Better quality means fewer faults hidden in the crowd.</p>`), 1);
}
acts.next = () => {
  const c = G.cards[G.i++]; if (c) { G.pts += c; G.seen.push(`${CROWD[(G.i * 5 + G.v.id) % CROWD.length]} came in.`); play('good'); } else { G.bad++; G.seen.push(`${BUGS[(G.i + G.v.id) % BUGS.length]}. ${G.bad === 3 ? 'That is three. Everybody goes home.' : G.bad === 2 ? 'One more and the day is over.' : 'People are being patient.'}`); play('bad'); }
  if (G.bad === 3) { G.over = 'crash'; E.finishLaunch(G.S, null); } else if (G.pts >= 45) stop(); drawLaunch();
};
const stop = () => { const p = G.pts || E.LAUNCH.quiet; if (!G.pts) { G.pts = p; } G.over = 'kept'; G.seen.push(p >= E.LAUNCH.full ? 'A full house. People will talk about today.' : p >= E.LAUNCH.big ? 'A big crowd. You closed at the right moment.' : 'A steady first day. Sellers can take it from here.'); E.finishLaunch(G.S, p); play(p >= E.LAUNCH.big ? 'win' : 'good'); if (p >= E.LAUNCH.big) acts.party?.(); };
acts.stop = () => { stop(); drawLaunch(); };
acts.done = () => { const d = G.done; G = null; d(); };

// ---------- interviews ----------
export function interview(S, id, show, done) { const i = S.ideas.find(x => x.id === id); G = { S, show, done, idea: i, list: E.talkSheet(S, i), n: 0, right: 0, last: null }; drawTalk(); }
function drawTalk() {
  const { idea, list, n, right, last } = G, end = n >= 5, real = list.filter(x => x.real).length;
  const note = last === null ? 'Five people tell you what they think. Who really has the problem, and who is only being kind?' : last;
  G.show(wrap(E.base(idea).name, end ? 'Interviews' : `Interview ${n + 1} of 5`, 'press', end
    ? `<p class="big">You read ${right} of 5 people correctly.</p><p style="margin-top:8px">${real} of the five really had the problem. ${right >= 4 ? 'Your report will be much sharper than usual.' : right === 3 ? 'Your report will be about as clear as usual.' : 'Your report will be a little blurry.'} You get it at month end.</p><div class="row"><button class="btn go" data-do="p:done" autofocus>Carry on</button></div>`
    : `<div class="dots">${list.map((x, k) => `<i class="${k < n ? (x.ok ? 'yes' : 'no') : ''}"></i>`).join('')}</div><blockquote>${esc(list[n].t)}</blockquote><div class="row"><button class="btn main" data-do="p:say:1">Has the problem</button><button class="btn main" data-do="p:say:0">Being polite</button></div><p class="small ${last === null ? 'soft' : ''}" style="margin-top:12px" aria-live="polite">${note}</p>`), 1);
}
acts.say = a => { const x = G.list[G.n]; x.ok = x.real === (a === '1'); if (x.ok) G.right++; play(x.ok ? 'good' : 'bad'); G.last = `${x.ok ? 'Yes.' : 'No.'} ${x.real ? 'That person described something that has already happened to them.' : 'That was kindness. Nothing in it has cost them time or money.'}`; if (++G.n === 5) E.finishTalk(G.S, G.idea.id, G.right); drawTalk(); };

// ---------- the power-cut dash ----------
export function lights(S, show, done) {
  G = { S, show, done, on: Array(9).fill(true), t: 0, lit: 0, ticks: 0, run: false }; const n = 9;
  show(wrap('Keep the lights on', 'Power cut', 'orch', `<p>Lamps will go out one after another. Tap a dark window to light it again. Keep most of them lit for fifteen seconds.</p><div class="lamps" id="lamps">${[...Array(n)].map((_, k) => `<button data-do="p:lamp:${k}" aria-label="Window ${k + 1}"></button>`).join('')}</div><div class="crowdbar"><b id="lit" style="width:100%"></b><s style="left:75%"></s></div><p class="small soft" id="litt" style="margin:6px 0 0">Stay above the mark to beat the power cut.</p><div class="row" id="lampgo"><button class="btn go" data-do="p:dash" autofocus>Start</button><button class="btn" data-do="p:giveup">Leave it to Orch</button></div>`), 1);
}
acts.dash = () => { if (G.run) return; G.run = true; $('#lampgo').innerHTML = '<b id="secs">15 seconds left</b>'; const g = G, start = performance.now(); let next = 500, last = start;
  const step = now => {
    if (G !== g) return; const t = now - start, dt = now - last; last = now; g.ticks += dt; g.lit += dt * g.on.filter(Boolean).length / 9;
    if (t > next) { const c = g.on.map((o, k) => o ? k : -1).filter(k => k >= 0); if (c.length) { const k = c[Math.floor(Math.random() * c.length)]; g.on[k] = false; } next = t + Math.max(260, 720 - t * .032); }
    [...$('#lamps').children].forEach((b, k) => b.classList.toggle('off', !g.on[k])); const s = g.lit / g.ticks; $('#lit').style.width = s * 100 + '%'; $('#lit').classList.toggle('low', s < .75);
    $('#secs').textContent = `${Math.max(0, Math.ceil(15 - t / 1000))} seconds left`; t < 15000 ? requestAnimationFrame(step) : endLights(s);
  }; requestAnimationFrame(step); };
acts.lamp = k => { if (G.run && !G.on[k]) { G.on[k] = true; play('tap'); } };
acts.giveup = () => endLights(.5);
function endLights(s) { G.run = false; const out = E.finishLights(G.S, s); play(out ? 'bad' : 'win'); $('.bd').innerHTML = `<p class="big">${['The lights never really went out. The whole street noticed.', 'You kept about half the building going. One slow month.', 'Your legs gave up before the grid came back. Two slow months.'][out]}</p><div class="row"><button class="btn go" data-do="p:done" autofocus>Carry on</button></div>`; $('.bd [autofocus]').focus(); }

// ---------- haggling ----------
const TELLS = { client: ['The buyer nods and writes it down without looking up.', 'The buyer puts the pen down and looks at you properly.', 'The buyer has started putting papers back into the bag.', 'The buyer is standing. The bag is closed.'], invest: ['The investor laughs, pleasantly, and waits for more.', 'The investor has stopped laughing.', 'The investor checks the time, then checks it again.', 'The investor\u2019s driver has been called.'] };
export function deal(S, show, done, money) { G = { S, show, done, money }; drawDeal(); }
function drawDeal(end) {
  const d = G.S.deal, m = G.money, now = d ? d.offer * (1 + d.up) : 0;
  if (end) return G.show(wrap(end.h, 'The haggle', G.who, `<p class="big">${end.t}</p><div class="row"><button class="btn go" data-do="p:done" autofocus>Carry on</button></div>`), 1);
  G.who = d.kind === 'client' ? 'press' : 'bank';
  G.show(wrap(`${m(now)} on the table`, d.kind === 'client' ? 'A large customer' : '15% of your company', G.who, `<p class="big" aria-live="polite">${d.n ? TELLS[d.kind][d.said] : 'That is the opening offer. Nobody opens with their best one.'}</p><div class="row"><button class="btn" data-do="p:push:0">Ask for a bit more<small>${m(now + d.offer * .09)}</small></button><button class="btn" data-do="p:push:1">Ask for a lot more<small>${m(now + d.offer * .2)}</small></button><button class="btn go" data-do="p:take">Shake hands<small style="color:inherit">${m(now)}</small></button></div><p class="small soft" style="margin-top:10px">Ask too much and they leave with the money. Watch what they do.</p>`), 1);
}
acts.push = h => { const r = E.pushDeal(G.S, h === '1'); if (r === 'gone') { E.closeDeal(G.S, false); play('bad'); drawDeal({ h: 'They have gone', t: 'The door closes quite gently. You can hear the lift.' }); } else { play('tap'); drawDeal(); } };
acts.take = () => { const up = G.S.deal.up, n = E.closeDeal(G.S, true); play('win'); drawDeal({ h: 'Done', t: `${G.money(n)} is yours${up ? `, ${Math.round(up * 100)}% more than they first offered` : ''}.` }); };
export const setParty = f => { acts.party = f; };
export const busy = () => !!G;
