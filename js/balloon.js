// Hot air balloons over the lot by the food court. Three of them take turns on one landing spot: step on the mat and the next one takes you along.
// Where each one is comes straight from the clock, so everybody sees the same three without the server being involved. None of this was at the mall: it is here for the view.
const PAD = [46, 92], BMAT = [-3.15, 0], BAL = { n: 3, gap: 70, stay: 40, off: 0, b: [], me: null, lit: { value: 0 }, floor: .16, half: [1.6, 1.1], cool: 0 }, BCYCLE = BAL.n * BAL.gap, BFLY = BCYCLE - BAL.stay;
// seconds after lifting off: east, south, metres above the lot
const BWAY = [[0, 46, 92, 0], [7, 45, 90, 8], [16, 26, 78, 24], [28, -12, 42, 36], [45, -88, 6, 44], [62, -135, -48, 48], [80, -72, -125, 52], [97, 14, -142, 52], [112, 82, -74, 50], [126, 98, 2, 44], [138, 76, 48, 34], [149, 61, 82, 20], [159, 49, 92, 7], [BFLY, 46, 92, 0]];
const BSILK = [['#1f6f73', '#f3e7d2', '#d9786a', '#f3e7d2'], ['#b8392f', '#e8a02f', '#f2cf57', '#e8a02f'], ['#34508c', '#f3e7d2', '#7a4a86', '#e58f3c']], BSPOT = [[-1.25, -.72], [1.15, .62], [1.15, -.55]];      // where the pilot and the two passengers stand
const BSHAPE = [[1.25, 0], [2.3, 1.7], [4.2, 4.2], [6.2, 7.2], [7.55, 10], [8, 12.4], [7.5, 14.9], [5.9, 17], [3.3, 18.2], [.02, 18.6]];

const flightAt = f => {                       // a smooth way through those points
  const W = BWAY; f = Math.max(0, Math.min(BFLY, f)); let i = 0; while (i < W.length - 2 && W[i + 1][0] < f) i++; const a = W[i], b = W[i + 1], T = b[0] - a[0], u = (f - a[0]) / T, slope = (j, k) => j === 0 || j === W.length - 1 ? 0 : (W[j + 1][k] - W[j - 1][k]) / (W[j + 1][0] - W[j - 1][0]), h = [2 * u ** 3 - 3 * u * u + 1, u ** 3 - 2 * u * u + u, -2 * u ** 3 + 3 * u * u, u ** 3 - u * u];
  return [1, 2, 3].map(k => a[k] * h[0] + slope(i, k) * T * h[1] + b[k] * h[2] + slope(i + 1, k) * T * h[3]);
};
const balTime = () => (Date.now() + BAL.off) / 1000, balOpen = (c, h = DAY.h) => storesOpen(((h - c / 60) % 24 + 24) % 24);      // c: seconds since it landed. It goes up again if the stores were open then
function balloonAt(k, t = balTime()) {
  const c = ((t - k * BAL.gap) % BCYCLE + BCYCLE) % BCYCLE, turn = Math.floor((t - k * BAL.gap) / BCYCLE), on = balOpen(c), was = balOpen(c + BCYCLE), [x, z, y] = c < BAL.stay ? [...PAD, 0] : flightAt(c - BAL.stay), up = on ? was ? 1 : Math.min(1, .06 + c / 9) : was && c < 12 ? Math.max(0, 1 - c / 10) : 0;
  return { k, c, turn, on, up, x, z, y: ground(...PAD) + y + BAL.floor, down: c < BAL.stay };
}
const burning = b => { if (!b.on) return 0; const f = b.c - BAL.stay; return f < -6 ? b.up < 1 ? 1 : 0 : f < 11 ? (f + 6) % 4.2 < 3 ? 1 : 0 : f > BFLY - 26 ? (f % 9 < .9 ? 1 : 0) : (f + b.k * 3) % 13 < 2.4 ? 1 : 0; };
const aloft = () => started && PL.lv === 2 && PL.y > ground(PL.x, PL.z) + 3;

// ---- the things themselves ------------------------------------------------------------------------------------------------------------------
function silk(k) {                            // sixteen gores, each a little rounded, in rings of color round the middle
  const G = 16, S = 3, R = 22, C1 = BSILK[k].map(c => C(c)), P = new THREE.SplineCurve(BSHAPE.map(p => new THREE.Vector2(...p))).getPoints(R), p = [], n = [], c = [], at = (i, r) => { const g = i / S, puff = 1 + .035 * Math.sin((g % 1) * Math.PI) * Math.min(1, r / 5), a = i / (G * S) * 6.2832, q = P[r], d = P[Math.min(R, r + 1)].clone().sub(P[Math.max(0, r - 1)]).normalize(); return [[Math.cos(a) * q.x * puff, q.y, Math.sin(a) * q.x * puff], [Math.cos(a) * d.y, -d.x, Math.sin(a) * d.y]]; };
  for (let r = 0; r < R; r++) for (let i = 0; i < G * S; i++) { const g = Math.floor(i / S), band = r > 9 && r < 15, col = k === 0 ? (band ? C1[g % 2 ? 2 : 1] : C1[g % 2]) : k === 1 ? C1[(g + r) % 4] : C1[band ? 2 + g % 2 : g % 2 ? 1 : 0]; for (const [a, b] of [[i, r], [i + 1, r], [i + 1, r + 1], [i, r], [i + 1, r + 1], [i, r + 1]]) { const [v, w] = at(a, b); p.push(...v); n.push(...w); c.push(...col); } }
  const g = new THREE.BufferGeometry(); for (const [a, v] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(a, new THREE.Float32BufferAttribute(v, 3)); const glow = { value: 0 }, m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uGlow = glow; s.fragmentShader = 'uniform float uGlow;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.8,.55)*uGlow;'); }; m.customProgramCacheKey = () => 'silk'; return { m: new THREE.Mesh(g, m), glow };
}
function basketModel() {                      // wicker, a leather rim, the frame that carries the burners. The floor is at 0
  const L = [], [X, Z] = BAL.half, H = 1.08, B = (w, h, d, x, y, z, c, rx = 0, ry = 0, rz = 0) => L.push([new THREE.BoxGeometry(w, h, d), mat4(x, y, z, rx, ry, rz), C(c)]), bar = (a, b, r, c) => { const u = new THREE.Vector3(...a), v = new THREE.Vector3(...b), d = v.clone().sub(u); L.push([new THREE.CylinderGeometry(r, r, d.length(), 6), new THREE.Matrix4().compose(u.clone().add(v).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), C(c)]); };
  B(X * 2, .08, Z * 2, 0, -.04, 0, '#7a5636'); const rows = 9, tone = ['#a9793f', '#8f6331', '#b98a4d'];
  for (let r = 0; r < rows; r++) { const y = (r + .5) * H / rows, h = H / rows, n = 14, m = 10; for (let i = 0; i < n; i++) for (const g of [-1, 1]) B(X * 2 / n, h, .05 + ((i + r) % 2) * .025, -X + (i + .5) * X * 2 / n, y, g * Z, tone[(i + r * 2) % 3]); for (let i = 0; i < m; i++) for (const g of [-1, 1]) B(.05 + ((i + r) % 2) * .025, h, Z * 2 / m, g * X, y, -Z + (i + .5) * Z * 2 / m, tone[(i + r) % 3]); }
  for (const g of [-1, 1]) { B(X * 2 + .16, .1, .15, 0, H + .02, g * Z, '#5b3726'); B(.15, .1, Z * 2 + .16, g * X, H + .02, 0, '#5b3726'); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) { bar([a * X, H, b * Z], [a * .62, 2.75, b * .5], .035, '#5b3726'); bar([a * .62, 2.75, b * .5], [a * 1.05, 4.75, b * 1.05], .012, '#3a3a3c'); bar([a * X, H, b * Z], [a * 1.2, 4.9, b * .4], .01, '#3a3a3c'); L.push([new THREE.CylinderGeometry(.13, .13, .75, 10), mat4(a * (X - .19), .4, b * (Z - .19)), C('#b9bcbd')]); }
  for (const b of [-1, 1]) { bar([-.62, 2.75, b * .5], [.62, 2.75, b * .5], .03, '#8d9194'); bar([b * .62, 2.75, -.5], [b * .62, 2.75, .5], .03, '#8d9194'); bar([b * .25, 2.75, -.5], [b * .25, 2.75, .5], .022, '#8d9194'); L.push([new THREE.CylinderGeometry(.13, .16, .32, 12), mat4(b * .25, 2.9, 0), C('#8d9194')]); }
  return mergeGeo(L);
}
function padSign() {                          // a sandwich board, with a sheet of its own
  const [c, g] = canvas(480, 720), say = (t, y, font, col) => { g.font = font; g.fillStyle = col; g.fillText(t, 240, y); }; g.fillStyle = '#fbf1de'; g.fillRect(0, 0, 480, 720); g.strokeStyle = '#1f6f73'; g.lineWidth = 16; g.strokeRect(16, 16, 448, 688); BSILK[1].forEach((q, i) => { g.fillStyle = q; g.beginPath(); g.ellipse(240, 138, 86 - i * 21.5, 92, 0, 0, 7); g.fill(); }); g.strokeStyle = '#5b3726'; g.lineWidth = 3; for (const x of [-1, 1]) { g.beginPath(); g.moveTo(240 + x * 38, 221); g.lineTo(240 + x * 15, 260); g.stroke(); } g.fillStyle = '#8f6331'; g.fillRect(222, 260, 36, 27);
  g.textAlign = 'center'; say('Balloon Rides', 356, `700 62px ${SERIF}`, '#5b2a1e'); ['See the views', 'of the mall and', 'the borderland'].forEach((t, i) => say(t, 424 + i * 54, `italic 700 47px ${SERIF}`, '#b8392f')); g.fillStyle = '#1f6f73'; g.fillRect(150, 562, 180, 4); say('Step on the mat', 616, `600 38px ${SANS}`, '#1f6f73'); say('7 AM to 11 PM', 664, `600 38px ${SANS}`, '#1f6f73');
  const t = tex(c, false), m = BAL.board = new THREE.MeshLambertMaterial({ map: t, emissive: '#ffe2b0', emissiveMap: t, emissiveIntensity: 0, side: THREE.DoubleSide }), G = new THREE.Group(); for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.96, 1.44), m); q.rotation.set(-.17, 0, 0); q.position.set(0, .71, .13); const h = new THREE.Group(); h.rotation.y = s > 0 ? 0 : Math.PI; h.add(q); G.add(h); } return G;
}
const BPOST = [[-4.6, -5.6], [0, -5.6], [4.6, -5.6], [4.6, 0], [4.6, 5.6], [0, 5.6], [-4.6, 5.6]].map(([a, b]) => [PAD[0] + a, PAD[1] + b]);      // the poles round it
const lightWire = (i, u) => { const a = BPOST[i], b = BPOST[(i + 1) % BPOST.length]; return [a[0] + (b[0] - a[0]) * u, ground(...PAD) + 2.76 - .34 * 4 * u * (1 - u), a[1] + (b[1] - a[1]) * u]; }, wireBulbs = i => i === BPOST.length - 1 ? 22 : 10;      // the last one hangs over the way in
function balloonGrounds() {                   // the cleared stalls: a mat to step on, cones, pennants on a rope
  const [X, Z] = PAD, Y = ground(X, Z), on = (x, z, h) => [x, ground(x, z) + h, z], sheet = (x0, x1, z0, z1, h, c) => quad('flat', on(x0, z0, h), on(x1, z0, h), on(x1, z1, h), on(x0, z1, h), c); sheet(X - 4.6, X + 4.6, Z - 5.6, Z + 5.6, .025, '#6b7a5c'); sheet(X - 1.9, X + 1.9, Z - 1.4, Z + 1.4, .035, '#7d8c6c');
  const mx = X + BMAT[0], mz = Z + BMAT[1]; sheet(mx - 1.05, mx + 1.05, mz - 1.05, mz + 1.05, .045, '#f1ece2'); sheet(mx - .93, mx + .93, mz - .93, mz + .93, .055, '#1f6f73'); for (const o of [-.45, .45]) for (const g of [-.11, .11]) { sheet(mx - .1, mx + .2, mz + o + g - .06, mz + o + g + .06, .065, '#f1ece2'); sheet(mx - .25, mx - .13, mz + o + g - .05, mz + o + g + .05, .065, '#f1ece2'); }
  const post = BPOST; for (const [x, z] of post) { cyl(x, z, Y, Y + 2.8, .035, .03, 6, '#efe6d8'); cyl(x, z, Y, Y + .06, .2, .16, 10, '#5a564f'); }
  for (let i = 0; i < post.length - 1; i++) { const [a, b] = [post[i], post[i + 1]], n = 9, P = u => [a[0] + (b[0] - a[0]) * u, Y + 1 - .22 * 4 * u * (1 - u), a[1] + (b[1] - a[1]) * u]; for (let j = 0; j < n; j++) { const p = P(j / n), q = P((j + 1) / n), m = P((j + .5) / n); beam(p, q, .018, '#efe6d8', 1); quad('flat', p, q, [m[0], m[1] - .3, m[2]], [m[0], m[1] - .3, m[2]], ['#b8392f', '#f2cf57', '#1f6f73', '#f3e7d2'][j % 4]); } }
  for (let i = 0; i < post.length; i++) { const n = wireBulbs(i); for (let j = 0; j < n; j++) { const p = lightWire(i, (j + .5) / n); beam(lightWire(i, j / n), lightWire(i, (j + 1) / n), .012, '#3a3a3c', 1); beam(p, [p[0], p[1] - .09, p[2]], .028, '#f6ead0', 1); } }
  for (const [a, b] of [[-4.9, -2.6], [-4.9, 2.6]]) { const x = X + a, z = Z + b; wbox(x - .19, x + .19, Y, Y + .04, z - .19, z + .19, '#d8602a'); cyl(x, z, Y + .04, Y + .3, .14, .09, 10, '#e06a2c', { cap: false }); cyl(x, z, Y + .3, Y + .42, .09, .065, 10, '#f4efe6', { cap: false }); cyl(x, z, Y + .42, Y + .7, .065, .02, 10, '#e06a2c'); }
}
function padLights() {                        // bulbs on the wires and round the mat, with a switch of their own
  const [X, Z] = PAD, L = []; for (let i = 0; i < BPOST.length; i++) for (let j = 0, n = wireBulbs(i); j < n; j++) { const p = lightWire(i, (j + .5) / n); L.push([p[0], p[1] - .07, p[2], j % 2 ? 'y' : 'w', .5]); }
  for (let i = 0; i < 24; i++) { const q = (i % 6 + .5) / 3 - 1, [a, b] = [[q, -1], [1, q], [-q, 1], [-1, -q]][i / 6 | 0], x = X + BMAT[0] + a, z = Z + BMAT[1] + b; L.push([x, ground(x, z) + .08, z, 'w', .2]); }
  const P = bulbs(L), m = P.material.clone(); m.uniforms = { ...GLOWU, uFair: BAL.lit }; P.material = m; return P;
}
function padGlow(on) {                        // the light they lay on the ground, the basket and whoever waits there
  const t = LIT.pool.value, W = t && t.image.width; if (BAL.glows === on || !W || W < 9) return; if (!on && !BAL.dark) return; BAL.glows = on; const d = t.image.data, H = t.image.height, kx = OW / W, kz = OH / H, [X, Z] = PAD, R = 9.8, c = [1, .74, .42], old = BAL.dark ??= new Map();      // it ends before the carnival's own light begins
  for (let j = Math.ceil((Z - R - OZ) / kz - .5); j < (Z + R - OZ) / kz - .5; j++) for (let i = Math.ceil((X - R - OX) / kx - .5); i < (X + R - OX) / kx - .5; i++) { const q = Math.hypot(OX + (i + .5) * kx - X, OZ + (j + .5) * kz - Z) / R, o = (j * W + i) * 4; if (q > 1) continue; if (!old.has(o)) old.set(o, d.slice(o, o + 3)); const w = old.get(o); for (let m = 0; m < 3; m++) d[o + m] = on ? Math.min(255, Math.sqrt((w[m] / 255) ** 2 + c[m] * .95 * (1 - ss(.35, 1, q)) / 2.4) * 255) : w[m]; } t.needsUpdate = true;
}
function buildBalloon() {
  const [X, Z] = PAD, hold = (g, box) => { g.userData.where = 'out'; scene.add(g); return g; }; for (const m of outMesh(balloonGrounds, 'balloon')) m.userData.where = 'out';
  for (const c of CARS) if (Math.abs(c.x - X) < 7 && Math.abs(c.z - Z) < 8.6) { c.rank = 9; if (!c.gone) carGone(c); } sortCars(...sortCars.at);      // those stalls stay empty
  const solid = p => { block(2, p); fillPoly(p, i => { BASE2[i] = 0; }, OUT); }; for (const [x0, x1, z0, z1] of [[-4.8, 4.8, -5.8, -5.4], [-4.8, 4.8, 5.4, 5.8], [4.4, 4.8, -5.8, 5.8], [-5.1, -4.6, -2.8, -2.4], [-5.1, -4.6, 2.4, 2.8], [-5.6, -4.6, -4.4, -3.4]]) solid(rect(X + x0, X + x1, Z + z0, Z + z1)); recoarse(X, Z);
  const s = padSign(); s.position.set(X - 5.1, ground(X, Z), Z - 3.9); s.rotation.y = -Math.PI / 2; hold(s); hold(padLights());
  const body = basketModel(), wood = poolMat(new THREE.MeshLambertMaterial({ vertexColors: true })), fire = new THREE.MeshBasicMaterial({ color: '#ffb35a', transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }), core = new THREE.MeshBasicMaterial({ color: '#7fb6ff', transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false }), cone = new THREE.ConeGeometry(.2, 2, 10, 1, true); cone.translate(0, 1, 0);
  for (let k = 0; k < BAL.n; k++) { const g = new THREE.Group(), in1 = new THREE.Group(), S = silk(k), flame = new THREE.Group(); for (const x of [-.25, .25]) { const a = new THREE.Mesh(cone, fire), b = new THREE.Mesh(cone, core); a.position.set(x, 3.05, 0); b.position.set(x, 3.05, 0); b.scale.set(.6, .35, .6); a.renderOrder = b.renderOrder = 9; flame.add(a, b); } S.m.position.y = 4.7; in1.add(new THREE.Mesh(body, wood), S.m, flame); g.add(in1); hold(g); BAL.b.push({ g, in1, silk: S.m, glow: S.glow, flame, turn: null }); }
  BAL.fig = new Avatars(scene, BAL.n * 3, LIVE.fig.parts); for (const m of BAL.fig.all) m.userData.where = undefined;
}
function dressRiders(k, turn) {               // a pilot who is always the same, and two new passengers each time
  const r = s => { const v = Math.sin((turn % 9973) * 12.9898 + k * 78.233 + s * 37.719) * 43758.5453; return v - Math.floor(v); }; [0, 1, 2].forEach(j => { const q = j ? n => r(n + j * 10) : n => { const v = Math.sin(k * 41.3 + n * 7.7) * 9631.7; return v - Math.floor(v); }, n = (s, m) => Math.floor(q(s) * m); BAL.fig.hide(k * 3 + j); BAL.fig.wear(k * 3 + j, lookNum({ style: n(1, 3), cut: n(2, 8), dye: n(3, 6), tone: n(4, 8), pant: n(5, 8), tall: n(6, 8), build: buildOf(q(8)) }), j ? n(7, 8) : 7); });
}
function walkIn(path, d) { for (let i = 0; i < path.length - 1; i++) { const [a, b] = [path[i], path[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= L || i === path.length - 2) { const u = Math.min(1, d / L); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[0] - a[0], b[1] - a[1]), d < L]; } d -= L; } }
function drawRiders(b) {                      // the last two climb out and stroll off, then the next two come and climb in
  const F = BAL.fig, i0 = b.k * 3, see = b.up > .9 && Math.hypot(b.x - cam.position.x, b.z - cam.position.z, b.y - cam.position.y) < 130, leaving = b.down && b.c < 13, q = BAL.b[b.k]; const turn = leaving ? b.turn - 1 : b.turn; if (q.turn !== turn) { q.turn = turn; dressRiders(b.k, turn); }
  if (!see) { for (let j = 0; j < 3; j++) F.hide(i0 + j); return; } F.stand(i0, b.x + BSPOT[0][0], b.y, b.z + BSPOT[0][1], burning(b) ? .6 : .9 + Math.sin(clock * .13 + b.k) * .8, 0, b.down && b.c > BAL.stay - 3 ? 1.2 : 0);
  for (const j of [1, 2]) {
    const [u, w] = BSPOT[j], i = i0 + j, late = j * .8, sg = w > 0 ? 1 : -1; if (!b.down) { F.stand(i, b.x + u, b.y, b.z + w, Math.PI / 2 + Math.sin(clock * .1 + j * 2 + b.k) * .9, 0, PL.lv === 2 && !BAL.me && Math.hypot(PL.x - b.x, PL.z - b.z) < 34 && b.y - PL.y < 26 ? 1.2 : 0); continue; }
    const out = [[u, w], [u + .1, sg * 2.6], [0, sg * 4.6], [-6.4, sg * 5.1], [-9.6, sg * 5.1]], t = leaving ? b.c - 1 - late : b.c - 21 - late, way = leaving ? out : out.slice().reverse(), len = 15.6; if (!leaving && t < 0 || leaving && t * 1.45 > len) { F.hide(i); continue; }
    const [x, z, a, going] = walkIn(way, Math.max(0, t) * 1.45), rim = Math.max(0, 1 - Math.abs(Math.abs(z) - BAL.half[1]) / .75), inside = Math.abs(z) < BAL.half[1] && Math.abs(x) < BAL.half[0]; F.stand(i, b.x + x, (inside ? b.y : ground(b.x + x, b.z + z)) + (going && Math.abs(x) < 2 ? rim * 1.1 : 0), b.z + z, going ? a : Math.PI / 2, going ? Math.sin(clock * 7 + j) * .42 : 0);
  }
}

// ---- you ------------------------------------------------------------------------------------------------------------------------------------
const nextUp = () => { let m = null; for (let k = 0; k < BAL.n; k++) { const b = balloonAt(k), left = b.down ? 0 : BCYCLE - b.c; if (balOpen(b.down ? b.c : b.c - BCYCLE) && (!m || left < m.left)) m = { b, left }; } return m; };
function balloonLine() {                       // under the clock
  const M = BAL.me; if (M) { const b = BAL.b[M.k].now, ft = Math.round((b.y - ground(...PAD)) * 3.281 / 10) * 10; if (b.down) return 'lifting off in ' + Math.max(1, Math.ceil(BAL.stay - b.c)) + ' s'; const s = sight(); return ft + ' ft up' + (s ? ' · ' + s : ''); }
  if (PL.lv !== 2 || PL.car || Math.hypot(PL.x - PAD[0], PL.z - PAD[1]) > 11) return ''; const n = nextUp(); return !storesOpen() ? 'balloons fly from ' + hourText(OPENS) : n && n.left ? 'next balloon in ' + Math.ceil(n.left) + ' s' : n ? 'step on the mat to ride' : '';
}
function boardBalloon(b) {
  PL.vx = PL.vz = 0; fingerOff(); const M = BAL.me = { k: b.k, x: -.35, z: 0, t: 0, from: [PL.x, PL.y, PL.z] }; done('balloon'); Sound.rustle(); toast(TOUCH ? 'Welcome aboard. Left thumb walks around the basket' : 'Welcome aboard. W A S D to walk around the basket');
  DOING.busy = { keep: 1, balloon: 1, act: () => M.t < 1 ? null : [BAL.b[M.k].now.down ? 'Climb out' : 'Get off here', () => stopFun()], line: balloonLine,
    move(dt) {
      let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - stick.y, s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + stick.x; PL.yaw += ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * dt * 1.9; const m = Math.hypot(f, s); if (m > 1) { f /= m; s /= m; } if (M.t < 1) return; const S = Math.sin(PL.yaw), K = Math.cos(PL.yaw), v = 1.9 * dt; M.x += (-S * f + K * s) * v; M.z += (-K * f - S * s) * v;
      BSPOT.forEach(([a, b], j) => { if (j && BAL.b[M.k].now.down) return; const dx = M.x - a, dz = M.z - b, d = Math.hypot(dx, dz) || .01; if (d < .55) { M.x = a + dx / d * .55; M.z = b + dz / d * .55; } }); M.x = Math.max(.27 - BAL.half[0], Math.min(BAL.half[0] - .27, M.x)); M.z = Math.max(.27 - BAL.half[1], Math.min(BAL.half[1] - .27, M.z));
    },
    stop() { const b = balloonAt(M.k); BAL.me = null; BAL.cool = 4; PL.lv = 2; letOffAt(b.down ? [PAD[0] + BMAT[0] - .9, PAD[1] + 2.4] : [PL.x, PL.z]); } };
}
function letOffAt([x, z]) {                     // straight onto the nearest open ground outside, clear of the walls. No fall to watch
  const all = OUTLINE.map(p => [p[0], p[1]]), open = (a, b) => { if (!roomFor(a, b) || Math.hypot(a - PAD[0] - BMAT[0], b - PAD[1] - BMAT[1]) < 2) return false; for (let i = 0; i < 8; i++) { const c = Math.cos(i * .7854), d = Math.sin(i * .7854); if (inPoly(a + c * 2.5, b + d * 2.5, all) || !roomFor(a + c * .8, b + d * .8)) return false; } return true; };
  let to = null; for (let r = 0; r < 190 && !to; r += r < 12 ? .8 : 2) for (let i = 0, n = Math.max(1, Math.ceil(r * 2)); i < n && !to; i++) { const a = i / n * 6.2832, p = [x + Math.cos(a) * r, z + Math.sin(a) * r]; if (open(...p)) to = p; }
  [PL.x, PL.z] = to || [START.x, START.z]; PL.y = ground(PL.x, PL.z); PL.vx = PL.vz = 0; PL.pitch = 0; Sound.rustle();
  let best = -1, yaw = PL.yaw; for (let i = 0; i < 16; i++) { const t = PL.yaw + i * .3927; let d = 0; while (d < 24 && !inPoly(PL.x - Math.sin(t) * (d + 1), PL.z - Math.cos(t) * (d + 1), all)) d++; if (d + Math.cos(i * .3927) > best) { best = d + Math.cos(i * .3927); yaw = t; } } PL.yaw = yaw; toast('Back on the ground');      // looking away from a wall
}
function goToBalloon() { stopFun(); DOING.busy = null; BAL.me = null; leaveCar(); PL.ride = PL.seat = PL.train = PL.toy = null; PL.lv = 2; [PL.x, PL.z] = [PAD[0] - 7.6, PAD[1]]; for (let r = 0; !roomFor(PL.x, PL.z) && r < 6; r += .3) PL.z = PAD[1] + (Math.round(r / .3) % 2 ? r : -r); PL.y = ground(PL.x, PL.z); PL.yaw = -Math.PI / 2; PL.pitch = .1; PL.vx = PL.vz = 0; BAL.cool = 1; sheet(false); if (!storesOpen()) toast('The balloons fly from ' + hourText(OPENS) + ' to ' + hourText(SHUTS)); }

// ---- everybody else: a place in a balloon travels as one number --------------------------------------------------------------------------------
const balCode = () => { const M = BAL.me, q = (v, h) => Math.max(0, Math.min(63, Math.round((v + h) / (2 * h) * 63))); return 1000 + M.k * 4096 + q(M.x, BAL.half[0]) * 64 + q(M.z, BAL.half[1]); }, inBalloon = o => o.pose === 4 && o.car >= 1000 && o.car < 1000 + BAL.n * 4096;
function rideWith(o, dt) {                    // drawn where the balloon is now, not where the network last heard of them
  const v = o.car - 1000, b = BAL.b[v >> 12].now, x = ((v >> 6 & 63) / 63 * 2 - 1) * BAL.half[0], z = ((v & 63) / 63 * 2 - 1) * BAL.half[1], q = o.bal && o.bal[2] === v >> 12 ? Math.min(1, dt * 7) : 1; o.bal ??= [0, 0, 0]; o.bal[0] += (x - o.bal[0]) * q; o.bal[1] += (z - o.bal[1]) * q; o.bal[2] = v >> 12; o.x = b.x + o.bal[0]; o.y = b.y; o.z = b.z + o.bal[1]; o.sp = 0;
}

// a basket that is down, or nearly, is in the way: on foot you go round it, and a car stops at it
const basketAt = (x, z, r = 0, head = 2) => { for (const q of BAL.b) { const b = q.now; if (b && q.in1.visible && b.y - ground(x, z) < head && Math.abs(x - b.x) < BAL.half[0] + .08 + r && Math.abs(z - b.z) < BAL.half[1] + .08 + r) return b; } return null; };
function besideBasket() {
  const R = .3, b = basketAt(PL.x, PL.z, R); if (!b) return; const dx = PL.x - b.x, dz = PL.z - b.z, X = BAL.half[0] + .085 + R, Z = BAL.half[1] + .085 + R, sx = dx < 0 ? -1 : 1, sz = dz < 0 ? -1 : 1, ways = [[sx * X, dz], [dx, sz * Z], [-sx * X, dz], [dx, -sz * Z]]; if (Z - Math.abs(dz) < X - Math.abs(dx)) ways.unshift(ways.splice(1, 1)[0]);
  for (const [u, w] of ways) if (roomFor(b.x + u, b.z + w)) { PL.x = b.x + u; PL.z = b.z + w; return; }
}
function padNote(mat) {                       // for as long as you stand there. Anything else that has just been said gets its time first
  const e = $('toast'), now = performance.now(), n = nextUp(), ready = n && !n.left && n.b.c < BAL.stay - 2, s = !n ? 'The balloons fly from ' + hourText(OPENS) + ' to ' + hourText(SHUTS) : ready ? mat ? 'The balloon is almost ready' : 'Step on the mat to board the balloon' : 'The balloon will arrive soon' + (n.left > 3 ? ', about ' + Math.ceil(n.left / 5) * 5 + ' s' : '') + (mat ? '' : '. Wait on the mat');
  if (e.classList.contains('on') && enText(e) !== BAL.said || enText(e) === s && e.classList.contains('on') && now - BAL.noted < 900) return; BAL.said = s; BAL.noted = now; toast(s);
}

// ---- once a frame -----------------------------------------------------------------------------------------------------------------------------
function stepBalloon(dt) {
  if (!BAL.b.length) return; if (!BAL.me && Math.abs((FRESH.lag || 0) - BAL.off) > 1500) BAL.off = FRESH.lag; const t = balTime(), out = PL.lv === 2 || !started, lit = storesOpen() && LIT.night.value > .2 ? 1 : 0;      // from dusk until the stores close, when the last balloon has gone up
  BAL.lit.value += (lit - BAL.lit.value) * Math.min(1, DAY.set !== undefined && DAY.snap ? 1 : dt * 2.5); if (Math.abs(lit - BAL.lit.value) < .004) BAL.lit.value = lit; BAL.board.emissiveIntensity = .8 * BAL.lit.value * LIT.night.value; padGlow(!!lit);
  for (let k = 0; k < BAL.n; k++) {
    const q = BAL.b[k], b = q.now = balloonAt(k, t), burn = burning(b); q.in1.visible = b.up > 0; q.g.position.set(b.x, b.y, b.z); const s = b.up; q.silk.scale.set(.25 + .75 * s, Math.max(.04, s), .25 + .75 * s); q.fire = (q.fire || 0) + (burn - (q.fire || 0)) * Math.min(1, dt * 14); q.flame.visible = q.fire > .04; q.flame.scale.set(1, q.fire * (.85 + Math.random() * .3), 1); q.glow.value = LIT.night.value * (.16 + .62 * q.fire) + .1 * q.fire; if (out) drawRiders(b);
    if (burn && started && out) { const d = Math.hypot(b.x - PL.x, b.y - PL.y, b.z - PL.z), v = Math.max(0, 1 - d / 75); q.roar = (q.roar || 0) - dt; if (v > 0 && q.roar <= 0) { q.roar = .11; Sound.puff(330 + Math.random() * 90, .5, .34, .16 * v * v); } }
  }
  if (out) BAL.fig.flush(); else if (BAL.shown) { for (let i = 0; i < BAL.n * 3; i++) BAL.fig.hide(i); BAL.fig.flush(); } BAL.shown = out;
  const M = BAL.me; BAL.cool = Math.max(0, BAL.cool - dt);
  if (M) { const b = BAL.b[M.k].now; if (!(DOING.busy && DOING.busy.balloon)) { BAL.me = null; return; } M.t = Math.min(1, M.t + dt / .9); const q = M.t * M.t * (3 - 2 * M.t), X = b.x + M.x, Z = b.z + M.z; PL.lv = 2; PL.x = M.from[0] + (X - M.from[0]) * q; PL.z = M.from[2] + (Z - M.from[2]) * q; PL.y = M.from[1] + (b.y - M.from[1]) * q + Math.sin(q * Math.PI) * .75; if (!b.on && b.down) { stopFun(); toast('Last landing of the day'); } return; }
  if (!started || PL.lv !== 2 || PL.car || DOING.busy) return; besideBasket(); if (DOING.on || ME.on || BAL.cool) return; const X = PL.x - PAD[0], Z = PL.z - PAD[1], mat = Math.abs(X - BMAT[0]) < 1.1 && Math.abs(Z - BMAT[1]) < 1.1; if (!mat && (Math.abs(X) > 4.8 || Math.abs(Z) > 5.8)) return;
  const b = mat && BAL.b.map(q => q.now).find(b => b.down && b.on && b.up >= 1 && b.c < BAL.stay - 1.2); if (b) { boardBalloon(b); return; } padNote(mat);
}
