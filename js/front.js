// The food court entrance as photographed from the parking lot in 2017: stone front stepping back to the doors under white edges, green letters,
// and on the wall to the left the panel of lit glass cubes that carried the 25-foot water wall described when the mall opened in 1988.
function foodLetters(g, sx = 1, sy = 1, ox = 0, oy = 0) {
  const t = 'The Food Court', s = 118; g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `700 ${s}px ${SERIF}`; const W = g.measureText(t).width, k = 990 / W; g.setTransform(k * sx, 0, 0, sy, 17 * sx + ox, oy); let x = 0;
  [...t].forEach((ch, i) => { const up = ch !== ch.toLowerCase(); g.font = `700 ${s * (up ? 1.12 : 1)}px ${SERIF}`; g.fillText(ch, x, 124 + [0, -5, 3][i % 3]); g.lineWidth = 3; g.strokeStyle = '#ffffff'; g.strokeText(ch, x, 124 + [0, -5, 3][i % 3]); g.font = `700 ${s}px ${SERIF}`; x += g.measureText(ch).width; });
}
function letterTexture() { const [c, g] = canvas(1024, 160); foodLetters(g); const q = tex(c, false, 8); q.wrapS = q.wrapT = THREE.ClampToEdgeWrapping; return q; }
function foodFront(F, s0, e) {              // F faces the doors; u runs from the inner corner (0) to the theater wall (17). The opening and the letters are centered on the doors
  const m = (s0 + e) / 2, s = m * 2 - e + 1.8, y = H1, T = 15.4, tile = ['#ffffff', 'tile', 4.2], W = '#f6f0e4', R = e - 1.7, edge = (a, b, h, d) => xbox(F, a, b, h - .07, h + .07, d - .07, d + .12, W);
  xbox(F, -.4, e + .4, y + 6.9, T, -2.8, 0, ...tile); xbox(F, R, e + .4, y - .6, y + 6.9, -2.8, 0, ...tile); edge(-.4, R, y + 6.9, -2.8); xbox(F, -.5, e + .5, T - .02, T + .16, -2.95, .3, W);
  xbox(F, 0, R, y + 5.5, y + 6.9, -1.75, 0, ...tile); xbox(F, -.4, s - 1.9, y - .6, y + 5.5, -1.75, 0, ...tile); edge(s - 1.9, R, y + 5.5, -1.75);
  xbox(F, s - 1.9, R, y + 3.7, y + 5.5, -.85, 0, ...tile); xbox(F, s - 1.9, s - .1, y - .6, y + 3.7, -.85, 0, ...tile); edge(s - .1, R, y + 3.7, -.85);
  for (const [a, b, d] of [[R, e + .4, -2.9], [-.4, s0 - 1.9, -1.85], [s0 - 1.9, s0 - .1, -.95]]) block(2, F.poly(a, b, d, 0)); for (const [a, b, d] of [[s0 - 1.9, s - 1.9, -1.85], [s0 - .1, s - .1, -.95]]) later(2, F.poly(a, b, d, 0));      // the rest once the layout is done, so that nothing else moves
  lvl = 2; glow = 1.3; for (let u = m - 3.6; u < R; u += 2.4) flat(F, u - .16, u + .16, -.55, -.23, y + 3.69, '#fff2d6'); for (let u = s - .6; u < R; u += 2.8) flat(F, u - .16, u + .16, -1.5, -1.18, y + 5.49, '#fff2d6'); glow = 0;
  const w = 8.2, h = w * 160 / 1024, a = m - w / 2, b = y + 7.45; for (let k = 5; k >= 0; k--) { glow = neon = 1; panel(F, a, a + w, b, b + h, -2.86 - (5 - k) * .032, k ? '#0d4a44' : '#2f9a86', 'letters', [0, 0, 1, 0, 1, 1, 0, 1], 1); glow = neon = 0; }
  SIGNAGE.push([F, a + w / 2, b + h / 2, w, h, [.3, 1, .8], 1.1, 'food']);
}
function waterWall(G, L) {                  // glass cubes lit from behind, water coming down the face of them into a stone basin
  const y = H1, T = y + 7.6, W = '#f6f0e4', tile = ['#ffffff', 'tile', 4]; lvl = 2;
  glow = 1.12; for (let u = .3; u < L - .4; u += 2.6) { const v = Math.min(L - .3, u + 2.6); for (let h = y + .3; h < T - .1; h += 2.44) { const t = Math.min(T, h + 2.44), k = .74 + .3 * (1 - Math.abs((h - y) / 7.6 - .4)) * (1 - .35 * Math.abs((u - .3) / L - .45)); panel(G, u, v, h, t, -.56, '#a3c9b6', 'block', [u / .84, h / .84, v / .84, h / .84, v / .84, t / .84, u / .84, t / .84], k); } } glow = 0;
  for (const u of [.12, L - .3]) xbox(G, u, u + .18, y, T + .15, -.68, -.38, W); xbox(G, .12, L - .12, T, T + .16, -.78, -.38, W);
  xbox(G, 0, L, y - .6, y + .56, -2.75, -2.4, ...tile); for (const u of [0, L - .35]) xbox(G, u, u + .35, y - .6, y + .56, -2.42, -.42, ...tile); glow = 1; flat(G, .3, L - .3, -2.42, -.4, y + .14, '#4f8f8a'); glow = 0;
  WATER.push({ pts: G.poly(.35, L - .35, -2.4, -.45), y: y + .4, out: 1 }); WATER.push({ wall: [V(G, .32, y + .38, -.6), V(G, L - .32, y + .38, -.6), V(G, L - .32, T - .02, -.6), V(G, .32, T - .02, -.6)], n: L * .3, out: 1 });
  for (let k = 0; k < 9; k++) { const [x, z] = G.P(L * (k + .5) / 9, -.85); FOUNTAINS.push([x, z, .16, y + .36]); }
  block(2, G.poly(-.1, L + .1, -3, .5));
}
function ballTree(x, z, r, h) { const y = ground(x, z); lvl = 2; if (h) cyl(x, z, y, y + h, .1, .08, 7, '#6a5138', { cap: false }); for (let i = 0; i < 3; i++) shrub(x, z, y + h - .1 + i * r * .42, r * [.9, 1, .75][i]); block(2, rect(x - r * .7, x + r * .7, z - r * .7, z + r * .7)); }
function posterCase(F, u, y, i) { xbox(F, u - .64, u + .64, y + .74, y + 2.62, -.56, -.38, '#4a4d50'); glow = 1.05; panel(F, u - .57, u + .57, y + .825, y + 2.535, -.58, '#ffffff', 'cine', cinePoster(i), 1); glow = 0; }      // one of the six movies playing inside
function foodApproach() {
  waterWall(Frame(26, 60.8, -1, 0), 11.2);
  cypress(41.5, 50.2, H1, 5.2); ballTree(41.2, 52.6, .95, 1.5); ballTree(41.6, 55, .8, .1); ballTree(41.4, 57.3, .75, .1);
  const F = Frame(43, 60, 0, -1); [2.6, 5.2, 14, 18.5, 23, 27.5, 32].forEach((u, i) => posterCase(F, u, H1, i % 6)); xbox(F, 8.4, 10.6, H1 - .2, H1 + 2.4, -.5, -.38, '#c9927c');
}

// The main entrance, the one with the horse, as photographed from the parking lot on March 23, 2018: no towers, but one broad tiled front with a deep
// opening that steps back twice under thin white edges, walls of glass block down its left side, a long low canopy over the doors, and the horse in
// a niche at the right. The right end of the front lies outside the picture and is a guess, and so are the measurements, taken from its perspective.
// Across the front, metres to the right of the middle of the doors. out: how far each layer stands in front of the building. top: how high its opening is.
const MF = { l: -14.9, r: 15, h: 14.7, outer: { l: -10.6, r: 11, top: 11, out: 4.6 }, inner: { l: -9.2, r: 10.2, top: 8.1, out: 2.4 }, canopy: { l: -7, r: 6.5, y0: 3.1, y1: 5.1, out: 1.5 }, niche: [6.65, 10.15] };
function mainFront(F, s, e) {               // F faces the doors
  const m = (s + e) / 2, W = '#f6f0e4', tile = ['#ffffff', 'tile', 4.2], A = MF.outer, B = MF.inner, C = MF.canopy, X = (a, b, y0, y1, d0, d1, ...k) => xbox(F, m + a, m + b, y0, y1, d0, d1, ...k), edge = (a, b, y, d) => X(a, b, y - .08, y + .08, d - .08, d + .14, W), rim = (a, y0, y1, d) => X(a - .05, a + .05, y0, y1, d - .08, d + .1, W); lvl = 2;
  X(MF.l, A.l, -.6, MF.h, -A.out, 0, ...tile); X(A.r, MF.r, -.6, MF.h, -A.out, 0, ...tile); X(A.l, A.r, A.top, MF.h, -A.out, 0, ...tile); edge(A.l, A.r, A.top, -A.out); rim(A.l, 0, A.top, -A.out); rim(A.r, 0, A.top, -A.out); X(MF.l - .1, MF.r + .1, MF.h, MF.h + .16, -A.out - .1, .1, W);
  X(A.l, B.l, -.6, A.top, -B.out, 0, ...tile); X(B.r, A.r, -.6, A.top, -B.out, 0, ...tile); X(B.l, B.r, B.top, A.top, -B.out, 0, ...tile); edge(A.l, A.r, A.top - .75, -B.out); edge(B.l, B.r, B.top, -B.out); rim(B.r, 0, B.top, -B.out);
  X(C.l + 1.4, C.r - 2, 6.55, 6.68, -1, -.3, W);      // a shelf on the wall over the canopy
  X(C.l, C.r, C.y0, C.y1, -C.out, -.3, ...tile); edge(C.l, C.r, C.y1, -C.out); edge(C.l, C.r, C.y0, -C.out);
  // glass block in the two walls that face right
  glow = 1; for (const [a, d0, d1, y0, y1] of [[A.l, -A.out + .45, -B.out - .3, 2.1, A.top - .5], [B.l, -B.out + .35, -.75, 2.1, B.top - .4]]) { const u = m + a + .03, k = .84; quad('block', V(F, u, y0, d0), V(F, u, y0, d1), V(F, u, y1, d1), V(F, u, y1, d0), C3MF, [d0 / k, y0 / k, d1 / k, y0 / k, d1 / k, y1 / k, d0 / k, y1 / k]); for (const y of [y0, y1]) xbox(F, u - .02, u + .05, y - .05, y + .05, d0, d1, W); for (const d of [d0, d1]) xbox(F, u - .02, u + .05, y0, y1, d - .05, d + .05, W); } glow = 0;
  // beside the doors: a pier of glass block and another bay of glass. Those bays had doors too; the hall behind them is narrower here
  for (const g of [-1, 1]) { const at = (a, b) => g < 0 ? [m - b, m - a] : [m + a, m + b], [p, q] = at(3.05, 3.65), [t, v] = at(3.65, 5.6), k = .84; glow = 1; panel(F, p, q, -.1, C.y0, -.5, '#e2d6b8', 'block', [p / k, 0, q / k, 0, q / k, C.y0 / k, p / k, C.y0 / k], 1); glow = 0; xpanel(F, t, v, -.1, C.y0, -.46, '#39474b'); for (const u of [t, (t + v) / 2, v]) xbox(F, u - .045, u + .045, -.1, C.y0, -.56, -.42, STEEL); for (const y of [.12, 1.02, 2.5]) xbox(F, t, v, y - .05, y + .05, -.54, -.42, STEEL); }
  glow = 1.25; for (let u = -8.6; u < 10; u += 3.1) flat(F, m + u - .16, m + u + .16, -A.out + .9, -A.out + 1.22, A.top - .01, '#fff2d6'); for (let u = -8; u < 9; u += 2.7) flat(F, m + u - .14, m + u + .14, -B.out + .4, -B.out + .68, B.top - .01, '#fff2d6'); for (let u = -5.4; u < 6; u += 2.7) flat(F, m + u - .16, m + u + .16, -1.1, -.78, C.y0 - .01, '#fff2d6'); glow = 0;
  for (const [a, b, d] of [[MF.l, A.l, A.out], [A.r, MF.r, A.out], [A.l, B.l, B.out], [B.r, A.r, B.out]]) block(2, F.poly(m + a, m + b, -d, 0));
  const w = 3.3, c = m + (MF.l + A.l) / 2; mallLetters(F, c, 7.2, w, -A.out - .04); SIGNAGE.push([F, c, 9.2, 3.6, 5, [.3, .95, .95], .9, 'mall']);      // ring of tiles and three lines of teal letters on the wall to the left
}
const C3MF = [.8, .72, .56];
function mainApproach(D) {                  // cypresses in the left corner under the opening, clipped shrubs at their feet, white urns by the doors, a row of posts along the drive
  const at = (r, d) => D.F.P(D.w / 2 - r, d);
  for (const [r, d, h] of [[-7.9, 3.5, 9.6], [-6.5, 3.2, 7]]) { const [x, z] = at(r, d); cypress(x, z, ground(x, z), h); }
  ownDice(() => { for (const [r, d, k] of [[-9.6, 3.1, .5], [-8.8, 3.1, .5], [-7.2, 2.5, .45], [-12.6, 5.4, .75]]) { const [x, z] = at(r, d); ballTree(x, z, k, 0); } });
  for (const r of [-3.4, 3.4]) { const [x, z] = at(r, 1.95); urnBin(x, z, 2); }
  for (let r = -9; r <= 9; r += 3) { const [x, z] = at(r, 7.7); postAt(x, z); }
}
