// Closing time. At 11 the gates come down one after another, the lights go off in the stores and people head for their cars.
// The halls, the food court tables and the movies stay open all night. At 7 it all runs the other way.
const GATES = [], CLOSE = { h: null, snap: true, folks: 1, zones: new Set(), told: {}, near: null, bodies: [], cars: 0 };
const zoneAt = (lv, x, z) => { if (lv === 3) return 'Toys R Us'; const i = lv < 2 && lv >= 0 ? gi(x, z) : -1; return i < 0 ? '' : ZONES[zone[lv][i]] || ''; };
const curve = (T, h) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < h) i++; const [a, p] = T[i], [b, q] = T[i + 1]; return p + (q - p) * Math.max(0, Math.min(1, (h - a) / (b - a))); };
const FOLKS = {                             // how full things are at each hour, 0 to 1. The evening follows closing time
  halls: [[0, .13], [1.6, .04], [5.6, .03], [6.6, .09], [7, .2], [8.2, .5], [10, .85], [11.5, 1], [SHUTS - 1, 1], [SHUTS - .4, .74], [SHUTS, .4], [SHUTS + .4, .16], [24, .13]],
  seats: [[0, .18], [1.4, .04], [2, .02], [6.6, .02], [8, .3], [11.5, 1], [SHUTS - .7, .95], [SHUTS + .1, .4], [24, .18]],
  cars: [[0, .2], [1.7, .06], [2.4, .045], [5.8, .045], [7, .13], [8.4, .4], [10.5, .82], [12, 1], [SHUTS - 1.2, 1], [SHUTS - .3, .8], [SHUTS + .1, .5], [SHUTS + .7, .22], [24, .2]] };
// ---- gates. An opening that is shut at night: u0 to u1 across it, y0 to y1 above the floor, d metres in from the front ---------------------------------
function gateAt(n, lv, F, u0, u1, y1, o = {}) { GATES.push({ n, lv, F, u0, u1, y1, y0: 0, d: .04, sid: 1, k: 0, shut: false, cells: [], out2: [], ...o }); }
function buildGates(scene) {
  for (const a of ANCHORS) { const n = a.sub ? "Dillard's " + a.sub.split(' ')[0] : a.n, w = a.w || 15; for (const lv of [0, 1]) for (const f of a.fronts) for (const [p, q] of [[2.2, w / 3 + .05], [w / 3 + .65, w * 2 / 3 - .65], [w * 2 / 3 - .05, w - 2.2]]) gateAt(n, lv, Frame(...f), p, q, 3.1, { d: .2, sid: a.sid, as: a.n }); for (const D of DOORS) if (D.z === n) gateAt(n, D.lv, D.F, D.w / 2 - D.o / 2, D.w / 2 + D.o / 2, 2.55, { d: -.09, sid: a.sid, as: a.n, out: 1 }); }
  gateAt('Tilt', 1, ARC.fronts[0], ARC.door[0], ARC.door[1], 2.4, { d: .13, ghost: 1, sid: STORES.find(s => s.n === 'Tilt').sid });      // its glass doors just stay shut
  gateAt('Toys R Us', 3, TDOOR.F, 1.38, 3.62, 2.4, { d: 0, ghost: 1, out: 1, sid: TS.sid });      // and so do these
  const seenGates = GATES.filter(g => !g.ghost), p = [], u = [];
  for (const g of GATES) {
    g.as = g.as || g.n; g.turn = g.sid / 251; g.down = SHUTS + .3 * g.turn; g.up = 7.05 - .1 * g.turn; CLOSE.zones.add(g.n); if (g.sill) continue;
    fillPoly(g.F.poly(g.u0 - .15, g.u1 + .15, g.d - (g.out ? .5 : .2), g.d + (g.out ? .32 : .2)), i => { if (walk[g.lv][i]) g.cells.push(i); }, GRID[g.lv]); if (g.out) fillPoly(g.F.poly(g.u0 - .3, g.u1 + .3, -.6, .7), i => { if (walk[2][i]) g.out2.push(i); }, OUT);
  }
  seenGates.forEach((g, i) => { g.i = i; const L = g.u1 - g.u0, a = V(g.F, g.u0, g.lv * H1 + g.y1, g.d), b = V(g.F, g.u1, g.lv * H1 + g.y1, g.d); for (const [q, s] of [[a, 0], [a, 0], [b, L], [a, 0], [b, L], [b, L]]) { p.push(...q); u.push(s, 0); } });
  const geo = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', p, 3], ['uv', u, 2]]) { const t = new THREE.Float32BufferAttribute(a, s); t.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, t); }
  const m = CLOSE.mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, extensions: { derivatives: true }, uniforms: { uL: LIT.lampI }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    // a rolling grille: rods across, short links between them, a bar along the bottom
    fragmentShader: `varying vec2 vU;uniform vec3 uL;float cov(float d,float w,float f){return clamp((w-d)/max(f,1e-4)+.5,0.,1.);}void main(){vec2 p=vU/vec2(.23,.1),f=fwidth(p);float r=abs(fract(p.y)-.5),l=abs(fract(p.x+.5*mod(floor(p.y+.5),2.))-.5);float a=max(mix(cov(r,.085,f.y),.17,smoothstep(.3,.8,f.y)),mix(cov(l,.045,f.x),.09,smoothstep(.3,.8,f.x)));float bar=step(vU.y,.085);vec3 c=mix(vec3(.4,.41,.42)*(1.25-1.6*r),vec3(.3,.3,.31)*(1.2-3.*abs(vU.y-.05)),bar);a=max(a,bar);gl_FragColor=vec4(c*uL*1.15,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); m.name = 'gates'; m.userData.where = 'in'; m.frustumCulled = false; m.renderOrder = 2; m.matrixAutoUpdate = false; scene.add(m);
}
function latch(g, on) { if (g.shut !== on) { g.shut = on; const w = walk[g.lv]; for (const i of g.cells) w[i] = on ? 0 : 1; if (!on) for (const i of g.out2) walk[2][i] = 1; } if (on) for (const i of g.out2) walk[2][i] = 0; }
const across = (g, o) => { const dx = o.x - g.F.ox, dz = o.z - g.F.oz, u = dx * g.F.ux + dz * g.F.uz; return u > g.u0 - .5 && u < g.u1 + .5 ? dx * g.F.nx + dz * g.F.nz - g.d : 99; };
const within = o => { const n = zoneAt(o.lv, o.x, o.z); return n && CLOSE.zones.has(n) && !GATES.some(g => { if (g.n !== n || g.out || g.lv !== o.lv) return false; const d = across(g, o); return d < 0 && d > -1.3; }) ? n : ''; };      // the store you are inside of. The strip of floor in front of its gate doesn't count
const inWay = (g, o) => { const dx = o.x - g.F.ox, dz = o.z - g.F.oz, u = dx * g.F.ux + dz * g.F.uz, d = dx * g.F.nx + dz * g.F.nz; return (o.lv === g.lv && Math.abs(d - g.d) < .66 || g.out && o.lv === 2 && d > -.5 && d < 1) && u > g.u0 - .4 && u < g.u1 + .4; };
function stepGates(dt, snap) {
  const h = DAY.h, P = CLOSE.mesh.geometry.attributes.position, U = CLOSE.mesh.geometry.attributes.uv, B = CLOSE.bodies; let moved = false, rattle = 0; B.length = 0;
  if (started && !PL.car) B.push({ x: PL.x, z: PL.z, lv: PL.lv, zn: within(PL), me: 1 }); if (LIVE.others) for (const o of LIVE.others.values()) if (o.pose !== 2) B.push({ x: o.x, z: o.z, lv: o.lv, zn: within(o) });
  for (const s of people.p) if (s && !s.off && !snap && s.zn && CLOSE.zones.has(s.zn) && inSight(s.x, s.z, s.lv)) B.push(s);
  for (const g of GATES) {
    const late = h >= g.down || h < g.up; let want = late ? 1 : 0; if (late && !g.sill) for (const b of B) if (b.zn === g.n || (!g.shut && inWay(g, b))) { want = 0; if (b.me && b.zn === g.n && !snap) { const k = Math.floor(mallNow() / 1440000); if (CLOSE.told.in !== k) { CLOSE.told.in = k; toast(g.as + (g.ghost ? ' is closed. The doors stay open until you leave' : ' is closed. The gate stays up until you leave')); } } break; }      // nobody gets locked in
    const k0 = g.k; if (snap) g.k = want; else if (g.k !== want) g.k = want ? Math.min(1, g.k + dt * (g.k > .9 ? .3 : .52)) : Math.max(0, g.k - dt * .5);
    if (!g.sill) latch(g, want === 1 && g.k > .22); if (g.k === k0 && !snap) continue; if (g.ghost) continue; moved = true;
    const y = g.lv * H1 + g.y1, H = (g.y1 - g.y0) * g.k, i = g.i * 6; for (const q of [1, 2, 4]) P.array[(i + q) * 3 + 1] = y - H; for (const q of [0, 3, 5]) U.array[(i + q) * 2 + 1] = H;
    if (!snap && started) { const c = g.F.P((g.u0 + g.u1) / 2, 0), n = Math.max(0, 1 - Math.hypot(c[0] - PL.x, c[1] - PL.z, (g.lv - PL.lv) * 9) / 26); rattle = Math.max(rattle, n); if (g.k === 1) Sound.puff(150, 1.1, .24, .55 * n * n); }
  }
  if (moved) P.needsUpdate = U.needsUpdate = true; if (rattle > 0 && (CLOSE.tick = (CLOSE.tick || 0) - dt) < 0) { CLOSE.tick = .055 + Math.random() * .03; Sound.puff(2100 + Math.random() * 1700, 2.2, .045, .12 * rattle * rattle); }
}
function gateWord(dt) {                     // you walk up to a closed store
  let g = null; if (PL.lv < 2 ? !storesOpen() || LIT.shut.value > .02 : 1) { const fx = -Math.sin(PL.yaw), fz = -Math.cos(PL.yaw); for (const q of GATES) if ((q.shut || q.sill && q.k > .9) && (q.lv === PL.lv || q.out && PL.lv === 2)) { const dx = PL.x - q.F.ox, dz = PL.z - q.F.oz, u = dx * q.F.ux + dz * q.F.uz, d = dx * q.F.nx + dz * q.F.nz - q.d, s = d > 0 ? -1 : 1; if (u > q.u0 - .3 && u < q.u1 + .3 && Math.abs(d) < 1.15 && (fx * q.F.nx + fz * q.F.nz) * s > .5) { g = q; break; } } }
  if (!g) CLOSE.near = null; else if (g.as !== CLOSE.near && (CLOSE.word || 0) <= 0) { toast(g.as + ' is closed. It opens at ' + hourText(OPENS)); CLOSE.word = 5; CLOSE.near = g.as; } CLOSE.word = Math.max(0, (CLOSE.word || 0) - dt);
}
// ---- who is where ------------------------------------------------------------------------------------------------------------------------------
function inSight(x, z, lv, wide = .16) {     // could you be looking at this spot? Walls are not counted, so it errs on the side of yes
  if (CINEMA.at) return false; const e = cam.matrixWorld.elements, dx = x - e[12], dz = z - e[14], d = Math.hypot(dx, dz); if (d < 3.5) return true; const me = started ? PL.lv : 1; if (d > (me === 2 ? lv === 2 ? 135 : 24 : lv === 2 ? 26 : 70)) return false;
  const fx = -e[8], fz = -e[10], f = Math.hypot(fx, fz) || 1; return Math.acos(Math.max(-1, Math.min(1, (dx * fx + dz * fz) / d / f))) < Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + wide + Math.min(.5, 1.2 / d);
}
const hush = () => { const h = DAY.h; return h >= OPENS && h < SHUTS - .2; }, bigOpen = () => { const h = DAY.h; return h >= OPENS && h < SHUTS - .75; };      // when shoppers may still pick a store, or a department store, to walk to
const BIGZ = new Set(["Sears", "JCPenney", "Mervyn's", "Dillard's Women", "Dillard's Men"]);
Object.assign(People.prototype, {
  hide(i, legs) { const M = this.m; for (const k of ['torso', 'head', 'hair', 'bag']) M[k].setMatrixAt(i, NIL); for (const o of [0, 1]) { M.arm.setMatrixAt(i * 2 + o, NIL); M.hand.setMatrixAt(i * 2 + o, NIL); } for (const l of legs) M.leg.setMatrixAt(l, NIL); },
  gone(s, i) { s.off = true; s.lv = -1; s.path = s.ride = s.door = null; s.riding = s.going = false; s.zn = ''; this.hide(i, [i * 2, i * 2 + 1]); },
  place(s, snap) {                         // someone turns up, always just out of your sight
    const there = !!(s.toy && TOYON.on), lv = there ? hush() && rnd() < .84 ? 3 : 2 : rnd() < .2 ? 2 : rnd() < .5 ? 0 : 1; for (let k = 0; k < 6; k++) { const q = this.spot(lv, { there }); if (!q || (!snap && inSight(q[0], q[1], lv))) continue; s.ha = s.ha || s.h; s.h = there && s.kid ? s.kid : s.ha; Object.assign(s, { there, leave: false, off: false, lv, x: q[0], z: q[1], a: rnd() * 6, wait: rnd() * 2, path: null, ride: null, door: null, riding: false, going: false, yl: -1 }); s.zn = zoneAt(lv, s.x, s.z); return true; } return false;
  },
  shift(p) { const h = DAY.h, q = p.q; if (p.amc) return true; if (p.look === 'play' || p.look === 'dance' || p.well) return h > 8.6 + q * 2 && h < SHUTS - .55 + q * .5; if (p.look === 'train') return trainOpen(); return LIT.shut.value < .16 + .7 * q; },      // staff go with the lights
  crowd(dt, snap) {
    const h = DAY.h, want = nyeCrowd(curve(FOLKS.halls, h), h), open = hush(), big = bigOpen(); CLOSE.folks = want; let n = snap ? 999 : 2;
    this.p.forEach((s, i) => {
      if (!s) return; const here = s.rank < want; if (s.off) { if (here && n > 0) { n--; this.place(s, snap); } return; } if (snap && !here) { this.gone(s, i); return; }
      if (s.toy && n > 0 && !!s.there !== TOYON.on && !s.riding && !inSight(s.x, s.z, s.lv) && this.place(s)) { n--; return; }
      s.zn = zoneAt(s.lv, s.x, s.z); const inside = CLOSE.zones.has(s.zn), shut = inside && !(BIGZ.has(s.zn) ? big : open); if (snap && shut) { if (!this.place(s, true)) this.gone(s, i); return; } if (here && s.going && h > 6 && h < SHUTS - 1) s.going = false;
      if (!here && !s.going && !s.riding) { s.going = true; s.path = s.door = s.ride = null; s.wait = 0; } if (shut && !s.leave && !s.riding) { s.leave = true; if (!s.going) { s.path = s.door = s.ride = null; s.wait = 0; } } else if (!inside) s.leave = false;
      if (s.going) s.t = (s.t || 0) + dt; else s.t = 0; if ((s.going || (shut && !(h >= SHUTS - 1 && h < SHUTS))) && !s.riding && n > 0 && (s.t > 30 || Math.hypot(s.x - PL.x, s.z - PL.z) > 38 || !started) && !inSight(s.x, s.z, s.lv)) { n--; if (s.going) this.gone(s, i); else this.place(s); }
    });
    if (snap || (this.t2 = (this.t2 || 0) - dt) < 0) {      // the ones sitting down come and go while you aren't looking
      this.t2 = .6; const full = curve(FOLKS.seats, h); let c = snap ? 999 : 3; this.sitters.forEach(q => { const on = q.rank < full; if (on === q.on || c <= 0 || (!snap && inSight(...q.at.slice(0, 2), q.at[2] === 2 ? 2 : Math.ceil(q.at[2]), .05))) return; c--; q.on = on; if (on) this.sit(q.i, q.j, q.at, q.s); else { const l = this.nw * 2 + q.j * 4; this.hide(q.i, [l, l + 1, l + 2, l + 3]); } });
    }
  },
});
// ---- the lots empty out ---------------------------------------------------------------------------------------------------------------------------
function carGone(c) { liftOut(c); c.gone = true; shadeAt(c, 0); }
function carBack(c) { const k = CARKIND[c.t], r = k[1] + 2.4, by = (x, z) => Math.hypot(x - c.x, z - c.z) < r; if (PL.lv === 2 && by(PL.x, PL.z) || [...DRV.moved].some(o => by(o.x, o.z)) || DRV.last && by(DRV.last.x, DRV.last.z) || LIVE.others && [...LIVE.others.values()].some(o => o.lv === 2 && by(o.x, o.z))) return false; c.gone = false; setDown(c); shadeAt(c, 1); return true; }
function stepLots(dt, snap) {
  CLOSE.t3 = (CLOSE.t3 || 0) - dt; if (!snap && CLOSE.t3 > 0) return; CLOSE.t3 = .25; const want = curve(FOLKS.cars, DAY.h), shown = snap || !(parked[0][0].visible); let n = snap ? 9999 : shown ? 40 : 9, d = 0; const N = CARS.length, from = CLOSE.cars;
  for (let q = 0; q < N && n > 0; q++) { const c = CARS[(from + q) % N], here = c.rank < want; CLOSE.cars = (from + q + 1) % N; if (here !== !!c.gone || c === PL.car || c === DRV.last || DRV.moved.has(c)) continue; if (!shown && inSight(c.x, c.z, 2)) continue; if (here) { if (!carBack(c)) continue; } else carGone(c); n--; d++; }
  if (d) sortCars(...sortCars.at);
}
// ---- once a frame ------------------------------------------------------------------------------------------------------------------------------------
function chime() { [[784, 0], [659, .42], [523, .84]].forEach(([f, t]) => setTimeout(() => { Sound.ping(f, 1.5, .05); Sound.ping(f * 2, .9, .012); }, t * 1000)); }
function intro() {                          // the title page tells you what time you are walking in at
  const h = DAY.h, t = (partyOn() ? 'El Paso, New Year’s Eve 2003. ' : 'El Paso, late August 2003. ') + 'It’s ' + clockText(h, 5) + (storesOpen() ? ' and the stores close at ' + SHUTS % 12 + '.' : '. The stores open again at ' + OPENS + ', but the halls and the movies never close.') + (partyOn() ? ' The ball drops in Center court at midnight.' : '') + ' A day here lasts 24 minutes.'; if (t !== intro.t) $('intro').textContent = intro.t = t;
}
function stepClose(dt) {
  if (!started) intro();
  const h = DAY.h, was = CLOSE.h, gap = was === null ? 99 : Math.abs(h - was), snap = CLOSE.snap || (gap > .3 && gap < 23.7), hit = t => !snap && was < t && h >= t; CLOSE.h = h; CLOSE.snap = false;
  stepOver(); if (started && PL.lv !== 2 && !CINEMA.at && !snap) { if (hit(SHUTS - .25)) { chime(); toast(PL.lv === 3 ? 'Toys R Us closes in 15 minutes' : 'The stores close in 15 minutes'); } if (hit(SHUTS)) toast(PL.lv === 3 ? 'Toys R Us is closing. The doors stay open until you leave' : 'The stores are closing. The halls and the movies stay open'); if (hit(6.97)) { chime(); toast('Good morning. The stores are opening'); } }
  people.crowd(dt, snap); if (snap) { people.cast(PL.x, PL.z, PL.lv); if (!trainOpen() && PL.train !== 'ride') { TRAIN.s = STOP; TRAIN.v = 0; TRAIN.hold = 3; TRAIN.gone = 0; } } stepGates(dt, snap); stepLots(dt, snap);
}
