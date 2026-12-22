// The empire in free play: ranks to climb, cities to run the business from, and the rich list to pass.
// Only data here. The rules that use it are in engine.js. Every person and figure is invented.

// gift: what a headquarters there gives you. A branch office gives half as much.
// size: how big the new ideas are. rent: what floors cost there, compared with Yaba.
export const CITIES = {
  yaba: { name: 'Yaba, Lagos', short: 'Yaba', stage: 0, cost: 2e6, home: true, rent: 1, size: 1, gift: { cost: .05 }, does: 'Agents cost 5% less', say: 'Where it started. Mama Tola still owns the roof.' },
  island: { name: 'Victoria Island, Lagos', short: 'Victoria Island', stage: 1, cost: 7e6, rent: 1.8, size: 1.35, gift: { growth: .15 }, does: 'Products grow 15% faster', say: 'Customers with money, traffic with opinions.' },
  abuja: { name: 'Abuja', short: 'Abuja', stage: 1, cost: 6e6, rent: 1.5, size: 1.25, gift: { shield: .3, trust: .6 }, does: 'Rules and fines hurt 30% less, and trust rises', say: 'Wide roads. Everybody knows somebody who signs things.' },
  kano: { name: 'Kano', short: 'Kano', stage: 1, cost: 4e6, rent: 1.1, size: 1.2, gift: { push: .4, fuel: .4 }, does: 'Campaigns and fuel cost 40% less', say: 'They were trading here a thousand years before you had a logo.' },
  accra: { name: 'Accra, Ghana', short: 'Accra', stage: 2, cost: 60e6, rent: 2.2, size: 1.7, gift: { af: .2, border: .3 }, does: 'African markets are 20% bigger and opening abroad costs 30% less', say: 'Do not mention jollof in the first meeting.' },
  nairobi: { name: 'Nairobi, Kenya', short: 'Nairobi', stage: 2, cost: 70e6, rent: 2.3, size: 1.75, gift: { sharp: .25, build: .2 }, does: 'Tests are 25% clearer and building is 20% faster', say: 'Half the street is already testing something.' },
  joburg: { name: 'Johannesburg, South Africa', short: 'Johannesburg', stage: 2, cost: 90e6, rent: 2.6, size: 1.95, gift: { prod: .18 }, does: 'Products cost 18% less to run', say: 'Built on gold. Keeps its receipts.' },
  dubai: { name: 'Dubai', short: 'Dubai', stage: 3, cost: 500e6, rent: 4, size: 2.6, gift: { cost: .25 }, does: 'Agents cost 25% less', say: 'Your tower is, for once, one of the short ones.' },
  london: { name: 'London', short: 'London', stage: 3, cost: 700e6, rent: 5, size: 2.8, gift: { growth: .35 }, does: 'Products grow 35% faster', say: 'It is raining. They say it is not.' },
  newyork: { name: 'New York', short: 'New York', stage: 3, cost: 900e6, rent: 6, size: 3.2, gift: { gl: .35 }, does: 'Worldwide markets are 35% bigger', say: 'Nobody looks up. You will have to build higher.' },
};
export const STAGES = ['Home', 'Nigeria', 'Africa', 'The world'];
export const STAGE_RANK = [0, 1, 3, 5]; // the rank that opens each stage

// worth: what your share is worth. biz: products that pay for themselves. cities: headquarters and branches together.
export const RANKS = [
  { name: 'Hustler', worth: 0, biz: 0, cities: 1, opens: [] },
  { name: 'Shop owner', worth: 25e6, biz: 1, cities: 1, opens: ['Move your headquarters to Victoria Island, Abuja or Kano', 'Open branch offices'] },
  { name: 'Local boss', worth: 70e6, biz: 2, cities: 1, opens: ['The Africa desk, so products can sell across the continent', 'Run four businesses without strain'] },
  { name: 'Oga', worth: 200e6, biz: 2, cities: 2, opens: ['Move your headquarters to Accra, Nairobi or Johannesburg'] },
  { name: 'Chairman', worth: 600e6, biz: 3, cities: 3, opens: ['The Global desk, so products can sell worldwide', 'Landmarks', 'Run five businesses without strain'] },
  { name: 'Continental boss', worth: 1.5e9, biz: 4, cities: 4, opens: ['Move your headquarters to Dubai, London or New York'] },
  { name: 'Mogul', worth: 4e9, biz: 4, cities: 5, opens: ['Run six businesses without strain', 'One last rank to reach'] },
  { name: 'Legend', worth: 10e9, biz: 5, cities: 7, world: true, opens: ['Nothing is locked. Nobody is above you.'] },
];
export const ROOM = [3, 3, 4, 4, 5, 5, 6, 6];
export const RICH = [['Auntie Bisi', 'frozen fish', 18e6], ['Dr Loud', 'motivational tapes', 45e6], ['The Okoro twins', 'roofing sheets', 120e6], ['Madam Horn', 'bus parks', 320e6], ['Baba Mattress', 'beds', 800e6], ['Lady Lagoon', 'hotels', 2e9], ['The Prince of Tiles', 'tiles', 4.5e9], ['Mr Quiet', 'nobody knows', 8.5e9]];
