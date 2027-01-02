// The mariachi in the food court: seven musicians on a low platform beside the train, from eight in the evening until four at night, with a small dance floor in front of them.
// You hear them all through the halls, softer and duller the farther you walk. Everybody hears the same bar of the same song at the same moment.
// The songs are made by sounds/mariachi.py. That a mariachi plays here is Jorge's wish; how they look and where they stand is made up.
const MAR = { hours: [20, 4], at: [27.5, 20.3], a: 1.08, gap: 9, vol: .8, buf: new Map(), fig: null, k: 0, song: -1, said: '', S: null, file: 'sounds/mariachi-',
  floor: [2.3, .22, 3.72],                      // the dance floor: half its width, and from where to where in front of the platform
  moved: [[30.21, 17.96, 30.5, 17.5], [27.58, 23.21, 25.7, 17.1], [25.12, 20.58, 24.35, 19.9]] };      // food court tables that made room: where one stood, where it stands now
// hours: from, to. gap: seconds of rest between songs
const MARSONGS = [      // file, how long it lasts, beats a minute as the body feels them, what they say before it
  ['cielito', 73.4, 58.67, '¡Y ahora, “Cielito Lindo”! If you know it, sing it.'], ['colores', 44.95, 100, 'This one is “De Colores,” for everybody’s abuelita.'], ['cucaracha', 62.52, 165, '¡Échale! “La Cucaracha”!'], ['tren', 71.15, 133.33, 'This one is ours. “El Paso del Tren.” Watch the tracks!']];
MAR.songs = MARSONGS;
const BAND = [      // who plays what, and where: metres to their right of the middle, and back from the front edge
  { p: 'violin', u: -2.2, d: .62, k: { style: 2, cut: 5, dye: 0, tone: 3, tall: 2, build: 0 } }, { p: 'violin', u: -1.42, d: .46, k: { style: 1, cut: 0, dye: 0, tone: 4, tall: 4, build: 2 } }, { p: 'violin', u: -.68, d: .4, k: { style: 1, cut: 1, dye: 5, tone: 2, tall: 3, build: 1 } },
  { p: 'guitarron', u: .1, d: .52, k: { style: 1, cut: 0, dye: 1, tone: 4, tall: 6, build: 2 } }, { p: 'vihuela', u: .92, d: .4, k: { style: 2, cut: 6, dye: 1, tone: 4, tall: 1, build: 3 } }, { p: 'trumpet', u: 1.62, d: .46, k: { style: 1, cut: 0, dye: 0, tone: 5, tall: 5, build: 5 } }, { p: 'trumpet', u: 2.3, d: .62, k: { style: 1, cut: 1, dye: 0, tone: 3, tall: 2, build: 0 } }];
const bandOpen = Q => DAY.h >= Q.hours[0] || DAY.h < Q.hours[1], marOpen = () => bandOpen(MAR), MARF = Frame(MAR.at[0], MAR.at[1], Math.sin(MAR.a), Math.cos(MAR.a)), marSpot = (u, d) => MARF.P(u, d);      // d: out from the middle of the front edge
function songNow(Q) {                           // Q: any of the bands. [which song, seconds into it], or seconds until the next as a negative number
  let t = mallNow() / 1000 % (Q.cycle ??= Q.songs.reduce((s, q) => s + q[1] + Q.gap, 0)); for (let i = 0; i < Q.songs.length; i++) { const L = Q.songs[i][1]; if (t < Q.gap) return [i, t - Q.gap]; t -= Q.gap; if (t < L) return [i, t]; t -= L; } return [0, -1];
}
const mariachiNow = () => songNow(MAR);
// ---- the platform ---------------------------------------------------------------------------------------------------------------------------------
const MARH = .16, MARW = 2.85, MARD = 1.45;
function mariachiStage() {
  lvl = 1; const F = MARF; shadow(F, -MARW, MARW, -MARD, 0, H1); box(F, -MARW, MARW, H1, H1 + MARH - .035, -MARD, 0, '#8a4a34'); box(F, -MARW - .03, MARW + .03, H1 + MARH - .035, H1 + MARH, -MARD - .03, .03, '#b98455'); for (let i = 0; i < 11; i++) { const u = -MARW + (i + .5) * MARW * 2 / 11; box(F, u - .1, u + .1, H1 + .04, H1 + .1, 0, .012, ['#e9b844', '#3b9a97', '#c8402f'][i % 3]); }
  later(1, F.poly(-MARW - .05, MARW + .05, -MARD - .05, .05)); danceFloor(F);
}
function danceFloor(F) {                        // squares of parquet, the strips turned every other one, in a painted border
  const [W, d0, d1] = MAR.floor, y = H1 + .02, e = .16, n = 9, m = 7, s = (W - e) * 2 / n, t = (d1 - d0 - e * 2) / m, oak = ['#b9824c', '#c08a53', '#b17a45', '#c79560']; box(F, -W, W, H1, y - .004, d0, d1, '#5d2c20', { ao: 1 });
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = -W + e + i * s, b = d0 + e + j * t; for (let q = 0; q < 4; q++) { const c = oak[Math.floor(hash1(i * 7 + j, q + 5) * 4)], g = .004, across = (i + j) % 2; if (across) flat(F, a + g, a + s - g, b + q * t / 4 + g, b + (q + 1) * t / 4 - g, y, c); else flat(F, a + q * s / 4 + g, a + (q + 1) * s / 4 - g, b + g, b + t - g, y, c); } }
  const dab = (u, d) => flat(F, u - .05, u + .05, d - .05, d + .05, y, ['#e9b844', '#3b9a97', '#c8402f'][dab.n++ % 3]); dab.n = 0; for (const d of [d0 + e / 2, d1 - e / 2]) for (let i = 0; i < 18; i++) dab(-W + e / 2 + i * (W * 2 - e) / 17, d); for (const u of [-W + e / 2, W - e / 2]) for (let i = 1; i < 13; i++) dab(u, d0 + e / 2 + i * (d1 - d0 - e) / 13);
}
const marFrom = (x, z) => { const X = x - MARF.ox, Z = z - MARF.oz; return [X * MARF.ux + Z * MARF.uz, X * MARF.nx + Z * MARF.nz]; }, onDanceFloor = (x, z) => { const [u, d] = marFrom(x, z); return Math.abs(u) < MAR.floor[0] && d > 0 && d < MAR.floor[2]; };      // marFrom: the other way round from marSpot
// ---- what they wear and play. Everything in the musician's own metres, looking along +z, their left at +x --------------------------------------------
const SILVER = '#d9dde2';
function sombrero(trim) {
  const { lathe, ball } = G3, y = 1.722, M = mat4(0, y, -.012, -.07), up = q => bend(q, (x, Y, z) => { const r = Math.hypot(x, z) / .3; return [x, Y + (r > .5 ? (r - .5) ** 2 * .3 : 0), z]; }), blk = rgb3('#1d1b1f'), L = [[up(lathe([[.1, .004], [.2, -.004], [.3, 0], [.305, .006], [.3, .012], [.2, .008], [.1, .016]], 36)), M, blk], [lathe([[.124, 0], [.12, .05], [.1, .13], [.066, .2], [.03, .222], [0, .226]], 26), M, blk], [lathe([[.1275, .008], [.1255, .036]], 26), M, rgb3(trim)], [up(G3.ring(.301, .0075, 40, 5).rotateX(Math.PI / 2)), mat4(0, y + .006, -.012, -.07), rgb3(trim)], [up(lathe([[.262, .012], [.299, .0145]], 36)), M, rgb3(trim)], [up(lathe([[.2, .0105], [.208, .0115]], 36)), M, rgb3(SILVER)]];
  for (let i = 0; i < 12; i++) { const a = i * .5236; L.push([ball(.0085, 6, 4), new THREE.Matrix4().multiplyMatrices(M, mat4(Math.sin(a) * .243, .022, Math.cos(a) * .243, 0, 0, 0, 1, .5, 1)), rgb3(SILVER)]); } return L;
}
function charro(w, trim) {                      // the hat, the big bow, and silver on the jacket and down the trousers
  const { ball, box, cone } = G3, L = sombrero(trim), c = rgb3(trim), s = rgb3(SILVER), z = q => .118 + (q > 1.25 ? .012 : 0) + ([.012, 0, .03][w.style] || 0); for (const g of [-1, 1]) { L.push([bend(cone(.05, .1, 10), (x, y, k) => [x, y, k * .4]), mat4(g * .045, 1.462, .112, .15, 0, g * Math.PI / 2 - g * .16), c], [box(.03, .1, .008), mat4(g * .022, 1.405, .13, .1, 0, g * .22), c]); for (let i = 0; i < 4; i++) L.push([ball(.009, 6, 4), mat4(g * (.072 - i * .002), 1.33 - i * .075, z(1.33 - i * .075) + .012), s]); for (let i = 0; i < 9; i++) L.push([ball(.0105, 6, 4), mat4(g * (w.lx + .092 + i * .0011), .84 - i * .088, .012), s]); } L.push([ball(.02, 8, 6), mat4(0, 1.462, .125), c], [box(.07, .045, .014), mat4(0, .965, .132), s]); return L;
}
const outlineOf = (P, k) => { const s = new THREE.Shape(), Q = [...P, ...P.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => new THREE.Vector2(x * k, y * k)); s.setFromPoints(new THREE.SplineCurve([...Q, Q[0]]).getPoints(52)); return s; };
const GUITAR = [[0, -.24], [.1, -.232], [.168, -.17], [.178, -.09], [.135, 0], [.108, .045], [.122, .11], [.12, .17], [.07, .215], [0, .222]];      // half the outline, from the bottom up
function strings(kind) {                        // the neck runs along +y, the strings look along +z. Middle of the body at the origin
  const { box, rod, ball } = G3, [k, deep, top, side, neck] = { violin: [.8, .036, '#a4551f', '#7c3a14', .15], vihuela: [.86, .1, '#dcae68', '#8d5128', .3], guitarron: [1.42, .2, '#d9a45c', '#7b4522', .27] }[kind], ex = (s, d, z, c) => [new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }), mat4(0, 0, z), rgb3(c)], P = kind === 'violin' ? GUITAR.map(([x, y]) => [x * .66 * (Math.abs(y - .02) < .06 ? .82 : 1), y]) : GUITAR, t = .222 * k, n = kind === 'violin' ? .013 : .026;
  const L = [ex(outlineOf(P, k), deep, -deep, side), ex(outlineOf(P, k * .985), .006, 0, top), [box(n * 2, neck + .1, .02), mat4(0, t + neck / 2 - .05, .012), rgb3('#2b1a12')], [box(n * 2.6, kind === 'violin' ? .06 : .13, .018), mat4(0, t + neck + (kind === 'violin' ? .03 : .065), .002, -.16), rgb3(side)], [box(kind === 'violin' ? .04 : .11 * k, .012, .016), mat4(0, -.1 * k, .012), rgb3('#2b1a12')]];
  if (kind === 'violin') L.push([ball(.017, 8, 6), mat4(0, t + neck + .065, -.004), rgb3(side)], ...[-1, 1].map(g => [box(.005, .07, .003), mat4(g * .036, -.045, .008, 0, 0, g * -.16), rgb3('#1c0f08')]), [box(.03, .1, .012), mat4(0, -.14, .014), rgb3('#17120f')]); else L.push([rod(.043 * k, .043 * k, .004, 20), mat4(0, .055 * k, .0062, Math.PI / 2), rgb3('#20130c')], [G3.ring(.048 * k, .004, 24, 4), mat4(0, .055 * k, .008), rgb3('#c8402f')], ...[-1, 1].flatMap(g => [0, 1, 2].map(i => [box(.05, .009, .009), mat4(g * n * 1.5, t + neck + .025 + i * .038, 0), rgb3('#e8e2d4')])));
  const m = kind === 'violin' ? 4 : 6; for (let i = 0; i < m; i++) L.push([box(.0022, t + neck + .1 * k, .002), mat4((i - (m - 1) / 2) * n * 1.7 / m, (t + neck - .1 * k) / 2, .026), rgb3('#efe9da')]); return L;
}
function trumpetModel() {                       // mouthpiece at the origin, the bell along +z
  const { lathe, rod, tube, ball } = G3, g = rgb3('#e2b340'), s = rgb3('#eceff2'), A = mat4(0, 0, 0, Math.PI / 2); return [[lathe([[.0045, .02], [.0055, .3], [.009, .38], [.02, .44], [.036, .475], [.058, .494], [.061, .497], [.056, .493], [.03, .47], [.012, .42]], 22), A, g], [lathe([[.006, .03], [.011, .008], [.0115, 0], [.007, .004]], 12), A, s], [tube([[0, 0, .3], [0, -.004, .36], [0, -.04, .378], [0, -.074, .36], [0, -.078, .28], [0, -.078, .14], [0, -.066, .1], [0, -.036, .085], [0, -.005, .1], [0, 0, .14]], .0062, 40), mat4(0, 0, 0), g], ...[0, 1, 2].flatMap(i => [[rod(.0115, .0115, .115, 10), mat4(0, -.045, .2 + i * .027), g], [rod(.004, .004, .02, 6), mat4(0, .022, .2 + i * .027), s], [ball(.009, 8, 5), mat4(0, .033, .2 + i * .027, 0, 0, 0, 1, .5, 1), s]])];
}
const bowModel = () => [[G3.rod(.0038, .0038, .7, 6), mat4(0, .3, .012), rgb3('#6b3416')], [G3.box(.007, .66, .002), mat4(0, .3, -.004), rgb3('#f3eee0')], [G3.box(.012, .05, .02), mat4(0, -.02, .004), rgb3('#17120f')]];      // held at the origin, its tip along +y
const alongTo = (x, y, z, d, face) => { const Y = new THREE.Vector3(...d).normalize(), Z = new THREE.Vector3(...face); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); return new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(Y, Z), Y, Z).setPosition(x, y, z); };
function playerArms(n) {                        // arms that bend, two pieces each, for n musicians
  const g = mergeGeo([[new THREE.CylinderGeometry(.046, .053, 1, 9), mat4(0, .5, 0), [1, 1, 1]], [new THREE.SphereGeometry(.0505, 8, 6), mat4(0, 0, 0, 0, 0, 0, 1, .17, 1), [1, 1, 1]]]), m = new THREE.InstancedMesh(g, poolMat(new THREE.MeshLambertMaterial({ vertexColors: true })), n * 4); m.frustumCulled = false; for (let i = 0; i < n * 4; i++) m.setColorAt(i, new THREE.Color('#1c1c20')); return m;
}
function buildMariachi() {
  const n = BAND.length, F = MAR.fig = new Avatars(scene, n, LIVE.fig.parts), mat = poolMat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), G = MAR.g = new THREE.Group(); G.name = 'mariachi'; scene.add(G); const add = L => { const m = new THREE.Mesh(mergeGeo(L), mat); m.matrixAutoUpdate = false; m.frustumCulled = false; G.add(m); return m; };
  G.add(MAR.arms = playerArms(n));
  BAND.forEach((b, i) => {
    F.wear(i, lookNum({ ...b.k, pant: 4 }), 0, gearNum({ pat: 10, ink: 9, shoe: 6, scol: 0 })); const w = F.who[i], trim = '#c9a040', white = new THREE.Color('#f4f1ea'); F.paint(F.torso[w.style], i, new THREE.Color(INK[9][1]), 10, -1, new THREE.Color('#1c1c20'), 0, 1); b.hands = white;
    const [x, z] = marSpot(b.u, -b.d - .1); b.x = x; b.z = z; b.a = MAR.a - b.u * .1; b.body = add(charro(w, trim));
    if (b.p === 'trumpet') b.tool = add(trumpetModel()); else { b.tool = add(strings(b.p)); if (b.p === 'violin') b.bow = add(bowModel()); }
  });
}
// ---- how they play -------------------------------------------------------------------------------------------------------------------------------------
const mvS = new THREE.Vector3(), mvH = new THREE.Vector3(), mvE = new THREE.Vector3(), mvD = new THREE.Vector3(), mvQ = new THREE.Quaternion(), mvUP = new THREE.Vector3(0, 1, 0), mvT = new THREE.Matrix4(), mvONE = new THREE.Vector3();
function armBit(m, k, a, b, B, fat) { mvD.subVectors(b, a); const L = mvD.length(); mvT.compose(a, mvQ.setFromUnitVectors(mvUP, mvD.multiplyScalar(1 / L)), mvONE.set(fat, L, fat)); m.setMatrixAt(k, mvT.premultiply(B)); }
function reachFor(i, o, B, hand, out, Q = MAR) {         // an arm from the shoulder to where the hand is, the elbow bending toward out
  const F = Q.fig, w = F.who[i], g = o ? 1 : -1, A = .29, C = .27; mvS.set(g * w.w, 1.385, 0); mvH.set(...hand); let D = mvD.subVectors(mvH, mvS).length(); if (D > A + C - .012) { mvH.copy(mvS).addScaledVector(mvD, (A + C - .012) / D); D = A + C - .012; } const n = mvD.subVectors(mvH, mvS).multiplyScalar(1 / D).clone(), q = (A * A - C * C + D * D) / (2 * D), r = Math.sqrt(Math.max(0, A * A - q * q)), e = new THREE.Vector3(...out); e.addScaledVector(n, -e.dot(n)).normalize(); mvE.copy(mvS).addScaledVector(n, q).addScaledVector(e, r);
  const f = Math.min(1.12, w.t), k = i * 4 + o * 2; armBit(Q.arms, k, mvS.clone(), mvE, B, f * 1.06); const u = mvH.clone().sub(mvE).normalize(); mvH.addScaledVector(u, -.055); armBit(Q.arms, k + 1, mvE.clone(), mvH, B, f * .88); F.hand.setMatrixAt(i * 2 + o, handOn(mvT.compose(mvH, mvQ.setFromUnitVectors(mvUP, u.negate()), mvONE.set(1, 1, 1)).premultiply(B), 1.12 * F.tall(B), 0, 0)); F.arm.setMatrixAt(i * 2 + o, NIL); F.sleeve.setMatrixAt(i * 2 + o, NIL);
}
function playOne(b, i, beat, on) {              // beat: how far into the song, in beats. on: 0 resting, 1 playing
  const F = MAR.fig, w = F.who[i], sw = Math.sin(beat * Math.PI + i * .25), y = H1 + MARH + Math.abs(Math.sin(beat * Math.PI)) * .012 * on; w.turn = sw * .055 * on; w.lean = .015 + Math.cos(beat * Math.PI * 2) * .012 * on; F.stand(i, b.x, y, b.z, b.a, 0, 0); const B = leanOver(mat4(b.x, y, b.z, 0, b.a + w.turn, 0, w.h, w.h, w.h), w.lean), put = (m, M) => { m.matrix.multiplyMatrices(B, M); m.matrixWorldNeedsUpdate = true; }; b.body.matrix.copy(B); b.body.matrixWorldNeedsUpdate = true;
  if (b.p === 'trumpet') { const k = on, r = .95 * (1 - k) + Math.sin(beat * 1.57) * .05 * k - .05, z = .148 + (1 - k) * .08, Y = 1.617 - (1 - k) * .33, c = Math.cos(r), s = Math.sin(r), P = (d, h) => [Y - d * s + h * c, z + d * c + h * s]; put(b.tool, mat4(0, Y, z, r)); const [y0, z0] = P(.225, -.05), [y1, z1] = P(.2, -.03); reachFor(i, 1, B, [.036, y0, z0], [1, -.75, 0]); reachFor(i, 0, B, [-.036, y1 + Math.abs(Math.sin(beat * 6.3)) * .008 * k, z1], [-1, -.75, 0]); return; }
  if (b.p === 'violin') {
    const N = [.62, -.1, .72], up = [-.25, 1, .1], M = alongTo(.155, 1.475, .235, N, up), at = (x, q, h) => new THREE.Vector3(x, q, h).applyMatrix4(M); put(b.tool, M); { const h = at(.012, .285, -.022); reachFor(i, 1, B, [h.x, h.y, h.z], [.35, -1, .1]); }
    const p = at(0, .0, .03), s = on ? .5 - .46 * Math.cos(beat * Math.PI * (b.fast || 1) + .3) : .3, X = new THREE.Vector3(-1, 0, 0).transformDirection(M), h = p.clone().addScaledVector(X, .1 + s * .34); X.negate(); put(b.bow, alongTo(h.x, h.y, h.z, [X.x, X.y, X.z], [up[0], up[1], up[2]])); reachFor(i, 0, B, [h.x, h.y, h.z], [-.8, -.7, -.15]); return;
  }
  const big = b.p === 'guitarron', M = alongTo(big ? -.05 : -.06, big ? 1.1 : 1.13, big ? .345 : .245, [.86, big ? .5 : .36, .0], [.06, .14, 1]), at = (x, q, h) => { const v = new THREE.Vector3(x, q, h).applyMatrix4(M); return [v.x, v.y, v.z]; }; put(b.tool, M); reachFor(i, 1, B, at(-.012, big ? .44 : .4, -.012), [.7, -.9, .1]);
  const st = big ? Math.max(0, Math.sin(beat * Math.PI * 2)) * .05 : Math.sin(beat * Math.PI * 4) * .085; reachFor(i, 0, B, at(st * on - (big ? .02 : 0), big ? .0 : -.02, .075), [-1, big ? .75 : .45, big ? .9 : .75]);
}
// ---- the dancers: three couples going round the floor ------------------------------------------------------------------------------------------------------
const DANCERS = [      // who leads, who follows: a look, a shirt, what they wear
  [{ style: 1, cut: 0, dye: 0, tone: 3, pant: 0, tall: 5, build: 1 }, 0, { pat: 17, ink: 8, hat: 6, hcol: 0 }], [{ style: 2, cut: 5, dye: 1, tone: 2, pant: 4, tall: 2, build: 0 }, 0, { pat: 24, ink: 1, low: 3, hat: 14 }],
  [{ style: 1, cut: 0, dye: 5, tone: 4, pant: 13, tall: 3, build: 2 }, 0, { pat: 22, ink: 17 }], [{ style: 2, cut: 4, dye: 5, tone: 3, pant: 6, tall: 0, build: 3 }, 0, { pat: 23, ink: 5, low: 2 }],
  [{ style: 2, cut: 6, dye: 0, tone: 5, pant: 1, tall: 3, build: 1 }, 0, { pat: 25, ink: 3 }], [{ style: 1, cut: 2, dye: 0, tone: 4, pant: 2, tall: 4, build: 0 }, 0, { pat: 7, ink: 28 }]];
function handTo(F, i, o, B, to) {               // a straight arm from the shoulder to a hand's place
  const w = F.who[i], g = o ? 1 : -1; mvS.set(g * w.w, 1.385, 0); mvH.set(...to); mvD.subVectors(mvS, mvH); const L = mvD.length(), l = L - .05; mvD.multiplyScalar(1 / L); mvQ.setFromUnitVectors(mvUP, mvD); const at = k => new THREE.Matrix4().compose(mvS, mvQ, new THREE.Vector3(w.t * k, l / .5, w.t * k)).premultiply(B);
  F.arm.setMatrixAt(i * 2 + o, at(w.fat)); F.sleeve.setMatrixAt(i * 2 + o, at(w.slv)); F.hand.setMatrixAt(i * 2 + o, handOn(at(1), w.palm * F.tall(B)));
}
function stepDancers(dt, t, tempo, me) {         // me: you, if you are on this floor: they make room
  if (!MAR.duo) { const F = MAR.duo = new Avatars(scene, DANCERS.length, LIVE.fig.parts); DANCERS.forEach(([k, s, g], i) => F.wear(i, lookNum(k), s, gearNum({ ...gearOf(0), ...g }))); MAR.pairs = [0, 1, 2].map(n => ({ go: n * 2.0944, turn: n * 2, step: n * .3, du: 0, dd: 0 })); }
  const F = MAR.duo, k = MAR.k, mid = (MAR.floor[1] + MAR.floor[2]) / 2, mix = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q), joy = k < .5 && t < -4.2 ? Math.abs(Math.sin(clock * 9)) * .13 : .2, clapping = k < .5 && t < -4.2;
  MAR.pairs.forEach((p, n) => {
    p.go += dt * .17 * k; p.turn += dt * (.5 + n * .09) * k; p.step += dt * tempo / (tempo > 120 ? 120 : 60) * k; let u = Math.cos(p.go) * 1.32 + p.du, d = mid + Math.sin(p.go) * .86 + p.dd, wu = 0, wd = 0; if (me) { const x = u - me[0], z = d - me[1], r = Math.hypot(x, z) || .01; if (r < 1.15) { wu = p.du + x / r * (1.15 - r); wd = p.dd + z / r * (1.15 - r); } else if (r < 1.5) { wu = p.du; wd = p.dd; } } const e = Math.min(1, dt * 5); p.du += (Math.max(-.7, Math.min(.7, wu)) - p.du) * e; p.dd += (Math.max(-.6, Math.min(.6, wd)) - p.dd) * e;
    const [x, z] = marSpot(u, d), rest = MAR.a + Math.PI, a = rest + wrap(p.turn - rest) * k, beat = p.step * Math.PI, bob = Math.abs(Math.sin(beat)) * .018 * k, sway = Math.sin(beat) * .05 * k;
    for (const o of [0, 1]) {                    // 0 leads, 1 follows. Between songs they stand side by side and look at the band
      const i = n * 2 + o, g = o ? 1 : -1, w = F.who[i], q = (1 - k) * (1 - k), s = Math.sin(a), c = Math.cos(a), r = .265 * k, side = .36 * g * (1 - k), X = x + s * r * g + Math.cos(rest) * side + c * sway, Z = z + c * r * g - Math.sin(rest) * side - s * sway, A = a + (o ? Math.PI * k : 0) + (clapping ? 0 : Math.sin(clock * .7 + i * 2) * .12 * q); w.lean = 0; F.stand(i, X, H1 + .02 + bob, Z, A, Math.sin(beat) * .24 * k * g, 0); const B = mat4(X, H1 + .02 + bob, Z, 0, A, 0, w.h, w.h, w.h), v = 1 / w.h;
      const held = [.47, 1.3 * v, .265 * v], still = b => clapping ? [b * (.03 + joy), 1.2, .4] : [b * (w.w + .06), .86, .05]; handTo(F, i, 1, B, mix(still(1), o ? [.21, 1.4 * v, .37] : held, k)); handTo(F, i, 0, B, mix(still(-1), o ? [-held[0], held[1], held[2]] : [-.2, 1.17 * v, .4], k));
    }
  }); F.flush();
}
// ---- the sound ------------------------------------------------------------------------------------------------------------------------------------------
function mariachiFar() {                        // how it reaches your ears: [how loud, how far, what is in the way]
  return hallFar(...MAR.at, 1);
}
function hallFar(x, z, lv) {                    // music at a spot on a floor of the mall
  if (PL.lv === 3 || CINEMA.at || BAL.me) return [0, 999]; let d = Math.hypot(PL.x - x, PL.z - z), k = 1; if (PL.lv === 1 - lv) d = Math.hypot(d, 9) + 3; if (PL.lv === 2) { d += 8; k = .1; } else { const n = zoneAt(PL.lv, PL.x, PL.z); if (!PUBZ.has(n)) k = ANCHORS.some(a => n.startsWith(a.n)) ? .3 : .5; }      // a store's walls take half of it, a department store more
  return [k / (1 + (d / 13) ** 1.05), d * (k < 1 ? 1.6 : 1) + (PL.lv === 2 ? 90 : 0)];
}
function mariachiHush(Q = MAR) {                       // 0 to 1: how much of the band there is just now
  const h = DAY.h; let k = h < Q.hours[1] ? 1 - ease(Q.hours[1] - .45, Q.hours[1] - .03, h) : h >= Q.hours[0] ? ease(Q.hours[0], Q.hours[0] + .06, h) : 0; if (NYE.on) { const s = toNew(h); if (s < 16 && s > -AULDT[1] - 2) k *= s > 0 ? ease(12, 16, s) : ease(AULDT[1] - 2, AULDT[1] + 1, -s); } return k;      // they stop for the countdown and Auld Lang Syne
}
const BANDS = [[MAR, marOpen, mariachiFar]], besides = Q => Math.hypot(...BANDS.map(([B, open, far]) => B !== Q && open() ? far()[0] * B.vol : 0));      // everybody who plays: party.js and rock.js add theirs. besides: how loud the others are here
const marHalt = (Q = MAR) => { const S = Q.S; if (!S) return; Q.S = null; try { S.src.stop(Sound.ctx.currentTime + .4); } catch (e) { } S.g.gain.setTargetAtTime(0, Sound.ctx.currentTime, .1); setTimeout(() => { for (const n of [S.src, S.low, S.g, S.wet, S.pan]) n && n.disconnect(); }, 900); };
function marLoad(Q, i) {                          // one song at a time comes over the network, the next one while this one plays
  if (Q.buf.has(i)) return Q.buf.get(i); Q.buf.set(i, null); fetch(Q.file + Q.songs[i][0] + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => Sound.ctx.decodeAudioData(b)).then(b => { Q.buf.set(i, b); }).catch(() => setTimeout(() => Q.buf.delete(i), 15000)); return null;
}
function bandSound(Q, i, t, hush, far, other) {      // Q: the mariachi, the DJ by Sears (party.js) or the band by FYE (rock.js). other: how loud the rest of them are here. Whoever is nearest covers those farther away
  const c = Sound.ctx; if (!c || !Sound.on || !started || c.state !== 'running') { if (!Sound.on) marHalt(Q); return; } const [v, d] = far(), g = TUNE.ev ? 0 : v * hush * Q.vol * v * v / (v * v + other * other * 2 || 1); if (hush <= 0 || v <= 0) { marHalt(Q); return; }
  for (const k of [...Q.buf.keys()]) if (k !== i && k !== (i + 1) % Q.songs.length && Q.buf.get(k)) Q.buf.delete(k); const b = marLoad(Q, i); if (t > Q.songs[i][1] - 25) marLoad(Q, (i + 1) % Q.songs.length); if (t < 0 || !b) { if (t < 0 && Q.S && Q.S.i !== i) marHalt(Q); return; }
  let S = Q.S; if (S && (S.i !== i || Math.abs(c.currentTime - S.t0 - t) > .35)) { marHalt(Q); S = null; }      // a tab that slept, a clock that moved: find the place again
  if (!S) { if (t > b.duration - .5) return; S = Q.S = { i, t0: c.currentTime + .05 - t, src: c.createBufferSource(), low: c.createBiquadFilter(), g: c.createGain(), wet: c.createGain(), pan: c.createStereoPanner ? c.createStereoPanner() : null }; S.src.buffer = b; S.low.type = 'lowpass'; S.low.Q.value = .3; S.low.frequency.value = 14000 * Math.exp(-d / 70) + 900; S.g.gain.value = S.wet.gain.value = 0; S.src.connect(S.low); S.low.connect(S.g); S.low.connect(S.wet); if (S.pan) { S.g.connect(S.pan); S.pan.connect(Sound.out); } else S.g.connect(Sound.out); S.wet.connect(Sound.rev); S.src.start(c.currentTime + .05, t); }
  const T = c.currentTime, set = (p, q) => p.setTargetAtTime(q, T, .18), e = Math.min(1, d / 45); set(S.g.gain, g * (1 - .35 * e)); set(S.wet.gain, g * (.12 + .9 * e)); set(S.low.frequency, 14000 * Math.exp(-d / 70) + 900); if (S.pan) { const dx = Q.at[0] - PL.x, dz = Q.at[1] - PL.z, r = Math.hypot(dx, dz) || 1; set(S.pan.pan, (dx * Math.cos(PL.yaw) - dz * Math.sin(PL.yaw)) / r * .7 * Math.min(1, r / 4)); }
}
// ---- once a frame ----------------------------------------------------------------------------------------------------------------------------------------
function stepMariachi(dt) {
  const open = marOpen(), hush = open ? mariachiHush() : 0, [i, t] = mariachiNow(), play = t >= 0 && hush > .02; bandSound(MAR, i, t, hush, mariachiFar, besides(MAR));
  const at = started ? PL : { x: 23, z: 19, lv: 1 }, d = Math.hypot(at.x - MAR.at[0], at.z - MAR.at[1]), see = open && !CINEMA.at && (at.lv === 1 && d < 75 || at.lv === 0 && d < 30 || at.lv === 2 && d < 45); if (!see) { if (MAR.g && MAR.g.visible) { MAR.g.visible = false; BAND.forEach((b, n) => MAR.fig.hide(n)); MAR.fig.flush(); if (MAR.duo) { DANCERS.forEach((q, n) => MAR.duo.hide(n)); MAR.duo.flush(); } hushUp('mar'); } return; }
  if (!MAR.fig) buildMariachi(); MAR.g.visible = true; MAR.k += ((play ? 1 : 0) - MAR.k) * Math.min(1, dt * 4); MAR.arms.instanceMatrix.needsUpdate = true; const beat = play ? (t - .15) * MARSONGS[i][2] / 60 : MAR.beat || 0; MAR.beat = beat; BAND.forEach((b, n) => playOne(b, n, beat, MAR.k)); MAR.fig.flush(); stepDancers(dt, t, MARSONGS[i][2], started && at.lv === 1 && d < 7 ? marFrom(at.x, at.z) : null);
  const say = (key, s, secs) => { if (MAR.said === key || !started || at.lv !== 1 || d > 13) return; MAR.said = key; bubble('mar', s, secs, () => MAR.g.visible && [BAND[3].x, H1 + MARH + 2.25, BAND[3].z]); }; if (t < -1 && t > -5 && hush > .5) say('s' + i, MARSONGS[i][3], 4.4); else if (DAY.h > MAR.hours[1] - .2 && DAY.h < MAR.hours[1]) say('bye', '¡Buenas noches, El Paso! Get home safe.', 5);
}
const mariachiWord = (Q = MAR) => bandOpen(Q) ? 'playing until ' + hourText(Q.hours[1]) : 'from ' + hourText(Q.hours[0]) + ' to ' + hourText(Q.hours[1]);
function goToMariachi() {                       // from the menu: in front of them, looking at them
  stopFun(); leaveCar(); PL.ride = PL.seat = PL.train = PL.toy = null; PL.lv = 1; let to = null; for (const d of [4.2, 3.6, 4.8]) for (const u of [0, .8, -.8, 1.6, -1.6]) { const p = marSpot(u, d); if (!to && roomFor(...p)) to = p; } if (to) [PL.x, PL.z] = to; PL.y = floorY(1, PL.x, PL.z); PL.yaw = Math.atan2(PL.x - MAR.at[0], PL.z - MAR.at[1]); PL.pitch = -.03; PL.vx = PL.vz = 0; PL.cool = 1; sheet(false);
}
