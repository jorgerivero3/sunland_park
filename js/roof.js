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
// The glass over Sears, from inside. Each one runs from a glass corner in over the store, right under the roof you see outside: deep white sides and dark bars.
function searsSkylight() {
  const W = SEARSW, sid = ANCHORS.find(a => a.n === 'Sears').sid, uv = [0, 0, 2, 0, 2, 1, 0, 1];
  for (const T of SEARSTIPS) {
    const P = searsAt(T), L = T[4], t1 = L - .3, t0 = T[5] ? 4 : W, y = (t, o) => searsRoof(t, o) - .12; lvl = 1; roofing = 1; glow = 1.3;
    const cut = [-1.1]; for (let t = 4; t < t1 - 1; t += t < 50 ? 4.6 : 5.5) cut.push(t); cut.push(t1);
    for (const g of [-1, 1]) { quad('glaze', P(-1.1, 0, y(-1.1, 0)), P(4, 0, y(4, 0)), P(4, g * 3.95, y(4, 3.95)), P(2.85, g * 3.95, y(2.85, 3.95)), '#ffffff', uv); for (let k = 1; k < cut.length - 1; k++) { const a = cut[k], b = cut[k + 1]; quad('glaze', P(a, g * W, y(a, W)), P(b, g * W, y(b, W)), P(b, 0, y(b, 0)), P(a, 0, y(a, 0)), '#ffffff', uv); } }
    glow = 0; quad('flat', P(t1, -W, UC), P(t1, W, UC), P(t1, W, y(t1, W)), P(t1, -W, y(t1, W)), CREAM2); quad('flat', P(t1, -W, y(t1, W)), P(t1, W, y(t1, W)), P(t1, 0, y(t1, 0)), P(t1, 0, y(t1, 0)), CREAM2);
    roofing = 0; shop = sid; for (const g of [-1, 1]) for (let t = t0; t < t1 - .01;) { const e = Math.min(t1, t < 50 && t + 5 > 50 ? 50 : t + 5); quad('flat', P(t, g * W, UC), P(e, g * W, UC), P(e, g * W, y(e, W)), P(t, g * W, y(t, W)), '#f7f3ea', undefined, g > 0 ? 1.1 : 1); t = e; } shop = -1;
  }
}
function searsFixtures(a) {              // the bars. Under the long one, by turns a rail with spotlights and a row of tubes
  const W = SEARSW;
  for (const T of SEARSTIPS) {
    const P = searsAt(T), t1 = T[4] - .3, y = (t, o) => searsRoof(t, o) - .2, n = Math.round((t1 + 1.1) / 1.125); lvl = 1; roofing = 1;
    for (let k = 0; k <= n; k++) { const t = -1.1 + (t1 + 1.1) * k / n, w = Math.min(W, t + 1.1); if (w > .2) for (const g of [-1, 1]) { beam(P(t, g * w, y(t, w)), P(t, 0, y(t, 0)), .09, SEARSBAR, 1); if (k % 2 === 0 && t > 4) beam(P(t, g * (W - .07), y(t, W) - .24), P(t, g * (W - .3), y(t, W - .3) + .02), .05, SEARSBAR, 1); } }
    const run = (o, w, t0) => { for (let t = t0; t < t1 - .01;) { const e = Math.min(t1, t < 50 && t + 6 > 50 ? 50 : t + 6); beam(P(t, o, y(t, o)), P(e, o, y(e, o)), w, SEARSBAR, 1); t = e; } }; run(0, .18, -1.1); for (const g of [-1, 1]) { run(g * (W - .05), .17, 2.6); run(g * W / 2, .08, .75); }
  }
  roofing = 0; shop = a.sid;             // from here on, everything goes off with the store
  const [x0, x1, z] = [SEARSKY[0], SEARSKY[1] - .3, SEARSKY[2]];
  for (const g of [-1, 1]) {
    const Z = (p, q) => [Math.min(z + g * p, z + g * q), Math.max(z + g * p, z + g * q)];
    for (let x = x0 + 5; x < x1; x += 6) { const e = Math.min(x1, x + 6); wbox(x, e, UC - .34, UC + .02, ...Z(W + .01, W + .5), CREAM, { bot: true, ao: 1 }); wbox(x, e, UC - .34, UC, ...Z(W + 1.7, W + 2.1), CREAM, { bot: true, ao: 1 }); }      // the ceiling comes down in two beams on either side
    for (let x = x0 + 6.6, k = 0; x < x1 - 1; x += 2.4, k++) { if (k % 4 === 3) { wbox(x - .5, x + .5, UC - .03, UC - .01, ...Z(W + .95, W + 1.2), '#8f897e', { bot: true }); for (const q of [-.28, 0, .28]) wbox(x + q - .1, x + q + .1, UC - .04, UC - .02, ...Z(W + 1, W + 1.15), PIT, { bot: true }); } else spot([x, UC - .01, z + g * (W + 1.1)], [x + .04, UC - .2, z + g * (W + 1.03)], .1); }
    for (let x = x0 + 9; x < x1; x += 15) { cylRing(x, UC + 1.35, z + g * (W - .015), .13, g); }
  }
  for (let x = x0 + 7, k = 0; x < x1 - 1; x += 4, k++) {
    const y = UC + .12; if (k % 2) { wbox(x - .16, x + .16, y, y + .14, z - W, z + W, '#e9e5db', { bot: true }); glow = 1.35; for (let q = -3.5; q < 3.4; q += 1.4) flat(WF, x - .11, x + .11, -z + q + .04, -z + q + 1.36, y - .012, '#ffe9b0'); glow = 0; }
    else { wbox(x - .05, x + .05, y, y + .12, z - W, z + W, '#e9e5db', { bot: true }); for (const q of [-2.5, 0, 2.5]) { beam([x, y, z + q], [x, y - .1, z + q], .04, CAN); spot([x + .05, y - .1, z + q], [x - .14, y - .3, z + q * 1.04], .085); } }
  }
  for (const T of SEARSTIPS) if (T[5]) { const P = searsAt(T), y = UC + .12; for (const t of [6, 9.6]) { const q = P(t, 0, 0); wbox(q[0] - W, q[0] + W, y, y + .12, q[2] - .05, q[2] + .05, '#e9e5db', { bot: true }); for (const o of [-2.4, -.8, .8, 2.4]) { const c = P(t, o, y); beam(c, [c[0], y - .1, c[2]], .04, CAN); spot([c[0], y - .1, c[2]], [c[0], y - .32, c[2] + T[3] * .1], .085); } } }      // the halls at the doors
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
