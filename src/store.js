// Saves live in this browser. Each save keeps the one before it, in case a write is cut short.
const K = 'vtg.'; let mem = {};
const get = k => { try { return localStorage.getItem(K + k); } catch { return mem[k] ?? null; } };
const put = (k, v) => { try { localStorage.setItem(K + k, v); return true; } catch { mem[k] = v; return false; } };
const parse = s => { try { return JSON.parse(s); } catch { return null; } };
export const load = k => parse(get(k)) || parse(get(k + '.bak'));
export function save(k, v) { const old = get(k); if (old && parse(old)) put(k + '.bak', old); return put(k, JSON.stringify(v)); }
export function wipe(k) { try { localStorage.removeItem(K + k); localStorage.removeItem(K + k + '.bak'); } catch { /* nothing stored */ } delete mem[k]; delete mem[k + '.bak']; }
export const profile = () => ({ done: {}, perks: {}, sound: true, best: 0, legends: 0, trophies: {}, daily: {}, ...load('profile') });
const enc = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))), dec = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
const strip = s => { if (!s) return s; const { report, ...r } = s; return { ...r, hist: s.hist.slice(-40), dec: s.dec.filter(d => d.text || d.kind === 'cash').slice(-150) }; };
export const exportCode = () => 'VT1.' + enc(JSON.stringify({ profile: load('profile'), story: strip(load('story')), free: strip(load('free')) }));
export function importCode(code) {
  const c = code.trim(); if (!c.startsWith('VT1.')) return false;
  let o; try { o = JSON.parse(dec(c.slice(4))); } catch { return false; }
  if (!o || typeof o !== 'object' || /[<>]/.test(JSON.stringify(o))) return false; // our own saves never hold markup
  for (const k of ['story', 'free']) if (o[k] && (o[k].v !== 1 || !Number.isFinite(o[k].cash) || !Array.isArray(o[k].agents))) return false;
  for (const k of ['profile', 'story', 'free']) o[k] ? save(k, o[k]) : wipe(k);
  return true;
}
