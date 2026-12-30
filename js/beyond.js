// The land round the mall, closer up: lots and planting round the neighbours, what is on their roofs, apartments, warehouses by the tracks,
// the desert's own plants, a freight train along Doniphan Drive, and Juárez up its hillsides by day.
// The buildings themselves and the roads are in js/around.js. How a lot is laid out, what grows where and the warehouses are guesses.
const ownDice = f => { const k = _s; _s = 4711; try { return f(); } finally { _s = k; } };      // chance of its own, so nothing laid out elsewhere shifts
const turnBy = (o, u, v) => { const c = Math.cos(o.a), s = Math.sin(o.a); return [o.x + u * c - v * s, o.z + u * s + v * c]; }, boxOf = (o, m = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => turnBy(o, u * (o.w / 2 + m), v * (o.d / 2 + m)));
const inBox = (o, x, z, m = 0) => { const a = x - o.x, b = z - o.z, c = Math.cos(o.a), s = Math.sin(o.a); return Math.abs(a * c + b * s) < o.w / 2 + m && Math.abs(b * c - a * s) < o.d / 2 + m; };
const deg6 = d => (d - 6) * Math.PI / 180;

// ---- lots: middle, turn, width, depth. Stalls run round the edge, planted corners, a way through in the middle of each side ----------------------------
const PADS = [
  { x: -200, z: -274, a: deg6(-45), w: 76, d: 62 }, { x: -339, z: -158, a: deg6(-42), w: 114, d: 60 }, { x: -93, z: -354, a: deg6(-21), w: 100, d: 70 }, { x: -18, z: -361, a: 0, w: 74, d: 58 },      // the restaurants and shops on the mall's side of Sunland Park Drive
  { x: -150, z: -467, a: deg6(-22), w: 58, d: 46 }, { x: 100, z: -583, a: deg6(-50), w: 72, d: 60 }, { x: 551, z: -414, a: deg6(48), w: 146, d: 126 }, { x: 755, z: -213, a: deg6(66), w: 140, d: 88 }, { x: 523, z: -10, a: deg6(0), w: 88, d: 82 },
  { x: -715, z: 229, a: deg6(-26), w: 150, d: 62, pool: 1 }, { x: -1056, z: 210, a: deg6(-8), w: 88, d: 54, pool: 1 }, { x: -704, z: 19, a: deg6(-40), w: 66, d: 56 }, { x: -566, z: 116, a: deg6(48), w: 74, d: 58, gas: 1 },
];
const FLATS = { x: 373, z: -63, a: deg6(4), w: 164, d: 158, home: 1 };      // the apartments between Mesa Hills Drive and the pond
const SHEDS = [[.30, 58, 46, 20], [.345, 62, 30, 24], [.385, 56, 56, 22], [.44, 60, 36, 26], [.49, 58, 60, 20], [.535, 62, 28, 22], [.58, 58, 48, 24]];      // warehouses up from the tracks: how far along Doniphan, how far back, width, depth
const RAIL = pathOf(offLine0(ROADS.don, -26));
function offLine0(l, o) { return l.map((q, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] - (b[1] - a[1]) / L * o, q[1] + (b[0] - a[0]) / L * o]; }); }
const offRoads = (x, z, m = 0) => polyDist(ROADS.sun, x, z) > 18 + m && polyDist(ROADS.mesa, x, z) > 18 + m && polyDist(ROADS.i10, x, z) > 50 + m && polyDist(ROADS.don, x, z) > 13 + m && STREETS.every(s => polyDist(s, x, z) > 7 + m) && DRIVEWAYS.every(s => polyDist(s, x, z) > 6.5 + m);
const nearSite = (x, z, m) => inPoly(x, z, SITE) || polyDist([...SITE, SITE[0]], x, z) < m, onToys = (x, z) => x > 40 && x < OX + OW + 6 && z < -180 && z > OZ - 6;      // the mall's own ground, and the block across Mesa Hills that is drawn up close
const padClear = (x, z, m) => !nearSite(x, z, m) && !onToys(x, z) && offRoads(x, z, m - 2) && !FOOT.some(f => inBox(f, x, z, m));
const stallsOf = o => o.stalls || (o.stalls = (() => {      // [middle, which way the nose points] round the edge
  const L = [], add = (u, v, a) => { const p = turnBy(o, u, v); if (padClear(...p, 4)) L.push([...p, a + o.a]); };
  if (o.home) { for (const v of [-62, -4.5 - 24, 26.5, 66]) for (let u = -74; u <= 74; u += 2.8) if (Math.abs(u) > 5) add(u, v, 0); return L; }
  for (const g of [-1, 1]) { for (let u = -o.w / 2 + 8; u <= o.w / 2 - 8; u += 2.8) if (Math.abs(u - o.w * .12) > 4.6) add(u, g * (o.d / 2 - 2.8), 0); for (let v = -o.d / 2 + 8; v <= o.d / 2 - 8; v += 2.8) if (Math.abs(v) > 4.6) add(g * (o.w / 2 - 2.8), v, Math.PI / 2); } return L;
})());
const cornersOf = o => o.home ? [-1, 1].flatMap(g => [-55, 0, 55].map(v => turnBy(o, g * 78, v))) : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => turnBy(o, a * (o.w / 2 - 3.4), b * (o.d / 2 - 3.4)));
function paintPads(g, { path, fill, line }) {
  const poly = (o, m, c) => fill(boxOf(o, m), c), dot = (p, r, c) => fill(Array.from({ length: 12 }, (_, i) => [p[0] + Math.cos(i * .524) * r, p[1] + Math.sin(i * .524) * r]), c);
  for (const o of [...PADS, FLATS]) {
    poly(o, .7, '#cbbda6'); poly(o, 0, o.home ? '#7a756f' : '#77726c'); for (const f of FOOT) if (inBox(o, f.x, f.z) && f.w < o.w) { if (o.home) { poly(f, 5.2, '#cbbda6'); poly(f, 4.8, '#8a8d58'); } poly(f, 1.9, '#cdc2b0'); }
    for (const [x, z, a] of stallsOf(o)) { const q = { x, z, a: a, w: 2.8, d: 5.2 }; line([turnBy(q, -1.4, -2.6), turnBy(q, -1.4, 2.6)], .22, 'rgba(232,227,214,.85)'); }
    for (const p of cornersOf(o)) { dot(p, 3.1, '#d3c5ad'); dot(p, 2.7, '#a98a5e'); }
    if (o.home || o.pool) { const p = poolOf(o); poly({ ...p, w: p.w + 9, d: p.d + 8 }, 0, '#d9cdb8'); poly(p, .5, '#f1ece0'); poly(p, 0, '#3f9fb4'); }
  }
  for (const w of shedPlaces()) { poly({ ...w, w: w.w + 26, d: w.d + 24 }, 0, '#a08e74'); poly({ ...w, w: w.w + 10, d: w.d + 9 }, 0, '#8d857a'); }
}
const poolOf = o => { const [x, z] = turnBy(o, o.home ? 0 : -o.w * .2, o.home ? 1 : -(o.d / 2 - 14.5)); return { x, z, a: o.a, w: o.home ? 15 : 11, d: o.home ? 7.5 : 5 }; };
const shedPlaces = () => { const P = WAY.don || (WAY.don = pathOf(ROADS.don)); return SHEDS.map(([t, o, w, d]) => { const [x, z, dx, dz] = onPath(P, P.L * t), g = -1; return { x: x - dz * o * g, z: z + dx * o * g, a: Math.atan2(dz, dx), w, d }; }); };

// ---- the corner of Sunland Park Drive and Mesa Hills Drive ------------------------------------------------------------------------------------------------
const CORNER = (() => { const s = ROADS.sun, m = ROADS.mesa; let b = [1e9]; for (let i = 0; i < s.length - 1; i++) for (let k = 0; k <= 40; k++) { const x = s[i][0] + (s[i + 1][0] - s[i][0]) * k / 40, z = s[i][1] + (s[i + 1][1] - s[i][1]) * k / 40, d = polyDist(m, x, z), L = Math.hypot(s[i + 1][0] - s[i][0], s[i + 1][1] - s[i][1]); if (d < b[0]) b = [d, x, z, (s[i + 1][0] - s[i][0]) / L, (s[i + 1][1] - s[i][1]) / L]; } let [, x, z, ex, ez] = b; if (ex < 0) { ex = -ex; ez = -ez; } return { x, z, a: Math.atan2(ez, ex) }; })();
function paintCorner(g, { fill, line }) {      // crosswalks and stop lines, and the median cut through
  const o = CORNER, at = (u, v) => turnBy(o, u, v), m = [...ROADS.mesa], side = [-1, 1].map(s => { let b = null; for (const P of [WAY.mesa]) for (let q = 0; q < P.L; q += 1.5) { const [x, z] = onPath(P, q), c = Math.cos(o.a), n = Math.sin(o.a), v = (z - o.z) * c - (x - o.x) * n; if (Math.abs(v - s * 24) < 1.2 && Math.hypot(x - o.x, z - o.z) < 60) b = [x, z, ...onPath(P, q).slice(2)]; } return b; });
  fill([at(-19, -13), at(19, -13), at(19, 13), at(-19, 13)], '#75706a'); const bars = (p, dx, dz, half) => { for (let q = -half; q <= half; q += 1.5) line([[p[0] - dz * q - dx * 1.4, p[1] + dx * q - dz * 1.4], [p[0] - dz * q + dx * 1.4, p[1] + dx * q + dz * 1.4]], .6, '#ded9ce'); };
  for (const s of [-1, 1]) { const p = at(s * 23, 0); bars(p, Math.cos(o.a), Math.sin(o.a), 12.5); line([at(s * 27, s * 1.2), at(s * 27, s * 12.6)], .6, '#ded9ce'); } for (const p of side) if (p) bars(p, p[2], p[3], 13);
}
function signals() {
  const o = CORNER; for (const [gu, gv, along] of [[1, 1, 0], [-1, -1, 0], [1, -1, 1], [-1, 1, 1]]) {
    const [x, z] = turnBy(o, gu * 20.5, gv * 16.8), y = land(x, z), to = along ? turnBy(o, gu * 9, gv * 16.8) : turnBy(o, gu * 20.5, gv * 4.5), top = y + 6.7, L = Math.hypot(to[0] - x, to[1] - z), dx = (to[0] - x) / L, dz = (to[1] - z) / L, c = '#8b8e90';
    cyl(x, z, y - .5, y + 9.2, .19, .13, 7, c, { cap: false }); beam([x, top - .35, z], [to[0], top + .15, to[1]], .2, c); LAMPS.push([x + dx * 2.2, y + 9.1, z + dz * 2.2, SODIUM, 1.9, rnd(), 2]); beam([x, y + 9.1, z], [x + dx * 2.4, y + 9.3, z + dz * 2.4], .11, c);
    for (const q of [.55, .97]) { const F = Frame(x + dx * L * q, z + dz * L * q, -dz, dx); for (const s of [F]) { xbox(s, -.2, .2, top - 1.15, top + .05, -.18, .18, '#c79a2c'); for (const g of [-1, 1]) [['#5a1f1b', .85], ['#6b5417', .47], ['#3d9c62', .09]].forEach(([k, h]) => { glow = 1; panel(s, -.12, .12, top - 1.1 + h, top - .86 + h, g * .19, k); glow = 0; }); } }
  }
}

// ---- what stands on and beside the buildings ----------------------------------------------------------------------------------------------------------------
const footing = f => { const P = boxOf(f).map(p => land(...p)); return Math.max(...P); }, frameOf = f => Frame(f.x, f.z, Math.sin(f.a), -Math.cos(f.a));
function hipRoof(f, rise, col, over = 1.3) {
  const F = frameOf(f), y = footing(f) + f.h + .22, w = f.w / 2 + over, d = f.d / 2 + over, r = Math.max(.5, w - d), long = w >= d, A = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => V(F, u, y, v)), R = long ? [V(F, -r, y + rise, 0), V(F, r, y + rise, 0)] : [V(F, 0, y + rise, -Math.max(.5, d - w)), V(F, 0, y + rise, Math.max(.5, d - w))], c = hazy(col, f.x, f.z);
  if (long) { quad('flat', A[0], A[1], R[1], R[0], c); quad('flat', A[1], A[2], R[1], R[1], c); quad('flat', A[2], A[3], R[0], R[1], c); quad('flat', A[3], A[0], R[0], R[0], c); } else { quad('flat', A[0], A[1], R[0], R[0], c); quad('flat', A[1], A[2], R[1], R[0], c); quad('flat', A[2], A[3], R[1], R[1], c); quad('flat', A[3], A[0], R[0], R[1], c); }
}
function endWindows(f, n = 4) { const F = Frame(f.x, f.z, Math.cos(f.a), Math.sin(f.a)), y = footing(f); glow = 1; for (const g of [-1, 1]) for (let k = 0; k < n; k++) { const u = -f.d * .42 + f.d * .84 * (k + .5) / n; pane = 1 + rnd() * 200 | 0; panel(F, u - f.d * .3 / n, u + f.d * .3 / n, y + .9, y + 2.5, g * (f.w / 2 + .05), hazy('#4a5a62', f.x, f.z)); } glow = pane = 0; }
function roofGear(f) {                          // air handlers and hatches, and the parapet's shadow side
  const F = frameOf(f), y = footing(f) + f.h + .2, n = Math.min(14, Math.max(2, f.w * f.d / 420 | 0)); for (let i = 0; i < n; i++) { const u = (rnd() - .5) * (f.w - 9), v = (rnd() - .5) * (f.d - 8), w = 1 + rnd() * 1.3, c = hazy(pick(['#b9b8b2', '#a7a8a6', '#cac6bb']), f.x, f.z); xbox(F, u - w, u + w, y, y + 1 + rnd() * .8, v - .9, v + .9, c); if (rnd() < .5) beam(V(F, u + w, y + .3, v), V(F, Math.min(f.w / 2 - 1, u + w + 3 + rnd() * 4), y + .3, v), .3, c); }
}
function entrance(f, col, trim) {              // a porch over the doors on both long sides, with a gable
  const y = footing(f), c = hazy(col, f.x, f.z), t = hazy(trim, f.x, f.z); for (const g of [-1, 1]) { const F = Frame(...turnBy(f, 0, g * f.d / 2), Math.sin(f.a) * g, -Math.cos(f.a) * g); for (const u of [-3.1, 3.1]) xbox(F, u - .35, u + .35, y - 1, y + 3.2, -3.4, -2.7, t); xbox(F, -3.8, 3.8, y + 3.2, y + 3.7, -3.7, 0, t); const a = V(F, -4.1, y + 3.7, -3.9), b = V(F, 4.1, y + 3.7, -3.9), p = V(F, 0, y + 6, -3.9), a2 = V(F, -4.1, y + 3.7, 1), b2 = V(F, 4.1, y + 3.7, 1), q = V(F, 0, y + 6, 1); quad('flat', a, b, p, p, t); quad('flat', a, a2, q, p, c); quad('flat', b, b2, q, p, c); }
}
function balconies(f) {
  const y = footing(f), n = Math.round(f.w / 9), w = c => hazy(c, f.x, f.z); for (const g of [-1, 1]) { const F = Frame(...turnBy(f, 0, g * f.d / 2), Math.sin(f.a) * g, -Math.cos(f.a) * g); for (let k = 0; k < n; k++) { const u = -f.w / 2 + (k + .5) * f.w / n; for (const h of [0, 3.1]) { xbox(F, u - 1.9, u + 1.9, y + h - (h ? .15 : .6), y + h + .1, -1.7, -.2, w('#cdbca2')); xbox(F, u - 1.9, u + 1.9, y + h + .1, y + h + 1, -1.7, -1.6, w('#a98a6d')); glow = 1; pane = 1 + rnd() * 250 | 0; panel(F, u - 1, u + 1, y + h + .1, y + h + 2.3, -.31, w('#47545b')); glow = pane = 0; } for (const s of [-1.9, 1.9]) xbox(F, u + s - .12, u + s + .12, y, y + 6, -1.7, -1.5, w('#e9dcc6')); xbox(F, u - 2.2, u + 2.2, y + 5.9, y + 6.15, -2, 0, w('#a5694e')); } }
  hipRoof(f, 2.6, '#a86c50', 1);
}
const YARD = { cars: [], trees: [], posts: [] };
function beyondBuilt() {
  lvl = 2; const at = (x, z) => FOOT.filter(f => Math.hypot(f.x - x, f.z - z) < 3)[0];
  // the restaurants: tiled hips, and a porch where no sign hangs. FOOT holds those twice, once for each front
  for (const [x, z, roof, rise, trim] of [[-200, -274, '#a45f41', 4.2], [-326, -173, '#6d4a3b', 4.4], [-107, -349, '#b0704f', 3.8, '#e2cbab'], [-351, -142, '#8f7358', 3.6, '#dcc6a6']]) { const f = at(x, z); if (!f) continue; hipRoof(f, rise, roof); if (trim) entrance(f, roof, trim); endWindows(f); }
  for (const [x, z] of [[-76, -382], [-14, -365]]) { const f = at(x, z); if (f) { endWindows(f, 3); roofGear(f); } }
  const seen = new Set(); for (const f of FOOT) { const k = f.x.toFixed() + f.z.toFixed(); if (seen.has(k)) continue; seen.add(k); if (f.big || f.w * f.d > 500 && inBox(FLATS, f.x, f.z) === false && f.h < 8 && !PADS.slice(0, 4).some(p => inBox(p, f.x, f.z))) roofGear(f); if (inBox(FLATS, f.x, f.z) && f.w > 40) balconies(f); }
  for (const w of shedPlaces()) { block3(w.x, w.z, w.a * 180 / Math.PI + 6, w.w, w.d, 5.6 + rnd() * 1.6, pick(['#c9c6be', '#b9b4a6', '#a9b0b0', '#cbb79a']), { roof: pick(['#d6d3ca', '#b8bdbd', '#c7a288']), parapet: .4 }); }
  // stalls, planted corners, lamp posts
  for (const o of [...PADS, FLATS]) { for (const s of stallsOf(o)) if (rnd() < (o.home ? .5 : .55)) YARD.cars.push([s[0], s[1], s[2] + (rnd() < .5 ? Math.PI : 0)]); for (const p of cornersOf(o)) if (padClear(...p, 3)) { YARD.trees.push([...p, .62 + rnd() * .3]); if (rnd() < .6) YARD.posts.push([p[0] + 1.6, p[1] + 1.6]); } }
  for (const f of FOOT) if (inBox(FLATS, f.x, f.z) && f.w > 40) for (const g of [-1, 1]) for (const u of [-.62, 0, .62]) YARD.trees.push([...turnBy(f, u * f.w / 2 + 3, g * (f.d / 2 + 3.6)), .45 + rnd() * .35]);
  for (const p of PLAZAS) { const xs = p.map(q => q[0]), zs = p.map(q => q[1]); for (let x = Math.min(...xs) + 14; x < Math.max(...xs); x += 38) for (let z = Math.min(...zs) + 14; z < Math.max(...zs); z += 38) if (inPoly(x, z, p)) { lotPost(x, z); if (rnd() < .7 && inPoly(x + 8.5, z + 19, p)) YARD.trees.push([x + 8.5, z + 19, .6 + rnd() * .25]); } }      // under the lamps that js/night.js hangs there
  for (const [x, z] of YARD.posts) { lotPost(x, z); LAMPS.push([x, land(x, z) + 8.6, z, METAL, 1.8, rnd(), 1.8]); }
  // a filling station by the freeway: a canopy over the pumps
  for (const o of PADS) if (o.gas) { const [x, z] = turnBy(o, 24, 0), y = land(x, z), F = Frame(x, z, Math.sin(o.a), -Math.cos(o.a)), c = v => hazy(v, x, z); for (const u of [-5, 5]) for (const d of [-7, 7]) xbox(F, u - .25, u + .25, y - 1, y + 4.7, d - .25, d + .25, c('#d9d4c8')); xbox(F, -7, 7, y + 4.7, y + 5.7, -11, 11, c('#e8e2d4')); xbox(F, -7.05, 7.05, y + 5, y + 5.35, -11.05, 11.05, c('#b5402f')); for (const u of [-3, 3]) for (const d of [-6, 0, 6]) xbox(F, u - .45, u + .45, y - .5, y + 1.8, d - .35, d + .35, c('#c9ccca')); for (const d of [-6, 0, 6]) LAMPS.push([...[F.P(0, d)].map(p => [p[0], y + 4.6, p[1]])[0], METAL, 1.6, .1, 1.6]); }
  signals(); board13();
  // poles and wires between Doniphan Drive and the tracks
  { const P = pathOf(offLine0(ROADS.don, -14)); let was = null; for (let s = 260; s < P.L - 40; s += 46) { const [x, z, dx, dz] = onPath(P, s); if (polyDist(ROADS.sun, x, z) < 20 || Math.abs(x) > LAND - 30 || Math.abs(z) > LAND - 30) { was = null; continue; } const y = land(x, z), c = hazy('#6b513c', x, z), e = [-1.1, 0, 1.1].map(q => [x - dz * q, y + 9.6, z + dx * q]); cyl(x, z, y - .5, y + 10.2, .17, .12, 5, c, { cap: false }); beam(e[0], e[2], .16, c); if (was) for (const k of [0, 2]) { const m = [(e[k][0] + was[k][0]) / 2, (e[k][1] + was[k][1]) / 2 - .9, (e[k][2] + was[k][2]) / 2]; beam(was[k], m, .06, c); beam(m, e[k], .06, c); } was = e; } }
}
function lotPost(x, z) { const y = land(x, z), c = hazy('#6b6660', x, z); cyl(x, z, y - .5, y + 8.8, .12, .08, 5, c, { cap: false }); wbox(x - 1.1, x + 1.1, y + 8.7, y + 8.85, z - .16, z + .16, c); }
function board13() {                          // beside the eastbound lanes, for people driving in from Las Cruces
  const [x, z] = M16(552, 456), y = land(x, z), F = Frame(x, z, .55, .835), S = sign2('Sunland Park Mall · Next exit', '#176468', '#fdf1d8', 74, SERIF, 700); for (const u of [-4.6, 0, 4.6]) xbox(F, u - .16, u + .16, y - 1, y + 6.4, .1, .4, '#6b5340'); xbox(F, -7.6, 7.6, y + 5.6, y + 9.8, -.2, .1, '#176468'); putSign(F, 0, y + 6.95, Math.min(1.5, 13.6 / S.a), -.25, S); LAMPS.push([x, y + 5.4, z, METAL, 1.4, .1, 1.5]);
}

// ---- open desert ------------------------------------------------------------------------------------------------------------------------------------------------------
const WASHES = [[[204, 40], [196, 96], [176, 160], [120, 206], [60, 238], [10, 290], [-20, 346]], [[318, 128], [286, 196], [230, 236], [196, 300], [170, 372], [150, 424]], [[430, 262], [392, 322], [352, 380], [330, 432]], [[-300, 540], [-240, 590], [-250, 660], [-330, 720]], [[60, 560], [90, 640], [70, 720], [120, 820]], [[236, 30], [226, 96], [204, 160]]];      // dry washes
const TRACKS = [[[186, -20], [214, 20], [218, 90], [250, 170], [300, 250], [360, 330]], [[-60, 176], [20, 196], [130, 250], [240, 330], [420, 402]], [[-216, 170], [-150, 214], [-60, 262]]];      // where people drove or walked across
function paintWild(g, { line }, ox, oz, k) {
  ownDice(() => { for (let i = 0; i < 420; i++) { const x = -LAND + rnd() * LAND * 2, z = -LAND + rnd() * LAND * 2, r = 16 + rnd() * 60, t = g.createRadialGradient(0, 0, 0, 0, 0, 1), c = pick(['150,108,74', '196,168,128', '120,104,74', '176,132,96']); t.addColorStop(0, `rgba(${c},.34)`); t.addColorStop(1, `rgba(${c},0)`); g.save(); g.translate((x - ox) * k, (z - oz) * k); g.rotate(rnd() * 3); g.scale(r * k * 1.7, r * k); g.fillStyle = t; g.fillRect(-1, -1, 2, 2); g.restore(); } });
  // sand in the washes and on the tracks, laid in soft patches that thin out at both ends
  ownDice(() => { const soft = (x, z, r, c, a) => { const t = g.createRadialGradient(0, 0, 0, 0, 0, 1); t.addColorStop(0, `rgba(${c},${a})`); t.addColorStop(.5, `rgba(${c},${a * .6})`); t.addColorStop(1, `rgba(${c},0)`); g.save(); g.translate((x - ox) * k, (z - oz) * k); g.scale(r * k, r * k); g.fillStyle = t; g.fillRect(-1, -1, 2, 2); g.restore(); };
    for (const w of WASHES) { const P = pathOf(curveOf(w, 6)); for (let s = 0; s < P.L; s += 2.2) { const [x, z, dx, dz] = onPath(P, s), e = Math.min(1, s / 45, (P.L - s) / 45), q = Math.sin(s * .13) * 2.4 + (rnd() - .5) * 2, X = x - dz * q, Z = z + dx * q, r = (2.6 + 2.6 * n2(s / 23, 5)) * (.5 + .5 * e); soft(X, Z, r * 2.6, '116,104,66', .1 * e); soft(X, Z, r, '196,168,126', .3 * e); if (rnd() < .3) soft(X + (rnd() - .5) * 9, Z + (rnd() - .5) * 9, 1.4 + rnd() * 1.8, '124,100,72', .35 * e); } }
    for (const w of TRACKS) { const P = pathOf(curveOf(w, 6)); for (let s = 0; s < P.L; s += 1.1) { const [x, z, dx, dz] = onPath(P, s), e = Math.min(1, s / 60, (P.L - s) / 60) * (.45 + .55 * n2(s / 15, 9)); for (const o of [-.85, .85]) soft(x - dz * o, z + dx * o, .95, '200,174,134', .34 * e); } } });
  { const [x, z] = M16(210, 930), o = { x: x - 104, z: z + 78, a: Math.atan2(.8, .6), w: 330, d: 128 }, oval = m => Array.from({ length: 48 }, (_, i) => { const t = i / 48 * 6.283, c = Math.cos(t), s = Math.sin(t), r = o.d / 2 + m, h = o.w / 2 - o.d / 2; return turnBy(o, Math.sign(c) * h + c * r, s * r); }); line([...oval(0), oval(0)[0]], 24, '#b08d66'); const p = oval(-15); g.fillStyle = '#6f8a48'; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo']((q[0] - ox) * k, (q[1] - oz) * k)); g.fill(); line([...oval(-12), oval(-12)[0]], .9, '#f1ece0'); }      // the racetrack
}
function blades(L) {                          // thin leaves and stems: [foot, tip, half width, color, color at the tip]
  const p = [], n = [], c = []; for (const [a, b, w, k, k2 = k] of L) { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, sx = -dz / l * w, sz = dx / l * w; p.push(a[0] - sx, a[1], a[2] - sz, a[0] + sx, a[1], a[2] + sz, ...b); for (let i = 0; i < 3; i++) n.push(0, .55, .83); c.push(...k, ...k, ...k2); } const g = new THREE.BufferGeometry(); for (const [m, a] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(m, new THREE.Float32BufferAttribute(a, 3)); return g;
}
function plantKinds() {
  const T = 6.283, ball = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), creo = [], yuc = [], oco = [], gr = [];
  const thin = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .45 + rnd() * .75, h = 1 + rnd() * .75, x = Math.cos(a) * q, z = Math.sin(a) * q; creo.push([[x * .1, 0, z * .1], [x, h, z], .025, [.3, .22, .15]]); for (let k = 0; k < 7; k++) { const t = .42 + k * .1, X = x * t, Z = z * t, b = rnd() * T; creo.push([[X, h * t - .06, Z], [X + Math.cos(b) * .3, h * t + .14, Z + Math.sin(b) * .3], .065, [.36, .37, .13], [.54, .51, .18]]); } if (i % 2) continue; for (let k = 0; k < 4; k++) { const b = rnd() * T, t = .4 + k * .2; thin.push([[x * t, h * t - .15, z * t], [x * t + Math.cos(b) * .5, h * t + .2, z * t + Math.sin(b) * .5], .15, [.36, .37, .14], [.5, .48, .19]]); } }
  for (let i = 0; i < 34; i++) { const a = i * 2.4, e = -.35 + (i / 34) * 1.75, r = .85; yuc.push([[0, 1.15, 0], [Math.cos(a) * Math.cos(e) * r, 1.15 + Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], .045, [.4, .44, .2], [.62, .62, .32]]); } for (let i = 0; i < 6; i++) yuc.push([[Math.cos(i) * .11, 0, Math.sin(i) * .11], [0, 1.25, 0], .12, [.45, .36, .25]]);
  yuc.push([[0, 1.3, 0], [.06, 3, .03], .035, [.62, .52, .36]]); for (let i = 0; i < 9; i++) yuc.push([[.04, 2.2 + i * .09, .02], [.04 + Math.cos(i * 2.4) * .2, 2.35 + i * .09, Math.sin(i * 2.4) * .2], .05, [.86, .8, .62]]);
  for (let i = 0; i < 10; i++) { const a = i * 2.4, q = .5 + rnd() * .7, h = 2.5 + rnd() * 1, x = Math.cos(a), z = Math.sin(a); oco.push([[0, 0, 0], [x * q * .45, h * .55, z * q * .45], .05, [.42, .42, .28]], [[x * q * .4, h * .5, z * q * .4], [x * q, h, z * q], .045, [.44, .46, .28]]); }
  for (let i = 0; i < 12; i++) { const a = i * 2.4, q = .15 + rnd() * .3; gr.push([[Math.cos(a) * .05, 0, Math.sin(a) * .05], [Math.cos(a) * q, .3 + rnd() * .35, Math.sin(a) * q], .035, [.62, .52, .32], [.84, .74, .5]]); }
  const pear = flatGeo([[0, .3, 0, 0], [.28, .62, .08, .5], [-.27, .58, -.05, -.6], [.1, .9, -.05, .2], [.42, .95, .12, .9], [-.05, .34, .4, 1.4], [.2, .3, -.38, 2.2]].map(([x, y, z, t]) => [ball(.27, 0), mat4(x, y, z, 0, t, 0, 1, 1.15, .3), [.42, .48, .22]]));
  const mesq = flatGeo([[ball(1.5), mat4(0, 1.55, 0, .2, 0, 0, 1.25, .72, 1.1), [.38, .4, .16]], [ball(1.1), mat4(1.3, 1.05, .4, 0, .4, .2, 1.1, .8, 1), [.43, .44, .19]], [ball(1), mat4(-1.2, 1, -.5, 0, .9, 0, 1.2, .8, 1), [.35, .37, .15]], [new THREE.BoxGeometry(.2, 1.7, .2), mat4(.2, .7, 0, 0, 0, .3), [.3, .22, .17]], [new THREE.BoxGeometry(.17, 1.7, .17), mat4(-.35, .7, -.1, .2, 0, -.4), [.3, .22, .17]]]);
  const rock = flatGeo([[ball(.5), mat4(0, .12, 0, .3, .4, 0, 1.2, .62, 1), [.66, .55, .45]], [ball(.28), mat4(.7, .06, .3, 1, 0, 0, 1.2, .7, 1), [.6, .5, .42]]]);
  return { creo: blades(creo), thin: blades(thin), yuc: blades(yuc), oco: blades(oco), grass: blades(gr), pear, mesq, rock };
}
function beyondGrown(scene) {
  const mk = (g, n, one) => { const m = new THREE.InstancedMesh(g, farMat(new THREE.MeshBasicMaterial({ vertexColors: true, side: one ? THREE.FrontSide : THREE.DoubleSide })), n); m.frustumCulled = false; m.userData.where = 'out'; m.name = 'crowd'; scene.add(m); return m; }, tone = (v, x, z) => { const h = hazy('#ffffff', x, z, .5); return new THREE.Color().setRGB(...h).multiplyScalar(v * .7); };
  // where things may grow: off the roads, lots, buildings and the pond
  const B = { creo: [], thin: [], yuc: [], oco: [], grass: [], pear: [], mesq: [], rock: [] }, wild = (x, z) => !nearSite(x, z, 3.2) && !onToys(x, z) && offRoads(x, z, 2.5) && !inPoly(x, z, POND) && ![...PADS, FLATS].some(o => inBox(o, x, z, 2)) && !FOOT.some(f => inBox(f, x, z, 2.5)), T = TOUCH ? .45 : 1;
  const kind = () => { const q = rnd(); return q < .5 ? 'creo' : q < .72 ? 'grass' : q < .8 ? 'yuc' : q < .84 ? 'oco' : q < .89 ? 'pear' : q < .93 ? 'mesq' : 'rock'; }, put = (k, x, z, s) => B[k].push([x, z, s]);
  // close round the site, where people walk past; then thinner, further out
  { const S = [...SITE, SITE[0]], P = pathOf(S), c = [-63, -50]; for (let i = 0; i < 3400 * T; i++) { const [x, z, dx, dz] = onPath(P, rnd() * P.L); let nx = dz, nz = -dx; if ((x - c[0]) * nx + (z - c[1]) * nz < 0) { nx = -nx; nz = -nz; } const o = 4 + Math.pow(rnd(), 1.5) * 95, X = x + nx * o + (rnd() - .5) * 30, Z = z + nz * o + (rnd() - .5) * 30; if (n2(X / 17, Z / 17) > .3 && wild(X, Z)) put(kind(), X, Z, .8 + rnd() * .7); } }
  for (let i = 0; i < 3800 * T; i++) { const a = rnd() * 6.283, r = 260 + Math.pow(rnd(), .8) * 560, x = -60 + Math.cos(a) * r, z = -50 + Math.sin(a) * r; if (n2(x / 40, z / 40) > .36 && wild(x, z)) { const k = kind(); put(k === 'grass' || k === 'rock' || k === 'creo' ? 'thin' : k, x, z, 1.1 + rnd() * 1.1); } }
  for (const w of WASHES) { const P = pathOf(curveOf(w, 6)); for (let s = 4; s < P.L; s += TOUCH ? 11 : 6) { const [x, z, dx, dz] = onPath(P, s), o = (rnd() < .5 ? -1 : 1) * (5 + rnd() * 6), X = x - dz * o, Z = z + dx * o; if (wild(X, Z)) put(rnd() < .55 ? 'mesq' : 'creo', X, Z, .8 + rnd() * .7); if (rnd() < .4 && wild(x, z)) put('rock', x + (rnd() - .5) * 4, z + (rnd() - .5) * 4, .6 + rnd()); } }
  const G = plantKinds(); for (const k in B) { if (!B[k].length) continue; const m = mk(G[k], B[k].length, k === 'pear' || k === 'mesq' || k === 'rock'); B[k].forEach(([x, z, s], i) => { m.setMatrixAt(i, mat4(x, (covered(x, z) ? ground(x, z) : land(x, z)) - .06, z, 0, rnd() * 6.283, 0, s, s * (.85 + rnd() * .35), s)); m.setColorAt(i, tone(.8 + rnd() * .4, x, z)); }); }
  // cars in the new lots, and their trees
  const I = mat4(0, 0, 0), car = flatGeo([[hexa([-.9, .9, -2.25, 2.25, .25], [-.86, .86, -2.2, 2.15, .9]), I, [1, 1, 1]], [hexa([-.8, .8, -1.7, 1.05, .9], [-.62, .62, -1, .35, 1.42]), I, [.12, .14, .16]], [new THREE.BoxGeometry(1.86, .4, 3.4), mat4(0, .2, 0), [.05, .05, .05]]]), col = (c, x, z) => new THREE.Color().setRGB(...hazy(c, x, z)), Q = YARD.cars.filter(() => !TOUCH || rnd() < .6), cm = mk(car, Q.length, 1); Q.forEach(([x, z, a], i) => { cm.setMatrixAt(i, mat4(x, land(x, z), z, 0, -a, 0)); cm.setColorAt(i, col(pick(CARCOL), x, z)); });
  const ball = r => new THREE.IcosahedronGeometry(r, 1), tree = flatGeo([[ball(2), mat4(0, 4.2, 0, 0, 0, 0, 1.05, .85, 1.05), [.95, 1, .9]], [ball(1.4), mat4(1.2, 3.5, .5), [.82, .88, .78]], [ball(1.3), mat4(-1.1, 3.6, -.6), [.88, .94, .84]], [new THREE.BoxGeometry(.28, 2.8, .28), mat4(0, 1.4, 0), [.6, .44, .36]]]), tm = mk(tree, YARD.trees.length, 1); YARD.trees.forEach(([x, z, s], i) => { tm.setMatrixAt(i, mat4(x, land(x, z) - .1, z, 0, rnd() * 6, 0, s, s * (.9 + rnd() * .3), s)); tm.setColorAt(i, col(pick(['#66703f', '#5c6f42', '#747c4a', '#55683c']), x, z)); });
  freight(mk);
}

// ---- the freight train: comes by every seven minutes, at the same moment for everybody ------------------------------------------------------------------------------------
const HAUL = { every: 420, v: 15, cars: [] };
function freight(mk) {
  const wheels = [[new THREE.BoxGeometry(2, .7, 2.6), mat4(0, .75, 5), [.1, .09, .09]], [new THREE.BoxGeometry(2, .7, 2.6), mat4(0, .75, -5), [.1, .09, .09]]], B = (w, h, l, x, y, z, c) => [new THREE.BoxGeometry(w, h, l), mat4(x, y, z), c];
  const G = { loco: flatGeo([...wheels, B(2.9, .5, 20, 0, 1.3, 0, [.12, .11, .1]), B(2.2, 2.4, 13, 0, 2.8, -2.6, [.86, .4, .15]), B(2.24, .5, 13, 0, 3.2, -2.6, [.2, .26, .2]), B(2.9, 3, 3.2, 0, 3, 5.6, [.86, .4, .15]), B(2.94, .8, 2, 0, 3.6, 5.8, [.1, .12, .14]), B(2.2, 1.6, 2.2, 0, 2.3, 8.2, [.92, .72, .3]), B(1.6, .5, 4, 0, 4.2, -5, [.25, .22, .2])]), box: flatGeo([...wheels, B(2.9, 3.4, 15.4, 0, 2.9, 0, [1, 1, 1]), B(2.96, 3, 2.6, 0, 2.9, 0, [.84, .84, .84]), B(2.7, .2, 15.4, 0, 4.7, 0, [.7, .7, .7])]), stack: flatGeo([...wheels, B(2.7, .7, 16, 0, 1, 0, [.3, .26, .24]), B(2.5, 2.6, 12.2, 0, 2.5, 0, [1, 1, 1]), B(2.5, 2.6, 14.6, 0, 5.15, 0, [.82, .86, .9])]) };
  const N = TOUCH ? 26 : 44; for (let i = 0; i < N; i++) HAUL.cars.push({ k: i < 3 ? 'loco' : i > N * .55 ? 'stack' : 'box', at: i < 3 ? i * 21.4 : 62 + (i - 3) * 17.4 }); HAUL.long = HAUL.cars[N - 1].at;
  for (const k in G) { const l = HAUL.cars.filter(c => c.k === k), m = mk(G[k], l.length, 1); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.visible = false; l.forEach((c, i) => { c.m = m; c.i = i; m.setColorAt(i, new THREE.Color(k === 'loco' ? '#ffffff' : pick(k === 'box' ? ['#7a3b2a', '#8a4a30', '#5f3a2e', '#a08a5a', '#6d7476', '#8c8f8a'] : ['#8e2f2a', '#2f4f7a', '#c9c4b8', '#3f6a55', '#b5692f', '#6e7072']))); }); (HAUL.m || (HAUL.m = [])).push(m); }
}
const _hv = new THREE.Vector3(), _h1 = new THREE.Vector3(1, 1, 1), _h0 = new THREE.Vector3(0, 0, 0);
function stepFreight() {
  if (!HAUL.m) return; const t = ((Date.now() + DAY.off) / 1000) % HAUL.every, head = (HAUL.set ?? t) * HAUL.v, on = head < RAIL.L + HAUL.long; HAUL.head = on ? head : null;
  for (const c of HAUL.cars) { const s = head - c.at, ok = on && s > 9 && s < RAIL.L - 9; if (!ok) { if (!c.off) { _tm.compose(_hv.set(0, -200, 0), _tq.identity(), _h0); c.m.setMatrixAt(c.i, _tm); c.off = 1; c.m.instanceMatrix.needsUpdate = true; } continue; } c.off = 0; const a = onPath(RAIL, s - 6), b = onPath(RAIL, s + 6), ya = land(a[0], a[1]), yb = land(b[0], b[1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]); _te.set(-Math.atan2(yb - ya, L), Math.atan2(b[0] - a[0], b[1] - a[1]), 0); _tm.compose(_hv.set((a[0] + b[0]) / 2, (ya + yb) / 2 + .5, (a[1] + b[1]) / 2), _tq.setFromEuler(_te), _h1); c.m.setMatrixAt(c.i, _tm); c.m.instanceMatrix.needsUpdate = true; }
  for (const m of HAUL.m) m.visible = on;
}

// ---- Juárez and downtown in daylight, where js/night.js puts their lights ---------------------------------------------------------------------------------------------------
function cityByDay(group) {
  const p = [], c = [], T = TOUCH ? .5 : 1, put = (b, e, r, k) => { const a = way(b); p.push(Math.sin(a) * r, Math.tan(e * DEG) * r, -Math.cos(a) * r); const q = C(k), h = .5 + rnd() * .12; for (let i = 0; i < 3; i++) c.push(q[i] * (1 - h) + HAZE[i] * h); };
  for (let i = 0; i < 4200 * T; i++) { const b = 146 + (rnd() + rnd()) * 38, h = riseAt(RIDGES.juarez, b) * RISE; if (n2(b * 1.7, 3) < .25) continue; put(b, -.35 + Math.pow(rnd(), 1.7) * Math.max(.6, h * .5), 1872, pick(['#f3ece0', '#e9d9c2', '#d8b49a', '#c98f78', '#a9bfc6', '#ffffff', '#7d7a68'])); }
  for (let i = 0; i < 900 * T; i++) { const b = 112 + rnd() * 40, h = Math.max(.45, riseAt(RIDGES.foothills, b) * RISE * .7); put(b, -.3 + Math.pow(rnd(), 1.7) * h, 1588, pick(['#efe4d3', '#d8bd98', '#b98a6c', '#7f8560'])); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Points(g, farMat(new THREE.PointsMaterial({ vertexColors: true, size: 2.1 * Math.min(2, devicePixelRatio || 1), sizeAttenuation: false }))); m.renderOrder = -5.5; m.frustumCulled = false; group.add(m);
}
