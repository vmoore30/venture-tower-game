// The story: eight chapters, each a fixed starting position with a goal and a deadline.
import { live, monthlyRevenue, ventureNet, ventureRevenue, net, regionRevenue, has } from './engine.js';

export const CAST = {
  tola: { name: 'Mama Tola', role: 'Landlady, retired market treasurer' },
  orch: { name: 'Orch', role: 'The first agent in the tower' },
  rex: { name: 'Rex Cole', role: 'Owner of Apex, across the road' },
  bank: { name: 'Mrs Bassey', role: 'Your banker' },
  judge: { name: 'Officer Danladi', role: 'The regulator' },
  press: { name: 'Zainab', role: 'Reporter, City Desk' },
};

const revenue = n => ({ t: `Earn ₦${n / 1e6}m a month`, f: S => [monthlyRevenue(S), n], money: 1 });
const cash = n => ({ t: `Hold ₦${n / 1e6}m in cash`, f: S => [Math.max(0, S.cash), n], money: 1 });
const profit = n => ({ t: `${n} months of profit in a row`, f: S => { let k = 0; for (let i = S.hist.length - 1; i > 0 && S.hist[i].rev > S.hist[i].cost; i--) k++; return [Math.min(k, n), n]; } });
const products = n => ({ t: `${n} products that pay for themselves`, f: S => [live(S).filter(v => ventureNet(S, v) > 0).length, n] });
const trust = n => ({ t: `Public trust of ${n}`, f: S => [Math.round(S.trust), n] });
const noDebt = () => ({ t: 'Owe the bank nothing', f: S => [S.debt < 1 ? 1 : 0, 1] });
const abroad = (k, n) => ({ t: `${n} product${n > 1 ? 's' : ''} earning ${k === 'af' ? 'across Africa' : 'worldwide'}`, f: S => [live(S).filter(v => v.reg[k] && regionRevenue(S, v, k) > (k === 'af' ? 5e5 : 1.5e6)).length, n] });

export const CHAPTERS = [
  {
    name: 'One floor in Yaba', hard: 1, months: 12, goals: [revenue(1e6)],
    intro: [
      ['tola', 'So you are the one who wants my third-best building. One floor. The roof leaks only when it rains.'],
      ['orch', 'Good morning. I am Orch. I am the first agent you hired and, at present, the only one who knows where the switch is.'],
      ['tola', 'And what will you sell?'],
      ['orch', 'We have three ideas and seven million naira. Two of the ideas are probably bad. We do not know which two.'],
      ['tola', 'Then find out before you spend. In my market, the ones who asked first are still there.'],
    ],
    lesson: 'Test an idea before you build it. Then launch it and find customers.',
    start: { cash: 7e6, seed: 1101, tier: 1, agents: [['build', 3, 'steady'], ['research', 2, 'steady']], ideas: [{ key: 'danfo', d: 71, P: 5.2e6, work: 11, mu: 58, left: 6 }, { key: 'church', d: 24, P: 3e6, work: 7, mu: 66, left: 6 }, { key: 'menu', d: 44, P: 4e6, work: 9, mu: 55, left: 6 }], mods: [{ rate: 0, noise: .8 }], scripted: { 7: 'wrong' } },
    win: [['orch', 'We have customers. Several of them are not related to you.'], ['tola', 'Hm. I will fix the roof.']],
    perks: [{ t: 'Ask Mama Tola to teach you haggling', d: 'Agents and rent cost 5% less in every later chapter', mod: { cost: .95 } }, { t: 'Ask Mama Tola who to trust', d: 'Start later chapters with 6 more public trust', trust: 6 }],
  },
  {
    name: 'The flattering survey', hard: 2, months: 13, goals: [revenue(1.9e6), cash(2e6)],
    intro: [
      ['orch', 'Wonderful news. I surveyed two hundred people about our new idea and they loved it.'],
      ['tola', 'Did any of them pay?'],
      ['orch', 'They used the word "definitely" one hundred and forty times.'],
      ['tola', 'My cousin said "definitely" about returning my wheelbarrow. That was 1998.'],
    ],
    lesson: 'Surveys run high. Interviews and paid pilots tell you more. Walking away from a bad idea is a win.',
    start: { cash: 9e6, seed: 2207, tier: 2, agents: [['build', 3, 'steady'], ['research', 2, 'careful']], ideas: [{ key: 'event', d: 27, P: 5.6e6, work: 11, mu: 78, left: 6 }, { key: 'football', d: 36, P: 3.4e6, work: 7, mu: 70, left: 5 }, { key: 'yam', d: 74, P: 6.6e6, work: 15, mu: 50, left: 6 }], mods: [{ rate: .4, noise: .9 }], scripted: { 5: 'toogood', 9: 'bigclient' } },
    win: [['orch', 'I have removed the word "definitely" from the survey.'], ['tola', 'Good. Now somebody across the road is measuring for a sign. A big one.']],
    perks: [{ t: 'Keep a list of customers who tell the truth', d: 'Tests are 10% more precise from now on', mod: { noise: .9 } }, { t: 'Keep a list of customers who bring friends', d: 'Products grow 6% faster from now on', mod: { growth: 1.06 } }],
  },
  {
    name: 'Lights out', hard: 3, months: 13, goals: [profit(3), revenue(3.8e6)],
    intro: [
      ['orch', 'I have noticed something about the electricity.'],
      ['tola', 'What about it?'],
      ['orch', 'There is not any.'],
      ['tola', 'Ah. That season. My mother kept candles, my father kept a generator, and I kept both of their receipts.'],
    ],
    lesson: 'Trouble you can see coming is cheaper to prepare for than to survive.',
    start: { cash: 6.4e6, seed: 3301, tier: 2, agents: [['build', 3, 'steady'], ['research', 2, 'steady'], ['sell', 2, 'steady']], ventures: [{ key: 'gate', d: 58, P: 4e6, q: 55, share: .5 }], mods: [{ rate: .5, diesel: 1.3 }], scripted: { 3: 'blackout', 7: 'fuel', 9: 'blackout' } },
    win: [['tola', 'The bakery says your windows were the only ones lit. They have asked to charge their phones here.'], ['orch', 'I have put out a bowl for tips.']],
    perks: [{ t: 'Buy fuel with the bakery', d: 'Fuel costs 40% less from now on', mod: { diesel: .6 } }, { t: 'Let the street charge its phones', d: 'Start later chapters with 7 more public trust', trust: 7 }],
  },
  {
    name: 'The dollar climbs', hard: 4, months: 14, goals: [profit(3), revenue(5e6)],
    intro: [
      ['bank', 'I will be brief. Your agents are billed in dollars. Your customers pay in naira. You see where this is going.'],
      ['orch', 'Up?'],
      ['bank', 'The dollar, yes. You, we shall find out.'],
      ['tola', 'When the price of rice goes up, the wise woman does not eat less. She sells rice.'],
    ],
    lesson: 'Watch what you pay in and what you are paid in. Cut what does not earn.',
    start: { cash: 5.4e6, seed: 4409, tier: 2, fx: 1560, agents: [['build', 3, 'steady'], ['build', 2, 'steady'], ['sell', 3, 'steady'], ['research', 2, 'steady']], ventures: [{ key: 'exam', d: 57, P: 5e6, q: 58, share: .5 }, { key: 'sub', d: 33, P: 4.4e6, q: 48, share: .7, age: 8 }], mods: [{ rate: .6, fxVol: 1.5 }], scripted: { 3: 'fxjump', 6: 'bankoffer', 8: 'fxjump' } },
    win: [['bank', 'You are still here. I had prepared a sympathetic face and now I have nowhere to put it.']],
    perks: [{ t: 'Ask Mrs Bassey for better terms', d: 'Loans cost 30% less from now on', mod: { interest: .7 } }, { t: 'Ask Mrs Bassey to watch the rate for you', d: 'The naira swings 25% less from now on', mod: { fxVol: .75 } }],
  },
  {
    name: 'Across the road', hard: 5, months: 14, goals: [products(2), trust(60), revenue(5.2e6)],
    intro: [
      ['rex', 'Neighbour! Rex Cole, Apex. I admire your work. I admire it so much I have made all of it myself, cheaper.'],
      ['orch', 'That is our logo.'],
      ['rex', 'It is similar to your logo. Ours is taller.'],
      ['tola', 'Child, a copier can only copy what you did yesterday. So what are you doing tomorrow?'],
    ],
    lesson: 'A rival can copy features. Quality and trust take longer.',
    start: { cash: 7e6, seed: 5503, tier: 3, rival: 45, trust: 48, agents: [['build', 3, 'steady'], ['sell', 3, 'steady'], ['research', 3, 'steady']], floors: ['sales'], ventures: [{ key: 'mech', d: 66, P: 4.8e6, q: 58, share: .7 }], mods: [{ rate: .8, rival: 1.5 }], scripted: { 2: 'rivalcopy', 5: 'poach', 8: 'viral', 10: 'rivalcopy' } },
    win: [['rex', 'My customers keep asking for your phone number. It is becoming awkward.'], ['orch', 'We could answer their questions too.'], ['rex', 'Please do not.']],
    perks: [{ t: 'Watch Apex closely', d: 'Rivals grow half as fast from now on', mod: { rival: .5 } }, { t: 'Stop watching Apex', d: 'Products grow 8% faster from now on', mod: { growth: 1.08 } }],
  },
  {
    name: 'The paper wall', hard: 6, months: 15, goals: [revenue(12e6), trust(64), noDebt()],
    intro: [
      ['judge', 'Officer Danladi. This is a routine visit. The routine takes several months.'],
      ['orch', 'We have nothing to hide.'],
      ['judge', 'Then you will have no trouble with form nineteen.'],
      ['bank', 'A reminder that you still owe us five million. I mention it only because the officer is standing here.'],
    ],
    lesson: 'Rules and debts are both cheaper to face early.',
    start: { cash: 8e6, seed: 6607, tier: 3, rival: 30, trust: 52, agents: [['build', 3, 'steady'], ['build', 3, 'steady'], ['sell', 3, 'steady'], ['research', 3, 'steady'], ['money', 2, 'steady']], floors: ['sales'], ventures: [{ key: 'ajo', d: 64, P: 7e6, q: 60, share: .6 }, { key: 'tailor', d: 56, P: 3.8e6, q: 55, share: .6 }], debt: 5e6, mods: [{ rate: .9, harm: 1.15 }], scripted: { 3: 'rule', 6: 'offer', 9: 'breach', 11: 'offerdue' } },
    win: [['judge', 'Your file is complete. In twenty-two years I have never written that sentence. I had to look up the spelling.']],
    perks: [{ t: 'Ask the officer to explain the rules', d: 'Bad events hurt 15% less from now on', mod: { harm: .85 } }, { t: 'Publish your file for everyone to copy', d: 'Start later chapters with 10 more public trust', trust: 10 }],
  },
  {
    name: 'Crossing the border', hard: 7, months: 17, goals: [abroad('af', 2), revenue(52e6)],
    intro: [
      ['orch', 'I have prepared a map of Africa. We are the small dot. Everything else is an opportunity or a customs desk.'],
      ['tola', 'My sister traded in Accra for thirty years. She said the mistake was always the same: people carried what they liked, not what was wanted there.'],
      ['press', 'City Desk. Is it true you are leaving Lagos?'],
      ['orch', 'We are taking it with us.'],
    ],
    lesson: 'What works at home may not travel. Study a market before you pay to enter it.',
    start: { cash: 12e6, seed: 7703, tier: 4, rival: 40, trust: 60, agents: [['build', 4, 'steady'], ['build', 3, 'steady'], ['sell', 4, 'steady'], ['sell', 3, 'steady'], ['research', 3, 'steady'], ['money', 3, 'steady']], floors: ['sales', 'lab'], ventures: [{ key: 'clinic', d: 66, P: 6e6, q: 64, share: .7, af: 72 }, { key: 'rent', d: 72, P: 7e6, q: 60, share: .7, af: 22 }, { key: 'water', d: 58, P: 4.8e6, q: 58, share: .65, af: 66 }], mods: [{ rate: 1, noise: 1.05 }], scripted: { 4: 'fxjump', 7: 'rivalcopy', 10: 'currencywin', 13: 'heat' } },
    win: [['tola', 'My sister would have liked you. She would have overcharged you, but she would have liked you.']],
    perks: [{ t: 'Open with local partners', d: 'Products grow 8% faster from now on', mod: { growth: 1.08 } }, { t: 'Open with your own team', d: 'Agents and rent cost 7% less from now on', mod: { cost: .93 } }],
  },
  {
    name: 'The whole world', hard: 8, months: 20, goals: [abroad('gl', 2), revenue(110e6), trust(65)],
    intro: [
      ['press', 'They are calling it the tallest thing ever built out of asking people questions. Any comment?'],
      ['orch', 'There is still one floor missing.'],
      ['rex', 'I looked at going global. The lift broke at Accra.'],
      ['tola', 'You began with one floor and a leaking roof. The world is only a bigger market. Same rules. Ask first. Count twice. Know when to go home.'],
    ],
    lesson: 'Everything you have learned, at once, with more zeroes.',
    start: { cash: 13e6, seed: 8803, tier: 4, rival: 55, trust: 60, fx: 1620, agents: [['build', 4, 'steady'], ['build', 4, 'steady'], ['sell', 4, 'steady'], ['sell', 4, 'steady'], ['research', 4, 'steady'], ['money', 3, 'steady'], ['law', 3, 'steady']], floors: ['sales', 'lab', 'africa'], ventures: [{ key: 'crop', d: 68, P: 6e6, q: 66, share: .8, af: 70, gl: 74, afShare: .5 }, { key: 'pharm', d: 70, P: 6.6e6, q: 64, share: .8, af: 68, gl: 30, afShare: .5 }], mods: [{ rate: 1.15, noise: 1.05, harm: 1.1 }], scripted: { 3: 'blackout', 6: 'buyout', 9: 'fxjump', 12: 'rule', 15: 'breach', 18: 'rivalcopy' } },
    win: [['rex', 'I can see your roof from the airport. I can see your roof from my roof. I am having mine lowered.'], ['orch', 'I have found the switch for the big sign. Shall I?'], ['tola', 'Go on, then. Let them see where it started.']],
    perks: [],
  },
];

export const FREE_GOALS = [
  { ...revenue(3e6), t: 'Nigeria: earn ₦3m a month' },
  { ...abroad('af', 1), t: 'Africa: one product earning across the continent' },
  { ...revenue(60e6), t: 'Global: earn ₦60m a month' },
];

export const goalsOf = S => S.mode === 'story' ? CHAPTERS[S.ch].goals : FREE_GOALS;
export const goalState = S => goalsOf(S).map(g => { const [have, want] = g.f(S); return { t: g.t, have, want, money: g.money, done: have >= want }; });
export const isWon = S => goalState(S).every(g => g.done);

export function chapterOptions(n, perks = []) {
  const c = CHAPTERS[n], mods = perks.map(p => p.mod).filter(Boolean), trust = perks.reduce((a, p) => a + (p.trust || 0), 0);
  return { ...c.start, mode: 'story', ch: n, level: 'fair', deadline: c.months, mods: [...c.start.mods, ...mods], trust: Math.min(85, (c.start.trust ?? 50) + trust) };
}
export function stars(S, score) {
  const c = CHAPTERS[S.ch];
  return 1 + (score >= 75 ? 1 : 0) + (S.month - 1 <= c.months - 2 ? 1 : 0);
}
// Call after every month. Marks the game as over when the goal is met or the time has run out.
export function settle(S) {
  if (S.over) return S.over;
  if (S.mode === 'story') {
    if (isWon(S)) S.over = { won: true };
    else if (S.month > S.deadline) S.over = { won: false, why: 'time' };
  } else if (!S.flags.champion && isWon(S)) { S.flags.champion = S.month - 1; S.flags.justWon = 1; }
  return S.over;
}
