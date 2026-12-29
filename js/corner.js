// Two stores that wrap the corners where the entrance hall opens into the food court: Hot Dog on a Stick and Vitamin World.
// A bar that turns the corner: the ends lean by t so the two faces meet. t is the tangent of half the turn.
function mbar(F, u0, u1, y0, y1, d0, d1, col, t0, t1, { top = true, bot = false, topCol, ao = 1, mat = 'flat', uv } = {}) {
  const a = d => u0 + d * t0, b = d => u1 - d * t1; panel(F, a(d0), b(d0), y0, y1, d0, col, mat, uv, undefined, ao); if (!t0) side(F, u0, y0, y1, d0, d1, col, mat, uv, undefined, ao); if (!t1) side(F, u1, y0, y1, d0, d1, col, mat, uv, undefined, ao);
  const lid = (y, c, f) => quad('flat', V(F, a(d0), y, d0), V(F, b(d0), y, d0), V(F, b(d1), y, d1), V(F, a(d1), y, d1), c, undefined, f); if (top) lid(y1, topCol || col, 1.08); if (bot) lid(y0, col, .6);
}
function cornerStand(s) {                  // food counter open on both faces
  const y = H1, H = UC - H1, G = s.side.F, faces = [[s.F, s.w, 0, s.side.t], [G, s.side.w, s.side.t, 0]], [front, accent, , , boards, crew] = COUNTER_LOOK[s.n], ink = COUNTER_INK[s.n], bg = '#34332d', e = .3, BK = 2.7, N = Object.keys(COUNTER_LOOK), row = N.indexOf(s.n), k = CAT.counter; lvl = 1; let cell = 0;
  const room = [s.F.P(0, 0), s.F.P(s.w, 0), G.P(s.side.w, 0), G.P(s.side.w, BK), G.P(BK * s.side.t, BK), s.F.P(0, BK)]; surface(room, [], y + .012, k.fl, 'floor2'); surface(room, [], y + 3.35, '#f1ece3', 'flat', .9);
  const sg = textSign(s.n, bg, ink, { h: 84, weight: 700, size: .8 });
  faces.forEach(([F, w, t0, t1], fi) => {
    const b = y + 2.95, t = y + 3.85, in0 = u => t0 ? BK * t0 : u, L0 = t0 ? BK * t0 : .12, L1 = t1 ? w - BK * t1 : w - .12;
    // sign band and the wall over it
    panel(F, 0, w, t, y + H + .04, 0, '#f3ecdf', 'flat', undefined, undefined, .9); let h = b;
    for (const [c, q] of [['#3a382f', .06], ['#c4c1ac', .035], ['#3a382f', .05], ['#c4c1ac', .035], [bg, .54], ['#c4c1ac', .035], ['#3a382f', .05], ['#c4c1ac', .035], ['#3a382f', .06]]) { const d = q > .3 ? -.26 : c === '#3a382f' ? -.33 : -.31; if (q > .3) glow = 1.1; mbar(F, 0, w, h, h + q, d, 0, c, t0, t1, { bot: true }); glow = 0; h += q; }
    glow = .9; mbar(F, 0, w, t - .015, t + .035, -.34, 0, '#d9dedb', t0, t1, { bot: true }); glow = 0; const sw = Math.min(w - .7, .58 * sg.a, 5); glow = 1.1; panel(F, w / 2 - sw / 2, w / 2 + sw / 2, (b + t) / 2 - sw / sg.a / 2, (b + t) / 2 + sw / sg.a / 2, -.27, '#ffffff', 'sign', sg.uv, 1); glow = 0;
    for (let u = .05; u < w; u += 1.6) box(F, u - .03, u + .03, t + .03, y + H, -.1, 0, '#e4dccd', { top: false }); mbar(F, 0, w, y + H - .5, y + H - .42, -.12, 0, '#e4dccd', t0, t1, { bot: true });
    // posts at the ends and on the corner
    mbar(F, 0, e, y, b, -.08, .3, '#ffe2cb', t0, 0, { mat: 'tile', uv: 1.6, top: false }); mbar(F, w - e, w, y, b, -.08, .3, '#ffe2cb', 0, t1, { mat: 'tile', uv: 1.6, top: false });
    // counter
    const c0 = t0 ? 0 : .5, c1 = t1 ? w : w - .5; mbar(F, c0, c1, y, y + 1.05, .1, .75, front, t0, t1, { topCol: '#e8e1d4', ao: .85 }); panel(F, c0 + .1 * t0, c1 - .1 * t1, y, y + .14, .085, '#2b2624'); for (const q of [.26, .92]) panel(F, c0 + .1 * t0, c1 - .1 * t1, y + q, y + q + .035, .085, accent);
    const a0 = e + .05, a1 = w - e - .05, n = Math.round((a1 - a0) / .42), q = (a1 - a0) / n, m = y + .605; for (let i = 0; i < n; i++) { const u = a0 + q * (i + .5), r = i % 2 ? .085 : .15; quad('flat', V(F, u - r, m, .08), V(F, u, m - r, .08), V(F, u + r, m, .08), V(F, u, m + r, .08), accent, undefined, .95); }
    // register, lemonade, food case
    const at = fi ? [.72, .5, .28] : [.22, .48, .72]; { const u = w * at[0]; box(F, u - .22, u + .22, y + 1.05, y + 1.38, .3, .62, '#55585c'); }
    for (const [du, c] of [[-.32, '#f6dc5a'], [0, '#d8283a'], [.32, '#63bf3c']]) { const [x, z] = F.P(w * at[1] + du, .42); cyl(x, z, y + 1.05, y + 1.13, .15, .15, 14, '#c7cacb'); cyl(x, z, y + 1.13, y + 1.52, .14, .14, 14, c); cyl(x, z, y + 1.52, y + 1.6, .15, .13, 14, '#e9ecec'); }
    { const u = w * at[2]; box(F, u - .4, u + .4, y + 1.05, y + 1.55, .25, .7, '#c7cacb'); glow = 1.15; panel(F, u - .35, u + .35, y + 1.1, y + 1.5, .245, '#ffe2a6'); glow = 0; for (let i = 0; i < 5; i++) { panel(F, u - .29 + i * .13, u - .23 + i * .13, y + 1.18, y + 1.44, .24, '#b9743a'); panel(F, u - .268 + i * .13, u - .252 + i * .13, y + 1.12, y + 1.18, .24, '#e6cfa0'); } }
    // back wall: lit boards over the equipment
    panel(F, L0, L1, y + 1.75, y + 3.1, BK + .02, '#2a2826'); const nb = Math.max(2, Math.round((L1 - L0) / 1.75)), bw = (L1 - L0) / nb; for (let i = 0; i < nb; i++, cell++) { const c = cell % 4 / 4, v0 = 1 - (row + 1) / N.length, v1 = 1 - row / N.length; panel(F, L0 + bw * i, L0 + bw * (i + 1), y + 1.8, y + 3.06, BK - .02, '#ffffff', 'menus', [c, v0, c + .25, v0, c + .25, v1, c, v1], 1.15); }
    panel(F, L0, L1, y, y + 1.75, BK, '#ffffff', 'merch', cellUV('menu', 0, 1, 0, .48), .9); panel(F, L0, L1, y + 3.05, y + 3.4, BK - .05, accent); if (!t0) side(F, .12, y, y + 3.35, .3, BK, k.wall); if (!t1) side(F, w - .12, y, y + 3.35, .3, BK, k.wall);
    glow = 1.15; for (let u = w * .25; u < w; u += w * .5) flat(F, u - .55, u + .55, 1.4, 1.7, y + 3.34, '#fff7e6'); glow = 0;
    for (const u of fi ? [.55] : [.34, .7]) post(F, w * u, 1.35, 1, 1, crew); block(1, F.poly(0, w, 0, BK)); gateAt(s.n, 1, F, e, w - e, 2.95, { d: .1, y0: 1.06, sill: 1, sid: s.sid });
  });
  s.counter = 1;
}
function sideFront(s, y, H, k, q) {        // the same shop front again, round the corner. The corner is at the far end of this face
  const { F, w } = s.side, { bg, fg, e, top, sb, sc2, open: wide, h, sg } = q, dw = wide ? w - e * 2 - .8 : Math.min(3.2, w * .4), a = w / 2 - dw / 2, b = w / 2 + dw / 2, lv = s.lv; shop = -1;
  panel(F, 0, w, y + sb, y + H + .04, 0, STONE, 'tile', 2); glow = .92; box(F, 0, w + .07, y + top, y + sb, -.07, .3, bg, { bot: true, ao: 1 }); glow = 0; for (const [p, r] of [[0, e], [w - e, w + .05]]) box(F, p, r, y, y + top, -.05, .3, h % 2 ? bg : STONE, { mat: h % 2 ? 'flat' : 'tile', uv: 2, top: false });
  const sw = Math.min(w - .5, 6); glow = .92; panel(F, w / 2 - sw / 2, w / 2 + sw / 2, y + sc2 - sw / sg.a / 2, y + sc2 + sw / sg.a / 2, -.085, '#ffffff', 'sign', sg.uv, 1); glow = 0; open(lv, F.poly(a, b, -.2, .5), s.n); gateAt(s.n, lv, F, wide ? e + .4 : a, wide ? w - e - .4 : b, top, { d: .1, sid: s.sid });
  if (wide) { for (const u of [e + .2, w - e - .2]) box(F, u - .2, u + .2, y, y + top, 0, .3, STEEL, { top: false }); return; }
  shop = s.sid || 0; for (const [p, r, cut] of [[e, a, 0], [b, w - e, 1.36]]) {
    box(F, p, r, y, y + .35, 0, .28, bg, { topCol: bg }); panel(F, p, r, y + .35, y + top, .1, '#dfe9e8', 'glass'); for (const u of [p, r]) box(F, u - .035, u + .035, y + .35, y + top, .06, .14, h % 4 === 1 ? '#8d6a44' : STEEL, { top: false });
    const z = r - cut + (cut ? e : 0); box(F, p, z, y, y + .35, .3, 1.35, CREAM2); block(lv, F.poly(p, r, 0, 1.4)); for (let u = p + .5; u < z - .25; u += .9) { const hh = .45 + rnd() * .7; box(F, u - .28, u + .28, y + .35, y + .35 + hh, .55, 1.05, pick(['#e9e0d2', '#7a5236', '#d9cbb4'])); box(F, u - .16, u + .16, y + .35 + hh, y + .6 + hh, .68, .92, pick(SOFT)); }
    panel(F, p, z, y + .35, y + 2.4, 1.36, '#ffffff', 'merch', cellUV(k.c[0]), .85);
  }
}
// The wide store across the corner of the food court. F is the slanted front, G its windows on the straight wall, A the room itself, square to the building.
function gymboree(s) {
  const y = H1, H = UC - H1, F = s.F, w = s.w, G = s.side.F, gw = s.side.w, A = Frame(35, -13.55, 1, 0), c0 = 6.05, aw = c0 + gw, D = 12, rh = 3.7, top = 3.25, sb = 4.2, bg = '#5b3f8f', fg = '#ffe06a', sp = SPEC[s.n], sg = textSign(s.n, bg, fg, { h: 84, weight: 700, size: .78 }); lvl = 1;
  const face = (Q, L, wins, sw) => {        // sign band, wall over it, display windows
    panel(Q, 0, L, y + sb, y + H + .04, 0, STONE, 'tile', 2); glow = .92; box(Q, 0, L, y + top, y + sb, -.07, .3, bg, { bot: true, ao: 1 }); for (const h of [top + .05, sb - .1]) box(Q, 0, L, y + h, y + h + .05, -.1, -.07, sp.fix); panel(Q, L / 2 - sw / 2, L / 2 + sw / 2, y + (top + sb) / 2 - sw / sg.a / 2, y + (top + sb) / 2 + sw / sg.a / 2, -.085, '#ffffff', 'sign', sg.uv, 1); glow = 0;
    for (const [p, q] of wins) { box(Q, p, q, y, y + .35, 0, .28, sp.acc, { topCol: sp.acc }); panel(Q, p, q, y + .35, y + top, .1, '#dfe9e8', 'glass'); const n = Math.max(1, Math.round((q - p) / 2.2)); for (let i = 0; i <= n; i++) { const u = p + (q - p) * i / n; box(Q, u - .035, u + .035, y + .35, y + top, .06, .14, '#f4efe2', { top: false }); } box(Q, p, q, y, y + .35, .3, 1.35, CREAM2); side(Q, p, y + .35, y + 2.55, .3, 1.36, sp.wall); side(Q, q, y + .35, y + 2.55, .3, 1.36, sp.wall); }
  };
  const E = 2.1, a = 8.6, b = 13, W2 = 16.7; face(F, w, [[E, a], [b, W2 - E]], 5.6); face(G, gw, [[.45, gw / 2 - .12], [gw / 2 + .12, gw - .45]], 3.6);
  for (const [Q, p, q] of [[F, 0, E], [F, W2 - E, w], [G, 0, .45], [G, gw / 2 - .12, gw / 2 + .12], [G, gw - .45, gw]]) box(Q, p, q, y, y + top, -.05, .3, bg, { top: false });
  // floor and ceiling run from the slanted front to the back of the room
  const [m, c] = FLOORS[s.n], sheet = (h, col, mat, k, f) => { const P = (u, d) => V(A, u, y + h, d), T = [[c0, 0], [0, 0], [0, -13.75], [.55, -14]]; quad(mat, ...T.map(t => P(...t)), col, T.flatMap(([u, d]) => [u / k, d / k]), f); flat(A, .02, aw - .1, 0, D, y + h, col, mat, k, f); };
  sheet(.012, c, m, 1.8, 1); sheet(rh, '#f1ece3', 'ceil', 1.22, .86);
  side(A, .12, y, y + rh, -13.6, D, sp.wall); side(A, aw - .12, y, y + rh, .3, D, sp.wall); panel(A, .12, aw - .12, y, y + rh, D, sp.wall);
  { const p = F.P(W2 - E, 1.36), q = G.P(.45, 1.36), u = [p[0], y, p[1]], v = [q[0], y, q[1]]; quad('flat', u, v, [v[0], y + rh, v[2]], [u[0], y + rh, u[2]], sp.wall, undefined, .96); }      // back of the corner between the windows
  const X = 28.6, z1 = -11.48, N = Frame(X, z1, -1, 0); panel(N, 0, 1.95, y, y + rh, 0, sp.wall, 'flat', undefined, .94);      // the thin end is walled off
  glow = 1.15; for (let d = -4; d < D - 1; d += 3.2) for (const u of d < 0 ? [2.1] : [aw * .25, aw * .75]) flat(A, u - .55, u + .55, d - .16, d + .16, y + rh - .01, '#fff7e6'); glow = 0;
  // where you can walk
  block(1, s.poly); open(1, [F.P(8.3, .5), F.P(w - .3, .5), A.P(c0 + .5, .6), A.P(.5, .6), A.P(.5, -6.1)], s.n); open(1, A.poly(.4, aw - .4, .3, D - .5), s.n); block(1, F.poly(-.1, a, -.1, 1.4)); block(1, F.poly(b, w + .1, -.1, 1.4)); block(1, G.poly(-.2, gw, -.1, 1.4)); block(1, [F.P(b, 1.3), F.P(W2 - E, 1.4), G.P(.45, 1.45), G.P(.3, 0), F.P(w, 0)]); open(1, F.poly(a + .1, b - .1, -.3, .7), s.n); gateAt(s.n, 1, F, a, b, top, { d: .1, sid: s.sid });
  // stock: the room as a store of its own, then the windows
  const room = { n: s.n, cat: s.cat, lv: 1, F: A, w: aw, D }; planStore(room, { open: 1, L0: -6.2, bg, fg }); Object.assign(s, { parts: room.parts, K: room.K, seed: room.seed, room });
  const go = f => s.parts.push(f), K = room.K; windows({ ...K, F, w: W2 }, go, { e: E, a, b }); windows({ ...K, F: G, w: gw }, go, { e: .45, a: gw / 2 - .12, b: gw / 2 + .12 }); go(() => BAY.mirror(N, 0, 1.95, K));
}
