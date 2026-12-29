// The outside: walls, doors, parking lots, cars and sky.
const CARS = [], OUTPTS = [], GRN = [];
const mul = (c, l) => { c = C(c); return [c[0] * l[0], c[1] * l[1], c[2] * l[2]]; };
// F faces the wall from outside, so what you see points back at you
function xpanel(F, u0, u1, y0, y1, d, col, mat = 'flat', uv, flip = 1) { if (typeof uv === 'number') uv = [u0 / uv, y0 / uv, u1 / uv, y0 / uv, u1 / uv, y1 / uv, u0 / uv, y1 / uv]; glow = 1; quad(mat, V(F, u0, y0, d), V(F, u1, y0, d), V(F, u1, y1, d), V(F, u0, y1, d), C(col), uv); glow = 0; }
function xbox(F, u0, u1, y0, y1, d0, d1, col, mat, uv) {
  xpanel(F, u0, u1, y0, y1, d0, col, mat, uv); xpanel(F, u0, u1, y0, y1, d1, col, mat, uv, -1); glow = 1; const cu = typeof uv === 'number' ? [d0 / uv, y0 / uv, d1 / uv, y0 / uv, d1 / uv, y1 / uv, d0 / uv, y1 / uv] : uv;
  for (const [u, g] of [[u0, -1], [u1, 1]]) quad(mat || 'flat', V(F, u, y0, d0), V(F, u, y0, d1), V(F, u, y1, d1), V(F, u, y1, d0), C(col), cu);
  quad('flat', V(F, u0, y1, d0), V(F, u1, y1, d0), V(F, u1, y1, d1), V(F, u0, y1, d1), C(col)); quad('flat', V(F, u0, y0, d0), V(F, u1, y0, d0), V(F, u1, y0, d1), V(F, u0, y0, d1), C(col)); glow = 0;
}
const SKIN_W = { Sears: [SEARSWALL, 'flat'], JCPenney: ['#d2ae8d', 'flat'], "Mervyn's": ['#e2cdae', 'flat'], Dillard: ['#dcb79c', 'flat'], AMC: ['#ffffff', 'tile'] };
function shellWalls() {
  lvl = 2; const n = OUTLINE.length;
  for (let i = 0; i < n; i++) {
    const [ax, az, h, who] = OUTLINE[i], [bx, bz] = OUTLINE[(i + 1) % n], L = Math.hypot(bx - ax, bz - az), ex = (bx - ax) / L, ez = (bz - az) / L; let nx = ez, nz = -ex;      // points out of the building
    if (inPoly((ax + bx) / 2 + nx * .5, (az + bz) / 2 + nz * .5, OUTLINE)) { nx = -nx; nz = -nz; }
    let F = Frame(ax, az, -nx, -nz); if (F.ux * ex + F.uz * ez < 0) F = Frame(bx, bz, -nx, -nz);
    const [col, mat] = SKIN_W[who] || ['#ffffff', 'tile'], uv = mat === 'tile' ? 4.2 : undefined, d = -.4, gy = u => { const p = F.P(u, -1); return ground(...p); }, base = Math.min(gy(0), gy(L / 2), gy(L)) - .6;
    const holes = DOORS.map(D => { const p = D.F.P(0, 0), q = D.F.P(D.w, 0), u = r => (r[0] - F.ox) * F.ux + (r[1] - F.oz) * F.uz, dd = (p[0] - F.ox) * nx + (p[1] - F.oz) * nz; return Math.abs(dd) < .5 && D.F.nx * nx + D.F.nz * nz > .9 && u(p) > -.5 && u(p) < L + .5 ? [Math.min(u(p), u(q)), Math.max(u(p), u(q)), D] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]);
    let u = -.4; const E = L + .4, wall = (s, e, y0, y1) => { for (let q = s; q < e - .01; q += 24) xpanel(F, q, Math.min(e, q + 24), y0, y1, d, col, mat, uv); };
    for (const [s, e, D] of holes) { wall(u, s, base, h); wall(s, e, D.lv * H1 + (D.lv ? UC - H1 : LC), h); u = e; portal(F, s, e, D, who, h); } wall(u, E, base, h);
    // plinth, reveals and cornice, stopped at the doors
    const strip = (y0, y1, out, c, m, v) => { let u = -.4 - out; for (const [s, e] of [...holes.map(h => [h[0] - 1.4, h[1] + 1.4]), [E + out, 0]]) { if (s > u) xbox(F, u, s, y0, y1, d - out, d + .05, c, m, v); u = e; } };
    xbox(F, -.4 - .3, E + .3, h - .55, h, d - .3, d + .3, who === 'Sears' ? '#cbb999' : mat === 'tile' ? '#e6cdb6' : '#efe0cb'); if (L > 9 && who !== 'Sears') { strip(base, Math.max(gy(0), gy(L)) + .9, .12, '#d9b09a', 'tile', 3); if (h > 14 && h !== 15.4 && who !== 'AMC') xbox(F, -.4, E, h - 3.4, h - 3.1, d - .08, d - .02, '#a9694f'); }
    if (L > 34 && mat === 'flat' && who !== 'Sears') for (let k = 1; k < L / 12 - .5; k++) { const v = k * L / Math.round(L / 12); if (!holes.some(([s, e]) => v > s - 7.4 && v < e + 7.4)) xbox(F, v - .55, v + .55, base, h - .55, d - .45, d - .02, '#f2d9c8', 'tile', 3); }
  }
}
const _xs = {}; const board = (t, bg, fg, o) => _xs[t + bg] || (_xs[t + bg] = textSign(t, bg, fg, { w: 1024, h: 150, size: .82, ...o }));
function portal(F, s, e, D, who, h) {        // what frames each set of doors
  const y = D.lv * H1, m = (s + e) / 2, name = { Dillard: "Dillard's", AMC: '' }[who] ?? who, top = y + (D.lv ? UC - H1 : LC);
  if (who === 'Sears') return;      // js/sears.js
  if (D.main && D.lv) { foodFront(F, s, e); return; }
  if (D.main) {
    const W = (e - s) / 2 + 5.5, T = Math.max(h, y + 9.4) + 1.6; for (const g of [-1, 1]) { const a = m + g * ((e - s) / 2 + .3), b = m + g * W; xbox(F, Math.min(a, b), Math.max(a, b), y - .6, T, -2.6, 0, '#ffffff', 'tile', 5); block(2, F.poly(Math.min(a, b), Math.max(a, b), -2.6, 0)); }
    for (let k = 0; k < 3; k++) xbox(F, s - .4, e + .4, top + .1 + k * 1.15, top + 1.0 + k * 1.15, -2.3 + k * .55, 0, k % 2 ? '#e8cdb4' : '#ffffff', k % 2 ? 'flat' : 'tile', 4); const y1 = top + 3.4; if (T > y1) xbox(F, s - .4, e + .4, y1, T, -.9, 0, '#ffffff', 'tile', 5);
    mallLetters(F, s - 2.9, y + 3.1, 4.1, -2.64); SIGNAGE.push([F, s - 2.9, y + 5, 4.2, 5, [.3, .95, .95], .9, 'mall']);      // star and three lines of teal letters on the pier to the left of the doors, as photographed
  } else if (name) {
    const S = board(name, '#efe0cb', '#2f231d', { font: SERIF, weight: 600 }), w = Math.min(21, 11 + name.length * 1.2, (h - 1.1 - top - .95) * S.a), sy = Math.min(h - 1.1 - w / S.a, y + 6.3); xbox(F, m - w / 2 - .25, m + w / 2 + .25, sy - .2, sy + w / S.a + .2, -.62, -.3, '#efe0cb'); glow = neon = 1; panel(F, m - w / 2, m + w / 2, sy, sy + w / S.a, -.64, '#ffffff', 'sign', S.uv, 1); glow = neon = 0; SIGNAGE.push([F, m, sy + w / S.a / 2, w, w / S.a, [1, .86, .66], .8]);
    xbox(F, s - 1.6, e + 1.6, top + .05, top + .75, -3.6, -.3, '#f2d9c8', 'tile', 3); for (const u of [s - 1.1, e + 1.1]) { xbox(F, u - .4, u + .4, y - .4, top + .05, -3.5, -2.7, '#ffffff', 'tile', 3); block(2, F.poly(u - .4, u + .4, -3.5, -2.7)); } glow = 1.2; for (let u = s; u <= e; u += 2.4) flat(F, u - .25, u + .25, -2.1, -1.6, top + .03, '#fff2d6'); glow = 0;
  } else { xbox(F, s - 1, e + 1, top, top + .6, -1.6, -.3, '#e8cdb4'); for (const u of [s - .7, e + .7]) { xbox(F, u - .3, u + .3, y - .4, top, -1.5, -.3, '#ffffff', 'tile', 3); block(2, F.poly(u - .3, u + .3, -1.5, 0)); } }
}
const SIGNAGE = [];                          // lit signs outside: frame, middle, height, width, tall, color of the light they throw, how much
const inSite = (x, z) => inPoly(x, z, SITE);
function groundsPlan() {                      // where you can walk outside
  block(2, SITE, 1); const c = [-70, -60], out = OUTLINE.map(p => [p[0], p[1]]); block(2, out); // a small margin so shoulders don't pass through stone
  const n = out.length; for (let i = 0; i < n; i++) { const a = out[i], b = out[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L * .8, nz = -(b[0] - a[0]) / L * .8; block(2, [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]]); block(2, rect(a[0] - .8, a[0] + .8, a[1] - .8, a[1] + .8)); }
  for (const D of DOORS) { const a = D.w / 2 - D.o / 2, b = D.w / 2 + D.o / 2; block(2, D.F.poly(a + .1, b - .1, -1.4, 3), 1); } acrossPlan();
}
const CARCOL = ['#e9e9e6', '#c3c6c9', '#1b1c1f', '#7c1a1f', '#bfae86', '#2d4668', '#2f4d3b', '#8f9396', '#5a1f2b', '#d8cfb8', '#39506e', '#a7a9a8'];
function lots() {
  const paint = [], rows = [], posts = [], isles = []; const doorDist = (x, z) => Math.min(...DOORS.map(d => Math.hypot(d.F.ox - x, d.F.oz - z)));
  for (const lot of LOTS) {
    const t = lot.a * Math.PI / 180, ca = Math.cos(t), sa = Math.sin(t), L = p => [p[0] * ca + p[1] * sa, -p[0] * sa + p[1] * ca], W = (a, b) => [a * ca - b * sa, a * sa + b * ca], q = lot.p.map(L), a0 = Math.min(...q.map(p => p[0])), a1 = Math.max(...q.map(p => p[0])), b0 = Math.min(...q.map(p => p[1])), b1 = Math.max(...q.map(p => p[1])), M = 17.4, S = 5.3, P = 2.75; let r = 0;
    for (let b = b0 + .6; b < b1; b += M, r++) for (const [bb, dir] of [[b, 1], [b + M - S, -1]]) {
      let k = 0; for (let a = a0 + 1; a < a1 - P; a += P, k++) {
        const cor = [[a, bb], [a + P, bb], [a + P, bb + S], [a, bb + S]].map(p => W(...p)); if (!cor.every(p => inPoly(p[0], p[1], lot.p))) { k = 0; continue; }
        const c = W(a + P / 2, bb + S / 2); if (k % 19 === 0) { isles.push([W(a + P / 2, bb + S / 2), W(a + .3, bb), W(a + P - .3, bb), W(a + P - .3, bb + S), W(a + .3, bb + S)]); if (dir < 0 && r % 2 === 0) posts.push(c); continue; }
        paint.push([W(a, bb), W(a, bb + S), ca, sa]); const ds = doorDist(...c); if (rnd() < (.95 - ds / 150) * (TOUCH ? .55 : 1) + .02) { const nose = rnd() < .8 ? 1 : -1, an = Math.atan2(sa * 0 + -sa * dir * -nose, ca * dir * -nose); CARS.push({ x: c[0] + (rnd() - .5) * .3, z: c[1] + (rnd() - .5) * .3, a: Math.atan2(-sa * dir * -nose, ca * dir * -nose), t: rnd() < .52 ? 0 : rnd() < .55 ? 1 : 2, c: pick(CARCOL), d: ds }); const ai = W(a + P / 2, dir > 0 ? bb + S + 2.2 : bb - 2.2); if (ds < 95) OUTPTS.push(ai); }
      }
    }
  }
  return { paint, posts, isles };
}
function hexa(b, t) {                         // six-sided solid from a bottom and a top rectangle [x0,x1,z0,z1,y]
  const v = (r, i) => [r[i === 0 || i === 3 ? 0 : 1], r[4], r[i < 2 ? 2 : 3]], P = []; const q = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d); const B = [0, 1, 2, 3].map(i => v(b, i)), T = [0, 1, 2, 3].map(i => v(t, i));
  q(T[0], T[3], T[2], T[1]); q(B[0], T[0], T[1], B[1]); q(B[1], T[1], T[2], B[2]); q(B[2], T[2], T[3], B[3]); q(B[3], T[3], T[0], B[0]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
function carModels(bare) {                        // sedan, sport utility, pickup: nose toward +z. [paint, trim]
  const I = mat4(0, 0, 0), wheel = new THREE.CylinderGeometry(.33, .33, .22, 8), box = (x0, x1, y0, y1, z0, z1) => hexa([x0, x1, z0, z1, y0], [x0, x1, z0, z1, y1]);
  const trim = (L, wb, ry, glass, lampY, k = 1) => mergeGeo([...glass.map(g => [g, I, [.045, .06, .075]]), ...(bare ? [] : [-1, 1]).flatMap(s => [wb, -wb].map(z => [wheel, mat4(s * .8, .33 * k, z, 0, 0, Math.PI / 2, k, 1, k), [.02, .02, .022]])), ...[-1, 1].flatMap(s => [[box(s > 0 ? .5 : -.82, s > 0 ? .82 : -.5, lampY, lampY + .16, L - .06, L + .02), I, [.9, .88, .8]], [box(s > 0 ? .56 : -.84, s > 0 ? .84 : -.56, lampY + .04, lampY + .22, -L - .02, -L + .06), I, [.42, .02, .02]]]), [box(-.86, .86, .24, .44, L - .1, L + .04), I, [.1, .1, .105]], [box(-.86, .86, .24, .44, -L - .04, -L + .1), I, [.1, .1, .105]], [box(-.26, .26, .5, .64, -L - .035, -L), I, [.8, .8, .78]]]);
  const sedan = mergeGeo([[hexa([-.88, .88, -2.3, 2.3, .26], [-.88, .88, -2.28, 2.28, .7]), I], [hexa([-.88, .88, -2.28, 2.28, .7], [-.8, .8, -2.1, 1.95, .92]), I], [box(-.62, .62, 1.36, 1.41, -.95, .3), I]]), sg = hexa([-.79, .79, -1.75, 1.15, .9], [-.62, .62, -.98, .34, 1.37]);
  const suv = mergeGeo([[hexa([-.92, .92, -2.3, 2.3, .34], [-.92, .92, -2.28, 2.28, .84]), I], [hexa([-.92, .92, -2.28, 2.28, .84], [-.87, .87, -2.22, 2.1, 1.08]), I], [box(-.74, .74, 1.7, 1.77, -2.05, .55), I]]), ug = hexa([-.85, .85, -2.18, 1.12, 1.06], [-.74, .74, -2.05, .58, 1.71]);
  const pick2 = mergeGeo([[hexa([-.93, .93, -2.6, 2.6, .36], [-.93, .93, -2.58, 2.58, .86]), I], [hexa([-.93, .93, .55, 2.58, .86], [-.88, .88, .6, 2.42, 1.08]), I], [box(-.93, -.83, .86, 1.12, -2.58, -.5), I], [box(.83, .93, .86, 1.12, -2.58, -.5), I], [box(-.93, .93, .86, 1.12, -2.58, -2.48), I], [box(-.7, .7, 1.66, 1.72, -.32, .62), I]]), pg = hexa([-.84, .84, -.5, 1.3, 1.02], [-.7, .7, -.34, .66, 1.67]);
  return [[sedan, trim(2.3, 1.4, 0, [sg], .56)], [suv, trim(2.3, 1.42, 0, [ug], .66, 1.12)], [pick2, trim(2.6, 1.65, 0, [pg], .66, 1.12)]];
}
let carMeshes = [], movers = [];
const RING = [[-296, -62], [-246, -146], [-173, -266], [60, -266], [79, -262.6], [91, -254.6], [104, -248.2], [122, -244.2], [146, -240.4], [160, -235], [170, -226], [170, 66], [156, 108], [146, 148], [-222, 148], [-298, 90]];
function carShade() { const [c, g] = canvas(66, 126); g.fillStyle = '#1a110b'; const X = 11, Z = 13, N = 9; for (let i = 0; i < N; i++) { g.globalAlpha = .16; const e = i * 1.15; g.beginPath(); g.roundRect(X - 5 + e, Z - 5 + e, 66 - 2 * (X - 5 + e), 126 - 2 * (Z - 5 + e), 9); g.fill(); } return tex(c, false); }      // soft-edged, built from stacked rounded rectangles
const carPose = (x, z, a) => { const f = [Math.sin(a), Math.cos(a)], h = d => ground(x + f[0] * d, z + f[1] * d), p = Math.atan2(h(2) - h(-2), 4), s = Math.atan2(ground(x + f[1], z - f[0]) - ground(x - f[1], z + f[0]), 2); return new THREE.Matrix4().compose(new THREE.Vector3(x, ground(x, z), z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-p, a, s, 'YXZ')), new THREE.Vector3(1, 1, 1)); };
let parked = null; function sortCars(px, pz) {   // full models close by, plain shapes further off
  sortCars.at = [px, pz]; const n = [0, 0, 0]; let f = 0; for (const c of CARS) { if (c === PL.car || c.gone) continue; if (Math.hypot(c.x - px, c.z - pz) < (TOUCH ? 62 : 95)) { const i = n[c.t]++; for (const m of parked[c.t]) m.setMatrixAt(i, c.m); parked[c.t][0].setColorAt(i, c.k); } else { parked.far.setMatrixAt(f, c.m); parked.far.setColorAt(f++, c.k); } }
  parked.forEach((p, t) => p.forEach(m => { m.count = n[t]; m.instanceMatrix.needsUpdate = true; })); parked.forEach(p => { if (p[0].instanceColor) p[0].instanceColor.needsUpdate = true; }); parked.far.count = f; parked.far.instanceMatrix.needsUpdate = true; if (parked.far.instanceColor) parked.far.instanceColor.needsUpdate = true;
}
function placeCars(scene) {
  const models = carModels(), mk = (g, n) => { const m = new THREE.InstancedMesh(g, poolMat(new THREE.MeshLambertMaterial({ vertexColors: true })), n); m.frustumCulled = false; m.userData.where = 'out'; scene.add(m); return m; };
  CARS.forEach(c => { c.m = carPose(c.x, c.z, c.a); c.k = new THREE.Color(c.c); c.rank = rnd() * (Math.hypot(c.x - 49, c.z - 60) < 75 ? .62 : 1); /* moviegoers stay latest */ }); parked = models.map(([body, trim], t) => { const n = CARS.filter(c => c.t === t).length; return [mk(body, n), mk(trim, n)]; });
  parked.far = mk(mergeGeo([[hexa([-.9, .9, -2.3, 2.3, .26], [-.86, .86, -2.24, 2.2, .92]), mat4(0, 0, 0)], [hexa([-.8, .8, -1.75, 1.1, .92], [-.63, .63, -1, .35, 1.42]), mat4(0, 0, 0), [.06, .08, .095]], [new THREE.BoxGeometry(1.7, .3, 3.7), mat4(0, .14, 0), [.03, .03, .03]]]), CARS.length); sortCars(0, 0);
  { const g = new THREE.PlaneGeometry(3.3, 6.3); g.rotateX(-Math.PI / 2); const m = parked.shade = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: carShade(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), CARS.length); m.frustumCulled = false; m.userData.where = 'out'; scene.add(m); CARS.forEach((c, i) => { c.i = i; m.setMatrixAt(i, shadePose(c)); }); buildDrive(scene); }
  const len = RING.map((p, i) => { const q = RING[(i + 1) % RING.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), tot = len.reduce((a, b) => a + b); for (let i = 0; i < 7; i++) movers.push({ s: tot * i / 7 + rnd() * 40, v: 0, w: 6 + rnd() * 3, t: i % 3, c: pick(CARCOL) });
  models.forEach(([body, trim], t) => { const l = movers.filter(m => m.t === t); const b = mk(body, l.length), r = mk(trim, l.length); l.forEach((m, i) => { m.b = b; m.r = r; m.i = i; b.setColorAt(i, new THREE.Color(m.c)); }); }); movers.len = len; movers.tot = tot; roadTraffic(scene, models, mk);
}
function driveCars(dt) { driveTraffic(dt); if (Math.hypot(PL.x - sortCars.at[0], PL.z - sortCars.at[1]) > 14) sortCars(PL.x, PL.z); for (const m of movers) { let s = m.s % movers.tot, i = 0; while (s > movers.len[i]) { s -= movers.len[i]; i = (i + 1) % RING.length; } const p = RING[i], q = RING[(i + 1) % RING.length], u = s / movers.len[i], bx = p[0] + (q[0] - p[0]) * u, bz = p[1] + (q[1] - p[1]) * u, want = Math.atan2(q[0] - p[0], q[1] - p[1]); if (m.a === undefined) m.a = want; m.a += Math.atan2(Math.sin(want - m.a), Math.cos(want - m.a)) * Math.min(1, dt * 2); const S = Math.sin(m.a), K = Math.cos(m.a); let goal = 0, stop = false;
    for (const c of DRV.moved) { const dx = c.x - bx, dz = c.z - bz, f = dx * S + dz * K, w = dx * K - dz * S; if (f < -5.5 || f > 12 || Math.abs(w) > 2.8) continue; goal = w > 0 ? w - 2.8 : w + 2.8; if (f > 0 && f < 9.5 && Math.abs(w - (m.o || 0)) < 2.3) stop = true; }      // a car left on the road: pull out and go round it
    m.o = (m.o || 0) + Math.max(-1.5 * dt, Math.min(1.5 * dt, goal - (m.o || 0))); const x = bx + K * m.o, z = bz - S * m.o, ahead = (px, pz, far, wide) => { const dx = px - x, dz = pz - z, u = dx * S + dz * K; return u > 0 && u < far && Math.abs(dx * K - dz * S) < wide; }; let near = PL.lv === 2 && (PL.car ? ahead(PL.x, PL.z, 10.5, 3.1) : Math.hypot(PL.x - x - S * 4, PL.z - z - K * 4) < 8); if (stop) near = true; if (!near) for (const o of movers) { const g = (o.s - m.s + movers.tot * 2) % movers.tot; if (o !== m && g > 0 && g < 8.5) { near = true; break; } } m.v += ((near ? 0 : m.w) - m.v) * Math.min(1, dt * (near ? 3.5 : 1)); m.s += m.v * dt; m.x = x; m.z = z; const M = carPose(x, z, m.a); m.b.setMatrixAt(m.i, M); m.r.setMatrixAt(m.i, M); m.b.instanceMatrix.needsUpdate = m.r.instanceMatrix.needsUpdate = true; } }

function paintGround(isles) {                 // half-metre picture of the site: asphalt, walks, desert
  const [c, g] = canvas(OUT.w, OUT.h), k = 1 / OC, path = (g, p, dx = 0, dz = 0) => { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo']((q[0] + dx - OX) * k, (q[1] + dz - OZ) * k)); g.closePath(); }; const poly = p => path(g, p);
  g.fillStyle = '#9c8060'; g.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 4700; i++) { g.fillStyle = pick(['rgba(140,112,78,.35)', 'rgba(178,150,112,.4)', 'rgba(120,118,74,.35)']); g.beginPath(); g.ellipse(rnd() * c.width, rnd() * c.height, 2 + rnd() * 9, 1 + rnd() * 5, rnd() * 3, 0, 7); g.fill(); }
  shrubDots(g, c.width, c.height, 2900, k); g.lineJoin = 'round'; poly(SITE); g.fillStyle = '#74706b'; g.fill(); g.strokeStyle = '#cbb79c'; g.lineWidth = 5; g.stroke();
  for (const l of LOTS) { poly(l.p); g.fillStyle = '#827d77'; g.fill(); } g.strokeStyle = '#d9b23e'; g.lineWidth = 1; g.setLineDash([14, 18]); poly(RING); g.stroke(); g.setLineDash([]);
  poly(OUTLINE); g.strokeStyle = '#d3b8a0'; g.lineWidth = 18; g.stroke(); g.strokeStyle = 'rgba(150,104,82,.35)'; g.lineWidth = 7; g.stroke(); for (const D of DOORS) { path(g, D.F.poly(-4, D.w + 4, 0, 10)); g.fillStyle = '#d8b9a2'; g.fill(); }
  paintAcross(g, OX, OZ, k, true); for (const s of isles) { path(g, s.slice(1)); g.fillStyle = '#a98f6c'; g.fill(); g.strokeStyle = '#d8cfbf'; g.lineWidth = .9; g.stroke(); }
  g.globalCompositeOperation = 'destination-out'; path(g, OUTLINE); g.fill(); g.globalCompositeOperation = 'source-over'; return c;
}
function groundMesh(scene, isles) {
  const p = [], nx = OW / NODE, nz = OH / NODE; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = OX + i * NODE, z = OZ + j * NODE; if (!covered(x + 1, z + 1)) continue; const v = (a, b) => [x + a * NODE, hill(x + a * NODE, z + b * NODE) - .012, z + b * NODE]; for (const q of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) p.push(...v(...q)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const [nc, ng] = canvas(256, 256); ng.fillStyle = '#e6e6e6'; ng.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { ng.fillStyle = rnd() < .5 ? 'rgba(70,70,70,.28)' : 'rgba(255,255,255,.3)'; ng.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 2); }
  const pt = new THREE.CanvasTexture(paintGround(isles)); pt.colorSpace = THREE.SRGBColorSpace; pt.flipY = false; pt.anisotropy = 4;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uP: { value: pt }, uN: { value: tex(nc) }, uB: { value: new THREE.Vector4(OX, OZ, OW, OH) }, ...OUTSIDE(), uShade: LIT.shade, uHz: LIT.hz }, vertexShader: `varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: `varying vec3 vP;uniform sampler2D uP,uN,uShade;uniform vec4 uB;uniform vec3 uSun,uS,uA,uHz;${POOLFN}void main(){vec4 p=texture2D(uP,(vP.xz-uB.xy)/uB.zw);if(p.a<.5)discard;float n=texture2D(uN,vP.xz/2.6).g*.75+texture2D(uN,vP.xz/17.).g*.45;float sh=texture2D(uShade,(vP.xz-uB.xy)/uB.zw).a;vec3 L=uA+uS*uSun.y*(1.-sh*.96);if(uNight>.004)L+=poolAt(vP,vec3(0.,1.,0.));vec3 c=p.rgb*n*vec3(1.19,1.12,.97)*L;float d=distance(vP,cameraPosition);c=mix(c,uHz,smoothstep(120.,1650.,d)*.8);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); m.userData.where = 'out'; m.name = 'ground'; m.matrixAutoUpdate = false; scene.add(m);
}
const noise1 = (x, s) => { const i = Math.floor(x), f = x - i, h = n => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }, u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; }, fbm = (x, s) => noise1(x, s) * .5 + noise1(x * 2.1, s + 1) * .27 + noise1(x * 4.3, s + 2) * .15 + noise1(x * 9, s + 3) * .08;
let far = null;
function horizon(scene) {                     // sky, with the skyline from around.js inside it
  far = new THREE.Group(); far.userData.where = 'far'; const sky = new THREE.Mesh(new THREE.SphereGeometry(470, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, extensions: { derivatives: true }, uniforms: SKYU, vertexShader: `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec3 vD;uniform vec3 uSun,uMoon,uZen,uMid,uHor,uGlow,uBelt,uCl,uCd,uHz,uDisc,uCity;uniform float uStar,uMoonK,uT;uniform mat3 uRot;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec2 dh=normalize(d.xz+1e-5);float az=dot(dh,normalize(uSun.xz+1e-5)),w=az*.5+.5;
vec3 c=mix(uHor,uMid,smoothstep(0.,.32,y));c=mix(c,uZen,smoothstep(.25,1.,y));
c+=uGlow*(w*w*w*exp(-y*6.)+.22*w*exp(-y*15.));c+=uBelt*(1.-smoothstep(-.9,.2,az))*smoothstep(.0,.08,y)*(1.-smoothstep(.1,.34,y));
c+=uCity*exp(-y*6.5)*(.3+.7*pow(max(0.,dot(dh,vec2(.42,.9075))),1.4));
if(uStar>.01){vec3 p=uRot*d*95.,i=floor(p);float k=h3(i);if(k>.955){vec3 f=p-i-.5-(vec3(h3(i+1.3),h3(i+2.7),h3(i+4.1))-.5)*.6;float b=pow(h3(i+7.),5.),r=max(.05+.06*b,length(fwidth(p))*.75);c+=mix(vec3(1.,.84,.66),vec3(.74,.86,1.),h3(i+3.))*(1.-smoothstep(0.,r,length(f)))*(.3+b*1.9)*uStar*smoothstep(.01,.3,y)*(.8+.2*sin(uT*(2.+k*40.)+k*99.));}}
float s=max(dot(d,uSun),0.),sa=length(d-uSun);c+=uDisc*(pow(s,9.)*.2+pow(s,420.)*2.1+(1.-smoothstep(.02,.026,sa))*2.4);
float ma=length(d-uMoon);if(ma<.6){vec3 r=normalize(cross(vec3(0.,1.,0.),uMoon)),q=cross(uMoon,r);vec2 mp=vec2(dot(d,r),dot(d,q))/.0195;float disc=1.-smoothstep(.95,1.03,length(mp)),mare=n(mp*1.7+4.)*.6+n(mp*3.9+9.)*.4;c=mix(c,vec3(1.,.95,.84)*(1.15-.55*smoothstep(.42,.72,mare)),disc*uMoonK);c+=vec3(.5,.56,.68)*(exp(-ma*22.)*.16+exp(-ma*5.)*.022)*uMoonK*uStar;}
vec2 q=d.xz/(d.y+.16)*1.5+vec2(uT*.0045,uT*.0014);float k=n(q)*.5+n(q*2.3)*.3+n(q*5.1)*.2;vec3 cl=mix(uCd,uCl,clamp(w*w*1.15,0.,1.))+vec3(.1,.115,.15)*exp(-ma*3.2)*uMoonK*uStar;c=mix(c,cl,smoothstep(.56,.86,k)*.62*smoothstep(.02,.2,d.y));
if(d.y<0.)c=mix(uHor*.95+uGlow*.2*w*w*w,uHz*vec3(.74,.72,.7),smoothstep(0.,.12,-d.y));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); sky.renderOrder = -10; far.add(sky);
  sky.scale.setScalar(SKYR); skyline(far); scene.add(far);
}
function outdoors(scene) {
  groundsPlan(); const { paint, posts, isles } = lots(); lvl = 2; posts.push([1, 66.6], [66, 65], [-132, -30.5], [-60, 83]); { const c = isles.map(i => i[0]).sort((a, b) => Math.hypot(a[0] - 37, a[1] - 82) - Math.hypot(b[0] - 37, b[1] - 82))[0]; if (!posts.includes(c)) posts.push(c); } acrossCars(posts); moreLamps(posts); roadLamps(posts); lvl = 2;
  // stall lines
  glow = 1; for (const [p, q, ca, sa] of paint) { const w = .055, a = (r, s) => { const x = r[0] + ca * w * s, z = r[1] + sa * w * s; return [x, ground(x, z) + .012, z]; }; quad('line', a(p, -1), a(p, 1), a(q, 1), a(q, -1), '#d9d5cc'); }
  for (const D of DOORS) if (D.w > 5) for (let k = 0; k < 7; k++) { const u = D.w / 2 - 3 + k, r = D.F.poly(u - .28, u + .28, 10.6, 15), y = p => [p[0], ground(...p) + .014, p[1]]; if (r.every(p => inSite(...p))) quad('line', ...r.map(y), '#e6e2d8'); } glow = 0;
  const bare = walk[2].slice(); for (const c of CARS) { const k = CARKIND[c.t]; block(2, carBox(c.x, c.z, c.a, k[1] + .05, k[2] + .02)); } const full = walk[2].slice();
  // islands: lamps, palms, yucca
  isles.forEach(([c], i) => { const y = ground(...c); if (i % 5 === 0 && !posts.includes(c)) { palm(c[0], c[1], y - .3, 1.55); block(2, rect(c[0] - .5, c[0] + .5, c[1] - .5, c[1] + .5)); } else if (i % 2 && !posts.includes(c)) yucca(c[0], c[1], y); }); lotLamps(posts);
  for (const [x, z] of posts) { const y = ground(x, z); cyl(x, z, y, y + .8, .3, .3, 10, '#cfc6b6'); cyl(x, z, y + .8, y + 9.5, .09, .07, 6, '#6b6660', { cap: false }); wbox(x - 1.5, x + 1.5, y + 9.4, y + 9.52, z - .05, z + .05, '#6b6660'); for (const g of [-1, 1]) wbox(x + g * 1.5 - .4, x + g * 1.5 + .4, y + 9.25, y + 9.45, z - .22, z + .22, '#59554f', { bot: true }); block(2, rect(x - .5, x + .5, z - .5, z + .5)); }
  forecourts(scene); searsOutside(); lvl = 2;
  // the walk along the building: planters, benches, bins beside the doors
  for (const D of DOORS) { const F = D.F, a = -3.4, b = D.w + 3.4; for (const u of [a, b]) for (const d of [6.4]) { const [x, z] = F.P(u, d), y = ground(x, z); if (!canStand(2, x, z)) continue; cyl(x, z, y - .2, y + .62, .95, 1.05, 12, '#e2cdb8'); cyl(x, z, y + .6, y + .63, .95, .95, 12, '#5c4331'); shrub(x, z, y + .5, .8); if (D.main && !(D.lv === 0 && u === b)) palm(x, z, y, 1.7); block(2, rect(x - 1.1, x + 1.1, z - 1.1, z + 1.1)); } if (D.w > 5) { const [x, z] = F.P(D.w + 6.5, 3); if (canStand(2, x, z)) bench(x, z, 2, Math.atan2(-F.nx, -F.nz)); const [p, q] = F.P(-5.6, 2.6); if (canStand(2, p, q)) { urnBin(p, q, 2); } } }
  lvl = 2; for (let i = 0; i < SITE.length; i++) { const a = SITE[i], b = SITE[(i + 1) % SITE.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let u = 6; u < L - 4; u += 9.5) { const x = a[0] + (b[0] - a[0]) * u / L, z = a[1] + (b[1] - a[1]) * u / L, m = [x + (-60 - x) * -.035, z + (-50 - z) * -.035], y = ground(...m); if (m[0] > 60 && m[1] < -196) continue; if (rnd() < .3) palm(m[0], m[1], y - .3, 1.8); else if (rnd() < .6) yucca(m[0], m[1], y); else shrub(m[0], m[1], y, 1.1); } }
  BASE2 = walk[2].slice(); for (let i = 0; i < BASE2.length; i++) if (bare[i] && !full[i]) BASE2[i] = 1; SOLID = new Uint8Array(BASE2.length); fillPoly(OUTLINE.map(p => [p[0], p[1]]), i => { SOLID[i] = 1; }, OUT); acrossSolid();
  acrossWorld(); neighbours(); landMesh(scene); crowd(scene); lvl = 2;
  { const S = board('AMC Sunland Park 6', '#5b1f2a', '#fdf1d8', { weight: 700, size: .7 }), y = 12.6; { const G = Frame(56, 60.62, 0, -1), w = 20; xbox(G, -.2, w + .2, y - .2, y + w / S.a + .2, -.3, .2, '#5b1f2a'); glow = 1.05; panel(G, 0, w, y, y + w / S.a, -.32, '#ffffff', 'sign', S.uv, 1); glow = 0; SIGNAGE.push([G, w / 2, y + w / S.a / 2, w, w / S.a, [1, .5, .42], .7]); } }
  DOORS.forEach(D => { const y = D.lv * H1, H = D.lv ? UC - H1 : LC, g = new THREE.PlaneGeometry(D.w, H), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#8d7258', side: THREE.DoubleSide })), c = D.F.P(D.w / 2, -.7); m.position.set(c[0], y + H / 2, c[1]); m.rotation.y = Math.atan2(D.F.nx, D.F.nz); m.userData.where = 'fill'; m.userData.door = D; scene.add(m); });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.3), new THREE.MeshBasicMaterial({ color: '#8d7258', side: THREE.DoubleSide })), c = TOYF.P(32.2, .5); m.position.set(c[0], TOYY + 1.65, c[1]); m.rotation.y = Math.atan2(TOYF.nx, TOYF.nz); Object.assign(m.userData, { where: 'fill', toy: 1, door: TDOOR }); scene.add(m); }
  shellWalls(); wallPacks(); roadSign(174.4, 69.5, -.62); roadSign(-213, -205, .75); horizon(scene); groundMesh(scene, isles); placeCars(scene); nightlife(scene);
}
function yucca(x, z, y) { for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, L = .5 + rnd() * .45, up = .5 + rnd() * .8, dx = Math.cos(a), dz = Math.sin(a), w = .035; quad('flat', [x - dz * w, y, z + dx * w], [x + dz * w, y, z - dx * w], [x + dx * L * Math.cos(up), y + L * Math.sin(up) + .1, z + dz * L * Math.cos(up)], [x + dx * L * Math.cos(up), y + L * Math.sin(up) + .1, z + dz * L * Math.cos(up)], pick(['#7d8f5e', '#8b9a68', '#66794c']), undefined, .75 + rnd() * .5); } }
// what is worth drawing from where you stand
function cullViews(px, pz) {
  const outside = PL.lv === 2 && started, shop = PL.lv === 3 && started, q = TU([px, pz]), td = Math.hypot(q[0] - 32.2, q[1]), sees = shop && (td < 30 || q[0] > 27.5 && q[0] < 37), near = Math.min(...DOORS.map(d => { const c = d.F.P(d.w / 2, 0); return Math.hypot(c[0] - px, c[1] - pz); }));
  for (const m of scene.children) { const w = m.userData.where; if (!w) continue; if (w === 'toys') { m.visible = shop || outside && td < 105 && q[1] < 4; continue; } if (w === 'doors') { m.visible = shop || outside && td < 120; continue; } if (m.userData.toy) { m.visible = outside && td >= 105; continue; } if (shop) { m.visible = sees && (w === 'out' || w === 'far'); continue; } if (w === 'fill') { const c = m.position; m.visible = outside && Math.hypot(c.x - px, c.z - pz) > 46; continue; } m.visible = m.isInstancedMesh ? outside || near < 30 : w === 'out' || w === 'far' ? outside || near < 48 : w === 'roof' ? true : !outside || (near < 48 && (!m.geometry.boundingSphere || m.geometry.boundingSphere.center.distanceTo(cam.position) - m.geometry.boundingSphere.radius < 60)); }
  if (far) far.position.set(cam.position.x, outside || shop ? cam.position.y - 1.7 : PL.lv * H1, cam.position.z); return outside || shop;
}
