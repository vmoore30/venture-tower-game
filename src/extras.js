// What keeps one run different from the next: favour cards, missions, seasons, founders and trophies.
import { clamp, live, byId, base, monthlyRevenue, runway, net, value, ventureNet, cap, unit, has, desks, rnd } from './engine.js';
import { CITIES } from './empire.js';

// ---------- favour cards: one use each, up to four in hand ----------
// on: what the card is played on. can: whether it would do anything now.
const building = S => S.ventures.filter(v => v.stage === 'building');
export const CARDS = {
  night: { name: 'Night shift', icon: 'spanner', does: 'A product being built leaps ahead by six units.', on: 'building', f: (S, v) => { v.done += 6; } },
  gossip: { name: 'Market gossip', icon: 'mic', does: 'Learn the true demand for one idea.', on: 'idea', f: (S, i) => { i.mu = i.d; i.sd = 2.5; i.tests.push('gossip'); } },
  queue: { name: 'Queue outside', icon: 'team', does: 'A live product wins a third of the customers it is missing.', on: 'live', f: (S, v) => { for (const k in v.reg) if (!v.reg[k].setup) v.reg[k].rev += Math.max(0, cap(S, v, k) - v.reg[k].rev) * .33; } },
  board: { name: 'Fresh board', icon: 'idea', does: 'Swap every idea on your board for new ones, now.', on: null, f: S => { for (const i of S.ideas) S.flags['x' + i.key] = S.month; S.ideas = []; S.flags.refill = 1; } },
  hold: { name: 'Keep it warm', icon: 'lock', does: 'One idea waits six more months, and Apex cannot take it.', on: 'idea', f: (S, i) => { i.left += 6; i.held = 1; i.eyed = 0; } },
  truce: { name: 'Truce', icon: 'heart', does: 'Rex leaves you alone for five months, and all rival pressure lifts.', on: null, f: S => { S.flags.truce = S.month + 5; for (const v of S.ventures) v.pressure = 0; for (const i of S.ideas) i.eyed = 0; } },
  grant: { name: 'Small grant', icon: 'coins', does: S => 'Free money, no forms. Well, one form.', on: null, f: S => { S.cash += Math.max(1e6, unit(S) * 1.6); } },
  master: { name: 'Masterclass', icon: 'hat', does: 'One agent gains a skill level.', on: 'agent', f: (S, a) => { a.skill = Math.min(5, a.skill + 1); } },
  front: { name: 'Front page', icon: 'bell', does: 'Public trust jumps by twelve.', on: null, f: S => { S.trust = clamp(S.trust + 12); } },
  rate: { name: 'The old rate', icon: 'money', does: 'The dollar returns to ₦1,500 today.', on: null, can: S => S.fx > 1530, f: S => { S.fx = 1500; S.drift = 0; } },
  genius: { name: 'Stroke of genius', icon: 'sun', does: 'Improve an idea itself. Its true demand rises by twelve.', on: 'idea', f: (S, i) => { i.d = Math.min(97, i.d + 12); i.mu = Math.min(97, i.mu + 12); } },
  holiday: { name: 'Rent holiday', icon: 'door', does: 'No rent and no fuel bills for three months.', on: null, f: S => { S.flags.holiday = S.month + 3; } },
  polish: { name: 'Polish', icon: 'star', does: 'A live product gains twenty quality.', on: 'live', f: (S, v) => { v.q = clamp(v.q + 20); } },
  forgive: { name: 'Lost paperwork', icon: 'leaf', does: 'A third of what you owe the bank quietly disappears.', on: null, can: S => S.debt > 0, f: S => { S.debt *= .67; } },
  away: { name: 'Make it go away', icon: 'cross', does: 'Play it when trouble arrives. The trouble leaves.', on: 'event', f: S => { S.event = null; } },
  spy: { name: 'A friend at Apex', icon: 'gate', does: 'Take back the best idea Apex has taken from you.', on: null, can: S => S.rex.took.some(t => !S.ideas.some(i => i.key === t.key) && !S.ventures.some(v => v.key === t.key)), f: S => { const t = [...S.rex.took].sort((a, b) => b.i.d * b.i.P - a.i.d * a.i.P).find(t => !S.ideas.some(i => i.key === t.key) && !S.ventures.some(v => v.key === t.key)); S.rex.took = S.rex.took.filter(x => x !== t); S.ideas.unshift({ ...t.i, left: 6, held: 1, eyed: 0, test: null }); } },
};
export const HAND = 4;
export const targets = (S, k) => ({ building: building(S), idea: S.ideas.filter(i => !i.test), live: live(S), agent: S.agents.filter(a => a.skill < 5) })[CARDS[k].on];
export function playable(S, k) { const c = CARDS[k]; if (c.on === 'event') return !!S.event && S.event.id !== 'rescue'; if (S.event) return false; if (c.can && !c.can(S)) return false; return !c.on || targets(S, k).length > 0; }

// ---------- missions: two at a time, each pays with a pick of three cards ----------
// start remembers where you were, so only what you do from now on counts.
const count = (k, n, t) => ({ t, n, start: S => S.stat[k] || 0, at: (S, m) => (S.stat[k] || 0) - m.from });
const big = x => Math.max(5e5, Math.round(x / 5e5) * 5e5), nm = n => '₦' + (n / 1e6).toFixed(1).replace('.0', '') + 'm';
export const MISSIONS = {
  listen: count('strong', 2, 'Interview or pilot two ideas'),
  sharp: count('sharp', 1, 'Spot at least four of five in an interview'),
  launch: count('launch', 1, 'Launch a product'),
  crowd: count('crowd', 1, 'Win a big crowd on a launch day'),
  walk: count('pass', 1, 'Test an idea, then walk away from it'),
  deal: count('deal', 1, 'Push someone up in a haggle, and close it'),
  snatch: { t: 'Build an idea Apex has its eye on', n: 1, when: S => S.tier > 2, start: S => S.stat.snatch || 0, at: (S, m) => (S.stat.snatch || 0) - m.from },
  team: { t: 'Have an agent at skill 4', n: 1, when: S => !S.agents.some(a => a.skill >= 4), at: S => S.agents.some(a => a.skill >= 4) ? 1 : 0 },
  floor: { t: 'Add a floor', n: 1, when: S => S.floors.length < 8 && S.cash > 3e6, start: S => S.floors.length, at: (S, m) => S.floors.length - m.from },
  quality: { t: 'Get a product to quality 75', n: 1, when: S => live(S).length && !live(S).some(v => v.q >= 75), at: S => live(S).some(v => v.q >= 75) ? 1 : 0 },
  premium: { t: 'Make money on a product at a high price', n: 1, when: S => live(S).length && !live(S).some(v => v.price === 'high'), at: S => live(S).some(v => v.price === 'high' && ventureNet(S, v) > 0) ? 1 : 0 },
  trust: { t: 'Win eight more public trust', n: 8, when: S => S.trust < 78, start: S => S.trust, at: (S, m) => Math.floor(S.trust - m.from) },
  grow: { t: (S, m) => `Reach ${nm(m.goal)} a month in sales`, n: 1, when: S => monthlyRevenue(S) > 4e5, start: S => 0, goal: S => big(monthlyRevenue(S) * 1.45), at: (S, m) => monthlyRevenue(S) >= m.goal ? 1 : 0 },
  black: { t: 'Make money in a month', n: 1, when: S => live(S).length && net(S) < 0, at: S => S.lastNet > 0 ? 1 : 0 },
  office: { t: 'Open an office in another city', n: 1, when: S => S.mode === 'free' && S.rank > 0 && S.offices.length < 8 && S.cash > 4e6, start: S => S.offices.length, at: (S, m) => S.offices.length - m.from },
  stake: { t: 'Buy a share in another company', n: 1, when: S => S.mode === 'free' && S.rank > 0 && S.cash > 6e6, start: S => S.stat.shares || 0, at: (S, m) => (S.stat.shares || 0) - m.from },
  pact: { t: 'Make a deal with a competitor', n: 1, when: S => S.mode === 'free' && S.rank > 0 && live(S).length, start: S => S.stat.team || 0, at: (S, m) => (S.stat.team || 0) - m.from },
  full: { t: 'Fill every desk', n: 1, when: S => desks(S) - S.agents.length > 0 && desks(S) - S.agents.length < 4, at: S => S.agents.length >= desks(S) ? 1 : 0 },
  ahead: { t: 'Earn more than Apex', n: 1, when: S => S.tier > 2 && monthlyRevenue(S) < S.rex.rev && monthlyRevenue(S) > S.rex.rev * .3, at: S => monthlyRevenue(S) > S.rex.rev ? 1 : 0 },
};
export const missionText = (S, m) => { const t = MISSIONS[m.k].t; return typeof t === 'function' ? t(S, m) : t; };

// ---------- free play: the year you get and who you are ----------
export const SEASONS = {
  plain: { name: 'An ordinary year', note: 'No surprises beyond the usual ones', mod: {} },
  boom: { name: 'Tech boom', note: 'Every market is a third bigger. So is every agent\u2019s fee.', mod: { cost: 1.3, size: 1.33 } },
  dark: { name: 'The dark season', note: 'Power cuts keep coming. You start with ₦4m more.', mod: { diesel: 1.4 }, cash: 4e6, often: ['blackout', 'fuel'] },
  shy: { name: 'Polite customers', note: 'Tests are much less clear, but hits are bigger', mod: { noise: 1.5, size: 1.3 } },
  rex: { name: 'Hungry Rex', note: 'Apex wants everything you want. Your products grow faster.', mod: { rival: 2.4, growth: 1.25 }, rival: 45, often: ['rivalcopy', 'rexbet'] },
  slide: { name: 'The long slide', note: 'The naira falls all year. Selling abroad opens at half price.', mod: { fxVol: 1.8, border: .5 }, drift: .012 },
  talent: { name: 'Everyone is hiring', note: 'Better agents turn up, but only three each month', mod: { talent: 1 } },
  carnival: { name: 'Carnival year', note: 'Something happens almost every month', mod: { rate: 2.4 } },
};
export const FOUNDERS = {
  hustler: { name: 'The hustler', note: 'A builder, a researcher and nerve', need: 0, agents: [['build', 2, 'steady'], ['research', 2, 'steady']] },
  trader: { name: 'The trader', note: 'Starts with a strong seller. People haggle longer with you.', need: 2, agents: [['build', 2, 'steady'], ['sell', 4, 'charming']], flags: { haggler: 1 } },
  engineer: { name: 'The engineer', note: 'Starts with a strong builder. Building costs half.', need: 4, agents: [['build', 4, 'careful'], ['research', 1, 'steady']], flags: { cheapbuild: 1 } },
  voice: { name: 'The broadcaster', note: 'Everyone knows you. High trust and calmer launch days.', need: 7, agents: [['build', 2, 'steady'], ['research', 2, 'charming']], trust: 72, flags: { calm: 1 } },
  auditor: { name: 'The auditor', note: 'Everything costs 12% less. You also start with a third favour card.', need: 10, agents: [['build', 2, 'thrifty'], ['research', 3, 'thrifty']], mod: { cost: .88 }, cards: 3 },
};

// ---------- trophies ----------
export const TROPHIES = {
  first: ['First customer', 'Launch a product', S => S.stat.launch > 0],
  bold: ['Nerves of steel', 'Win a full house on a launch day', S => S.stat.full > 0],
  crash: ['Everyone does it once', 'Crash a launch day', S => S.stat.crash > 0],
  ear: ['Good ear', 'Judge all five right in an interview', S => S.stat.perfect > 0],
  light: ['Keeper of the lights', 'Save the tower from a power cut by hand', S => S.stat.lights > 0],
  tough: ['Hard bargain', 'Raise an offer by 40% or more', S => S.stat.hard > 0],
  walk: ['The good no', 'Walk away from three ideas in one run', S => (S.stat.pass || 0) >= 3],
  goat: ['Best in show', 'See the goat\u2019s story through', S => S.flags.goat >= 3],
  key: ['It fits', 'Find what the key opens', S => S.flags.key >= 3],
  bet: ['Billboard', 'Win a bet against Rex', S => S.flags.betwon],
  rex: ['Tallest on the street', 'Earn twice what Apex does', S => S.month > 6 && monthlyRevenue(S) > 2 * S.rex.rev],
  steal: ['Too slow, Rex', 'Build three ideas Apex wanted', S => (S.stat.snatch || 0) >= 3],
  africa: ['Over the border', 'Sell in another African country', S => live(S).some(v => v.reg.af && !v.reg.af.setup)],
  world: ['Worldwide', 'Sell outside Africa', S => live(S).some(v => v.reg.gl && !v.reg.gl.setup)],
  trust: ['Everyone\u2019s neighbour', 'Reach public trust of 90', S => S.trust >= 90],
  tidy: ['Clear head', 'Finish a run with a decision score of 90', null],
  brave: ['No safety net', 'Win on Brutal', S => S.level === 'brutal' && S.flags.champion],
  move: ['Moving day', 'Run the business from a new city', S => S.stat.moves > 0],
  oga: ['Who is the Oga?', 'Reach the rank of Oga', S => S.mode === 'free' && S.rank >= 3],
  five: ['On every map', 'Have offices in five cities', S => S.mode === 'free' && S.offices.length >= 4],
  abroad: ['Long way from Yaba', 'Put your headquarters outside Africa', S => S.mode === 'free' && CITIES[S.hq].stage === 3],
  legend: ['Nobody above you', 'Reach the rank of Legend', S => S.mode === 'free' && S.rank >= 7],
  owner: ['In the directors\u2019 box', 'Take control of a company in another sector', S => S.stat.control > 0],
  cup: ['Silverware', 'Win a cup final', S => S.stat.cup > 0],
  buyout: ['If you cannot beat them', 'Buy out a competitor', S => S.stat.buyout > 0],
  neighbour: ['Both sides of the road', 'Own all of Apex', S => S.cos?.apex?.stake > .999],
  sold: ['Somebody else\u2019s problem', 'Sell a product to another company', S => S.stat.sold > 0],
  mark: ['On the skyline', 'Finish a landmark', S => S.built.length > 0],
  daily: ['Daily bread', 'Finish a daily challenge', null],
  story: ['From Yaba to the world', 'Finish the story', null],
};

// ---------- what people say in interviews. true: they have the problem. false: they are being kind. ----------
export const SAYINGS = [
  [1, 'I paid someone to sort this out for me last week.'], [1, 'This cost me a customer on Tuesday. I am still annoyed.'], [1, 'I keep a notebook just for this. Look, page forty.'], [1, 'When can I have it? No, which day?'],
  [1, 'I tried two others. Both stopped working. What is different about yours?'], [1, 'How much? Fine. Do you take transfer?'], [1, 'My brother and I fight about this every month end.'], [1, 'I stopped doing it because it takes my whole Saturday.'],
  [1, 'If it fails on a Friday, who do I call?'], [1, 'I already do this, with three phones and a string.'], [1, 'Can my sister\u2019s shop use it as well? She asked me yesterday.'], [1, 'It must work without data. My network goes every afternoon.'],
  [1, 'I would drop my current one if you can move my records.'], [1, 'Last year I lost more than your price to this.'], [1, 'Put my name down. Here is half the money.'],
  [0, 'Very nice idea. Very nice. God bless you.'], [0, 'I would definitely use it, once I am less busy.'], [0, 'Young people will love this.'], [0, 'Send me the link, I will look at it over the weekend.'],
  [0, 'It could be the next big thing.'], [0, 'My cousin might need something like that.'], [0, 'You should add music.'], [0, 'I like the colour.'],
  [0, 'If it was free, why not?'], [0, 'It is good to see people doing something with themselves.'], [0, 'I have never had that problem, but I can imagine it.'], [0, 'Maybe when the economy improves.'],
  [0, 'You are very well spoken.'], [0, 'I would tell all my friends about it. Probably.'], [0, 'Have you thought of doing it for weddings instead?'],
];
export const CROWD = ['A market women\u2019s group', 'Your old classmates', 'A curious okada rider', 'Two offices from next door', 'A choir, all at once', 'A bank branch', 'Somebody\u2019s uncle', 'A football team', 'A whole bus queue', 'A tailor and her apprentices', 'Three estates', 'A radio audience'];
export const BUGS = ['The page will not load', 'Two people got the same account', 'The payment went round twice', 'Everything is in Portuguese', 'The server is warm. Too warm.'];
