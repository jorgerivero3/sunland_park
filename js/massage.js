// Massage chairs in the hall in front of The Greenery, and along the mirror wall under the corner court's escalator: brown recliners with a box on the arm that takes dollar bills. Sit down, put one in, and it goes to work on your back.
// Remembered by somebody who shopped here. How many there were, exactly where they stood and what they looked like are guesses.
const MASSAGE = [], MASSAGE_AT = [...[-132.7, -131.3, -129.9, -128.5].map(x => [x, 13.4, 0, 1]), ...[-.2, -1.6, -3, -4.4].map(z => [17.32, z, -1, 0])], KNEAD = { T: 26, last: 0, still: matchMedia('(prefers-reduced-motion:reduce)').matches };      // T: seconds a dollar lasts

// ---- the chairs -----------------------------------------------------------------------------------------------
function slabOf(F, u0, u1, y, pts, col, k = 1) {        // a side view [depth, height], convex, drawn as wide as u0 to u1
  const n = pts.length, md = pts.reduce((a, p) => a + p[0], 0) / n, mh = pts.reduce((a, p) => a + p[1], 0) / n;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let up = (q[0] - p[0]) / L; if (((p[1] + q[1]) / 2 - mh) * up < 0) up = -up;
    quad('flat', V(F, u0, y + p[1], p[0]), V(F, u1, y + p[1], p[0]), V(F, u1, y + q[1], q[0]), V(F, u0, y + q[1], q[0]), col, undefined, k * (.86 + .24 * up));
    for (const u of [u0, u1]) quad('flat', V(F, u, y + mh, md), V(F, u, y + p[1], p[0]), V(F, u, y + q[1], q[0]), V(F, u, y + mh, md), col, undefined, k * .8);
  });
}
function cushion(F, u0, u1, y, a, b, t, col, k) {       // a padded bar from a to b, t thick, its long edges rounded off
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / L, h = (b[1] - a[1]) / L, r = Math.min(t * .5, L * .35), P = (s, o) => [a[0] + x * s - h * o, a[1] + h * s + x * o];
  slabOf(F, u0, u1, y, [P(0, r - t / 2), P(r * .3, -t / 2 + r * .3), P(r, -t / 2), P(L - r, -t / 2), P(L - r * .3, -t / 2 + r * .3), P(L, r - t / 2), P(L, t / 2 - r), P(L - r * .3, t / 2 - r * .3), P(L - r, t / 2), P(r, t / 2), P(r * .3, t / 2 - r * .3), P(0, t / 2 - r)], col, k);
}
function massageChair(x, z, nx, nz) {           // nx, nz: the way its back is turned
  const F = Frame(x, z, nx, nz), y = 0, skin = '#463d39', soft = '#5a4f49', trim = '#8b8f92'; lvl = 0; shadow(F, -.42, .42, -.55, .5, y);
  box(F, -.34, .34, y, y + .2, -.3, .42, '#17181a'); cushion(F, -.31, .31, y, [-.36, .375], [.3, .335], .19, soft);
  for (const u of [-.155, .155]) { cushion(F, u - .13, u + .13, y, [-.4, .37], [-.57, .1], .13, soft); cushion(F, u - .055, u + .055, y, [-.455, .345], [-.6, .13], .05, '#74675f'); }      // where the calves go
  slabOf(F, -.36, .36, y, [[.18, .3], [.34, .24], [.67, 1.16], [.5, 1.2]], skin);
  { const A = [.17, .42], B = [.475, 1.1], at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; for (let i = 0; i < 4; i++) cushion(F, -.3, .3, y, at(i / 4 + .012), at((i + 1) / 4 - .012), .12, soft, 1 + i * .02); for (const u of [-.1, .1]) cushion(F, u - .035, u + .035, y, [at(.1)[0] - .055, at(.1)[1] + .02], [at(.9)[0] - .055, at(.9)[1] + .02], .035, '#74675f'); }      // two tracks for the rollers
  cushion(F, -.2, .2, y, [.4, 1.09], [.49, 1.31], .15, '#74675f'); for (const g of [-1, 1]) { const a = g > 0 ? .33 : -.47; slabOf(F, a, a + .14, y, [[-.37, .08], [.4, .08], [.42, .5], [.3, .62], [-.28, .64], [-.38, .56]], skin); cushion(F, a - .01, a + .15, y, [-.36, .635], [.3, .635], .07, soft); }
  // the box on the arm that takes the money
  const s = textSign('$1', '#1f6f73', '#fff6e2', { w: 128, h: 72, weight: 800, size: .8 }); box(F, .475, .6, y + .3, y + .86, -.3, -.06, trim); box(F, .47, .605, y + .86, y + .89, -.31, -.05, '#5d6164'); glow = 1.05; panel(F, .482, .593, y + .72, y + .72 + .111 / s.a, -.304, '#ffffff', 'sign', s.uv, 1); panel(F, .5, .575, y + .62, y + .635, -.304, '#7fe08a'); glow = 0; panel(F, .497, .578, y + .6, y + .655, -.302, '#17181a');
  later(0, F.poly(-.48, .61, -.62, .66)); const c = F.P(0, .05), seat = [c[0], c[1], 0, Math.atan2(nx, nz)]; seat.rub = { t: 0 }; MASSAGE.push(seat);
}
function massageChairs() { for (const a of MASSAGE_AT) massageChair(...a); }

// ---- sitting in one ---------------------------------------------------------------------------------------------
const chairTaken = s => [...LIVE.others.values()].some(o => o.pose === 1 && o.lv === s[2] && Math.hypot(o.x - s[0], o.z - s[1]) < .45);
function chairNear() { let b = null, m = 1.35; if (PL.lv === 0) for (const s of MASSAGE) { const d = Math.hypot(PL.x - s[0], PL.z - s[1]); if (d < m && !chairTaken(s)) { m = d; b = s; } } return b; }
function leaveChair() { PL.seat = null; [PL.x, PL.z] = PL.back; }
function payChair() { const r = PL.seat.rub; r.t = KNEAD.T; r.n = 0; KNEAD.last = 0; Sound.rustle(); Sound.puff(420, 3, .5, .06); setTimeout(() => Sound.ping(988, .16, .04), 520); toast(['It found the knot right away', 'Just until the bags feel lighter', 'Eyes closed. Five more stores to go'][Math.floor(Math.random() * 3)]); done('rub'); }
function massageAct() {                         // what the button says at a chair, or in one
  if (PL.seat) return PL.seat.rub ? PL.seat.rub.t > 0 ? ['Stand up', leaveChair] : ['Put in a dollar', payChair] : null;
  const s = chairNear(); return s ? ['Sit in the massage chair', () => { PL.back = [PL.x, PL.z]; PL.seat = s; s.rub.t = 0; PL.x = s[0]; PL.z = s[1]; PL.vx = PL.vz = 0; PL.yaw = s[3]; PL.pitch = .06; Sound.puff(240, .8, .3, .12); }] : null;
}
const massageToo = () => PL.seat && PL.seat.rub && !(PL.seat.rub.t > 0) ? ['Stand up', leaveChair] : null;
function stepMassage(dt) {
  const r = PL.seat && PL.seat.rub, on = !!r && r.t > 0; if (on) {
    const k = Math.floor((KNEAD.T - r.t) / .62); r.t -= dt; if (k !== r.n) { r.n = k; Sound.puff(k % 2 ? 118 : 96, 1.6, .2, .16); }      // the rollers go round, one side and then the other
    if (!KNEAD.still) { const a = KNEAD.T - r.t, w = Math.min(1, a / 1.5, Math.max(0, r.t) / 1.2), q = (Math.sin(a * 5.07) * .007 + Math.sin(a * .9) * .014) * w; PL.pitch += q - KNEAD.last; KNEAD.last = q; PL.y += Math.sin(clock * 67) * .0012 * w; }
    if (r.t <= 0) { r.t = 0; Sound.ping(784, .25, .04); toast('That’s your dollar'); }
  }
  Sound.knead(on ? 1 : 0);
}
Object.assign(Sound, {
  knead(k) {                                    // the hum of the motor, felt more than heard
    if (!this.ctx || !k && !this.hum) return; const c = this.ctx, t = c.currentTime; if (!this.hum) { const o = c.createOscillator(), l = c.createOscillator(), d = c.createGain(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 58; l.frequency.value = .81; d.gain.value = 5; l.connect(d); d.connect(o.frequency); f.type = 'lowpass'; f.frequency.value = 210; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(this.out); o.start(); l.start(); this.hum = { g, k: 0 }; }
    if (this.hum.k !== k) { this.hum.k = k; this.hum.g.gain.setTargetAtTime(k * .07, t, .18); }
  },
});
