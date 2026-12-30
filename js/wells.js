// Coin funnels: a charity's donation stands. Let a coin go on a ramp and it rolls round and round the bowl, faster and faster, until it drops
// down the middle. At every width the bowl is just steep enough to hold a rolling coin there, so the speeds come out as they really are.
const WELLS = [], WELL_AT = [[1, 34.6, 29.6, .45], [0, -88, 17, .1], [0, -11.5, -61.4, .5]];      // floor, x, z, turn
const BOWL = { r: .635, hole: .034, y: .74, q: .383, c: .08, r0: .53, T: 28, ramp: .42, hand: .2, span: .3, up: .075 };      // metres and seconds: 50 inches across, 29 high; r0: where a coin settles into its laps; ramp, hand: rolling down, falling onto it
const CHANGE = [['#c9743c', .00953, .95], ['#c3c5c8', .0106, 1.02], ['#cfd3d7', .00896, .9], ['#cdd1d5', .01213, 1.08]], COIN_BIG = 2.6, MOST = 14, TAIL = 22;      // penny, nickel, dime, quarter: color, radius, staying power. Drawn larger than life, or a phone would hardly show them
const dip = r => BOWL.c / BOWL.q * (r ** -BOWL.q - BOWL.r ** -BOWL.q), steep = r => BOWL.c * r ** (-1 - BOWL.q), lapSpeed = r => Math.sqrt(9.81 * BOWL.c) * r ** (-1 - BOWL.q / 2);
const SPIN = (() => {                           // one coin's whole way down, worked out once: width, angle and distance rolled for each moment
  const N = 1400, r = new Float32Array(N + 1), a = new Float32Array(N + 1), l = new Float32Array(N + 1), e = -BOWL.q / 2, u0 = BOWL.r0 ** e, u1 = BOWL.hole ** e;
  for (let i = 0; i <= N; i++) { const s = i / N; r[i] = (u0 + (u1 - u0) * (.4 * s + .6 * s * s)) ** (1 / e); if (i) { const p = lapSpeed(r[i - 1]), q = lapSpeed(r[i]); a[i] = a[i - 1] + (p + q) / 2 / N; l[i] = l[i - 1] + (p * r[i - 1] + q * r[i]) / 2 / N; } }
  return { N, r, a, l, at(t, s) { const k = Math.min(N - 1e-3, Math.max(0, s * N)), i = k | 0; return t[i] + (t[i + 1] - t[i]) * (k - i); } };
})();

// ---- the stands ----------------------------------------------------------------------------------------------
const WELL_YELLOW = '#f0bb2f', WELL_NAVY = '#16306e';
function wellTexture() {                        // two decals: the words, and a spiral of coins
  const [c, g] = canvas(1024, 320); g.fillStyle = WELL_YELLOW; g.fillRect(0, 0, 1024, 320); g.fillStyle = WELL_NAVY; g.textAlign = 'center'; g.textBaseline = 'middle';
  const line = (t, y, s, w, k) => { g.font = `${k} ${s}px ${SANS}`; const m = g.measureText(t).width; if (m > w) g.font = `${k} ${s * w / m}px ${SANS}`; g.fillText(t, 256, y); }; line('Watch it spin', 124, 82, 420, 800); line('Every coin helps local kids', 208, 36, 420, 600);
  for (let i = 0; i < 46; i++) { const k = i / 45, a = k * k * 6.6 * Math.PI + .6, r = 12 + 132 * k; g.beginPath(); g.arc(768 + Math.cos(a) * r * 1.35, 160 + Math.sin(a) * r, 2.2 + 8.6 * k, 0, 7); g.fill(); } return tex(c, false, 8);
}
function coinWells() {
  WELL_AT.forEach(([lv, x, z, turn], i) => {
    const y = lv * H1, S = Math.PI / 3, at = (r, a) => [x + Math.cos(a) * r, z + Math.sin(a) * r], corner = (w, k) => at(w / Math.cos(S / 2), turn + (k + .5) * S), f = k => .86 + .12 * Math.cos(turn + (k + 1) * S - 1);
    const band = (w0, y0, w1, y1, col, ao = 1) => { for (let k = 0; k < 6; k++) { const a = corner(w0, k), b = corner(w0, k + 1), c = corner(w1, k + 1), d = corner(w1, k); quad('flat', [a[0], y + y0, a[1]], [b[0], y + y0, b[1]], [c[0], y + y1, c[1]], [d[0], y + y1, d[1]], col, undefined, f(k), ao); } };
    lvl = lv; shadow(Frame(x, z, 0, 1), -.72, .72, -.72, .72, y); band(.6, 0, .6, .07, '#2b2622'); band(.65, .07, .712, .655, WELL_YELLOW, .8); band(.712, .655, .735, .655, '#c8982a'); band(.735, .655, .735, .7, '#ffd04a');
    const edge = a => .735 / Math.cos(((a + S / 2) % S + S) % S - S / 2); for (let k = 0; k < 36; k++) { const a = k * S / 6, b = a + S / 6, p = at(edge(a), turn + a), q = at(edge(b), turn + b), r = at(.69, turn + b), s = at(.69, turn + a); quad('flat', [p[0], y + .7, p[1]], [q[0], y + .7, q[1]], [r[0], y + .722, r[1]], [s[0], y + .722, s[1]], WELL_YELLOW, undefined, 1.06); }
    for (let k = 0; k < 6; k++) { const P = (u, v) => { const w = .654 + .062 * v, a = corner(w, k), b = corner(w, k + 1); return [a[0] + (b[0] - a[0]) * u, y + .07 + .585 * v, a[1] + (b[1] - a[1]) * u]; }, o = k % 2 ? .5 : 0; quad('well', P(.94, .13), P(.06, .13), P(.06, .87), P(.94, .87), '#ffffff', [o, 0, o + .5, 0, o + .5, 1, o, 1], f(k), .87); }
    { const k = 3, P = (u, v, d) => { const w = .65 + .062 * v + d, a = corner(w, k), b = corner(w, k + 1); return [a[0] + (b[0] - a[0]) * u, y + .07 + .585 * v, a[1] + (b[1] - a[1]) * u]; }; beam(P(.46, .06, .012), P(.54, .06, .012), .05, '#b9bcbd'); }      // the lock on the money box
    for (const m of [0, 1]) for (const g of [-1, 1]) for (let j = 0; j < 4; j++) {      // two ramps on the rim, each running down both ways: a slot between two red plates
      const e = .565, P = (q, o, h) => { const r = .63 + (e - .63) * q + o, a = turn + S / 2 + m * Math.PI + g * BOWL.span * q; return [x + Math.cos(a) * r, y + BOWL.y + h, z + Math.sin(a) * r]; }, p = j / 4, q = p + .25, top = q => BOWL.up * (1 - q) + .024 - .012 * q, low = q => -dip(Math.min(BOWL.r, .63 + (e - .63) * q)) - .012;
      for (const o of [-.013, .013]) quad('flat', P(p, o, Math.max(low(p), top(p) - .034)), P(q, o, Math.max(low(q), top(q) - .034)), P(q, o, top(q)), P(p, o, top(p)), '#cf2f2b', undefined, o > 0 ? .95 : 1.05); if (!j) for (const o of [-.02, .02]) quad('flat', P(0, o, -.01), P(.17, o, -.01), P(.17, o, top(.17) - .03), P(0, o, top(0) - .03), '#cf2f2b', undefined, .8); quad('flat', P(p, -.013, top(p) - .026), P(q, -.013, top(q) - .026), P(q, .013, top(q) - .026), P(p, .013, top(p) - .026), '#8f1f1d');
    }
    block(lv, [0, 1, 2, 3, 4, 5].map(k => corner(.78, k))); const w = { i, lv, x, z, y, turn, coins: [], next: 0, wait: 0, spots: [] }; WELLS.push(w);
    for (const k of [0, .5, 1, 4, 4.5, 5, 5.5]) w.spots.push({ w, at: at(1.32, turn + k * S), back: at(2.3, turn + k * S), who: null });      // where shoppers stop to drop one in, clear of the child
    const face = p => Math.atan2(x - p[0], z - p[1]), kid = at(.99, turn + 2 * S), big = at(1.2, turn + 2.95 * S), q = [.2, .5, .8][i]; POSTS.push([...kid, lv, face(kid), 'play', { q, h: .62 + i * .05 }], [...big, lv, face(big), 'plain', { q, h: [.96, 1.0, .94][i] }]);      // a child who has been given some change, and whoever gave it
  });
}
function buildWells(scene) {                    // the parts that shine or move
  const G = WELLS.g = new THREE.Group(), lathe = (p, n = 48) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n), white = new THREE.Color('#fff'); G.name = 'well'; scene.add(G);
  const rows = Array.from({ length: 23 }, (_, i) => { const r = BOWL.hole * (BOWL.r / BOWL.hole) ** (i / 22); return [r, -dip(r)]; }), bowl = lathe(rows), deep = -dip(BOWL.hole), g = mergeGeo([[bowl, mat4(0, 0, 0)], [lathe([[BOWL.r, 0], [.645, .012], [.665, .016], [.685, .01], [.695, -.008], [.695, -.03]]), mat4(0, 0, 0), C('#f6f1e2')], [lathe([[0, deep - .16], [BOWL.hole, deep - .16], [BOWL.hole, deep]], 16), mat4(0, 0, 0), [.004, .004, .006]]]);
  { const p = g.attributes.position, c = g.attributes.color, n = bowl.index.count, b = C('#1d4fae'); for (let i = 0; i < n; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)), k = .16 + .84 * Math.min(1, r / .36) ** .75; c.setXYZ(i, b[0] * k, b[1] * k, b[2] * k); } }
  const shine = (s, k) => new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, specular: s, shininess: k }), many = (g, m, n) => { const q = new THREE.InstancedMesh(g, m, n); q.frustumCulled = false; for (let i = 0; i < n; i++) { q.setMatrixAt(i, NIL); q.setColorAt(i, white); } G.add(q); return q; };
  const B = many(g, shine('#40485a', 26), WELLS.length); WELLS.forEach((w, i) => B.setMatrixAt(i, mat4(w.x, w.y + BOWL.y, w.z)));
  WELLS.m = many(mergeGeo([[lathe([[0, .055], [.84, .055], [.88, .085], [1, .085], [1, -.085], [.88, -.085], [.84, -.055], [0, -.055]], 26), mat4(0, 0, 0)]]), shine('#ffffff', 34), MOST * WELLS.length); WELLS.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // the smear behind a coin going too fast to follow
  const n = MOST * (TAIL + 1) * 2, t = new THREE.BufferGeometry(), ix = []; t.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); t.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage)); for (let c = 0; c < MOST; c++) for (let i = 0; i < TAIL; i++) { const o = (c * (TAIL + 1) + i) * 2; ix.push(o, o + 1, o + 3, o, o + 3, o + 2); } t.setIndex(ix);
  WELLS.tail = new THREE.Mesh(t, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); WELLS.tail.frustumCulled = false; WELLS.tail.renderOrder = 6; G.add(WELLS.tail);
  for (const w of WELLS) { const [gx, gz, gw] = CG[w.lv]; w.spots = w.spots.filter(p => { const i = nearestCoarse(w.lv, ...p.at); return i >= 0 && freeLine(w.lv, [i % gw + gx + .5, Math.floor(i / gw) + gz + .5], p.at) && freeLine(w.lv, p.at, p.back); }); w.kid = people.posts.find(p => p.well && p.look === 'play' && p.lv === w.lv && Math.hypot(p.x - w.x, p.z - w.z) < 2); }
}
const freeLine = (lv, a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .12); for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / (n || 1), z = a[1] + (b[1] - a[1]) * i / (n || 1); for (const [p, q] of [[0, 0], [.2, 0], [-.2, 0], [0, .2], [0, -.2]]) if (!canStand(lv, x + p, z + q)) return false; } return true; };

// ---- a coin ---------------------------------------------------------------------------------------------------------
function spinCoin(w, k, mine) {                 // k says which ramp, which way, what coin and how it was let go, so everybody who hears of it sees the same thing
  if (w.coins.length >= MOST) return null; const [col, r, keep] = CHANGE[k >> 2 & 3], seed = k >> 4 & 15, e = .05 + .06 * (seed * 7 % 16) / 16; const c = { t: -BOWL.ramp - BOWL.hand, T: BOWL.T * keep * (.95 + seed * .0067), a0: w.turn + (k & 1 ? 7 : 1) * Math.PI / 6, d: k & 2 ? 1 : -1, e, r0: BOWL.r0 * (1 + e), size: r * COIN_BIG, col: new THREE.Color(col), mine }; w.coins.push(c); return c;
}
const _coin = { x: 0, y: 0, z: 0, n: [0, 1, 0], v: [0, 0, 0], roll: 0, lap: 0, tilt: 0, fit: 1 };
function coinSpot(w, c, t) {                    // where it touches the bowl t seconds after leaving the ramp, which way is up from there, which way it is going
  let r, a, y, m; const o = _coin; o.tilt = 0; o.fit = 1;
  if (t < 0) { const q = Math.min(1, Math.max(0, 1 + t / BOWL.ramp)), p = q * q; r = .63 + (c.r0 - .63) * p; a = c.a0 + c.d * BOWL.span * p; y = BOWL.y + BOWL.up * (1 - p) - dip(c.r0) * p; m = steep(c.r0) * p; o.roll = p * BOWL.span * .6 / c.size; o.lap = 0; if (t < -BOWL.ramp) y += .085 * (1 - ((t + BOWL.ramp + BOWL.hand) / BOWL.hand) ** 2); }
  else { const s = Math.min(1, t / c.T), h = SPIN.at(SPIN.a, s) * c.T, over = Math.max(0, t - c.T); r = SPIN.at(SPIN.r, s); m = steep(r); r *= 1 + c.e * (1 - s) ** 3 * Math.cos(1.27 * h); o.lap = lapSpeed(r); a = c.a0 + c.d * (BOWL.span + h + over * o.lap); y = BOWL.y - dip(r) - 4.9 * over * over; o.roll = (SPIN.at(SPIN.l, s) * c.T + BOWL.span * .6) / c.size; o.tilt = .16 * Math.sin(t * 11) * Math.exp(-t * 1.3); o.fit = Math.min(1, .55 + r * 4.5); }
  const ca = Math.cos(a), sa = Math.sin(a), L = Math.hypot(1, m); o.x = w.x + ca * r; o.y = w.y + y; o.z = w.z + sa * r; o.n[0] = -m * ca / L; o.n[1] = 1 / L; o.n[2] = -m * sa / L; o.v[0] = -sa * c.d; o.v[1] = 0; o.v[2] = ca * c.d; return o;
}
const _cm = new THREE.Matrix4(), _cx = new THREE.Vector3(), _cy = new THREE.Vector3(), _cz = new THREE.Vector3(), _cn = new THREE.Vector3(), _cv = new THREE.Vector3();
function coinMatrix(c, o) {                     // on its edge, leaning in with the slope, turning as it rolls
  const n = _cn.fromArray(o.n), v = _cv.fromArray(o.v), s = c.size * o.fit, k = Math.sin(o.tilt), q = Math.cos(o.tilt), cr = Math.cos(o.roll), sr = Math.sin(o.roll); _cy.crossVectors(v, n); const nx = n.x * q + _cy.x * k, ny = n.y * q + _cy.y * k, nz = n.z * q + _cy.z * k; _cy.multiplyScalar(q).addScaledVector(n, -k); n.set(nx, ny, nz); _cx.copy(v).multiplyScalar(cr).addScaledVector(n, -sr); _cz.crossVectors(_cx, _cy);
  return _cm.makeBasis(_cx.multiplyScalar(s), _cy.multiplyScalar(s), _cz.multiplyScalar(s)).setPosition(o.x + nx * s, o.y + ny * s, o.z + nz * s);
}

// ---- you ------------------------------------------------------------------------------------------------------------
const wellNear = () => PL.lv < 2 ? WELLS.find(w => w.lv === PL.lv && Math.hypot(PL.x - w.x, PL.z - w.z) < 1.95) : null;
const anyCoin = (w, ramp) => { const l = w.coins[w.coins.length - 1], way = l ? l.d > 0 : Math.random() < .5, c = Math.random(); return ramp + (way ? 2 : 0) + ((c < .46 ? 0 : c < .62 ? 1 : c < .78 ? 2 : 3) << 2) + (Math.random() * 16 << 4); };      // coins chase each other the same way round
function dropCoin(w) {
  if (w.wait > 0) return; if (w.coins.length >= MOST) { toast('Let a few go down first'); return; } const a = Math.atan2(PL.z - w.z, PL.x - w.x), k = anyCoin(w, Math.cos(a - w.turn - Math.PI / 6) > 0 ? 0 : 1); spinCoin(w, k, true); w.wait = .45; if (LIVE.mode === 'here') sayLive({ t: 'd', w: w.i, k });
  PL.free = false; if (PL.watch !== w) { PL.watch = w; w.look = a; PL.lift = PL.lift ?? PL.pitch; }
}
function leanEye(w) { const v = Math.tan(cam.fov * Math.PI / 360), d = Math.max(1.3, Math.min(1.95, Math.max(.68 / Math.tan(Math.atan(v * cam.aspect) * .93), .9 / v))), e = 1.0; return [w.x + Math.cos(w.look) * d * Math.cos(e), w.y + BOWL.y - .1 + d * Math.sin(e), w.z + Math.sin(w.look) * d * Math.cos(e)]; }
function leanIn() {                             // bending over the bowl, far enough that all of it fits on the screen
  const k = PL.lean || 0, w = PL.over; if (k <= 0 || !w) return; const q = k * k * (3 - 2 * k), e = leanEye(w), p = cam.position; p.set(p.x + (e[0] - p.x) * q, p.y + (e[1] - p.y) * q, p.z + (e[2] - p.z) * q);
}
function watchCoin(dt) {                        // looking down at it until you walk off. Turn your head and it stops steering you
  const w = PL.watch; if (w) { const far = Math.hypot(PL.x - w.x, PL.z - w.z); if (PL.lv !== w.lv || far > 2.7 || Math.hypot(PL.vx, PL.vz) > .5 || PL.seat || PL.ride || PL.car) { PL.watch = null; if (PL.lv !== w.lv || far > 5) { PL.lean = 0; PL.lift = null; } } else PL.over = w; }
  PL.lean = Math.max(0, Math.min(1, (PL.lean || 0) + (PL.watch ? dt / .8 : -dt / .45))); if (PL.turned) { if (PL.watch) PL.free = true; else PL.lift = null; PL.turned = 0; }
  if (PL.watch && !PL.free) { const e = leanEye(w), dx = e[0] - w.x, dz = e[2] - w.z, y = Math.atan2(dx, dz), p = Math.atan2(w.y + BOWL.y - .1 - e[1], Math.hypot(dx, dz)) - (cam.aspect > 1 ? .11 : .03), k = Math.min(1, dt * 5.5); PL.yaw += Math.atan2(Math.sin(y - PL.yaw), Math.cos(y - PL.yaw)) * k; PL.pitch += (p - PL.pitch) * k; }
  else if (!PL.watch && typeof PL.lift === 'number') { PL.pitch += (PL.lift - PL.pitch) * Math.min(1, dt * 7); if (Math.abs(PL.lift - PL.pitch) < .02) PL.lift = null; }
}
function stepWells(dt) {
  if (!WELLS.g) return; watchCoin(dt); const M = WELLS.m, inside = PL.lv < 2 && !CINEMA.at || !started, loud = []; let n = 0, tails = 0, seen = false; const T = WELLS.tail.geometry, pos = T.attributes.position.array, col = T.attributes.color.array;
  for (const w of WELLS) {
    const d = Math.hypot(PL.x - w.x, PL.z - w.z) + (PL.lv === w.lv ? 0 : 9), near = d < 45 && (inside || PL.lv === 2); w.wait = Math.max(0, w.wait - dt); if (near) seen = true;
    if (w.kid && near && people.shift(w.kid) && (w.next -= dt) < 0) { const c = w.coins.length < 5 && spinCoin(w, anyCoin(w, 0)); if (c && !w.begun) c.t = 3 + Math.random() * 9; w.begun = true; w.next = 15 + Math.random() * 20; }      // there was one going round before you got here
    for (let i = w.coins.length - 1; i >= 0; i--) {
      const c = w.coins[i], t0 = c.t; c.t += dt; const h = PL.lv === w.lv ? Math.max(0, 1 - d / 9) : 0; if (h && t0 < -BOWL.ramp && c.t >= -BOWL.ramp) Sound.tink(h); if (t0 < c.T + .26 && c.t >= c.T + .26) { if (h) Sound.clink(h, c.size); if (c.mine && d < 5) done('spin'); } if (c.t > c.T + .3) { w.coins.splice(i, 1); continue; } if (!near) continue;
      const o = coinSpot(w, c, c.t); if (h && c.t > 0 && c.t < c.T) loud.push([h * h * (.35 + .65 * c.t / c.T), o.lap, c]); M.setMatrixAt(n, coinMatrix(c, o)); M.setColorAt(n++, c.col);
      const fast = Math.min(1, Math.max(0, (o.lap - 3.2) / 15)); if (!fast || d > 14 || tails >= MOST || c.t > c.T) continue; const b = tails++ * (TAIL + 1) * 2, step = Math.min(.075, 5.6 / o.lap) / TAIL, a = .24 + .62 * fast;
      for (let j = 0; j <= TAIL; j++) { const s = coinSpot(w, c, Math.max(0, c.t - j * step)), q = (b + j * 2) * 3, k = (b + j * 2) * 4, W = c.size * s.fit * 1.9, f = a * (1 - j / TAIL) ** 1.3; pos[q] = s.x + s.n[0] * .002; pos[q + 1] = s.y + s.n[1] * .002; pos[q + 2] = s.z + s.n[2] * .002; pos[q + 3] = s.x + s.n[0] * W; pos[q + 4] = s.y + s.n[1] * W; pos[q + 5] = s.z + s.n[2] * W; for (const e of [0, 4]) { col[k + e] = c.col.r * 1.25; col[k + e + 1] = c.col.g * 1.25; col[k + e + 2] = c.col.b * 1.25; col[k + e + 3] = f; } }
    }
  }
  WELLS.g.visible = seen; M.count = n; T.setDrawRange(0, tails * TAIL * 6); WELLS.tail.visible = tails > 0; if (n) { M.instanceMatrix.needsUpdate = true; M.instanceColor.needsUpdate = true; } if (tails) { T.attributes.position.needsUpdate = true; T.attributes.color.needsUpdate = true; } loud.sort((a, b) => b[0] - a[0]); Sound.spin(loud.slice(0, 3));
}

// ---- shoppers who can't walk past one ---------------------------------------------------------------------------------------
function wellStop(s) {                          // a free place at a stand on this floor, not too far off
  const l = WELLS.filter(w => w.lv === s.lv && Math.hypot(w.x - s.x, w.z - s.z) < 60).flatMap(w => w.spots).filter(p => (!p.who || p.who.coin?.p !== p) && canStand(s.lv, ...p.at)); return l.length ? pick(l) : null;
}
function atWell(s, dt) {                        // face it, reach over, let go, and watch it all the way down
  const { p } = s.coin, w = p.w, e = Math.atan2(w.x - s.x, w.z - s.z) - s.a; if (s.wait <= 0) { s.coin = null; s.path = [p.back]; s.i = 0; s.ride = s.door = null; return; }      // a step back before walking off
  s.a += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 5); s.coin.t += dt; if (s.coin.t > .95 && !s.coin.gave) { s.coin.gave = true; if (w.coins.length < 6 && Math.hypot(PL.x - w.x, PL.z - w.z) < 60) spinCoin(w, anyCoin(w, Math.cos(Math.atan2(s.z - w.z, s.x - w.x) - w.turn - Math.PI / 6) > 0 ? 0 : 1)); }
}
Object.assign(Sound, {
  tink(g) { this.ping(3150, .1, .03 * g); this.ping(4720, .07, .02 * g); this.puff(5200, 2, .05, .05 * g); },
  clink(g, size = .0106 * COIN_BIG) {           // a coin landing on the bed of coins in the box: a small coin rings higher than a big one
    const c = this.ctx; if (!c || !this.on) return; const P = this.piles = this.piles || [], n = Math.random() * 3 | 0, s = c.createBufferSource(), a = c.createGain(), r = c.createGain(); s.buffer = P[n] = P[n] || this.pile();
    s.playbackRate.value = (.0106 * COIN_BIG / size) ** .7 * (.97 + Math.random() * .06); a.gain.value = .34 * g; r.gain.value = .3; s.connect(a); a.connect(this.out); a.connect(r); r.connect(this.rev); s.start();
  },
  pile(ring = 1.5) {                            // like a bag of coins set down hard: a heavy crunch of a hundred coins at once, a second smaller jostle, and a short settle. A higher ring is a looser bag
    const c = this.ctx, R = c.sampleRate, b = c.createBuffer(1, R * 1.1 | 0, R), D = b.getChannelData(0), rnd = (l, h) => l + Math.random() * (h - l);
    const hit = (t, f, v, ring) => {            // one coin against another: a click, then the uneven overtones of a flat disc, the high ones gone first
      const i0 = t * R | 0; for (let i = 0, m = R * .002 | 0; i < m && i0 + i < D.length; i++) D[i0 + i] += (Math.random() * 2 - 1) * v * .6 * (1 - i / m) ** 2;
      for (const [k, q] of [[1, .7], [1.68, 1], [2.31, .7], [2.94, .45]]) { const w = 6.2832 * f * k * rnd(.98, 1.02) / R, tau = ring / k ** .7 * R, r = Math.exp(-1 / tau), p = 2 * r * Math.cos(w), r2 = r * r; if (w > 2.8) continue; let y1 = 0, y = Math.sin(w) * r * v * q * .4; for (let i = i0 + 1, e = Math.min(D.length, i0 + tau * 6); i < e; i++) { D[i] += y; const n = p * y - r2 * y1; y1 = y; y = n; } }
    };
    const clash = (at, n, wide, v) => { for (let i = 0; i < n; i++) { const u = Math.random() ** 1.8; hit(at + wide * u, 1500 * 3 ** Math.random(), v * rnd(.3, 1) * (1 - .6 * u), rnd(.007, .024) * ring); } };      // pennies to quarters, all muffled by their neighbors
    clash(0, 70, .055, 1); clash(rnd(.12, .14), 45, .08, .62); clash(.22, 22, .38, .2);
    for (const [at, v] of [[0, 1.3], [.13, .6]]) for (let i = 0, i0 = at * R | 0, m = R * .12 | 0; i < m; i++) D[i0 + i] += Math.sin(6.2832 * (150 * i / R + 1.1 * (1 - Math.exp(-i / (R * .012))))) * Math.exp(-i / (R * .024)) * v * Math.min(1, i / (R * .002));      // the weight of it
    let top = 0; for (const x of D) top = Math.max(top, Math.abs(x)); for (let i = 0; i < D.length; i++) D[i] *= Math.min(1, (D.length - i) / (R * .05)) / top; return b;
  },
  spin(list) {                                  // a thin rolling hiss that swells once a lap, and climbs as the laps get shorter
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime, V = this.rolls = this.rolls || []; for (const v of V) if (v.of && !list.some(q => q[2] === v.of)) { v.of = null; v.a.gain.setTargetAtTime(0, t, .03); v.d.gain.setTargetAtTime(0, t, .03); v.free = t + .15; }
    if (this.on) for (const [near, lap, coin] of list) {      // each coin keeps its own voice from the ramp to the hole
      let v = V.find(v => v.of === coin), k = Math.min(1, lap / 50); const f = 1350 + 2300 * k ** .6, g = near * (.08 + .1 * k); if (!v) { v = V.find(v => !v.of && v.free < t); if (!v) { if (V.length > 4) continue; const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(), l = c.createOscillator(), d = c.createGain(); s.buffer = this.nb; s.loop = true; b.type = 'bandpass'; b.Q.value = 3.4; a.gain.value = d.gain.value = 0; s.connect(b); b.connect(a); l.connect(d); d.connect(a.gain); a.connect(this.out); a.connect(this.rev); s.start(0, Math.random() * 3); l.start(); V.push(v = { b, a, l, d }); } v.of = coin; v.b.frequency.setValueAtTime(f, t); v.l.frequency.setValueAtTime(Math.max(.2, lap / 6.2832), t); }
      v.a.gain.setTargetAtTime(g, t, .06); v.d.gain.setTargetAtTime(g * .55, t, .06); v.b.frequency.setTargetAtTime(f, t, .05); v.l.frequency.setTargetAtTime(Math.max(.2, lap / 6.2832), t, .05);
    }
  },
});
