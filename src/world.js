// The 3D street and tower. Reads the game state and never changes it.
import * as T from '../vendor/three.module.min.js';

const W = 7, D = 4.4, H = 1.9;
const COL = { workshop: '#e9774c', lab: '#4fb3a5', power: '#e8b52b', sales: '#d8536b', finance: '#5b8bc9', legal: '#8d6cab', africa: '#4c9a5b', global: '#2f7f96', garden: '#7cb563' };
const ROLE = { research: '#38b6a4', build: '#f08a3c', sell: '#e2506c', money: '#4d86d1', law: '#9270b8' };
// Four times of day, one per month in turn.
const DAY = [
  { sky: ['#5cc3c9', '#d8f1e4'], sun: '#fff3d6', si: 2.5, hemi: 1.5, lamp: 0, fog: '#cfece4' },
  { sky: ['#2f93b5', '#bfe8ee'], sun: '#ffffff', si: 2.8, hemi: 1.7, lamp: 0, fog: '#c2e6ea' },
  { sky: ['#e8664f', '#ffd9a0'], sun: '#ffb070', si: 2.4, hemi: 1.2, lamp: .55, fog: '#f7c094' },
  { sky: ['#10363f', '#3b7b7d'], sun: '#9fd4e0', si: .8, hemi: .75, lamp: 1, fog: '#2c6468' },
];
export const skyOf = m => DAY[(m - 1) % 4].sky;

export function createWorld(canvas, opts = {}) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 260);
  scene.fog = new T.Fog('#cfece4', 60, 170);
  const hemi = new T.HemisphereLight('#ffffff', '#7a8f7c', 1.5), sun = new T.DirectionalLight('#fff', 2.5);
  sun.position.set(14, 26, 20); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
  scene.add(hemi, sun, sun.target);

  let height = 3.7;
  const mats = {}, geo = {};
  const glowing = c => mat(c, { emissive: c, emissiveIntensity: .38 }); // rooms stay readable in their own shade
  const mat = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new T.MeshLambertMaterial({ color: c, ...o });
  const G = (k, f) => geo[k] ||= f();
  const box = (w, h, d, c, x = 0, y = 0, z = 0, o) => { const m = new T.Mesh(G(`b${w},${h},${d}`, () => new T.BoxGeometry(w, h, d)), typeof c === 'string' ? mat(c, o) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
  const cyl = (r1, r2, h, c, x, y, z, n = 12) => { const m = new T.Mesh(G(`c${r1},${r2},${h},${n}`, () => new T.CylinderGeometry(r1, r2, h, n)), mat(c)); m.position.set(x, y, z); m.castShadow = true; return m; };
  const ball = (r, c, x, y, z) => { const m = new T.Mesh(G('s' + r, () => new T.IcosahedronGeometry(r, 2)), mat(c)); m.position.set(x, y, z); m.castShadow = true; return m; };
  const lampM = new T.MeshBasicMaterial({ color: '#fff0b8' }), winM = new T.MeshBasicMaterial({ color: '#ffe59a' }), glowM = new T.MeshBasicMaterial({ color: '#ffe9a6', transparent: true, opacity: 0, depthWrite: false });
  function sign(text, bg, fg, w, h) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w);
    const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 1024, c.height); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    let s = c.height * .7; do { x.font = `${s}px "Lilita One", sans-serif`; s -= 4; } while (x.measureText(text).width > 940); x.fillText(text, 512, c.height * .53);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t })); return m;
  }

  // ---------- the street ----------
  const street = new T.Group(); scene.add(street);
  const flat = (w, d, c, x, y, z) => { const m = box(w, .1, d, c, x, y, z); m.castShadow = false; street.add(m); return m; };
  flat(200, 70, '#c98e5e', 0, -.12, -14); flat(200, 7, '#4a4f52', 0, -.05, 9); flat(200, 2.2, '#d9cdb8', 0, 0, 4.4); flat(200, 2, '#d9cdb8', 0, 0, 13.6); flat(200, 40, '#c98e5e', 0, -.1, 34);
  const dash = new T.InstancedMesh(new T.PlaneGeometry(1.6, .16), new T.MeshLambertMaterial({ color: '#f3efe0' }), 40), M = new T.Matrix4(), O = new T.Object3D();
  for (let i = 0; i < 40; i++) { O.position.set(-80 + i * 4, .012, 9); O.rotation.set(-Math.PI / 2, 0, 0); O.scale.set(1, 1, 1); O.updateMatrix(); dash.setMatrixAt(i, O.matrix); } street.add(dash);
  const lagoon = box(240, .1, 60, '#3f9fa6', 0, -.1, -78); lagoon.castShadow = false; street.add(lagoon);
  // neighbours: instanced blocks with roofs, water tanks and windows
  let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const paint = ['#f2c9a0', '#e8a87c', '#f3e2c2', '#9cc9bd', '#d98b73', '#c7d7a8', '#e6b8a8', '#b9cdd6'].map(c => new T.Color(c));
  const blocks = [];
  for (let row = 0; row < 5; row++) for (let i = -13; i <= 13; i++) { const x = i * 6.4 + R() * 2, z = -9 - row * 8; if (Math.abs(x) < 7.5 && row < 1) continue; blocks.push([x, z, 3.6 + R() * 2, 1.6 + R() * (2 + row * 1.1) + (R() > .9 ? 4 : 0), 3.6 + R() * 2]); }
  for (let i = -13; i <= 13; i++) if (Math.abs(i) > 2) blocks.push([i * 6.6, 1 - R() * 2, 4 + R() * 1.4, 1.8 + R() * 2.2, 3.8]);
  const bm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial(), blocks.length), rm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ color: '#9b5b42' }), blocks.length), tk = new T.InstancedMesh(new T.CylinderGeometry(.5, .5, 1, 10), new T.MeshLambertMaterial({ color: '#2b3a3d' }), blocks.length), wins = [];
  blocks.forEach(([x, z, w, h, d], i) => {
    O.rotation.set(0, 0, 0); O.position.set(x, h / 2, z); O.scale.set(w, h, d); O.updateMatrix(); bm.setMatrixAt(i, O.matrix); bm.setColorAt(i, paint[Math.floor(R() * 8)]);
    O.position.set(x, h + .1, z); O.scale.set(w + .4, .2, d + .4); O.updateMatrix(); rm.setMatrixAt(i, O.matrix);
    O.position.set(x + w * .25, h + .75, z); O.scale.set(1, 1, 1); O.updateMatrix(); tk.setMatrixAt(i, O.matrix);
    for (let y = .9; y < h - .3; y += 1.1) for (let k = -1; k <= 1; k++) wins.push([x + k * w * .3, y, z + d / 2 + .02]);
  });
  bm.receiveShadow = true; street.add(bm, rm, tk);
  const wm = new T.InstancedMesh(new T.PlaneGeometry(.5, .5), new T.MeshBasicMaterial(), wins.length);
  wins.forEach((p, i) => { M.makeTranslation(...p); wm.setMatrixAt(i, M); }); street.add(wm);
  const paintWindows = (lamp, out) => { const dark = new T.Color(lamp > .8 ? '#1d4248' : '#6d8a8c'), lit = new T.Color('#ffe08a'); wins.forEach((_, i) => wm.setColorAt(i, !out && lamp && (i * 7919 % 100) / 100 < lamp * .7 ? lit : dark)); wm.instanceColor.needsUpdate = true; };
  function palm(x, z, s = 1) { const g = new T.Group(); for (let i = 0; i < 4; i++) g.add(cyl(.12, .16, .9, '#8a6a4a', i * i * .04, .45 + i * .85, 0, 7)); for (let i = 0; i < 7; i++) { const l = new T.Mesh(G('leaf', () => { const a = new T.ConeGeometry(.26, 2, 4); a.translate(0, 1, 0); a.scale(1, 1, .25); return a; }), mat('#3f8f5a')); l.position.set(.4, 3.5, 0); l.rotation.set(0, i * .9, 0); l.rotateZ(-1.75 - (i % 2) * .2); l.castShadow = true; g.add(l); } g.position.set(x, 0, z); g.scale.setScalar(s); street.add(g); }
  [[-6.3, 4.2], [6.6, 4.4, .9], [-13, 4.3, 1.1], [13.5, 4.2], [-21, 4.4], [22, 4.2, 1.15], [-9, 14, .8], [10, 14, .9]].forEach(p => palm(...p));
  // market umbrellas
  [['#e2506c', -9.6], ['#f3f0e4', -11.6], ['#3aa394', 10]].forEach(([c, x]) => { street.add(cyl(.04, .04, 1.5, '#5b4a3a', x, .75, 4.3, 5)); const u = new T.Mesh(G('umb', () => new T.ConeGeometry(1, .5, 8)), mat(c)); u.position.set(x, 1.6, 4.3); u.castShadow = true; street.add(u, box(1, .5, .6, '#a9713f', x, .3, 4.4)); });
  // buses
  const buses = [];
  for (let i = 0; i < 4; i++) {
    const b = new T.Group(), y = i === 2 ? '#d8536b' : '#ffc916';
    b.add(box(2.7, 1, 1.2, y, 0, .85, 0), box(2.3, .42, 1.1, '#26383b', 0, 1.42, 0), box(2.4, .1, 1.2, y, 0, 1.68, 0), box(2.72, .1, 1.22, '#1a1a1a', 0, .72, 0), box(2.72, .1, 1.22, '#1a1a1a', 0, .95, 0));
    for (const x of [-.8, .8]) for (const z of [-.55, .55]) { const w = cyl(.27, .27, .2, '#1c2224', x, .27, z); w.rotation.x = Math.PI / 2; b.add(w); }
    b.traverse(o => { o.castShadow = false; });
    const dir = i % 2 ? -1 : 1; b.position.set(-30 + i * 19, 0, 9 + dir * 1.7); b.userData = { v: dir * (3.4 + i * .7) }; buses.push(b); street.add(b);
  }

  // ---------- Apex ----------
  const apex = new T.Group(); apex.position.set(-15.5, 0, -8.5); scene.add(apex);
  const apexBody = box(5, 1, 5, '#3d4c66'), apexSign = sign('APEX', '#c5303b', '#fff', 5, 1.4), bands = [];
  apex.add(apexBody, apexSign); for (let i = 0; i < 20; i++) { const b = box(5.05, .32, 5.05, winM, 0, 1 + i * 1.3, 0); b.castShadow = false; bands.push(b); apex.add(b); }

  // ---------- things that fly ----------
  const N = 90, bits = new T.InstancedMesh(new T.BoxGeometry(.26, .26, .05), new T.MeshBasicMaterial(), N), fly = [...Array(N)].map(() => ({ life: 0 })), tint = ['#ffc916', '#e2506c', '#38b6a4', '#ffffff', '#4d86d1'].map(c => new T.Color(c));
  bits.frustumCulled = false; bits.count = 0; scene.add(bits); for (let i = 0; i < N; i++) bits.setColorAt(i, tint[0]);
  function burst(n, coin) { if (opts.still) return; let k = 0; for (const b of fly) { if (k >= n) break; if (b.life > 0) continue; k++; const a = Math.random() * 6.28, s = coin ? .6 : 2 + Math.random() * 3; Object.assign(b, { x: (Math.random() - .5) * W, y: height * (coin ? .7 : .9), z: D / 2 + .4, vx: Math.cos(a) * s, vy: coin ? 3 + Math.random() * 2 : 5 + Math.random() * 4, vz: 1 + Math.random() * 2, life: coin ? 1.3 : 2.6, c: coin ? tint[0] : tint[Math.floor(Math.random() * 5)], coin }); } }
  function flyStep(dt) { let n = 0; for (const b of fly) { if (b.life <= 0) continue; b.life -= dt; b.vy -= (b.coin ? 4 : 6) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; O.position.set(b.x, b.y, b.z); O.rotation.set(b.life * 5, b.life * 7, 0); O.scale.setScalar(Math.min(1, b.life * 2)); O.updateMatrix(); bits.setMatrixAt(n, O.matrix); bits.setColorAt(n, b.c); n++; } bits.count = n; if (n) { bits.instanceMatrix.needsUpdate = true; bits.instanceColor.needsUpdate = true; } }
  const goat = new T.Group(); goat.add(box(.9, .5, .42, '#f1ece0', 0, .62, 0), box(.36, .36, .3, '#f1ece0', .58, .95, 0), box(.2, .16, .2, '#d9cbb4', .8, .88, 0), box(.05, .26, .05, '#5b4a3a', .5, 1.22, .1), box(.05, .26, .05, '#5b4a3a', .5, 1.22, -.1), box(.1, .2, .04, '#d9cbb4', .72, .72, 0)); for (const x of [-.32, .32]) for (const z of [-.13, .13]) goat.add(box(.1, .4, .1, '#cfc3ae', x, .2, z)); goat.position.set(-4.8, .05, 3.6); goat.visible = false; scene.add(goat);
  const balloon = new T.Group(); balloon.add(ball(1.5, '#e2506c', 0, 0, 0), cyl(.5, .25, .7, '#ffc916', 0, -1.6, 0), box(.7, .5, .7, '#8a5a38', 0, -2.5, 0)); balloon.visible = false; scene.add(balloon);

  // ---------- the tower ----------
  const tower = new T.Group(); scene.add(tower);
  let people = [], rises = [], sway = [], smoke = [], pick = [], key = '', floorsN = 1;
  function robot(a) {
    const g = new T.Group(), c = ROLE[a.role], b = new T.Mesh(G('body', () => new T.CapsuleGeometry(.2, .26, 4, 10)), mat(c));
    b.position.y = .42; b.castShadow = true;
    const h = new T.Mesh(G('head', () => new T.SphereGeometry(.2, 14, 10)), mat('#f4f1e6')); h.position.y = .88; h.castShadow = true;
    const f = box(.27, .15, .08, '#17302f', 0, .89, .15), e = box(.075, .075, .03, lampM, -.065, .9, .19), e2 = box(.075, .075, .03, lampM, .065, .9, .19);
    g.add(b, h, f, e, e2, cyl(.012, .012, .16, '#17302f', 0, 1.14, 0, 5), ball(.045, c, 0, 1.23, 0)); g.scale.setScalar(1.22); g.userData = { p: Math.random() * 6 }; return g;
  }
  function room(f, y, crew, slot) {
    const g = new T.Group(), c = COL[f], garden = f === 'garden'; g.position.y = y;
    g.add(box(W + .5, .2, D + .5, '#f1ead9', 0, .1, 0));
    if (garden) {
      g.add(box(W, .1, D, '#6fae5a', 0, .24, 0)); for (const [x, z] of [[-2.6, -1], [2.7, -1.2], [2.4, 1], [-1.2, -1.5]]) g.add(cyl(.09, .12, .6, '#7b5a3c', x, .55, z, 6), ball(.55, '#4c9a5b', x, 1.15, z));
      g.add(box(1.6, .1, .5, '#a9713f', 0, .6, .6), box(.1, .35, .4, '#7b5a3c', -.6, .4, .6), box(.1, .35, .4, '#7b5a3c', .6, .4, .6));
    } else {
      const wall = new T.Color(c).lerp(new T.Color('#fff'), .45).getStyle();
      g.add(box(W, H - .2, .16, glowing(wall), 0, H / 2 + .1, -D / 2 + .08), box(.16, H - .2, D, glowing(c), -W / 2 + .08, H / 2 + .1, 0), box(.16, H - .2, D, glowing(c), W / 2 - .08, H / 2 + .1, 0), box(W - .3, .03, D - .3, glowing(new T.Color(c).lerp(new T.Color('#f6efe0'), .72).getStyle()), 0, .215, 0));
      for (const x of [-1.7, 1.7]) { g.add(box(1.2, .06, .3, lampM, x, H - .12, -.2)); const q = new T.Mesh(G('glow', () => new T.PlaneGeometry(W - .4, H - .3)), glowM); q.position.set(0, H / 2 + .1, -D / 2 + .2); if (x > 0) g.add(q); }
      // what makes each floor itself
      const back = -D / 2 + .3;
      if (f === 'workshop') g.add(box(1.6, .8, .05, '#2d5b4d', -1.6, 1.2, back), box(.9, 1.3, .1, '#8a5a38', 2.4, .85, back), ball(.12, '#e9b949', 2.1, .85, back + .1));
      if (f === 'lab') for (let i = 0; i < 4; i++) g.add(cyl(.1, .16, .4, ['#e2506c', '#ffc916', '#38b6a4', '#4d86d1'][i], -1.8 + i * .6, 1.16, back + .15), box(.5, .05, .4, '#fff', -1.8 + i * .6, .93, back + .15));
      if (f === 'power') for (let i = 0; i < 6; i++) g.add(box(.7, 1.1, .6, '#33474a', -2.6 + i * .85, .78, back + .2), box(.4, .1, .02, lampM, -2.6 + i * .85, 1.1, back + .52));
      if (f === 'sales') { g.add(box(2.4, .9, .06, '#fff', 0, 1.2, back)); for (let i = 0; i < 6; i++) g.add(box(.22, .15 + i * .1, .08, '#d8536b', -.85 + i * .34, .85 + i * .05, back + .05)); }
      if (f === 'finance') { g.add(box(1.3, 1.3, .5, '#3a5575', -2.3, .87, back + .2)); const k = cyl(.32, .32, .1, '#d6dee6', -2.3, .9, back + .5, 18); k.rotation.x = Math.PI / 2; g.add(k); }
      if (f === 'legal') for (let i = 0; i < 14; i++) g.add(box(.16, .5, .3, ['#8c4a3a', '#3d6b5c', '#c79a3e', '#4a5a86'][i % 4], -1.6 + i * .19, .75 + (i > 6 ? .6 : 0), back + .1));
      if (f === 'africa' || f === 'global') { const s = ball(.55, f === 'africa' ? '#e0a340' : '#3f8fb0', 2.3, 1.05, back + .5); g.add(s, cyl(.05, .3, .3, '#6b4a30', 2.3, .38, back + .5)); if (f === 'global') g.add(box(3, .8, .05, '#17302f', -.8, 1.2, back), ...[...Array(5)].map((_, i) => box(.28, .28, .03, lampM, -1.9 + i * .55, 1.2, back + .04))); }
      crew.forEach((a, i) => {
        const n = slot, x = -W / 2 + .95 + (n > 1 ? i * (W - 1.9) / (n - 1) : 1), z = i % 2 ? .1 : .95;
        const r = robot(a); r.position.set(x, .22, z - .15); r.userData.y = .22; g.add(r); people.push(r);
        g.add(box(.85, .06, .45, '#b9814c', x, .74, z + .4), box(.06, .5, .4, '#8a5a38', x - .36, .48, z + .4), box(.06, .5, .4, '#8a5a38', x + .36, .48, z + .4), box(.32, .2, .04, '#e9e4d4', x + .2, .88, z + .42));
      });
    }
    const hitb = new T.Mesh(G('hit', () => new T.BoxGeometry(W, H, D)), new T.MeshBasicMaterial({ visible: false })); hitb.position.y = H / 2; hitb.userData.floor = f; g.add(hitb); pick.push(hitb);
    return g;
  }
  let phase = DAY[0], out = false;
  function update(S, desksOf) {
    const k = JSON.stringify([S.floors, S.agents.map(a => a.id + a.role), S.built, !!S.project]);
    if (k !== key) {
      const old = floorsN; key = k; floorsN = S.floors.length; tower.clear(); people = []; pick = []; rises = []; smoke = []; sway = [];
      const crew = [...S.agents], fl = [...S.floors].sort((a, b) => (a === 'garden') - (b === 'garden'));
      let y = 0; tower.add(box(W + 1.4, .3, D + 1.4, '#b9a98c', 0, 0, 0));
      fl.forEach((f, i) => { const n = desksOf(f), g = room(f, y + .15, crew.splice(0, n), n); tower.add(g); if (i >= old && old > 0 && !opts.still) { g.userData.to = g.position.y; g.position.y += 5; rises.push(g); } y += f === 'garden' ? .4 : H; });
      const roof = new T.Group(); roof.position.y = y + .15; tower.add(roof);
      if (!S.floors.includes('garden')) roof.add(box(W + .6, .22, D + .6, '#f1ead9', 0, .1, 0), cyl(.55, .55, 1, '#2b3a3d', 2.3, .75, -1), cyl(.6, .6, .1, '#1c2729', 2.3, 1.28, -1));
      const sg = sign('VENTURE TOWER', '#ffc916', '#1a1a1a', 5.2, 1); sg.position.set(-.4, 1.05, D / 2 - .1); roof.add(sg, box(5.4, 1.16, .1, '#1a1a1a', -.4, 1.05, D / 2 - .18), box(.1, .6, .1, '#555', -2.4, .4, D / 2 - .2), box(.1, .6, .1, '#555', 1.6, .4, D / 2 - .2));
      if (S.floors.includes('power') || S.built.includes('solar')) for (const x of [-2, -.4]) { const p = box(1.4, .06, 1.2, '#24507e', x, .7, -.9); p.rotation.x = .5; roof.add(p); }
      // generator beside the building
      tower.add(box(1.3, .8, .8, '#d95b35', 5, .5, 1.6), box(.9, .3, .82, '#2b3a3d', 5, .5, 1.6), cyl(.06, .06, .5, '#2b3a3d', 5.4, 1.1, 1.6, 6));
      for (let i = 0; i < 5; i++) { const s = new T.Mesh(G('puff', () => new T.IcosahedronGeometry(.22, 1)), mat('#7f8a88', { transparent: true, opacity: .55 })); s.position.set(5.4, 1.4, 1.6); s.userData.o = i / 5; s.visible = false; tower.add(s); smoke.push(s); }
      if (S.project) { tower.add(cyl(.12, .16, y + 7, '#ffc916', -5.4, y / 2 + 3.5, -1.5, 6)); const j = box(8, .2, .2, '#ffc916', -3, y + 6.6, -1.5); tower.add(j, cyl(.02, .02, 2, '#333', -.5, y + 5.6, -1.5, 4)); }
      const t = Math.max(12, y + 6); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: t, bottom: -12, near: 1, far: 80 }); sun.shadow.camera.updateProjectionMatrix(); height = y + 1.8;
    }
    goat.visible = S.flags.goat > 0; balloon.visible = S.best !== 'ng';
    phase = DAY[(S.month - 1) % 4]; out = S.outage > 0; const power = S.floors.includes('power') || S.built.includes('solar');
    hemi.intensity = phase.hemi; sun.color.set(phase.sun); sun.intensity = phase.si; scene.fog.color.set(phase.fog); lagoon.material.color.set(phase.lamp === 1 ? '#1f5a62' : phase.lamp ? '#d98a68' : '#3f9fa6');
    const lit = !out || power; lampM.color.set(lit ? '#fff0b8' : '#6d6a58'); glowM.opacity = lit ? phase.lamp * .3 : 0; winM.color.set(out ? '#2c3950' : phase.lamp ? '#ffd98a' : '#a9c6d6'); paintWindows(phase.lamp, out);
    smoke.forEach(s => { s.visible = out && !power; });
    const ah = 5 + S.rival * .2; apexBody.scale.y = ah; apexBody.position.y = ah / 2; apexSign.position.set(0, ah + .5, 2.56); bands.forEach((b, i) => { b.visible = 1 + i * 1.3 < ah - .4; });
    gl.shadowMap.needsUpdate = true; fit(); if (opts.still) draw(0);
  }

  // ---------- camera ----------
  let az = .42, el = .2, zoom = 1, dist = 26, tgt = 2, vw = 1, vh = 1, wantD = 26, wantT = 2;
  function fit() {
    const f = Math.tan(cam.fov * Math.PI / 360), low = opts.lift?.() || 0, need = Math.max((height + 3.4) / 2 / f / (1 - 2 * low), (W + 5.6) / 2 / f / cam.aspect);
    wantD = need * 1.04 + 3; wantT = height / 2 + .1; if (opts.still) { dist = wantD; tgt = wantT; }
  }
  function size() {
    const r = canvas.parentElement.getBoundingClientRect(); vw = Math.max(1, r.width); vh = Math.max(1, r.height);
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); gl.setSize(vw, vh, false); cam.aspect = vw / vh; const low = opts.lift?.() || 0, side = opts.side?.() || 0; low || side ? cam.setViewOffset(vw, vh, -vw * side, -vh * low, vw, vh) : cam.clearViewOffset(); cam.updateProjectionMatrix(); fit(); if (opts.still) draw(0);
  }
  const ro = new ResizeObserver(size); ro.observe(canvas.parentElement);
  const pts = new Map(); let moved = 0, pinch = 0;
  canvas.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; canvas.setPointerCapture?.(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom = Math.min(1.5, Math.max(.45, zoom * pinch / d)); pinch = d; }
    else { az = Math.min(1.05, Math.max(-1.05, az - dx * .006)); el = Math.min(.8, Math.max(.05, el + dy * .004)); } if (opts.still) draw(0);
  });
  const up = e => {
    if (pts.has(e.pointerId) && moved < 8 && e.type === 'pointerup') {
      const r = canvas.getBoundingClientRect(), ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
      const h = ray.intersectObjects(pick)[0]; if (h) opts.onFloor?.(h.object.userData.floor);
    } pts.delete(e.pointerId); pinch = 0;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.min(1.5, Math.max(.45, zoom * (1 + e.deltaY * .001))); if (opts.still) draw(0); }, { passive: false });

  let t = 0, last = 0, on = true, raf = 0;
  function draw(dt) {
    t += dt; dist += (wantD - dist) * Math.min(1, dt * 3); tgt += (wantT - tgt) * Math.min(1, dt * 3);
    const d = dist * zoom, a = az + Math.sin(t * .12) * .05; cam.position.set(Math.sin(a) * Math.cos(el) * d, tgt + Math.sin(el) * d, Math.cos(a) * Math.cos(el) * d); cam.lookAt(0, tgt, 0);
    const slow = out && glowM.opacity === 0 && smoke[0]?.visible ? .25 : 1;
    for (const p of people) { p.position.y = p.userData.y + Math.max(0, Math.sin(t * 3 * slow + p.userData.p)) * .07; p.rotation.y = Math.sin(t * .7 * slow + p.userData.p) * .35; }
    for (const b of buses) { b.position.x += b.userData.v * dt; if (b.position.x > 46) b.position.x = -46; if (b.position.x < -46) b.position.x = 46; }
    for (const s of smoke) if (s.visible) { const k = (t * .4 + s.userData.o) % 1; s.position.set(5.4 + k * .7, 1.4 + k * 2.6, 1.6); s.scale.setScalar(.5 + k * 1.8); }
    rises = rises.filter(g => { g.position.y += (g.userData.to - g.position.y) * Math.min(1, dt * 5); gl.shadowMap.needsUpdate = true; if (Math.abs(g.position.y - g.userData.to) < .01) { g.position.y = g.userData.to; return false; } return true; });
    if (goat.visible) { goat.position.x = -5.2 + Math.sin(t * .25) * 1.3; goat.rotation.y = Math.cos(t * .25) > 0 ? 0 : Math.PI; }
    if (balloon.visible) balloon.position.set(7 + Math.sin(t * .1) * 2, height + 2 + Math.sin(t * .5) * .3, -3);
    flyStep(dt); gl.render(scene, cam);
  }
  function loop(now) { raf = requestAnimationFrame(loop); if (now - last < 31) return; const dt = Math.min(.1, (now - last) / 1000); last = now; if (on && !document.hidden) draw(dt); }
  if (!opts.still) raf = requestAnimationFrame(loop);
  return { party: () => burst(70), coins: () => burst(14, true), update, size, draw, pause: v => { on = !v; }, turn: d => { az = Math.min(1.05, Math.max(-1.05, az + d)); if (opts.still) draw(0); }, zoomBy: k => { zoom = Math.min(1.5, Math.max(.45, zoom * k)); if (opts.still) draw(0); }, stop: () => cancelAnimationFrame(raf), info: () => gl.info.render };
}
