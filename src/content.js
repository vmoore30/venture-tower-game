// Ideas, agent names and events. All businesses, people and figures are invented.
import { clamp, rnd, gauss, live, top, has, ventureNet, ventureRevenue, monthlyRevenue, base, judge, creditLimit, BASE_FX, fit } from './engine.js';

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
const m = n => '₦' + (n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'm' : Math.round(n / 1e3) + 'k');
const some = S => live(S).length > 0;

// w: how likely it is to come up. tier: the hardest level of story it waits for.
// Choices: q is how sound the decision is, whatever luck does with it. The report uses q, never the outcome.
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
};
