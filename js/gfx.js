// Baked light, procedural textures and the geometry builder.
const lin = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.pow(v / 255, 2.2)); };
const _lc = {}; const C = h => typeof h === 'string' ? (_lc[h] || (_lc[h] = lin(h))) : h;
const tint = (h, k) => C(h).map(v => v * k);

// ---- light -------------------------------------------------------------------------------------
const LAMP = [0, 1].map(() => new Float32Array(GW * GH).fill(.5));
const SKY = [0, 1].map(() => new Float32Array(GW * GH));
const SHOP = [0, 1].map(() => new Uint8Array(GW * GH));      // which store a spot is in, as its turn when the lights go out (1 to 255). 0: the halls, and the movies, which stay open
const _tmp = new Float32Array(GW * GH), _col = new Float64Array(GW);
function blur(a, r) {                  // one box pass each way; call three times for a smooth falloff
  const k = 1 / (2 * r + 1);
  for (let y = 0; y < GH; y++) { let s = 0, i = y * GW; const e = i + GW; for (const q = i + r; i < q; i++) s += a[i]; i -= r; for (const q = i + r + 1; i < q; i++) { s += a[i + r]; _tmp[i] = s * k; } for (const q = e - r; i < q; i++) { s += a[i + r]; s -= a[i - r - 1]; _tmp[i] = s * k; } for (; i < e; i++) { s -= a[i - r - 1]; _tmp[i] = s * k; } }
  _col.fill(0); for (let y = -r; y < GH; y++) {      // all columns at once, a row at a time: going down one by one jumps about in memory, which is slow on a phone
    const o = y * GW, p = (y + r) * GW, q = (y - r - 1) * GW; if (y + r < GH) for (let x = 0; x < GW; x++) _col[x] += _tmp[p + x]; if (y - r - 1 >= 0) for (let x = 0; x < GW; x++) _col[x] -= _tmp[q + x]; if (y >= 0) for (let x = 0; x < GW; x++) a[o + x] = _col[x] * k;
  }
}
const paint = (a, pts, v) => fillPoly(pts, i => { a[i] = v; });
const SKYLIGHTS = [[-46, -13, 7.5, 'x'], [-147.5, -94, 13, 'z'], [-34.5, -14.5, 13, 'z'], [-109.5, -87, 7.5, 'x']];   // ridge skylights: from, to, centre, axis
// The glass roofs of Sears, one behind each glass corner, seen from the lot and from inside: the point, which way is in, how long, whether doors are under it.
// The rooms inside, the sky lights and the roof outside all take their shape from here, so they line up.
const SEARSTIPS = [[-177, -54, 0, 1, 12, 1], [-234, 3, 1, 0, 72, 0], [-177, 60, 0, -1, 12, 1]], SEARSW = 3.7, SEARSKY = [-230, -162, 3, 'x'];      // half as wide as the rooms are; the middle of the long one
const searsAt = ([x, z, ix, iz]) => (t, o, y) => [x + ix * t - iz * o, y, z + iz * t + ix * o], searsRidge = t => Math.max(14.8, 19.8 - .1 * t), searsRoof = (t, o) => searsRidge(t) - .45 * Math.abs(o);
const SEARSROOMS = [rect(-180.7, -173.3, -50, -42.3), rect(-180.7, -173.3, 48.3, 56)];      // the two entrance halls, open from the lower floor to the glass
const searsPlan = west => [[-152, -29], [-173, -50], [-173.3, -50], [-173.3, -42.3], [-180.7, -42.3], [-180.7, -50], [-181, -50], ...(west ? [[-230.3, -.7], [-162, -.7], [-162, 6.7], [-230.3, 6.7]] : [[-234, 3]]), [-181, 56], [-180.7, 56], [-180.7, 48.3], [-173.3, 48.3], [-173.3, 56], [-173, 56], [-152, 35]];      // the store less those halls, and less the long sky light

// the part of a store that goes dark with it. The first step inside a front is still lit by the hall
function dimPolys(s) { if (s.p) return [s.p]; if (s.pod) { const n = s.poly.length, c = s.poly.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]); return [s.poly.map(p => [c[0] + (p[0] - c[0]) * .84, c[1] + (p[1] - c[1]) * .84])]; } if (s.side && s.cat === 'counter') return [s.F.poly(0, s.w, .9, s.D), s.side.F.poly(0, s.side.w, .9, 3)]; return [s.poly || s.F.poly(0, s.w, .9, s.D)]; }
const escHole = a => a.n === 'Sears' ? rect(-214, -164, -1, 7) : rect(a.esc[0] - 2, a.esc[0] + 12, a.esc[1] - 3.5, a.esc[1] + 3.5);
const upperHoles = a => a.n === 'Sears' ? [escHole(a), ...SEARSROOMS] : [escHole(a)];
function bakeLight() {
  for (const lv of [0, 1]) {
    for (const [p] of PUB[lv]) paint(LAMP[lv], p, lv ? .62 : .54);
    for (const h of HALLS) paint(LAMP[lv], h.p, .66); if (lv) for (const p of [rect(6, 9.1, 30, 39.2), rect(6, 31, 38.7, 42), rect(6.1, 13.4, 42, 50.5), rect(13.4, 21.5, 42, 50.5)]) paint(LAMP[1], p, .8);
    for (const a of ANCHORS) paint(LAMP[lv], a.p, .92);
    for (const s of STORES) if (s.lv === lv) paint(LAMP[lv], s.poly || s.F.poly(0, s.w, 0, s.D), s.cat === 'arcade' ? .62 : s.cat === 'cinema' ? .7 : s.cat === 'edgy' ? .85 : s.cat === 'rest' ? .8 : s.cat === 'gate' ? .35 : 1.02);
    blur(LAMP[lv], 3);
    [...STORES.filter(s => s.lv === lv && s.cat !== 'cinema' && s.cat !== 'gate'), ...ANCHORS].forEach((s, i) => { s.sid = s.sid || 1 + (i * 97 + s.n.length * 31) % 251; for (const p of dimPolys(s)) paint(SHOP[lv], p, s.sid); });
  }
  const strip = (s, w) => s[3] === 'x' ? rect(s[0], s[1], s[2] - w, s[2] + w) : rect(s[2] - w, s[2] + w, s[0], s[1]);
  for (const s of SKYLIGHTS) paint(SKY[1], strip(s, 4.2), 1);
  paint(SKY[1], oct(CC[0], CC[1], 12), 1.1); paint(SKY[1], oct(DC[0], DC[1], 15), 1.1);
  for (const c of FOOD.oc) paint(SKY[1], oct(c[0], c[1], FOOD.a - .6), 1.12); paint(SKY[1], rect(SEARSKY[0], SEARSKY[1], -.7, 6.7), .8); for (const p of SEARSROOMS) { paint(SKY[1], p, 1); paint(SKY[0], p, .7); } paint(SKY[1], oct(SC[0], SC[1], 8.2), 1.1);
  for (const v of VOIDS) paint(SKY[0], v.p, v.esc ? .55 : .8);
  for (const d of DOORS) paint(SKY[d.lv], d.F.poly(0, d.w, -5, 0), 1.15); for (const a of ANCHORS) paint(SKY[0], escHole(a), .35);
  for (let i = 0; i < 3; i++) { blur(SKY[1], 11); blur(SKY[0], 9); }
}
const _o = [0, 0, 0, 0];
function lightAt(lv, x, z) {
  const i = gi(x, z); if (i < 0) return (_o[0] = _o[1] = _o[2] = 1, _o[3] = 0, _o);
  const a = LAMP[lv][i], b = SKY[lv][i];
  _o[0] = a * 1.06 + b * .6; _o[1] = a * .92 + b * .59; _o[2] = a * .74 + b * .6; _o[3] = b * .6 / (a * .91 + b * .6 + 1e-6); return _o;      // the last one: how much of it is daylight
}
function lightTexture(lv) {            // floor light, with contact shadow from everything standing on it
  const n = GW * GH, occ = new Float32Array(n), d = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) occ[i] = walk[lv][i] ? 0 : 1;
  blur(occ, 2); blur(occ, 2);
  for (let i = 0; i < n; i++) {
    const a = LAMP[lv][i], b = SKY[lv][i], o = 1 - .62 * Math.min(1, occ[i] * 1.15);
    const e = v => Math.min(255, Math.sqrt(v / 2.5) * 255);
    d[i * 4] = e((a * 1.02 + b * .62) * o); d[i * 4 + 1] = e((a * .9 + b * .62) * o); d[i * 4 + 2] = e((a * .75 + b * .64) * o); d[i * 4 + 3] = 255 * b * .62 / (a * .9 + b * .62 + 1e-6);
  }
  const t = new THREE.DataTexture(d, GW, GH, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

// ---- textures ----------------------------------------------------------------------------------
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, rep = true, aniso = 8) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function marbleTexture(pal, vein) {     // random-ashlar stone, 6 m square, wraps
  const S = 1024, [c, g] = canvas(S, S), M = S / 6;
  g.fillStyle = '#a97c69'; g.fillRect(0, 0, S, S);
  const rows = [.6, .45, .6, .3, .6, .45, .6, .3, .6, .45, .6, .45]; let y = 0, sum = rows.reduce((a, b) => a + b);
  for (const h0 of rows) {
    const h = h0 / sum * S; let x = 0; const off = rnd() * 80;
    while (x < S - 1) {
      let w = (.3 + rnd() * .55) * M; if (S - x - w < .28 * M) w = S - x;
      g.save(); g.beginPath(); g.translate(off, y);
      for (const wrap of [0, -S]) g.rect(x + wrap + 1, 1, w - 1.6, h - 1.6);
      g.clip(); g.fillStyle = pick(pal); g.fillRect(-S, 0, S * 2, h);
      for (const wrap of [0, -S]) {
        g.save(); g.translate(x + wrap, 0);
        for (let k = 0; k < 7; k++) {   // soft clouding and veins
          g.strokeStyle = vein[k % vein.length]; g.lineCap = g.lineJoin = 'round'; g.globalAlpha = k < 3 ? .07 + rnd() * .1 : .18 + rnd() * .3; g.lineWidth = k < 3 ? 22 + rnd() * 34 : .7 + rnd() * 1.3;
          let vx = rnd() * w, vy = rnd() * h; const an = rnd() * 6.3; g.beginPath(); g.moveTo(vx, vy);
          for (let q = 0; q < 5; q++) { vx += Math.cos(an + rnd() - .5) * w * .3; vy += Math.sin(an + rnd() - .5) * h * .4; g.lineTo(vx, vy); } g.stroke();
        }
        g.restore();
      }
      g.restore(); x += w;
    }
    y += h;
  }
  return tex(c);
}
function squaresTexture(pal, n, grout, S = 512) {
  const [c, g] = canvas(S, S), q = S / n; g.fillStyle = grout; g.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = typeof pal === 'function' ? pal(i, j) : pick(pal); g.fillRect(i * q + .8, j * q + .8, q - 1.4, q - 1.4);
    g.globalAlpha = .12; g.fillStyle = rnd() > .5 ? '#fff' : '#5a2a1a'; g.fillRect(i * q + rnd() * q * .5, j * q + rnd() * q * .5, q * .5, q * .35); g.globalAlpha = 1;
  }
  return tex(c);
}
function glazingTexture() {
  const [c, g] = canvas(256, 256); const l = g.createLinearGradient(0, 0, 0, 256); l.addColorStop(0, '#eef5fb'); l.addColorStop(1, '#fdfbf4'); g.fillStyle = l; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#c9ccc9'; for (let i = 0; i < 4; i++) g.fillRect(i * 64 - 3, 0, 6, 256); for (let i = 0; i < 2; i++) g.fillRect(0, i * 128 - 4, 256, 8);
  return tex(c);
}
function glassBlockTexture() {
  const [c, g] = canvas(256, 256); g.fillStyle = '#6f9184'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64, y = j * 64, l = g.createRadialGradient(x + 28, y + 26, 4, x + 32, y + 32, 40); l.addColorStop(0, '#e9fff4'); l.addColorStop(.6, '#a9d3c1'); l.addColorStop(1, '#7fb09c'); g.fillStyle = l; g.fillRect(x + 4, y + 4, 56, 56); }
  return tex(c);
}
function outsideTexture() {              // what you see through the doors: evening sky, the Franklins, a parking lot
  const [c, g] = canvas(1024, 512), l = g.createLinearGradient(0, 0, 0, 330); l.addColorStop(0, '#7fb3e0'); l.addColorStop(.7, '#cfe2ef'); l.addColorStop(1, '#f6e3c8'); g.fillStyle = l; g.fillRect(0, 0, 1024, 512);
  const ridge = (y, a, col, s) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 512); let h = y; for (let x = 0; x <= 1024; x += 16) { h = y - a * (Math.sin(x * .006 + s) * .55 + Math.sin(x * .017 + s * 2) * .28 + Math.sin(x * .051 + s) * .13); g.lineTo(x, h); } g.lineTo(1024, 512); g.fill(); };
  ridge(262, 74, '#a98d8b', 1); ridge(292, 38, '#94786c', 4); g.fillStyle = '#8b8883'; g.fillRect(0, 330, 1024, 182);
  for (let r = 0; r < 3; r++) for (let x = -20 + r * 30; x < 1024; x += 62 + r * 24) { const s = 1 + r * .5, y = 338 + r * 42; if (rnd() < .2) continue; g.fillStyle = pick(['#7a1f22', '#e8e8e4', '#23364f', '#b9babb', '#2b2b2c', '#c9b68f', '#355b45']); g.beginPath(); g.roundRect(x, y, 48 * s, 14 * s, 5); g.fill(); g.beginPath(); g.roundRect(x + 10 * s, y - 9 * s, 27 * s, 12 * s, 5); g.fill(); g.fillStyle = '#26303a'; g.fillRect(x + 13 * s, y - 6 * s, 21 * s, 7 * s); g.fillStyle = '#111'; for (const w of [10, 38]) { g.beginPath(); g.arc(x + w * s, y + 14 * s, 4.5 * s, 0, 7); g.fill(); } }
  return tex(c, false);
}
// shelves and racks of goods, one 4 m x 2.4 m bay per cell
const CELLS = ['hang', 'fold', 'shoe', 'disc', 'book', 'toy', 'game', 'beauty', 'gift', 'hat', 'frame', 'menu', 'salon', 'poster', 'tub', 'pet', 'photo', 'dept', 'arcade', 'bed', 'perf', 'jewel', 'bag', 'tv', 'tool', 'towel', 'china', 'cook', 'suit', 'tie', 'lug', 'fit'];
function merchTexture() {
  const [c, g] = canvas(2048, 2048), W = 512, H = 256;
  const soft = ['#d8cfc0', '#8b2f39', '#2f4a6d', '#4d5a3f', '#e6e3db', '#2a2a2e', '#b5794c', '#7f9bb3', '#c7b6d1', '#a13f52', '#6f6b63', '#d9a7a0'], hot = ['#d23b34', '#f0b429', '#2f7fc1', '#3a9d5d', '#8a4fa3', '#f2f2ee', '#ef7d2d', '#e85d9a'];
  const box = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const shelves = (n, col) => { for (let i = 1; i <= n; i++) { box(0, H / n * i - 6, W, 6, col); g.globalAlpha = .28; box(0, H / n * i, W, 8, '#000'); g.globalAlpha = 1; } };
  const draw = {
    hang() { box(0, 0, W, H, '#e9e2d6'); for (const y of [14, 138]) { box(0, y, W, 4, '#8b8b8b'); for (let x = 4; x < W - 22;) { const col = pick(soft), n = 3 + rnd() * 5 | 0, l = 70 + rnd() * 30; for (let k = 0; k < n && x < W - 22; k++, x += 12) { g.fillStyle = col; g.beginPath(); g.moveTo(x + 9, y + 3); g.lineTo(x + 19, y + 13); g.lineTo(x + 17, y + 13 + l); g.lineTo(x + 1, y + 13 + l - 2); g.lineTo(x, y + 13); g.fill(); g.globalAlpha = .28; g.strokeStyle = '#000'; g.lineWidth = 1.6; g.stroke(); g.globalAlpha = .16; box(x + 8, y + 24, 1.6, l - 14, '#000'); g.globalAlpha = 1; } x += 14; } } },
    fold() { box(0, 0, W, H, '#8a6f58'); for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) { const col = pick(rnd() < .55 ? ['#33475f', '#4f6a88', '#253348', '#7d92a8'] : soft); for (let k = 0; k < 4; k++) { box(i * 64 + 6, r * 51 + 12 + k * 8, 52, 7, col); g.globalAlpha = .25; box(i * 64 + 6, r * 51 + 18 + k * 8, 52, 1.5, '#000'); g.globalAlpha = 1; } } shelves(5, '#c9ab8c'); for (let i = 0; i <= 8; i++) box(i * 64 - 2, 0, 4, H, '#c9ab8c'); },
    shoe() { box(0, 0, W, H, '#efece6'); shelves(6, '#c4beb4'); for (let r = 0; r < 6; r++) for (let i = 0; i < 12; i++) { const x = i * 42 + 6, y = r * 42.6 + 34, col = pick(['#f4f4f2', '#222', '#6b4a33', '#b8bcc2', '#8c2b2b', '#2c4770', '#d8c7a5']); g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 15); g.lineTo(x + 11, y - 14); g.lineTo(x + 21, y - 7); g.quadraticCurveTo(x + 32, y - 5, x + 32, y); g.fill(); box(x, y - 2, 32, 3, '#fff'); } },
    disc() { box(0, 0, W, H, '#30343c'); for (let r = 0; r < 6; r++) for (let i = 0; i < 16; i++) { const x = i * 32 + 3, y = r * 43 + 6; box(x, y, 26, 30, pick([...hot, ...soft])); box(x + 4, y + 5, 18, 3, 'rgba(255,255,255,.6)'); box(x + 6 + rnd() * 6, y + 12, 10, 10, pick(soft)); } shelves(6, '#7d8694'); },
    book() { box(0, 0, W, H, '#6b4a34'); for (let r = 0; r < 6; r++) { let x = 2; while (x < W - 6) { const w = 5 + rnd() * 9, h = 27 + rnd() * 9; box(x, r * 42.6 + 37 - h, w - 1, h, pick([...soft, ...hot])); box(x + 1, r * 42.6 + 41 - h, w - 3, 2, 'rgba(255,255,255,.55)'); x += w; } } shelves(6, '#a67c58'); },
    toy() { box(0, 0, W, H, '#dfe6ea'); for (let r = 0; r < 4; r++) { let x = 3; while (x < W - 30) { const w = 30 + rnd() * 34, h = 34 + rnd() * 20, y = r * 64 + 57 - h; box(x, y, w - 4, h, pick(hot)); box(x + 5, y + 6, w - 14, h * .45, pick(['#fff', '#bfe3f2', '#ffe9a8'])); g.fillStyle = pick(hot); g.beginPath(); g.arc(x + w / 2 - 2, y + h * .4, 7, 0, 7); g.fill(); x += w; } } shelves(4, '#f0b429'); },
    game() { box(0, 0, W, H, '#262a33'); for (let r = 0; r < 5; r++) for (let i = 0; i < 18; i++) { box(i * 28 + 4, r * 51 + 8, 23, 34, pick(['#1f6b3a', '#1c1c1f', '#2e4f9b', '#d9d9dc', '#7a2330'])); box(i * 28 + 7, r * 51 + 16, 17, 20, pick(hot)); } shelves(5, '#59606e'); },
    beauty() { box(0, 0, W, H, '#e9e4d2'); for (let r = 0; r < 5; r++) for (let i = 0; i < 26; i++) { const h = 20 + (i * 7 % 3) * 6, col = ['#e8b7c4', '#b9d7b0', '#f1d58e', '#b7cfe6', '#d6b8df', '#f2c6a0'][(i / 4 + r) % 6 | 0]; box(i * 19.6 + 4, r * 51 + 43 - h, 12, h, col); box(i * 19.6 + 7, r * 51 + 38 - h, 6, 5, '#fff'); } shelves(5, '#b78b5e'); },
    gift() { box(0, 0, W, H, '#f1e9dd'); for (let r = 0; r < 5; r++) for (let i = 0; i < 14; i++) { const x = i * 36 + 8, y = r * 51 + 43; g.fillStyle = pick(['#c9a14e', '#c7ccd2', '#8b2f39', '#2f5c6d', '#e8d9b8', '#d77e98']); if (rnd() < .5) { g.beginPath(); g.arc(x + 12, y - 12, 11, 0, 7); g.fill(); } else g.fillRect(x, y - 27, 20 + rnd() * 6, 27); } shelves(5, '#c6a57e'); },
    hat() { box(0, 0, W, H, '#ddd8cf'); for (let r = 0; r < 6; r++) for (let i = 0; i < 12; i++) { const x = i * 42 + 8, y = r * 42 + 30; g.fillStyle = pick(['#1d2b4a', '#1c1c1e', '#8c1f2a', '#e9e7e1', '#1f5135', '#c8893a', '#5a7fa3']); g.beginPath(); g.arc(x + 14, y, 13, Math.PI, 0); g.fill(); g.fillRect(x + 10, y - 1, 26, 4); } },
    frame() { box(0, 0, W, H, '#f6f4ef'); for (let r = 0; r < 7; r++) for (let i = 0; i < 10; i++) { const x = i * 51 + 10, y = r * 36 + 20; g.strokeStyle = pick(['#222', '#6b4a33', '#8b8f95', '#8c2b2b']); g.lineWidth = 2; g.strokeRect(x, y, 13, 9); g.strokeRect(x + 18, y, 13, 9); g.beginPath(); g.moveTo(x + 13, y + 3); g.lineTo(x + 18, y + 3); g.stroke(); } shelves(7, '#dcd8cf'); },
    menu() { box(0, 0, W, H, '#241c18'); for (let i = 0; i < 5; i++) { box(i * 102 + 6, 14, 92, 96, pick(['#fff1d0', '#ffe2a6', '#fff'])); g.fillStyle = pick(['#c65a2e', '#b98039', '#8aa04a']); g.beginPath(); g.ellipse(i * 102 + 52, 48, 28, 18, 0, 0, 7); g.fill(); for (let k = 0; k < 4; k++) { box(i * 102 + 14, 76 + k * 8, 48, 3, '#555'); box(i * 102 + 74, 76 + k * 8, 14, 3, '#a33'); } } box(0, 130, W, 126, '#c9c5bd'); for (let i = 0; i < 6; i++) { box(i * 86 + 8, 146, 70, 80, '#a5a9ab'); box(i * 86 + 14, 154, 58, 20, '#5b6063'); } },
    salon() { box(0, 0, W, H, '#e7dfd3'); for (let i = 0; i < 4; i++) { box(i * 128 + 14, 20, 100, 170, '#c7a583'); box(i * 128 + 20, 26, 88, 158, '#d9e6ea'); g.globalAlpha = .5; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(i * 128 + 24, 150); g.lineTo(i * 128 + 74, 30); g.lineTo(i * 128 + 96, 30); g.lineTo(i * 128 + 44, 180); g.fill(); g.globalAlpha = 1; box(i * 128 + 10, 194, 108, 14, '#6b4a34'); for (let k = 0; k < 6; k++) box(i * 128 + 20 + k * 14, 178, 8, 16, pick(hot)); } },
    poster() { box(0, 0, W, H, '#1b1a1e'); for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { const x = i * 73 + 5, y = j * 126 + 6; box(x, y, 62, 112, pick([...hot, '#e8e3d8', '#33353c'])); g.fillStyle = pick([...hot, '#111', '#fff']); g.beginPath(); if (rnd() < .5) g.arc(x + 31, y + 46, 20, 0, 7); else { g.moveTo(x + 31, y + 18); g.lineTo(x + 54, y + 72); g.lineTo(x + 8, y + 72); } g.fill(); box(x + 8, y + 90, 46, 7, 'rgba(255,255,255,.75)'); } },
    tub() { box(0, 0, W, H, '#ecebe4'); for (let r = 0; r < 5; r++) for (let i = 0; i < 17; i++) { const col = pick(['#1c1c1e', '#c23a2e', '#e9e7e1', '#2f6d9b', '#d99a2b']); box(i * 30 + 4, r * 51 + 14, 22, 31, col); box(i * 30 + 4, r * 51 + 22, 22, 11, '#fff'); box(i * 30 + 6, r * 51 + 10, 18, 5, '#333'); } shelves(5, '#b4b0a6'); },
    pet() { box(0, 0, W, H, '#6d5b4a'); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = i * 128 + 6, y = r * 128 + 6, l = g.createLinearGradient(0, y, 0, y + 112); l.addColorStop(0, '#9fe0ef'); l.addColorStop(1, '#2f7f9f'); g.fillStyle = l; g.fillRect(x, y, 116, 112); box(x, y + 100, 116, 12, '#d8c08a'); for (let k = 0; k < 5; k++) { g.fillStyle = pick(['#f08a24', '#f4d03f', '#fff', '#e4572e']); const fx = x + 14 + rnd() * 84, fy = y + 16 + rnd() * 70; g.beginPath(); g.ellipse(fx, fy, 7, 4, 0, 0, 7); g.moveTo(fx + 6, fy); g.lineTo(fx + 12, fy - 4); g.lineTo(fx + 12, fy + 4); g.fill(); } g.fillStyle = '#3c8d4d'; for (let k = 0; k < 4; k++) g.fillRect(x + 10 + k * 28, y + 60 + k % 2 * 12, 4, 42); } },
    photo() { box(0, 0, W, H, '#d7c9b8'); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = i * 85 + 8, y = j * 124 + 10; box(x, y, 68, 102, '#6b4a34'); box(x + 6, y + 6, 56, 90, pick(['#8aa0b5', '#b59a8a', '#8fa58a', '#a58aa8'])); for (let k = 0; k < 2; k++) { g.fillStyle = pick(['#e0b48f', '#b98260', '#8a5a3d', '#f0cfb0']); g.beginPath(); g.arc(x + 24 + k * 20, y + 44, 9, 0, 7); g.fill(); g.fillStyle = pick(soft); g.beginPath(); g.ellipse(x + 24 + k * 20, y + 78, 15, 22, 0, Math.PI, 0); g.fill(); } } },
    dept() { box(0, 0, W, H, '#e8dccb'); box(0, 0, W, 50, '#cbb294'); for (let i = 0; i < 4; i++) { box(i * 128 + 8, 60, 112, 5, '#999'); { let q = pick(soft); for (let k = 0; k < 8; k++) { if (rnd() < .4) q = pick(soft); const x = i * 128 + 12 + k * 12, l = 76 + rnd() * 14; g.fillStyle = q; g.beginPath(); g.moveTo(x + 9, 63); g.lineTo(x + 20, 74); g.lineTo(x + 18, 66 + l); g.lineTo(x + 1, 66 + l); g.lineTo(x, 74); g.fill(); g.globalAlpha = .3; g.strokeStyle = '#000'; g.lineWidth = 1.4; g.stroke(); g.globalAlpha = 1; } } box(i * 128 + 8, 170, 112, 78, '#b99a78'); for (let k = 0; k < 4; k++) box(i * 128 + 14 + k * 26, 182, 22, 26, pick(soft)), box(i * 128 + 14 + k * 26, 216, 22, 24, pick(soft)); } },
    arcade() { box(0, 0, W, H, '#2c2352'); for (let i = 0; i < 60; i++) { g.fillStyle = pick(['#e64fd1', '#3fd8e8', '#f6e24a', '#7b5cff']); g.globalAlpha = .8; g.beginPath(); const x = rnd() * W, y = rnd() * H, s = 4 + rnd() * 14; if (i % 3) g.arc(x, y, s / 2, 0, 7); else { g.moveTo(x, y); g.lineTo(x + s, y + s); g.lineTo(x - s, y + s); } g.fill(); } g.globalAlpha = 1; },
    bed() { box(0, 0, W, H, '#e8e2d6'); for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const col = pick(soft); box(i * 64 + 6, j * 51 + 8, 52, 34, col); box(i * 64 + 6, j * 51 + 24, 52, 3, 'rgba(255,255,255,.5)'); } shelves(5, '#c9b69a'); },
    perf() { box(0, 0, W, H, '#f6efe4'); const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#fffaf0'); l.addColorStop(1, '#ecdcc6'); g.fillStyle = l; g.fillRect(0, 0, W, H); const J = ['#d9a441', '#e8a7b0', '#a9cfe0', '#efe0b4', '#b7d3b0', '#c8b2dc', '#c9703f', '#f7f4ee']; for (let r = 0; r < 5; r++) { let x = 6; while (x < W - 26) { const w = 11 + rnd() * 15, h = 16 + rnd() * 18, y = r * 51 + 43, c = pick(J), n = 1 + rnd() * 3 | 0; for (let k = 0; k < n && x < W - 26; k++, x += w + 4) { g.fillStyle = c; g.beginPath(); if (n === 1) g.ellipse(x + w / 2, y - h * .4, w / 2, h * .4, 0, 0, 7); else g.roundRect(x, y - h * .8, w, h * .8, 3); g.fill(); box(x + 2, y - h * .7, 2, h * .5, 'rgba(255,255,255,.7)'); box(x + w * .3, y - h * .8 - 7, w * .4, 7, pick(['#c9a14e', '#d5d9dc', '#2b2624'])); } x += 6; } } shelves(5, '#d9c7a6'); },
    jewel() { box(0, 0, W, H, '#3a2a4a'); for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const x = i * 42 + 6, y = r * 64 + 8, k = (i + r * 5) % 4; box(x, y, 34, 48, k === 1 ? '#efe9de' : '#2a2038'); g.lineWidth = 2.5; g.strokeStyle = pick(['#e0b95c', '#e6e9ee', '#e0b95c']); g.beginPath(); if (k === 0) { for (let q = 0; q < 6; q++) { g.moveTo(x + 11 + q % 3 * 9, y + 13 + (q / 3 | 0) * 21); g.arc(x + 7 + q % 3 * 9, y + 13 + (q / 3 | 0) * 21, 3.6, 0, 7); } g.stroke(); for (let q = 0; q < 6; q++) box(x + 6 + q % 3 * 9, y + 6 + (q / 3 | 0) * 21, 3, 3, pick(['#fff', '#bfe8ff', '#ff9ab0', '#a8f0c0'])); } else if (k === 1) { g.arc(x + 17, y + 14, 11, 0, 3.14); g.stroke(); box(x + 14, y + 25, 6, 7, '#d8334a'); } else if (k === 2) { box(x + 13, y + 3, 8, 42, pick(['#6b4a33', '#c9cdd2', '#d9b75f'])); g.fillStyle = '#f6f3ea'; g.arc(x + 17, y + 24, 9, 0, 7); g.fill(); g.stroke(); } else { g.arc(x + 11, y + 20, 5, 0, 7); g.moveTo(x + 29, y + 20); g.arc(x + 24, y + 20, 5, 0, 7); g.stroke(); } } },
    bag() { box(0, 0, W, H, '#efe6d8'); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const x = i * 57 + 8, y = r * 64 + 57, w = 32 + rnd() * 10, h = 22 + rnd() * 10, c = pick(['#2b2624', '#7a4a30', '#a13f52', '#c7a27a', '#d9ccb4', '#5b3a6b', '#33475f', '#b5794c', '#8a8f78']); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(x + w / 2, y - h + 2, w * .3, Math.PI, 0); g.stroke(); g.fillStyle = c; g.beginPath(); g.roundRect(x, y - h, w, h, 5); g.fill(); box(x, y - h * .62, w, 2, 'rgba(0,0,0,.3)'); box(x + w / 2 - 3, y - h * .66, 6, 6, '#d9b75f'); } shelves(4, '#c9ab8c'); },
    tv() { box(0, 0, W, H, '#26292e'); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = i * 85 + 5, y = r * 85 + 5; box(x, y, 74, 68, '#5d6268'); box(x + 5, y + 5, 64, 48, '#101418'); const l = g.createLinearGradient(0, y + 8, 0, y + 50); l.addColorStop(0, ['#7fc4f0', '#f2b36a', '#86d08d'][(r + i) % 3]); l.addColorStop(.6, ['#d8eefb', '#f7e2b0', '#d7efc6'][(r + i) % 3]); l.addColorStop(1, ['#3f7a4a', '#8a4b3a', '#4a6b9b'][(r + i) % 3]); g.fillStyle = l; g.beginPath(); g.roundRect(x + 8, y + 8, 58, 42, 5); g.fill(); g.fillStyle = '#26282b'; g.beginPath(); g.arc(x + 30 + (i * 13 % 16), y + 36, 7, 0, 7); g.fill(); box(x + 22, y + 58, 30, 4, '#26282b'); } shelves(3, '#8f959b'); },
    tool() { box(0, 0, W, H, '#cfc6b4'); g.fillStyle = 'rgba(60,45,30,.35)'; for (let x = 6; x < W; x += 12) for (let y = 6; y < H; y += 12) g.fillRect(x, y, 2, 2); for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) { const x = i * 32 + 8, y = r * 64 + 8, k = (i / 4 | 0) + r; if (k % 4 === 0) { box(x + 5, y, 6, 44, pick(['#c98a2e', '#a8262a'])); box(x - 2, y, 20, 9, '#5b6063'); } else if (k % 4 === 1) { box(x + 5, y, 5, 30, '#c9cdd0'); g.fillStyle = '#c9cdd0'; g.beginPath(); g.arc(x + 7, y + 34, 7, 0, 7); g.arc(x + 7, y + 3, 6, 0, 7); g.fill(); } else if (k % 4 === 2) { box(x, y + 4, 22, 16, pick(['#b0262b', '#e0a82e', '#2f6f73'])); box(x + 6, y + 18, 9, 22, '#26282b'); } else { box(x + 4, y, 8, 20, pick(['#d23b34', '#efb63e'])); box(x + 7, y + 20, 2.5, 26, '#8d9296'); } } },
    towel() { box(0, 0, W, H, '#f4efe6'); const Q = ['#e9dcc5', '#7f9bb3', '#a9573d', '#9db08a', '#f7f5ef', '#c9a7bf', '#44597a', '#d8b26a']; for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { const c = Q[(i + r * 3) % 8]; for (let k = 0; k < 5; k++) { g.fillStyle = c; g.beginPath(); g.roundRect(i * 64 + 6, r * 64 + 11 + k * 9, 52, 9, 4); g.fill(); box(i * 64 + 8, r * 64 + 18.5 + k * 9, 48, 1.4, 'rgba(0,0,0,.22)'); } } shelves(4, '#c9ab8c'); },
    china() { box(0, 0, W, H, '#5b3726'); for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) { const x = i * 46 + 24, y = r * 64 + 34, c = pick(['#44597a', '#c9a14e', '#a13f52', '#8a9f7a']); if (i % 4 === 3) { g.fillStyle = 'rgba(235,245,248,.85)'; for (const o of [-10, 6]) { g.beginPath(); g.moveTo(x + o - 6, y - 14); g.lineTo(x + o + 6, y - 14); g.lineTo(x + o, y + 4); g.fill(); g.fillRect(x + o - 1, y + 4, 2, 16); g.fillRect(x + o - 6, y + 20, 12, 2); } } else { g.fillStyle = '#f8f5ee'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 16, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 5, 0, 7); g.stroke(); } } shelves(4, '#8d5c3f'); },
    cook() { box(0, 0, W, H, '#ece7dc'); for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { const x = i * 64 + 8, y = r * 64 + 57, k = (i + r * 3) % 4, c = pick(['#26282b', '#b8bcc0', '#a8262a', '#2f6f73', '#d9d4c8']); if (k === 0) { box(x, y - 24, 34, 24, c); box(x + 34, y - 20, 16, 4, '#26282b'); box(x - 2, y - 27, 38, 4, '#c9cdd0'); } else if (k === 1) { box(x + 4, y - 40, 30, 40, c); box(x + 9, y - 22, 20, 18, 'rgba(200,225,235,.7)'); box(x + 8, y - 36, 22, 6, '#fff'); } else if (k === 2) { box(x, y - 26, 46, 26, c); for (const o of [8, 26]) box(x + o, y - 26, 12, 4, '#17181a'); } else { box(x + 2, y - 44, 42, 44, pick(['#f3efe6', '#c9d8e2', '#ead7b8'])); box(x + 8, y - 36, 30, 20, c); box(x + 8, y - 11, 24, 4, '#8a8f94'); } } shelves(4, '#a9a59b'); },
    suit() { box(0, 0, W, H, '#d8cbb8'); box(0, 12, W, 6, '#6b4632'); for (let x = 4, c = '#2a2d36', n = 0; x < W - 22; x += 15) { if (!n--) { c = pick(['#23262e', '#2a3550', '#4a4744', '#5b5148', '#30343a', '#6d675c', '#1e2638']); n = 3 + rnd() * 5 | 0; } g.fillStyle = c; g.beginPath(); g.moveTo(x + 10, 16); g.lineTo(x + 24, 34); g.lineTo(x + 22, 168); g.lineTo(x, 168); g.lineTo(x - 2, 34); g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.stroke(); box(x + 9, 40, 1.5, 120, 'rgba(255,255,255,.1)'); } box(0, 176, W, 80, '#7a5236'); for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) box(i * 57 + 6, 186 + k * 15, 46, 12, pick(['#f3f1ea', '#c9d8e8', '#e8dcc8', '#b7c4d6'])); },
    tie() { box(0, 0, W, H, '#6b4632'); for (let r = 0; r < 2; r++) for (let i = 0; i < 30; i++) { const x = i * 17 + 3, y = r * 128 + 10, c = pick(['#7c1f2b', '#28466b', '#c9a14e', '#2f5c4a', '#5b3a6b', '#9b9fa6', '#b5794c', '#1f2a44']), q = pick(['rgba(255,255,255,.55)', 'rgba(0,0,0,.35)', 'rgba(230,190,90,.7)']); g.fillStyle = c; g.beginPath(); g.moveTo(x + 4, y); g.lineTo(x + 9, y); g.lineTo(x + 13, y + 92); g.lineTo(x + 6.5, y + 106); g.lineTo(x, y + 92); g.fill(); for (let k = 0; k < 8; k++) box(x + 2, y + 10 + k * 11, 9, 2, q); } box(0, 124, W, 6, '#a9835f'); },
    lug() { box(0, 0, W, H, '#ddd4c6'); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const h = [98, 78, 60][i % 3], x = i * 73 + 8, y = r * 128 + 120, c = ['#33475f', '#2b2624', '#7c1f2b'][(i / 3 | 0) % 3], w = [58, 50, 42][i % 3]; box(x + w * .28, y - h - 16, 3, 18, '#8d9296'); box(x + w * .68, y - h - 16, 3, 18, '#8d9296'); box(x + w * .28, y - h - 18, w * .43, 4, '#26282b'); g.fillStyle = c; g.beginPath(); g.roundRect(x, y - h, w, h - 4, 6); g.fill(); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2; g.strokeRect(x + 6, y - h * .6, w - 12, h * .45); box(x + 6, y - 5, 8, 5, '#111'); box(x + w - 14, y - 5, 8, 5, '#111'); } shelves(2, '#a9917a'); },
    fit() { box(0, 0, W, H, '#e9dfcf'); for (let i = 0; i < 4; i++) { const x = i * 128 + 16; box(x - 6, 14, 108, 242, '#cdb798'); box(x, 20, 96, 236, i === 1 ? '#3a302a' : '#efe6d6'); if (i === 1) { box(x + 60, 20, 36, 236, '#efe6d6'); box(x + 8, 80, 40, 60, '#8b2f39'); } else for (let k = 0; k < 20; k++) box(x + 10, 34 + k * 10, 76, 2, 'rgba(90,65,40,.28)'); box(x + 84, 140, 6, 12, '#c9a14e'); } },
  };
  CELLS.forEach((n, i) => { g.save(); g.translate(i % 4 * W, (i / 4 | 0) * H); g.beginPath(); g.rect(0, 0, W, H); g.clip(); draw[n](); g.restore(); });
  return tex(c, false, 4);
}
const cellUV = (n, a = 0, b = 1, y0 = 0, y1 = 1) => { const i = CELLS.indexOf(n), c = i % 4, r = i / 4 | 0, e = .002; const u0 = (c + a) / 4 + e, u1 = (c + b) / 4 - e, v1 = 1 - (r + 1 - y1) / 8 - e, v0 = 1 - (r + 1 - y0) / 8 + e; return [u0, v0, u1, v0, u1, v1, u0, v1]; };

// plain lettering only: one shared sheet, packed in shelves
const SIGN_W = 2048, SIGN_H = 4096, [signC, signG] = canvas(SIGN_W, SIGN_H); let sy = 0; const shelf = [];
const SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif', SERIF = 'Georgia,"Times New Roman",serif';
function signCell(w, h, draw) {
  let q = shelf.find(s => s.h >= h && s.h < h * 1.35 && s.x + w <= SIGN_W); if (!q) { shelf.push(q = { x: 0, y: sy, h }); sy += h; if (sy > SIGN_H) console.warn('sign sheet full', sy); } const x = q.x, y = q.y; q.x += w;
  signG.save(); signG.beginPath(); signG.rect(x, y, w, h); signG.clip(); signG.translate(x, y); draw(signG, w, h); signG.restore();
  const e = .6; return { uv: [(x + e) / SIGN_W, 1 - (y + h - e) / SIGN_H, (x + w - e) / SIGN_W, 1 - (y + h - e) / SIGN_H, (x + w - e) / SIGN_W, 1 - (y + e) / SIGN_H, (x + e) / SIGN_W, 1 - (y + e) / SIGN_H], a: w / h };
}
function textSign(t, bg, fg, { w = 512, h = 80, font = SANS, weight = 600, size = .62, sub } = {}) {
  const key = [t, bg, fg, w, h, font, weight, size, sub].join('|'); if (textSign[key]) return textSign[key];      // the same sign twice shares one spot on the sheet
  return textSign[key] = signCell(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let s = h * size; g.font = `${weight} ${s}px ${font}`; const m = g.measureText(t).width; if (m > w * .9) { s *= w * .9 / m; g.font = `${weight} ${s}px ${font}`; }
    g.fillText(t, w / 2, h * (sub ? .4 : .53)); if (sub) { g.font = `400 ${h * .2}px ${SANS}`; g.fillText(sub, w / 2, h * .82); }
  });
}

// ---- geometry builder ---------------------------------------------------------------------------
class Buf {                             // numbers that pile up. Millions go in while the mall is built, so they are written one by one: a spread argument here took a fifth of the whole opening on a phone
  constructor(k, T = Float32Array) { this.k = k; this.n = 0; this.T = T; this.a = new T(1024 * k); }
  grow() { const b = new this.T(this.a.length * 2); b.set(this.a); this.a = b; }
  two(x, y) { let n = this.n; if (n + 2 > this.a.length) this.grow(); const a = this.a; a[n++] = x; a[n++] = y; this.n = n; }
  three(x, y, z) { let n = this.n; if (n + 3 > this.a.length) this.grow(); const a = this.a; a[n++] = x; a[n++] = y; a[n++] = z; this.n = n; }
  four(x, y, z, w) { let n = this.n; if (n + 4 > this.a.length) this.grow(); const a = this.a; a[n++] = x; a[n++] = y; a[n++] = z; a[n++] = w; this.n = n; }
  done() { return this.a.slice(0, this.n); }
}
const chunks = new Map(); let lvl = 0, glow = 0;      // glow: 0 = lit by the bake, >0 = fixed brightness
let shop = -1, lamp = 0, pane = 0, neon = 0, cloth = 0;      // shop: which store's lights these are (-1: go by where it stands). Outdoors, lamp: lights itself, pane: a window with its turn to be lit, neon: letters that light up (1: dark ones on a light board, 2: light ones on a dark board). cloth: roof fabric
const KX = 55;
let roofing = 0, dry = 0, into = null;                                  // roof pieces stay visible from the parking lot
const lastChunk = { c: null, mat: '', i: 0, j: 0, lvl: 0, roof: 0 };      // most faces go where the one before went
function chunk(mat, x, z) {
  if (into) { let c = into.get(mat); if (!c) into.set(mat, c = { mat, p: new Buf(3), u: new Buf(2), c: new Buf(3), l: new Buf(4, Uint8Array) }); return c; }      // the contents of one store, built while you play (dry: only marking what blocks the way)
  const q = lvl === 2 ? 130 : KX, i = Math.floor((x - OX) / q), j = Math.floor((z - OZ) / q), L = lastChunk; if (L.c && L.mat === mat && L.i === i && L.j === j && L.lvl === lvl && L.roof === roofing) return L.c; const k = mat + '|' + i + '|' + j + (lvl === 2 ? '|out' : lvl === 3 ? '|toys' : roofing ? '|roof' : mat === 'flat' || mat === 'merch' ? '|' + lvl : '');
  let c = chunks.get(k); if (!c) chunks.set(k, c = { mat, lvl: lvl < 2 && !roofing && (mat === 'flat' || mat === 'merch') ? lvl : -1, where: lvl === 2 ? 'out' : lvl === 3 ? 'toys' : roofing ? 'roof' : 'in', p: new Buf(3), u: new Buf(2), c: new Buf(3), l: new Buf(4, Uint8Array) }); L.c = c; L.mat = mat; L.i = i; L.j = j; L.lvl = lvl; L.roof = roofing; return c;
}
function vert(c, p, u, v, col, f) {
  if (lvl === 2) { const g = glow || f; c.c.three(col[0] * g, col[1] * g, col[2] * g); c.l.four(lamp || (glow && glow !== 1) ? 255 : 0, pane, neon === 2 ? 255 : 0, neon === 1 ? 255 : 0); }      // outdoors only the thing's own color is kept: sun, sky and lamps are added as you look
  else { const i = gi(p[0], p[2]), id = c.mat === 'sign' || c.mat === 'sign2' || c.mat === 'cine' || roofing || cloth ? 0 : shop >= 0 ? shop : i < 0 ? 0 : SHOP[lvl][i];
    if (glow) { c.c.three(col[0] * glow, col[1] * glow, col[2] * glow); c.l.four(cloth || c.mat === 'glaze' ? 255 : 0, cloth * 255, id, 0); }
    else { const l = lightAt(lvl, p[0], p[2]); c.c.three(col[0] * l[0] * f, col[1] * l[1] * f, col[2] * l[2] * f); c.l.four(l[3] * 255, 0, id, 0); } }
  c.p.three(p[0], p[1], p[2]); c.u.two(u, v);
}
function quad(mat, a, b, c, d, col = '#ffffff', uv = [0, 0, 1, 0, 1, 1, 0, 1], f = 1, ao = 1) {
  if (dry) return;
  col = C(col); const k = chunk(mat, a[0], a[2]), g = f * ao;    // ao darkens the two lower corners
  vert(k, a, uv[0], uv[1], col, g); vert(k, b, uv[2], uv[3], col, g); vert(k, c, uv[4], uv[5], col, f);
  vert(k, a, uv[0], uv[1], col, g); vert(k, c, uv[4], uv[5], col, f); vert(k, d, uv[6], uv[7], col, f);
}
const V = (F, u, y, d) => { const p = F.P(u, d); return [p[0], y, p[1]]; };
const face = n => .8 + .12 * Math.abs(n);
// upright panel at depth d; tile = metres per texture repeat
function panel(F, u0, u1, y0, y1, d, col, mat = 'flat', uv, f, ao = 1) {
  if (dry) return;
  if (typeof uv === 'number') uv = [u0 / uv, y0 / uv, u1 / uv, y0 / uv, u1 / uv, y1 / uv, u0 / uv, y1 / uv];
  quad(mat, V(F, u0, y0, d), V(F, u1, y0, d), V(F, u1, y1, d), V(F, u0, y1, d), col, uv, f ?? face(F.nz), ao);
}
function side(F, u, y0, y1, d0, d1, col, mat = 'flat', uv, f, ao = 1) {
  if (dry) return;
  if (typeof uv === 'number') uv = [d0 / uv, y0 / uv, d1 / uv, y0 / uv, d1 / uv, y1 / uv, d0 / uv, y1 / uv];
  quad(mat, V(F, u, y0, d0), V(F, u, y0, d1), V(F, u, y1, d1), V(F, u, y1, d0), col, uv, f ?? face(F.nx), ao);
}
function flat(F, u0, u1, d0, d1, y, col, mat = 'flat', uv, f = 1) {
  if (dry) return;
  if (typeof uv === 'number') uv = [u0 / uv, d0 / uv, u1 / uv, d0 / uv, u1 / uv, d1 / uv, u0 / uv, d1 / uv];
  quad(mat, V(F, u0, y, d0), V(F, u1, y, d0), V(F, u1, y, d1), V(F, u0, y, d1), col, uv, f);
}
function box(F, u0, u1, y0, y1, d0, d1, col, { mat = 'flat', uv, top = true, bot = false, ao = .72, topCol } = {}) {
  if (dry) return;
  panel(F, u0, u1, y0, y1, d0, col, mat, uv, undefined, ao); panel(F, u0, u1, y0, y1, d1, col, mat, uv, undefined, ao);
  side(F, u0, y0, y1, d0, d1, col, mat, uv, undefined, ao); side(F, u1, y0, y1, d0, d1, col, mat, uv, undefined, ao);
  if (top) flat(F, u0, u1, d0, d1, y1, topCol || col, topCol ? 'flat' : mat, uv, 1.08); if (bot) flat(F, u0, u1, d0, d1, y0, col, mat, uv, .6);
}
const wbox = (x0, x1, y0, y1, z0, z1, col, o) => box(WF, x0, x1, y0, y1, -z1, -z0, col, o);
function cyl(x, z, y0, y1, r0, r1, n, col, { mat = 'flat', cols, cap = true, uv, ao = .72, f = 1 } = {}) {
  if (dry) return;
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), k = cols ? cols[i % cols.length] : col;
    quad(mat, [x + ca * r0, y0, z + sa * r0], [x + cb * r0, y0, z + sb * r0], [x + cb * r1, y1, z + sb * r1], [x + ca * r1, y1, z + sa * r1], k, uv ? [i / n * uv, y0, (i + 1) / n * uv, y0, (i + 1) / n * uv, y1, i / n * uv, y1] : undefined, f * (.82 + .16 * Math.cos(a - .8)), ao);
    if (cap && r1 > .01) quad('flat', [x, y1, z], [x + ca * r1, y1, z + sa * r1], [x + cb * r1, y1, z + sb * r1], [x, y1, z], cols ? tint(k, .8) : col, undefined, 1.06);
  }
}
function ringBand(c, a0, y0, a1, y1, col, mat = 'flat', uv, f = 1, n = 8) {    // frustum between two octagons (or n-gons)
  const P = (a, i) => { const an = (i + .5) / n * 6.2832, r = a / Math.cos(Math.PI / n); return [c[0] + Math.cos(an) * r, c[1] + Math.sin(an) * r]; };
  for (let i = 0; i < n; i++) {
    const p = P(a0, i), q = P(a0, i + 1), r = P(a1, i + 1), s = P(a1, i), m = (i + 1) / n * 6.2832, L = Math.hypot(q[0] - p[0], q[1] - p[1]), M = Math.hypot(r[0] - s[0], r[1] - s[1]), H = Math.hypot(a1 - a0, y1 - y0);
    const t = typeof uv === 'number' ? [-L / 2 / uv, 0, L / 2 / uv, 0, M / 2 / uv, H / uv, -M / 2 / uv, H / uv] : uv;
    quad(mat, [p[0], y0, p[1]], [q[0], y0, q[1]], [r[0], y1, r[1]], [s[0], y1, s[1]], col, t, f * (.93 + .07 * Math.cos(m - 1)));
  }
}
function beam(a, b, w, col, f = .95) {      // square bar between two points
  if (dry) return;
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), up = Math.abs(d.y) > d.length() * .95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const s = new THREE.Vector3().crossVectors(d, up).normalize().multiplyScalar(w / 2), t = new THREE.Vector3().crossVectors(d, s).normalize().multiplyScalar(w / 2);
  const k = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [s.x * i + t.x * j, s.y * i + t.y * j, s.z * i + t.z * j]);
  for (let i = 0; i < 4; i++) { const p = k[i], q = k[(i + 1) % 4], P = (e, o) => [e[0] + o[0], e[1] + o[1], e[2] + o[2]]; quad('flat', P(a, p), P(b, p), P(b, q), P(a, q), col, undefined, f * [1, .8, .7, .9][i]); }
}
function surface(pts, holes, y, col, mat, f = 1, split = mat === 'flat' ? 9 : 0) {      // flat polygon, light sampled on a 4 m mesh of vertices
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  for (const h of holes || []) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1]))));
  const g = new THREE.ShapeGeometry(s), p = g.attributes.position.array, ix = g.index.array; col = C(col);
  const tri = (a, b, c, n) => {
    const l = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), e = [l(a, b), l(b, c), l(c, a)], m = Math.max(...e);
    if (n && m > 7) { const i = e.indexOf(m), [q, r, t] = i === 0 ? [a, b, c] : i === 1 ? [b, c, a] : [c, a, b], h = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]; tri(q, h, t, n - 1); tri(h, r, t, n - 1); return; }
    const k = chunk(mat, a[0], a[1]); for (const v of [a, b, c]) vert(k, [v[0], y, v[1]], v[0], v[1], col, f);
  };
  for (let i = 0; i < ix.length; i += 3) { const q = j => [p[ix[i + j] * 3], p[ix[i + j] * 3 + 1]]; tri(q(0), q(1), q(2), split); }
}
function buildChunks(scene, MATS) {
  const outs = {};
  for (const c of chunks.values()) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(c.p.done(), 3)); g.setAttribute('uv', new THREE.BufferAttribute(c.u.done(), 2)); g.setAttribute('color', new THREE.BufferAttribute(c.c.done(), 3)); g.setAttribute('li', new THREE.BufferAttribute(c.l.done(), 4, true));
    const m = new THREE.Mesh(g, c.where !== 'out' ? MATS[c.mat] : outs[c.mat] || (outs[c.mat] = outMat(MATS[c.mat]))); m.matrixAutoUpdate = false; m.name = c.mat; m.userData.where = c.where; m.userData.lvl = c.lvl; if (c.mat === 'glass') m.renderOrder = 5; if (c.mat === 'shaft') m.renderOrder = 6; scene.add(m);
  }
  const n = chunks.size; chunks.clear(); lastChunk.c = null; return n;
}
