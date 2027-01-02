// The horn. Hold the button with the horn, or H on a keyboard, while you drive: it sounds for as long as you hold it, and everybody in the lots hears it from
// where your car is. People nearby wave, and a passing car may answer. The traffic honks as well, at whoever stands or parks in its way for a while.
const HONK = { on: new Map(), finger: null, tap: 0, since: 0, wait: false, reply: 0, blocked: new Map(), least: .2, most: 4, tones: [[392, 494], [349, 440], [277, 349]] };      // least, most: seconds one honk lasts. tones: car, SUV, truck
const canHonk = () => started && !!PL.car && !$('sheet').classList.contains('on') && !ME.on && !DOING.on && !NEWS.on;
function honkTap() { if (canHonk()) HONK.tap = clock + HONK.least; }
function honkLoud(x, z) {                       // how loud a horn out there is where you are. Inside the buildings next to nothing is left of it
  if (!started || CINEMA.at) return 0; const d = Math.hypot(x - PL.x, z - PL.z); return Math.max(0, 1 - d / 160) / (1 + (d / 16) ** 2) * (PL.lv === 2 ? 1 : .1);
}
function hornVoice(kind) {                     // two notes at once, a little rough, like the pair of horns behind a grille
  const c = Sound.ctx; if (!c || !Sound.on) return null; const t = c.currentTime, g = c.createGain(), f = c.createBiquadFilter(), p = c.createBiquadFilter(), v = c.createGain(), L = []; g.gain.value = 0; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + .02);
  p.type = 'peaking'; p.frequency.value = 1500; p.Q.value = .9; p.gain.value = 7; f.type = 'lowpass'; f.frequency.value = 3400; p.connect(f); f.connect(v); v.connect(g); g.connect(Sound.out);
  for (const n of HONK.tones[kind] || HONK.tones[0]) { const o = c.createOscillator(), a = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(n * .965, t); o.frequency.linearRampToValueAtTime(n, t + .045); a.gain.value = .085; o.connect(a); a.connect(p); o.start(t); L.push(o); }
  return { loud(k, now) { now ? g.gain.setValueAtTime(k, c.currentTime) : g.gain.setTargetAtTime(k, c.currentTime, .06); }, stop() { const e = c.currentTime; v.gain.cancelScheduledValues(e); v.gain.setTargetAtTime(0, Math.max(e, t + .03), .022); for (const o of L) o.stop(e + .25); L[0].onended = () => g.disconnect(); } };
}
// who: 'me', another player, or one of the cars going by. where: its place and kind now, or nothing once it can't honk any more
function hornOn(who, where, secs) { const at = where(); hornOff(who); if (!at) return; const v = hornVoice(at[2]); if (v) v.loud(honkLoud(at[0], at[1]), true); HONK.on.set(who, { v, where, end: clock + secs }); }
function hornOff(who) { const h = HONK.on.get(who); if (!h) return; HONK.on.delete(who); if (h.v) h.v.stop(); }
function heardHonk(id, on) {                   // another player's horn went down, or came up
  const o = LIVE.others.get(id); if (!o) return; if (!on) { hornOff(id); return; } const t0 = clock; hornOn(id, () => LIVE.others.get(id) === o && (o.pose === 2 || clock - t0 < .8) && [o.x, o.z, Math.min(2, Math.floor(o.car / 20))], HONK.most + .5); honkedAt(o.x, o.z);      // their figure is a moment behind, so it may only now be getting in
}
function honkedAt(x, z) {                      // the nearest few people out there look up and wave. They turn to you, so only when it happens close to you
  if (PL.lv !== 2 || Math.hypot(x - PL.x, z - PL.z) > 12) return; const gap = s => Math.hypot(s.x - x, s.z - z); people.p.filter(s => s && !s.off && !s.riding && s.lv === 2 && !(s.hi > 0) && gap(s) > 4 && gap(s) < 16).sort((a, b) => gap(a) - gap(b)).slice(0, 3).forEach((s, i) => { s.hi = 1.6 + i * .25; s.hd = .3 + i * .25; });
}
const carKind = m => m.t ?? m.k ?? 0, beeps = (m, n) => { for (let i = 0; i < n; i++) setTimeout(() => { if (m.x !== undefined) hornOn(m, () => [m.x, m.z, carKind(m)], i === n - 1 && n > 1 ? .34 : .16); }, i * 290); };
function honkBack() {                          // somebody going by answers
  if (clock < HONK.reply) return; let b = null, m = 32; for (const L of [movers, ROADCARS]) for (const c of L) { if (c.x === undefined) continue; const d = Math.hypot(c.x - PL.x, c.z - PL.z); if (d < m) { m = d; b = c; } } if (!b || Math.random() < .35) return; HONK.reply = clock + 7; setTimeout(() => beeps(b, 2), 650 + Math.random() * 500);
}
function stuckBy(c, v) {                         // a car that has stopped with you right in front of it
  if (c.x === undefined || c.a === undefined || v > .5) return false; const dx = PL.x - c.x, dz = PL.z - c.z, s = Math.sin(c.a), k = Math.cos(c.a), u = dx * s + dz * k; return u > 1.5 && u < 12 && Math.abs(dx * k - dz * s) < (PL.car ? 3 : 2);
}
function stepHonk(dt) {
  const H = HONK, b = $('bhonk'), can = canHonk(); if (b.hidden === !!PL.car) { b.hidden = !PL.car; if (!PL.car) H.finger = null; }
  const held = can && (!!keys.KeyH || H.finger !== null || clock < H.tap), mine = H.on.has('me'); if (!held) H.wait = false;
  if (held && !mine && !H.wait) { hornOn('me', () => PL.car && [PL.x, PL.z, PL.car.t], 99); H.since = clock; H.wait = true; b.classList.add('go'); sayLive({ t: 'o', y: 1 }); honkedAt(PL.x, PL.z); honkBack(); countOnce('Did', { what: 'Honk', where: countPlace() }); }
  else if (mine && (!held && clock - H.since >= H.least || clock - H.since > H.most || !PL.car)) { hornOff('me'); b.classList.remove('go'); sayLive({ t: 'o', y: 0 }); }
  for (const [who, h] of H.on) { const at = h.where(); if (!at || clock > h.end) { hornOff(who); continue; } if (h.v) h.v.loud(honkLoud(at[0], at[1])); }
  // whoever has waited for you long enough says so: a short one first, then twice, and after that they give up
  const here = started && PL.lv === 2 && !aloft(); for (const L of [movers, ROADCARS]) for (const c of L) { const w = H.blocked.get(c); if (!here || !stuckBy(c, L === movers ? c.v : c.u)) { if (w && (w.off += dt) > 1.5) H.blocked.delete(c); continue; } if (!w) { H.blocked.set(c, { t: 0, n: 0, off: 0, next: 3.5 + Math.random() * 2 }); continue; } w.off = 0; w.t += dt; if (w.t > w.next && w.n < 3) { beeps(c, ++w.n > 1 ? 2 : 1); w.next = w.t + 6 + Math.random() * 5; } }
}
function honkButton() {
  const b = $('bhonk'), up = e => { if (e.pointerId === HONK.finger) HONK.finger = null; }; b.addEventListener('pointerdown', e => { if (HONK.finger !== null || e.button > 0) return; HONK.finger = e.pointerId; honkTap(); try { b.setPointerCapture(e.pointerId); } catch (_) { } }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, up);
  b.addEventListener('contextmenu', e => e.preventDefault()); b.onclick = e => { if (!e.detail) honkTap(); b.blur(); }; addEventListener('blur', () => { HONK.finger = null; });
}
