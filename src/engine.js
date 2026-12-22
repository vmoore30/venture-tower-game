// Venture Tower rules. No screen code here, so the same file runs in the browser and in the tests.
// Every figure in the game is invented. Money is in naira.
import { IDEAS, EVENTS, NAMES } from './content.js';
import { CITIES, RANKS, ROOM, RICH, STAGE_RANK } from './empire.js';
import { CARDS, HAND, MISSIONS, SAYINGS, targets, playable } from './extras.js';

export const BASE_FX = 1500;

export const ROLES = {
  research: { name: 'Researcher', does: 'Runs customer interviews, paid pilots and market studies. One a month each.' },
  build: { name: 'Builder', does: 'Builds the product you assign, then keeps improving it.' },
  sell: { name: 'Seller', does: 'Brings customers to the product you assign.' },
  money: { name: 'Bookkeeper', does: 'Trims running costs across the whole tower.' },
  law: { name: 'Counsel', does: 'Softens the damage from rules, fines and disputes.' },
};

export const TRAITS = {
  steady: { name: 'Steady', note: 'No surprises' },
  quick: { name: 'Quick', note: 'Works 25% faster, rougher quality' },
  careful: { name: 'Careful', note: 'Works 15% slower, better quality' },
  thrifty: { name: 'Thrifty', note: 'Costs 25% less to run' },
  charming: { name: 'Charming', note: 'Wins a little public trust each month' },
};

export const FLOORS = {
  workshop: { name: 'Workshop', cost: 0, rent: 80e3, desks: 4, does: 'Where it all begins.' },
  lab: { name: 'Research lab', cost: 1.5e6, rent: 90e3, desks: 3, does: 'Tests are a third more precise and one more idea reaches your board.' },
  power: { name: 'Power room', cost: 1.8e6, rent: 60e3, desks: 1, does: 'Batteries and solar. Power cuts barely slow you and fuel costs halve.' },
  sales: { name: 'Sales floor', cost: 2.5e6, rent: 130e3, desks: 4, does: 'Every product finds customers 30% faster.' },
  finance: { name: 'Finance floor', cost: 2.5e6, rent: 110e3, desks: 3, does: 'Half your dollar costs are protected from rate swings. Loans cost a third less.' },
  legal: { name: 'Legal floor', cost: 2.5e6, rent: 110e3, desks: 3, does: 'Rules, fines and disputes hurt 60% less.' },
  africa: { name: 'Africa desk', cost: 6e6, rent: 250e3, desks: 4, does: 'Lets your products open in other African countries.' },
  global: { name: 'Global desk', cost: 20e6, rent: 700e3, desks: 5, does: 'Lets products that work across Africa open worldwide, earning dollars.' },
  garden: { name: 'Roof garden', cost: 12e6, rent: 200e3, desks: 0, does: 'Public trust rises every month. The neighbours love it.' },
};

export const TESTS = {
  survey: { name: 'Quick survey', cost: 80e3, sd: 19, bias: 12, needs: false, note: 'Cheap. People are polite, so answers run high.' },
  talk: { name: 'Interviews', cost: 220e3, sd: 10, bias: 0, needs: true, note: 'A researcher listens to real customers.' },
  pilot: { name: 'Paid pilot', cost: 550e3, sd: 4.5, bias: 0, needs: true, note: 'Customers pay up front. The clearest answer, and a head start on sales.' },
};

export const REGIONS = {
  ng: { name: 'Nigeria', mult: 1, fixed: 120e3, share: .12 },
  af: { name: 'Africa', mult: 3, fixed: 420e3, share: .24, cost: 3e6, months: 2, floor: 'africa' },
  gl: { name: 'Worldwide', mult: 7, fixed: 2e6, share: .4, cost: 16e6, months: 3, floor: 'global' },
};
export const LANDMARKS = {
  school: { name: 'Coding school', cost: 80e6, months: 4, does: 'Upgrading an agent costs half. Trust rises.', trust: 8 },
  solar: { name: 'Solar for the street', cost: 200e6, months: 6, does: 'Power cuts never touch the tower again.', trust: 12 },
  clinic: { name: 'Free clinic', cost: 450e6, months: 7, does: 'Public trust never falls below 60.', trust: 15 },
  cable: { name: 'Undersea cable', cost: 1e9, months: 9, does: 'Products grow a quarter faster everywhere.', trust: 6 },
  space: { name: 'Lagos space lab', cost: 3e9, months: 12, does: 'The first thing anyone draws when they draw the city.', trust: 20 },
};
export const PAY = [0, 150e3, 600e3, 2.5e6, 10e6];
export const BILL_RATE = .012; // savings grow this much a month
export const DOLLAR_FEE = .03;
export const STUDY_COST = 450e3;

export const PRICES = {
  low: { name: 'Low', note: 'Customers come faster and rivals bite less' },
  fair: { name: 'Fair', note: 'The safe middle' },
  high: { name: 'High', note: 'Pays off only when people truly want it' },
};

export const LEVELS = {
  calm: { name: 'Calm', note: 'Gentle events, forgiving costs', mod: { noise: .8, cost: .85, growth: 1.15, harm: .6, rate: .4, fxVol: .5, rival: .5 } },
  fair: { name: 'Fair', note: 'The way it is meant to be played', mod: {} },
  rough: { name: 'Rough', note: 'More events, noisier tests, a hungry rival', mod: { noise: 1.2, cost: 1.12, growth: .92, harm: 1.3, rate: 1.3, fxVol: 1.5, rival: 1.5 } },
  brutal: { name: 'Brutal', note: 'No rescue when the cash runs out', mod: { noise: 1.35, cost: 1.17, growth: .86, harm: 1.6, rate: 1.6, fxVol: 2, rival: 2 }, noRescue: true },
};

const MOD = { noise: 1, cost: 1, growth: 1, harm: 1, rate: 1, fxVol: 1, rival: 1, diesel: 1, interest: 1, size: 1, border: 1, talent: 0 };

// ---------- chance ----------
export function rnd(S) {
  S.r = (S.r + 0x6D2B79F5) | 0;
  let t = Math.imul(S.r ^ (S.r >>> 15), 1 | S.r);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const gauss = S => Math.sqrt(-2 * Math.log(1 - rnd(S))) * Math.cos(2 * Math.PI * rnd(S));
export const pick = (S, a) => a[Math.floor(rnd(S) * a.length)];
export const clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
const rr = (S, a, b) => a + rnd(S) * (b - a);
const round = (x, to = 1e4) => Math.round(x / to) * to;

// ---------- set-up ----------
export function newGame(o = {}) {
  const S = {
    v: 1, mode: o.mode || 'free', ch: o.ch ?? null, level: o.level || 'fair', month: 1,
    cash: o.cash ?? 10e6, debt: o.debt ?? 0, fx: o.fx ?? BASE_FX, drift: 0, trust: o.trust ?? 50, own: 1,
    r: (o.seed ?? 1) | 0, seed: (o.seed ?? 1) | 0, nid: 1, mod: { ...MOD }, noRescue: !!o.noRescue,
    floors: ['workshop', ...(o.floors || [])], agents: [], pool: [], ideas: [], ventures: [],
    outage: 0, rival: o.rival ?? 10, event: null, queue: [], scripted: o.scripted || {}, only: o.only || null,
    seen: {}, flags: {}, dec: [], hist: [], news: [], over: null, tier: o.tier ?? 9, deadline: o.deadline || 0,
    lastNet: null, bills: 0, usd: 0, fund: 0, fundLast: 0, pay: 0, purse: 0, unpaid: 0, built: [], project: null, best: 'ng',
  };
  upgrade(S); Object.assign(S.flags, o.flags); S.often = o.often || []; S.slide = o.slide || 0;
  for (const m of [LEVELS[S.level].mod, ...(o.mods || [])]) for (const k in m) S.mod[k] = k === 'talent' ? m[k] : S.mod[k] * m[k];
  if (LEVELS[S.level].noRescue) S.noRescue = true;
  for (const a of o.agents || []) S.agents.push(makeAgent(S, a[0], a[1], a[2]));
  for (const v of o.ventures || []) seedVenture(S, v);
  for (const i of o.ideas || []) S.ideas.push(makeIdea(S, i));
  if (S.mode === 'free') S.ideas.push(makeIdea(S, { d: 64 + rnd(S) * 16, left: 5 })); // there is always one good idea at the start
  refreshBoard(S); refreshPool(S);
  S.ideas.sort((a, b) => a.key < b.key ? -1 : 1);
  autoAssign(S);
  for (let k = 0; k < (o.cards || 0); k++) S.hand.push(drawCard(S));
  newMissions(S);
  S.hist.push({ m: 0, cash: S.cash, rev: monthlyRevenue(S), value: value(S) });
  return S;
}

// Fills in whatever an older save does not have yet.
export function upgrade(S) {
  S.hand ||= []; S.draft ||= null; S.pending ||= []; S.deal ||= null; S.missions ||= []; S.stat ||= {}; S.often ||= []; S.slide ||= 0;
  S.hq ||= 'yaba'; S.offices ||= []; S.rank ||= 0; S.up ||= 0;
  S.rex ||= { rev: S.rival * 5e4, took: [] }; S.mod = { ...MOD, ...S.mod };
  return S;
}
const tally = (S, k, n = 1) => { S.stat[k] = (S.stat[k] || 0) + n; };

export function makeAgent(S, role, skill, trait) {
  const used = new Set([...S.agents, ...S.pool].map(a => a.name));
  const free = NAMES.filter(n => !used.has(n));
  return { id: S.nid++, name: free.length ? pick(S, free) : 'Unit ' + S.nid, role, skill, trait: trait || 'steady', on: null };
}

export function makeIdea(S, o = {}) {
  const have = new Set([...S.ideas, ...S.ventures].map(i => i.key));
  const opts = IDEAS.filter(i => !have.has(i.key) && !(S.flags['x' + i.key] > S.month - 14));
  const b = o.key ? IDEAS.find(i => i.key === o.key) : pick(S, opts.length ? opts : IDEAS);
  const d = o.d ?? clamp(48 + gauss(S) * 21, 5, 96);
  const i = {
    id: S.nid++, key: b.key, stage: 'idea', d,
    af: o.af ?? clamp(b.travel + gauss(S) * 20, 5, 96), gl: o.gl ?? clamp(b.travel - 6 + gauss(S) * 22, 5, 96),
    P: o.P ?? round(b.size * 1.2 * S.mod.size * citySize(S) * rr(S, .8, 1.25) * 1e6, 1e5), work: o.work ?? Math.round(b.work * rr(S, .7, 1)),
    mu: 0, sd: 24, tests: [], left: o.left ?? 4, test: null, know: {},
  };
  i.mu = clamp(o.mu ?? d + 5 + gauss(S) * 20 * S.mod.noise, 8, 92);
  return i;
}
export const base = i => IDEAS.find(b => b.key === i.key);

function seedVenture(S, o) {
  const v = makeIdea(S, o);
  Object.assign(v, { stage: 'live', q: o.q ?? 60, price: 'fair', done: v.work, need: v.work, pressure: 0, age: o.age ?? 6, bad: 0, spent: 0, reg: { ng: { rev: 0 } } });
  v.reg.ng.rev = cap(S, v, 'ng') * (o.share ?? .6);
  v.sd = 5; v.mu = v.d;
  if (o.afShare) v.reg.af = { rev: cap(S, v, 'af') * o.afShare, setup: 0 };
  S.ventures.push(v);
}

export function refreshBoard(S) {
  S.ideas = S.ideas.filter(i => {
    if (i.left > 0 || i.test) return true;
    S.flags['x' + i.key] = S.month;
    if (i.tests.some(t => t !== 'survey') && i.mu >= 62 && S.cash > 2e6)
      judge(S, 'courage', 0, `You had good evidence for ${base(i).name} and let it expire.`);
    return false;
  });
  const n = 3 + (S.floors.includes('lab') ? 1 : 0);
  while (S.ideas.length < n) S.ideas.push(makeIdea(S, { left: 3 + Math.floor(rnd(S) * 3) }));
}
function refreshPool(S) {
  S.pool = [];
  const roles = Object.keys(ROLES), have = r => S.agents.some(a => a.role === r);
  const want = ['research', 'build', 'sell'].filter(r => !have(r));
  for (let k = 0; k < (S.mod.talent ? 3 : 4); k++) {
    const role = want.length ? want.shift() : pick(S, [...roles, 'build', 'sell']);
    S.pool.push(makeAgent(S, role, Math.min(5, 1 + S.mod.talent + Math.floor(rnd(S) * rnd(S) * 3 + rnd(S) * 2.4)), pick(S, Object.keys(TRAITS))));
  }
}

// ---------- reading the state ----------
export const has = (S, f) => S.floors.includes(f);
export const BRANCH_DESKS = 3;
export const desks = S => S.floors.reduce((n, f) => n + FLOORS[f].desks, 0) + S.offices.length * BRANCH_DESKS;
export const live = S => S.ventures.filter(v => v.stage === 'live');
export const byId = (S, id) => S.ventures.find(v => v.id === id) || S.ideas.find(v => v.id === id);
export const fitCurve = d => Math.pow(clamp((d - 20) / 80, 0, 1), 1.12);
export const fit = (v, reg) => reg === 'ng' ? v.d : reg === 'af' ? .35 * v.d + .65 * v.af : .25 * v.d + .75 * v.gl;
// The share a careful person would expect, given how unsure we still are.
export const range = i => [clamp(i.mu - 1.2 * i.sd), clamp(i.mu + 1.2 * i.sd)].map(Math.round);
export const earn = (i, d, mult = 1) => i.P * mult * fitCurve(d) * .95;
export const WORTH = 46; // the demand at which a typical product starts to pay for its own team

const law = S => clamp(S.agents.filter(a => a.role === 'law').reduce((n, a) => n + a.skill * .07, 0) + (has(S, 'legal') ? .6 : 0) + gift(S, 'shield'), 0, .85);
export const legalShield = law;
export const saving = S => Math.min(.25, S.agents.filter(a => a.role === 'money').reduce((n, a) => n + a.skill * .025, 0));

export function agentCost(S, a) {
  const usd = (40 + 42 * a.skill) * (a.trait === 'thrifty' ? .75 : 1) * S.mod.cost * (1 - gift(S, 'cost'));
  const fx = has(S, 'finance') ? BASE_FX + (S.fx - BASE_FX) * .5 : S.fx;
  return usd * fx;
}

// Tastes move on. After two years a product fades, slower when builders keep it excellent.
export const freshness = v => v.age > 24 ? Math.max(.35, 1 - (v.age - 24) * (v.q > 80 ? .008 : .02)) : 1;
export function cap(S, v, reg) {
  const f = fit(v, reg), pr = v.price;
  const p = pr === 'fair' ? 1 : pr === 'low' ? .88 : clamp(.62 + (f - 40) * .015, .5, 1.25);
  const q = .55 + .65 * (v.q / 100), t = .8 + .4 * (S.trust / 100);
  const press = 1 - v.pressure * (pr === 'low' ? .5 : 1);
  return v.P * REGIONS[reg].mult * fitCurve(f) * p * q * t * press * freshness(v) * (1 + gift(S, reg));
}
export const regionRevenue = (S, v, k) => {
  const r = v.reg[k]; if (!r || r.setup > 0) return 0;
  const fx = S.fx / BASE_FX;
  return r.rev * (k === 'ng' ? 1 : k === 'af' ? 1 + .5 * (fx - 1) : fx);
};
export const ventureRevenue = (S, v) => v.stage === 'live' ? Object.keys(v.reg).reduce((n, k) => n + regionRevenue(S, v, k), 0) : 0;
export const monthlyRevenue = S => S.ventures.reduce((n, v) => n + ventureRevenue(S, v), 0);
// Every product past what your rank can handle (three at first) makes all of them dearer to look after.
export const spread = S => 1 + .15 * Math.max(0, live(S).length - roomFor(S));
export function ventureCost(S, v) {
  if (v.stage === 'building') return 100e3 * S.mod.cost;
  const b = base(v), fx = 1 + (b.dollar ? .8 : .2) * (S.fx / BASE_FX - 1) * (has(S, 'finance') ? .5 : 1);
  return Object.keys(v.reg).reduce((n, k) => n + REGIONS[k].fixed * S.mod.cost * spread(S) + regionRevenue(S, v, k) * REGIONS[k].share, 0) * fx * (1 - gift(S, 'prod'));
}
export const ventureTeam = (S, v) => S.agents.filter(a => a.on === v.id);
// What a product adds after its own costs and the agents assigned to it.
export const ventureNet = (S, v) => ventureRevenue(S, v) - ventureCost(S, v) - ventureTeam(S, v).reduce((n, a) => n + agentCost(S, a), 0);

export function costs(S) {
  const agents = S.agents.reduce((n, a) => n + agentCost(S, a), 0);
  const free = S.flags.holiday > S.month ? 0 : 1;
  const rent = S.floors.reduce((n, f) => n + FLOORS[f].rent, 0) * S.mod.cost * free * CITIES[S.hq].rent;
  const offices = S.offices.reduce((n, k) => n + officeKeep(k), 0) * S.mod.cost;
  const fuel = free * S.floors.length * 32e3 * S.mod.diesel * (S.outage ? 2.2 : 1) * (has(S, 'power') ? .5 : 1) * (1 - gift(S, 'fuel'));
  const products = S.ventures.reduce((n, v) => n + (v.stage === 'dropped' ? 0 : ventureCost(S, v)), 0);
  const s = 1 - saving(S);
  const interest = S.debt * rateOf(S);
  return { agents: agents * s, rent: rent * s, fuel: fuel * s, products: products * s, offices: offices * s, interest, pay: PAY[S.pay], total: (agents + rent + fuel + products + offices) * s + interest + PAY[S.pay] };
}
export const rateOf = S => .035 * S.mod.interest * (has(S, 'finance') ? .67 : 1);
export const net = S => monthlyRevenue(S) - costs(S).total;
export const runway = S => { const n = net(S); return n >= 0 ? Infinity : Math.max(0, (S.cash + reserves(S)) / -n); };
export const creditLimit = S => Math.max(0, round(Math.max(2e6, 3 * monthlyRevenue(S)) - S.debt, 1e5));
export const value = S => (S.cash + reserves(S) + property(S) - S.debt + Math.max(0, live(S).reduce((n, v) => n + ventureRevenue(S, v) - ventureCost(S, v), 0)) * 18) * S.own;
export const unit = S => round(Math.max(200e3, .22 * monthlyRevenue(S) + .02 * Math.max(0, S.cash)), 5e4);
export const top = S => live(S).sort((a, b) => ventureRevenue(S, b) - ventureRevenue(S, a))[0];

// ---------- decision record ----------
export function judge(S, kind, good, text) { S.dec.push({ m: S.month, kind, good, text }); }
export const TRAITS_JUDGED = {
  evidence: { name: 'Evidence', ask: 'Did you find out before you spent?' },
  cash: { name: 'Cash care', ask: 'Did you keep enough months in the bank?' },
  courage: { name: 'Courage', ask: 'Did you act when the evidence was good?' },
  letgo: { name: 'Letting go', ask: 'Did you stop what was not working?' },
  ready: { name: 'Handling trouble', ask: 'Did you answer events with a clear head?' },
};
export function decisionScore(S) {
  const by = {};
  for (const k in TRAITS_JUDGED) {
    const d = S.dec.filter(x => x.kind === k);
    by[k] = d.length ? Math.round(100 * d.reduce((n, x) => n + x.good, 0) / d.length) : null;
  }
  const got = Object.values(by).filter(x => x !== null);
  return { by, total: got.length ? Math.round(got.reduce((a, b) => a + b, 0) / got.length) : 0 };
}

// ---------- things the player does. Each returns null, or why it cannot be done. ----------
const spend = (S, n) => { S.cash -= n; };
const short = 'Not enough cash';

export const freeResearchers = S => {
  const busy = S.ideas.filter(i => i.test && TESTS[i.test.kind].needs).length + S.ventures.filter(v => v.study).length;
  return Math.max(0, S.agents.filter(a => a.role === 'research').length - busy);
};
export function testIdea(S, id, kind) {
  const i = S.ideas.find(x => x.id === id), t = TESTS[kind];
  if (!i) return 'That idea has gone';
  if (i.test) return 'Already being tested this month';
  if (S.cash < t.cost) return short;
  if (t.needs && freeResearchers(S) < 1) return 'Needs a free researcher';
  spend(S, t.cost); i.test = { kind }; if (t.needs) tally(S, 'strong'); return null;
}
export function passIdea(S, id) {
  const i = S.ideas.find(x => x.id === id); if (!i) return 'That idea has gone';
  if (i.tests.length) tally(S, 'pass');
  if (i.tests.length) judge(S, 'letgo', i.mu < 52 ? 1 : .3, i.mu < 52 ? `You tested ${base(i).name}, saw weak demand and walked away.` : `You walked away from ${base(i).name} although the evidence looked good.`);
  S.flags['x' + i.key] = S.month;
  S.ideas = S.ideas.filter(x => x !== i); return null;
}
export const buildCost = (i, full) => round((full ? .13 : .1) * i.P + 1e5, 5e4);
export const buildPrice = (S, i, full) => buildCost(i, full) * (S.flags.cheapbuild ? .5 : 1);
export function buildIdea(S, id, full) {
  const i = S.ideas.find(x => x.id === id); if (!i) return 'That idea has gone';
  if (i.test) return 'Wait for the test to finish';
  if (!S.agents.some(a => a.role === 'build')) return 'Hire a builder first';
  const c = buildPrice(S, i, full); if (S.cash < c) return short;
  spend(S, c);
  if (i.eyed) { tally(S, 'snatch'); i.eyed = 0; }
  const strong = i.tests.some(t => t !== 'survey'), [lo, hi] = range(i);
  judge(S, 'evidence', strong ? 1 : i.tests.length ? .35 : 0, strong ? `You built ${base(i).name} after testing it with real customers.`
    : i.tests.length ? `You built ${base(i).name} on a survey alone. Surveys flatter.` : `You built ${base(i).name} without testing it. Demand could have been anywhere from ${lo} to ${hi}.`);
  if (strong && i.mu >= 58) judge(S, 'courage', 1, `You backed ${base(i).name} once the evidence was good.`);
  if (strong && i.mu < 42) judge(S, 'evidence', 0, `Your own test of ${base(i).name} said few people wanted it, and you built it anyway.`);
  Object.assign(i, { stage: 'building', full: !!full, q: full ? 62 : 40, price: 'fair', done: 0, need: Math.round(i.work * (full ? 1 : .6)), pressure: 0, age: 0, bad: 0, spent: c, reg: { ng: { rev: 0 } } });
  S.ideas = S.ideas.filter(x => x !== i); S.ventures.push(i); autoAssign(S); return null;
}
export function dropVenture(S, id) {
  const v = S.ventures.find(x => x.id === id); if (!v || v.stage === 'dropped') return 'Already closed';
  const n = ventureNet(S, v), growing = v.stage === 'live' && v.age < 4;
  if (v.stage === 'live') {
    judge(S, 'letgo', n < 0 && !growing ? 1 : n < 0 ? .6 : .1, n < 0 ? `You closed ${base(v).name} when it was losing money.` : `You closed ${base(v).name} while it was paying its way.`);
    S.trust = clamp(S.trust - 3);
  } else judge(S, 'letgo', v.mu < 50 ? 1 : .4, `You stopped building ${base(v).name}.`);
  v.stage = 'dropped'; v.study = null;
  for (const a of S.agents) if (a.on === id) a.on = null;
  S.flags['x' + v.key] = S.month; autoAssign(S); return null;
}
export function setPrice(S, id, p) { const v = byId(S, id); if (v && PRICES[p]) v.price = p; return null; }
export const pushCost = (S, v) => round(Math.max(250e3, ventureRevenue(S, v) * .35) * (1 - gift(S, 'push')), 5e4);
export function pushSales(S, id) {
  const v = byId(S, id), c = pushCost(S, v);
  if (v.stage !== 'live') return 'Launch it first'; if (v.pushed) return 'One campaign a month'; if (S.cash < c) return short;
  spend(S, c); v.pushed = true; return null;
}
export function study(S, id, reg) {
  const v = byId(S, id); if (S.cash < STUDY_COST) return short;
  if (v.study) return 'Study already running'; if (freeResearchers(S) < 1) return 'Needs a free researcher';
  spend(S, STUDY_COST); v.study = reg; return null;
}
export const borderCost = (S, reg) => REGIONS[reg].cost * S.mod.border * (1 - gift(S, 'border'));
export function expandBlock(S, v, reg) {
  const R = REGIONS[reg];
  if (v.reg[reg]) return 'Already there';
  if (!has(S, R.floor)) return `Build the ${FLOORS[R.floor].name} first`;
  if (reg === 'gl' && !(v.reg.af && v.reg.af.setup === 0)) return 'Prove it across Africa first';
  if (v.reg.ng.rev < .35 * cap(S, v, 'ng')) return 'Win more customers in Nigeria first';
  return S.cash < borderCost(S, reg) ? short : null;
}
export function expand(S, id, reg) {
  const v = byId(S, id), no = expandBlock(S, v, reg); if (no) return no;
  spend(S, borderCost(S, reg)); v.reg[reg] = { rev: 0, setup: REGIONS[reg].months };
  const k = v.know[reg];
  judge(S, 'evidence', k === undefined ? .15 : 1, k === undefined ? `You took ${base(v).name} into a new market without studying it.` : `You studied the new market before taking ${base(v).name} there.`);
  if (k >= 55) judge(S, 'courage', 1, `You expanded ${base(v).name} when the study looked good.`);
  return null;
}
export function hire(S, id) {
  const a = S.pool.find(x => x.id === id); if (!a) return 'Already hired';
  if (S.agents.length >= desks(S)) return 'No free desk. Add a floor.';
  const c = agentCost(S, a); if (S.cash < c) return short;
  spend(S, c); S.pool = S.pool.filter(x => x !== a); S.agents.push(a); autoAssign(S); return null;
}
export function fire(S, id) { S.agents = S.agents.filter(a => a.id !== id); return null; }
export const trainCost = (S, a) => round(agentCost(S, a) * 2.2 * (S.built.includes('school') ? .5 : 1), 1e4);
export function train(S, id) {
  const a = S.agents.find(x => x.id === id); if (a.skill >= 5) return 'Already at the top';
  if (a.trained === S.month) return 'One upgrade a month'; const c = trainCost(S, a); if (S.cash < c) return short;
  spend(S, c); a.skill++; a.trained = S.month; return null;
}
export function assign(S, aid, vid) { const a = S.agents.find(x => x.id === aid); if (a) a.on = vid || null; return null; }
export function autoAssign(S) {
  // A product under construction with nobody on it borrows a builder from a finished one.
  for (const v of S.ventures) if (v.stage === 'building' && !ventureTeam(S, v).some(a => a.role === 'build')) {
    const a = S.agents.filter(a => a.role === 'build' && byId(S, a.on)?.stage !== 'building').sort((x, y) => !!x.on - !!y.on || y.skill - x.skill)[0];
    if (a) a.on = v.id;
  }
  for (const a of S.agents) {
    if (a.on && !S.ventures.some(v => v.id === a.on && v.stage !== 'dropped')) a.on = null;
    if (a.on || !['build', 'sell'].includes(a.role)) continue;
    const c = S.ventures.filter(v => v.stage !== 'dropped' && (a.role === 'build' || v.stage === 'live'));
    c.sort((x, y) => (a.role === 'build' ? (y.stage === 'building') - (x.stage === 'building') : 0)
      || ventureTeam(S, x).filter(b => b.role === a.role).length - ventureTeam(S, y).filter(b => b.role === a.role).length || y.mu * y.P - x.mu * x.P);
    if (c[0]) a.on = c[0].id;
  }
}
export function buyFloor(S, f) {
  if (has(S, f)) return 'Already built'; if (f === 'global' && !has(S, 'africa')) return 'Build the Africa desk first'; if (rankFor(S, f)) return rankFor(S, f);
  if (S.cash < FLOORS[f].cost) return short;
  spend(S, FLOORS[f].cost); S.floors.push(f);
  if (runway(S) < 3) judge(S, 'cash', .1, `You added the ${FLOORS[f].name} with under three months of cash left.`);
  if (f === 'lab') refreshBoard(S); return null;
}
export function borrow(S, n) { n = Math.min(n, creditLimit(S)); if (n <= 0) return 'The bank will not lend more'; S.debt += n; S.cash += n; return null; }
export function save(S, n) { n = Math.min(n, S.cash); if (n <= 0) return short; S.cash -= n; S.bills += n; return null; }
export function unsave(S, n) { n = Math.min(n, S.bills); if (n <= 0) return 'Nothing saved'; S.bills -= n; S.cash += n; return null; }
export function buyUsd(S, n) { n = Math.min(n, S.cash); if (n <= 0) return short; S.cash -= n; S.usd += n * (1 - DOLLAR_FEE) / S.fx; return null; }
export function sellUsd(S, n) { n = Math.min(n, S.usd * S.fx); if (n <= 1) return 'No dollars held'; S.usd = Math.max(0, S.usd - n / S.fx); S.cash += n; return null; }
export function buyFund(S, n) { n = Math.min(n, S.cash); if (n <= 0) return short; S.cash -= n; S.fund += n; return null; }
export function sellFund(S, n) { n = Math.min(n, S.fund); if (n <= 1) return 'Nothing invested'; S.fund -= n; S.cash += n; return null; }
export const reserves = S => S.bills + S.usd * S.fx + S.fund;
export function setPay(S, n) { S.pay = n; return null; }
export function startLandmark(S, k) {
  if (S.built.includes(k)) return 'Already built'; if (rankFor(S, 'mark')) return rankFor(S, 'mark'); if (S.project) return 'One landmark at a time'; if (S.cash < LANDMARKS[k].cost) return short;
  spend(S, LANDMARKS[k].cost); S.project = { k, left: LANDMARKS[k].months }; return null;
}
export function repay(S, n) { n = Math.min(n, S.debt, S.cash); if (n <= 0) return S.debt ? short : 'Nothing owed'; S.debt -= n; S.cash -= n; return null; }

// ---------- events ----------
export const eventOf = S => S.event && EVENTS[S.event.id];
export function eventCtx(S) {
  const c = S.event.ctx || {};
  return { v: S.ventures.find(v => v.id === c.v && v.stage !== 'dropped') || top(S), a: S.agents.find(a => a.id === c.a) || S.agents[0], u: c.u || unit(S), h: S.mod.harm, shield: 1 - law(S) };
}
export function raise(S, id) {
  const e = EVENTS[id]; if (!e || (e.when && !e.when(S))) return false;
  const v = e.about ? e.about(S) : top(S);
  const order = e.choices.map((c, i) => [rnd(S), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); // so the sound answer is not always in the same place
  S.event = { id, order, ctx: { v: v?.id, a: S.agents.length ? pick(S, S.agents).id : null, u: unit(S) } };
  S.seen[id] = S.month; return true;
}
export const choiceCost = (S, c) => c.cost ? round(c.cost(S, eventCtx(S)), 1e4) : 0;
export function choose(S, n) {
  const e = eventOf(S), c = e.choices[n], x = eventCtx(S), cost = choiceCost(S, c);
  if (c.when && !c.when(S, x)) return null; if (cost && cost > S.cash) return null;
  S.cash -= cost;
  const out = c.f(S, x) || '';
  if (c.q !== undefined) { const q = typeof c.q === 'function' ? c.q(S, x) : c.q; judge(S, 'ready', q, `${typeof e.title === 'function' ? e.title(S, x) : e.title}: ${c.t.replace(/\.$/, '')}.`); }
  S.trust = clamp(S.trust); S.event = null;
  if (S.pending.length || S.deal) return { text: out, play: true };
  while (!S.event && S.queue.length && !S.over) raise(S, S.queue.shift());
  return { text: out };
}
function drawEvent(S) {
  const sc = S.scripted[S.month];
  if (sc) for (const id of [].concat(sc)) S.queue.push(id);
  if (!S.queue.length && rnd(S) < .5 * S.mod.rate && S.month > 2) {
    const c = Object.entries(EVENTS).filter(([id, e]) => e.w && (e.tier || 1) <= S.tier && (!S.seen[id] || S.month - S.seen[id] > (S.often.includes(id) ? 4 : e.gap || 11)) && (!e.when || e.when(S)));
    const w = ([id, e]) => e.w * (S.often.includes(id) ? 4 : 1) * (S.seen[id] ? .4 : 1); // what you have already seen comes up less
    let t = rnd(S) * c.reduce((n, x) => n + w(x), 0);
    for (const x of c) if ((t -= w(x)) < 0) { S.queue.push(x[0]); break; }
  }
  while (!S.event && S.queue.length) raise(S, S.queue.shift());
}

// ---------- the month ----------
const eff = (a, kind) => (a.skill * .9 + 1.8) * (a.trait === 'quick' ? 1.25 : a.trait === 'careful' ? .85 : 1);

export function endMonth(S) {
  if (S.over || S.event || S.pending.length || S.draft || S.deal) return null;
  const news = [], say = (t, tone = '', id) => news.push({ t, tone, id });
  const slow = (S.outage ? (has(S, 'power') ? .95 : .5) : 1) * (S.flags.moved === S.month ? .7 : 1);
  const sharp = S.mod.noise * (has(S, 'lab') ? .67 : 1) * (1 - gift(S, 'sharp'));

  // Tests report back
  const team = S.agents.filter(a => a.role === 'research').sort((a, b) => b.skill - a.skill);
  let rI = 0;
  for (const i of S.ideas) {
    i.left--;
    if (!i.test) continue;
    const t = TESTS[i.test.kind], who = t.needs ? team[rI++ % team.length] : null;
    const sd = Math.max(2.5, (t.sd - (who ? who.skill * .8 : 0)) * sharp * (i.test.ear === undefined ? 1 : 1.3 - .65 * i.test.ear));
    const seen = clamp(i.d + t.bias + gauss(S) * sd, 2, 98);
    const w = 1 / (sd * sd), w0 = 1 / (i.sd * i.sd), old = i.mu;
    i.mu = (i.mu * w0 + seen * w) / (w0 + w); i.sd = Math.sqrt(1 / (w0 + w));
    i.tests.push(i.test.kind); i.left = Math.max(i.left, 3);
    if (i.test.kind === 'pilot') i.head = true; i.fresh = S.month;
    i.test = null; const [lo, hi] = range(i);
    say(`${base(i).name}: ${t.name.toLowerCase()} puts demand at ${lo} to ${hi}${i.mu < old - 6 ? ', lower than the pitch' : i.mu > old + 6 ? ', higher than the pitch' : ''}.`, i.mu >= 58 ? 'good' : i.mu < WORTH ? 'bad' : '', i.id);
  }

  // Products
  for (const v of S.ventures) {
    if (v.stage === 'dropped') continue;
    const crew = ventureTeam(S, v), b = base(v);
    const work = crew.filter(a => a.role === 'build').reduce((n, a) => n + eff(a), 0) * slow;
    if (v.study) {
      const who = team[0], reg = v.study;
      v.know[reg] = Math.round(clamp(fit(v, reg) + gauss(S) * Math.max(2, 9 - (who?.skill || 0)) * sharp, 2, 98)); v.study = null;
      say(`The market study for ${b.name} puts demand ${reg === 'af' ? 'across Africa' : 'worldwide'} near ${v.know[reg]}.`, v.know[reg] >= 55 ? 'good' : 'bad', v.id);
    }
    if (v.stage === 'building') {
      v.done += work * (1 + gift(S, 'build'));
      for (const a of crew) if (a.role === 'build') v.q += (a.trait === 'quick' ? -2.5 : a.trait === 'careful' ? 3 : 0) + (a.skill - 2) * .8;
      v.spent += ventureCost(S, v);
      if (!work) say(`${b.name} is waiting for a builder.`, 'bad', v.id);
      if (v.done >= v.need) {
        v.stage = 'live'; v.q = clamp(v.q, 20, 92); v.age = 0;
        S.pending.push({ t: 'launch', v: v.id, reg: 'ng' }); say(`${b.name} is finished and ready for its first customers.`, 'good', v.id);
        for (const a of S.agents) if (a.role === 'sell' && !a.on) a.on = v.id;
      }
      continue;
    }
    v.age++;
    v.q = clamp(v.q + (work ? Math.min(4, work * .45) * (1 - v.q / 105) : -2) + (b.power && S.outage && !has(S, 'power') ? -3 : 0), 10, 96);
    v.pressure = Math.max(0, v.pressure - .025);
    const sell = crew.filter(a => a.role === 'sell').reduce((n, a) => n + eff(a), 0);
    const on = Object.keys(v.reg).filter(k => !v.reg[k].setup).length;
    let rate = (.03 + sell * .055) * (has(S, 'sales') ? 1.3 : 1) * (S.built.includes('cable') ? 1.25 : 1) * (S.unpaid > 8 ? .93 : 1) * S.mod.growth * (1 + gift(S, 'growth')) * (v.price === 'low' ? 1.4 : v.price === 'high' ? .85 : 1) * slow / (1 + .35 * (on - 1));
    rate = Math.min(.6, rate + (v.pushed ? .14 : 0)); v.pushed = false;
    for (const k in v.reg) {
      const r = v.reg[k];
      if (r.setup > 0) { if (--r.setup === 0) { say(`${b.name} is open for business ${k === 'af' ? 'across Africa' : 'worldwide'}.`, 'good', v.id); S.pending.push({ t: 'launch', v: v.id, reg: k }); if (k === 'gl') S.best = 'gl'; else if (S.best === 'ng') S.best = 'af'; } continue; }
      const c = cap(S, v, k); r.rev += (c - r.rev) * (c > r.rev ? rate : .3);
    }
    const n = ventureNet(S, v);
    if (n < 0 && v.age >= 5) {
      v.bad++;
      if (v.bad === 3) say(`${b.name} has lost money three months running. Fix it or let it go.`, 'bad', v.id);
      if (v.bad % 4 === 0) judge(S, 'letgo', 0, `You kept ${b.name} going after ${v.bad} losing months.`);
    } else v.bad = 0;
  }

  // Money
  const rev = monthlyRevenue(S), c = costs(S);
  S.cash += rev - c.total; S.lastNet = rev - c.total;
  const months = runway(S);
  judge(S, 'cash', months >= 5 ? 1 : months >= 3 ? .6 : months >= 1.5 ? .25 : 0, months < 3 ? `You ended the month with ${months.toFixed(1)} months of cash left.` : '');

  // The world moves
  if (S.outage && --S.outage === 0) say('The power is back.', 'good');
  S.drift *= .7; S.fx = clamp(S.fx * (1 + S.drift + S.slide + (gauss(S) * .013 + .003) * S.mod.fxVol), 900, 4200);
  if (Math.abs(S.fx - 1500) > 1) S.fx += (1550 - S.fx) * .01;
  S.trust = clamp(S.trust + (55 - S.trust) * .02 + (has(S, 'garden') ? 1.5 : 0) + gift(S, 'trust') + S.agents.filter(a => a.trait === 'charming').length * .3
    + live(S).reduce((n, v) => n + (v.q - 50) / 90, 0));
  S.rival = clamp(S.rival + .9 * S.mod.rival, 0, 100);
  rexMonth(S, say);
  S.hist.push({ m: S.month, cash: S.cash, rev, cost: c.total, value: value(S) });

  S.bills *= 1 + BILL_RATE;
  const luck = clamp(.022 + gauss(S) * .13 * Math.min(1.5, S.mod.fxVol), -.45, .5); S.fundLast = luck; S.fund *= 1 + luck;
  if (S.fund > 1e5 && Math.abs(luck) > .15) say(`Your startup investments ${luck > 0 ? 'rose' : 'fell'} ${Math.round(Math.abs(luck) * 100)}%.`, luck > 0 ? 'good' : 'bad');
  S.purse += PAY[S.pay]; if (S.mode === 'free') S.unpaid = S.pay ? 0 : S.unpaid + 1;
  if (S.unpaid === 9) say('You have not paid yourself for nine months, and it is starting to show. Sales slow a little.', 'bad');
  if (S.project && --S.project.left <= 0) {
    const l = LANDMARKS[S.project.k]; S.built.push(S.project.k); S.trust = clamp(S.trust + l.trust); S.project = null;
    say(`${l.name} is finished. ${l.does}`, 'good');
  }
  if (S.built.includes('clinic')) S.trust = Math.max(60, S.trust);
  if (S.cash < 0 && reserves(S) > 0) { // savings are used before anyone panics
    const a = Math.min(S.bills, -S.cash); S.bills -= a; S.cash += a;
    if (S.cash < 0) sellUsd(S, -S.cash);
    if (S.cash < 0) sellFund(S, -S.cash);
    say('Your savings covered this month\u2019s bills.', 'bad');
    if (S.cash > -1) S.cash = Math.max(0, S.cash);
  }
  if (S.cash < 0) {
    if (S.noRescue || S.flags.rescued) S.over = { won: false, why: 'cash' };
    else { S.flags.rescued = 1; S.queue.unshift('rescue'); }
  }
  const report = { m: S.month, rev, cost: c, net: rev - c.total, cash: S.cash, news };
  S.month++;
  if (!S.over) { refreshBoard(S); refreshPool(S); checkMissions(S, say); climb(S, say); drawEvent(S); }
  S.report = report; return report;
}

// ---------- the empire (free play only) ----------
export const empire = S => S.mode === 'free';
// What your cities give you. The headquarters counts in full, a branch counts half.
export function gift(S, k) { if (!empire(S)) return 0; let n = CITIES[S.hq].gift[k] || 0; for (const o of S.offices) n += (CITIES[o].gift[k] || 0) / 2; return Math.min(.6, n); }
const citySize = S => empire(S) ? CITIES[S.hq].size : 1;
const roomFor = S => empire(S) ? ROOM[S.rank] : 3;
const RESALE = .6;
export const officePrice = k => CITIES[k].cost * .5;
export const officeKeep = k => Math.max(80e3, CITIES[k].cost * .012);
export const officeSale = k => CITIES[k].home ? 0 : officePrice(k) * RESALE; // the first office belongs to Mama Tola
const property = S => S.offices.reduce((n, k) => n + officeSale(k), 0) + (CITIES[S.hq].home ? 0 : CITIES[S.hq].cost * RESALE);
export const movePrice = (S, k) => S.offices.includes(k) ? CITIES[k].cost * .5 : CITIES[k].cost;
export const cityLocked = (S, k) => { const r = STAGE_RANK[CITIES[k].stage]; return S.rank < r ? `Opens when you are ${RANKS[r].name}` : null; };
// Floors and landmarks that wait for a rank. Returns why not, or null.
export function rankFor(S, what) { const r = { africa: 2, global: 4, mark: 4 }[what]; return empire(S) && r && S.rank < r ? `Opens when you are ${RANKS[r].name}` : null; }
export function moveTo(S, k, keep) {
  if (!empire(S)) return 'Not in the story'; if (S.hq === k) return 'You are already there'; const no = cityLocked(S, k); if (no) return no;
  if (S.flags.moved === S.month) return 'One move a month'; const c = movePrice(S, k); if (S.cash < c) return short;
  const old = S.hq; spend(S, c); S.offices = S.offices.filter(o => o !== k);
  if (keep) S.offices.push(old); else if (!CITIES[old].home) S.cash += CITIES[old].cost * RESALE;
  S.hq = k; S.flags.moved = S.month; tally(S, 'moves'); const left = runway(S);
  judge(S, 'cash', left < 3 ? .1 : 1, left < 3 ? `You moved to ${CITIES[k].short} with under three months of cash left.` : `You moved to ${CITIES[k].short} with money to spare.`);
  return null;
}
export function openOffice(S, k) {
  if (!empire(S)) return 'Not in the story'; if (S.rank < 1) return `Opens when you are ${RANKS[1].name}`;
  if (S.hq === k || S.offices.includes(k)) return 'You are already there'; const no = cityLocked(S, k); if (no) return no;
  if (S.cash < officePrice(k)) return short; spend(S, officePrice(k)); S.offices.push(k); tally(S, 'offices'); return null;
}
export function sellOffice(S, k) {
  if (!S.offices.includes(k)) return 'You have no branch there'; if (S.agents.length > desks(S) - BRANCH_DESKS) return 'Your agents need those desks';
  S.offices = S.offices.filter(o => o !== k); S.cash += officeSale(k); return null;
}
export const paying = S => live(S).filter(v => ventureNet(S, v) > 0).length;
export function rankNeeds(S) {
  const r = RANKS[S.rank + 1]; if (!r) return []; const o = [{ t: 'Net worth', have: Math.max(0, value(S)), want: r.worth, money: 1 }, { t: r.biz > 1 ? `${r.biz} businesses making money` : 'A business making money', have: Math.min(paying(S), r.biz), want: r.biz }];
  if (r.cities > 1) o.push({ t: `Offices in ${r.cities} cities`, have: Math.min(1 + S.offices.length, r.cities), want: r.cities });
  if (r.world) o.push({ t: 'Headquarters outside Africa', have: CITIES[S.hq].stage === 3 ? 1 : 0, want: 1 });
  return o;
}
export function richList(S) {
  const o = RICH.map(([name, trade, w]) => ({ name, trade, worth: w * Math.pow(1.004, S.month) })); o.push({ name: 'Rex Cole', trade: 'Apex', worth: Math.max(1e7, S.rex.rev * 20) }, { you: true, name: 'You', trade: RANKS[S.rank].name, worth: Math.max(0, value(S)) });
  return o.sort((a, b) => b.worth - a.worth);
}
function climb(S, say) {
  if (!empire(S)) return;
  if (S.rank < RANKS.length - 1 && rankNeeds(S).every(n => n.have >= n.want)) { S.rank++; S.up = S.rank; say(`You are now ${RANKS[S.rank].name}.`, 'good'); }
  const l = richList(S), at = l.findIndex(x => x.you), was = S.flags.rich ?? at; S.flags.rich = Math.min(at, was);
  if (at < was) say(`You passed ${l[at + 1].name} on the rich list. You are number ${at + 1}.`, 'good');
}

// ---------- Apex ----------
function rexMonth(S, say) {
  const quiet = S.tier < 3 || S.flags.truce > S.month;
  for (const i of S.ideas.filter(i => i.eyed)) {
    if (quiet || i.held) { i.eyed = 0; continue; }
    if (i.fresh === S.month) continue; // you were testing it, so you get one more month
    S.ideas = S.ideas.filter(x => x !== i); S.rex.took.push({ key: i.key, i, m: S.month }); S.flags['x' + i.key] = S.month;
    say(`Apex took ${base(i).name} before you did.`, 'bad');
  }
  let goal = S.rival * 5e4;
  for (const t of S.rex.took) { const age = S.month - t.m; if (age > 3) goal += t.i.P * fitCurve(t.i.d) * .7; if (age === 4) say(t.i.d < 45 ? `Apex launched ${base(t).name}. Nobody came. You had a lucky escape.` : `Apex launched ${base(t).name}, and it is doing well.`, t.i.d < 45 ? 'good' : 'bad'); }
  goal *= 1 + S.month * .02 * S.mod.rival; S.rex.rev += (goal - S.rex.rev) * .2;
  if (!quiet && rnd(S) < .16 + S.rival * .004) {
    const i = S.ideas.filter(i => !i.held && !i.test && i.left > 1).sort((a, b) => b.mu * b.P - a.mu * a.P)[0];
    if (i) { i.eyed = 1; say(`Apex has its eye on ${base(i).name}. Build it or test it this month, or lose it.`, 'bad', i.id); }
  }
}

// ---------- favour cards and missions ----------
export function drawCard(S, not = []) { const k = Object.keys(CARDS).filter(k => !not.includes(k) && !S.hand.includes(k) && (k !== 'spy' || S.rex.took.length) && (S.tier > 2 || !['truce', 'spy'].includes(k))); return pick(S, k); }
export function offerCards(S, from) { const o = []; for (let i = 0; i < 3; i++) o.push(drawCard(S, o)); S.draft = { from, o }; }
export function takeCard(S, k) { if (k) { if (S.hand.length >= HAND) return 'Your hand is full. Use one first.'; S.hand.push(k); } else S.cash += Math.max(4e5, unit(S) * .6); S.draft = null; return null; }
export function playCard(S, k, id) {
  if (!S.hand.includes(k) || !playable(S, k)) return 'Not right now';
  const c = CARDS[k], list = targets(S, k), t = list?.find(x => x.id === id); if (list && !t) return 'Choose what to use it on';
  c.f(S, t); S.hand.splice(S.hand.indexOf(k), 1); if (S.flags.refill) { S.flags.refill = 0; refreshBoard(S); } tally(S, 'cards'); return null;
}
export function newMissions(S) {
  if (S.mode === 'story' && !S.ch) return;
  while (S.missions.length < 2) {
    const k = Object.keys(MISSIONS).filter(k => !S.missions.some(m => m.k === k) && !(S.flags['m' + k] > S.month - 8) && (!MISSIONS[k].when || MISSIONS[k].when(S))); if (!k.length) return;
    const id = pick(S, k), M = MISSIONS[id]; S.missions.push({ k: id, left: 7, from: M.start ? M.start(S) : 0, goal: M.goal ? M.goal(S) : 0 }); S.flags['m' + id] = S.month;
  }
}
function checkMissions(S, say) {
  const won = S.missions.find(m => MISSIONS[m.k].at(S, m) >= MISSIONS[m.k].n);
  for (const m of S.missions) m.left--;
  if (won) { tally(S, 'missions'); offerCards(S, won.k); S.draft.m = won; }
  S.missions = S.missions.filter(m => m !== won && m.left > 0); newMissions(S);
}

// ---------- things the player plays ----------
// Launch day. Turn people over one at a time. The third fault closes the doors.
export function launchDeck(S, p) {
  const v = byId(S, p.v), faults = clamp((v.q < 45 ? 6 : v.q < 60 ? 5 : v.q < 78 ? 4 : 3) - (S.flags.calm ? 1 : 0), 2, 6), d = [];
  for (let i = 0; i < 9; i++) d.push(3 + Math.floor(rnd(S) * 6)); for (let i = 0; i < faults; i++) d.push(0);
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return { cards: d, faults };
}
export const LAUNCH = { quiet: 8, big: 25, full: 36 };
export function finishLaunch(S, points) { // points: what was won, or null for a crash
  const p = S.pending.shift(), v = byId(S, p.v), r = v?.reg[p.reg]; tally(S, 'launch'); if (!r) return;
  const share = points === null ? 0 : Math.min(45, points + (v.head && p.reg === 'ng' ? 6 : 0)) / 100; r.rev = cap(S, v, p.reg) * share;
  if (points === null) { tally(S, 'crash'); S.trust = clamp(S.trust - 4); v.q = clamp(v.q - 4); } else { if (points >= LAUNCH.big) { tally(S, 'crowd'); S.trust = clamp(S.trust + 2); } if (points >= LAUNCH.full) tally(S, 'full'); }
}
// Interview. Five people talk. How many truly have the problem depends on the real demand.
export function talkSheet(S, i) {
  const used = new Set(), o = []; const real = clamp(.08 + i.d / 100 * .85, .1, .9);
  for (let n = 0; n < 5; n++) { const t = rnd(S) < real ? 1 : 0, l = SAYINGS.map((s, k) => [s, k]).filter(([s, k]) => s[0] === t && !used.has(k)), [s, k] = pick(S, l); used.add(k); o.push({ t: s[1], real: !!t }); }
  return o;
}
export function finishTalk(S, id, right) { const i = S.ideas.find(x => x.id === id); if (i?.test) i.test.ear = right / 5; if (right >= 4) tally(S, 'sharp'); if (right === 5) tally(S, 'perfect'); }
export function finishLights(S, score) { S.pending.shift(); S.outage = score >= .75 ? 0 : score >= .4 ? 1 : 2; if (!S.outage) { tally(S, 'lights'); S.trust = clamp(S.trust + 3); } return S.outage; }
// Haggling. They have a limit you cannot see, but you can read them.
export function openDeal(S, kind, offer, vid) { S.deal = { kind, offer, v: vid, up: 0, limit: .06 + rnd(S) * .6 + (S.flags.haggler ? .15 : 0), n: 0, said: 0 }; }
export function pushDeal(S, hard) {
  const d = S.deal; d.n++; d.up += hard ? .2 : .09;
  if (d.up > d.limit && rnd(S) < (hard ? .85 : .55)) { d.gone = true; return 'gone'; }
  const gap = d.limit - d.up; d.said = gap > .3 ? 0 : gap > .14 ? 1 : gap > 0 ? 2 : 3; return d.said;
}
export function closeDeal(S, take) {
  const d = S.deal; S.deal = null; if (!take || d.gone) return 0; const n = d.offer * (1 + d.up); S.cash += n;
  if (d.up > 0) tally(S, 'deal'); if (d.up >= .4) tally(S, 'hard');
  if (d.kind === 'invest') S.own *= .85; if (d.kind === 'client') { const v = byId(S, d.v); if (v) v.q = clamp(v.q - 12); }
  return n;
}
// For simulated players and for anyone who would rather not play these parts.
export function settleQuietly(S) {
  while (S.pending.length) S.pending[0].t === 'launch' ? finishLaunch(S, LAUNCH.quiet) : finishLights(S, .5);
  S.up = 0; if (S.deal) closeDeal(S, true); if (S.draft) takeCard(S, S.hand.length < HAND ? S.draft.o[0] : null);
}
