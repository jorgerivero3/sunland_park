// Jumping. Space, or the arrow button on a phone, is a hop; with a railing right in front of you it takes you over it. Round the openings in the upper
// floor that means down to the lower level, and at the food court's lower seating just down (or up) the steps' height. Nobody gets hurt.
// The railings note themselves in RAILS as they are built (js/world.js, js/sears.js). A leap is worked out before you leave the ground, so you always land
// where there is room to stand and never on an escalator or in a fountain.
const HOP = { v: 3.8, g: 11, reach: 1.45, told: false, dip: null };
const onEsc = (x, z, m = 0) => ESC.some(e => { const h = (x - e.x) * e.fx + (z - e.z) * e.fz; return h > -1.2 - m && h < 13.4 + m && Math.abs((x - e.x) * e.rx + (z - e.z) * e.rz) < (e.one ? 1 : 2) + m; });
const offFloor = (lv, x, y, z) => Math.abs(y - floorY(lv, x, z)) > .22 && !(lv < 2 && onEsc(x, z));      // in the middle of a jump, as others see it
const roomAt = (lv, x, z, r = .3) => { for (let i = 0; i < 8; i++) if (!canStand(lv, x + Math.cos(i * .785) * r, z + Math.sin(i * .785) * r)) return false; return canStand(lv, x, z); };
const afoot = () => started && !ME.on && !DOING.on && !DOING.busy && !PL.car && !PL.ride && !PL.seat && !PL.train && !PL.toy && !WITH.lead && !(WITH.auto && clock >= WITH.hand);
function wayOut(lv, x, z) {                     // no gap between a planter and a wall you could never walk out of
  const S = new Set(['0,0']), Q = [[0, 0]]; for (let k = 0; k < Q.length; k++) { if (Q.length > 260) return true; const [i, j] = Q[k]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (i + a) + ',' + (j + b); if (!S.has(n)) { S.add(n); if (roomAt(lv, x + (i + a) * .25, z + (j + b) * .25, .28)) Q.push([i + a, j + b]); } } } return false;
}
function heading() { const v = Math.hypot(PL.vx, PL.vz); return v > .8 ? [PL.vx / v, PL.vz / v] : [-Math.sin(PL.yaw), -Math.cos(PL.yaw)]; }
function railAhead([dx, dz] = heading()) {      // the first railing that way within reach, with nothing standing in between
  let b = null; for (const r of RAILS) {
    if (r.lv !== PL.lv) continue; const F = r.F, x = PL.x - F.ox, z = PL.z - F.oz, d = x * F.nx + z * F.nz - r.o, k = dx * F.nx + dz * F.nz; if (Math.abs(d) > HOP.reach || d * k >= 0 || Math.abs(k) < .3) continue;
    const t = -d / k, u = x * F.ux + z * F.uz + (dx * F.ux + dz * F.uz) * t; if (t > HOP.reach || b && t > b.t || u < r.p + .1 || u > r.q - .1) continue; let ok = true; for (let q = .1; q < t - .45; q += .1) if (!canStand(PL.lv, PL.x + dx * q, PL.z + dz * q)) ok = false; if (ok) b = { r, t, x: PL.x + dx * t, z: PL.z + dz * t, dx, dz };
  } return b;
}
function landing(a) {                           // where you come down: straight on if that is free, otherwise a little to one side, nearer or farther
  const r = a.r, lv = r.v ? 0 : r.lv, over = (x, z) => [[.35, 0], [-.35, 0], [0, .35], [0, -.35]].every(([i, j]) => inPoly(x + i, z + j, r.v));
  for (const w of [0, .3, -.3, .6, -.6, .9, -.9]) { const c = Math.cos(w), s = Math.sin(w), dx = a.dx * c - a.dz * s, dz = a.dx * s + a.dz * c; if (Math.abs(dx * r.F.nx + dz * r.F.nz) < .4 || (dx * r.F.nx + dz * r.F.nz) * (a.dx * r.F.nx + a.dz * r.F.nz) < 0) continue;
    for (const D of r.v ? [2, 2.4, 1.6, 2.8, 1.3, 3.2, 3.7] : [1.1, .9, 1.4, 1.8]) {
      const x = a.x + dx * D, z = a.z + dz * D; if (!roomAt(lv, x, z) || r.v && !over(x, z)) continue; let ok = true; for (let q = .3; q <= D; q += .15) { const X = a.x + dx * q, Z = a.z + dz * q; if (onEsc(X, Z, .3) || !r.v && q > .45 && !canStand(lv, X, Z)) ok = false; } if (ok && wayOut(lv, x, z)) return { x, z, lv, D };
    } } return null;
}
function jump() {
  if (!afoot() || PL.hop || $('sheet').classList.contains('on')) return; const a = PL.lv < 2 && railAhead(); if (a) { const to = landing(a); if (to) { leap(a, to); return; } toast('Something is in the way down there. Try a few steps along'); }
  PL.hop = { v: HOP.v, y: PL.y }; Sound.puff(420, 1.1, .1, .07);
}
function leap(a, to) {                          // up over the top rail, then down
  const g = HOP.g, x0 = PL.x, y0 = PL.y, z0 = PL.z, top = Math.max(y0 + .8, a.r.y + (a.r.h || 1.07) + .22), end = floorY(to.lv, to.x, to.z), v = Math.sqrt(2 * g * (top - y0)), t1 = v / g, T = t1 + Math.sqrt(2 * (top - end) / g), far = y0 - end; let t = 0;
  const land = () => { PL.hop = null; PL.lv = to.lv; PL.x = to.x; PL.z = to.z; PL.y = end; PL.cool = Math.max(PL.cool || 0, .6); };
  HOP.told = true; Sound.puff(420, 1.1, .12, .09); setTimeout(() => Sound.ping(1900, .12, .02), t1 * 700);
  DOING.busy = { leap: 1, keep: 1, key: c => c === 'Space', move(dt) {
    t = Math.min(T, t + dt); const q = Math.min(1, t / t1), p = Math.max(0, (t - t1) / (T - t1)); PL.x = x0 + (a.x - x0) * q + (to.x - a.x) * p; PL.z = z0 + (a.z - z0) * q + (to.z - a.z) * p; PL.y = y0 + v * t - g * t * t / 2; if (PL.y < H1 - 1.2) PL.lv = to.lv;
    if (t >= T) { DOING.busy = null; land(); thud(far > 2 ? 1 : .4); if (far > 2) done('leap'); }
  }, stop: land };
}
function thud(k) { HOP.dip = { t: 0, k }; Sound.foot(); if (k > .3) Sound.bump(.45 * k); }
function hopping(dt) {                          // true while you are in the air. Anything that moves you meanwhile (a door, a seat, the map) ends it
  const h = PL.hop; if (!h) return false; if (Math.abs(PL.y - h.y) > .02) { PL.hop = null; return false; } h.v -= HOP.g * dt; PL.y += h.v * dt; const f = floorY(PL.lv, PL.x, PL.z); if (h.v < 0 && PL.y <= f) { PL.y = f; PL.hop = null; thud(.25); return true; } h.y = PL.y; return true;
}
const eyeDip = () => HOP.dip ? Math.sin(Math.PI * Math.sqrt(HOP.dip.t)) * .34 * HOP.dip.k : 0;      // your knees give when you land
function stepJump(dt) {
  if (HOP.dip && (HOP.dip.t += dt / (.22 + .24 * HOP.dip.k)) >= 1) HOP.dip = null; const on = afoot(); if (TOUCH) $('bjump').hidden = !on && !(DOING.busy && DOING.busy.leap);
  if (!HOP.told && !did.leap && on && PL.lv === 1 && !$('sheet').classList.contains('on')) { const a = railAhead(); if (a && a.r.v && a.t < 1) { HOP.told = true; toast(TOUCH ? 'Tap the arrow to jump over the railing' : 'Space to jump over the railing'); } }
}
