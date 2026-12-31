// The outside of Sears, from photographs taken in the lot in 2018. The store is a square standing on its corner. A corner of dark glass rises at
// each point, under a pitched glass roof that falls back toward the middle, with a plain frame and a tall dark opening next to it.
const SEARSWALL = '#d8c7ab', SEARSGLASS = '#26323d', SEARSROOF = '#3f5161', SEARSMULL = '#5a6772', SEARSPANES = [];
const PROW = { w: 4, top: 19.8, pitch: .45, pier: 7.4, door: 6 };
const outQuad = (a, b, c, d, col, lit = 0) => { glow = 1; pane = lit; quad('flat', a, b, c, d, col); glow = pane = 0; };
function searsProw(T, part) {             // part: the dark panes of the walls (1) or of the roof (2), which are things of their own, or all the rest (0)
  const [x, z, ix, iz, L, door] = T, { w, top, pitch } = PROW, k = .1, P = searsAt(T), ridge = searsRidge, roof = searsRoof, g0 = ground(x - ix, z - iz) - .5, out = 1.15, OPEN = 3, HEAD = 3.9, foot = s => door && s < OPEN - .01 ? HEAD : g0;      // with doors, the glass stops overhead and you walk in under the point
  const strip = t => t < 50 && t + 8 > 50 && L > 50 ? 50 : Math.min(L, t + 8);
  for (const g of [-1, 1]) {
    // upright glass on both sides of the point. s: along the point's own axis, which is also how far off it the wall has got
    const wall = (s, y, d = 0) => P(s - out - d, g * s, y), n = 4, H = s => roof(s - out, s) - .05;
    for (let i = 0; i < n; i++) { const a = w * i / n, b = w * (i + 1) / n; if (part === 1) outQuad(wall(a, foot(a)), wall(b, foot(a)), wall(b, H(b)), wall(a, H(a)), SEARSGLASS, 100); }
    if (part === 2) { outQuad(P(-out, 0, ridge(-out)), P(w - out, g * w, roof(w - out, w)), P(w, g * w, roof(w, w)), P(w, 0, ridge(w)), SEARSROOF, 60); for (let t = w; t < L; t = strip(t)) { const e = strip(t); outQuad(P(t, 0, ridge(t)), P(e, 0, ridge(e)), P(e, g * w, roof(e, w)), P(t, g * w, roof(t, w)), SEARSROOF, 60); } }
    if (part) continue;
    for (let i = 0; i <= n; i++) { const s = w * i / n; beam(wall(s, foot(s), .04), wall(s, H(s), .04), i ? .09 : .2, SEARSMULL, 1); }
    for (let y = 1.5; y < top - 1; y += 1.5) { const e = Math.min(w, (top + k * out - .05 - y) / (k + pitch)), s0 = g0 + y < foot(0) ? OPEN : 0; if (e > .2) beam(wall(s0, g0 + y, .04), wall(e, g0 + y, .04), .07, SEARSMULL, 1); }
    if (door) { beam(wall(0, HEAD, .04), wall(OPEN, HEAD, .04), .26, SEARSMULL, 1); outQuad(P(-out, 0, HEAD), P(w - out, g * w, HEAD), P(w + .5, g * w, HEAD), P(w + .5, 0, HEAD), '#cbb999'); lvl = 2; glow = 1.2; for (const [t, o] of [[1.6, 1], [3, 1], [3, 2.6]]) { const c = P(t, g * o, HEAD - .02); quad('flat', ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + a * .17, c[1], c[2] + b * .17]), '#fff2d6'); } glow = 0; }
    beam(wall(0, H(0), .02), wall(w, H(w), .02), .2, SEARSMULL, 1);
    outQuad(P(w - out, g * w, 12), P(w + .6, g * w, 12), P(w + .6, g * w, roof(w, w)), P(w - out, g * w, roof(w, w)), SEARSWALL);
    // the pitched roof: a triangle over the point, then a long strip, on a plain curb
    for (let t = w; t < L; t = strip(t)) { const e = strip(t); outQuad(P(t, g * (w - .06), 11), P(e, g * (w - .06), 11), P(e, g * (w - .06), roof(e, w)), P(t, g * (w - .06), roof(t, w)), SEARSWALL); beam(P(t, g * w, roof(t, w)), P(e, g * w, roof(e, w)), .16, SEARSMULL, 1); beam(P(t, g * w / 2, roof(t, w / 2) + .03), P(e, g * w / 2, roof(e, w / 2) + .03), .07, SEARSMULL, 1); }
    for (let t = 0; t <= L; t += 1.6) { const o = Math.min(w, t + out); beam(P(t, 0, ridge(t) + .03), P(t, g * o, roof(t, o) + .03), .08, SEARSMULL, 1); }
  }
  if (part) return; for (let t = -out; t < L; t = strip(t)) beam(P(t, 0, ridge(t) + .02), P(strip(t), 0, ridge(strip(t)) + .02), .18, SEARSMULL, 1);
  outQuad(P(L, -w, 11), P(L, w, 11), P(L, w, roof(L, w)), P(L, -w, roof(L, w)), SEARSWALL); outQuad(P(L, -w, roof(L, w)), P(L, w, roof(L, w)), P(L, 0, ridge(L)), P(L, 0, ridge(L)), SEARSWALL);
  if (door) for (const g of [-1, 1]) block(2, [P(OPEN - out - .2, g * OPEN, 0), P(OPEN - out + .3, g * (OPEN - .1), 0), P(w + 1, g * (w - .6), 0), P(w + 1, g * (w + 1), 0), P(w - out - .2, g * (w + .4), 0)].map(p => [p[0], p[2]]));
  else block(2, [[P(-1.6, 0, 0)], [P(w - 1, w + .6, 0)], [P(w + 1, w, 0)], [P(w + 1, -w, 0)], [P(w - 1, -w - .6, 0)]].map(([p]) => [p[0], p[2]]));
}
function searsPortal(F, u, dir, door) {     // u: where the point is along the wall. dir: which way the wall runs from it
  const at = (a, b) => [Math.min(u + dir * a, u + dir * b), Math.max(u + dir * a, u + dir * b)], bx = (a, b, y0, y1, d0, col = SEARSWALL) => xbox(F, ...at(a, b), y0, y1, d0, -.3, col), a = PROW.pier, b = a + PROW.door, g = ground(...F.P(u + dir * a, -1)), y0 = door ? LC + .1 : g - .4, y1 = 12.1;
  bx(PROW.w * Math.SQRT2 - .5, a, g - .6, 15, -1.5); bx(PROW.w * Math.SQRT2 - .5, b + 1.1, y1, 15, -1.5); bx(PROW.w * Math.SQRT2 - .6, b + 1.2, 14.95, 15.12, -1.62, '#c3b192');
  const [p, q] = at(a, b); outQuad(V(F, p, y0, -.5), V(F, q, y0, -.5), V(F, q, y1, -.5), V(F, p, y1, -.5), SEARSGLASS, 100);
  for (let i = 0; i <= 4; i++) { const v = p + (q - p) * i / 4; beam(V(F, v, y0, -.56), V(F, v, y1, -.56), .09, SEARSMULL, 1); } for (let y = y0; y < y1; y += 1.42) beam(V(F, p, y, -.56), V(F, q, y, -.56), .08, SEARSMULL, 1);
  if (door) { xbox(F, p, q, LC - .02, LC + .24, -1.9, -.3, '#3b4751'); lvl = 2; glow = 1.2; for (let v = p + 1; v < q; v += 2) flat(F, v - .2, v + .2, -1.5, -1.1, LC - .03, '#fff2d6'); glow = 0; block(2, F.poly(...at(PROW.w * Math.SQRT2 - .5, a), -1.7, 0)); block(2, F.poly(...at(b, b + 1.1), -.6, 0)); }
  else block(2, F.poly(...at(PROW.w * Math.SQRT2 - .5, b), -1.7, 0));
}
function searsLetters() {                   // slanted capitals with a pale line down the middle of every stroke
  return signCell(1024, 256, (g, w, h) => { g.fillStyle = SEARSWALL; g.fillRect(0, 0, w, h); g.setTransform(1, 0, -.2, 1, g.getTransform().e + 26, g.getTransform().f); g.font = `800 236px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const k = 900 / g.measureText('SEARS').width; g.translate(w / 2, h * .54); g.scale(k, 1); g.fillStyle = g.strokeStyle = '#1b2850'; g.lineWidth = 10; g.strokeText('SEARS', 0, 0); g.fillText('SEARS', 0, 0); g.strokeStyle = '#8c9dc4'; g.lineWidth = 3; g.strokeText('SEARS', 0, 0); });
}
function searsOutside() {
  lvl = 2; SEARSTIPS.forEach(T => searsProw(T, 0)); for (const [i, n] of [[1, 'searswall'], [2, 'searsroof']]) SEARSPANES.push(...outMesh(() => SEARSTIPS.forEach(T => searsProw(T, i)), n)); lvl = 2; const [N, W, S] = SEARSTIPS, sign = searsLetters();
  for (const [A, B, nx, nz, doorA, doorB] of [[N, W, R, R, 0, 1], [W, S, R, -R, 0, 0]]) {      // the two long walls that face the lots, from left to right as you face them
    const F = Frame(A[0], A[1], nx, nz), L = Math.hypot(B[0] - A[0], B[1] - A[1]), e = PROW.pier + PROW.door + 1.6; searsPortal(F, 0, 1, doorA); searsPortal(F, L, -1, doorB); lvl = 2;
    for (let i = 0; i < 5; i++) xbox(F, e, L - e, 9.9 + i * .29, 10.05 + i * .29, -.56, -.38, '#c4b08d');
    const w = 10.4, h = w / sign.a, m = L * .51, y = 11.75; glow = neon = 1; panel(F, m - w / 2, m + w / 2, y, y + h, -.47, '#ffffff', 'sign', sign.uv, 1); glow = neon = 0; SIGNAGE.push([F, m, y + h / 2, w, h, [1, .93, .8], .8]);
    const u = f => 14 + f * (L - 28), gy = v => ground(...F.P(v, -1.5));      // f: from the left, as you face the wall
    for (const [a, b] of [[.36, .47], [.5, .62]]) { const p = u(a), q = u(b), g = gy(p); for (let v = p; v < q - .1; v += .8) { xbox(F, v, v + .78, g - .3, g + 1.15 + .12 * Math.sin(v * 5), -2.3 - .08 * Math.sin(v * 3), -1, Math.round(v / .8) % 2 ? '#3d5733' : '#46623a'); } block(2, F.poly(p, q, -2.5, 0)); }
    { const v = u(.74), g = gy(v); xbox(F, v - .62, v + .62, g - .2, g + 2.3, -.5, -.38, '#a99a80'); xbox(F, v - .52, v + .52, g, g + 2.2, -.54, -.4, '#efece4'); xbox(F, v + .34, v + .42, g + 1, g + 1.08, -.62, -.5, '#777b7e'); }
    { const [p, q] = A === W ? [-2.7, 4.9] : [L - 4.9, L + 2.7], g = gy(A === W ? 1 : L - 1); xbox(F, p, q, g - .5, g + .55, -2.7, -.85, '#a9694f'); for (let v = p + .2; v < q - .5; v += .75) xbox(F, v, v + .73, g + .5, g + 1.05 + .1 * Math.sin(v * 4), -2.5, -1, Math.round(v / .75) % 2 ? '#3d5733' : '#46623a'); block(2, F.poly(p, q, -2.8, 0)); }      // the planter around the west point
    for (const [f, r, t] of [[.03, 1.1, 2.6], [.12, 1.5, 2.9], [.27, .8, 1.9], [.9, 1.4, 2.8]]) { const [x, z] = F.P(u(f), -3.2); if (canStand(2, x, z)) ballTree(x, z, r, t); } lvl = 2;
  }
}
// Inside: what the glass corners and roofs make of the store. A tall hall at the north and south doors, open to both floors, and at the west end of the
// path a glass corner on each floor. The solid parapets with a ledge of gravel around the openings are from a photograph taken upstairs in 2018.
function searsParapet(pts, skip, gap) {   // skip: the side along the glass. gap: where the escalators land
  const cx = (pts[0][0] + pts[2][0]) / 2, cz = (pts[0][1] + pts[2][1]) / 2, wall = '#efe9dc';
  pts.forEach((a, i) => {
    let b = pts[(i + 1) % 4]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; if ((cx - a[0]) * nx + (cz - a[1]) * nz < 0) { nx = -nx; nz = -nz; }
    let F = Frame(a[0], a[1], nx, nz); if (F.ux * (b[0] - a[0]) + F.uz * (b[1] - a[1]) < 0) F = Frame(b[0], b[1], nx, nz); lvl = 1;
    const u = gap && Math.abs((gap[0] - F.ox) * nx + (gap[1] - F.oz) * nz) < .4 ? (gap[0] - F.ox) * F.ux + (gap[1] - F.oz) * F.uz : null, top = H1 + .95;
    const long = (p, q, f) => { const n = Math.max(1, Math.round((q - p) / 6)); for (let k = 0; k < n; k++) f(p + (q - p) * k / n, p + (q - p) * (k + 1) / n); };
    if (i === skip) { box(F, 0, L, LC - .02, H1 + .02, 0, .16, wall, { bot: true }); return; }
    long(0, L, (p, q) => { box(F, p, q, LC - .02, H1 + .02, -.02, .16, wall, { bot: true, ao: 1 }); box(F, p, q, LC - .04, LC + .16, .14, .19, '#dba33a', { bot: true, ao: 1 }); });
    for (const [s, e] of u === null ? [[0, L]] : [[0, u - 2.05], [u + 2.05, L]]) {
      long(s, e, (p, q) => { box(F, p, q, H1, top, -.1, .16, wall, { ao: 1 }); box(F, p, q, H1 - .55, H1 - .3, .16, .68, wall, { bot: true, ao: 1, top: false }); box(F, p, q, H1 - .3, H1 - .2, .6, .68, wall, { ao: 1 }); flat(F, p, q, .16, .6, H1 - .22, '#aca290'); beam(V(F, p, top + .14, .03), V(F, q, top + .14, .03), .05, STEEL); });
      for (let v = s + .15, k = 0; v < e - .1; v += .3, k++) { const d = .24 + .28 * ((k * .618) % 1), r = .05 + .035 * ((k * .381) % 1); box(F, v - r, v + r, H1 - .22, H1 - .22 + r, d - r, d + r, ['#c9c0b0', '#978c7b', '#ddd5c6'][k % 3], { ao: 1 }); }
      for (let v = s + .1; v < e; v += 2.4) box(F, v - .02, v + .02, top, top + .14, .01, .05, STEEL, { top: false }); block(1, F.poly(s, e, -.25, .3)); RAILS.push({ lv: 1, F, p: s, q: e, y: H1, o: .03, h: 1.12, v: pts });
    }
  });
}
function searsRooms(a) {
  const W = SEARSW, hole = escHole(a), pane = (A, B, C, D) => { glow = 1; quad('glass', A, B, C, D, '#b9d2dc'); glow = 0; }, col = (x, z, lv) => { lvl = lv; wbox(x - .3, x + .3, lv * H1, lv ? UC : LC, z - .3, z + .3, '#f4f0e6', { top: false }); block(lv, rect(x - .34, x + .34, z - .34, z + .34)); };
  shop = a.sid; searsParapet(hole, -1, [a.esc[0] + 12, a.esc[1]]); searsParapet(SEARSROOMS[0], 0); searsParapet(SEARSROOMS[1], 2);
  for (const x of [-213.6, -201.5, -189.4, -177.3, -164.4]) for (const z of [hole[0][1] - .55, hole[2][1] + .55]) for (const lv of [0, 1]) if (x < -165 || z < 0) col(x, z, lv);      // none in the way of the mall entrance
  for (const T of SEARSTIPS) {
    const P = searsAt(T), y = (t, o) => searsRoof(t, o) - .2; lvl = 1;
    if (T[5]) {                            // the hall: a wall of glass over the doors, and a column at each inner corner
      const n = 6, f = 4.04; for (let i = 0; i < n; i++) { const p = -W + 2 * W * i / n, q = -W + 2 * W * (i + 1) / n; pane(P(f, p, H1), P(f, q, H1), P(f, q, y(f, q)), P(f, p, y(f, p))); }
      for (let i = 0; i <= n; i++) { const o = -W + 2 * W * i / n; beam(P(f + .06, o, H1), P(f + .06, o, y(f, o)), .1, SEARSBAR, 1); } for (const h of [H1 + .1, 7.2, 9.4, 11.6, 13.8, 16]) beam(P(f + .06, -W, h), P(f + .06, W, h), .08, SEARSBAR, 1);
      for (const g of [-1, 1]) { const q = P(12.05, g * (W + .35), 0); for (const lv of [0, 1]) col(q[0], q[2], lv); }
      for (const g of [-1, 1]) for (const o of [[W, 4.15]]) quad('flat', P(4.08, g * o[0], H1), P(4.08, g * o[1], H1), P(4.08, g * o[1], UC), P(4.08, g * o[0], UC), a.tone);      // what is left of the wall beside the glass
      // on the side away from the path: a bench and a pot with a palm
      const e = -177 + 2.95, s = T[1] + T[3] * 9.9; bench(e + .15, s, 0, Math.PI / 2 * 3); potPalm(e, s + T[3] * 1.75, 0);
    } else for (const lv of [0, 1]) {      // the glass corner: windows down to the floor on both sides of the point
      const y0 = lv * H1 + .02, n = 4; for (const g of [-1, 1]) {
        const at = (s, h) => P(s + .12, g * s, h), top = s => lv ? y(s, s) : LC; lvl = lv;
        for (let i = 0; i < n; i++) { const p = W * i / n, q = W * (i + 1) / n; pane(at(p, y0), at(q, y0), at(q, top(q)), at(p, top(p))); }
        for (let i = 0; i <= n; i++) { const s = W * i / n; beam(at(s, y0), at(s, top(s)), i ? .09 : .16, SEARSBAR, 1); }
        for (const h of lv ? [6.1, 7.05, 8.8, 10.9, 13, 15.1, 17.2] : [.1, 1.05, 2.9, 4.9]) { const s = lv ? Math.min(W, (y(0, 0) - h) / .55) : W; if (s > .2) beam(at(0, h), at(s, h), .08, SEARSBAR, 1); }
        block(lv, [P(-.5, 0, 0), P(W, g * (W + .5), 0), P(W + .4, g * W, 0), P(.6, 0, 0)].map(p => [p[0], p[2]]));
        if (lv) { lvl = 1; quad('flat', at(0, LC), at(W, LC), at(W, H1 + .04), at(0, H1 + .04), '#efe9dc'); }
      }
      for (const g of lv ? [-1, 1] : [1]) { potPalm(-227.6, 3 + g * 3.1, lv); bench(-226.2, 3 + g * 3.6, lv, g < 0 ? Math.PI : 0); }      // downstairs the way in takes up the north side
    }
  }
  shop = -1;
}
function potPalm(x, z, lv) { lvl = lv; palm(x, z, lv * H1, .85); block(lv, rect(x - .45, x + .45, z - .45, z + .45)); }
