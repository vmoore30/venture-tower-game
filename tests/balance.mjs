import * as E from '../src/engine.js'; import * as St from '../src/story.js'; import * as B from './bots.mjs';
const N = +process.argv[2] || 200, pc = x => String(Math.round(100 * x)).padStart(4) + '%';
const bots = [['careful', B.careful, 'good'], ['guesser', B.guesser, 'rand'], ['reckless', B.reckless, 'bad'], ['idle', B.idle, 'rand']];
console.log('STORY (share of games won)'.padEnd(32), bots.map(b => b[0].padStart(9)).join(''), '  careful: months, score, stars, cash-outs');
St.CHAPTERS.forEach((c, n) => {
  let row = '', extra = '';
  for (const [k, b, how] of bots) { const r = []; for (let s = 0; s < N; s++) r.push(B.play({ ...St.chapterOptions(n), seed: 1 + s * 7919 }, b, how)); const w = r.filter(x => x.over.won);
    row += pc(w.length / N).padStart(9); if (k === 'careful') extra = `  ${(w.reduce((a, x) => a + x.month - 1, 0) / w.length).toFixed(1)}/${c.months}  ${Math.round(r.reduce((a, x) => a + E.decisionScore(x).total, 0) / N)}  ${(w.reduce((a, x) => a + St.stars(x, E.decisionScore(x).total), 0) / w.length).toFixed(1)}  ${pc(r.filter(x => x.over.why === 'cash').length / N)}`; else if (k === 'reckless') extra += ` | reckless score ${Math.round(r.reduce((a, x) => a + E.decisionScore(x).total, 0) / N)}`; }
  console.log(`${n + 1} ${c.name}`.padEnd(32), row, extra);
});
console.log('\nFREE PLAY (won in 60 months / went broke / median months to win)');
for (const lv of Object.keys(E.LEVELS)) { let row = lv.padEnd(10); for (const [k, b, how] of bots) { const r = []; for (let s = 0; s < N; s++) r.push(B.play({ level: lv, seed: 1 + s * 7919, agents: [['build', 2]] }, b, how)); const w = r.filter(x => x.flags.champion).map(x => x.flags.champion).sort((a, b) => a - b); row += `  ${k} ${pc(w.length / N)}/${pc(r.filter(x => x.over).length / N)}/${w[w.length >> 1] || '-'}`; } console.log(row); }
