// What hangs in and under the skylights, from photographs taken inside in 2018: the bars that hold the glass, white lattice across
// the ends of the hall skylights, spotlights in the center court roof, the hubs of the tents, and the rails and tubes under Sears's skylight.
const FRAME = '#ddd9d0', CAN = '#d9d6ce', PIT = '#2b2826', BULB = '#fff0cf', SEARSBAR = '#3d454b';
function spot(a, b, r, col = CAN, lit = 1.35) {      // a can from a to b that shines out of the far end
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize(), t = new THREE.Vector3().crossVectors(d, s), n = 6;
  const P = (p, i, k, o = 0) => { const c = Math.cos(i / n * 6.2832) * k, q = Math.sin(i / n * 6.2832) * k; return [p[0] + s.x * c + t.x * q + d.x * o, p[1] + s.y * c + t.y * q + d.y * o, p[2] + s.z * c + t.z * q + d.z * o]; };
  for (let i = 0; i < n; i++) quad('flat', P(a, i, r), P(a, i + 1, r), P(b, i + 1, r), P(b, i, r), col, undefined, .8 + .15 * Math.cos(i * 1.05));
  const cap = (p, k, o, c) => { for (const g of [0, 3]) quad('flat', P(p, g, k, o), P(p, g + 1, k, o), P(p, g + 2, k, o), P(p, g + 3, k, o), c); };
  cap(a, r, 0, col); cap(b, r, 0, PIT); if (lit) { glow = lit; cap(b, r * .68, .008, BULB); glow = 0; }
}
function eyeball(c, u, v, n, r) {        // a lamp set into a slope: u and v lie in the slope, n points into the room
  const cap = (k, o, col) => { const P = i => c.map((p, j) => p + (u[j] * Math.cos(i * .7854) + v[j] * Math.sin(i * .7854)) * k + n[j] * o); for (const [a, b, d, e] of [[0, 1, 2, 3], [0, 3, 4, 7], [4, 5, 6, 7]]) quad('flat', P(a), P(b), P(d), P(e), col); };
  cap(r, .012, PIT); glow = 1.3; cap(r * .5, .02, BULB); glow = 0;
}
function ridgeFixtures([a, b, c, ax]) {  // same measures as ridge() in world.js
  const P = (t, o, y) => ax === 'x' ? [t, y, c + o] : [c + o, y, t], W = 6.4, I = 2.9, G = UC + 3, T = UC + 4.5, s = a + 1.6, e = b - 1.6, n = Math.round(e - s), un = .06;
  for (const g of [-1, 1]) {
    for (let k = 0; k <= n; k++) { const t = s + (e - s) * k / n; beam(P(t, g * I, G - un), P(t, 0, T - un), .075, FRAME, 1); }
    for (let t = s; t < e - .01; t += 6) { const q = Math.min(e, t + 6); beam(P(t, g * I / 2, (G + T) / 2 - un), P(q, g * I / 2, (G + T) / 2 - un), .09, FRAME, 1); beam(P(t, g * (I - .04), G - .03), P(q, g * (I - .04), G - .03), .12, FRAME, 1); }
  }
  for (let t = s; t < e - .01; t += 6) beam(P(t, 0, T - .1), P(Math.min(e, t + 6), 0, T - .1), .13, FRAME, 1);
  // lamps in a row along the foot of one slope
  { const L = Math.hypot(W - I, 3), k = .17, along = P(1, 0, 0).map((v, i) => v - P(0, 0, 0)[i]), up = P(0, (I - W) / L, 3 / L).map((v, i) => v - P(0, 0, 0)[i]), into = P(0, -3 / L, -(W - I) / L).map((v, i) => v - P(0, 0, 0)[i]), m = Math.floor((e - s - 1) / 2); for (let i = 0; i < m; i++) eyeball(P((s + e) / 2 + (i - (m - 1) / 2) * 2, W + (I - W) * k, UC + 3 * k), along, up, into, .13); }
  // a triangle of white lattice up to the ridge at either end, dark behind where the wall is and bright where the glass is
  for (const [t, g] of [[a, 1], [b, -1]]) {
    const y0 = .5, y1 = 4.36, w0 = 5.15, half = y => w0 * (y1 - y) / (y1 - y0), Q = (o, y, d) => P(t + g * (1.6 * Math.min(1, y / 3) + d), o, UC + y), bar = .034, step = .3;
    quad('flat', Q(-w0, y0, .03), Q(w0, y0, .03), Q(half(3), 3, .03), Q(-half(3), 3, .03), '#a3978a', undefined, .8);
    for (let y = y0; y < y1 - .12; y += step) { const h = half(y); quad('flat', Q(-h, y - bar, .07), Q(h, y - bar, .07), Q(h, y + bar, .07), Q(-h, y + bar, .07), '#f3eee4'); }
    const up = o => { const top = y1 - Math.abs(o) / w0 * (y1 - y0), run = (p, q) => quad('flat', Q(o - bar, p, .075), Q(o + bar, p, .075), Q(o + bar, q, .075), Q(o - bar, q, .075), '#f3eee4'); run(y0, Math.min(3, top)); if (top > 3) run(3, top); };
    for (let o = 0; o < w0 - .1; o += step) { up(o); if (o) up(-o); }
    for (const q of [-1, 1]) { beam(Q(q * w0, y0, .08), Q(q * half(3), 3, .08), .11, '#f3eee4', 1); beam(Q(q * half(3), 3, .08), Q(0, y1, .08), .11, '#f3eee4', 1); } beam(Q(-w0, y0, .08), Q(w0, y0, .08), .13, '#f3eee4', 1);
    for (const o of [-.16, .02]) for (const y of [3.42, 3.6]) quad('flat', Q(o, y, .09), Q(o + .14, y, .09), Q(o + .14, y + .14, .09), Q(o, y + .14, .09), PIT);      // the small vent near the top
  }
}
function domeFixtures(c) {               // same measures as dome()
  const at = (i, r, y, o = 0) => { const an = i / 8 * 6.2832, x = Math.cos(an), z = Math.sin(an); return [c[0] + x * r - z * o, y, c[1] + z * r + x * o]; };      // o: along the face
  const lo = (r => [r, UC + 1.9 + (11.4 - r) / 3.8 * 3.1])(9.25), wd = (r => [r, UC + 5 + (7.6 - r) / 3.7 * 2.1])(6.5);
  for (let i = 0; i < 8; i++) {
    const w = lo[0] * T8; beam(at(i, lo[0], lo[1] - .12, -w), at(i, lo[0], lo[1] - .12, w), .2, CREAM, 1.02);
    for (const g of [-1, 1]) {
      for (let k = 0; k < 4; k++) { const o = g * w * .5 + (k - 1.5) * .3, y = lo[1] - .22; spot(at(i, lo[0] - .02, y, o), at(i, lo[0] - .1, y - .25, o), .062); }      // four on the rail across the glass
      for (const q of [-1, 1]) { const o = g * wd[0] * T8 * .5 + q * .2; spot(at(i, wd[0], wd[1] - .03, o), at(i, wd[0] - .05, wd[1] - .4, o), .1); }                       // two on every timber panel
    }
  }
  const y = UC + 8.02; ringBand(c, .62, y, .62, y + .3, CREAM, 'flat', undefined, 1); ringBand(c, .62, y, .4, y, CREAM, 'flat', undefined, .95); ringBand(c, .4, y + .02, 0, y + .02, '#c79b72', 'flat', undefined, .9);      // where the ribs meet
}
function tentFixtures(c, a, y0, hy, lamps) {      // same measures as tent()
  const Y = y0 + hy, R = a / Math.cos(.3927); cyl(c[0], c[1], Y - .16, Y + .16, .3, .3, 12, '#e4dfd4'); for (const [p, q, u, v] of [[.42, .42, -.07, .07], [.16, .3, -.34, -.16], [.04, .16, -.44, -.34]]) cyl(c[0], c[1], Y + u, Y + v, p, q, 12, '#e4dfd4', { f: .97 });
  for (let i = 0; i < 8; i++) {
    const an = i / 8 * 6.2832 + .3927, x = Math.cos(an), z = Math.sin(an), on = r => [c[0] + x * r, Y + (y0 + .05 - Y) * r / R, c[1] + z * r];
    if (i % 2 === 0) { const p = on(R * .42); wbox(p[0] - .17, p[0] + .17, p[1] - .34, p[1] - .06, p[2] - .17, p[2] + .17, '#cfcac0', { bot: true }); }      // loudspeakers on every other strut
    if (lamps) { const p = on(.85), q = [p[0] + x * .1, p[1] - .52, p[2] + z * .1]; beam(p, [p[0], p[1] - .2, p[2]], .05, CAN); spot([p[0], p[1] - .16, p[2]], q, .1); }
  }
}
function searsSkylight() {               // the long one over the escalators: deep white sides, dark bars, a glass gable at the far end
  const [x0, x1, z] = SEARSKY, E = UC + SEARSUP[0], T = UC + SEARSUP[1], G = (a, b, c, d) => quad('glaze', a, b, c, d, '#ffffff', [0, 0, 2, 0, 2, 1, 0, 1]); lvl = 1; roofing = 1;
  glow = 1.3; for (const g of [-1, 1]) for (let x = x0; x < x1; x += 5) G([x, E, z + g * 3], [x + 5, E, z + g * 3], [x + 5, T, z], [x, T, z]); G([x0, UC + .5, z - 3], [x0, UC + .5, z + 3], [x0, E, z + 3], [x0, E, z - 3]); G([x0, E, z - 3], [x0, E, z + 3], [x0, T, z], [x0, T, z]); glow = 0;
  quad('flat', [x0, UC, z - 3], [x0, UC, z + 3], [x0, UC + .5, z + 3], [x0, UC + .5, z - 3], CREAM2); quad('flat', [x1, UC, z - 3], [x1, UC, z + 3], [x1, E, z + 3], [x1, E, z - 3], CREAM2); quad('flat', [x1, E, z - 3], [x1, E, z + 3], [x1, T, z], [x1, T, z], CREAM2);
  roofing = 0; shop = ANCHORS.find(a => a.n === 'Sears').sid; for (const g of [-1, 1]) for (let x = x0; x < x1; x += 5) quad('flat', [x, UC, z + g * 3], [x + 5, UC, z + g * 3], [x + 5, E, z + g * 3], [x, E, z + g * 3], '#f7f3ea', undefined, g > 0 ? 1.1 : 1); shop = -1;
}
function searsFixtures(a) {              // under the bars, by turns a rail with spotlights and a row of tubes
  const [x0, x1, z] = SEARSKY, E = UC + SEARSUP[0], T = UC + SEARSUP[1]; lvl = 1; roofing = 1; const n = Math.round((x1 - x0) / 1.125);
  for (const g of [-1, 1]) { for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n; beam([x, E - .08, z + g * 3], [x, T - .08, z], .09, SEARSBAR, 1); if (k % 2 === 0) beam([x, E - .32, z + g * 2.93], [x, E - .05, z + g * 2.7], .05, SEARSBAR, 1); } for (const [o, y, w] of [[2.95, E, .17], [1.5, (E + T) / 2 - .05, .08]]) for (let x = x0; x < x1; x += 6) beam([x, y, z + g * o], [x + 6, y, z + g * o], w, SEARSBAR, 1); }
  for (let x = x0; x < x1; x += 6) beam([x, T - .1, z], [x + 6, T - .1, z], .18, SEARSBAR, 1);
  for (let o = -3; o <= 3; o += 1) beam([x0 + .06, UC + .5, z + o], [x0 + .06, T - Math.abs(o) / 3 * (T - E), z + o], .08, SEARSBAR, 1); for (const y of [UC + .5, UC + 1.3, E]) beam([x0 + .06, y, z - 3], [x0 + .06, y, z + 3], .1, SEARSBAR, 1);
  roofing = 0; shop = a.sid;             // from here on, everything goes off with the store
  for (const g of [-1, 1]) {
    const Z = (p, q) => [Math.min(z + g * p, z + g * q), Math.max(z + g * p, z + g * q)];
    for (let x = x0; x < x1; x += 6) { wbox(x, x + 6, UC - .34, UC + .02, ...Z(3.01, 3.5), CREAM, { bot: true, ao: 1 }); wbox(x, x + 6, UC - .34, UC, ...Z(4.7, 5.1), CREAM, { bot: true, ao: 1 }); }      // the ceiling comes down in two beams on either side
    for (let x = x0 + 1.6, k = 0; x < x1 - 1; x += 2.4, k++) { if (k % 4 === 3) { wbox(x - .5, x + .5, UC - .03, UC - .01, ...Z(3.95, 4.2), '#8f897e', { bot: true }); for (const q of [-.28, 0, .28]) wbox(x + q - .1, x + q + .1, UC - .04, UC - .02, ...Z(4, 4.15), PIT, { bot: true }); } else spot([x, UC - .01, z + g * 4.1], [x + .04, UC - .2, z + g * 4.03], .1); }
    for (let x = x0 + 9; x < x1; x += 15) { cylRing(x, UC + 1.35, z + g * 2.985, .13, g); }
  }
  for (let x = x0 + 3, k = 0; x < x1 - 1; x += 4, k++) {
    const y = UC + .12; if (k % 2) { wbox(x - .16, x + .16, y, y + .14, z - 3, z + 3, '#e9e5db', { bot: true }); glow = 1.35; for (let q = -2.8; q < 2.7; q += 1.4) flat(WF, x - .11, x + .11, -z + q + .04, -z + q + 1.36, y - .012, '#ffe9b0'); glow = 0; }
    else { wbox(x - .05, x + .05, y, y + .12, z - 3, z + 3, '#e9e5db', { bot: true }); for (const q of [-2.1, 0, 2.1]) { beam([x, y, z + q], [x, y - .1, z + q], .04, CAN); spot([x + .05, y - .1, z + q], [x - .14, y - .3, z + q * 1.04], .085); } }
  }
  shop = -1;
}
function cylRing(x, y, z, r, g) { for (const [k, c, o] of [[1, '#a9a59b', .004], [.62, PIT, .012]]) for (const h of [-1, 1]) quad('flat', [x - r * k, y, z - g * o], [x - r * k * .5, y + h * r * k * .87, z - g * o], [x + r * k * .5, y + h * r * k * .87, z - g * o], [x + r * k, y, z - g * o], c); }      // a small round grille on the white sides
function bandLamps(c, a, n) { for (let i = 0; i < 8 * n; i++) { const an = Math.floor(i / n) / 8 * 6.2832, o = ((i % n + .5) / n - .5) * 2 * a * T8, x = Math.cos(an), z = Math.sin(an), P = (r, y) => [c[0] + x * r - z * o, y, c[1] + z * r + x * o]; spot(P(a, UC + 1.36), P(a - .24, UC + 1.28), .07); } }      // small ones on the band under a tent
function roofFixtures() {
  lvl = 1; roofing = 1; SKYLIGHTS.forEach(ridgeFixtures); domeFixtures(CC); tentFixtures(DC, 15, UC + 1.9, 1.4, true);
  tentFixtures(SC, 8.3, UC + 1.9, 1, true); bandLamps(DC, 15.1, 2); bandLamps(SC, 8.4, 1);
  for (const c of FOOD.oc) tentFixtures(c, FOOD.a - .3, UC + FOOD.up + 1.45, -.45); roofing = 0;
  searsFixtures(ANCHORS.find(a => a.n === 'Sears'));
}
