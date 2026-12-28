// The food court roof and counters, from photographs: four eight-sided tents in a square, tiled columns where they meet,
// star-shaped light wells round the column heads, ceilings stepping down to the counters, a ribbed sign band.
function mosaicTexture() {                // small tiles: rose at the foot and head of the column, breaking up into white between
  const W = 28, H = 72, q = 12, [c, g] = canvas(W * q, H * q); g.fillStyle = '#d8d0c4'; g.fillRect(0, 0, W * q, H * q); const rose = ['#d6a09c', '#dcaaa6', '#cd9490', '#d9a5a0'], pale = ['#f0ebe1', '#e9e3d8', '#f4f0e7', '#e6ded2'];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const h = H - 1 - j, a = i / W * 6.2832, lo = 17 + 4 * Math.sin(a * 2 + 1) + 2 * Math.sin(a * 5), hi = H - 20 + 7 * Math.sin(a + 2) + 2 * Math.sin(a * 4), d = h < H / 2 ? lo - h : h - hi, on = d > 3 || d > -3 && rnd() < (d + 3) / 6; g.fillStyle = pick(on ? rose : pale); g.fillRect(i * q + .8, j * q + .8, q - 1.6, q - 1.6); }
  return tex(c, false, 8);
}
function mosaicColumn(x, z, lv, y) {
  const T = UC + FOOD.up, r = .46, N = 24, P = (i, h) => [x + Math.cos(i / N * 6.2832) * r, h, z + Math.sin(i / N * 6.2832) * r]; lvl = lv; for (let i = 0; i < N; i++) { const s = .93 + .12 * Math.cos(i / N * 6.2832 - 2); for (const [a, b] of [[0, .33], [.33, .67], [.67, 1]]) quad('mosaic', P(i, y + (T - y) * a), P(i + 1, y + (T - y) * a), P(i + 1, y + (T - y) * b), P(i, y + (T - y) * b), '#ffffff', [i / N, a, (i + 1) / N, a, (i + 1) / N, b, i / N, b], s); }
  cyl(x, z, y, y + .12, r + .03, r + .03, 20, '#b87a78', { cap: false }); COLS[lv].push([x, z]); block(lv, rect(x - .4, x + .4, z - .4, z + .4));
}
function foodRoof() {
  const { K, oc, a, up, T } = FOOD, S = UC + up, R0 = S + 1.45, h = [0, .75, 1.5, up]; lvl = 1;
  // the ceiling climbs in three steps from the counters to the middle
  for (let k = 0; k < 3; k++) {
    T[k].forEach((p, i) => { const q = T[k][(i + 1) % T[k].length], y0 = UC + h[k], y1 = UC + h[k + 1]; quad('flat', [p[0], y0 - .02, p[1]], [q[0], y0 - .02, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], CREAM, undefined, [1.06, 1.04, 1.02][k]); const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor(L / 3.1); if (k < 2) for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, dx = FOOD.c[0] - x, dz = FOOD.c[1] - z, d = Math.hypot(dx, dz), o = .55; glow = 1.4; const X = x + dx / d * o, Z = z + dz / d * o; if (inPoly(X, Z, T[k]) && !inPoly(X, Z, T[k + 1])) cylDisc(X, Z, y1 - .015, .11); glow = 0; } });
    if (k < 2) surface(T[k], [T[k + 1]], UC + h[k + 1], '#e6dac8', 'flat', [.8, .84][k]);
  }
  // openings: four tents, and four small triangles round every column head that falls inside
  const tris = []; for (const [x, z] of K) for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(t), s = Math.sin(t), D = FOOD.hp * 2 - a * 2, e = FOOD.hp - a * T8, w = .34, q = Math.SQRT1_2; const P = (u, v) => [x + c * u - s * v, z + s * u + c * v], far = e * q - .62, n = far - w * 1.42; const tri = [P(.95, .95 - w * 1.42), P(far, n), P(far, -n), P(.95, -(.95 - w * 1.42))]; if (tri.every(p => inPoly(p[0], p[1], T[2])) && [P(far + .2, n + .3), P(far + .2, -n - .3)].every(p => inPoly(p[0], p[1], T[2]))) tris.push(tri); }
  const wells = oc.map(c => oct(c[0], c[1], a)); surface(T[2], [...wells, ...tris], S, '#e6dac8', 'flat', .9);
  for (const t of tris) { t.forEach((p, i) => { const q = t[(i + 1) % t.length]; quad('flat', [p[0], S, p[1]], [q[0], S, q[1]], [q[0], S + 1.3, q[1]], [p[0], S + 1.3, p[1]], '#fbf5ea', undefined, 1.18); }); glow = 1.2; quad('flat', ...t.map(p => [p[0], S + 1.3, p[1]]), '#fdfaf2'); glow = 0; }
  // deep white ring beams strung with little lamps
  for (const c of oc) {
    roofing = 1; ringBand(c, a, S - .02, a, R0, CREAM, 'flat', undefined, 1.12); roofing = 0; ringBand(c, a - .02, R0 - .16, a - .3, R0 - .16, CREAM, 'flat', undefined, 1); ringBand(c, a - .3, R0 - .16, a - .3, R0 + .1, CREAM2, 'flat', undefined, 1.05); const p = oct(c[0], c[1], a - .06);
    glow = 1.5; p.forEach((A, i) => { const B = p[(i + 1) % 8], L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(L / .5); for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t; wbox(x - .03, x + .03, S - .03, S + .04, z - .03, z + .03, '#fff3cf', { bot: true, top: false }); } }); glow = 0;
  }
  roofing = 1; for (const c of oc) tent(c, a - .3, R0, R0 + 6, -.45, 1); roofing = 0;
}
const inTent = (x, z) => FOOD.oc.some(c => inPoly(x, z, oct(c[0], c[1], FOOD.a)));
// continuous ribbed band over the food counters with lit letters on it, white wall and fins above
const COUNTER_INK = { Subway: '#ffd43a', Wonderscoops: '#ff9ec2', 'Chick-fil-A': '#ff4a3f', 'Hot Dog on a Stick': '#ff9a3a', 'Villa Pizza': '#f4efe2', Steakpedos: '#ffb648', 'Flaming Wok': '#ff6b45' };
// counter front, its accent, and what the lit boards show
const COUNTER_LOOK = {
  Subway: ['#2f6b4a', '#f0c63c', '#f3f0de', '#1f6a43', [['Cold subs', 'sub'], ['Hot subs', 'sub'], ['Salads', 'bowl'], ['Cookies', 'cookie']], '#2f6b4a'],
  Wonderscoops: ['#f1b7c8', '#ffffff', '#fdeef3', '#b53a68', [['Cones', 'cone'], ['Sundaes', 'sundae'], ['Shakes', 'cup'], ['Splits', 'sundae']], '#e58fae'],
  'Chick-fil-A': ['#b3261e', '#f7efe2', '#fbf5ea', '#a3211b', [['Chicken sandwich', 'burger'], ['Nuggets', 'nugget'], ['Waffle fries', 'fries'], ['Lemonade', 'cup']], '#b3261e'],
  'Hot Dog on a Stick': ['#f3e9d2', '#d9402f', '#fff4d6', '#c8372a', [['Hot dog on a stick', 'stick'], ['Cheese on a stick', 'stick'], ['Fries', 'fries'], ['Lemonade', 'cup']], '#d9402f'],
  'Villa Pizza': ['#efe3cf', '#2f6b4a', '#fbf3e2', '#8c2f22', [['Pizza by the slice', 'slice'], ['Stromboli', 'sub'], ['Pasta', 'bowl'], ['Whole pies', 'pie']], '#f1ece2'],
  Steakpedos: ['#7a4526', '#f0b04a', '#fdf0d4', '#7a3a18', [['Steak sandwich', 'sub'], ['With cheese', 'sub'], ['Fries', 'fries'], ['Drinks', 'cup']], '#d99a3a'],
  'Flaming Wok': ['#2b2624', '#d9482b', '#fff0dc', '#b5311c', [['Two-item combo', 'plate'], ['Noodles', 'bowl'], ['Fried rice', 'bowl'], ['Egg rolls', 'roll']], '#c23a22'],
  'Pretzel Time': ['#8f1d22', '#f3e2c4', '#fdf3dc', '#8f1d22', [['Soft pretzels', 'pretzel'], ['Pretzel bites', 'nugget'], ['Lemonade', 'cup'], ['Cinnamon sugar', 'pretzel']], '#c98a2e'] };
function menuTexture() {
  const N = Object.keys(COUNTER_LOOK), W = 256, H = 176, [c, g] = canvas(W * 4, H * N.length), el = (x, y, a, b, f, r = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); }, rr = (x, y, w, h, q, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, q); g.fill(); };
  const D = {
    sub() { rr(-62, -6, 124, 30, 14, '#c98a45'); rr(-66, -10, 132, 9, 4, '#5f9a4a'); rr(-64, -16, 128, 8, 4, '#b9473a'); rr(-62, -21, 124, 6, 3, '#f2cf62'); rr(-64, -44, 128, 25, 13, '#dba35c'); for (let i = -2; i < 3; i++) rr(i * 24 - 6, -40, 14, 3, 2, '#f1cf98'); },
    bowl() { for (let i = 0; i < 16; i++) el((i % 6 - 2.5) * 17 + (i % 2) * 4, -14 - (i % 3) * 7, 11, 8, ['#e7b65a', '#7fae4e', '#d2694a', '#f0d79a'][i % 4], i); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, -8, 62, 40, 0, 0, Math.PI); g.fill(); g.fillStyle = '#d9d2c6'; g.fillRect(-20, 28, 40, 5); },
    cookie() { for (const [x, y] of [[-34, 4], [32, 8], [0, -20]]) { el(x, y, 32, 24, '#c98f4f'); for (let i = 0; i < 6; i++) el(x + Math.cos(i * 2.4) * 17, y + Math.sin(i * 2.4) * 12, 5, 4, '#4a2a1a'); } },
    cone() { for (const [x, f] of [[-46, '#f2a7bf'], [0, '#f6ecd2'], [46, '#8a5a3c']]) { g.fillStyle = '#d9a35e'; g.beginPath(); g.moveTo(x - 17, -6); g.lineTo(x + 17, -6); g.lineTo(x, 38); g.fill(); el(x, -16, 21, 19, f); el(x, -34, 15, 13, f); } },
    sundae() { g.fillStyle = '#dcebef'; g.beginPath(); g.moveTo(-40, -4); g.lineTo(40, -4); g.lineTo(16, 30); g.lineTo(-16, 30); g.fill(); g.fillRect(-24, 31, 48, 6); for (const [x, f] of [[-22, '#f6ecd2'], [22, '#f2a7bf'], [0, '#8a5a3c']]) el(x, -14, 21, 17, f); el(0, -30, 18, 11, '#ffffff'); el(0, -42, 6, 6, '#c8372a'); },
    cup() { for (const [x, f] of [[-38, '#f4d64e'], [6, '#f2a7bf'], [48, '#f4d64e']]) { g.fillStyle = '#f7f7f2'; g.beginPath(); g.moveTo(x - 18, -30); g.lineTo(x + 18, -30); g.lineTo(x + 13, 34); g.lineTo(x - 13, 34); g.fill(); g.fillStyle = f; g.beginPath(); g.moveTo(x - 16, -18); g.lineTo(x + 16, -18); g.lineTo(x + 12, 30); g.lineTo(x - 12, 30); g.fill(); rr(x - 21, -35, 42, 7, 3, '#ffffff'); rr(x + 3, -54, 4, 22, 1, '#d9402f'); } },
    burger() { rr(-46, 12, 92, 18, 9, '#c98a45'); rr(-54, -4, 108, 17, 8, '#b9743a'); rr(-50, -10, 100, 7, 3, '#7fae4e'); g.fillStyle = '#dba35c'; g.beginPath(); g.ellipse(0, -10, 48, 34, 0, Math.PI, 0); g.fill(); },
    nugget() { for (let i = 0; i < 9; i++) el((i % 4 - 1.5) * 28 + (i > 3 ? 12 : 0), i < 4 ? 14 : i < 7 ? -4 : -20, 17, 13, i % 2 ? '#c98a45' : '#b9743a', i); },
    fries() { for (let i = 0; i < 9; i++) { g.save(); g.translate(-32 + i * 8, 0); g.rotate((i - 4) * .06); rr(-3.5, -46 + (i % 3) * 7, 7, 60, 1, i % 2 ? '#f0c95c' : '#e3b244'); g.restore(); } g.fillStyle = '#c8372a'; g.beginPath(); g.moveTo(-40, -8); g.lineTo(40, -8); g.lineTo(30, 36); g.lineTo(-30, 36); g.fill(); },
    stick() { for (const x of [-44, 0, 44]) { rr(x - 2.5, 8, 5, 36, 1, '#e6cfa0'); rr(x - 12, -46, 24, 62, 12, '#c4813a'); rr(x - 7, -40, 6, 46, 3, '#dba35c'); } },
    slice() { g.fillStyle = '#d99a4a'; g.beginPath(); g.ellipse(0, -28, 58, 13, 0, 0, 7); g.fill(); g.fillStyle = '#f1c65a'; g.beginPath(); g.moveTo(-52, -24); g.lineTo(52, -24); g.lineTo(0, 42); g.fill(); for (const [x, y] of [[-24, -10], [20, -12], [0, 10]]) el(x, y, 11, 10, '#b9382a'); },
    pie() { el(0, 0, 66, 40, '#d99a4a'); el(0, 0, 56, 33, '#f1c65a'); for (let i = 0; i < 9; i++) el(Math.cos(i * .698) * (i % 2 ? 40 : 20), Math.sin(i * .698) * (i % 2 ? 23 : 11), 9, 7, '#b9382a'); },
    plate() { el(0, 8, 68, 32, '#ffffff'); el(-30, 2, 28, 15, '#f3ecd6'); for (let i = 0; i < 7; i++) el(16 + (i % 3) * 16, -6 + (i >> 1) * 7, 11, 8, i % 2 ? '#c8582a' : '#e08a35'); for (let i = 0; i < 4; i++) el(4 + i * 10, 20, 9, 6, '#5f9a4a'); },
    pretzel() { const S = [[20, 30], [0, -4], [-22, -30], [-44, -26], [-52, 0], [-32, 28], [0, 36], [32, 28], [52, 0], [44, -26], [22, -30], [0, -4], [-20, 30]]; for (const [w, c] of [[17, '#8a4f20'], [12, '#b8732f']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); S.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } for (let i = 1; i < 12; i++) el(S[i][0], S[i][1], 2.4, 2.4, '#fff6e2'); },
    roll() { for (const [x, y] of [[-24, 10], [20, 14], [-4, -12]]) { g.save(); g.translate(x, y); g.rotate(-.25); rr(-40, -11, 80, 22, 10, '#c98a45'); rr(-36, -8, 70, 5, 2, '#dba35c'); g.restore(); } } };
  N.forEach((n, i) => { const [, , bg, ink, L] = COUNTER_LOOK[n]; L.forEach(([t, d], k) => { const x = k * W, y = i * H; g.fillStyle = '#2a2826'; g.fillRect(x, y, W, H); g.save(); g.beginPath(); g.rect(x + 5, y + 5, W - 10, H - 10); g.clip(); g.fillStyle = bg; g.fillRect(x, y, W, H); g.fillStyle = ink; g.fillRect(x, y, W, 38); g.fillStyle = bg; g.font = `700 21px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + W / 2, y + 23, W - 24); g.translate(x + W / 2, y + 98); D[d](); g.restore(); g.fillStyle = ink; g.globalAlpha = .55; for (const u of [-74, 6]) g.fillRect(x + W / 2 + u, y + H - 22, 68, 4); g.globalAlpha = 1; }); });
  return tex(c, false, 8);
}
function menuBoards(s, y, d) {
  const N = Object.keys(COUNTER_LOOK), i = N.indexOf(s.n), n = Math.max(2, Math.min(4, Math.round(s.w / 1.75))), a = .14, w = (s.w - .28) / n; for (let k = 0; k < n; k++) panel(s.F, a + w * k, a + w * (k + 1), y + 1.8, y + 3.06, d, '#ffffff', 'menus', [k / 4, 1 - (i + 1) / N.length, (k + 1) / 4, 1 - (i + 1) / N.length, (k + 1) / 4, 1 - i / N.length, k / 4, 1 - i / N.length], 1.15);
}
function counterBand(s, y, H) {
  const { F, w } = s, b = y + 2.95, t = y + 3.85, ink = COUNTER_INK[s.n] || '#fff3e4', bg = '#34332d'; panel(F, 0, w, t, y + H + .04, 0, '#f3ecdf', 'flat', undefined, undefined, .9);
  const rib = [['#3a382f', .06], ['#c4c1ac', .035], ['#3a382f', .05], ['#c4c1ac', .035], [bg, .54], ['#c4c1ac', .035], ['#3a382f', .05], ['#c4c1ac', .035], ['#3a382f', .06]]; let h = b; for (const [c, k] of rib) { const d = k > .3 ? -.26 : c === '#3a382f' ? -.33 : -.31; if (k > .3) glow = 1.1; box(F, 0, w, h, h + k, d, 0, c, { bot: true, ao: 1 }); glow = 0; h += k; } glow = .9; box(F, 0, w, t - .015, t + .035, -.34, 0, '#d9dedb', { bot: true }); glow = 0;
  const sg = textSign(s.n, bg, ink, { h: 84, weight: 700, size: .8 }), sw = Math.min(w - .5, .58 * sg.a, 5); glow = 1.1; panel(F, w / 2 - sw / 2, w / 2 + sw / 2, (b + t) / 2 - sw / sg.a / 2, (b + t) / 2 + sw / sg.a / 2, -.27, '#ffffff', 'sign', sg.uv, 1); glow = 0;
  for (let u = .05; u < w; u += 1.6) box(F, u - .03, u + .03, t + .03, y + H, -.1, 0, '#e4dccd', { top: false }); box(F, 0, w, y + H - .5, y + H - .42, -.12, 0, '#e4dccd', { bot: true }); for (let u = 1.65; u < w - .8; u += 3.2) { box(F, u - .3, u + .3, y + H - .32, y + H - .14, -.03, 0, '#b9b2a4'); for (let k = 0; k < 3; k++) box(F, u - .27, u + .27, y + H - .3 + k * .055, y + H - .28 + k * .055, -.035, -.03, '#6d675c'); }
}
function bushPot(x, z, lv, y, k = 1) {    // broad-leafed tree in a ribbed white pot
  lvl = lv; const c = '#f1ece2', r = .5 * k; cyl(x, z, y, y + .1, r * .8, r * .84, 18, c, { cap: false }); cyl(x, z, y + .1, y + .66, r * .84, r * .95, 18, c, { cap: false }); for (const h of [.12, .18, .24, .56]) cyl(x, z, y + h, y + h + .025, r * (.875 + h * .12), r * (.875 + h * .12), 18, '#e3dccf', { cap: false }); cyl(x, z, y + .66, y + .82, r * 1.06, r * 1.1, 18, c, { cap: false }); cyl(x, z, y + .815, y + .82, r * 1.1, r * 1.1, 18, '#e9e2d6'); cyl(x, z, y + .76, y + .823, r * .94, r * .94, 16, '#4b3626');
  const B = y + .8; for (const [dx, dz, h] of [[.34, .1, 1.5], [-.28, .22, 1.25], [.02, -.34, 1.75]]) { beam([x + dx * .15, B, z + dz * .15], [x + dx * k, B + h * k, z + dz * k], .055, '#6a5138', 1); shrub(x + dx * k * 1.25, z + dz * k * 1.25, B + h * k - .28, .42 * k); shrub(x + dx * k * .5, z + dz * k * .5, B + h * k * .62 - .2, .3 * k); } shrub(x, z, B - .06, .42 * k); block(lv, rect(x - .45, x + .45, z - .45, z + .45));
}
