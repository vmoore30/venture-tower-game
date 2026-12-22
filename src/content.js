// Ideas, agent names and events. All businesses, people and figures are invented.
import { CITIES } from './empire.js';
import { COMPANIES } from './deals.js';
import { officePrice, companyPrice, companySize, askPrice, owns, clamp, rnd, gauss, live, top, has, ventureNet, ventureRevenue, monthlyRevenue, base, judge, creditLimit, BASE_FX, fit, openDeal, makeAgent, makeIdea, desks, net, runway, agentCost } from './engine.js';

export const NAMES = ['Kite', 'Abacus', 'Lantern', 'Pepper', 'Drum', 'Compass', 'Needle', 'Basket', 'Anchor', 'Chalk', 'Thimble', 'Mango', 'Bolt', 'Ferry', 'Cowrie', 'Torch', 'Plank', 'Whistle', 'Marble', 'Saffron', 'Ledger', 'Pulley', 'Coral', 'Tinder', 'Gourd', 'Ribbon', 'Hammer', 'Sparrow', 'Cobalt', 'Pebble', 'Trowel', 'Beacon', 'Sesame', 'Bobbin', 'Rudder', 'Clover'];

// size: monthly naira (millions) if everyone loved it. travel: how well it tends to suit other countries.
// power: hurt by power cuts. rule: watched by regulators. dollar: running costs follow the dollar.
export const IDEAS = [
  { key: 'danfo', icon: 'bus', name: 'Danfo Tally', pitch: 'Bus owners see every fare their driver collects, as it happens.', size: 5.2, work: 14, travel: 58 },
  { key: 'menu', icon: 'pot', name: 'Mama Put Ahead', pitch: 'Order lunch before the queue forms at the canteen.', size: 4.2, work: 11, travel: 48 },
  { key: 'gen', icon: 'plug', name: 'GenShare', pitch: 'Shops on one street split a single generator fairly.', size: 4.6, work: 13, travel: 60, power: 1 },
  { key: 'cold', icon: 'snow', name: 'Cold Corner', pitch: 'Fish sellers rent cold storage by the crate, by the day.', size: 6, work: 17, travel: 62, power: 1 },
  { key: 'tailor', icon: 'needle', name: 'Aso Fit', pitch: 'Tailors store measurements and stop missing party dates.', size: 3.6, work: 9, travel: 55 },
  { key: 'rent', icon: 'door', name: 'Rent Small Small', pitch: 'Tenants save monthly toward the yearly rent.', size: 6.6, work: 18, travel: 45, rule: 1 },
  { key: 'exam', icon: 'book', name: 'Pass Mark', pitch: 'Exam practice that finds the one topic holding you back.', size: 5, work: 12, travel: 52 },
  { key: 'water', icon: 'drop', name: 'Tanker Time', pitch: 'Know when the water tanker comes, and what it should cost.', size: 3.8, work: 10, travel: 57 },
  { key: 'clinic', icon: 'cross', name: 'Queue Clinic', pitch: 'Patients wait at home until the clinic is ready for them.', size: 5.6, work: 16, travel: 66, rule: 1 },
  { key: 'yam', icon: 'leaf', name: 'Yam Route', pitch: 'Farmers fill empty lorries heading back to the city.', size: 6.8, work: 19, travel: 63 },
  { key: 'event', icon: 'tent', name: 'Owambe Desk', pitch: 'One place for the hall, the canopy, the cooler and the band.', size: 4.8, work: 13, travel: 40 },
  { key: 'mech', icon: 'spanner', name: 'Honest Mechanic', pitch: 'Photos and fair prices for every car repair.', size: 4.4, work: 12, travel: 61 },
  { key: 'ajo', icon: 'coins', name: 'Ajo Circle', pitch: 'The savings circle your aunt runs, without the exercise book.', size: 7, work: 18, travel: 56, rule: 1 },
  { key: 'solar', icon: 'sun', name: 'Sunrise Lease', pitch: 'Solar panels paid for the way you buy airtime.', size: 7.4, work: 21, travel: 70, rule: 1, dollar: 1 },
  { key: 'voice', icon: 'mic', name: 'Say It In Yoruba', pitch: 'Businesses answer customers by voice in their own language.', size: 5.4, work: 15, travel: 72, dollar: 1 },
  { key: 'hair', icon: 'comb', name: 'Braid Slot', pitch: 'Salons sell the empty chairs on slow weekdays.', size: 3.4, work: 8, travel: 59 },
  { key: 'church', icon: 'bell', name: 'Sunday School Bus', pitch: 'Shared rides planned around weekend services.', size: 2.8, work: 8, travel: 38 },
  { key: 'crop', icon: 'sprout', name: 'Leaf Doctor', pitch: 'A photo of a sick plant, and what to do about it.', size: 5.2, work: 14, travel: 71, dollar: 1 },
  { key: 'ship', icon: 'crate', name: 'Port Whisper', pitch: 'Importers learn what their clearing will truly cost.', size: 6.4, work: 17, travel: 60, rule: 1 },
  { key: 'football', icon: 'ball', name: 'Five-a-Side', pitch: 'Book a pitch, find the missing goalkeeper.', size: 3.2, work: 8, travel: 57 },
  { key: 'skill', icon: 'hat', name: 'Hands On', pitch: 'Artisans earn certificates that builders trust.', size: 4.6, work: 13, travel: 65 },
  { key: 'pharm', icon: 'pill', name: 'Real Pill', pitch: 'Scan the pack and know the medicine is genuine.', size: 6.2, work: 18, travel: 69, rule: 1 },
  { key: 'gate', icon: 'gate', name: 'Estate Gate', pitch: 'Visitors get a code instead of an argument at the gate.', size: 3.8, work: 9, travel: 50 },
  { key: 'sub', icon: 'play', name: 'Nolly Notes', pitch: 'Subtitles for films in any language, overnight.', size: 5, work: 13, travel: 74, dollar: 1 },
];

const T = v => v ? base(v).name : 'your product';
const hit = (v, f) => { if (v) for (const k in v.reg) v.reg[k].rev *= f; };
const lose = (S, n) => { S.cash -= Math.round(n); };
const m = n => '₦' + (n >= 1e9 ? (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'bn' : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'm' : Math.round(n / 1e3) + 'k');
const some = S => live(S).length > 0;

// w: how likely it is to come up. tier: the hardest level of story it waits for.
// Choices: q is how sound the decision is, whatever luck does with it. The report uses q, never the outcome.
// Which branch an event is about. how: 0 any branch by name, 1 the dearest by name, 2 the dearest by key.
const office = (S, how = 0) => { const k = how ? [...S.offices].sort((a, b) => CITIES[b].cost - CITIES[a].cost)[0] : S.offices[S.month % S.offices.length]; return how === 2 ? k : CITIES[k].short; };

// The company an event is about: a competitor going under, a team you control, or a place where people work with their hands.
const sinking = S => Object.keys(S.cos || {}).filter(k => COMPANIES[k].rival && S.rank >= COMPANIES[k].rank && !owns(S, k) && S.cos[k].seen < 27).sort((a, b) => S.cos[a].seen - S.cos[b].seen)[0];
const mine = (S, f) => Object.keys(S.cos || {}).find(k => COMPANIES[k][f] && S.cos[k].stake > .5);
const works = S => ['mine', 'ship', 'power', 'farm'].find(k => S.cos?.[k]?.stake > .5);

export const EVENTS = {
  rescue: {
    who: 'bank', title: 'The account is empty', text: S => `Salaries of machines are still salaries. You are ${m(-S.cash)} short, and this is the only time anyone will catch you.`,
    choices: [
      { t: 'Take the rescue loan', h: 'Clears the gap and adds ₦2m. You owe it all back, plus a quarter.', f: S => { const n = 2e6 - S.cash; S.cash += n; S.debt += n * 1.25; return 'The bank pays. Everyone is polite about it, which is worse.'; } },
      { t: 'Sell a fifth of the company', h: 'Clears the gap and adds ₦3m. No debt, smaller share.', f: S => { S.cash = 3e6; S.own *= .8; return 'A stranger now owns a fifth of the tower. The stranger likes the view.'; } },
      { t: 'Close the doors', h: 'Ends this run.', f: S => { S.over = { won: false, why: 'closed' }; return 'You switch off the lights yourself.'; } },
    ],
  },
  blackout: {
    who: 'orch', w: 9, title: 'The grid is down', gap: 5, when: S => !S.built.includes('solar'), text: S => has(S, 'power') ? 'The street has gone dark. Our batteries have not noticed.' : 'The whole street is dark. Repairs could take two months. The agents are running on hope and one small generator.',
    choices: [
      { t: 'Rent a big generator', h: 'Work carries on as normal', when: S => !has(S, 'power'), cost: (S, x) => x.u * .9, q: .8, f: () => 'It is loud, it smells, and it works.' },
      { t: 'Run up and down the stairs yourself', h: 'Keep the lights on by hand. It depends how quick you are.', when: S => !has(S, 'power'), q: .8, f: S => { S.pending.push({ t: 'lights' }); return ''; } },
      { t: 'Wait it out', h: 'Work and sales run at half speed for two months unless you have a power room', q: S => has(S, 'power') ? 1 : .4, f: S => { S.outage = 2; return has(S, 'power') ? 'Your windows are the only ones lit on the street. People notice.' : 'The tower slows to a walk.'; } },
    ],
  },
  fuel: {
    who: 'orch', w: 5, title: 'Fuel queues are back', text: () => 'Diesel has doubled at the pump. The man with the jerrycan is smiling.',
    choices: [
      { t: 'Fill every drum now', h: 'Costs money today, protects the next months', cost: (S, x) => x.u * .7, q: .7, f: () => 'Eleven drums. The landlady is not to know.' },
      { t: 'Buy as you go', h: 'Could pass quickly, or not', q: .5, f: (S, x) => { if (rnd(S) < .5) return 'The queues clear within the week.'; lose(S, x.u * 1.3 * x.h * (has(S, 'power') ? .4 : 1)); return 'The queues last. You pay the smiling man.'; } },
    ],
  },
  fxjump: {
    who: 'bank', w: 7, tier: 2, title: 'The naira slides', text: S => `The dollar has jumped overnight. Your agents and tools are billed in dollars, at ₦${Math.round(S.fx)} yesterday and more today.`,
    choices: [
      { t: 'Prepay three months of agent bills', h: 'Fixes most of the rise for you', cost: (S, x) => x.u * 1.1, q: .85, f: S => { S.fx *= 1.05; return 'You pay at the old rate. The new one looks at you through the window.'; } },
      { t: 'Cut one agent loose', h: 'Lower bills straight away. The last agent hired goes.', when: S => S.agents.length > 2, q: .55, f: S => { const a = S.agents.pop(); S.fx *= 1.16; return `${a.name} leaves a very tidy desk.`; } },
      { t: 'Ride it out', h: 'It could slide further', q: S => S.fx > 0 && live(S).some(v => v.reg.gl) ? .9 : .35, f: S => { S.fx *= 1.14; S.drift += .05 * S.mod.fxVol; return live(S).some(v => v.reg.gl) ? 'Your dollar customers make this almost pleasant.' : 'It slides further.'; } },
    ],
  },
  fxcalm: { who: 'bank', w: 3, tier: 2, title: 'The naira finds its feet', when: S => S.fx > 1650, text: () => 'For once the rate has moved your way. Dollar bills shrink this month.', choices: [
    { t: 'Bank the savings', h: 'A little breathing room', q: .8, f: (S, x) => { S.fx = S.fx * .86; S.cash += x.u * .4; return 'You resist celebrating. Almost.'; } }] },
  rivalcopy: {
    who: 'rex', w: 8, tier: 2, when: some, title: (S, x) => `Apex copies ${T(x.v)}`, text: (S, x) => `Rex Cole has launched something that looks a great deal like ${T(x.v)}, at half the price, with a billboard.`,
    choices: [
      { t: 'Talk to your customers', h: 'Find out why they stay, and lean on it.', cost: (S, x) => x.u * .5, q: 1, f: (S, x) => { if (x.v) { x.v.q = clamp(x.v.q + 6); x.v.pressure = clamp(x.v.pressure + .1 * x.h, 0, .7); } return 'They stay because someone answers the phone. You make sure someone always does.'; } },
      { t: 'Cut your price to match', h: 'Holds customers, thins the money', q: .5, f: (S, x) => { if (x.v) { x.v.price = 'low'; x.v.pressure = clamp(x.v.pressure + .22 * x.h, 0, .7); } return 'The price war begins. Rex has deeper pockets and better shoes.'; } },
      { t: 'Ignore it', h: 'If the product is excellent this may be enough', q: (S, x) => x.v?.q > 72 ? .9 : .25, f: (S, x) => { const good = x.v?.q > 72; if (x.v) x.v.pressure = clamp(x.v.pressure + (good ? .1 : .34) * x.h, 0, .7); return good ? 'Their version crashes twice in a week. Yours does not.' : 'A third of your customers go and look. Some do not come back.'; } },
    ],
  },
  poach: {
    who: 'rex', w: 4, tier: 3, when: S => S.agents.length > 2, title: 'Apex wants your agent', about: S => null, text: (S, x) => `Apex has offered to take over the licence for ${x.a.name}, one of your agents. It would like an answer today.`,
    choices: [
      { t: 'Pay to keep it', h: 'Expensive, no disruption', cost: (S, x) => 180e3 + x.a.skill * 190e3, q: (S, x) => x.a.skill >= 3 ? .9 : .4, f: (S, x) => `${x.a.name} stays, and is insufferable for a week.` },
      { t: 'Let it go, take the fee', h: 'You are paid, and a desk is empty', q: (S, x) => x.a.skill >= 3 ? .4 : .9, f: (S, x) => { S.agents = S.agents.filter(a => a !== x.a); S.cash += 250e3 + x.a.skill * 90e3; return `${x.a.name} crosses the road. The money is real.`; } },
    ],
  },
  rule: {
    who: 'judge', w: 7, tier: 3, when: some, about: S => live(S).find(v => base(v).rule) || top(S), title: (S, x) => `New rules reach ${T(x.v)}`, text: (S, x) => `A new regulation covers ${T(x.v)}. You have thirty days to comply. The form has nineteen pages and refers to a twentieth.`,
    choices: [
      { t: 'Comply properly', h: 'Costs more, settles it', cost: (S, x) => x.u * 1.5 * x.shield * x.h, q: 1, f: (S) => { S.trust += 4; return 'Page twenty turns up under page four. You are now the example others are told to follow.'; } },
      { t: 'Pause in that market for a while', h: 'Lose some customers, spend nothing', q: .5, f: (S, x) => { hit(x.v, 1 - .4 * x.h * x.shield); return 'The product goes quiet. Some customers wait. Some do not.'; } },
      { t: 'Carry on and hope', h: 'They may never check', q: .05, f: (S, x) => { if (rnd(S) < .4) return 'Nobody checks. You sleep badly anyway.'; lose(S, x.u * 3.4 * x.h * x.shield); S.trust -= 12; hit(x.v, .75); return 'They check. The fine makes the evening news.'; } },
    ],
  },
  wrong: {
    who: 'orch', w: 7, when: some, title: (S, x) => `${x.a.name} was confidently wrong`, text: (S, x) => `${x.a.name} told forty customers of ${T(x.v)} something untrue, very politely. Nobody has complained yet.`,
    choices: [
      { t: 'Tell all forty, and refund them', h: 'Honest and not cheap', cost: (S, x) => x.u * .6, q: 1, f: S => { S.trust += 7; return 'Thirty-eight thank you. Two frame the apology.'; } },
      { t: 'Fix it quietly', h: 'Free if nobody notices', q: .2, f: (S, x) => { if (rnd(S) < .5) return 'Nobody notices. This time.'; S.trust -= 13 * x.h; hit(x.v, .85); return 'Somebody notices, and has screenshots.'; } },
      { t: 'Put a person on every answer', h: 'Slower sales, safer product', q: .75, f: (S, x) => { if (x.v) x.v.q = clamp(x.v.q + 5); hit(x.v, .94); S.trust += 3; return 'Slower. Truer.'; } },
    ],
  },
  bigclient: {
    who: 'press', w: 5, when: some, title: 'A very large customer calls', text: (S, x) => `A national chain wants ${T(x.v)} everywhere, next month, with changes nobody else needs. It would pay ${m(x.u * 3)} up front.`,
    choices: [
      { t: 'Take the money', h: 'Cash now. Quality suffers for everyone else.', q: S => S.cash < 3e6 ? .8 : .4, f: (S, x) => { S.cash += x.u * 3; if (x.v) { x.v.q = clamp(x.v.q - 16); } return 'The invoice clears. The product now has a button only one company understands.'; } },
      { t: 'Haggle over the price', h: 'Same strings attached, perhaps for more', q: S => S.cash < 3e6 ? .85 : .5, f: (S, x) => { openDeal(S, 'client', x.u * 3, x.v?.id); return ''; } },
      { t: 'Offer the normal product', h: 'About an even chance they accept', q: .9, f: (S, x) => { if (rnd(S) < .5) { hit(x.v, 1.25); S.trust += 3; return 'They grumble, then sign. Turns out they needed what everyone needs.'; } return 'They go elsewhere. Your roadmap remains your own.'; } },
    ],
  },
  viral: {
    who: 'press', w: 5, when: some, title: (S, x) => `${T(x.v)} is everywhere today`, text: (S, x) => `A comedian made a joke about ${T(x.v)} and two hundred thousand people went to look. Your servers are sweating.`,
    choices: [
      { t: 'Spend to keep up', h: 'Welcome them properly', cost: (S, x) => x.u * .7, q: (S, x) => x.v?.q > 50 ? .95 : .5, f: (S, x) => { hit(x.v, 1.3); S.trust += 3; return 'They came for the joke. A good number stay.'; } },
      { t: 'Let it crash gracefully', h: 'Costs nothing. Most of them leave.', q: .4, f: (S, x) => { hit(x.v, 1.05); S.trust -= 3; return 'The error page becomes the second joke.'; } },
    ],
  },
  investor: {
    who: 'bank', w: 5, tier: 2, gap: 12, when: S => monthlyRevenue(S) > 1.2e6 && S.own > .5, title: 'An investor offers to buy in', text: (S) => `An investor will pay ${m(monthlyRevenue(S) * 5 + 2e6)} for 15% of the company. The pen is already out.`,
    choices: [
      { t: 'Sell 15%', h: 'Cash with no repayments. Your share of the tower shrinks for good.', q: S => S.cash < 5e6 ? .85 : .55, f: S => { S.cash += monthlyRevenue(S) * 5 + 2e6; S.own *= .85; return 'You shake hands. The tower has a new opinion in it.'; } },
      { t: 'Ask for more', h: 'Same 15%. See how far they will go.', q: S => S.cash < 5e6 ? .85 : .6, f: S => { openDeal(S, 'invest', monthlyRevenue(S) * 5 + 2e6); return ''; } },
      { t: 'Keep it all', h: 'No cash, no new voices', q: S => S.cash < 2e6 ? .4 : .85, f: () => 'The pen goes away. The business card stays.' },
    ],
  },
  toogood: {
    who: 'rex', w: 4, tier: 2, title: 'A deal that closes tonight', text: (S, x) => `A man in the lobby has "guaranteed" returns: put in ${m(x.u * 1.5)}, collect double in a month. The offer ends at midnight. He has brought his own pen.`,
    choices: [
      { t: 'Put the money in', h: 'Double your money, he says', cost: (S, x) => x.u * 1.5, q: 0, f: (S, x) => { if (rnd(S) < .08) { S.cash += x.u * 3; return 'It pays. He is as surprised as you are. Do not do that again.'; } return 'His number no longer exists. Neither, it turns out, did his company.'; } },
      { t: 'Ask who else has been paid', h: 'He will not enjoy the question', q: 1, f: () => 'He remembers another meeting. Downstairs, he asks the bakery the same thing.' },
    ],
  },
  tenant: { who: 'tola', w: 3, title: 'The landlady has a proposal', text: () => 'Mama Tola wants half a year of rent early. Her nephew is getting married to someone with expensive cousins.', choices: [
    { t: 'Pay early', h: 'She will remember it', cost: S => 750e3, q: S => S.cash > 4e6 ? .8 : .3, f: S => { S.trust += 6; S.flags.owed = 1; return 'You are invited to the wedding, and to all future weddings.'; } },
    { t: 'Explain that cash is tight', h: 'She has heard this before', q: .7, f: S => { S.trust -= 1; return '"At least you said it to my face," she says.'; } }] },
  owed: { who: 'tola', w: 5, when: S => S.flags.owed === 1, title: 'Mama Tola returns a favour', text: () => 'She has spoken to people. The market union will try whatever you are selling.', choices: [
    { t: 'Thank her', h: 'A gift of customers', f: (S, x) => { S.flags.owed = 2; hit(x.v, 1.25); S.cash += 500e3; return 'Forty traders arrive before breakfast.'; } }] },
  talent: { who: 'orch', w: 4, when: S => S.agents.length > 1, title: (S, x) => `${x.a.name} has an idea`, text: (S, x) => `${x.a.name} wants a month to learn something new. It has prepared slides.`, choices: [
    { t: 'Pay for the upgrade', h: 'One skill level up, if it has room', cost: (S, x) => x.u * .6, q: .8, f: (S, x) => { x.a.skill = Math.min(5, x.a.skill + 1); return `${x.a.name} comes back sharper, and insists on showing the slides.`; } },
    { t: 'Not this month', h: 'Nothing changes', q: .6, f: () => 'The slides are filed under "later".' }] },
  breach: {
    who: 'orch', w: 5, tier: 3, when: some, title: 'Someone tried the back door', text: (S, x) => `Overnight, someone looked through the customer list of ${T(x.v)}. We do not know how much they took.`,
    choices: [
      { t: 'Shut it, fix it, tell everyone', h: 'Expensive and embarrassing for one week', cost: (S, x) => x.u * 1.2 * x.h, q: 1, f: (S, x) => { S.trust += 3; hit(x.v, .95); return 'A hard week. Then people start quoting your notice as how it should be done.'; } },
      { t: 'Fix it, say nothing', h: 'Costs nothing, until it does', q: .15, f: (S, x) => { if (rnd(S) < .35) return 'It stays quiet. You check the news every morning for a year.'; S.trust -= 22 * x.h * x.shield; hit(x.v, .7); return 'The list turns up for sale. So does the date you found out.'; } },
    ],
  },
  bankoffer: { who: 'bank', w: 3, tier: 2, when: S => creditLimit(S) > 1e6 && !S.debt, title: 'The bank is feeling generous', text: S => `You qualify for ${m(creditLimit(S))}, today, no questions. The banker does not say when the questions start.`, choices: [
    { t: 'Take half', h: 'Interest is charged every month until you repay', q: S => S.cash < 3e6 ? .7 : .4, f: S => { const n = creditLimit(S) / 2; S.debt += n; S.cash += n; return 'It lands before you finish your tea.'; } },
    { t: 'No thank you', h: 'You can still borrow later from the Money page', q: S => S.cash < 1e6 ? .4 : .8, f: () => 'The banker leaves the form. The banker always leaves the form.' }] },
  flood: { who: 'orch', w: 4, tier: 2, title: 'Rain, sideways', text: () => 'The ground floor has two inches of water and one confused crab.', choices: [
    { t: 'Repair it properly', h: 'Once', cost: (S, x) => x.u * .8 * x.h, q: .9, f: () => 'New drains, dry sockets. The crab is relocated.' },
    { t: 'Mop and carry on', h: 'May come back', q: .35, f: (S, x) => { if (rnd(S) < .45) return 'It dries out. Mostly.'; lose(S, x.u * 1.7 * x.h); return 'The second rain finds the sockets.'; } }] },
  award: { who: 'press', w: 3, when: S => S.trust > 62 && some(S), title: 'You have won something', text: () => 'A business award, real, no fee. They need a photograph and one sentence of advice.', choices: [
    { t: '"We ask customers first."', h: 'Public trust rises', f: (S, x) => { S.trust += 6; hit(x.v, 1.08); return 'It is printed on a mug within the month.'; } },
    { t: '"Move fast, sleep never."', h: 'More headlines, less trust', f: (S, x) => { S.trust -= 3; hit(x.v, 1.16); return 'Rex Cole shares it with a flame picture.'; } }] },
  currencywin: { who: 'bank', w: 4, tier: 4, when: S => live(S).some(v => v.reg.af), title: 'Money stuck across a border', text: (S, x) => `${m(x.u * 2)} of your sales is held by a payment company in another country. It says "processing".`, choices: [
    { t: 'Hire a local lawyer', h: 'Slow, usually works', cost: (S, x) => x.u * .5 * x.shield, q: .9, f: (S, x) => { S.cash += rnd(S) < .85 ? x.u * 1.6 : 0; return 'Letters are exchanged. Stamps are involved. Most of it comes home.'; } },
    { t: 'Accept half now', h: 'Certain and immediate', q: .65, f: (S, x) => { S.cash += x.u; return 'Half arrives by evening. You try not to think about the other half.'; } }] },
  buyout: { who: 'rex', w: 0, title: 'Rex Cole crosses the road', text: S => `Rex has come in person, with a folder. "${m(S.cash * .5 + monthlyRevenue(S) * 8 + 4e6)} for a third of it. You keep the name. I keep my sleep."`, choices: [
    { t: 'Sell Rex a third', h: 'A great deal of cash. Rex sits on your board and Apex stops copying you.', q: S => S.cash < 5e6 ? .6 : .35, f: S => { S.cash += S.cash * .5 + monthlyRevenue(S) * 8 + 4e6; S.own *= .67; S.rival *= .3; S.flags.rexin = 1; return 'Rex puts a chair by your window and sits in it.'; } },
    { t: 'Show Rex the door, kindly', h: 'You keep it all, and Apex tries harder', q: .85, f: S => { S.rival = clamp(S.rival + 15); S.trust += 5; return '"Worth asking," says Rex, and takes a biscuit.'; } }] },
  offer: { who: 'judge', w: 0, title: 'Access, for a small favour', text: (S, x) => `An official can open a new market for ${T(x.v)} this week instead of this year. There would be no receipt.`, choices: [
    { t: 'Refuse, and write it down', h: 'Slower, clean', q: 1, f: S => { S.trust += 8; return 'You file the note. Eight months later that note saves somebody else.'; } },
    { t: 'Pay the favour', h: 'A quick jump in sales', cost: (S, x) => x.u, q: 0, f: (S, x) => { hit(x.v, 1.2); S.flags.bribe = 1; S.queue.push(); return 'The door opens. It does not close behind you.'; } }] },
  offerdue: { who: 'press', w: 0, when: S => S.flags.bribe, title: 'A reporter has the receipt after all', text: () => 'There was a receipt. There is always a receipt.', choices: [
    { t: 'Admit it and pay the fine', h: 'It ends here', q: .8, f: (S, x) => { lose(S, x.u * 3.5); S.trust -= 18; return 'It ends there. It costs what it costs.'; } },
    { t: 'Deny everything', h: 'It might fade', q: 0, f: (S, x) => { S.trust -= 34; hit(x.v, .6); lose(S, x.u * 2); return 'The recording is quite clear.'; } }] },
  heat: { who: 'press', w: 3, tier: 4, when: S => live(S).some(v => v.reg.gl || v.reg.af), title: 'It does not translate', text: (S, x) => `In one new market the slogan for ${T(x.v)} means "tired goat". People are being kind about it.`, choices: [
    { t: 'Hire local people to fix it', h: 'Worth doing once, properly', cost: (S, x) => x.u * .8, q: .95, f: (S, x) => { for (const k of ['af', 'gl']) if (x.v?.reg[k]) x.v.reg[k].rev *= 1.2; S.trust += 2; return 'The new slogan is better than the original.'; } },
    { t: 'Own the goat', h: 'It could go either way', q: .4, f: (S, x) => { if (rnd(S) < .4) { hit(x.v, 1.25); return 'The goat becomes a sticker. The sticker becomes a hit.'; } hit(x.v, .85); return 'The goat does not become a sticker.'; } }] },

  // Stories that come back later.
  goat: { who: 'tola', w: 4, title: 'There is a goat on the ground floor', when: S => !S.flags.goat, text: () => 'Nobody knows whose it is. It has eaten a chair cushion and looks pleased with the building.', choices: [
    { t: 'Let it stay', h: 'It seems settled', f: S => { S.flags.goat = 1; S.trust += 3; return 'Children wave at it on their way to school. Orch has given it an email address.'; } },
    { t: 'Find its owner', h: 'Somebody must be missing a goat', f: S => { S.flags.goat = -1; S.cash += 150e3; return 'A very relieved man three streets away insists on paying for the cushion.'; } }] },
  goat2: { who: 'judge', w: 9, title: 'The goat has eaten form nineteen', when: S => S.flags.goat === 1 && S.month - S.seen.goat > 2, text: () => 'Officer Danladi put it down for one moment. The officer is looking at you. The goat is looking at the officer.', choices: [
    { t: 'Fill in a new one together', h: 'It takes all afternoon', cost: (S, x) => x.u * .3, f: S => { S.flags.goat = 2; S.trust += 5; return 'By page twelve you are friends. The officer has a goat too, it turns out.'; } },
    { t: 'Blame Rex', h: 'It is technically his side of the road', f: S => { S.flags.goat = 2; S.rival = clamp(S.rival - 8); S.trust -= 3; return 'Apex spends a week proving it owns no goats.'; } }] },
  goat3: { who: 'press', w: 9, title: 'The goat is famous', when: S => S.flags.goat === 2 && S.month - S.seen.goat2 > 2, text: (S, x) => `City Desk ran one photograph. Now two hundred thousand people follow the goat. It could sell ${T(x.v)}, or it could simply be a goat.`, choices: [
    { t: 'Put it on a billboard', h: 'Sales jump. Some people find it a bit much.', f: (S, x) => { S.flags.goat = 3; hit(x.v, 1.35); S.trust -= 2; return 'The slogan is just the goat. It works.'; } },
    { t: 'Let it be a goat', h: 'The city will love you for it', f: S => { S.flags.goat = 3; S.trust += 14; return 'It sleeps in the lobby, unsponsored. People come in just to say hello, and stay.'; } }] },
  key: { who: 'orch', w: 4, title: 'A key with no lock', when: S => !S.flags.key, text: () => 'It was taped under your desk. Old brass, a paper tag, one word: "later". I have tried every door in the building.', choices: [
    { t: 'Keep it', h: 'Later, then', f: S => { S.flags.key = 1; return 'You put it in the drawer. You check the drawer more often than you need to.'; } },
    { t: 'Sell it for scrap', h: 'Brass is brass', f: S => { S.flags.key = -1; S.cash += 50e3; return 'Fifty thousand naira. It bothers you for years.'; } }] },
  key2: { who: 'tola', w: 9, title: 'Behind the water tank', when: S => S.flags.key === 1 && S.month - S.seen.key > 3, text: () => 'The plumber moved the tank and found a steel door. Mama Tola says the last tenant "left in a hurry, with a smile".', choices: [
    { t: 'Try the key', h: 'It might be nothing', f: S => { S.flags.key = 2; return 'It turns halfway and stops. It needs oil, and possibly patience.'; } },
    { t: 'Break it open', h: 'Costs a little, and it is quicker', cost: (S, x) => x.u * .3, f: S => { S.flags.key = -1; S.cash += 600e3; return 'The door gives way, and so does part of what was behind it. You save a box of old notes worth ₦600k.'; } }] },
  key3: { who: 'orch', w: 12, title: 'The door opens', when: S => S.flags.key === 2 && S.month - S.seen.key2 > 2, text: () => 'Inside: a dry little room, a lamp that still works, and one shelf. The last tenant left you a choice, in good handwriting. "Take one. Leave one for whoever comes next."', choices: [
    { t: 'The notebook of customers', h: 'Forty years of names', f: (S, x) => { S.flags.key = 3; for (const v of live(S)) hit(v, 1.25); S.trust += 6; return 'Half the names still answer the phone. "We wondered when somebody would ring."'; } },
    { t: 'The tin of money', h: 'It is heavy', f: (S, x) => { S.flags.key = 3; S.cash += x.u * 3; return 'You take the tin and leave the notebook. And, after a moment, a note of your own.'; } }] },
  rexbet: { who: 'rex', w: 5, tier: 3, title: 'Rex wants a bet', when: S => !S.flags.bet && S.month > 4, text: S => `"Four months. Whoever is earning more puts their name on the other one's building." You earn ${m(monthlyRevenue(S))} a month. Apex says it earns ${m(S.rex.rev)}. Apex says a lot of things.`, choices: [
    { t: 'Shake on it', h: 'Win a billboard and his stake, or lose yours', q: S => monthlyRevenue(S) > S.rex.rev * .8 ? .9 : .25, f: S => { S.flags.bet = S.month + 4; return 'He shakes hands like a man who has already chosen the font.'; } },
    { t: 'You have work to do', h: 'No risk, no billboard', q: S => monthlyRevenue(S) > S.rex.rev * .8 ? .5 : .9, f: S => { S.flags.bet = -1; return '"Wise," says Rex, meaning something else.'; } }] },
  betend: { who: 'rex', w: 60, tier: 3, title: 'The bet is due', when: S => S.flags.bet > 0 && S.month >= S.flags.bet, text: S => monthlyRevenue(S) > S.rex.rev ? `You: ${m(monthlyRevenue(S))}. Apex: ${m(S.rex.rev)}. Rex has read the numbers twice and is now reading the ceiling.` : `You: ${m(monthlyRevenue(S))}. Apex: ${m(S.rex.rev)}. Rex has brought a ladder and a very large banner.`, choices: [
    { t: 'Settle up', h: 'A deal is a deal', f: (S, x) => { const w = monthlyRevenue(S) > S.rex.rev; S.flags.bet = -1; if (w) { S.flags.betwon = 1; S.cash += x.u * 2; hit(x.v, 1.2); S.trust += 5; return 'Your name goes up on Apex, in yellow, four metres tall. You can see it from the bus stop.'; } lose(S, Math.min(x.u * 1.2, Math.max(0, S.cash))); S.trust -= 5; return 'APEX, says your roof, for a month. People ask if you have been bought.'; } }] },
  leftovers: { who: 'rex', w: 4, tier: 3, title: 'Apex is having a clear-out', when: S => S.month > 5 && live(S).length < 4, text: (S, x) => `Rex will sell you a finished product nobody at Apex wants to run. ${m(x.u * 2)}, as seen. He will not say why nobody wants it.`, choices: [
    { t: 'Buy it', h: 'It goes live at once. You find out what it is worth by running it.', cost: (S, x) => x.u * 2, q: S => S.cash > 8e6 ? .6 : .2, f: S => { const v = makeIdea(S, {}); Object.assign(v, { stage: 'live', q: 48, price: 'fair', done: v.work, need: v.work, pressure: 0, age: 0, bad: 0, spent: 0, reg: { ng: { rev: 2e5 } } }); S.ventures.push(v); return `It is ${base(v).name}. It works, mostly. Now find out if anyone cares.`; } },
    { t: 'Ask what is wrong with it', h: 'He will talk, for a small fee', cost: (S, x) => x.u * .25, q: .8, f: S => { S.ideas.push({ ...makeIdea(S, { d: 62 + rnd(S) * 22, mu: 66, left: 5 }), sd: 12, held: 1 }); return '"Nothing is wrong. We are just bad at it." He tells you the idea instead. It goes on your board.'; } },
    { t: 'No, thank you', h: 'Curiosity is free', q: .7, f: () => 'He puts it back in the folder. The folder is very full.' }] },
  auntie: { who: 'tola', w: 4, title: 'An auntie has invested', when: S => S.month < 20 && !S.flags.auntie, text: () => 'She has left ₦900k in an envelope, with your name, her account number and three pages of advice.', choices: [
    { t: 'Accept the money and the advice', h: 'She will want to know how it is going', q: S => S.cash < 4e6 ? .9 : .5, f: S => { S.flags.auntie = 1; S.cash += 900e3; return 'Page two is actually good.'; } },
    { t: 'Return it with thanks', h: 'Family is family', q: S => S.cash < 4e6 ? .4 : .9, f: S => { S.flags.auntie = -1; S.trust += 5; return 'She tells the whole church you are "not like the others".'; } }] },
  auntie2: { who: 'tola', w: 8, title: 'The auntie is in the lobby', when: S => S.flags.auntie === 1 && S.month - S.seen.auntie > 4, text: () => 'She has brought food, two cousins, and a question about her money.', choices: [
    { t: 'Pay her back double', h: 'She believed in you early', cost: () => 1.8e6, q: S => S.cash > 5e6 ? .9 : .3, f: S => { S.flags.auntie = 2; S.trust += 12; return 'By evening every market in Mushin has heard. Two of them become customers.'; } },
    { t: 'Give one cousin a job', h: 'He says he is good with people', when: S => S.agents.length < desks(S), q: .6, f: S => { S.flags.auntie = 2; const a = makeAgent(S, 'sell', rnd(S) < .5 ? 4 : 1, 'charming'); S.agents.push(a); return a.skill > 2 ? 'He is, annoyingly, brilliant.' : 'He is very good with people. He is less good with selling them things.'; } },
    { t: 'Ask for more time', h: 'The food is still very good', q: .5, f: S => { S.flags.auntie = 2; S.trust -= 5; return 'She nods for a long time.'; } }] },
  tax: { who: 'judge', w: 4, tier: 2, title: 'A friendly tax review', when: S => S.month > 6, text: S => S.agents.some(a => a.role === 'money') ? 'Two people with calculators would like a room and your records. Your bookkeeper has already printed them, in colour.' : 'Two people with calculators would like a room and your records. Your records are in a carrier bag.', choices: [
    { t: 'Open the books', h: 'Good records make this painless', q: S => S.agents.some(a => a.role === 'money') ? 1 : .4, f: (S, x) => { if (S.agents.some(a => a.role === 'money')) { S.cash += x.u * .5; S.trust += 3; return 'You had overpaid. They apologise. You frame the apology.'; } lose(S, x.u * 1.2 * x.h); return 'It takes them four days to understand the carrier bag, and they charge for it.'; } },
    { t: 'Hire someone to sit with them', h: 'Costs money, ends quietly', cost: (S, x) => x.u * .6, q: S => S.agents.some(a => a.role === 'money') ? .4 : .9, f: () => 'They leave after lunch, slightly disappointed.' }] },
  cheaper: { who: 'press', w: 5, title: 'Customers want it cheaper', when: some, text: (S, x) => `A petition says ${T(x.v)} costs too much. It has four hundred names. ${x.v?.price === 'low' ? 'You already charge the lowest price on the street.' : 'You recognise some of them from the queue.'}`, choices: [
    { t: 'Lower the price', h: 'More customers, less from each', q: (S, x) => x.v?.price === 'high' && x.v.mu < 62 ? .95 : .4, f: (S, x) => { if (x.v) x.v.price = 'low'; S.trust += 5; return 'The petition becomes a thank-you card. The margins become thinner.'; } },
    { t: 'Keep the price, explain why', h: 'It works if the product is good', q: (S, x) => x.v?.q > 62 ? .95 : .35, f: (S, x) => { if (x.v?.q > 62) { S.trust += 2; return 'You show them what it saves. Most of them were hoping you would say no.'; } hit(x.v, .82); return 'You explain. They look at the product, then at the price, then at the door.'; } },
    { t: 'Fix what they complain about instead', h: 'It is rarely the price', cost: (S, x) => x.u * .5, q: (S, x) => x.v?.q <= 62 ? .95 : .5, f: (S, x) => { if (x.v) x.v.q = clamp(x.v.q + 12); return 'Three small repairs. Nobody mentions the price again.'; } }] },
  hackday: { who: 'orch', w: 5, title: 'The agents want a free day', when: S => S.agents.length > 2, text: () => 'No tasks, no targets. They promise to build something. They will not say what.', choices: [
    { t: 'Give them the day', h: 'Could be a toy, could be a gem', q: S => runway(S) > 4 ? .85 : .4, f: S => { if (rnd(S) < .6) { const i = makeIdea(S, { d: 60 + rnd(S) * 32, left: 6 }); i.held = 1; S.ideas.unshift(i); return `They made a working sketch of ${base(i).name}. It is on your board, and Apex has not seen it.`; } return 'They made a hat that tells you when it is raining.'; } },
    { t: 'Not while cash is tight', h: 'There is work to do', q: S => runway(S) > 4 ? .4 : .85, f: S => { const v = S.ventures.find(v => v.stage === 'building'); if (v) v.done += 3; return 'They go back to work, quietly, and get rather a lot done.'; } }] },
  outsider: { who: 'orch', w: 4, tier: 2, title: 'A stranger applies for a job', when: S => S.agents.length < desks(S), text: () => 'No references. It says it is the best seller in West Africa. It also says it invented the stapler.', choices: [
    { t: 'Take the chance', h: 'Half of what it says may be true', q: .55, f: S => { const good = rnd(S) < .5, a = makeAgent(S, 'sell', good ? 5 : 1, good ? 'charming' : 'quick'); S.agents.push(a); return good ? `${a.name} sells the desk it is sitting at, twice, before lunch. Astonishing.` : `${a.name} did not invent the stapler.`; } },
    { t: 'Set a trial task first', h: 'Costs a little. You will know.', cost: (S, x) => x.u * .35, q: .95, f: S => { if (rnd(S) < .5) { const a = makeAgent(S, 'sell', 5, 'charming'); S.agents.push(a); return `It passes, laughing. ${a.name} starts today.`; } return 'It fails the trial, congratulates itself and leaves.'; } }] },
  wedding: { who: 'tola', w: 4, title: 'The hall next door has lost its power', when: S => S.month > 2, text: S => has(S, 'power') ? 'Six hundred guests, a silent band and a bride on the phone to me. You have batteries. I am only mentioning it.' : 'Six hundred guests, a silent band and a bride on the phone to me. You have one generator. I am only mentioning it.', choices: [
    { t: 'Run a cable over the wall', h: 'Your own work may slow this month', q: S => has(S, 'power') ? 1 : .5, f: S => { S.trust += 9; if (!has(S, 'power')) S.outage = Math.max(S.outage, 1); return has(S, 'power') ? 'The band starts mid-song. Your name is in the vote of thanks, twice.' : 'The band plays. Your agents work by torchlight and hum along.'; } },
    { t: 'Charge them for it', h: 'Business is business', q: .4, f: (S, x) => { S.cash += x.u * .8; S.trust -= 5; return 'They pay. The speech about you is short.'; } }] },
  jollof: { who: 'press', w: 4, tier: 3, title: 'A cook-off with Accra', when: S => S.month > 5, text: () => 'A Ghanaian start-up has challenged you to a public jollof contest. The whole continent is watching, for once.', choices: [
    { t: 'Cook to win', h: 'Pride is at stake', cost: (S, x) => x.u * .3, f: S => { if (rnd(S) < .5) { S.trust += 9; return 'You win by one vote. Accra demands a recount for the rest of time.'; } S.trust += 2; for (const v of live(S)) if (v.reg.af) v.reg.af.rev *= 1.2; return 'You lose, gracefully, on live television. Accra adores you for it.'; } },
    { t: 'Suggest cooking together', h: 'Nobody will be satisfied', f: S => { const v = top(S); if (v) v.know.af ??= Math.round(fit(v, 'af')); return `One pot, two flags, endless argument. Over the washing-up they tell you honestly how ${T(v)} would do across Africa. It is on your map.`; } }] },
  applause: { who: 'orch', w: 3, title: 'A letter, by hand', when: S => S.trust > 58 && some(S), text: (S, x) => `Someone has written to say ${T(x.v)} saved their shop. There are two pages and a pressed flower.`, choices: [
    { t: 'Read it to everyone', h: 'They will work harder for it', f: S => { for (const v of live(S)) v.q = clamp(v.q + 5); return 'Nobody says anything for a moment. Then everybody goes back to work a little faster.'; } },
    { t: 'Ask to publish it', h: 'People trust people', f: (S, x) => { hit(x.v, 1.12); S.trust += 3; return 'She says yes, if you spell her name properly. You do.'; } }] },
  // ---- the empire: these need branch offices or a headquarters away from Yaba ----
  branch: { who: 'orch', w: 6, when: S => S.offices?.length > 0, title: S => `The ${office(S)} office has gone quiet`, text: S => `Nobody in ${office(S)} has sent a report for three weeks. The last one said "all is well" and was signed by the cleaner.`, choices: [
    { t: 'Go there yourself', h: 'A ticket, and a week of your time', cost: (S, x) => x.u * .4, q: .95, f: (S, x) => { hit(x.v, 1.12); S.trust += 2; return 'Everyone was fine, busy, and terrified of the report form. You throw the form away. Sales jump.'; } },
    { t: 'Send your best agent', h: 'It comes back knowing more', q: .75, f: (S, x) => { if (x.a.skill < 5 && rnd(S) < .6) { x.a.skill++; return `${x.a.name} sorts it out in a day and returns with a skill, a hat and a new accent.`; } return `${x.a.name} sorts it out. The hat was non-refundable.`; } },
    { t: 'Assume all is well', h: 'It did say so', q: .15, f: (S, x) => { if (rnd(S) < .4) return 'All is, in fact, well.'; lose(S, x.u * 1.6 * x.h); return 'All was not well. The cleaner had been running the office, and rather better than the manager.'; } }] },
  welcome: { who: 'press', w: 14, gap: 6, when: S => S.flags.moved && S.month - S.flags.moved < 4 && S.hq !== 'yaba', title: S => `${CITIES[S.hq].short} wants to know who you are`, text: S => `You are new here. A local radio station will give you ten minutes, live, at breakfast. All of ${CITIES[S.hq].short} listens to it in traffic.`, choices: [
    { t: 'Talk about their problems, not your tower', h: 'You will need to have asked around first', q: 1, cost: (S, x) => x.u * .25, f: (S, x) => { S.trust += 8; hit(x.v, 1.08); return 'You mention the one junction everybody hates. The phones do not stop.'; } },
    { t: 'Tell them how big you are', h: 'It worked at home', q: .3, f: S => { S.trust -= 4; S.rival = clamp(S.rival - 4); return 'They play a song over your last two minutes.'; } },
    { t: 'Let Orch do it', h: 'What could go wrong', q: .5, f: (S, x) => { if (rnd(S) < .5) { S.trust += 11; return 'Orch is asked back. Orch now has a weekly slot and a theme tune.'; } S.trust -= 3; return 'Orch reads the terms and conditions, in full, with feeling.'; } }] },
  suitor: { who: 'rex', w: 4, gap: 14, when: S => S.offices?.some(k => k !== 'yaba'), title: S => `Rex wants your ${office(S, 1)} office`, text: S => `"I will give you ${m(officePrice(office(S, 2)) * 1.6)} for it, today," says Rex. "I need somewhere to put my trophies." Rex does not have trophies.`, choices: [
    { t: 'Sell it to Rex', h: 'Well above what it is worth. You lose the city, the desks and the rank progress it counts for.', when: S => S.agents.length <= desks(S) - 3, q: S => S.cash < officePrice(office(S, 2)) ? .85 : .5, f: S => { const k = office(S, 2); S.offices = S.offices.filter(o => o !== k); S.cash += officePrice(k) * 1.6; S.rival = clamp(S.rival + 8); return 'He measures the shelves before you have left the building.'; } },
    { t: 'Keep it', h: 'The answer is no', q: S => S.cash < officePrice(office(S, 2)) ? .5 : .9, f: S => { S.trust += 2; return '"Then I shall open next door," says Rex, and does not.'; } }] },
  visitor: { who: 'tola', w: 6, gap: 40, when: S => S.hq !== 'yaba' && S.month - S.flags.moved > 2, title: S => `Mama Tola has come to see ${CITIES[S.hq].short}`, text: S => S.offices.includes('yaba') ? 'She has walked every floor and touched every wall. "So," she says. "You kept my roof as well. Good. A person who sells the first pot forgets how to cook."' : 'She has walked every floor and touched every wall. "So," she says. "And my roof? You left it, just like that?"', choices: [
    { t: 'Ask her what you are getting wrong', h: 'She has a list', q: .95, f: S => { S.trust += 4; for (const v of live(S)) v.q = clamp(v.q + 8); return 'It is a long list and she is right about all of it. Every product is better by Friday.'; } },
    { t: 'Give her a tour of the good parts', h: 'She has already seen the other parts', q: .5, f: S => { S.trust += 2; return 'She nods at each floor, and then asks why the lift smells.'; } }] },
  twooffices: { who: 'orch', w: 5, when: S => S.offices?.length > 1 && some(S), title: 'Two offices, one customer', text: S => `${CITIES[S.offices[0]].short} and ${CITIES[S.offices[1]].short} both signed the same customer, at different prices. The customer finds this very funny.`, choices: [
    { t: 'Honour the lower price', h: 'It costs you, and they will tell people', cost: (S, x) => x.u * .5, q: .9, f: (S, x) => { S.trust += 6; hit(x.v, 1.1); return 'They tell people. People come.'; } },
    { t: 'Give every office the same price list', h: 'Slower this month, tidier for good', q: .8, f: (S, x) => { hit(x.v, .97); if (x.v) x.v.q = clamp(x.v.q + 6); return 'It takes one page. It should have been done a year ago.'; } },
    { t: 'Let them fight it out', h: 'Competition is healthy, says someone', q: .2, f: (S, x) => { hit(x.v, .88); return 'Both offices win. The customer leaves.'; } }] },
  // ---- companies you have dealings with ----
  lemon: { who: 'press', w: 90, when: S => S.flags.lemon > 0 && S.month >= S.flags.lemon, title: 'The buyer has opened the box', text: S => `${COMPANIES[S.flags.lemonco]?.name || 'The quiet buyer'} has found what you did not mention about the product you sold for ${m(S.flags.lemonp)}. They have the messages. All of them.`, choices: [
    { t: 'Give half the money back and say sorry', h: 'Expensive, and it ends', cost: S => S.flags.lemonp * .5, q: .9, f: S => { S.flags.lemon = 0; const c = S.cos[S.flags.lemonco]; if (c) c.rel -= 10; return 'They take the money and the apology. They frame neither.'; } },
    { t: 'See them in court', h: 'You did hide it', q: .05, f: S => { S.flags.lemon = 0; const c = S.cos[S.flags.lemonco]; if (c) c.rel -= 60; S.trust -= 16; lose(S, S.flags.lemonp * (rnd(S) < .7 ? .9 : .2)); return 'The judge reads your messages aloud, in order, with pauses.'; } }] },
  mayday: { who: 'bank', w: 9, gap: 9, when: S => sinking(S), title: S => `${COMPANIES[sinking(S)].name} is in trouble`, text: S => `${COMPANIES[sinking(S)].owner} has come to see me about a loan, and I said no. You did not hear it from me. They would listen to almost anyone today.`, choices: [
    { t: 'Lend a hand for a 15% share', h: 'They get stronger, and they remember it', cost: S => companyPrice(S, sinking(S)) * .13, q: .85, f: S => { const c = S.cos[sinking(S)]; c.stake = Math.min(1, c.stake + .15); c.form = clamp(c.form + 14); c.rel += 35; return 'You shake hands across a table with three chairs missing. They will not forget it.'; } },
    { t: 'Offer to buy the whole thing', h: 'A low price, if you can pay it. You have not seen the books.', when: S => S.cash > askPrice(S, sinking(S)) * .7, q: .6, f: S => { const k = sinking(S); openDeal(S, 'buyout', askPrice(S, k)); S.deal.co = k; return ''; } },
    { t: 'Let them sink', h: 'One competitor fewer to worry about, for now', q: .5, f: S => { const c = S.cos[sinking(S)]; c.form = clamp(c.form - 10); c.rel -= 12; for (const v of live(S)) v.pressure = 0; return 'You send a kind message. They read it, and do not reply.'; } }] },
  star: { who: 'press', w: 9, gap: 9, when: S => mine(S, 'sport'), title: S => `A bid for the best player at ${COMPANIES[mine(S, 'sport')].name}`, text: S => `A richer club will pay ${m(companySize(S, mine(S, 'sport')) * .14)} for your captain, tonight. The captain\u2019s mother is on the radio saying no.`, choices: [
    { t: 'Sell the captain', h: 'Money now, a weaker team', q: S => S.cos[mine(S, 'sport')].form > 65 ? .8 : .45, f: S => { const k = mine(S, 'sport'); S.cash += companySize(S, k) * .14; S.cos[k].form = clamp(S.cos[k].form - 14); S.trust -= 3; return 'Somebody burns a shirt. It turns out to be the wrong shirt.'; } },
    { t: 'Keep the captain, on better pay', h: 'The team settles', cost: S => companySize(S, mine(S, 'sport')) * .03, q: .8, f: S => { const k = mine(S, 'sport'); S.cos[k].form = clamp(S.cos[k].form + 7); S.trust += 4; return 'The mother sends jollof for the whole squad.'; } }] },
  seam: { who: 'orch', w: 9, gap: 10, when: S => S.cos?.mine?.stake > .5, title: 'Something shiny at the bottom', text: () => 'The night shift at Jos Deep has found a new seam. It may be gold. It may be a very good reflection.', choices: [
    { t: 'Survey it first', h: 'Slower, and you will know', cost: S => companySize(S, 'mine') * .015, q: .95, f: S => { S.cos.mine.form = clamp(S.cos.mine.form + 11); return 'It is mostly tin, with some gold. Mostly tin is still quite good.'; } },
    { t: 'Drill now, ask later', h: 'Could be a fortune, could be a flood', cost: S => companySize(S, 'mine') * .03, q: .35, f: S => { const ok = rnd(S) < .45; S.cos.mine.form = clamp(S.cos.mine.form + (ok ? 32 : -18)); return ok ? 'Gold. Actual gold. People start being very polite to you.' : 'Water. A great deal of water.'; } },
    { t: 'Leave it', h: 'Not every shine is yours', q: .55, f: () => 'The night shift names it after you anyway.' }] },
  strike: { who: 'tola', w: 8, gap: 9, when: S => works(S), title: S => `The workers at ${COMPANIES[works(S)].name} have stopped`, text: S => `Nobody has gone in at ${COMPANIES[works(S)].name} since Monday. They want proper boots and Sundays. I have seen the boots. I would have stopped on Sunday.`, choices: [
    { t: 'Agree to both', h: 'It costs money and it is fair', cost: S => companySize(S, works(S)) * .02, q: 1, f: S => { const c = S.cos[works(S)]; c.form = clamp(c.form + 7); S.trust += 5; return 'They are back by noon. By Friday they have beaten last month.'; } },
    { t: 'Wait them out', h: 'They have to eat. So do you.', q: .3, f: S => { const c = S.cos[works(S)]; c.form = clamp(c.form - 16); return 'They can wait longer than you can. Mama Tola has been feeding them.'; } },
    { t: 'Bring in new people', h: 'Quick, and everybody will know', q: .05, f: S => { const c = S.cos[works(S)]; c.form = clamp(c.form - 6); S.trust -= 14; return 'The new people last a week. The photographs last longer.'; } }] },
  rains: { who: 'tola', w: 9, gap: 10, when: S => S.cos?.farm?.stake > .5, title: 'The rains are late', text: () => 'Benue Green is dry to the ankle. My uncle farmed there. He said the sky owes nobody anything.', choices: [
    { t: 'Pay for pumps and pipes', h: 'Works this year and next', cost: S => companySize(S, 'farm') * .035, q: .95, f: S => { S.cos.farm.form = clamp(S.cos.farm.form + 12); return 'Green in rows. The rooster takes the credit.'; } },
    { t: 'Wait for the sky', h: 'It has always come before', q: .3, f: S => { const ok = rnd(S) < .4; S.cos.farm.form = clamp(S.cos.farm.form + (ok ? 6 : -20)); return ok ? 'It comes, eleven days late, all at once.' : 'It does not come. The rooster is quiet.'; } }] },
  onair: { who: 'press', w: 8, gap: 12, when: S => S.cos?.radio?.stake > .5 && some(S), title: 'Your own station has a story about you', text: (S, x) => `Radio Palaver has three listeners who say ${T(x.v)} overcharged them. It is true. It goes out at eight, unless somebody upstairs says otherwise.`, choices: [
    { t: 'Let it run, and refund them on air', h: 'It will sting for a week', cost: (S, x) => x.u * .4, q: 1, f: S => { S.trust += 9; S.cos.radio.form = clamp(S.cos.radio.form + 8); return 'People had assumed you owned the station to keep it quiet. Now they listen to it.'; } },
    { t: 'Have a word upstairs', h: 'You are upstairs', q: .05, f: (S, x) => { if (rnd(S) < .3) return 'It is replaced by forty minutes of highlife. Nobody finds out.'; S.trust -= 18; S.cos.radio.form = clamp(S.cos.radio.form - 14); hit(x.v, .9); return 'The presenter resigns, live, and explains why.'; } }] },
  premiere: { who: 'press', w: 9, gap: 9, when: S => S.cos?.film?.stake > .5, title: 'Two scripts, one budget', text: () => 'Reel Palace can make one film. "Lagos Must Fall" has a star, a helicopter and no second page. "My Mother\u2019s Generator" has a new writer and made the cleaner cry.', choices: [
    { t: 'The one with the helicopter', h: 'Expensive. The star has fans.', cost: S => companySize(S, 'film') * .05, q: .45, f: S => { const ok = rnd(S) < .5; S.cos.film.form = clamp(S.cos.film.form + (ok ? 22 : -14)); return ok ? 'They cheer the helicopter. They cheer it twice.' : 'The helicopter was the best actor in it.'; } },
    { t: 'The one that made the cleaner cry', h: 'Cheaper. Nobody knows the writer yet.', cost: S => companySize(S, 'film') * .015, q: .85, f: S => { const ok = rnd(S) < .65; S.cos.film.form = clamp(S.cos.film.form + (ok ? 18 : -5)); if (ok) S.trust += 3; return ok ? 'It runs for eleven weeks. Generator sales rise.' : 'Lovely reviews. Eleven of them, one per ticket.'; } },
    { t: 'Make nothing this year', h: 'Costs nothing. Studios that make no films tend to fade.', q: .3, f: S => { S.cos.film.form = clamp(S.cos.film.form - 7); return 'The cleaner takes the second script home and reads it again.'; } }] },
  mast: { who: 'judge', w: 8, gap: 12, when: S => S.cos?.phone?.stake > .5, title: 'Hailer Mobile went silent for a day', text: () => 'Forty million people could not make a call yesterday. Several say it was the best day of their lives. The regulator is not one of them.', choices: [
    { t: 'Give everyone a day of credit', h: 'A large number, times a small number', cost: S => companySize(S, 'phone') * .012, q: 1, f: S => { S.trust += 8; S.cos.phone.form = clamp(S.cos.phone.form + 6); return 'Nobody has ever been given anything by a phone company. It makes the news for a week.'; } },
    { t: 'Blame the weather', h: 'It was sunny', q: .1, f: S => { S.trust -= 11; S.cos.phone.form = clamp(S.cos.phone.form - 9); return 'It was sunny everywhere. People post photographs of the sun.'; } }] },
};
