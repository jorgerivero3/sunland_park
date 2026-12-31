// Everything that moves or makes a sound.
const ESC = [   // bottom point, travel direction going up, 12 m run. one: a single escalator, 1 = goes up, -1 = comes down
  { x: -126, z: 7.5, fx: 1, fz: 0 }, { x: 15.6, z: 6, fx: 0, fz: -1, one: 1 }, { x: 3.6, z: 12, fx: 0, fz: -1, one: -1 }, { x: 13, z: -112, fx: 0, fz: -1 },
  ...ANCHORS.map(a => ({ x: a.esc[0], z: a.esc[1], fx: 1, fz: 0, store: 1 })),
].map(e => ({ ...e, rx: -e.fz, rz: e.fx, L: 12 }));
const escY = h => Math.max(0, Math.min(1, (h - 1.25) / 9.5)) * H1;
const escAt = (e, up, h) => { const o = e.one ? 0 : up ? 1 : -1; return [e.x + e.fx * h + e.rx * o, escY(h), e.z + e.fz * h + e.rz * o]; };
const escBlock = e => { const q = (h, o) => [e.x + e.fx * h + e.rx * o, e.z + e.fz * h + e.rz * o]; const w = e.one ? 1 : 1.95, l = e.one || e.store ? 5.4 : 12.6;      // past that there is room to walk underneath
  block(0, [q(.5, -w), q(l, -w), q(l, w), q(.5, w)]); };
ESC.filter(e => !e.store).forEach(escBlock);      // the department stores block theirs once their floor is laid out
const HORSE = [13, -75.4];

function escalatorShell(e) {
  const W = e.one ? 1.8 : 3.6, F = Frame(e.x + e.rx * -W / 2, e.z + e.rz * -W / 2, e.fx, e.fz);     // u across (left to right going up), d along
  lvl = 0; const pts = [[-.6, 0], [1.25, 0], [10.75, H1], [12.3, H1]];
  for (const u of e.one ? [0, 1.8] : [0, 1.8, 3.6]) for (let i = 0; i < 3; i++) {
    const [d0, y0] = pts[i], [d1, y1] = pts[i + 1], Q = (a, b, c, w, col, m, f) => quad(m, V(F, w, y0 + a, d0), V(F, w, y1 + a, d1), V(F, w, y1 + b, d1), V(F, w, y0 + b, d0), col, undefined, f);
    for (const o of [-.1, .1]) Q(-.32, .3, 0, u + o, '#b9bcbd', 'flat', o > 0 ? 1 : .85); Q(.3, .98, 0, u, '#cfe3dd', 'glass', 1);
    const T = (yy, w, col, f) => quad('flat', V(F, u - w, y0 + yy, d0), V(F, u + w, y0 + yy, d0), V(F, u + w, y1 + yy, d1), V(F, u - w, y1 + yy, d1), col, undefined, f); T(.3, .1, '#d5d8d8', 1.1); T(1.02, .055, '#1d1d1f', 1.6); T(.96, .055, '#1d1d1f', .8); for (const o of [-.055, .055]) Q(.96, 1.02, 0, u + o, '#1d1d1f', 'flat', 1.1);
  }
  quad('flat', V(F, -.1, -.35, 1.25), V(F, W + .1, -.35, 1.25), V(F, W + .1, H1 - .35, 10.75), V(F, -.1, H1 - .35, 10.75), '#cbbfae', undefined, .8); quad('flat', V(F, -.1, H1 - .35, 10.75), V(F, W + .1, H1 - .35, 10.75), V(F, W + .1, H1 - .35, 12), V(F, -.1, H1 - .35, 12), '#cbbfae', undefined, .8);
  flat(F, .1, W - .1, -.7, .35, .02, '#9a9d9f'); lvl = 1; flat(F, .1, W - .1, 11.6, 12.5, H1 + .02, '#9a9d9f');
}

function mergeGeo(list) {               // [geometry, matrix, colour?] -> one geometry
  let n = 0; const gs = list.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); q.applyMatrix4(m); n += q.attributes.position.count; return [q, c]; });
  const p = new Float32Array(n * 3), nn = new Float32Array(n * 3), cc = new Float32Array(n * 3).fill(1); let o = 0;
  for (const [q, c] of gs) { p.set(q.attributes.position.array, o * 3); nn.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < q.attributes.position.count; i++) cc.set(typeof c === 'function' ? c(...q.attributes.position.array.subarray(i * 3, i * 3 + 3)) : c, (o + i) * 3); o += q.attributes.position.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); return g;
}
const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

const leanOver = (B, e) => e ? B.multiply(mat4(0, 0, 0, e)) : B;      // forward, from the feet

function horse() {                      // a plain white stone horse, head turned, one foreleg raised
  const S = new THREE.SphereGeometry(1, 18, 14), Cy = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 12), L = [];
  L.push([S, mat4(0, 1.32, 0, 0, 0, 0, .74, .36, .32)], [S, mat4(.52, 1.38, 0, 0, 0, .3, .34, .38, .3)], [S, mat4(-.55, 1.38, 0, 0, 0, 0, .38, .38, .33)]);
  L.push([Cy(.15, .31, .95), mat4(.9, 1.8, 0, 0, 0, -.66, 1, 1, .72)], [S, mat4(1.22, 2.17, 0, 0, 0, 0, .19, .18, .13)], [Cy(.08, .165, .62), mat4(1.45, 1.98, .02, 0, 0, -2.25, 1, 1, .8)], [S, mat4(1.68, 1.79, .02, 0, 0, 0, .1, .095, .085)]);
  for (const z of [-.06, .06]) L.push([new THREE.ConeGeometry(.045, .16, 6), mat4(1.14, 2.41, z, 0, 0, .15)]);
  for (let i = 0; i < 8; i++) L.push([S, mat4(.62 + i * .066, 1.83 + i * .083, 0, 0, 0, .85, .1, .16, .045)]);
  const leg = (x, z, a, b) => { L.push([Cy(.12, .075, .6), mat4(x + Math.sin(a) * .28, 1.02 - Math.cos(a) * .24 + .04, z, 0, 0, a)]); const kx = x + Math.sin(a) * .56, ky = 1.06 - Math.cos(a) * .52; L.push([S, mat4(kx, ky, z, 0, 0, 0, .075, .08, .075)], [Cy(.06, .045, .5), mat4(kx + Math.sin(b) * .25, ky - Math.cos(b) * .25, z, 0, 0, b)], [Cy(.06, .085, .1), mat4(kx + Math.sin(b) * .5, ky - Math.cos(b) * .5, z, 0, 0, b)]); };
  leg(.55, .16, .02, -.02); leg(.55, -.16, 1.15, -.35); leg(-.62, .17, -.12, .1); leg(-.62, -.17, .1, -.16);
  L.push([Cy(.07, .03, .8), mat4(-1.02, 1.12, 0, 0, 0, -.42)], [S, mat4(-1.15, .82, 0, 0, 0, -.25, .09, .3, .08)]);
  return mergeGeo(L);
}

// ---- people --------------------------------------------------------------------------------------
const CW = XW, CH = ZD, coarse = [new Uint8Array(CW * CH), new Uint8Array(CW * CH), new Uint8Array(OW * OH), new Uint8Array(T3.w * T3.h / 16)];
const CG = [[X0, Z0, CW, CH], [X0, Z0, CW, CH], [OX, OZ, OW, OH], [T3.x, T3.z, T3.w / 4, T3.h / 4]];
function buildCoarse() { for (const lv of [0, 1]) for (let r = 0; r < CH; r++) for (let c = 0; c < CW; c++) { let ok = 1; for (let i = 0; i < 4 && ok; i++) for (let j = 0; j < 4; j++) if (!walk[lv][(r * 4 + i) * GW + c * 4 + j]) { ok = 0; break; } coarse[lv][r * CW + c] = ok; }
  for (let r = 0; r < OH; r++) for (let c = 0; c < OW; c++) { const i = r * 2 * OUT.w + c * 2, q = walk[2]; coarse[2][r * OW + c] = q[i] & q[i + 1] & q[i + OUT.w] & q[i + OUT.w + 1]; }
  for (let r = 0; r < T3.h / 4; r++) for (let c = 0; c < T3.w / 4; c++) { let ok = 1; for (let i = 0; i < 4 && ok; i++) for (let j = 0; j < 4; j++) if (!walk[3][(r * 4 + i) * T3.w + c * 4 + j]) { ok = 0; break; } coarse[3][r * T3.w / 4 + c] = ok; } }
const _q = new Int32Array(OW * OH), _from = new Int32Array(OW * OH);
function nearestCoarse(lv, x, z) { const [gx, gz, gw, gh] = CG[lv], ci = (x, z) => Math.floor(z - gz) * gw + Math.floor(x - gx); for (let r = 0; r < 5; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r) { const i = ci(x + a, z + b); if (i >= 0 && i < gw * gh && coarse[lv][i]) return i; } return -1; }
function findPath(lv, x0, z0, x1, z1) {
  const [gx, gz, W, Hh] = CG[lv], ci = (x, z) => Math.floor(z - gz) * W + Math.floor(x - gx), g = coarse[lv], s = nearestCoarse(lv, x0, z0), t = nearestCoarse(lv, x1, z1); if (s < 0 || t < 0) return null; _from.fill(-1); let h = 0, n = 0; _q[n++] = t; _from[t] = t;
  while (h < n) { const i = _q[h++]; if (i === s) break; for (const d of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) { const j = i + d; if (j < 0 || j >= g.length || !g[j] || _from[j] >= 0) continue; if (Math.abs(d) !== 1 && Math.abs(d) !== W && !(g[i + (d > 0 ? W : -W)] && g[i + d - (d > 0 ? W : -W)])) continue; _from[j] = i; _q[n++] = j; } }
  if (_from[s] < 0) return null; const cells = [s]; let c = s; while (c !== t && cells.length < 900) { c = _from[c]; cells.push(c); }
  const P = i => [i % W + gx + .5, Math.floor(i / W) + gz + .5], clear = (a, b) => { const p = P(a), q = P(b), L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.ceil(L / .5); for (let k = 0; k <= m; k++) { const x = p[0] + (q[0] - p[0]) * k / m, z = p[1] + (q[1] - p[1]) * k / m; if (!g[ci(x, z)] || !g[ci(x + .45, z)] || !g[ci(x, z + .45)]) return false; } return true; };
  const out = []; let i = 0; while (i < cells.length - 1) { let j = Math.min(cells.length - 1, i + 26); while (j > i + 1 && !clear(cells[i], cells[j])) j--; out.push(P(cells[j])); i = j; } return out;
}
const PUBZ = new Set(['Restroom hallway', 'West wing', 'Center court', "Dillard's court", 'North wing', 'Food court', 'Corner court']); let PUBPTS, DEPTPTS;
const SKIN = ['#e8b996', '#d49a72', '#c08259', '#a56a45', '#8a5535', '#f0cdb0'], HAIR = ['#1d1512', '#2a1c14', '#3d281a', '#5b3a22', '#1a1614', '#8a6238', '#77706a'], TOPS = ['#e8e6e1', '#22252b', '#7c1f2b', '#28466b', '#4c6b4a', '#c9803a', '#9db7cc', '#c9a7bf', '#5b5f66', '#d9c36a', '#b24d3e', '#36606b'], PANTS = ['#33475f', '#4b6482', '#26344a', '#b5a182', '#1f2024', '#5d6b7c', '#75705f'];
// while you look in a mirror, sit for a picture or lean in to a screen, nobody walks between
const CLEAR = { on: 0, lv: 0, a: [0, 0], b: [0, 0] }, inClear = o => { if (!CLEAR.on || o.lv !== CLEAR.lv) return false; const [x, z] = CLEAR.a, dx = CLEAR.b[0] - x, dz = CLEAR.b[1] - z, t = Math.max(0, Math.min(1, ((o.x - x) * dx + (o.z - z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(o.x - x - dx * t, o.z - z - dz * t) < .85; };
function keepClear(a, b, lv) { CLEAR.on = a ? 1 : 0; if (a) Object.assign(CLEAR, { a, b, lv }); if (people && started) people.cast(PL.x, PL.z, PL.lv); }
class People {
  constructor(scene, nWalk) {
    const seats = []; for (const t of TABLES) if (rnd() < .5) for (const s of t.seats) if (rnd() < .72) seats.push([s[0], s[1], t.lv || 1, Math.atan2(-Math.cos(s[2]), -Math.sin(s[2]))]);
    for (const b of BENCHES) if (rnd() < .45) { const F = [Math.sin(b[3]), Math.cos(b[3])], o = rnd() < .5 ? .4 : -.4; seats.push([b[0] - F[1] * o, b[1] + F[0] * o, b[2] === 2 ? 2 : b[2] - sunk(b[2], b[0], b[1]) / H1, b[3] + Math.PI]); } const nPost = Math.min(POSTS.length, 44), first = nWalk; nWalk += nPost;      // everyone who stands still at work shares these places: the nearest get them
    this.seats = seats; this.nw = nWalk; const N = nWalk + seats.length, lat = (pts, n = 14) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
    const torso = lat([[0, .89], [.182, .885], [.181, .9], [.172, 1], [.158, 1.12], [.19, 1.34], [.17, 1.44], [.07, 1.5], [.055, 1.56], [0, 1.56]]); torso.scale(1, 1, .72); { const p = torso.attributes.position; for (let v = 0; v < p.count; v++) if (p.getY(v) < 1.05) p.setZ(v, p.getZ(v) * 1.14); }      // room at the hem for a leg in full stride
   
    const hs = new THREE.SphereGeometry(.108, 10, 8), head = mergeGeo([[hs, mat4(0, 1.66, .01, 0, 0, 0, .92, 1.2, 1)], ...faceBits()]); const hair = mergeGeo([[new THREE.SphereGeometry(.122, 10, 6, 0, 6.283, 0, 1.75), mat4(0, 1.685, -.018, -.28, 0, 0, .96, 1.12, 1.04)], [new THREE.SphereGeometry(.1, 7, 5), mat4(0, 1.6, -.07, 0, 0, 0, 1, 1.15, .6)]]);
    const leg = mergeGeo([[lat([[0, -.84], [.1, -.84], [.088, 0], [.077, .036], [.045, .06], [0, .066]], 10), mat4(0, 0, 0)], [new THREE.BoxGeometry(.105, .085, .27), mat4(0, -.865, .06), [.35, .33, .32]]]), arm = mergeGeo([[lat([[0, -.51], [.0445, -.51], [.047, -.25], [.054, -.02], [.05, .024], [.034, .049], [0, .058]], 9), mat4(0, 0, 0)]]), hand = new THREE.SphereGeometry(.045, 8, 6), bag = mergeGeo([[new THREE.BoxGeometry(.3, .34, .13), mat4(0, -.2, 0)], [new THREE.BoxGeometry(.012, .1, .01), mat4(-.07, 0, 0)], [new THREE.BoxGeometry(.012, .1, .01), mat4(.07, 0, 0)]]);
    const mk = (g, n, shape, paint = poolMat) => { const t = paint(new THREE.MeshLambertMaterial({ vertexColors: !!g.attributes.color })), m = new THREE.InstancedMesh(shape ? buildSlots(g, n) : g, shape ? buildMat(t, shape > 1) : t, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color('#fff')); scene.add(m); return m; };
    this.m = { torso: mk(torso, N, 1), head: mk(head, N, 0, faceMat), hair: mk(hair, N), leg: mk(leg, nWalk * 2 + seats.length * 4, 2), arm: mk(arm, N * 2), hand: mk(hand, N * 2), bag: mk(bag, N) };
    const K = c => new THREE.Color(c); this.p = []; this.sitters = []; this.fit = Array(N).fill(reach(0));
    for (let i = 0; i < N; i++) {
      const top = K(pick(TOPS)), pant = K(pick(PANTS)), skin = K(pick(SKIN)); this.m.torso.setColorAt(i, top); this.m.head.setColorAt(i, skin); this.m.hair.setColorAt(i, K(pick(HAIR))); for (const o of [0, 1]) { this.m.arm.setColorAt(i * 2 + o, rnd() < 2 && i % 3 ? top : skin); this.m.hand.setColorAt(i * 2 + o, skin); } this.m.bag.setColorAt(i, K(pick(['#f3efe6', '#c9a27a', '#7c1f2b', '#28466b', '#e9d9a8', '#d98088'])));
      const s = { h: .9 + rnd() * .16, bag: rnd() < .42, ph: rnd() * 6, long: rnd() < .5, rank: rnd(), toy: i % 3 === 1, kid: i % 6 === 1 ? .6 + i * 37 % 17 / 17 * .22 : 0 };
      if (i >= first && i < nWalk) continue; const b = s.kid ? 0 : buildOf(hash1(i, 81)), j0 = nWalk * 2 + (i - nWalk) * 4; this.shape(i, b, i < nWalk ? [i * 2, i * 2 + 1] : [j0, j0 + 1, j0 + 2, j0 + 3], i >= nWalk);      // children keep a child's figure
      if (i < nWalk) { for (let k = 0; k < 2; k++) this.m.leg.setColorAt(i * 2 + k, pant); s.lv = i % 5 === 4 ? 2 : rnd() < .5 ? 0 : 1; const q = this.spot(s.lv); s.x = q[0]; s.z = q[1]; s.a = rnd() * 6; s.v = .85 + rnd() * .5; s.wait = rnd() * 2; this.p.push(s); }
      else { const j = i - nWalk; for (let k = 0; k < 4; k++) this.m.leg.setColorAt(nWalk * 2 + j * 4 + k, pant); this.sit(i, j, seats[j], s); this.sitters.push({ i, j, at: seats[j], s, on: true, rank: rnd() }); }
    }
    const DR = { black: ['#2a2a2e', '#1f2024'], white: ['#f1efe9', '#2a2a2e'], spritz: ['#2a2a2e', '#1f2024'], train: ['#33475f', '#26344a'], dance: ['#d9c36a', '#4b6482'] }; this.first = first; this.slots = Array(nPost).fill(null); this.bare = []; this.tick = 0;
    this.posts = POSTS.map(([x, z, lv, a, look, own], n) => { const d = DR[look] || (look[0] === '#' ? [look, '#2a2a2e'] : 0), skin = pick(SKIN); return { b: own || look === 'play' || look === 'dance' ? 0 : buildOf(hash1(n, 82)), x, z, lv, a, look, well: !!own, q: own ? own.q : rnd(), amc: lv === 1 && x > 43 && x < 84 && z > 30 && z < 46, slot: -1, top: d ? d[0] : pick(TOPS), arm: d || n % 3 ? 0 : 1, pant: d ? d[1] : pick(PANTS), skin, hair: pick(HAIR), long: rnd() < .5, h: own ? own.h : look === 'play' || look === 'dance' ? .74 + rnd() * .24 : .93 + rnd() * .1, arms: { play: [-.95, -.95], dance: [-.4, -1.1], spritz: [-1.35, .05], black: [-.35, -.35], white: [-.35, -.35], plain: [-.3, -.3] }[look] || [0, 0] }; }); this.cast(37, 36, 1);
    this.step(0, 0);
  }
  cast(px, pz, lv) {                     // give the places to the workers nearest you
    const M = this.m, K = c => new THREE.Color(c); for (const p of this.posts) p.d = Math.hypot(p.x - px, p.z - pz) + (p.lv === lv ? 0 : 22); const near = this.posts.filter(p => this.shift(p) && !p.close && !inClear(p)).sort((a, b) => a.d - b.d).slice(0, this.slots.length), keep = new Set(near); let dirty = 0;
    this.slots.forEach((p, i) => { if (p && !keep.has(p)) { p.slot = -1; this.slots[i] = null; } }); let free = 0; for (const p of near) { if (p.slot >= 0) continue; while (this.slots[free]) free++; this.slots[free] = p; p.slot = free; const i = this.first + free, y = floorY(p.lv, p.x, p.z) + (p.arms[1] === -1.1 ? .16 : 0); dirty = 1;
      M.torso.setColorAt(i, K(p.top)); M.head.setColorAt(i, K(p.skin)); M.hair.setColorAt(i, K(p.hair)); for (const o of [0, 1]) { M.arm.setColorAt(i * 2 + o, K(p.arm ? p.skin : p.top)); M.hand.setColorAt(i * 2 + o, K(p.skin)); M.leg.setColorAt(i * 2 + o, K(p.pant)); }
      this.shape(i, p.b, [i * 2, i * 2 + 1]); this.put(i, p.x, y, p.z, p.a, p.h, 0, p.long, false, p.arms); const B = mat4(p.x, y, p.z, 0, p.a, 0, p.h, p.h, p.h), T = new THREE.Matrix4(); for (const o of [0, 1]) M.leg.setMatrixAt(i * 2 + o, T.multiplyMatrices(B, mat4((o ? 1 : -1) * this.fit[i].leg, .92, 0))); }
    this.slots.forEach((p, i) => { const b = !p; if (b && !this.bare[i]) { const k = this.first + i; this.hide(k, [k * 2, k * 2 + 1]); dirty = 1; } this.bare[i] = b; });
    if (dirty) for (const m of Object.values(M)) { m.instanceColor.needsUpdate = true; m.instanceMatrix.needsUpdate = true; }
  }
  spot(lv, s) { const e = partySpot(lv); if (e) return e; const a = lv === 2 && s && s.there ? TOYPTS : lv < 2 && bigOpen() && rnd() < .3 ? DEPTPTS[lv] : PUBPTS[lv]; const q = a[Math.floor(rnd() * a.length)]; return lv === 1 && onDanceFloor(...q) ? a[Math.floor(rnd() * a.length)] : q; }
  shape(i, b, legs, sat) { this.fit[i] = reach(b); setBuild(this.m.torso, i, trunkOf(b)); legs.forEach((l, q) => setBuild(this.m.leg, l, legOf(b, sat, q > 1))); }
  put(i, x, y, z, a, h, sw, long, bag, arms, lean = 0) {
    const M = this.m, R = this.fit[i], k = R.arm, B = leanOver(mat4(x, y, z, 0, a, 0, h, h, h), lean), T = new THREE.Matrix4(); M.torso.setMatrixAt(i, B); M.head.setMatrixAt(i, B); M.hair.setMatrixAt(i, long ? T.multiplyMatrices(B, mat4(0, -.42, 0, 0, 0, 0, 1.08, 1.26, 1.08)) : B);
    for (const o of [0, 1]) { const g = o ? 1 : -1, an = arms ? arms[o] : sw * g * -.85 - .06; M.arm.setMatrixAt(i * 2 + o, T.multiplyMatrices(B, mat4(g * R.w, 1.4, 0, an, 0, g * (.1 + R.out), k, 1, k))); M.hand.setMatrixAt(i * 2 + o, T.multiplyMatrices(B, mat4(g * (R.w + .055 + R.out * .53), 1.4 - Math.cos(an) * .53, -Math.sin(an) * .53, 0, 0, 0, k, k, k))); if (o) M.bag.setMatrixAt(i, T.multiplyMatrices(B, bag ? mat4(R.w + .075 + R.out * .53, 1.4 - Math.cos(an) * .58, -Math.sin(an) * .56) : mat4(0, 0, 0, 0, 0, 0, 0, 0, 0))); }
  }
  sit(i, j, [x, z, lv, a], s, y0) {
    const y = (y0 ?? (lv === 2 ? ground(x, z) : lv * H1)) - .42, h = .95, M = this.m, R = this.fit[i], k = R.arm, lx = R.leg + .002, B = mat4(x, y, z, 0, a, 0, h, h, h), T = new THREE.Matrix4(); for (const k of ['torso', 'head', 'hair']) M[k].setMatrixAt(i, k === 'hair' && s.long ? T.multiplyMatrices(B, mat4(0, -.42, 0, 0, 0, 0, 1.08, 1.26, 1.08)) : B); M.bag.setMatrixAt(i, mat4(0, 0, 0, 0, 0, 0, 0, 0, 0));
    for (const o of [0, 1]) { const g = o ? 1 : -1; M.arm.setMatrixAt(i * 2 + o, T.multiplyMatrices(B, mat4(g * R.w, 1.4, 0, -.95, 0, g * -.12, k, 1, k))); M.hand.setMatrixAt(i * 2 + o, T.multiplyMatrices(B, mat4(g * (R.w - .045), 1.09, .43, 0, 0, 0, k, k, k))); M.leg.setMatrixAt(this.nw * 2 + j * 4 + o, T.multiplyMatrices(B, mat4(g * lx, .92, .02, -1.5, 0, 0, 1, .5, 1))); M.leg.setMatrixAt(this.nw * 2 + j * 4 + 2 + o, T.multiplyMatrices(B, mat4(g * lx, .9, .43, 0, 0, 0, .95, .5, .95))); }
  }
  retarget(s) {
    let q; s.coin = null; if (s.going) {                  // time to go home: out by the nearest mall door, then to a car
      if (s.lv === 2) { const l = (s.there ? TOYPTS : OUTPTS).filter(p => Math.abs(Math.hypot(p[0] - s.x, p[1] - s.z) - 40) < 26); q = l.length ? pick(l) : this.spot(2, s); } else { const d = s.door = s.lv === 3 ? TDOOR : DOORS.filter(d => !d.s && d.lv === s.lv).reduce((a, b) => !a || Math.hypot(b.F.ox - s.x, b.F.oz - s.z) < Math.hypot(a.F.ox - s.x, a.F.oz - s.z) ? b : a, null); q = d.F.P(d.w / 2, -.7); }
      s.ride = null; s.path = findPath(s.lv, s.x, s.z, q[0], q[1]); s.i = 0; if (!s.path) { s.wait = 1; s.door = null; } return;
    }
    if (s.lv < 2 && hush() && rnd() < .09) { const p = wellStop(s); if (p) { s.ride = s.door = null; s.path = findPath(s.lv, s.x, s.z, ...p.at); s.i = 0; if (s.path) { s.path.push(p.at); s.coin = { p, t: 0 }; p.who = s; return; } } }      // some change for the coin funnel
    if (s.lv < 2 && rnd() < .2) { const e = pick(ESC.filter(e => (!e.store || (bigOpen() && Math.hypot(e.x - s.x, e.z - s.z) < 70)) && (!e.one || e.one > 0 === (s.lv === 0)))), up = s.lv === 0, p = escAt(e, up, up ? -.6 : 12.6); s.ride = { e, up, h: -1 }; q = [p[0], p[2]]; } else { s.ride = null; const st = s.lv < 2 && hush() && rnd() < .4 && STORES.filter(k => k.lv === s.lv && k.cat !== 'gate' && !k.counter); if (st) { const k = pick(st); q = k.F.P(k.mid ?? k.w / 2, k.in ?? 2.1); } else q = this.spot(s.lv, s); if (s.lv === 1 && !st && rnd() < .45 && Math.hypot(s.x - 16, s.z - 22) < 34) q = pick([[12.4, 40.7], [15, 40.7], [21, 40.9], [26.5, 40.7]]); if (s.lv === 0 && !st && rnd() < .5 && Math.hypot(s.x - 9.7, s.z - 4) < 36) q = pick([[7.5, 5.5], [12.3, 6.5], [7.5, -1.5], [12.4, 10], [8.5, 10.2], [7.4, .5], [11.6, 2.5]]); }
    s.door = null; if (s.lv === 2 ? rnd() < .65 : s.lv === 3 && s.leave || !s.ride && rnd() < .1) { const ds = (s.there || s.lv === 3 ? [TDOOR] : DOORS).filter(d => d.far ? s.lv === 3 || hush() : d.s && !bigOpen() ? false : s.lv === 2 ? Math.hypot(d.F.ox - s.x, d.F.oz - s.z) < 130 : d.lv === s.lv); if (ds.length) { const d = s.door = pick(ds); q = d.F.P(d.w / 2, s.lv === 2 ? .7 : -.7); } }
    s.path = findPath(s.lv, s.x, s.z, q[0], q[1]); s.i = 0; if (s.path && s.ride) s.path.push(q); if (!s.path) { s.wait = 1; s.ride = null; }
  }
  step(dt, t, px, pz, plv) {
    let budget = 2; const M = this.m; const near = p => plv === p.lv && Math.hypot(p.x - px, p.z - pz) < .42;      // so close that you'd see the inside of them: out of sight until you step back
    let recast = false; for (const p of this.slots) if (p && near(p)) recast = p.close = true; for (const p of this.posts) if (p.close && !near(p)) { p.close = false; recast = true; }
    if (px !== undefined && (this.tick++ % 20 === 0 || recast)) this.cast(px, pz, plv);
    this.p.forEach((s, i) => {
if (!s || s.off) return;
      let y = floorY(s.lv, s.x, s.z), sw = 0, hi = 0, lean = 0; s.y = s.lv !== s.yl || !dt || Math.abs(y - (s.y ?? y)) > 1 ? y : s.y + (y - s.y) * Math.min(1, dt * 9); s.yl = s.lv; if (s.lv < 2) y = s.y;
      if (s.riding) { const r = s.ride; r.h += (r.up ? 1 : -1) * dt * 1.05; const p = escAt(r.e, r.up, r.h); s.x = p[0]; s.z = p[2]; y = p[1]; s.a = Math.atan2(r.e.fx * (r.up ? 1 : -1), r.e.fz * (r.up ? 1 : -1)); if (r.up ? r.h > 12.7 : r.h < -.7) { s.lv = r.up ? 1 : 0; s.riding = false; s.ride = null; s.path = null; s.wait = 0; } }
      else if (s.bite > 0) { s.bite -= dt; const dx = px - s.x, dz = pz - s.z, d = Math.hypot(dx, dz), v = Math.min(.9 * dt, d - 1); s.a += Math.atan2(Math.sin(Math.atan2(dx, dz) - s.a), Math.cos(Math.atan2(dx, dz) - s.a)) * Math.min(1, dt * 7); if (v > 0 && canStand(s.lv, s.x + dx / d * (v + .2), s.z + dz / d * (v + .2))) { s.x += dx / d * v; s.z += dz / d * v; } lean = .13 * bowTo(2.7 - s.bite); if (s.bite <= 0) s.wait = Math.max(s.wait || 0, 2.5); }      // somebody shares a bite with them
      else if (s.hi > 0 && (s.hd = Math.max(0, (s.hd || 0) - dt)) === 0) { s.hi -= dt; const e = Math.atan2(px - s.x, pz - s.z) - s.a; s.a += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 7); hi = Math.min(1, s.hi * 4, (2.3 - s.hi) * 4 + .2); }      // somebody waved: wave back
      else if (s.wait > 0) { s.wait -= dt; if (s.coin) atWell(s, dt); }
      else if (!s.path) { if (budget-- > 0) this.retarget(s); }
      else { const g = s.path[s.i]; if (!g) { if (s.ride) { s.riding = true; s.ride.h = s.ride.up ? -.5 : 12.5; } else if (s.door) { s.lv = s.lv === 2 ? s.door.lv : 2; s.door = s.path = null; } else if (s.going && s.lv === 2) this.gone(s, i); else { s.path = null; s.wait = s.coin ? 22 + rnd() * 12 : 2 + rnd() * 9; } if (s.off) return; } else { let dx = g[0] - s.x, dz = g[1] - s.z, d = Math.hypot(dx, dz), v = s.v; if (plv === s.lv) { const qx = px - s.x, qz = pz - s.z, q = Math.hypot(qx, qz); if (q < 1.5 && qx * dx + qz * dz > 0) v *= Math.max(0, (q - .7) / .8); } if (d < .3) s.i++; else { s.x += dx / d * v * dt; s.z += dz / d * v * dt; const w = Math.atan2(dx, dz); let e = w - s.a; e = Math.atan2(Math.sin(e), Math.cos(e)); s.a += e * Math.min(1, dt * 6); s.ph += dt * v * 5.2; sw = Math.sin(s.ph) * .5 * v / s.v; } } }
      this.put(i, s.x, y + Math.abs(sw) * -.03, s.z, s.a, s.h, sw, s.long, s.bag, hi ? [-hi * (2.65 + Math.sin(t * 12 + i) * .24), -.06] : s.coin && s.coin.t > .3 && s.coin.t < 1.25 ? [-.06, -1.15] : armUp(s, sw), lean); const B = leanOver(mat4(s.x, y, s.z, 0, s.a, 0, s.h, s.h, s.h), lean), T = new THREE.Matrix4(); for (const o of [0, 1]) M.leg.setMatrixAt(i * 2 + o, T.multiplyMatrices(B, mat4((o ? 1 : -1) * this.fit[i].leg, .92, 0, sw * (o ? 1 : -1)))); if (CLEAR.on && inClear(s) || near(s)) this.hide(i, [i * 2, i * 2 + 1]);
    });
    for (const k in M) M[k].instanceMatrix.needsUpdate = true;
  }
}

// ---- sound: all synthesised here ------------------------------
const Sound = {
  on: true, ctx: null,
  start() {
    if (this.ctx) { this.ctx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.ctx = new A(), out = this.out = c.createGain(); out.gain.value = this.on ? .8 : 0; out.connect(c.destination);
    const L = c.sampleRate * 2.6, ir = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 2.6); } this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .5; this.rev.connect(rg); rg.connect(out);
    const nb = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; this.nb = nb;
    const noise = (type, f, q, g) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const a = c.createGain(); a.gain.value = g; s.connect(b); b.connect(a); a.connect(out); s.start(0, Math.random() * 3); return a; };
    noise('lowpass', 240, .4, .09); this.water = noise('bandpass', 1700, .5, 0); this.road = noise('lowpass', 420, .3, 0); this.water2 = noise('lowpass', 700, .4, 0);
    this.murmur = [320, 470, 640, 900].map((f, i) => { const a = noise('bandpass', f, 3.4, 0), l = c.createOscillator(), g = c.createGain(); l.frequency.value = [1.7, 2.6, 3.1, 4.3][i]; g.gain.value = .012; l.connect(g); g.connect(a.gain); l.start(); return a; });
    { const f = c.createBiquadFilter(), g = c.createGain(), a = c.createOscillator(), b = c.createOscillator(), h = c.createGain(); f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = 0; a.type = 'sawtooth'; b.type = 'triangle'; h.gain.value = .6; a.connect(h); h.connect(f); b.connect(f); f.connect(g); g.connect(out); a.start(); b.start(); this.eng = { f, g, a, b }; }

  },
  mute(v) { this.on = !v; if (this.out) this.out.gain.setTargetAtTime(this.on ? .8 : 0, this.ctx.currentTime, .1); },
  tick(x, y, z, lv) {
    if (!this.ctx || !this.on) return; const c = this.ctx, near = (a, b, h, r) => Math.max(0, 1 - Math.hypot(x - a, z - b, (y - h) * 1.4) / r), set = (g, v) => g.gain.setTargetAtTime(v, c.currentTime, .25);
    const w = Math.max(near(CC[0], CC[1], 1.6, 26), near(DC[0], DC[1], 1.6, 26), near(-126.6, -24, 1.6, 20), near(28, 54.4, H1 + 1.6, 20)); set(this.water, w * w * .085); set(this.water2, w * w * .13);
    const m = lv === 2 || CINEMA.at ? .004 * CLOSE.folks : (.02 + near(FC[0], FC[1], H1 + 1.6, 50) * .05) * (.1 + .9 * CLOSE.folks), dusk = LIT.night.value; set(this.road, lv === 2 ? .16 : 0); if (lv === 3 && storesOpen()) { if (Math.random() < .016) this.ping(1240, .09, .012); if (Math.random() < .003) { this.ping(1568, .16, .014); setTimeout(() => this.ping(2093, .22, .012), 130); } } if (lv === 2 && dusk < .5 && Math.random() < .006) this.ping(2600 + Math.random() * 1500, .14, .012); if (lv === 2 && dusk > .6 && Math.random() < .035) this.cricket(.4 + Math.random() * .6); this.murmur.forEach(g => set(g, m)); const ar = near(-4, 35, H1 + 1.6, 19) * (ZONES[zone[1][gi(x, z)]] === 'Tilt' ? 1 : .3 + .7 * ARC.k) * (1 - LIT.shut.value);      // the glass keeps most of the noise in
    if (lv === 1 && ar > 0 && Math.random() < .1) { const f = [523, 659, 784, 1047, 1319, 1568][Math.random() * 6 | 0]; this.ping(f, .13, .022 * ar); if (Math.random() < .4) setTimeout(() => this.ping(f * 1.5, .16, .02 * ar), 90); }
    cineSound(x, z, lv);
  },
  motor(v, gas = 0) { const e = this.eng; if (!e) return; const t = this.ctx.currentTime; if (v < 0) { e.g.gain.setTargetAtTime(0, t, .12); return; } const r = v < 5.5 ? v / 5.5 : v < 10.5 ? .45 + (v - 5.5) / 9 : .5 + (v - 10.5) / 11, f = 34 + r * 58 + gas * 9; e.a.frequency.setTargetAtTime(f, t, .09); e.b.frequency.setTargetAtTime(f * .5, t, .09); e.f.frequency.setTargetAtTime(210 + r * 420 + gas * 260, t, .1); e.g.gain.setTargetAtTime(.075 + gas * .07 + r * .03, t, .1); },
  door() { this.puff(190, 1.1, .16, .5); this.puff(1300, 1.4, .05, .12); }, bump(k) { this.puff(95, .9, .28, .9 * k); this.puff(700, .8, .14, .35 * k); },
  toot(g) { if (!this.ctx || !this.on || g <= 0) return; const c = this.ctx, t = c.currentTime; for (const [s, d] of [[0, .34], [.46, .7]]) for (const f of [587, 740, 880]) { const o = c.createOscillator(), a = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * .94, t + s); o.frequency.linearRampToValueAtTime(f, t + s + .07); a.gain.setValueAtTime(0, t + s); a.gain.linearRampToValueAtTime(.035 * g, t + s + .05); a.gain.setValueAtTime(.035 * g, t + s + d - .08); a.gain.linearRampToValueAtTime(0, t + s + d); o.connect(a); a.connect(this.out); a.connect(this.rev); o.start(t + s); o.stop(t + s + d + .05); } },
  puff(f, q, d, v) { if (!this.ctx || !this.on || v <= .0006) return; const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = this.nb; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(b); b.connect(g); g.connect(this.out); s.start(t, Math.random() * 3, d + .05); },
  chuff(g) { this.puff(420, .8, .16, .05 * g); }, spritz() { this.puff(6200, .6, .32, .09); }, eat(how, crisp, left) {
    const T = (ms, ...a) => setTimeout(() => this.puff(...a), ms); if (how === 'sip') { for (let i = 0; i < 6; i++) T(i * 55, 620 + i * 90 + Math.random() * 120, 2.4, .09, .05); if (!left) for (let i = 0; i < 9; i++) T(360 + i * 60 + Math.random() * 25, 260 + Math.random() * 620, 3.4, .05, .11); return; }
    if (how === 'lick') { T(0, 480, 1.6, .16, .035); T(90, 760, 2, .1, .025); if (left < 3) for (let i = 0; i < 3; i++) T(i * 45, 3100, 1.2, .045, .1); return; } if (how === 'pick') this.puff(3600, .8, .08, .03);
    for (let i = 0; i < (crisp ? 5 : 2); i++) T(30 + i * (crisp ? 38 : 80), crisp ? 1900 + Math.random() * 1900 : 420 + Math.random() * 200, crisp ? 1.6 : 1.1, crisp ? .04 : .09, crisp ? .13 : .07); for (const ms of [330, 560, 790]) T(ms, crisp ? 1200 : 380, 1.3, .06, crisp ? .035 : .028);
  },
  yip(k = 1) { const c = this.ctx; if (!c || !this.on) return; const o = c.createOscillator(), b = c.createBiquadFilter(), a = c.createGain(), t = c.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(620 * k, t); o.frequency.linearRampToValueAtTime(980 * k, t + .035); o.frequency.exponentialRampToValueAtTime(430 * k, t + .13); b.type = 'bandpass'; b.frequency.value = 1500 * k; b.Q.value = 1.3; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.2, t + .012); a.gain.exponentialRampToValueAtTime(.0006, t + .15); o.connect(b); b.connect(a); a.connect(this.out); a.connect(this.rev); o.start(t); o.stop(t + .17); this.puff(1700 * k, 1.5, .06, .05); },
  whine(v) { const c = this.ctx; if (!c) return; if (!this.rcv) { const o = c.createOscillator(), q = c.createOscillator(), b = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; q.type = 'square'; b.type = 'bandpass'; b.frequency.value = 1400; b.Q.value = .8; g.gain.value = 0; o.connect(b); q.connect(b); b.connect(g); g.connect(this.out); o.start(); q.start(); this.rcv = { o, q, b, g }; } const e = this.rcv, t = c.currentTime; e.g.gain.setTargetAtTime(v < 0 ? 0 : .012 + v * .04, t, .05); if (v >= 0) { e.o.frequency.setTargetAtTime(170 + v * 760, t, .05); e.q.frequency.setTargetAtTime(86 + v * 385, t, .05); e.b.frequency.setTargetAtTime(900 + v * 1500, t, .06); } },
  scrub(v, k = 0) {                            // a floor machine: a hum, and brushes on stone
    const c = this.ctx; if (!c) return; if (!this.scr) { const s = c.createBufferSource(), b = c.createBiquadFilter(), n = c.createGain(), a = c.createOscillator(), d = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; s.loop = true; b.type = 'bandpass'; b.frequency.value = 1050; b.Q.value = .55; n.gain.value = g.gain.value = 0; a.type = 'sawtooth'; d.type = 'triangle'; l.type = 'lowpass'; l.frequency.value = 360; s.connect(b); b.connect(n); n.connect(this.out); a.connect(l); d.connect(l); l.connect(g); g.connect(this.out); s.start(); a.start(); d.start(); this.scr = { b, n, a, d, g }; }
    const e = this.scr, t = c.currentTime, set = (p, q) => p.setTargetAtTime(q, t, .1); if (v < 0) { set(e.n.gain, 0); set(e.g.gain, 0); return; } set(e.n.gain, v * (.022 + .045 * k)); set(e.g.gain, v * (.05 + .02 * k)); set(e.a.frequency, 74 + k * 24); set(e.d.frequency, 148 + k * 48); set(e.b.frequency, 850 + k * 520);
  },
  till() { this.ping(1320, .1, .05); setTimeout(() => this.ping(1760, .3, .05), 90); setTimeout(() => this.puff(2600, 1.2, .1, .06), 190); },
  rustle() { this.puff(3300, .7, .11, .05); setTimeout(() => this.puff(2300, .7, .14, .035), 70); },
  foot() { if (!this.ctx || !this.on) return; if (this.heels) { this.puff(2500 + Math.random() * 300, 5, .028, .17); this.puff(1150, 3, .04, .09); } const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = this.nb; b.type = 'bandpass'; b.frequency.value = 900 + Math.random() * 500; b.Q.value = 1.4; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0005, t + .07); s.connect(b); b.connect(g); g.connect(this.out); g.connect(this.rev); s.start(t, Math.random() * 3, .1); },
  ping(f = 1900, d = .5, g = .09) { if (!this.ctx || !this.on) return; const c = this.ctx, o = c.createOscillator(), a = c.createGain(), t = c.currentTime; o.frequency.value = f; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(a); a.connect(this.out); a.connect(this.rev); o.start(t); o.stop(t + d); },
  cricket(g) { if (!this.ctx || !this.on) return; const c = this.ctx, t = c.currentTime, f = 4100 + Math.random() * 700, n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { const o = c.createOscillator(), a = c.createGain(), s = t + i * .062; o.frequency.value = f; a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(.0085 * g, s + .012); a.gain.linearRampToValueAtTime(0, s + .04); o.connect(a); a.connect(this.out); o.start(s); o.stop(s + .05); } },
  splash() { if (!this.ctx || !this.on) return; const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = this.nb; b.type = 'bandpass'; b.frequency.setValueAtTime(700, t); b.frequency.exponentialRampToValueAtTime(2600, t + .18); g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.0005, t + .3); s.connect(b); b.connect(g); g.connect(this.out); s.start(t, 1, .35); },
};
