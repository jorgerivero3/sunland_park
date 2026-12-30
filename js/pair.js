// The couple in matching shirts. His says "If lost, return to her", hers says "I'm her". They come in at 6, walk laps with the morning crowd until noon,
// and then lose each other: she waits by a bench upstairs, he wanders off somewhere. Find him and walk him back, or take her along to look for him.
// Where they are comes from the clock, so everybody finds them in the same place. Who has one of them in tow travels in the last number of where you are:
// 1 him, 2 her, and 3 says that the two are together again today.
const PAIR = { from: 6, split: 12, to: 23, v: 2.2, day: -1, mode: 'home', fig: null, prints: [], c: [null, null], mine: null, hold: null, found: false, hug: null, walk: null, route: null, L: null, told: -1, since: 0, next: 0, n: 0 };
const HERSPOT = [-29.2, 4.6], DUO = [
  { shirt: ['If lost,', 'return', 'to her'], k: { style: 1, cut: 0, dye: 1, tone: 3, pant: 0, tall: 5 }, g: { ink: 9, shoe: 1, scol: 1 } },
  { shirt: ['I’m', 'her'], k: { style: 2, cut: 6, dye: 0, tone: 2, pant: 1, tall: 2 }, g: { ink: 9, shoe: 1, scol: 11, ears: 2 } }];
const HAUNTS = [      // where he ends up, what she guesses, and what he says there
  ["Jerry's Perfect Pets", 'Are there puppies up here? Then he’s at the pet store.', 'That one keeps looking at me. We can’t get a puppy. Can we?'],
  ['KB Toys', 'He said something about a toy store. Downstairs, I think.', 'They still make these! I had this one. I had to show her.'],
  ['EB Games', 'He heard a video game. I lost him at “just one minute.” Check EB Games.', 'It’s only a demo. I only played it four times.'],
  ['J&M Sports Cards', 'He sold his cards in ninth grade. He’s at the card shop, being sad about it.', 'I had that card. I had that exact card.'],
  ['FYE', 'If it’s not food, it’s music. Try FYE, downstairs.', 'I came in for one song. I don’t know what it’s called.'],
  ['Waldenbooks', 'He reads the last page first. Look in front of the bookstore, downstairs.', 'I only read the last page. It was a good last page.'],
  ['Pretzel Time', 'He said “I’m not even hungry.” So, the pretzel place downstairs.', 'I was going to bring her one. I ate it. I was going to bring her another one.'],
  ['The Greenery', 'His back was hurting. Try the massage chairs, all the way down by The Greenery.', 'I sat down for one dollar. That was six dollars ago.'],
  ['Old Navy', 'He needed socks. Nobody needs that long for socks. Old Navy, downstairs.', 'I bought socks. Now I can’t find the way I came in.']];
const LOSTSAY = ['Have you seen a woman in a shirt like this one?', 'It’s on the shirt. I’m supposed to be returned.', 'She said meet at the bench. Which bench?', 'I’m not lost. Okay. I’m lost.'], WAITSAY = ['Black shirt, white letters. You can’t miss him.', 'I turned around for one second.', 'That’s why we bought the shirts.', 'I stay put, he gets returned. That’s the system.'], LAPSAY = [[1, 'Don’t wander off today.'], [0, 'When have I ever wandered off?'], [1, 'Yesterday. At noon.'], [0, 'That’s why I have the shirt.'], [1, 'Hold my hand by the pretzels.'], [0, 'I only looked at the pretzels.']], AFTERSAY = [[0, 'I was coming back.'], [1, 'You were at the other end of the mall.'], [0, 'The shirt works, though.'], [1, 'The shirt works.']];
const pairDay = () => Math.floor((Date.now() + DAY.off) / 1440000), apart = () => PAIR.mode === 'split' && !PAIR.found, pairSay = (i, t, secs = 4.4) => { hushUp('p0'); hushUp('p1'); PAIR.next = clock + secs + 4; const c = PAIR.c[i]; bubble('p' + i, t, secs, () => c && c.seen && [c.x, c.y + (c.top || 2), c.z]); };

// ---- the shirts ------------------------------------------------------------------------------------------------------------------------------------------
function shirtPrint(i) {                        // the words, laid over the front and the back of the shirt
  const { shirt, k } = DUO[i], W = 512, H = 400, [c, g] = canvas(W, H), size = i ? 190 : 134, step = size * .96; g.fillStyle = '#f6f3ea'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${size}px ${UI}`; shirt.forEach((t, n) => g.fillText(t, W / 2, H / 2 + (n - (shirt.length - 1) / 2) * step, W - 16));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const body = new THREE.Mesh(LIVE.fig.parts.torso[k.style], new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster(), P = [], N = [], U = [], X = [], w = i ? .2 : .23, h = w * H / W, nx = 14, ny = 10;
  for (const s of [1, -1]) { const at = P.length / 3, mid = s > 0 ? 1.335 : 1.31; for (let r = 0; r <= ny; r++) for (let q = 0; q <= nx; q++) { const u = q / nx, v = r / ny, x = (u - .5) * w * s, y = mid + (v - .5) * h; ray.set(new THREE.Vector3(x, y, s), new THREE.Vector3(0, 0, -s)); const hit = ray.intersectObject(body)[0], n = hit ? hit.normal ?? hit.face.normal : new THREE.Vector3(0, 0, s); P.push(x, y, (hit ? hit.point.z : s * .1) + s * .004); N.push(n.x, n.y, Math.abs(n.z) * s); U.push(u, v); if (r < ny && q < nx) { const a = at + r * (nx + 1) + q, b = a + nx + 1; X.push(a, a + 1, b + 1, a, b + 1, b); } } }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(X); const m = new THREE.Mesh(G, poolMat(new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false }))); m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; scene.add(m); return m;
}
function dressPair() { const F = PAIR.fig = new Avatars(scene, 2, LIVE.fig.parts); DUO.forEach((d, i) => { F.wear(i, lookNum(d.k), 0, gearNum(d.g)); PAIR.prints[i] = shirtPrint(i); }); }

// ---- where the clock says they are --------------------------------------------------------------------------------------------------------------------------
function pairLaps() { if (PAIR.laps) return PAIR.laps; const a = Math.round(PACK.lead * 2), n = Math.round(PACK.lap * 2), lap = PACK.P.slice(a, a + n), all = []; for (let i = 0; i < 9; i++) all.push(...lap); PAIR.lap = lap; return PAIR.laps = [...PACK.P.slice(0, a), ...all]; }
const noonAt = () => wayAt(pairLaps(), (PAIR.split - PAIR.from) * 60 * PAIR.v);
function inFront(n) { const s = STORES.find(q => q.n === n); for (const d of [-2.4, -2.9, -3.5, -4.2]) for (const u of [0, 1, -1, 2, -2]) { const [x, z] = s.F.P(s.w / 2 + u, d); if (canStand(s.lv, x, z) && canStand(s.lv, x + .3, z) && canStand(s.lv, x - .3, z)) return [x, z, s.lv, Math.atan2(s.F.P(0, 1)[0] - s.F.P(0, 0)[0], s.F.P(0, 1)[1] - s.F.P(0, 0)[1])]; } return null; }
function layRoute(day) {                        // his afternoon: walk, ride, stand and look, in seconds after noon
  const R = [], end = (PAIR.to - PAIR.split) * 60; let t = 0, [x, z] = noonAt(), lv = 1, h = day * 7919 + 13; const roll = n => { h = (h * 1103515245 + 12345) % 2147483648; return Math.floor(h / 2147483648 * n); }, order = HAUNTS.map((q, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = roll(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  const walkTo = (X, Z) => { const P = findWay(lv, x, z, X, Z, null); if (P) { const len = (P.length - 1) * .5; R.push({ t, P, lv, len, k: R.k }); t += len / 1.35; } x = X; z = Z; };
  for (const k of order) { if (t > end) break; const to = inFront(HAUNTS[k][0]); if (!to) continue; R.k = k; if (to[2] !== lv) { const up = lv === 0, a = up ? -.3 : 12.4, b = up ? 13 : -1, far = e => { const p = escAt(e, up, a), q = escAt(e, up, b); return Math.hypot(p[0] - x, p[2] - z) + Math.hypot(q[0] - to[0], q[2] - to[1]); }, e = ESC.filter(q => !q.store && (!q.one || q.one > 0 === up)).reduce((m, q) => far(q) < far(m) ? q : m), p = escAt(e, up, a), q = escAt(e, up, b); walkTo(p[0], p[2]); R.push({ t, e, up, a, k }); t += Math.abs(b - a) / 1.15; [x, , z] = q; lv = to[2]; } walkTo(to[0], to[1]); R.push({ t, at: to, k }); t += 60; }
  return R;
}
const strolling = (P, s, w, lv = 1) => { let [x, z, dx, dz] = sideOf(P, lv, s, w); [x, z] = roundMachines(lv, x, z); return { x, y: floorY(lv, x, z), z, lv, a: Math.atan2(dx, dz) }; };
function himAt(t) { const R = PAIR.route; let q = R[0]; for (const r of R) if (r.t <= t) q = r; PAIR.haunt = q.k; const u = t - q.t; if (q.P) return strolling(q.P, Math.min(q.len, u * 1.35), 0, q.lv); if (q.e) { const h = q.up ? Math.min(13, q.a + u * 1.15) : Math.max(-1, q.a - u * 1.15), p = escAt(q.e, q.up, h), s = q.up ? 1 : -1; return { x: p[0], y: p[1], z: p[2], lv: p[1] > 3 ? 1 : 0, a: Math.atan2(q.e.fx * s, q.e.fz * s), climb: true }; } const [x, z, lv, a] = q.at; return { x, y: floorY(lv, x, z), z, lv, a: a + Math.sin(t * .37) * .5, still: true }; }
function herAt(t) { PAIR.herWay ??= findWay(1, ...noonAt().slice(0, 2), ...HERSPOT, null) || [HERSPOT, HERSPOT]; const P = PAIR.herWay, len = (P.length - 1) * .5; return t * 1.35 < len ? strolling(P, t * 1.35, 0) : { x: HERSPOT[0], y: H1, z: HERSPOT[1], lv: 1, a: Math.PI + Math.sin(t * .31) * 1.1, still: true }; }
function pairWant(i) {                          // where one of them ought to be now
  const t = (DAY.h - PAIR.split) * 60, w = i ? -.42 : .42; if (PAIR.mode === 'both') return strolling(pairLaps(), Math.max(0, (DAY.h - PAIR.from) * 60 * PAIR.v - i * .1), w); if (!PAIR.found) { const T = i ? herAt(t) : himAt(t); return T; }
  const W = PAIR.walk; return W ? strolling(W.P, W.s, w) : strolling(pairLaps(), PACK.lead + (t * 1.5) % (PACK.lap * 7), w);
}

// ---- having one of them along -----------------------------------------------------------------------------------------------------------------------------
const pairBusy = () => PL.lv > 1 || !!PL.car || !!PL.toy || PL.train === 'ride' || !!POL.me || !!POL.back || !!PACK.me || !!CINEMA.at || WITH.who !== null || !!WITH.lead || WITH.open;
const towing = o => o.pose < 2 && (o.car === 1 || o.car === 2) ? o.car - 1 : -1, pairCode = () => PAIR.mine !== null ? PAIR.mine + 1 : PAIR.mode === 'split' && PAIR.found ? 3 : 0;
function takeAlong(i) { if (WITH.who !== null) sayBye(); if (WITH.lead) partWays(); WITH.open = WITH.auto = false; PAIR.mine = i; PAIR.L = { trail: [], dir: PL.yaw + Math.PI, quick: true }; pairSay(i, i ? 'Okay. Two of us looking is better than one.' : 'You read the shirt! Okay. Lead the way.'); toast(i ? 'Help her find him' : 'Take him back to her. She’s upstairs, by the bench near Finish Line'); }
function letWait() { const i = PAIR.mine; PAIR.mine = null; if (i !== null && PAIR.c[i] && PAIR.c[i].seen) pairSay(i, i ? 'I’ll be at the bench.' : 'I’ll wait here. Probably.', 3.2); }
function pairNear(i) { const c = PAIR.c[i]; return c && c.seen && c.lv === PL.lv && !(PAIR.hold && PAIR.hold.i === i) && Math.hypot(c.x - PL.x, c.z - PL.z) < 2.4; }
function pairAct() { if (!apart() || PAIR.mine !== null || pairBusy() || PL.seat) return null; if (pairNear(0)) return ['Walk him back to her', () => takeAlong(0)]; if (pairNear(1)) return ['Ask where he went', () => pairSay(1, PAIR.hold ? 'Somebody has him? Oh, thank God.' : HAUNTS[PAIR.haunt ?? 0][1], 6.5)]; return null; }
const pairToo = () => apart() && PAIR.mine === null && !pairBusy() && !PL.seat && !pairNear(0) && pairNear(1) ? ['Take her to look for him', () => takeAlong(1)] : null, pairLater = () => PAIR.mine !== null ? [PAIR.mine ? 'Let her wait here' : 'Let him wait here', letWait] : null;
function pairLine() { const i = PAIR.mine; if (i === null) return ''; if (i) return 'looking for him together'; const c = PAIR.c[1]; if (!c || !c.seen) return 'taking him back to her'; return c.lv !== PL.lv ? 'taking him back, she’s ' + (c.lv ? 'upstairs' : 'downstairs') : Math.max(10, Math.round(Math.hypot(c.x - PL.x, c.z - PL.z) * .3281) * 10) + ' ft to her'; }

// ---- together again ----------------------------------------------------------------------------------------------------------------------------------------
function reunite(mover) {                       // mover: who was brought. The other one stays where they are
  const P = PAIR, a = P.c[mover], b = P.c[1 - mover]; P.found = true; keep.set('spm-pair', P.day); P.mine = P.hold = P.walk = null; const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz) || 1; P.hug = { t: 0, mover, x: b.x + dx / d * .5, z: b.z + dz / d * .5, said: 0 };
}
function heartsUp(x, y, z) {
  const [c, g] = canvas(64, 64); g.fillStyle = '#e2506e'; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-8, 30, 8, 4, 32, 20); g.bezierCurveTo(56, 4, 72, 30, 32, 56); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  PAIR.hearts = Array.from({ length: 9 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })); s.name = 'tags'; scene.add(s); return { s, t: -i * .28, x: x + Math.sin(i * 2.4) * .34, y, z: z + Math.cos(i * 2.4) * .34 }; });
}
function stepHearts(dt) { const L = PAIR.hearts; if (!L) return; let on = false; for (const h of L) { h.t += dt; const q = h.t / 2.6; if (q < 1) on = true; const k = .1 + .05 * Math.max(0, q); h.s.visible = q > 0 && q < 1; h.s.scale.set(k, k, 1); h.s.position.set(h.x + Math.sin(h.t * 2.6 + h.x * 9) * .05, h.y + Math.max(0, q) * .95, h.z); h.s.material.opacity = Math.max(0, Math.min(1, q * 6, (1 - q) * 2.4)); } if (!on) { for (const h of L) { scene.remove(h.s); h.s.material.dispose(); } L[0].s.material.map.dispose(); PAIR.hearts = null; } }
function stepHug(dt) {
  const P = PAIR, H = P.hug, a = P.c[H.mover], b = P.c[1 - H.mover]; H.t += dt; const dx = H.x - a.x, dz = H.z - a.z, d = Math.hypot(dx, dz), q = Math.min(1, 1.9 * dt / (d || 1)); a.x += dx * q; a.z += dz * q; a.y = floorY(a.lv, a.x, a.z); a.sp = d > .05 ? 1.9 : 0; a.ph += dt * a.sp * 3.1;
  const face = (c, o) => { const to = Math.atan2(o.x - c.x, o.z - c.z); c.a += Math.atan2(Math.sin(to - c.a), Math.cos(to - c.a)) * Math.min(1, dt * 7); }; face(a, b); face(b, a); b.sp = 0; if (d < .06 && !H.at) { H.at = H.t; const n = Math.max(0, 1 - Math.hypot(b.x - PL.x, b.z - PL.z) / 24) * (b.lv === PL.lv ? 1 : 0); if (n) [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => Sound.ping(f, .6, .05 * n), i * 130)); heartsUp((a.x + b.x) / 2, a.y + 1.75, (a.z + b.z) / 2); }
  if (H.at) { const t = H.t - H.at; if (H.said < 1 && t > .7) { H.said = 1; pairSay(1, 'There you are!', 2.4); } if (H.said < 2 && t > 3.3) { H.said = 2; pairSay(0, 'Somebody read the shirt.', 3); } if (t > 6.6) { P.hug = null; setOffAgain(); } }
}
function setOffAgain() {                        // back to walking laps, if they are upstairs. From the lower level they slip away once you look elsewhere
  const P = PAIR, c = P.c[0]; P.walk = null; if (c.lv !== 1) return; pairLaps(); let best = 0, m = 1e9; P.lap.forEach(([x, z], i) => { const d = Math.hypot(x - c.x, z - c.z); if (d < m) { m = d; best = i; } }); const lap = [...P.lap.slice(best), ...P.lap.slice(0, best)], way = m > 1.2 ? findWay(1, c.x, c.z, ...P.lap[best], null) : [[c.x, c.z]]; if (!way) return; const all = [...way]; for (let i = 0; i < 9; i++) all.push(...lap); P.walk = { P: all, s: 0 };
}

// ---- each frame ------------------------------------------------------------------------------------------------------------------------------------------------
function goPlace(c, T, dt) {                    // follow the clock. If it puts them somewhere else altogether, wait until nobody is looking
  const d = Math.hypot(T.x - c.x, T.z - c.z), gap = c.x !== undefined && (d > 3.2 || Math.abs(T.y - c.y) > 1.6); if (c.x === undefined || gap && !inSight(c.x, c.z, c.lv) && !inSight(T.x, T.z, T.lv)) { Object.assign(c, { x: T.x, y: T.y, z: T.z, lv: T.lv, a: T.a, sp: 0, on: !!T.climb }); return; }
  let to = T.a; if (gap) { c.sp += (0 - c.sp) * Math.min(1, dt * 8); c.y = floorY(c.lv, c.x, c.z); c.on = false; to = Math.atan2(PL.x - c.x, PL.z - c.z); } else { const k = Math.min(1, dt * 6, d > .001 ? 3.6 * dt / d : 1), x0 = c.x, z0 = c.z; c.x += (T.x - c.x) * k; c.z += (T.z - c.z) * k; c.y += (T.y - c.y) * Math.min(1, dt * 10); c.lv = T.lv; c.on = !!T.climb; const v = dt ? Math.hypot(c.x - x0, c.z - z0) / dt : 0; c.sp += (v - c.sp) * Math.min(1, dt * 8); if (T.still && c.sp < .4 && c.lv === PL.lv && Math.hypot(PL.x - c.x, PL.z - c.z) < 3.4) to = Math.atan2(PL.x - c.x, PL.z - c.z); }
  c.a += Math.atan2(Math.sin(to - c.a), Math.cos(to - c.a)) * Math.min(1, dt * 6);
}
function pairLead(L, at) {                      // the trail of whoever has one of them along
  track(L.trail, at.x, at.y, at.z, at.lv); const p = L.trail.at(-3), mv = at.v > .5 && p && Math.hypot(at.x - p[0], at.z - p[2]) > .1; return Object.assign(L, { x: at.x, y: at.y, z: at.z, lv: at.lv, v: at.v > .4 ? at.v : 0, climb: at.climb, dir: mv ? Math.atan2(at.x - p[0], at.z - p[2]) : L.dir });
}
function stepPair(dt) {
  if (!LIVE.fig || !PACK.P) return; const P = PAIR, h = DAY.h, mode = h >= P.from && h < P.split ? 'both' : h >= P.split && h < P.to ? 'split' : 'home', day = pairDay(), was = P.mode; stepHearts(dt);
  if (P.day !== day) { P.day = day; P.found = keep.get('spm-pair') === String(day); P.route = null; P.walk = P.hug = null; } if (mode !== was) { P.mode = mode; P.since = clock; P.next = clock + 2; if (mode !== 'split' && P.mine !== null) P.mine = null; if (mode === 'home') { P.hold = P.hug = null; if (was === 'split' && !P.found && started && P.told === day && PL.lv < 2) toast('Closing time. The couple found each other at the doors'); } if (mode === 'both') P.found = false; }
  if (mode === 'home' && !P.c.some(c => c && c.seen)) return; if (!P.fig) dressPair(); if (mode === 'split' && !P.route) P.route = layRoute(day); const see = !started || PL.lv < 2;
  if (apart()) {
    if (P.mine !== null && pairBusy()) letWait(); const O = LIVE.mode === 'here' ? [...LIVE.others.values()] : []; let hold = null; for (const o of O) { if (o.pose < 2 && o.car === 3 && h > P.split + .03 && h < P.to - .03) { const [a, b] = P.c, m = P.hold ? P.hold.i : P.mine; if (a && b && a.seen && b.seen && a.lv === b.lv && Math.hypot(a.x - b.x, a.z - b.z) < 6) reunite(m ?? 0); else { P.found = true; keep.set('spm-pair', day); P.mine = P.hold = P.walk = null; } if (started && P.told === day) toast('The couple is back together'); break; } const i = towing(o); if (i >= 0 && (!hold || o.id < hold.id)) hold = { id: o.id, i, o }; }
    if (!P.found) { if (hold && P.mine !== null && hold.id < LIVE.id) { P.mine = null; toast(hold.o.n + ' is already helping them'); } if (hold && P.mine === null) { P.hold = P.hold && P.hold.id === hold.id && P.hold.i === hold.i ? P.hold : { ...hold, L: { trail: [], dir: hold.o.a, quick: true } }; const o = P.hold.o = hold.o; pairLead(P.hold.L, { x: o.x, y: o.y, z: o.z, lv: o.lv, v: o.sp, climb: o.lv < 2 && (o.y - floorY(o.lv, o.x, o.z) > .2 || o.lv === 1 && H1 - o.y > .8) }); } else P.hold = null; }
    if (!P.found && P.mine !== null) pairLead(P.L, { x: PL.x, y: PL.y, z: PL.z, lv: PL.lv, v: Math.hypot(PL.vx, PL.vz), climb: !!PL.ride });
    if (started && P.told !== day && see && !DOING.busy && !DOING.on && !ME.on && clock - P.since > 1.5 && (P.up = (P.up || 0) + dt) > 8) { P.told = day; P.up = 0; toast('The couple in the matching shirts lost each other. Help him find her'); }
  }
  if (P.mine !== null) { const [a, b] = P.c; if (a.seen && b.seen && !PL.ride && a.lv === b.lv && Math.abs(a.y - b.y) < .6 && Math.hypot(a.x - b.x, a.z - b.z) < 3) { reunite(P.mine); if (did.pair) toast('Together again', true); else done('pair'); } }
  if (P.walk) { P.walk.s = Math.min((P.walk.P.length - 2) * .5, P.walk.s + 1.5 * dt); }
  if (P.hug) stepHug(dt);
  for (const i of [0, 1]) {
    let c = P.c[i] ??= { x: undefined, y: H1, ph: i * 1.6, sp: 0, a: 0, lv: 1 }; const held = P.mine === i ? P.L : P.hold && P.hold.i === i ? P.hold.L : null;
    if (mode === 'home') { if (c.x === undefined || !inSight(c.x, c.z, c.lv)) { c.x = undefined; c.seen = false; P.fig.hide(i); P.prints[i].visible = false; continue; } c.sp = 0; } else if (!P.hug) { if (held) { follow(c, held, 0, dt); } else goPlace(c, pairWant(i), dt); }
    c.seen = see && c.x !== undefined; if (!c.seen) { P.fig.hide(i); P.prints[i].visible = false; continue; }
    const near = c.lv === PL.lv && Math.hypot(c.x - PL.x, c.z - PL.z) < 12, wave = near && LIVE.hand > 0 ? Math.min(2.3, LIVE.hand) : 0; if (P.hug && P.hug.at) { P.fig.stand(i, c.x, c.y, c.z, c.a, 0, 0, true); c.top = 2.02 * P.fig.who[i].h; } else drawPal(P.fig, i, c, dt, wave);
    const m = P.prints[i]; P.fig.torso[DUO[i].k.style].getMatrixAt(i, m.matrix); m.matrixWorldNeedsUpdate = true; m.visible = true;
  }
  P.fig.flush(); if (started && !P.hug && clock > P.next && mode !== 'home') pairChat();
}
function pairChat() {
  const P = PAIR, close = i => { const c = P.c[i]; return c && c.seen && c.lv === PL.lv && Math.hypot(c.x - PL.x, c.z - PL.z) < 8; }; P.next = clock + 1; if (!apart()) { const L = P.mode === 'both' ? LAPSAY : AFTERSAY; if (close(0) || close(1)) { const [i, t] = L[P.n++ % L.length]; pairSay(i, t); } return; }
  if (P.mine !== null) { if (clock - (P.lastTow || 0) > 24) { P.lastTow = clock; pairSay(P.mine, P.mine ? ['He can’t have gone far. He gets distracted.', 'Look for the shirt.'][P.n++ % 2] : ['Is she mad? She’s not mad. Is she mad?', 'She’ll be by a bench. She likes a bench.', 'Thanks for reading the shirt.'][P.n++ % 3]); } return; }
  if (close(0) && !(P.hold && P.hold.i === 0)) { const k = P.n++ % 3; pairSay(0, k === 1 && P.haunt !== undefined ? HAUNTS[P.haunt][2] : LOSTSAY[P.n % LOSTSAY.length]); } else if (close(1) && !(P.hold && P.hold.i === 1)) pairSay(1, WAITSAY[P.n++ % WAITSAY.length]);
}

// ---- in the menu and on the map -----------------------------------------------------------------------------------------------------------------------------
const pairWord = () => PAIR.mode === 'home' ? clockText(PAIR.from) + ' to ' + clockText(PAIR.to) : PAIR.mode === 'both' ? 'walking laps together' : PAIR.found ? 'back together' : PAIR.mine === 0 ? 'he’s with you' : PAIR.mine === 1 ? 'she’s with you' : PAIR.hold ? PAIR.hold.o.n + ' is helping' : 'lost each other. Go to her';
function goToPair() {
  if (PAIR.mode === 'home') { toast('They come in at ' + clockText(PAIR.from) + ', by the food court doors'); return; } if (PAIR.mine !== null) { sheet(false); toast(PAIR.mine ? 'Ask around for him. Look for the shirt' : 'She’s upstairs, by the bench near Finish Line'); return; }
  const c = PAIR.c[1]; if (!c || c.x === undefined) return; if (PL.lv > 1) comeInside(); goToPerson({ n: 'them', lv: c.lv, x: c.x, z: c.z, a: c.a, pose: 0 });
}
function drawPair(g, k) {                       // the two of them, or her alone. He only shows once somebody has him
  if (PAIR.mode === 'home') return; const dot = (c, w) => { const t = say2(w); if (!c || c.x === undefined || c.lv !== mapLv) return; const r = 5 / k; g.fillStyle = '#1c1c20'; g.strokeStyle = '#fff'; g.lineWidth = 1.6 / k; g.beginPath(); g.arc(c.x, c.z, r, 0, 7); g.fill(); g.stroke(); g.font = `600 ${Math.max(8.4, 11 / k)}px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = 3 / k; g.lineJoin = 'round'; g.strokeStyle = 'rgba(253,247,240,.92)'; g.strokeText(t, c.x, c.z - r * 1.7); g.fillStyle = '#1c1c20'; g.fillText(t, c.x, c.z - r * 1.7); };
  if (!apart()) dot(PAIR.c[1], 'The couple'); else { dot(PAIR.c[1], 'Her'); if (PAIR.mine === 0 || PAIR.hold && PAIR.hold.i === 0) dot(PAIR.c[0], 'Him'); }
}
