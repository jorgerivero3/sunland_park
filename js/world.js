// Everything that doesn't move.
const STONE = '#ffffff', CREAM = '#efe4d3', CREAM2 = '#e2d3bf', TAN = '#c99a72', STEEL = '#b9bcbd', WOOD = '#7a5236', DARK = '#2b2624';
const BENCHES = [], TABLES = [], FOUNTAINS = [], WATER = [];
const CAT = {
  apparel: { fl: '#cdbba3', wall: '#f0e8dc', c: ['hang', 'fold'], fx: 'racks', win: 'mann' }, kids: { fl: '#c9d3da', wall: '#f5ecd2', c: ['hang', 'toy'], fx: 'racks', win: 'mann' },
  shoes: { fl: '#b7a48f', wall: '#efe7db', c: ['shoe'], fx: 'benches' }, sport: { fl: '#8d949b', wall: '#e4e2dd', c: ['shoe', 'hang'], fx: 'racks' },
  jewel: { fl: '#6d4a48', wall: '#e9dccb', c: ['gift'], fx: 'cases' }, music: { fl: '#6a6f7c', wall: '#d9d6d0', c: ['disc'], fx: 'bins' },
  books: { fl: '#7d6a55', wall: '#e6dac6', c: ['book'], fx: 'shelves' }, toys: { fl: '#dcd6ca', wall: '#f4e7b8', c: ['toy'], fx: 'shelves' }, games: { fl: '#75787f', wall: '#cfd2d6', c: ['game'], fx: 'shelves' },
  beauty: { fl: '#c9a47d', wall: '#e8efdc', c: ['beauty'], fx: 'tables' }, hats: { fl: '#a89c8c', wall: '#e2ddd2', c: ['hat'], fx: 'tables' }, optic: { fl: '#a7b0b3', wall: '#f3f1ea', c: ['frame'], fx: 'cases' },
  salon: { fl: '#d6d0c4', wall: '#efe5d8', c: ['salon'], fx: 'salon' }, gifts: { fl: '#b79f87', wall: '#f0e6d6', c: ['gift'], fx: 'tables' }, health: { fl: '#c5c0b4', wall: '#eeece2', c: ['tub'], fx: 'shelves' },
  pets: { fl: '#a59a88', wall: '#dfe5da', c: ['pet'], fx: 'shelves', win: 'pup' }, photo: { fl: '#9a7f66', wall: '#e7d9c4', c: ['photo'], fx: 'tables' }, cards: { fl: '#8d8172', wall: '#e2dccf', c: ['disc', 'poster'], fx: 'cases' },
  edgy: { fl: '#3a3538', wall: '#4a4248', c: ['poster', 'hang'], fx: 'racks', dark: 1 }, arcade: { fl: '#4d3d86', wall: '#43357a', c: ['arcade'], fx: 'arcade', dark: 1 },
  rest: { fl: '#6e4b36', wall: '#5f7a5b', c: ['book'], fx: 'rest', dark: 1 }, snack: { fl: '#c8b79d', wall: '#f0dcb4', c: ['menu'], fx: 'snack' }, gate: { fl: '#4b4541', wall: '#6d645c', c: ['dept'], fx: 'gate', dark: 1 }, counter: { fl: '#c8b79d', wall: '#e9dcc6', c: ['menu'], fx: 'food' }, cinema: { fl: '#7a3a4c', wall: '#8a4a58', c: ['poster'], fx: 'cinema', dark: 1 },
};
const SURR = [['#e9dcc8', '#4b3527'], ['#6b4632', '#f3e6d2'], ['#f2efe9', '#26323c'], ['#2f3a40', '#f4efe6'], ['#a9573d', '#fff3e4'], ['#caa98a', '#3a251b'], ['#234f52', '#eef4ee'], ['#7b2f38', '#f7ead9']];

function mannequin(F, u, d, y, k) {
  const c = pick(['#33475f', '#8b2f39', '#e6e3db', '#4d5a3f', '#2a2a2e', '#c98a4b', '#7f9bb3']), l = pick(['#4f6a88', '#2a2a2e', '#b9a88c', '#253348']), s = '#e9e1d6', [x, z] = F.P(u, d);
  cyl(x, z, y, y + .04, .2, .2, 8, '#8b8b8b'); cyl(x - .07, z, y + .04, y + .86, .07, .1, 6, l); cyl(x + .07, z, y + .04, y + .86, .07, .1, 6, l);
  cyl(x, z, y + .84, y + 1.42, .15, .19, 8, c); cyl(x - .22, z, y + .9, y + 1.38, .045, .06, 5, c); cyl(x + .22, z, y + .9, y + 1.38, .045, .06, 5, c); cyl(x, z, y + 1.42, y + 1.52, .05, .05, 6, s); cyl(x, z, y + 1.5, y + 1.76, .1, .08, 8, s);
}
function roundRack(x, z, y, r = .62) {
  const a = pick(SOFT), b = pick(SOFT), cols = Array.from({ length: 12 }, (_, i) => i < 7 ? a : b); cyl(x, z, y, y + .06, .3, .3, 8, '#8f8f8f'); cyl(x, z, y + .06, y + .5, .03, .03, 4, '#8f8f8f', { cap: false });
  const o = rnd() * .5, lo = rnd() < .5 ? .52 : .03; for (let i = 0; i < 12; i++) { const p = i / 12 * 6.2832, q = (i + 1) / 12 * 6.2832, uv = cellUV('hang', o + i * .04, o + i * .04 + .04, lo, lo + .4); quad('merch', [x + Math.cos(p) * r * 1.02, y + .42, z + Math.sin(p) * r * 1.02], [x + Math.cos(q) * r * 1.02, y + .42, z + Math.sin(q) * r * 1.02], [x + Math.cos(q) * r * .86, y + 1.36, z + Math.sin(q) * r * .86], [x + Math.cos(p) * r * .86, y + 1.36, z + Math.sin(p) * r * .86], '#ffffff', uv, .86 + .2 * Math.cos(p - .8), .7); quad('flat', [x, y + 1.3, z], [x + Math.cos(p) * r * .86, y + 1.35, z + Math.sin(p) * r * .86], [x + Math.cos(q) * r * .86, y + 1.35, z + Math.sin(q) * r * .86], [x, y + 1.3, z], tint(cols[i], .7)); } cyl(x, z, y + 1.3, y + 1.4, .05, .05, 5, '#c9c9c9');
}
const SOFT = ['#d8cfc0', '#8b2f39', '#2f4a6d', '#4d5a3f', '#e6e3db', '#33343a', '#b5794c', '#7f9bb3', '#bfa9c9', '#a13f52', '#77736a', '#d9a7a0', '#9db08a'];
function foldTable(F, u, d, y, w = 1.6, dd = 1) {
  box(F, u - w / 2, u + w / 2, y + .7, y + .78, d - dd / 2, d + dd / 2, '#b08a66'); for (const s of [-1, 1]) box(F, u + s * w * .42 - .05, u + s * w * .42 + .05, y, y + .7, d - dd * .4, d + dd * .4, '#8d6b4d', { top: false });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const uu = u - w * .37 + i * w * .245, h = .1 + rnd() * .16; box(F, uu - .15, uu + .15, y + .78, y + .78 + h, d - .4 + j * .46, d - .04 + j * .46, pick(SOFT)); }
}
function gondola(F, u, d0, d1, y, cell, h = 1.5) {
  box(F, u - .28, u + .28, y, y + .14, d0, d1, '#77706a', { top: false });
  for (const s of [-1, 1]) { const n = Math.max(1, Math.round((d1 - d0) / 3)); for (let i = 0; i < n; i++) side(F, u + s * .25, y + .14, y + h, d0 + (d1 - d0) / n * i, d0 + (d1 - d0) / n * (i + 1), '#ffffff', 'merch', cellUV(cell, 0, 1, 0, h > 1.3 ? .8 : .5), 1); }
  panel(F, u - .25, u + .25, y + .14, y + h, d0, '#cfc6b8'); panel(F, u - .25, u + .25, y + .14, y + h, d1, '#cfc6b8'); flat(F, u - .28, u + .28, d0, d1, y + h, '#d9d2c6');
}
function glassCase(F, u0, u1, d0, d1, y) {
  box(F, u0, u1, y, y + .55, d0, d1, '#7a5236'); glow = 1.05; flat(F, u0 + .04, u1 - .04, d0 + .04, d1 - .04, y + .57, '#f2ead8');
  for (let k = 0; k < (u1 - u0) * 3.2; k++) { const u = u0 + .15 + rnd() * (u1 - u0 - .3), d = d0 + .12 + rnd() * (d1 - d0 - .24); box(F, u - .035, u + .035, y + .57, y + .63, d - .035, d + .035, pick(['#d9b75f', '#e9e9ee', '#c7ccd2', '#9b3d4f'])); } glow = 0;
  box(F, u0, u1, y + .57, y + .98, d0, d1, '#dfeaea', { mat: 'glass' }); for (const u of [u0, u1]) box(F, u - .015, u + .015, y + .55, y + 1, d0, d1, '#c9b27a', { top: false });
}
function chair(x, z, y, a, white) {
  if (white) { const F = Frame(x, z, Math.cos(a), Math.sin(a)), c = '#f4f2ec'; box(F, -.2, .2, y + .43, y + .465, -.2, .2, '#d9d2c6'); for (const u of [-.17, .17]) for (const d of [-.17, .18]) box(F, u - .013, u + .013, y, y + (d > 0 ? .78 : .43), d - .013, d + .013, c, { top: false }); const A = [0, 1, 2, 3, 4, 5, 6].map(i => { const t = Math.PI * i / 6; return V(F, -Math.cos(t) * .17, y + .76 + Math.sin(t) * .16, .18); }); for (let i = 0; i < 6; i++) beam(A[i], A[i + 1], .026, c, 1); for (const i of [2, 3, 4]) beam(V(F, 0, y + .47, .18), A[i], .018, c, 1); return; }
  const F = Frame(x, z, Math.cos(a), Math.sin(a)); box(F, -.21, .21, y + .43, y + .47, -.2, .22, '#24211f'); for (const u of [-.19, .19]) for (const d of [-.18, .2]) box(F, u - .013, u + .013, y, y + (d > 0 ? .95 : .43), d - .013, d + .013, '#24211f', { top: false });
  box(F, -.19, .19, y + .86, y + .93, .185, .215, '#24211f'); box(F, -.03, .03, y + .47, y + .88, .19, .21, '#24211f', { top: false });
}
function counterBlock(lv, F, u0, u1, d0, d1) { block(lv, F.poly(u0, u1, d0, d1)); }

const inset = (s) => s.w < 7 ? .3 : .45;
function store(s) { storeIn(s); shop = -1; }
function storeIn(s) {
  const { F, w, lv } = s, y = lv * H1, H = lv ? UC - H1 : LC, k = CAT[s.cat], D = s.D, h = STORES.indexOf(s) * 7 + s.n.length, sc = SURR[k.dark ? [3, 1, 7, 3][h % 4] : h % 8], [bg, fg] = s.skin || sc, e = inset(s), brick = s.skin && s.skin[2] === 'brick'; lvl = lv;
  if (s.cat === 'gate') { gate(s, y, H); return; } if (s.build) { s.build(s); return; }
  const openFront = k.win !== 'pup' && (k.fx === 'arcade' || k.fx === 'cinema' || h % 3 === 0 || w < 7), dw = openFront ? w - e * 2 - .8 : Math.min(3.6, w * .34), a = w / 2 - dw / 2, b = w / 2 + dw / 2, food = k.fx === 'food' || k.fx === 'snack', top = food ? 2.95 : 3.25, sb = food ? 3.85 : 4.2, sc2 = (top + sb) / 2;
  const band = lv && COUNTER_INK[s.n];
  // surround and sign
  if (band) { counterBand(s, y, H); for (const u of [0, w - e]) box(F, u, u + e, y, y + top, -.08, .3, '#ffe2cb', { mat: 'tile', uv: 1.6, top: false }); }
  else { panel(F, 0, w, y + sb, y + H + .04, 0, brick ? '#ffffff' : STONE, brick ? 'brick' : 'tile', brick ? 1.6 : 2); glow = .92; box(F, 0, w, y + top, y + sb, -.07, .3, bg, { bot: true, ao: 1 }); glow = 0;
  for (const u of [0, w - e]) box(F, u, u + e, y, y + top, -.05, .3, brick ? '#ffffff' : s.skin || h % 2 ? bg : STONE, { mat: brick ? 'brick' : s.skin || h % 2 ? 'flat' : 'tile', uv: brick ? 1.6 : 2, top: false });
  if (s.skin && s.skin[2] === 'frame') { for (const u of [e, w - e]) box(F, u - .07, u + .07, y, y + top, -.1, .28, fg, { top: false }); box(F, e - .07, w - e + .07, y + top - .1, y + top, -.105, .28, fg, { bot: true }); box(F, 0, w, y + sb - .06, y + sb, -.1, 0, fg); }
  }
  const sg = !band && textSign(s.n, bg, fg, { font: h % 5 < 2 ? SERIF : SANS, weight: h % 5 === 3 ? 400 : 600, h: 84, size: .74 }), sw = Math.min(w - .5, 6);
  if (!band) glow = .92, panel(F, w / 2 - sw / 2, w / 2 + sw / 2, y + sc2 - sw / sg.a / 2, y + sc2 + sw / sg.a / 2, -.085, '#ffffff', 'sign', sg.uv, 1); glow = 0;
  // room
  shop = food ? -1 : s.sid || 0; const rh = food ? 3.35 : 3.7, bay = 4;
  { const [m, c] = FLOORS[s.n] || ['floor2', k.fl]; const tl = { fwood: 1.1, ftile: 1.8, fcheck: 1.8, fcarp: 1.6 }[m] || 1.2, q = Math.min(2.6, D / 2); shop = -1; flat(F, s.side ? -.03 : .1, w - .1, -.03, q, y + .012, c, m, tl); shop = food ? -1 : s.sid || 0; flat(F, s.side ? -.03 : .1, w - .1, q, D, y + .012, c, m, tl); } flat(F, .1, w - .1, .3, D, y + rh, k.dark ? (k.fx === 'rest' ? '#c9b08e' : '#75686c') : '#f1ece3', k.dark || food ? 'flat' : 'ceil', k.dark || food ? undefined : 1.22, .86);
  if (k.fx === 'rest') { for (const u of [.12, w - .12]) { side(F, u, y + 1.1, y + rh, .3, D, '#7f9a76'); side(F, u + (u < 1 ? .02 : -.02), y, y + 1.1, .3, D, '#8a5c3f'); } panel(F, .12, w - .12, y + 1.1, y + rh, D, '#7f9a76'); panel(F, .12, w - .12, y, y + 1.1, D - .02, '#8a5c3f'); for (let u = 2; u < w - 1; u += 3) { box(F, u - .6, u + .6, y + 1.5, y + 2.4, D - .06, D - .01, '#6b4a34'); panel(F, u - .52, u + .52, y + 1.58, y + 2.32, D - .07, pick(['#d8c59a', '#9db3b0', '#c98f6a'])); panel(F, u - .52, u + .52, y + 1.58, y + 1.86, D - .075, pick(['#7d6a4a', '#557a63', '#8f5a48'])); } }
  else if (!food) { const W = SPEC[s.n] ? SPEC[s.n].wall : k.wall; if (k.fx !== 'cinema') for (const u of [.12, w - .12]) side(F, u, y, y + rh, s.side && u < 1 ? s.side.w : .3, D, W); panel(F, .12, w - .12, y, y + rh, D, W); }
  glow = k.dark ? .8 : 1.15; for (let d = 2; d < D - 1; d += 3.2) for (let u = w / 4; u < w; u += w / 2) flat(F, u - .55, u + .55, d - .16, d + .16, y + rh - .01, k.fx === 'arcade' ? '#7a4fe0' : '#fff7e6'); glow = 0;
  open(lv, F.poly(a, b, -.2, .5), s.n); open(lv, F.poly(.4, w - .4, .45, D - .5), s.n); for (const q of [[0, .75, .45, D], [w - .75, w, .45, D], [0, w, D - .65, D]]) later(lv, F.poly(...q)); if (k.fx !== 'cinema') gateAt(s.n, lv, F, food ? e : openFront ? e + .4 : a, food ? w - e : openFront ? w - e - .4 : b, top, { sid: s.sid, ...(food ? { d: .1, y0: 1.06, sill: 1 } : openFront ? { d: .12 } : { d: .1 }) });
  if (food) { foodCounter(s, y, k); planStore(s, { open: 1 }); return; }
  if (k.fx === 'cinema') { cinema(s, y); planStore(s, { open: 1, bg, fg }); return; }
  // glass and window display
  if (!openFront) for (const [p, q] of [[e, a], [b, w - e]]) {
    box(F, p, q, y, y + .35, 0, .28, bg, { topCol: bg }); panel(F, p, q, y + .35, y + top, .1, '#dfe9e8', 'glass'); for (const u of [p, q]) box(F, u - .035, u + .035, y + .35, y + top, .06, .14, h % 4 === 1 ? '#8d6a44' : STEEL, { top: false });
    box(F, p, q, y, y + .35, .3, 1.35, CREAM2); block(lv, F.poly(p, q, 0, 1.4));
  } else for (const u of [e + .2, w - e - .2]) box(F, u - .2, u + .2, y, y + top, 0, .3, STEEL, { top: false });
  if (s.side) sideFront(s, y, H, k, { bg, fg, e, top, sb, sc2, open: openFront, h, sg });
  planStore(s, { open: openFront, e, a, b, top, bg, fg, serif: h % 5 < 2 });
}
function puppies(F, p, q, y) {            // window kennels: shredded paper, a few dogs, glass between them
  panel(F, p, q, y, y + 1.5, 1.34, '#bcd9d4'); const n = Math.max(1, Math.round((q - p) / 1.5)), st = (q - p) / n;
  for (let i = 0; i <= n; i++) box(F, p + i * st - .03, p + i * st + .03, y, y + 1.1, .16, 1.34, '#eee7da');
  for (let i = 0; i < n; i++) { const u0 = p + i * st; for (let k = 0; k < 60; k++) { const u = u0 + .1 + rnd() * (st - .2), d = .24 + rnd() * 1.02; box(F, u - .06, u + .06, y, y + .02 + rnd() * .05, d - .012, d + .012, pick(['#f4ecd8', '#e9dcc0', '#fffaf0'])); }
    cyl(...F.P(u0 + .22, 1.1), y, y + .1, .11, .09, 8, '#b5312f'); for (let k = 0; k < 2; k++) puppy(Frame(...F.P(u0 + st * (.36 + k * .36), .5 + rnd() * .4), Math.cos(rnd() * 6.3), Math.sin(rnd() * 6.3)), y + .03); }
}
function puppy(F, y) {
  const n = Math.hypot(F.nx, F.nz) || 1, G = Frame(F.ox, F.oz, F.nx / n, F.nz / n), [c, m] = pick([['#c08a52', '#e9d3b0'], ['#2c2522', '#b9814f'], ['#e9dcc6', '#8a5c3a'], ['#7a4a2c', '#d9b98c']]);
  box(G, -.085, .085, y + .12, y + .28, -.17, .17, c, { bot: true }); for (const u of [-.06, .06]) for (const d of [-.13, .13]) box(G, u - .028, u + .028, y, y + .13, d - .028, d + .028, m);
  box(G, -.075, .075, y + .24, y + .4, -.3, -.14, c, { bot: true }); box(G, -.04, .04, y + .25, y + .32, -.37, -.29, m, { bot: true }); box(G, -.018, .018, y + .3, y + .33, -.385, -.36, '#1b1613'); for (const u of [-.09, .09]) box(G, u - .018, u + .018, y + .24, y + .38, -.24, -.17, m, { bot: true }); for (const u of [-.035, .035]) box(G, u - .011, u + .011, y + .335, y + .36, -.306, -.296, '#171210'); box(G, -.018, .018, y + .24, y + .38, .16, .2, c);
}
function gate(s, y, H) {                 // a storefront whose 2003 tenant is unknown: shutter down, lights off
  const { F, w } = s; panel(F, 0, w, y + 3, y + H, 0, STONE, 'tile', 2); for (const u of [0, w - .5]) box(F, u, u + .5, y, y + 3, -.05, .3, STONE, { mat: 'tile', uv: 2, top: false });
  for (let i = 0; i < 20; i++) panel(F, .5, w - .5, y + i * .15, y + i * .15 + .15, .12 + (i % 2) * .03, i % 2 ? '#a9a49c' : '#c3beb5'); panel(F, .4, w - .4, y, y + 3, .2, '#6f6961'); panel(F, .5, w - .5, y + 2.72, y + 3, -.02, '#8d867c'); flat(F, 0, w, -.05, .4, y + 3, '#8d867c'); for (const u of [.51, w - .51]) side(F, u, y, y + 3, 0, .4, '#8d867c'); flat(F, .4, w - .4, -.05, .4, y + .01, '#8d867c');
}
function foodCounter(s, y, k) {
  const { F, w, lv } = s, q = pick([['#a33b2a', '#f3e2c4'], ['#c98a2e', '#5a2f1b'], ['#3f6b57', '#f1ead6'], ['#8c4a62', '#f6e4d8']]), look = COUNTER_LOOK[s.n], cols = look || q;
  if (look) { panel(F, .12, w - .12, y + 1.75, y + 3.1, 2.72, '#2a2826'); menuBoards(s, y, 2.68); for (const u of w > 5 ? [.36, .74] : [.46]) post(F, w * u, 1.35, lv, 1, look[5]); } else panel(F, .12, w - .12, y + 1.75, y + 3.1, 2.7, '#ffffff', 'merch', cellUV('menu', 0, 1, .5, 1), 1.25); panel(F, .12, w - .12, y, y + 1.75, 2.7, '#ffffff', 'merch', cellUV('menu', 0, 1, 0, .48), .9);
  for (const u of [.12, w - .12]) side(F, u, y, y + 3.3, .3, 2.7, k.wall); panel(F, 0, w, y + 3.05, y + 3.4, 2.65, cols[1]);
  box(F, .5, w - .5, y, y + 1.05, .1, .75, cols[0], { topCol: '#e8e1d4' }); if (look) { panel(F, .5, w - .5, y, y + .14, .085, '#2b2624'); for (const h of [.26, .92]) panel(F, .5, w - .5, y + h, y + h + .035, .085, cols[1]); const n = Math.round((w - 1) / .42), q = (w - 1) / n, m = y + .605; for (let i = 0; i < n; i++) { const u = .5 + q * (i + .5), b = i % 2 ? .085 : .15; quad('flat', V(F, u - b, m, .08), V(F, u, m - b, .08), V(F, u + b, m, .08), V(F, u, m + b, .08), cols[1], undefined, .95); } } else for (let u = .5; u < w - .6; u += .5) if ((u * 2 | 0) % 2) panel(F, u, u + .5, y + .15, y + .85, .09, cols[1]);
  if (!SPEC[s.n]) for (const u of [w * .25, w * .62]) { box(F, u - .22, u + .22, y + 1.05, y + 1.38, .3, .62, '#55585c'); box(F, u + .5, u + .95, y + 1.05, y + 1.2, .15, .6, pick(['#8a4b2a', '#c9b37a'])); }
  if (!SPEC[s.n]) box(F, w * .8 - .4, w * .8 + .4, y + 1.05, y + 1.75, .25, .7, '#c7cacb'); block(lv, F.poly(0, w, 0, s.D)); s.counter = 1;
}
function cinema(s, y) {
  const { F, w, D, lv } = s, B = (a, b, c, d) => block(lv, F.poly(a, b, c, d));
  // marquee
  box(F, 1, w - 1, y + 2.9, y + 3.95, -.9, .3, '#5b1f2a', { bot: true, ao: 1 }); glow = 1.15; panel(F, 1.3, w - 1.3, y + 3.05, y + 3.8, -.92, '#fff4dc');
  const t = textSign('AMC SUNLAND PARK 6', '#fdf1d8', '#5b1f2a', { w: 1024, h: 110, weight: 700 }); panel(F, w / 2 - 5, w / 2 + 5, y + 2.9, y + 2.9 + 10 / t.a, -.93, '#ffffff', 'sign', t.uv, 1);
  for (let u = 1.15; u < w - 1; u += .42) for (const yy of [2.98, 3.88]) box(F, u - .05, u + .05, y + yy - .05, y + yy + .05, -.98, -.9, '#ffd98a'); glow = 0;
  // box office, concession, six screens
  box(F, 1.2, 4.6, y, y + 1.1, 3.4, 6, '#7a4a3a'); box(F, 1.2, 4.6, y + 1.1, y + 2.4, 3.4, 6, '#dfe9e8', { mat: 'glass' }); B(1.2, 4.6, 3.4, 6); glow = 1; const bo = textSign('Tickets', '#2b1a1c', '#ffd98a', { w: 256, h: 64 }); box(F, 1.8, 4, y + 2.4, y + 3, 3.38, 3.46, '#2b1a1c'); panel(F, 1.9, 3.9, y + 2.45, y + 2.95, 3.37, '#ffffff', 'sign', bo.uv, 1); { const O = Frame(...F.P(w, 0), -F.nx, -F.nz); panel(O, w - 3.9, w - 1.9, y + 2.45, y + 2.95, -3.47, '#ffffff', 'sign', bo.uv, 1); }
  const co = textSign('Concessions', '#2b1a1c', '#ffd98a', { w: 384, h: 64 }); panel(F, w / 2 - 1.8, w / 2 + 1.8, y + 2.6, y + 3.2, 14.9, '#ffffff', 'sign', co.uv, 1); glow = 0;
  box(F, 4.5, w - 4.5, y, y + 1.05, 11.4, 12.2, '#8c2f35', { topCol: '#e8dfce' }); box(F, 4.5, w - 4.5, y, y + 3.3, 14.95, 15.6, '#6d3a34'); B(4.5, w - 4.5, 11.4, 15.6); glow = 1.1; panel(F, 5, w - 5, y + 1.2, y + 2.5, 14.9, '#ffffff', 'merch', cellUV('menu', 0, 1, .5, 1), 1); box(F, w / 2 - .36, w / 2 + .36, y + 1.2, y + 1.75, 11.55, 12.05, '#f6d98c'); glow = 0; box(F, w / 2 - .4, w / 2 + .4, y + 1.75, y + 2.1, 11.5, 12.1, '#c23a2e'); box(F, w / 2 - .4, w / 2 + .4, y + 1.05, y + 1.22, 11.5, 12.1, '#c23a2e');
  cineLobby(s, y);
}

// ---- shell -----------------------------------------------------------------------------------------
function rail(F, p, q, y, o = 0) {        // stone curb, glass, steel top rail
  box(F, p, q, y, y + .16, o - .12, o + .12, '#d8a68d'); panel(F, p, q, y + .16, y + 1, o, '#cfe3dd', 'glass'); box(F, p, q, y + 1, y + 1.07, o - .04, o + .04, STEEL); const m = Math.max(1, Math.round((q - p) / 2.2)); for (let k = 0; k <= m; k++) { const u = p + (q - p) * k / m; box(F, u - .02, u + .02, y + .1, y + 1, o - .02, o + .02, STEEL, { top: false }); }
}
const OPEN_EDGES = [];
function sunkenFloors() {                 // the lower seating levels: retaining wall and rail, flights of steps between marble blocks, bent-tube handrails
  for (const q of PITS) {
    const lv = q.lv, Y = lv * H1, y = Y - DROP, n = q.p.length, M = { mat: 'marbleflat', uv: 5 }; lvl = lv; surface(q.p, [], y, STONE, 'marblepit' + lv); let area = 0; q.p.forEach((a, i) => { const b = q.p[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }); const sg = area > 0 ? 1 : -1;
    q.p.forEach((a, i) => {
      if (q.voids.includes(i)) return; const b = q.p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * sg, nz = (b[0] - a[0]) / L * sg; let F = Frame(a[0], a[1], nx, nz); if (F.ux * (b[0] - a[0]) + F.uz * (b[1] - a[1]) < 0) F = Frame(b[0], b[1], nx, nz);
      const gaps = q.steps.map(([x, z, sx, sz, w]) => { const dx = x - F.ox, dz = z - F.oz, u = dx * F.ux + dz * F.uz; return Math.abs(dx * nx + dz * nz) < .1 && sx * nx + sz * nz > .9 ? [u - w / 2, u + w / 2] : null; }).filter(Boolean).sort((p, r) => p[0] - r[0]);
      const run = (p, r) => { if (r - p < .05) return; if (q.open) { panel(F, p, r, y, Y, 0, '#ffffff', 'marbleflat', 5, undefined, .85); flat(F, p, r, -.34, 0, Y + .008, '#4b4340'); block(lv, F.poly(p, r, -.2, .2)); OPEN_EDGES.push([lv, F.poly(p, r, -.2, .2)]); return; } panel(F, p, r, y, Y, 0, STONE, 'tile', 2, undefined, .8); rail(F, p, r, Y, -.12); block(lv, F.poly(p, r, -.25, .2)); }; let u = 0; for (const [s, e] of gaps) { run(u, s); u = e; } run(u, L);
    });
    q.F.forEach((F, i) => {
      const w = q.steps[i][4]; for (let k = 0; k < 3; k++) { panel(F, 0, w, Y - STEP_H * (k + 1), Y - STEP_H * k, TREAD * k, '#d3a48c', 'flat', undefined, .8); if (k < 2) flat(F, 0, w, TREAD * k, TREAD * (k + 1), Y - STEP_H * (k + 1), '#ffffff', 'marbleflat', 5, 1.02); flat(F, 0, w, TREAD * k - .07, TREAD * k, Y - STEP_H * k + .004, '#5b4a44'); }
      for (const [g, e] of [[0, -1], [w, 1]]) {
        box(F, Math.min(g, g + e * .5), Math.max(g, g + e * .5), y, Y + .015, 0, 1.2, '#ffffff', M); block(lv, F.poly(Math.min(g - e * .08, g + e * .5), Math.max(g - e * .08, g + e * .5), -.1, 1.25));
        const t = g - e * .1, P = [[-.42, Y], [-.42, Y + .72], [-.36, Y + .85], [-.24, Y + .9], [.78, Y + .42], [.88, Y + .33], [.92, Y + .2], [.92, y]].map(([d, h]) => V(F, t, h, d)); for (let k = 0; k < P.length - 1; k++) beam(P[k], P[k + 1], .05, '#d3d6d6', 1.05);
      }
    });
  }
}
function railing(pts, gap, gw = 2.05, low = {}) {            // tile fascia, stone curb, glass and steel rail round an opening in the upper floor
  lvl = 1; const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), F = Frame(a[0], a[1], (b[1] - a[1]) / L, -(b[0] - a[0]) / L); lvl = 0; const y = H1 - (low[i] || 0); quad('tile', V(F, 0, LC, 0), V(F, L, LC, 0), V(F, L, y + .02, 0), V(F, 0, y + .02, 0), STONE, [0, 0, L / 2, 0, L / 2, .56, 0, .56], 1.1); lvl = 1;
    const cuts = (gap ? Array.isArray(gap[0]) ? gap : [[...gap, gw]] : []).map(([x, z, w]) => { const dx = x - F.ox, dz = z - F.oz, u = dx * F.ux + dz * F.uz; return Math.abs(dx * F.nx + dz * F.nz) < .4 && u > .3 && u < L - .3 ? [u - w, u + w] : null; }).filter(Boolean).sort((p, q) => p[0] - q[0]);
    const run = (p, q) => { if (q - p < .05) return; rail(F, p, q, y); block(1, F.poly(p, q, -.25, .25)); };
    let u = 0; for (const [p, q] of cuts) { run(u, p); u = q; } run(u, L);
  }
}
function ridge(s) {                     // sloped wells rising to a glazed ridge
  const [a, b, c, ax] = s, P = (t, o, y) => ax === 'x' ? [t, y, c + o] : [c + o, y, t]; lvl = 1; const Y = UC, W = 6.4, I = 2.9, G = UC + 3, T = UC + 4.5;
  for (const g of [-1, 1]) {
    for (let t = a; t < b; t += 6) { const t2 = Math.min(b, t + 6), i = Math.max(a + 1.6, t), j = Math.min(b - 1.6, t2); quad('flat', P(t, g * W, Y), P(t2, g * W, Y), P(j, g * I, G), P(i, g * I, G), CREAM, undefined, g > 0 ? 1.12 : .98); }
    glow = 1.35; for (let t = a + 1.6; t < b - 1.6; t += 4) { const t2 = Math.min(b - 1.6, t + 4); quad('glaze', P(t, g * I, G), P(t2, g * I, G), P(t2, 0, T), P(t, 0, T), '#ffffff', [0, 0, (t2 - t) / 2, 0, (t2 - t) / 2, 1, 0, 1]); } glow = 0;
  }
  for (const [t, i] of [[a, a + 1.6], [b, b - 1.6]]) { quad('flat', P(t, -W, Y), P(t, W, Y), P(i, I, G), P(i, -I, G), CREAM2, undefined, .95); glow = 1.3; quad('glaze', P(i, -I, G), P(i, I, G), P(i, 0, T), P(i, 0, T), '#ffffff', [0, 0, 1, 0, .5, 1, .5, 1]); glow = 0; }
}
function tent(c, a, y0, y1, hy = 1.4, white) {           // stretched-fabric roof on radial struts
  lvl = 1; const N = 32, st = 6, prof = t => y0 + (y1 - y0) * Math.pow(t, 1.45); glow = 1; cloth = 1; const oc = (an, r) => { const q = ((an + .3927) % .7854 + .7854) % .7854 - .3927; return r * (1 + (1 / Math.cos(q) - 1) * Math.min(1, r / a)); };
  for (let i = 0; i < N; i++) for (let k = 0; k < st; k++) {
    const p = (ii, kk) => { const an = ii / N * 6.2832, t = kk / st, r = oc(an, a * (1 - t) + .15); return [c[0] + Math.cos(an) * r, prof(t), c[1] + Math.sin(an) * r]; };
    const v = (white ? 1.75 + .5 * k / st : 1.05 + .6 * k / st) * (i % 4 === 0 && !white ? .93 : 1) * (.94 + .1 * Math.cos(i / N * 6.28 - 2)); quad('flat', p(i, k), p(i + 1, k), p(i + 1, k + 1), p(i, k + 1), [v, v * .97, v * (white ? .93 : .89)], undefined, 1); if ((white ? i % 2 === 0 : i % 2) && k < st - 1) { const A = p(i, k), B = p(i, k + 1); beam([A[0], A[1] - .02, A[2]], [B[0], B[1] - .02, B[2]], .035, '#d5d1c8', 1); }
  }
  glow = 0; cloth = 0; const hub = [c[0], y0 + hy, c[1]]; for (let i = 0; i < 8; i++) { const an = i / 8 * 6.2832 + .3927, r = a / Math.cos(.3927); beam([c[0] + Math.cos(an) * r, y0 + .05, c[1] + Math.sin(an) * r], hub, .13, '#cfc8bd', 1); const pt = t => [c[0] + Math.cos(an) * oc(an, a * (1 - t) + .1), prof(t) - .12, c[1] + Math.sin(an) * oc(an, a * (1 - t) + .1)]; for (let k = 0; k < 5; k++) beam(pt(k / 5), pt((k + 1) / 5), .15, '#ddd5c8', 1.1); }
  beam(hub, [c[0], y1, c[1]], .22, '#cfc8bd', 1);
}
function dome(c) {                      // ribs, glazing, timber panels, glazed lantern
  lvl = 1; const seg = [[11.4, UC + 1.9, 7.6, UC + 5, 'glaze', 1.3], [7.6, UC + 5, 3.9, UC + 7.1, 'flat', 0], [3.9, UC + 7.1, .3, UC + 8.3, 'glaze', 1.35]];
  for (const [a0, y0, a1, y1, m, g] of seg) { glow = g; ringBand(c, a0, y0, a1, y1, m === 'glaze' ? '#ffffff' : '#c79b72', m, m === 'glaze' ? 2.4 : undefined, 1); glow = 0; ringBand(c, a0 + .1, y0 - .1, a0 - .3, y0 + .14, CREAM, 'flat', undefined, 1.05); }
  for (let i = 0; i < 8; i++) { const an = i / 8 * 6.2832 + .3927, q = 1 / Math.cos(.3927), P = (a, y) => [c[0] + Math.cos(an) * a * q, y - .12, c[1] + Math.sin(an) * a * q]; beam(P(11.4, UC + 1.9), P(7.6, UC + 5), .42, CREAM, 1.02); beam(P(7.6, UC + 5), P(3.9, UC + 7.1), .42, CREAM, 1.02); beam(P(3.9, UC + 7.1), P(.3, UC + 8.3), .34, CREAM, 1.05); const am = i / 8 * 6.2832, M = (a, y) => [c[0] + Math.cos(am) * a, y - .08, c[1] + Math.sin(am) * a]; beam(M(11.4, UC + 1.9), M(3.9, UC + 7.1), .16, CREAM, 1); }
}
function courtCeiling(c, a, i) { lvl = 1; ringBand(c, a, UC, a, UC + .7, CREAM2, 'flat', undefined, 1); ringBand(c, a, UC + .7, i, UC + .7, CREAM, 'flat', undefined, .92); ringBand(c, i, UC + .7, i, UC + 1.9, CREAM, 'flat', undefined, 1.06); ringBand(c, i + .1, UC + 1.88, i - .7, UC + 1.88, CREAM, 'flat', undefined, .95); }
function downlights(pts, y, lv, step = 4) { lvl = lv; glow = 1.4; for (const [x0, x1, z0, z1] of pts) for (let x = x0 + step / 2; x < x1; x += step) for (let z = z0 + step / 2; z < z1; z += step) cylDisc(x, z, y - .01, .13); glow = 0; }
function cylDisc(x, z, y, r) { for (const g of [-1, 1]) quad('flat', [x - r, y, z], [x - r * .5, y, z + g * r * .87], [x + r * .5, y, z + g * r * .87], [x + r, y, z], '#fff2d6'); }
function wallSeg(x0, z0, x1, z1, lv, kind) {   // plain tiled wall between storefronts; faces the public side given by the frame
  const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, F = Frame(x0, z0, uz, -ux), y = lv * H1, H = lv ? UC - H1 : LC; lvl = lv;
  if (kind === 'cream') { panel(F, 0, L, y, y + H, 0, CREAM, 'flat', undefined, undefined, .85); panel(F, 0, L, y, y + .3, -.03, STONE, 'tile', 2); } else panel(F, 0, L, y, y + H, 0, STONE, 'tile', 2, undefined, .85);
  return F;
}
function palm(x, z, y, k = 1) {
  const h = (2.5 + rnd() * .9) * k; cyl(x, z, y, y + .62, .3, .38, 12, '#e6ddcf'); cyl(x, z, y + .58, y + .63, .33, .33, 10, '#4b3626'); let px = x, pz = z, py = y + .6; const dx = (rnd() - .5) * .3, dz = (rnd() - .5) * .3;
  for (let i = 0; i < 4; i++) { const q = h / 4; beam([px, py, pz], [px + dx * .4, py + q, pz + dz * .4], .12 - i * .012, '#7b5f45'); px += dx * .4; pz += dz * .4; py += q; }
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28 + rnd() * .4, L = (1.15 + rnd() * .5) * k, up = .5 + rnd() * .6; let r = 0, hy = py, wv = .06, dir = up; for (let s = 0; s < 5; s++) { const r2 = r + L / 5 * Math.cos(dir), y2 = hy + L / 5 * Math.sin(dir), w2 = [.17, .2, .17, .1, .01][s] * k, A = (rr, o, yy) => [px + Math.cos(a) * rr - Math.sin(a) * o, yy, pz + Math.sin(a) * rr + Math.cos(a) * o], g = ['#46713f', '#3b6438', '#527d43'][i % 3]; for (const o of [-1, 1]) quad('flat', A(r, 0, hy), A(r2, 0, y2), A(r2, o * w2, y2 - w2 * .55), A(r, o * wv, hy - wv * .55), g, undefined, o > 0 ? 1.15 : .8); r = r2; hy = y2; wv = w2; dir -= .52; } }
}
function shrub(x, z, y, r) { for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()) * r, h = y + .1 + rnd() * r * .9 * (1.2 - q / r), s = .12 + rnd() * .12, b = rnd() * 6.28, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; quad('flat', [X - Math.cos(b) * s, h, Z - Math.sin(b) * s], [X, h - s * .5, Z], [X + Math.cos(b) * s, h + s * .4, Z + Math.sin(b) * s], [X, h + s, Z], pick(['#3f6b3a', '#4d7d44', '#31582f', '#5e8a4b']), undefined, .75 + rnd() * .5); } }
function bench(x, z, lv, a, wood = '#b98f63', leg = '#8d6a44') { const F = Frame(x, z, Math.sin(a), Math.cos(a)), y = floorY(lv, x, z); lvl = lv; for (let i = 0; i < 4; i++) box(F, -.85, .85, y + .42, y + .46, -.24 + i * .13, -.13 + i * .13, wood); for (let i = 0; i < 3; i++) box(F, -.85, .85, y + .56 + i * .13, y + .66 + i * .13, .28, .31, wood); for (const u of [-.78, .78]) { box(F, u - .04, u + .04, y, y + .95, .27, .33, leg); box(F, u - .04, u + .04, y, y + .42, -.24, -.16, leg); box(F, u - .04, u + .04, y + .62, y + .67, -.24, .3, leg); } block(lv, F.poly(-.9, .9, -.28, .36)); const s = F.P(0, -.02); BENCHES.push([s[0], s[1], lv, Math.atan2(F.nx, F.nz)]); }
function urnBin(x, z, lv) { const y = floorY(lv, x, z); lvl = lv; cyl(x, z, y, y + .78, .26, .32, 14, '#efe9de'); cyl(x, z, y + .78, y + .86, .36, .36, 14, '#f4efe6'); block(lv, rect(x - .3, x + .3, z - .3, z + .3)); }
function column(x, z, y0, y1, r, tiled) { COLS[y0 > 3 ? 1 : 0].push([x, z]); cyl(x, z, y0, y1, r, r, 14, tiled ? STONE : '#f0e7da', { cap: false, mat: tiled ? 'pink' : 'flat', uv: tiled ? 4 : undefined, ao: .85 }); if (tiled) cyl(x, z, y0 + 1.7, y1 - .5, r + .012, r + .012, 14, '#f2eadd', { cap: false }); }
const signDisc = (lines, arrow) => signCell(256, 256, g => { g.fillStyle = '#e79aa0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff6f1'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.fillStyle = '#8a3c46'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((t, i) => { let s = 40; g.font = `600 ${s}px ${SANS}`; const m = g.measureText(t).width; if (m > 178) { s *= 178 / m; g.font = `600 ${s}px ${SANS}`; } g.fillText(t, 128, 118 + (i - (lines.length - 1) / 2) * 42); }); if (arrow) { g.save(); g.translate(128, 196); g.rotate({ l: Math.PI, r: 0, u: -Math.PI / 2, d: Math.PI / 2 }[arrow]); g.beginPath(); g.moveTo(16, 0); g.lineTo(-8, -13); g.lineTo(-8, 13); g.fill(); g.restore(); } });
function hangDisc(x, z, lv, nx, nz, A, B) {      // the lit pink-and-white round signs
  const y = lv * H1 + 3.7, F = Frame(x, z, nx, nz), r = .82, N = 20; lvl = lv; glow = 1.1;
  for (const [c, d, m] of [[A, -.09, 1], [B, .09, -1]]) for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, q = [[0, 0], [Math.cos(a), Math.sin(a)], [Math.cos(b), Math.sin(b)]], uu = (p) => { const s = m * p[0]; return [c.uv[0] + (c.uv[2] - c.uv[0]) * (s * .48 + .5), c.uv[1] + (c.uv[5] - c.uv[1]) * (p[1] * .48 + .5)]; }, P = q.map(p => V(F, p[0] * r, y + p[1] * r, d)), t = q.map(uu); quad('sign', P[0], P[1], P[2], P[0], '#ffffff', [...t[0], ...t[1], ...t[2], ...t[0]], 1); if (m > 0) quad('flat', V(F, Math.cos(a) * r, y + Math.sin(a) * r, -.09), V(F, Math.cos(b) * r, y + Math.sin(b) * r, -.09), V(F, Math.cos(b) * r, y + Math.sin(b) * r, .09), V(F, Math.cos(a) * r, y + Math.sin(a) * r, .09), '#d98088'); }
  glow = 0; for (const u of [-.4, .4]) box(F, u - .012, u + .012, y + r * .85, lv ? UC : LC, -.012, .012, '#999', { top: false });
}
function doors(D) {                       // a wall of glass with the middle doors standing open
  const { F, w, lv, o } = D, y = lv * H1, H = lv ? UC - H1 : LC, a = w / 2 - o / 2, b = w / 2 + o / 2; lvl = lv;
  box(F, 0, w, y + 2.55, y + 2.78, -.12, .14, STEEL, { bot: true }); panel(F, 0, w, y + 2.78, y + H, -.03, '#d6e6ea', 'glass'); for (const u of [.012, w - .012]) side(F, u, y, y + H, -.05, .55, '#c98464'); flat(F, 0, w, -.05, .55, y + H - .01, '#e8dac6');
  const post = u => box(F, u - .045, u + .045, y, y + H, -.06, .08, STEEL, { top: false });
  for (const [p, q] of [[0, a], [b, w]]) { const n = Math.max(1, Math.round((q - p) / 1.15)); for (let k = 0; k <= n; k++) post(p + (q - p) * k / n); panel(F, p, q, y, y + 2.55, .02, '#d6e6ea', 'glass'); for (let k = 0; k < n; k++) box(F, p + (q - p) * (k + .2) / n, p + (q - p) * (k + .8) / n, y + 1, y + 1.05, -.1, -.05, '#8d9092'); block(lv, F.poly(p, q, -.25, .3)); }
  for (const [u, g] of [[a, -1], [b, 1]]) { side(F, u + g * .02, y, y + 2.55, .08, 1.15, '#d6e6ea', 'glass'); box(F, u - .03, u + .03, y, y + 2.5, 1.1, 1.17, STEEL, { top: false }); box(F, u - .03, u + .03, y + 2.45, y + 2.52, .08, 1.15, STEEL); }     // leaves swung out
  flat(F, a, b, -1.6, 1.2, y + .034, '#5f554c'); glow = 1.2; const ex = doors.ex || (doors.ex = textSign('EXIT', '#1d3b2c', '#c8ffd9', { w: 128, h: 56 })); panel(F, w / 2 - .4, w / 2 + .4, y + 2.95, y + 3.3, -.08, '#ffffff', 'sign', ex.uv, 1); glow = 0; panel(F, w / 2 - .42, w / 2 + .42, y + 2.93, y + 3.32, -.05, '#2c3a33');
  open(lv, F.poly(a + .06, b - .06, -1.6, 1.1), D.z);
}
function kiosk(x, z, lv, name, c) {
  const y = lv * H1; lvl = lv; wbox(x - 1.5, x + 1.5, y, y + .95, z - .75, z + .75, '#8a5c3f', { topCol: '#e7dccb' }); for (const [a, b] of [[-1.42, -.67], [1.42, -.67], [-1.42, .67], [1.42, .67]]) wbox(x + a - .05, x + a + .05, y + .95, y + 2.35, z + b - .05, z + b + .05, '#6d4730');
  wbox(x - 1.75, x + 1.75, y + 2.35, y + 2.75, z - 1, z + 1, c, { bot: true }); for (const g of [-1, 1]) for (let i = 0; i < 9; i++) wbox(x - 1.3 + i * .31, x - 1.12 + i * .31, y + .95, y + 1.12 + (i * 7 % 4) * .06, z + g * .42 - .12, z + g * .42 + .12, pick(SOFT)); wbox(x - 1.3, x + 1.3, y + .95, y + 1.85, z - .05, z + .05, '#d9cbb4');
  const s = textSign(name, c, '#fff6e8', { w: 384, h: 48, size: .66 }); glow = 1; for (const F of [Frame(x - 1.6, z - 1.01, 0, 1), Frame(x + 1.6, z + 1.01, 0, -1)]) { const G = Frame(F.nz > 0 ? x + 1.6 : x - 1.6, z - F.nz * 1.01, 0, F.nz); panel(G, 0, 3.2, y + 2.36, y + 2.74, 0, '#ffffff', 'sign', s.uv, 1); } glow = 0; block(lv, rect(x - 1.6, x + 1.6, z - .85, z + .85));
}
function fountain(c, ax) {               // glass-block bridge between two pools, pink-and-white tile planters outside
  lvl = 0; const P = (a, b) => ax === 'z' ? [c[0] + b, c[1] + a] : [c[0] + a, c[1] + b], R4 = (a0, a1, b0, b1) => [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)], q = (m, pts, y, col, uv, f) => quad(m, ...pts.map(p => [p[0], y, p[1]]), col, uv, f);
  const bx = (a0, a1, b0, b1, y0, y1, col, o) => { const p = R4(a0, a1, b0, b1), xs = p.map(v => v[0]), zs = p.map(v => v[1]); wbox(Math.min(...xs), Math.max(...xs), y0, y1, Math.min(...zs), Math.max(...zs), col, o); };
  glow = 1.05; q('block', R4(-8.6, 8.6, -1.6, 1.6), .025, '#ffffff', [0, 0, 8.6, 0, 8.6, 1.6, 0, 1.6]); glow = 0;
  for (const g of [-1, 1]) {
    const b = (x, y) => g > 0 ? [x, y] : [-y, -x], rim = (a0, a1, b0, b1, h = .48) => { const [p, r] = b(b0, b1); bx(a0, a1, p, r, 0, h, STONE, { mat: 'pinkcheck', uv: 1.6 }); block(0, R4(a0, a1, p, r)); };
    rim(-7.4, 7.4, 1.7, 1.95, .36); rim(-7.4, 7.4, 4.6, 4.9); rim(-7.41, -7.1, 1.69, 4.91, .486); rim(7.1, 7.41, 1.69, 4.91, .486); const [p, r] = b(1.95, 4.6); q('flat', R4(-7.1, 7.1, p, r), .06, '#5b9a92', undefined, 1); WATER.push({ pts: R4(-7.1, 7.1, p, r), y: .3 }); block(0, R4(-7.1, 7.1, p, r));
    for (const a of [-4.6, 0, 4.6]) FOUNTAINS.push([...P(a, g * 3.25), a === 0 ? 1.7 : 1.15]);
    rim(-5, 5, 4.9, 7.1); const [s, t] = b(5.15, 6.85); q('flat', R4(-4.75, 4.75, s, t), .5, '#5c4331'); for (let a = -4; a <= 4; a += 1.35) shrub(...P(a, g * 6), .46, .75);
    glow = 1; for (let k = 0; k < 46; k++) { const w = P(-6.8 + rnd() * 13.6, g * (2.1 + rnd() * 2.3)); quad('flat', [w[0] - .035, .075, w[1] - .02], [w[0] + .035, .075, w[1] - .02], [w[0] + .035, .075, w[1] + .02], [w[0] - .035, .075, w[1] + .02], pick(['#c98a55', '#d9d9d6', '#b5733f'])); } glow = 0;
  }
}
function anchorStore(a) {
  const xs = a.p.map(p => p[0]), zs = a.p.map(p => p[1]), bx = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], sears = a.n === 'Sears', voidP = escHole(a), voids = upperHoles(a), inVoid = (x, z, m) => voids.some(p => x > p[0][0] - m && x < p[1][0] + m && z > p[0][1] - m && z < p[2][1] + m), sz = a.esc[1], zn = a.sub ? "Dillard's " + a.sub.split(' ')[0] : a.n, mine = DOORS.filter(d => d.z === zn);
  for (const lv of [0, 1]) {
    shop = -1; lvl = lv; const y = lv * H1, H = lv ? UC - H1 : LC, w = a.w || 15; a.fronts.forEach(([x, z, nx, nz], fi) => {
      const F = Frame(x, z, nx, nz); a.F = a.F || F;
      flat(F, 0, w, -.12, .25, y + .03, '#a5806a'); panel(F, 0, w, y + 3.1, y + H, 0, lv ? '#e8dac6' : STONE, lv ? 'flat' : 'tile', lv ? undefined : 2); for (const [u0, u1] of [[0, 2.2], [w - 2.2, w]]) box(F, u0, u1, y, y + 3.1, -.12, .5, STONE, { mat: 'tile', uv: 2, top: false }); for (const u of [w / 3 + .35, w * 2 / 3 - .35]) box(F, u - .3, u + .3, y, y + 3.1, -.08, .5, STONE, { mat: 'tile', uv: 2, top: false });
      const s = a.sg || (a.sg = textSign(a.n, '#f3e8d9', '#33231c', { w: 1024, h: 168, font: SERIF, weight: 600, size: a.sub ? .7 : .84, sub: a.sub })), sw = 6.9; box(F, w / 2 - sw / 2 - .1, w / 2 + sw / 2 + .1, y + 3.12, y + 4.15 - (lv ? .06 : 0), -.1, -.02, '#f3e8d9'); glow = 1; panel(F, w / 2 - 3.1, w / 2 + 3.1, y + 3.13, y + 3.13 + 6.2 / s.a, -.12, '#ffffff', 'sign', s.uv, 1); glow = 0; open(lv, F.poly(2.3, w - 2.3, -.4, 1.2), a.sub ? "Dillard's " + a.sub.split(' ')[0] : a.n); for (const u of [w / 3 + .35, w * 2 / 3 - .35]) block(lv, F.poly(u - .3, u + .3, -.1, .5));
    });
    shop = a.sid; open(lv, a.p.map(p => [p[0] + Math.sign((bx[0] + bx[1]) / 2 - p[0]) * .5, p[1] + Math.sign((bx[2] + bx[3]) / 2 - p[1]) * .5]), a.sub ? "Dillard's " + a.sub.split(' ')[0] : a.n);
    // floor: carpet with tiled aisles; ceiling with light strips
    surface(sears && lv ? searsPlan() : a.p, lv ? [voidP] : [], y - .012, a.tone, 'floor2'); surface(sears ? searsPlan(lv) : a.p, lv ? [] : [voidP], y + (lv ? UC - H1 : LC), '#ede6da', 'flat', .85);
    const inside = (x, z, m = 0) => { let c = false; const p = a.p; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; if (!c || !m) return c; return inside(x - m, z) && inside(x + m, z) && inside(x, z - m) && inside(x, z + m); };
    for (const [v, ax] of a.aisles) { const l0 = ax === 'z' ? bx[2] : bx[0], l1 = ax === 'z' ? bx[3] : bx[1]; for (let t = l0; t < l1; t += 2) { const t2 = Math.min(l1, t + 2), m = (t + t2) / 2, p = ax === 'z' ? [v, m] : [m, v]; if (!inside(...p, 2.6) || (sears && lv && inVoid(...p, 1))) continue; if (ax === 'z') flat(WF, v - 1.8, v + 1.8, -t2, -t, y + .02, '#ffffff', 'marbleflat', 6); else flat(WF, t, t2, -v - 1.8, -v + 1.8, y + .024, '#ffffff', 'marbleflat', 6); } }
    if (sears) flat(WF, -162, -152.1, -14.9, -4.8, y + .02, '#ffffff', 'marbleflat', 6);      // from the mall entrance over to the path
    if (!lv) for (const D of mine) if (D.tip) {      // marble from doors in a corner over to the path
      const [, z] = D.F.P(0, 0), g = -D.F.nz, r = (x0, x1, a, b) => { const p = z + g * a, q = z + g * b; flat(WF, x0, x1, -Math.max(p, q), -Math.min(p, q), y + .028, '#ffffff', 'marbleflat', 6); }; r(-180, -174, 0, 8); r(-181.8, -180, .9, 8);
    }
    // walls
    const n = a.p.length; for (let i = 0; i < n; i++) {
      const p = a.p[i], q = a.p[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); let nx = (q[1] - p[1]) / L, nz = -(q[0] - p[0]) / L; const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; if (inside(mx + nx, mz + nz)) { nx = -nx; nz = -nz; }
      let F = Frame(p[0], p[1], nx, nz); if (F.ux * (q[0] - p[0]) + F.uz * (q[1] - p[1]) < 0) F = Frame(q[0], q[1], nx, nz);
      const holes = [...a.fronts.map(f => [Frame(...f), w]), ...mine.filter(d => d.lv === lv).map(d => [d.F, d.w])].filter(([G]) => G.nx * nx + G.nz * nz < -.9 || G.nx * nx + G.nz * nz > .9).map(([G, gw]) => { const u = g => { const [x, z] = G.P(g, 0); return [(x - F.ox) * F.ux + (z - F.oz) * F.uz, (x - F.ox) * nx + (z - F.oz) * nz]; }, [s, d] = u(0), [e] = u(gw); return Math.abs(d) < .5 ? [Math.min(s, e), Math.max(s, e)] : null; }).filter(Boolean); if (sears) { if (Math.abs(nz) > .99 && lv) holes.push([0, L]); for (const [k, at] of [[p, F.ox === p[0] && F.oz === p[1]], [q, F.ox === q[0] && F.oz === q[1]]]) if (k[0] === -234) holes.push(at ? [0, SEARSW * Math.SQRT2] : [L - SEARSW * Math.SQRT2, L]); }      // glass there instead: js/sears.js
      holes.sort((x, y) => x[0] - y[0]); let u = 0; const bays = [], run = (s, e) => { if (e - s < .02) return; const m = Math.max(1, Math.round((e - s) / 4)); for (let k = 0; k < m; k++) { const u0 = s + (e - s) * k / m, u1 = s + (e - s) * (k + 1) / m, wide = u1 - u0 > 2.4; panel(F, u0, u1, wide ? y + 2.6 : y, y + H + .05, .1, a.tone); bays.push([u0, u1, wide]); } };
      for (const [s, e] of holes) { run(u, s); u = Math.max(u, e); } run(u, L); wallBays(a, lv, F, bays, y);
    }
    furnish(a, lv, y, H, bx, inside, (x, z, hu, hd) => a.fronts.some(([fx, fz, nx, nz]) => { const c = Frame(fx, fz, nx, nz).P(w / 2, 2); return Math.hypot(Math.max(0, Math.abs(x - c[0]) - hu), Math.max(0, Math.abs(z - c[1]) - hd)) < 5.2; }) || (sears && (Math.abs(z - sz) - hd < 5.4 && (lv || x < -158) || x + hu > -163 && z + hd > 0 && z - hd < 15.5 || voids.slice(1).some(p => x + hu > p[0][0] - 1.6 && x - hu < p[1][0] + 1.6 && z + hd > p[0][1] - 1.6 && z - hd < p[2][1] + 1.6))) || (x + hu > voidP[0][0] - 2.6 && x - hu < voidP[1][0] + 3.4 && z + hd > voidP[0][1] - 1.5 && z - hd < voidP[2][1] + 1.5) || mine.some(d => { const c = d.F.P(d.w / 2, -3); return Math.hypot(Math.max(0, Math.abs(x - c[0]) - hu), Math.max(0, Math.abs(z - c[1]) - hd)) < 5; }));
    glow = 1.25; for (let x = bx[0] + 4; x < bx[1] - 2; x += 5) for (let z = bx[2] + 4; z < bx[3] - 2; z += 5) if (inside(x, z, 1) && !(sears && (Math.abs(z - sz) < 5 || inVoid(x, z, 1))) && (lv || !inPoly(x + .6, z, voidP) && !inPoly(x - .6, z, voidP))) flat(WF, x - .6, x + .6, -z - .3, -z + .3, y + (lv ? UC - H1 : LC) - .01, '#fff6e4'); glow = 0;
  }
  shop = -1; voids.forEach(p => block(1, p)); escBlock(ESC.find(e => e.store && e.x === a.esc[0] && e.z === a.esc[1])); if (sears) { searsRooms(a); searsSkylight(); } else railing(voidP, [a.esc[0] + 12, a.esc[1]]);
}
const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const CEIL_HOLES = [...SKYLIGHTS.map(([a, b, c, ax]) => ax === 'x' ? rect(a, b, c - 6.4, c + 6.4) : rect(c - 6.4, c + 6.4, a, b)), oct(CC[0], CC[1], 12.8), oct(DC[0], DC[1], 16.4), FOOD.T[0], oct(SC[0], SC[1], 9)];
function lamps() {                        // recessed lights wherever there is flat ceiling over public floor
  for (const lv of [0, 1]) for (let x = -146; x < 44; x += 3.3) for (let z = -154; z < 46; z += 3.3) { const ok = (a, b) => { const i = gi(x + a, z + b); return i >= 0 && pub[lv][i]; }; if (!ok(.8, .8) || !ok(-.8, -.8) || !ok(.8, -.8) || !ok(-.8, .8)) continue; if ((lv ? CEIL_HOLES : VOIDS.map(v => v.p)).some(p => inPoly(x, z, p) || inPoly(x + .6, z, p) || inPoly(x - .6, z, p) || inPoly(x, z + .6, p) || inPoly(x, z - .6, p))) continue; if (lv && z > 30 && x > 30) continue; lvl = lv; glow = 1.4; cylDisc(x, z, (lv ? UC : LC) - .015, .13); glow = 0; }
}
function coffers() {                     // beamed entrance hall
  lvl = 1;
  for (let z = 32; z < 46; z += 3) wbox(31, 43, UC - .55, UC, z - .22, z + .22, CREAM, { bot: true, top: false, ao: 1 }); downlights([[31, 43, 30.5, 46]], UC, 1, 3);
}
const BACK_OFF = .008;                  // these run a little past their ends, behind the edges of the storefronts and never in the same plane, where the two would flicker
function walls() {                       // any edge of the public floor with no storefront, corridor or door gets a tiled wall
  for (const lv of [0, 1]) for (const [p, corr] of [...PUB[lv].map(q => [q[0], q[1].includes('entrance') && lv === 0]), ...HALLS.map(h => [h.p, 1])]) {
    let area = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }); const sg = area > 0 ? 1 : -1;
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (b[0] - a[0]) / L, ez = (b[1] - a[1]) / L, nx = ez * sg, nz = -ex * sg, F0 = Frame(a[0], a[1], nx, nz), fwd = F0.ux * ex + F0.uz * ez > 0, F = fwd ? F0 : Frame(b[0], b[1], nx, nz), n = Math.ceil(L / .05), st = L / n; let run = null;
      const fronts = [...STORES.filter(s => s.lv === lv).flatMap(s => s.side ? [[s.F, s.w], [s.side.F, s.side.w]] : [[s.F, s.w]]), ...(lv ? [[ARC.fronts[1], ARC.w[1]], ...BACK.fronts] : []), ...DOORS.filter(d => d.lv === lv).map(d => [d.F, d.w]), ...ANCHORS.flatMap(q => q.fronts.map(f => [Frame(...f), q.w || 15]))];
      const need = u => { const [x, z] = F.P(u, 0), o = F.P(u, .4), g = gi(o[0], o[1]); if (g >= 0 && pub[lv][g]) return false; return !fronts.some(([G, w]) => { const dx = x - G.ox, dz = z - G.oz, uu = dx * G.ux + dz * G.uz, dd = dx * G.nx + dz * G.nz; return uu > -.02 && uu < w + .02 && Math.abs(dd) < .45 && G.nx * nx + G.nz * nz > .8; }); };
      const flush = e => { if (run !== null && e - run > .05) { const y = lv * H1, H = (lv ? UC - H1 : LC) + .05, u0 = Math.max(0, run - .08), u1 = Math.min(L, e + .08); lvl = lv; if (corr) { panel(F, u0, u1, y, y + H, BACK_OFF, CREAM, 'flat', undefined, undefined, .85); panel(F, u0, u1, y, y + .3, -.03, STONE, 'tile', 2); } else panel(F, u0, u1, y, y + H, BACK_OFF, STONE, 'tile', 2, undefined, .85); if (e - run > .5) later(lv, F.poly(run + .1, e - .1, -.06, .12)); } run = null; };
      for (let k = 0; k < n; k++) { if (need((k + .5) * st)) { if (run === null) run = k * st; } else flush(k * st); } flush(L);
    });
  }
}
function showWindow(F, u0, u1, lv) {     // lit display window set into a blank wall, as on the corners of the lower courts
  const y = lv * H1; lvl = lv; glow = .8; panel(F, u0, u1, y + .45, y + 2.9, -.02, '#efe6d8'); glow = 0; box(F, u0 - .12, u1 + .12, y + .3, y + .48, -.62, .02, '#e2d3bf'); box(F, u0 - .12, u1 + .12, y + 2.85, y + 3, -.62, .02, '#e2d3bf', { bot: true }); for (const u of [u0 - .06, u1 + .06]) box(F, u - .06, u + .06, y + .48, y + 2.85, -.62, .02, '#e2d3bf', { top: false }); for (let u = u0 + .6; u < u1 - .3; u += 1.1) mannequin(F, u, -.32, y + .48); panel(F, u0, u1, y + .48, y + 2.85, -.6, '#dfe9e8', 'glass'); block(lv, F.poly(u0 - .15, u1 + .15, -.66, .1));
}
function buildWorld() {
  const upper = p => VOIDS.filter(v => v.p.every(q => inPoly(q[0], q[1], p))).map(v => v.p);
  for (const lv of [0, 1]) { lvl = lv; const m = 'marble' + lv; for (const [p, , h] of PUB[lv]) { const s = PITS.filter(q => q.lv === lv && inPoly(q.p[4][0], q.p[4][1], p)); surface(p, s.length ? s.map(q => q.hole) : lv ? h.map(i => VOIDS[i].p) : [], lv * H1, STONE, m); } for (const h of HALLS) surface(h.p, [], lv * H1, STONE, m); }
  lvl = 0; const drop = n => n.includes('wing') ? 0 : .004;      // the pieces of ceiling overlap where a wing meets a court, so the courts hang a hair lower
  for (const [p, n, h] of PUB[0]) surface(p, h.map(i => VOIDS[i].p), LC - drop(n), '#efe2d1', 'flat', .98); for (const h of HALLS) surface(h.p, [], LC - .008, '#efe2d1', 'flat', .98);
  lvl = 1; const [r1, r2, r3, r4, hC, hD, hF, hS] = CEIL_HOLES; PUB[1].forEach(([p, n], i) => surface(p, [[r2], [hD], [r3], [hF], [], [r1], [hC, r4], [hS], []][i], UC - drop(n), CREAM, 'flat', .95)); for (const h of HALLS) surface(h.p, [], UC - .008, CREAM, 'flat', .9);
  roofing = 1; SKYLIGHTS.forEach(ridge); courtCeiling(CC, 12.8, 11.9); courtCeiling(DC, 16.4, 15.1); courtCeiling(SC, 9, 8.4); dome(CC); tent(DC, 15, UC + 1.9, UC + 11.5); tent(SC, 8.3, UC + 1.9, UC + 7.6, 1); roofing = 0; foodRoof(); roofFixtures(); lamps(); coffers();
  VOIDS.forEach(v => railing(v.p, v.gaps || v.esc, undefined, v.low)); sunkenFloors();
  STORES.forEach(store); ANCHORS.forEach(anchorStore); walls(); DOORS.forEach(doors);
  
  { const a = 15, t = a * T8, L = t * 2 * Math.SQRT1_2 * Math.SQRT2, [x, z] = DC; for (const [p, nx, nz, near] of [[[x - a, z - t], -R, -R, 1], [[x + t, z - a], R, -R, 0], [[x + a, z + t], R, R, 1], [[x - t, z + a], -R, R, 0]]) showWindow(Frame(p[0], p[1], nx, nz), near ? .8 : L - 5.8, near ? 5.8 : L - .8, 0);
    for (const g of [-1, 1]) { const zz = z + g * 7.5; showWindow(g < 0 ? Frame(30, zz, 0, -1) : Frame(39, zz, 0, 1), 1, 8, 0); showWindow(g < 0 ? Frame(-14, zz, 0, -1) : Frame(-5, zz, 0, 1), 1, 8, 0); } }
  trainSet(); backHall();
  bench(31.5, 37.85, 1, -Math.PI / 2);
  fountain([-73.5, 16], 'z'); fountain(DC, 'x');
  // columns
  const post = (x, z, lv, t) => { const g = gi(x, z), ok = [[.5, 0], [-.5, 0], [0, .5], [0, -.5]].every(([a, b]) => { const i = gi(x + a, z + b); return pub[lv][i] && (!lv || walk[1][i]); }); if (!ok) return; lvl = lv; column(x, z, lv * H1, lv ? UC + .7 : LC, t ? .42 : .34, t); block(lv, rect(x - .35, x + .35, z - .35, z + .35)); };
  for (const [c, a] of [[CC, 12.2], [DC, 13.2]]) for (let i = 0; i < 8; i++) { const an = i / 8 * 6.2832 + .3927, q = a / Math.cos(.3927); for (const lv of [0, 1]) post(c[0] + Math.cos(an) * q, c[1] + Math.sin(an) * q, lv); }
  FOOD.K.forEach(([x, z], i) => mosaicColumn(x, z, 1, i ? H1 : H1 - DROP));
  // kiosks, seats, plants
  kiosk(-137, 7.5, 0, 'Piercing Pagoda', '#5b3a6b'); kiosk(-38, 7.5, 0, 'Cell phones & pagers', '#234f52'); kiosk(-20, 7.5, 0, 'Sunglasses', '#8c4a2f'); kiosk(13, -25, 0, 'Calendars & posters', '#2f4a6d');
  const Q = Math.PI / 2; for (const [x, z, lv, a] of [[-140.5, 12.5, 0, 0], [-100, 2.2, 0, 2 * Q], [-52, 12.5, 0, -Q], [-30, 12.2, 0, 0], [-30, 2.8, 0, 2 * Q], [6.5, -36, 0, Q], [19.5, -17, 0, -Q], [6.5, -130, 0, Q], [19.5, -101, 0, -Q], [-93, 6, 0, Q], [-82, 34.3, 0, 0], [28.6, -60, 0, -Q], [-2.6, -68, 0, Q], [-129.5, 7.5, 1, -Q], [-86.5, 7.5, 1, Q], [-56, 3, 1, 2 * Q], [-29, 7.5, 1, Q], [13, -108.5, 1, 2 * Q], [13, -127, 1, 0], [-6, -56, 1, Q * 1.5], [32, -72, 1, -Q / 2], [32, -56, 1, -Q * 1.5], [-6, -72, 1, Q / 2]]) bench(x, z, lv, a);
  const greens = [[0, 1.05, [[-143, 12.5], [-143, 2.5], [-104, 13.5], [-55.5, 13], [-46, 13], [-46, 2], [-12.6, 13], [-9, 1.5], [24.6, 3], [6, -17.5], [20, -36.5], [6, -46], [20, -88], [6, -92], [20, -108], [6, -126.5], [20, -145], [3.5, -72.5], [22.5, -72.5], [3.5, -55.5], [22.5, -55.5], [-62.5, 2], [-87, 1]]],
    [1, 1, [[-129.5, 10.6], [-112.6, 1], [-88, 14.4], [-55, 19.4], [-92, 31], [-29, 10.8], [-12.2, 14.8], [-9.4, .5], [32.5, -74], [-6.5, -74], [32.5, -54], [-6.5, -54], [9.6, -127], [16.4, -127], [20.8, -92.6], [5.2, -92.6], [26.3, 27.7], [32.2, 44.9], [41.8, 30.6], [22.4, -11.4], [33.95, -6.5]]]];
  for (const [lv, k, list] of greens) for (const [x, z] of list) { if (!canStand(lv, x, z)) console.warn('plant off the floor', lv, x, z); lvl = lv; palm(x, z, lv * H1, k); block(lv, rect(x - .35, x + .35, z - .35, z + .35)); }
  for (const [x, z, lv] of [[-134, 1, 0], [-56, 3, 0], [-33, .4, 0], [21, -41, 0], [4.8, -98, 0], [25.2, 11, 0], [-124, 14.8, 1], [-49, 0, 1], [-13, .4, 1], [21.4, -112, 1], [19.6, -34.4, 1], [34.1, -3.6, 1], [-8.4, 23.5, 1], [33.4, 21, 1], [24, 27.6, 1]]) { if (!canStand(lv, x, z)) console.warn('bin off the floor', lv, x, z); urnBin(x, z, lv); }
  // food court tables: clear lanes from each entrance
  lvl = 1; const busy = (x, z) => { for (let a = 0; a < 6.3; a += .8) if (!canStand(1, x + Math.cos(a) * 1.2, z + Math.sin(a) * 1.2)) return true; return false; };
  const lane = (x, z) => sunk(1, x, z) || (z < 7.6 && x < 21.5) || (x < 1.8) || (Math.abs(x - z - 7.8) < 3.1 && x > 23) || (Math.abs(z - 4.85) < 2 && x > 25) || (z < 1.5 && x < 29) || (x > 31.4) || (z > 26.2 && x > 3) || (z > 20.5 && x < 9.6) || (z < -2.4 && x > 21);
  for (let x = -9; x < 34; x += 2.62) for (let z = -8; z < 28; z += 2.6) { const X = x + (rnd() - .5) * .3, Z = z + (rnd() - .5) * .3; if (lane(X, Z) || busy(X, Z)) continue; const y = H1; cyl(X, Z, y, y + .04, .3, .28, 12, '#1f1d1c'); cyl(X, Z, y + .04, y + .72, .035, .035, 5, '#1f1d1c', { cap: false }); if (rnd() < .4) { cyl(X, Z, y + .715, y + .755, .5, .5, 20, '#b9b4aa'); cyl(X, Z, y + .755, y + .757, .485, .485, 20, '#cbc6bc'); } else wbox(X - .42, X + .42, y + .72, y + .76, Z - .42, Z + .42, '#b5b0a6', { topCol: '#cbc6bc' }); const seats = [], n = 2 + (rnd() * 3 | 0), o = rnd() < .5 ? 0 : 1.5708; for (let i = 0; i < n; i++) { const a = o + i * (n === 2 ? 3.1416 : 1.5708), cx = X + Math.cos(a) * .72, cz = Z + Math.sin(a) * .72; chair(cx, cz, y, a); seats.push([cx, cz, a]); } if (rnd() < .5) { wbox(X - .2, X + .12, y + .76, y + .775, Z - .15, Z + .1, pick(['#a33b2a', '#c98a2e', '#6b4a34'])); cyl(X + .22, Z - .12, y + .76, y + .92, .035, .045, 8, pick(['#ffffff', '#c23a2e', '#e9d9a8'])); } TABLES.push({ x: X, z: Z, seats }); block(1, rect(X - .5, X + .5, Z - .5, Z + .5)); for (const s of seats) block(1, rect(s[0] - .2, s[0] + .2, s[1] - .2, s[1] + .2)); }
  // the lower level: white chairs at long pastel tables along the opening
  { const y = H1 - DROP, tops = ['#efb9ab', '#86d2bd', '#c3bce0']; [[6.4, 7.75, 3, 1], [13.2, 7.75, 3, 2], [16.6, 7.75, 3, 0], [5.6, 11.15, 3, 0], [8.95, 11.15, 3, 1], [12.1, 11.15, 2, 2], [18.6, 11, 2, 1], [21.7, 11.3, 3, 0], [21.2, 3.4, 1, 3], [21.2, 5.7, 1, 3]].forEach(([X, Z, n, c], q) => {
      const W = n * .38, seats = [], col = tops[c] || '#f1ddd2'; for (let i = 0; i < n; i++) { const x = X - W + .38 + i * .76; wbox(x - .375, x + .375, y + .715, y + .755, Z - .38, Z + .38, '#f4f2ec', { topCol: col }); for (const g of [-1, 1]) { const cx = x + (n === 1 ? 0 : (rnd() - .5) * .06), cz = Z + g * (.66 + rnd() * .08); chair(cx, cz, y, g > 0 ? 1.5708 : -1.5708, 1); seats.push([cx, cz, g > 0 ? 1.5708 : -1.5708]); } }
      for (const x of n === 1 ? [X] : [X - W + .38, X + W - .38]) { cyl(x, Z, y + .03, y + .715, .032, .032, 6, '#a9adae', { cap: false }); for (const [dx, dz] of [[.3, .035], [.035, .3]]) wbox(x - dx, x + dx, y, y + .035, Z - dz, Z + dz, '#8d9192'); }
      wbox(X - .05, X + .05, y + .755, y + .92, Z - .03, Z + .03, ['#f0b429', '#e0457b'][q % 2]); if (n > 1 && rnd() < .7) { wbox(X + .2, X + .55, y + .755, y + .77, Z - .28, Z - .05, pick(['#a33b2a', '#c98a2e', '#6b4a34'])); cyl(X - .3, Z + .16, y + .755, y + .91, .035, .045, 8, pick(['#ffffff', '#c23a2e', '#e9d9a8'])); }
      TABLES.push({ x: X, z: Z, seats, lv: y / H1 }); block(1, rect(X - W, X + W, Z - .4, Z + .4)); for (const s of seats) block(1, rect(s[0] - .2, s[0] + .2, s[1] - .2, s[1] + .2)); });
    for (const [x, z, k] of [[20.85, -1, .85], [19.2, 18.9, .8]]) { palm(x, z, y, k); block(1, rect(x - .35, x + .35, z - .35, z + .35)); } for (const [x, z, k] of [[24.6, 11.9, 1.05], [2.95, 12.3, 1], [19.15, 6.95, .9], [24.75, 7.9, .9]]) bushPot(x, z, 1, y, k); for (const [x, z] of [[2.75, 5.0 + 6.2], [24.7, 9.95]]) urnBin(x, z, 1); lvl = 1; }
  gardenCourt(); lvl = 1;
  for (const [x, z, k] of [[27.6, 8.9, 1.05], [-8, 6.5, 1], [11.3, 24.6, .95], [24.6, 25.2, 1]]) { if (!canStand(1, x, z)) console.warn('pot off the floor', x, z); bushPot(x, z, 1, H1, k); }
  // play area
  { const cx = -2.8, cz = 20.6, P = ['#d9534a', '#efb63e', '#4a90c2', '#58a46a']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) flat(WF, cx - 3 + i * 1.5, cx - 1.5 + i * 1.5, -cz - 3 + j * 1.5, -cz - 1.5 + j * 1.5, H1 + .03, P[(i + j * 2) % 4]); for (const [a, b, s, h, k] of [[-1.6, -1.4, .5, .9, 0], [1.4, -1.2, .7, .45, 2], [1.7, 1.5, .4, 1.1, 1], [-1.3, 1.3, .8, .35, 3], [0, .1, .45, .6, 1]]) { wbox(cx + a - s, cx + a + s, H1 + .03, H1 + h, cz + b - s * .7, cz + b + s * .7, P[k]); block(1, rect(cx + a - s, cx + a + s, cz + b - s * .7, cz + b + s * .7)); } }
  // pay phones and gumball machines
  for (const [x, z, nx, nz, lv] of [[-11.6, -2, 0, -1, 0], [-42.4, 17, 0, 1, 1]]) { const F = Frame(x, z, nx, nz), y = lv * H1; lvl = lv; for (let i = 0; i < 3; i++) { const u = .6 + i * .9; box(F, u - .02, u + .02, y + .8, y + 2, -.42, 0, '#4a5560'); box(F, u + .84, u + .88, y + .8, y + 2, -.42, 0, '#4a5560'); box(F, u + .2, u + .62, y + 1.05, y + 1.75, -.16, 0, '#1f2226'); box(F, u + .24, u + .33, y + 1.2, y + 1.6, -.24, -.16, '#111'); panel(F, u + .38, u + .57, y + 1.28, y + 1.52, -.165, '#c9cdd0'); glow = 1; panel(F, u + .1, u + .76, y + 1.82, y + 1.96, -.1, '#d9ecf4'); glow = 0; } block(lv, F.poly(.5, 3.3, -.45, .2)); }
  for (const [x, z, lv] of [[-7.6, -1.5, 0], [33, 27.4, 1]]) { lvl = lv; const y = lv * H1; for (let i = 0; i < 4; i++) { const X = x + i * .42; cyl(X, z, y, y + .62, .05, .04, 6, '#8f2a2c'); cyl(X, z, y + .62, y + .84, .14, .14, 8, '#b5312f'); for (let k = 0; k < 4; k++) cyl(X, z, y + .84 + k * .075, y + .915 + k * .075, .13, .13, 8, null, { cols: [0, 1, 2, 3, 4].map(q => ['#d23b34', '#f0b429', '#2f7fc1', '#3a9d5d', '#f2f2ee'][(q + k + i) % 5]), cap: k === 3 }); cyl(X, z, y + 1.14, y + 1.24, .15, .06, 8, '#b5312f'); } block(lv, rect(x - .2, x + 1.5, z - .2, z + .2)); }
  extras();
  // round hanging signs
  const S = l => signDisc(l, 'u'), d = { sears: S(['Sears']), food: S(['Food', 'court']), dil: S(["Dillard's"]), jcp: S(['JCPenney', "Mervyn's"]) };
  hangDisc(-109, 7.5, 0, -1, 0, d.sears, d.jcp); hangDisc(-110.5, 7.5, 1, -1, 0, d.sears, d.jcp); hangDisc(-51, 7.5, 0, -1, 0, d.jcp, d.dil); hangDisc(-29, 7.5, 1, -1, 0, d.jcp, d.food); hangDisc(13, -40, 0, 0, -1, d.dil, d.food); hangDisc(13, -34.6, 1, 0, -1, d.dil, d.food); hangDisc(13, -92.6, 1, 0, -1, d.dil, d.food); hangDisc(13, -92, 0, 0, -1, d.dil, d.food);
}
