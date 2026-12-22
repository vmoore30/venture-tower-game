// Small synthesised sounds, so there are no audio files to download.
let ctx, on = true;
export const setSound = v => { on = v; };
const TUNES = { tap: [[520, .04, .03]], good: [[523, .09, .06], [659, .09, .06], [784, .16, .06]], bad: [[300, .14, .06], [220, .24, .06]], month: [[392, .06, .04], [523, .1, .05]], event: [[440, .1, .05], [440, .1, .05], [587, .2, .05]], win: [[523, .12, .07], [659, .12, .07], [784, .12, .07], [1047, .4, .07]], floor: [[196, .08, .07], [262, .08, .07], [392, .22, .06]] };
export function play(k) {
  if (!on) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
    let t = ctx.currentTime + .01;
    for (const [f, d, v] of TUNES[k] || TUNES.tap) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d); t += d * .85; }
  } catch { /* no sound on this device */ }
}
