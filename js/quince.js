// A quince dress from Moda Allettante, and the court that walks with it: the chambelán de honor beside you, and couples behind, each chambelán with his dama.
// Only the dress and the size of the court travel to the others. Every screen walks the court by itself, along the way the dress went.
const COURTS = [0, 1, 5, 9], QMAX = matchMedia('(pointer:coarse)').matches ? 18 : 36, QC = { fig: null, free: [], all: new Map(), had: false, own: keep.get('spm-court') !== '0' };      // COURTS: nobody, just him, two couples too, four couples too
const HOMBRES = [{ style: 1, cut: 2, dye: 0, tone: 3, tall: 6, build: 0 }, { style: 1, cut: 0, dye: 1, tone: 2, tall: 4, build: 2 }, { style: 1, cut: 1, dye: 0, tone: 4, tall: 5, build: 1 }, { style: 1, cut: 3, dye: 0, tone: 5, tall: 3, build: 5 }, { style: 1, cut: 0, dye: 0, tone: 1, tall: 7, build: 4 }];
const DAMAS = [{ style: 2, cut: 5, dye: 1, tone: 2, tall: 2, build: 3 }, { style: 2, cut: 6, dye: 0, tone: 4, tall: 1, build: 0 }, { style: 2, cut: 3, dye: 0, tone: 3, tall: 3, build: 5 }, { style: 2, cut: 5, dye: 0, tone: 5, tall: 0, build: 1 }];
const isDama = n => n > 0 && n % 2 === 0;
function dressOne(i, n, ink) {                  // n: 0 him, then chambelán, dama, chambelán, dama
  const F = QC.fig; F.hide(i); if (isDama(n)) { F.wear(i, lookNum({ ...DAMAS[n / 2 - 1], pant: 4 }), 0, gearNum({ pat: 15, ink, low: 3, gown: 2, shoe: 5, scol: 1, ears: 4 })); return; }
  F.wear(i, lookNum({ ...HOMBRES[(n + 1) / 2 | 0], pant: 4 }), 0, gearNum({ pat: 10, ink: 9, shoe: 6, scol: 0 })); const L = F.who[i]; F.paint(F.torso[L.style], i, new THREE.Color(INK[9][1]), 10, -1, new THREE.Color(INK[ink][1]), 0, 1);      // the vest and the tie take the color of the dress
}
// ---- where each of them walks ------------------------------------------------------------------------------------------------------------------------
function wayBack(L, d) {                        // d metres back along the way the dress came. Past the start of it: straight back, if there is room
  let x = L.x, y = L.y, z = L.z, lv = L.lv, dx = Math.sin(L.dir), dz = Math.cos(L.dir); for (let i = L.trail.length - 1; i >= 0; i--) { const p = L.trail[i], e = Math.hypot(p[0] - x, p[2] - z); if (e > .01) { dx = (x - p[0]) / e; dz = (z - p[2]) / e; if (e >= d) { const t = d / e; return [x + (p[0] - x) * t, y + (p[1] - y) * t, z + (p[2] - z) * t, t > .5 ? p[3] : lv, dx, dz]; } } d -= e; [x, y, z, lv] = p; }
  for (let q = .3; q < d + .3; q += .3) if (!canStand(lv, x - dx * Math.min(q, d), z - dz * Math.min(q, d))) return null; return [x - dx * d, y, z - dz * d, lv, dx, dz];
}
function ringAt(L, n, r = 1.5) { for (let k = 0; k < 24; k++) { const a = L.dir + Math.PI + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * .55 + k * 2.4, q = r + (k > 8 ? .7 : 0) + (k > 16 ? .7 : 0), x = L.x + Math.sin(a) * q, z = L.z + Math.cos(a) * q; if (canStand(L.lv, x, z) && !L.used.some(p => Math.hypot(p[0] - x, p[1] - z) < .62)) { L.used.push([x, z]); return [x, floorY(L.lv, x, z), z, L.lv, Math.sin(L.dir), Math.cos(L.dir)]; } } return [L.x, L.y, L.z, L.lv, 0, 1]; }
const shopAt = (lv, x, z) => { if (lv > 1) return null; const n = zoneAt(lv, x, z); return n ? STORES.find(s => s.lv === lv && s.n === n && s.cat !== 'counter' && !s.pod) || null : null; };
function byDoor(s, n) {                         // too many for a small store: they wait on both sides of the entrance, in couples
  const c = n - 1 >> 1, u = 1.5 + (c >> 1) * 1.7 + (n % 2 ? 0 : .75); for (const back of [-1.3, -1.9, -2.6, -.8]) for (const k of [1, .75, .5]) { const [x, z] = s.F.P(s.w / 2 + (c % 2 ? 1 : -1) * u * k, back); if (canStand(s.lv, x, z)) return [x, floorY(s.lv, x, z), z, s.lv, -s.F.nx, -s.F.nz]; } return null;
}
function courtPlace(L, n) {
  L.wait = false; if (!n) { if (!L.climb && !L.steep) for (const g of L.taken ? [-1, 1] : [1, -1]) for (const w of [1.1, .95]) { const c = Math.cos(L.dir), s = Math.sin(L.dir), x = L.x + c * g * w, z = L.z - s * g * w; if (canStand(L.lv, x, z) && canStand(L.lv, L.x + c * g * w * .5, L.z - s * g * w * .5)) return [x, floorY(L.lv, x, z), z, L.lv, s, c]; } return wayBack(L, 1.1) || ringAt(L, 0, 1.1); }
  if (L.sat) return ringAt(L, n, n > 4 ? 2.7 : 1.9);
  const row = (n + 1 >> 1) - 1, side = isDama(n) ? -1 : 1, B = wayBack(L, 1.75 + row * 1.25 + (L.party || 0) * 1.3), s = shopAt(L.lv, L.x, L.z) || B && shopAt(B[3], B[0], B[2]); if (s) { const P = byDoor(s, n); if (P) { L.wait = true; return P; } } if (!B) return ringAt(L, n);
  const [x, y, z, lv, dx, dz] = B, flat = !L.climb && Math.abs(y - floorY(lv, x, z)) < .15; if (flat) for (const k of [.8, .47]) { const w = k * side, X = x + dz * w, Z = z - dx * w; if ([w * .5, w, w + side * .2].every(q => canStand(lv, x + dz * q, z - dx * q))) return [X, floorY(lv, X, Z), Z, lv, dx, dz]; }
  return wayBack(L, 1.95 + (n - 1) * .85) || B;      // one behind the other on an escalator or through a narrow place
}
// ---- the court of one dress --------------------------------------------------------------------------------------------------------------------------------
function freeCourt(q) { for (const c of q.p) if (c) { QC.fig.hide(c.i); QC.fig.clear(c.i); QC.free.push(c.i); QC.free.sort((a, b) => a - b); } QC.all.delete(q.id); }
function letGo(q) { q.bye = 0; q.p.forEach((c, n) => { if (c) c.out = q.L.dir + Math.PI + (n % 2 ? 1 : -1) * (.5 + n * .12); }); }
function strayOff(c, q, dt) {                   // the dress is off: they wave and wander away
  c.sp += ((q.bye > 1.9 ? 1.6 : 0) - c.sp) * Math.min(1, dt * 5); if (q.bye > 1.9) for (const e of [0, .5, -.5, 1, -1, 1.7, -1.7, 2.6]) { const a = c.out + e, x = c.x + Math.sin(a) * c.sp * dt, z = c.z + Math.cos(a) * c.sp * dt; if (canStand(c.lv, x + Math.sin(a) * .3, z + Math.cos(a) * .3)) { c.x = x; c.z = z; c.out = a; c.a += Math.atan2(Math.sin(a - c.a), Math.cos(a - c.a)) * Math.min(1, dt * 6); break; } }
}
function runCourt(id, on, gear, at, dt) {       // at: where the dress is now
  let q = QC.all.get(id); const G = gearOf(gear), key = on ? G.ink + '/' + G.court : '';
  if (q && (q.bye === undefined ? q.key !== key : on)) { if (on || !q.L.x) { freeCourt(q); q = null; } else letGo(q); }
  if (!q) { if (!on) return false; const N = COURTS[G.court]; q = { id, key, p: [], L: { trail: [], dir: at.a, quick: true } }; QC.all.set(id, q); if (!QC.fig) { QC.fig = new Avatars(scene, QMAX, LIVE.fig.parts); QC.free = Array.from({ length: QMAX }, (_, i) => i); } q.N = N; }
  const F = QC.fig, L = q.L; if (q.bye !== undefined) { q.bye += dt; if (q.bye > 7) { freeCourt(q); return true; } }
  else if (!at.away) {
    track(L.trail, at.x, at.y, at.z, at.lv); const p = L.trail.at(-3), mv = at.v > .5 && p && Math.hypot(at.x - p[0], at.z - p[2]) > .1; Object.assign(L, { x: at.x, y: at.y, z: at.z, lv: at.lv, v: at.v > .4 ? at.v : 0, climb: at.climb, steep: Math.abs(at.y - floorY(at.lv, at.x, at.z)) > .2, sat: at.sat, taken: at.party > 0, party: Math.floor(at.party / 2), dir: at.dir ?? (mv ? Math.atan2(at.x - p[0], at.z - p[2]) : L.dir) });
  }
  L.used = []; const far = Math.hypot(at.x - cam.position.x, at.z - cam.position.z);
  for (let n = 0; n < q.N; n++) {
    const none = n === 0 && at.escort || q.bye === undefined && far > 70, was = q.p[n]; if (none || !was && L.x === undefined) { if (was) { F.hide(was.i); F.clear(was.i); QC.free.push(was.i); QC.free.sort((a, b) => a - b); q.p[n] = null; } continue; }
    let c = was; if (!c) { if (q.bye !== undefined || !QC.free.length) continue; c = q.p[n] = { i: QC.free.shift(), x: undefined, y: at.y, ph: n * 1.7, sp: 0, a: L.dir, lv: at.lv }; dressOne(c.i, n, G.ink || 8); }
    if (q.bye !== undefined) strayOff(c, q, dt); else if (at.away) c.sp *= .8; else { const T = courtPlace(L, n), wait = L.wait, y0 = c.y; follow(c, wait ? { ...L, trail: [], climb: false, v: 0 } : L, n, dt, () => T); c.on = Math.abs(c.y - floorY(c.lv, c.x, c.z)) > .2 && Math.abs(c.y - y0) > .001; }
    const wave = q.bye !== undefined ? q.bye < 1.9 ? Math.max(.01, 2.3 - q.bye) : 0 : at.wave ? Math.max(.01, Math.min(2.3, at.wave - (n % 3) * .12)) : 0, d = Math.hypot(c.x - cam.position.x, c.z - cam.position.z), dy = cam.position.y - c.y; if (d < .75 && dy > 0 && dy < 2.2 || c.lv > 1) F.hide(c.i); else drawPal(F, c.i, c, dt, wave);
  }
  return true;
}
function onlyThese() {                          // draw no more places than are taken, since most of the time that is one court
  const F = QC.fig, top = f => { let n = 0; F.who.forEach((w, i) => { if (w && w.on && f(w)) n = i + 1; }); return n; }, all = top(() => true); F.torso.forEach((m, s) => { m.count = top(w => w.style === s); }); F.hair.forEach(m => { m.count = top(w => w.hairs === m); }); F.head.count = F.hips.count = all; for (const m of [F.arm, F.sleeve, F.hand]) m.count = all * 2; F.leg.count = all * 4; for (const m of Object.values(F.more)) { const per = m.instanceMatrix.count / F.n; m.count = top(w => w.up.some(u => u[0] === m)) * per; }
}
// ---- everybody's, each frame ---------------------------------------------------------------------------------------------------------------------------------
const courtOn = g => { const G = gearOf(g); return G.gown === 1 && G.court > 0; }, inTux = g => { const p = gearOf(g).pat; return p === 10 || p === 27; };
const courtAway = () => PL.lv > 1 || !!PL.car || !!PL.toy || PL.train === 'ride' || !!POL.me || !!POL.back || !!CINEMA.at || !!PACK.me;
const courtSeen = () => QC.own && started && courtOn(LIVE.gear) && !courtAway() && !PL.seat && !DOING.busy && !DOING.on && !ME.on;      // you are looking at yourself and your court, from behind
const courtFar = () => [4.4, 4.4, 6.1, 8.4][gearOf(LIVE.gear).court] * (onStairs() ? .7 : 1);
function courtView() { if (!started || !courtOn(LIVE.gear)) return; QC.own = !QC.own; keep.set('spm-court', QC.own ? '1' : '0'); toast(QC.own ? 'Looking at your court' : 'Through your own eyes'); }
function stepCourt(dt) {
  if (!LIVE.fig || !started) return; const on = courtOn(LIVE.gear), b = $('bcourt'); if (b.hidden === on) b.hidden = !on; if (on) b.setAttribute('aria-pressed', QC.own); let some = false;
  if (courtSeen() && !inStep()) { const v = Math.hypot(PL.vx, PL.vz); if (PL.ride) WITH.a = Math.atan2(PL.ride.e.fx * (PL.ride.up ? 1 : -1), PL.ride.e.fz * (PL.ride.up ? 1 : -1)); else if (v > .3) { turnTo(Math.atan2(PL.vx, PL.vz), dt); WITH.ph = (WITH.ph || 0) + dt * Math.min(v, 5) * 3.1; } }
  if (!ME.on || QC.all.has('me')) { const P = myParty(), v = Math.hypot(PL.vx, PL.vz), first = P.find(o => placeIn(o.id, LIVE.id, WITH.who ?? -1) === 0); if (on && !ME.on && !QC.all.has('me')) done('quince'); some = runCourt('me', on, LIVE.gear, { x: PL.x, y: PL.y, z: PL.z, lv: PL.lv, v, a: PL.yaw + Math.PI, dir: PL.ride || courtSeen() || inStep() ? WITH.a : v > .4 ? Math.atan2(PL.vx, PL.vz) : PL.seat ? PL.seat[3] + Math.PI : undefined, climb: !!PL.ride, sat: !!PL.seat, away: courtAway(), party: P.length + (WITH.who !== null || PAIR.mine !== null ? 1 : 0), escort: !!first && inTux(first.gear), wave: LIVE.hand > 0 ? LIVE.hand : 0 }, dt); }
  if (LIVE.url) {
    const near = [...LIVE.others.values()].filter(o => courtOn(o.gear)).sort((a, b) => near2(a) - near2(b)); for (const id of [...QC.all.keys()]) if (id !== 'me' && !LIVE.others.has(id)) { freeCourt(QC.all.get(id)); some = true; }
    for (const o of LIVE.others.values()) if (QC.all.has(o.id) && !near.includes(o)) near.push(o);
    for (const o of near) { const k = companyOf(o), P = [...LIVE.others.values()].filter(q => follows(q, o.id)), mine = WITH.lead === o.id, first = P.find(q => placeIn(q.id, o.id, k) === 0), escort = first ? inTux(first.gear) : mine && myPlace(o) === 0 && inTux(LIVE.gear), y = o.lv < 2 ? o.y - floorY(o.lv, o.x, o.z) : 0;
      some = runCourt(o.id, courtOn(o.gear), o.gear, { x: o.x, y: o.y, z: o.z, lv: o.lv, v: o.sp, a: o.a, dir: o.sp > .5 ? undefined : o.pose === 1 ? o.a : undefined, climb: o.lv < 2 && !o.pose && (y > .2 || o.lv === 1 && H1 - o.y > .8), sat: o.pose === 1, away: o.lv > 1 || o.pose > 1, party: P.length + (k >= 0 || PAIR.hold && PAIR.hold.id === o.id ? 1 : 0) + (mine ? 1 : 0), escort, wave: o.wave }, dt) || some; }
  }
  if (QC.fig && (some || QC.had)) { QC.fig.flush(); onlyThese(); } QC.had = some;
}
// ---- the rack ------------------------------------------------------------------------------------------------------------------------------------------------------
function drawCourt(c, set) {                    // the dress and who walks with it, from above
  c.width = c.height = 128; const g = c.getContext('2d'), N = COURTS[set.court], dot = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; g.fillStyle = '#ecd9cb'; g.fillRect(0, 0, 128, 128); const y0 = [64, 64, 34, 22][set.court]; dot(64, y0, 15, '#d23f80'); dot(64, y0, 5, '#f6d7e3');
  if (N) dot(38, y0, 7, '#1c1c20'); for (let n = 1; n < N; n++) { const y = y0 + 29 + ((n + 1 >> 1) - 1) * 22; if (isDama(n)) dot(76, y, 8.5, '#e79ab4'); else dot(53, y, 7, '#1c1c20'); }
}
const quinces = [['White', 8, 1], ['Pink', 12, 11], ['Lavender', 20, 1], ['Light blue', 17, 1], ['Red', 1, 2], ['Royal blue', 18, 4]].map(([n, ink, scol]) => [n + ' quince dress', { pat: 15, ink, low: 3, gown: 1, court: 3, shoe: 5, scol }]);
RACKS['Moda Allettante'].items.unshift(...quinces);
FUN['Moda Allettante'] = rack('Try on a quince dress', { ...RACKS['Moda Allettante'], view: 'all', hint: 'Pick a dress. Your court waits outside the store', fit: s => s.gown === 1 && gearOf(LIVE.gear).gown === 1 ? { ...s, court: gearOf(LIVE.gear).court } : s },
  { label: 'Tiaras', view: 'head', items: [['No tiara', { hat: 0 }], ['Silver tiara', { hat: 12, hcol: 8 }], ['Gold tiara', { hat: 12, hcol: 6 }], ['Pink tiara', { hat: 12, hcol: 11 }]] },
  { label: 'Your court', view: 'all', needs: ['gown', 'Pick a quince dress first'], draw: drawCourt, items: [['Nobody', { court: 0 }], ['Chambelán de honor', { court: 1 }], ['Two couples and your chambelán', { court: 2 }], ['Four couples and your chambelán', { court: 3 }]] });
