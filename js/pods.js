// The glass shops that hang over the two big courts, one at each slanted corner of the upper railing. From photographs taken in 2018:
// half an octagon of glass with a point toward the court, a white lattice over it, a sloped glass roof, and a glass skirt flaring out underneath.
// You walk in from the gallery behind. Mr. Hats was one of them. What the others sold in 2003 isn't known, so their signs only say what's inside.
Object.assign(SPEC, {
  'Toys & Novelties': { t: 'toy', pal: 'junior', goods: 'toys', shelves: ['toys', 'plush', 'balls', 'toys'], mid: 'plush', heads: ['Toys'], fix: '#e9c94a', wall: '#f2ead8', acc: '#2f7fc1' },
  'Perfume Corner': { t: 'bath', pal: 'neutral', goods: 'perf', shelves: ['perf'], mid: 'perf', heads: ['Perfume'], fix: '#3a3335', wall: '#efe6dc', acc: '#8a2f4f' },
  'Cellular & Pagers': { t: 'radio', pal: 'neutral', goods: 'phones', shelves: ['phones', 'elec', 'phones', 'elec'], mid: 'phones', heads: ['Phones'], fix: '#4b5563', wall: '#e6ebee', acc: '#b52c30' },
  'Candles & Gifts': { t: 'gift', pal: 'neutral', goods: 'gifts', shelves: ['gifts', 'lava', 'silver', 'gifts'], mid: 'gifts', heads: ['Gifts'], fix: '#a9835f', wall: '#f3e9d8', acc: '#2f6f73' },
  'Purses & Belts': { t: 'gift', pal: 'neutral', goods: 'bags', shelves: ['bags'], mid: 'bags', heads: ['Purses'], fix: '#6b4632', wall: '#f1e6d6', acc: '#7a4a30' } });
Object.assign(SPEC['Mr. Hats'], { shelves: ['western', 'caps', 'western', 'caps'], mid: 'western' });
const PODSIGN = { 'Mr. Hats': ['#2a1d16', '#f0d9a8'], 'Toys & Novelties': ['#2f7fc1', '#fff3c4'], 'Perfume Corner': ['#2b2024', '#f3dfe6'], 'Cellular & Pagers': ['#b52c30', '#ffffff'], 'Candles & Gifts': ['#1f5f63', '#f7ead0'], 'Purses & Belts': ['#5a3625', '#f6e6cc'] };
function pod(s) {
  const y = H1, { F, w } = s, R = w / 2, white = '#f4f1ea', tip = '#a9b9b1', [bg, fg] = PODSIGN[s.n], sg = sign2(s.n, bg, fg, 84); lvl = 1;
  const at = (i, k = 1) => F.P(R - Math.cos(i * Math.PI / 4) * R * k, Math.sin(i * Math.PI / 4) * R * k), up = (p, h) => [p[0], y + h, p[1]], ring = k => [0, 1, 2, 3, 4].map(i => at(i, k)), k2 = .68, T = 2.7, B = 3.15, S = 3.95, C = 4.3, sk = 1.36, LT = .84;
  const G = [0, 1, 2, 3].map(i => { const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { G: Frame(a[0], a[1], (b[1] - a[1]) / L, -(b[0] - a[0]) / L), O: Frame(b[0], b[1], -(b[1] - a[1]) / L, (b[0] - a[0]) / L), L }; });
  const [fm, fc] = s.n === 'Mr. Hats' ? FLOORS[s.n] : [FTILE, '#e9e2d4']; surface(ring(1), [], y + .014, fc, fm); surface(ring(1), [], y - .5, '#ece7dc', 'flat', .84);
  const lattice = (Q, a, b, h0, h1, d) => { const n = Math.round((b - a) / .155), e = (b - a) / n, m = Math.round((h1 - h0) / .155), g = (h1 - h0) / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) panel(Q, a + e * i + .032, a + e * (i + 1) - .032, y + h0 + g * j + .032, y + h0 + g * (j + 1) - .032, d, tip, 'flat', undefined, .82); };
  glow = LT;
  G.forEach(({ G: Q, O, L }, i) => {
    box(Q, 0, L, y - .5, y + .02, -.02, .03, white, { ao: 1 }); box(Q, 0, L, y + .02, y + .26, -.04, .04, white, { ao: 1 }); panel(Q, 0, L, y + .26, y + T, 0, '#e3eeec', 'glass'); box(Q, L / 2 - .018, L / 2 + .018, y + .26, y + T, -.02, .02, white, { top: false });
    box(Q, -.02, L + .02, y + T, y + B, -.05, .05, white, { bot: true, ao: 1 }); lattice(Q, .02, L - .02, T + .03, B - .03, .056); lattice(Q, .02, L - .02, T + .03, B - .03, -.056);
    // sloped glass over the band, a second lattice, and the skirt below
    const a = at(i), b = at(i + 1), c = at(i, k2), d = at(i + 1, k2), e = at(i, sk), f = at(i + 1, sk), mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; glow = .96; quad('flat', up(a, B), up(b, B), up(d, S), up(c, S), i % 2 ? '#b9cfcb' : '#c6d8d5', undefined, 1); glow = LT; for (let j = 0; j < 6; j++) beam(up(mix(a, b, j / 6), B + .02), up(mix(c, d, j / 6), S), j ? .045 : .08, white, 1);
    const l2 = Math.hypot(d[0] - c[0], d[1] - c[1]), Q2 = Frame(c[0], c[1], Q.nx, Q.nz); box(Q2, 0, l2, y + S, y + C, -.04, .04, white, { ao: 1 }); lattice(Q2, .02, l2 - .02, S + .03, C - .03, .046);
    glow = 1.1; for (const q of [0, .02, .04, .06]) quad('glass', up(a, -.08 - q), up(b, -.08 - q), up(f, -.92 - q), up(e, -.92 - q), '#f4fbfa'); glow = LT; for (let j = 0; j < 6; j++) { beam(up(mix(a, b, j / 6), -.08), up(mix(e, f, j / 6), -.92), j ? .035 : .07, white, 1); if (j) { const p = mix(mix(a, b, j / 6), mix(e, f, j / 6), .5); box(Frame(p[0], p[1], Q.nx, Q.nz), -.05, .05, y - .56, y - .46, -.03, .05, '#dfe5e3'); } } beam(up(e, -.92), up(f, -.92), .07, white, 1);
    beam(up(a, 0), up(a, B), .11, white, 1); if (i === 3) beam(up(b, 0), up(b, B), .11, white, 1);
    if (i === 1 || i === 2) { const sw = Math.min(L - .5, .34 * sg.a), h = sw / sg.a; glow = .98; panel(O, .12, L - .12, y + 2.3, y + T, .1, bg); panel(O, L / 2 - sw / 2, L / 2 + sw / 2, y + 2.5 - h / 2, y + 2.5 + h / 2, .092, '#ffffff', 'sign2', sg.uv, 1); glow = LT; }
  });
  surface(ring(k2), [], y + C, white, 'flat', 1); surface(ring(k2), [], y + C - .05, '#e6eeec', 'flat', 1.02);
  // the side toward the gallery: glass each side of a wide way in, the sign over it
  const u0 = R - 1.35, u1 = R + 1.35, sw = Math.min(4.6, .4 * sg.a); for (const [a, b] of [[0, u0], [u1, w]]) { box(F, a, b, y + .02, y + .26, -.04, .04, white, { ao: 1 }); panel(F, a, b, y + .26, y + T, 0, '#e3eeec', 'glass'); box(F, (a + b) / 2 - .018, (a + b) / 2 + .018, y + .26, y + T, -.02, .02, white, { top: false }); } for (const u of [u0, u1]) box(F, u - .05, u + .05, y, y + T, -.05, .05, white, { top: false });
  box(F, -.02, w + .02, y + T, y + B, -.05, .05, white, { bot: true, ao: 1 }); lattice(F, .02, w - .02, T + .03, B - .03, -.056); lattice(F, .02, w - .02, T + .03, B - .03, .056); glow = 1; box(F, R - sw / 2 - .12, R + sw / 2 + .12, y + T - .02, y + B + .02, -.12, -.06, bg, { bot: true, ao: 1 }); panel(F, R - sw / 2, R + sw / 2, y + (T + B) / 2 - sw / sg.a / 2, y + (T + B) / 2 + sw / sg.a / 2, -.125, '#ffffff', 'sign2', sg.uv, 1);
  glow = .94; const a = R - R * k2, b = R + R * k2; quad('flat', V(F, 0, y + B, 0), V(F, w, y + B, 0), V(F, b, y + S, 0), V(F, a, y + S, 0), '#c3d6d2', undefined, 1); glow = LT; box(F, a, b, y + S, y + C, -.04, .04, white, { ao: 1 }); lattice(F, a + .02, b - .02, S + .03, C - .03, -.046); for (let j = 1; j < 8; j++) beam(V(F, w * j / 8, y + B, -.01), V(F, a + (b - a) * j / 8, y + S, -.01), .04, white, 1);
  flat(F, u0, u1, -.3, .1, y + .016, '#c9b7a4'); glow = 0;
  open(1, ring(.9), s.n); open(1, F.poly(u0 + .1, u1 - .1, -.5, .7), s.n); for (const [p, q] of [[-.2, u0], [u1, w + .2]]) block(1, F.poly(p, q, -.2, .3)); podStock(s, G, bg, fg);
}
function podStock(s, G, bg, fg) {          // shelves against the glass all the way round, something in the middle, a till by the door
  const sp = SPEC[s.n], keep = _s; let h = 7; for (const c of s.n) h = (h * 31 + c.charCodeAt(0)) % 99991; _s = s.seed = h * 17 + 101; rnd(); rnd();
  const { F, w } = s, y = H1, R = w / 2, K = s.K = { s, sp, k: CAT[s.cat], F, w, D: R, lv: 1, y, mid: R, bg, fg, pal: PALS[sp.pal] || ['#e9e4d8', '#8d9298', sp.acc], B: (a, b, c, d) => { if (dry) block(1, F.poly(a, b, c, d)); }, B2: (Q, a, b, c, d) => { if (dry) block(1, Q.poly(a, b, c, d)); } };
  s.parts = G.map(({ G: Q, L }, i) => () => { const nm = sp.shelves[i % sp.shelves.length], a = .2, b = L - .2, st = nm === 'caps' || nm === 'western' ? .39 : .5, n = Math.floor(1.95 / st); for (const u of [a, (a + b) / 2, b]) slab(Q, u - .015, u + .015, y, y + 2.2, .05, .34, sp.fix, { top: 0 }); for (let j = 0; j < n; j++) { const Y = y + .32 + j * st; shelfAt(Q, a, b, Y, .34, '#e4ecea'); row(Q, a + .04, b - .04, Y, .24, nm, { h: Math.min(st - .08, GOODS[nm].H) }); row(Q, a + .04, b - .04, Y, .1, nm, { h: Math.min(st - .08, GOODS[nm].H), f: .9 }); } slab(Q, a, b, y, y + .2, .05, .34, sp.fix); K.B2(Q, 0, L, -.42, .1); });
  s.parts.push(() => { FLOOR.isle(K, R, 2.25, sp.mid); K.B(R - .76, R + .76, 1.75, 2.75); }, () => { FLOOR.spin(K, 1.95, 1.35, sp.t === 'hat' ? 'caps' : 'cards'); K.B(1.65, 2.25, 1.05, 1.65); }, () => till(K, Frame(...F.P(w - 2.1, 1.25), F.ux, F.uz), 1.3, sp.t === 'hat' ? '#6b4632' : undefined, { goods: sp.goods, bare: 1 }));
  dry = 1; s.parts.forEach((f, i) => runPart(s, i)); dry = 0; _s = keep;
}
