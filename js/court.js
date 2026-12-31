// The garden court under the food court, from photographs: a sunken stone floor between two single escalators, planting in the middle, big white pots.
// The 2018 photographs also show glass-roofed stands down here. They are left out: this is remembered as an open plaza.
{ const skin = (n, k) => { STORES.find(s => s.n === n).skin = k; }; skin("Victoria's Secret", ['#efe5d2', '#17130f', 'frame']); }
function brickTexture() {
  const [c, g] = canvas(256, 256); g.fillStyle = '#8f8178'; g.fillRect(0, 0, 256, 256); const H = 256 / 16, W = 256 / 6; for (let r = 0; r < 16; r++) for (let i = -1; i < 7; i++) { g.fillStyle = pick(['#6b3a2c', '#5a3027', '#75432f', '#4c2a25', '#803f2d', '#63392e']); g.fillRect(i * W + (r % 2) * W / 2 + 1, r * H + 1, W - 2.4, H - 2.4); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(i * W + (r % 2) * W / 2 + 1, r * H + H - 4, W - 2.4, 2.4); } return tex(c);
}
function bannerTexture() {
  const [c, g] = canvas(768, 384); g.fillStyle = '#7b2f38'; g.fillRect(0, 0, 768, 384); g.strokeStyle = '#e9c98a'; g.lineWidth = 5; g.strokeRect(18, 18, 732, 348); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fbeed2'; g.font = `600 78px ${SERIF}`; g.fillText('Food Court', 384, 118); g.font = `400 42px ${SERIF}`; g.fillText('Upstairs, under the big skylight', 384, 208); g.fillStyle = '#e9c98a'; g.fillRect(264, 280, 240, 6); return tex(c, false, 8);
}
function bigPot(x, z, lv, y) {            // ribbed white planter with upright striped leaves
  lvl = lv; const c = '#f1ece2'; cyl(x, z, y, y + .12, .4, .42, 18, c, { cap: false }); cyl(x, z, y + .12, y + .62, .42, .47, 18, c, { cap: false }); for (const h of [.14, .2, .26, .54]) cyl(x, z, y + h, y + h + .025, .455 + h * .06, .455 + h * .06, 18, '#e3dccf', { cap: false }); cyl(x, z, y + .62, y + .76, .53, .55, 18, c, { cap: false }); cyl(x, z, y + .755, y + .76, .55, .55, 18, '#e9e2d6'); cyl(x, z, y + .7, y + .763, .47, .47, 16, '#4b3626');
  for (let i = 0; i < 17; i++) { const a = i * 2.4, r = .05 + (i % 6) * .055, h = .62 + rnd() * .38, w = .045 + rnd() * .02, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, lx = Math.cos(a) * .12 * (r / .3), lz = Math.sin(a) * .12 * (r / .3), b = a + 1.2 + rnd(), bx = Math.cos(b) * w, bz = Math.sin(b) * w, y0 = y + .74, P = (t, s, q) => [X + lx * t + bx * s * q, y0 + h * t, Z + lz * t + bz * s * q]; for (const [s0, s1, k] of [[-1, 1, 1]]) { quad('flat', P(0, s0, .8), P(0, s1, .8), P(.55, s1, 1), P(.55, s0, 1), '#6f8f4a', undefined, .8 + rnd() * .3); quad('flat', P(.55, s0, 1), P(.55, s1, 1), P(1, 0, 0), P(1, 0, 0), '#86a65a', undefined, .95 + rnd() * .3); quad('flat', P(.02, .55, 1), P(.02, 1.05, .9), P(.8, .6, 1), P(.8, .5, 1), '#d9d68a', undefined, 1); } }
  block(lv, rect(x - .5, x + .5, z - .5, z + .5));
}
function pier(x, z, lv = 0) {             // square column clad in brown marble
  const y = lv * H1, c = '#d39a7c'; lvl = lv; COLS[lv].push([x, z]); wbox(x - .44, x + .44, y, y + LC, z - .44, z + .44, c, { mat: 'marbleflat', uv: 4.6, top: false }); wbox(x - .47, x + .47, y, y + .16, z - .47, z + .47, '#8f5f4a'); wbox(x - .47, x + .47, y + LC - .1, y + LC, z - .47, z + .47, '#e7c9b2', { top: false, bot: true }); block(lv, rect(x - .5, x + .5, z - .5, z + .5));
}
function gardenCourt() {
  const y = -DROP, Q = Math.PI / 2; lvl = 0;
  // planted island: low curb of dark stone, lawn, shrubs, two small palms
  { const cx = 9.7, cz = 4.1, rx = 1.8, rz = 1.35, N = 28, P = (i, k, h) => { const a = i / N * 6.2832; return [cx + Math.cos(a) * rx * k, y + h, cz + Math.sin(a) * rz * k]; }; for (let i = 0; i < N; i++) for (const [k0, h0, k1, h1, c] of [[1, 0, 1.02, .3, '#4b4643'], [1.02, .3, .97, .4, '#5a5450'], [.97, .4, .86, .4, '#686159'], [.86, .4, .84, .3, '#4b4643']]) quad('flat', P(i, k0, h0), P(i + 1, k0, h0), P(i + 1, k1, h1), P(i, k1, h1), c, undefined, .9 + .2 * Math.cos(i / N * 6.28 - .8)); surface(Array.from({ length: N }, (_, i) => { const p = P(i, .85, 0); return [p[0], p[2]]; }), [], y + .31, '#64834a', 'floor2', 1.05); for (const [a, b, r] of [[-.8, .35, .48], [.75, .5, .42], [.2, -.65, .45], [-.85, -.45, .36]]) shrub(cx + a, cz + b, y + .3, r); palm(cx - .15, cz + .05, y - .28, .95); palm(cx + .75, cz - .35, y - .3, .62); block(0, Array.from({ length: N }, (_, i) => { const p = P(i, 1.12, 0); return [p[0], p[2]]; })); }
  for (let i = 0; i < 192; i++) rnd();      // two stands stood here and used this many random numbers: without them, everything laid out later would change
  for (const [x, z] of [[7.05, 12.55], [12.35, 12.55], [7.05, -4.15], [12.35, -4.15]]) bigPot(x, z, 0, 0); for (const [x, z] of [[6.75, 9.9], [12.65, -1.5]]) bigPot(x, z, 0, y);
  const w = '#efe8d6', l = '#d9d0ba'; for (const z of [-.2, 5.9, 8.2]) bench(6.3, z, 0, -Q, w, l); for (const z of [.4, 3, 5.6]) bench(13.1, z, 0, Q, w, l); bench(9.7, 6.15, 0, 2 * Q, w, l); bench(9.7, 2.05, 0, 0, w, l); bench(9.7, -5.7, 0, 2 * Q, w, l); bench(21.4, 9.4, 0, -Q, w, l); bench(-.4, 9.6, 0, Q, w, l);
  for (const [x, z] of [[5.95, -6.9], [18.05, -6.9], [.9, 6.9], [21, 6.4], [-2.6, 1.95], [-2.6, 14.05], [5.95, 18.6], [18.05, 18.6]]) pier(x, z);
  // small lights low in the walls beside the steps
  glow = 1.3; const q = PITS[1]; q.F.forEach((F, i) => { for (const [u, d] of [[-.52, 1], [q.steps[i][4] + .52, -1]]) side(F, u - .008 * d, y + .16, y + .27, .5, .74, '#e6f29a'); }); glow = 0;
  // banner hung in the opening
  lvl = 1; { const X = 9.7, Z = 1.2, W = 3.7, h = W / 2, b = H1 + 1.7; for (const F of [Frame(X - W / 2, Z - .02, 0, -1), Frame(X + W / 2, Z + .02, 0, 1)]) { const G = Frame(F.nz > 0 ? X + W / 2 : X - W / 2, Z - F.nz * .02, 0, F.nz); glow = .95; panel(G, 0, W, b, b + h, 0, '#ffffff', 'banner', undefined, 1); glow = 0; } for (const g of [0, h]) beam([X - W / 2 - .05, b + g, Z], [X + W / 2 + .05, b + g, Z], .06, '#d9d5cc', 1); for (const g of [-1, 1]) beam([X + g * W * .42, b + h, Z], [X + g * .36, UC + FOOD.up, Z], .015, '#8d9192', 1); }
}
