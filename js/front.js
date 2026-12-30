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
