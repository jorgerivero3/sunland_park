// Floor plan. Metres. x = east, z = south, y = up.
// Outer blocks: the building's mapped footprint, turned 6 degrees so the wings run true. Courts, corridors and
// storefront order: a mall directory photographed in 2018, scaled to that footprint.
const H1 = 6, LC = 5, UC = 10.9;      // upper floor; lower ceiling; upper ceiling
const X0 = -238, Z0 = -202, XW = 336, ZD = 282, CELL = 0.25;
const GW = XW / CELL, GH = ZD / CELL;
const walk = [new Uint8Array(GW * GH), new Uint8Array(GW * GH)];   // 1 = can stand here
const zone = [new Uint8Array(GW * GH), new Uint8Array(GW * GH)];   // index into ZONES
const ZONES = [''];
const zid = n => { let i = ZONES.indexOf(n); if (i < 0) { ZONES.push(n); i = ZONES.length - 1; } return i; };

let _s = 2003; const rnd = () => ((_s = (_s * 16807) % 2147483647) / 2147483647);
const pick = a => a[Math.floor(rnd() * a.length)];

// the grounds: a coarser grid, and a gentle hill. West side sits at the lower level, east side at the upper.
const MLX = -320, MLZ = -285, MLW = 510, MLH = 450;                                 // the mall's own block
const OX = -320, OZ = -480, OW = 645, OH = 645, OC = 0.5, IN = { x: X0, z: Z0, c: CELL, w: GW, h: GH }, OUT = { x: OX, z: OZ, c: OC, w: OW / OC, h: OH / OC };      // and on across Mesa Hills Drive
const TOYY = 13.6, T3 = { x: 200, z: -456, c: CELL, w: 352, h: 352 }, GRID = [IN, IN, OUT, T3];      // level 3 is the inside of Toys R Us, whose floor lies this high
walk.push(new Uint8Array(OUT.w * OUT.h), new Uint8Array(T3.w * T3.h));
const NODE = 7.5, ss = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const terrace = (x, z) => H1 * (z < -180 ? ss(-30, 55, x) : z > 60 ? ss(-110, -50, x) : x > (z < -20 ? -10 : -60) ? 1 : 0);
// the land past the northeast corner, from the USGS elevation map: up through the crossing and the store's lot, about 4 in 100, then level under the store
function rise(x, z) { const a = x - 203.3, b = z + 410.9, d = a * .729 - b * .6845, u = a * .6845 + b * .729; return (d > -9 ? TOYY + Math.max(0, d - 95) * .035 : d > -135 ? TOYY + (d + 9) * .0415 : 8.371 + (d + 135) * .03) + .9 * ss(20, 130, u) * ss(-70, -130, d); }
const climb = (x, z) => { const q = Math.max(-274 - z, (x - 126) * .628 - (z + 274) * .778, x - 178); if (q <= 0) return 0; const d = Math.hypot(Math.max(70 - x, 0, x - 310), Math.max(z + 235, 0, -470 - z)); return d > 160 ? 0 : ss(0, 26, q) * (1 - ss(0, 160, d)); };      // how far that slope has taken over from the mall's terraces
function hill(x, z) { if (x < MLX || x > MLX + MLW || z < MLZ || z > MLZ + MLH) return land(x, z); const w = climb(x, z), h = terrace(x, z); return w ? h * (1 - w) + rise(x, z) * w : h; }
const GNX = OW / NODE + 1, GNZ = OH / NODE + 1, gnode = new Float32Array(GNX * GNZ).fill(NaN);
function nodeY(i, j) { if (i < 0 || j < 0 || i >= GNX || j >= GNZ) return hill(OX + i * NODE, OZ + j * NODE); const k = j * GNX + i, v = gnode[k]; return v === v ? v : gnode[k] = hill(OX + i * NODE, OZ + j * NODE); }
function ground(x, z) { const a = (x - OX) / NODE, b = (z - OZ) / NODE, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j; return (nodeY(i, j) * (1 - u) + nodeY(i + 1, j) * u) * (1 - v) + (nodeY(i, j + 1) * (1 - u) + nodeY(i + 1, j + 1) * u) * v; }
const floorY = (lv, x, z) => lv === 2 ? ground(x, z) : lv === 3 ? TOYY : lv * H1 - sunk(lv, x, z);

function fillPoly(pts, fn, G = IN) {  // calls fn(index) for every grid cell whose centre is inside
  let z0 = 1e9, z1 = -1e9;
  for (const p of pts) { z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
  const r0 = Math.max(0, Math.floor((z0 - G.z) / G.c)), r1 = Math.min(G.h - 1, Math.ceil((z1 - G.z) / G.c));
  for (let r = r0; r <= r1; r++) {
    const z = G.z + (r + .5) * G.c, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] > z) !== (b[1] > z)) xs.push(a[0] + (z - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const c0 = Math.max(0, Math.ceil((xs[k] - G.x) / G.c - .5)), c1 = Math.min(G.w - 1, Math.floor((xs[k + 1] - G.x) / G.c - .5));
      for (let c = c0; c <= c1; c++) fn(r * G.w + c);
    }
  }
}
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const T8 = Math.SQRT2 - 1;
const oct = (cx, cz, a) => { const t = a * T8; return [[cx - t, cz - a], [cx + t, cz - a], [cx + a, cz - t], [cx + a, cz + t], [cx + t, cz + a], [cx - t, cz + a], [cx - a, cz + t], [cx - a, cz - t]]; };
const open = (lv, pts, name) => { const id = zid(name); fillPoly(pts, i => { walk[lv][i] = 1; zone[lv][i] = id; }); };
const LATER = [], later = (lv, pts) => LATER.push([lv, pts]);      // solid too, but marked only when everything is in its place: what stands where depends on what was free before it
const block = (lv, pts, v = 0) => fillPoly(pts, i => { walk[lv][i] = v; }, GRID[lv]);
const gi = (x, z) => { const c = Math.floor((x - X0) / CELL), r = Math.floor((z - Z0) / CELL); return c < 0 || r < 0 || c >= GW || r >= GH ? -1 : r * GW + c; };
const canStand = (lv, x, z) => { if (lv > 1) { const G = GRID[lv], c = Math.floor((x - G.x) / G.c), r = Math.floor((z - G.z) / G.c); return c >= 0 && r >= 0 && c < G.w && r < G.h && walk[lv][r * G.w + c] === 1; } const i = gi(x, z); return i >= 0 && walk[lv][i] === 1; };

// A frame is a storefront seen by someone facing it: u runs left to right, d runs into the store.
function Frame(ox, oz, nx, nz) {
  const ux = -nz, uz = nx;
  return { ox, oz, nx, nz, ux, uz, P: (u, d) => [ox + ux * u + nx * d, oz + uz * u + nz * d],
    poly(u0, u1, d0, d1) { return [this.P(u0, d0), this.P(u1, d0), this.P(u1, d1), this.P(u0, d1)]; } };
}
const WF = Frame(0, 0, 0, -1);        // world frame: u = x, d = -z

// ---- public space ---------------------------------------------------------------------------
const CC = [-72, 16], DC = [13, -64], SC = [-129.5, 7.5], FC = [12, 8], KC = [10, 6];      // center court, Dillard's court, the court outside Sears, food court, corner court below it
// Order and angles follow the directory; the halls are as broad as people who walked them remember.
const diamond = [[3, -92], [23, -92], [40, -71.5], [40, -56.5], [21, -36], [5, -36], [-16, -56.5], [-16, -71.5]];
const foodPoly = [[5, -13], [21, -13], [35, -7.5], [35, 23.5], [31, 29.5], [-4, 29.5], [-11, 25], [-11, -2], [-9, -5.5]];
// four tents over the food court, set in a square; the tiled columns stand where their corners meet. T: edges of the stepped ceiling, outside in
const FOOD = { c: [9.7, 7.75], hp: 8.2, a: 7.7, up: 2.25, T: [[[-2.45, -8.8], [2.6, -11.5], [21.2, -12.1], [34, -7], [34, 22.8], [30.3, 28.3], [-4.2, 28.3], [-9.7, 24.6], [-9.7, -3.6]], 0, [[-1.9, -8.5], [1.5, -10.3], [21.5, -10.3], [30.1, -6.3], [30.1, 21.4], [27.6, 25.3], [-5.6, 25.3], [-7.5, 23.4], [-7.5, -4.6]]] };
FOOD.T[1] = FOOD.T[0].map((p, i) => [(p[0] + FOOD.T[2][i][0]) / 2, (p[1] + FOOD.T[2][i][1]) / 2]);
FOOD.oc = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [FOOD.c[0] + i * FOOD.hp, FOOD.c[1] + j * FOOD.hp]);
FOOD.K = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, 1], [1, 1]].map(([i, j]) => [FOOD.c[0] + i * FOOD.hp * 2, FOOD.c[1] + j * FOOD.hp * 2]);
const foodHall = [[35, 23.5], [43, 29], [43, 46], [31, 46], [31, 29.5]];
const centerUp = [[-111, -2], [-47.6, -2], [-47.6, 17], [-74, 36], [-89, 36], [-111, 17]], centerLow = [[-107, -2], [-54, -2], [-54, 17], [-74, 36], [-89, 36], [-107, 17]];
// openings in the upper floor
const podMid = (c, a, [i, j]) => [c[0] + i * a * (1 + T8) / 2, c[1] + j * a * (1 + T8) / 2], podGaps = (c, a, l) => l.map(q => [...podMid(c, a, q), 4.7]);      // the railing stops where a glass shop hangs
const VOIDS = [
  { p: rect(-145, -131, 3.3, 11.7) },
  { p: rect(-128, -114, 3.3, 11.7), esc: [-114, 7.5] },
  { p: oct(CC[0], CC[1], 11), gaps: podGaps(CC, 11, [[1, 1], [-1, 1]]) },
  { p: rect(-46, -31, 3.3, 11.7) },
  { p: rect(-27, -13, 3.3, 11.7) },
  // over the garden court: two single escalators come up its north side at different points; the south and east rails stand on the lower seating level
  { p: [[2, 0], [5.4, 0], [9, -4], [12.6, -4], [13.6, -6], [17.4, -6], [20, -3.2], [20, 6], [2, 6]], gaps: [[3.6, 0, 1], [15.6, -6, 1]], low: { 6: .5, 7: .5 } },
  { p: rect(9.4, 16.6, -33, -16) },
  { p: rect(8.4, 17.6, -124, -110), esc: [13, -124] },
  { p: oct(DC[0], DC[1], 11.2), gaps: podGaps(DC, 11.2, [[1, 1], [-1, 1], [1, -1], [-1, -1]]) },
  { p: rect(8.4, 17.6, -107, -94.5) },
  { p: rect(8.4, 17.6, -146, -130) },
  { p: rect(-106.5, -90, 3.3, 11.7) },
];
// Sunken floors, three steps down, as in photographs of the food court and the court under it.
// steps: middle of the flight on the edge, the way it goes down, width. voids: edges that are the rail round the opening instead of a wall
const DROP = .5, TREAD = .38, STEP_H = DROP / 3;
const PITS = [
  { lv: 1, p: [[2, 6], [20, 6], [20, -3.2], [25.6, 2.4], [25.6, 13.63], [17.63, 21.6], [6.37, 21.6], [2, 17.23]], voids: [0, 1], steps: [[2, 8.5, 1, 0, 3.6], [25.6, 4.85, -1, 0, 3.6], [22.8, -.4, -Math.SQRT1_2, Math.SQRT1_2, 3], [23.5, 15.73, -Math.SQRT1_2, -Math.SQRT1_2, 3.6]], hole: [[2, 0], [5.4, 0], [9, -4], [12.6, -4], [13.6, -6], [17.4, -6], [20, -3.2], [25.6, 2.4], [25.6, 13.63], [17.63, 21.6], [6.37, 21.6], [2, 17.23]] },
  { lv: 0, open: 1, p: [[7.1, -3.2], [12.3, -3.2], [13.7, -1.8], [13.7, 10.2], [12.3, 11.6], [7.1, 11.6], [5.7, 10.2], [5.7, -1.8]], voids: [], steps: [[9.7, 11.6, 0, -1, 3.4], [9.7, -3.2, 0, 1, 3.4], [13.7, 8.3, -1, 0, 2.6], [5.7, 3, 1, 0, 2.6]] },      // no rail here: a dark stone edge you can step off
];
for (const q of PITS) { q.hole = q.hole || q.p; q.b = [Math.min(...q.p.map(a => a[0])), Math.max(...q.p.map(a => a[0])), Math.min(...q.p.map(a => a[1])), Math.max(...q.p.map(a => a[1]))]; q.F = q.steps.map(([x, z, nx, nz, w]) => Frame(x + nz * w / 2, z - nx * w / 2, nx, nz)); }
function sunk(lv, x, z) {                 // how far the floor here lies below the rest of its level
  if (lv === 1 && x > 45 && x < 84 && z > 12 && z < 60) { const i = Math.min(2, Math.floor((x - 45.1) / 12.95)), e = i > 0 ? AMCIN : 0; if (z < 30.8 + e || z > 45.2 - e) { const r = CINE[i * 2 + (z > 38 ? 1 : 0)]; return r ? r.drop(z > 38 ? z - 45.25 + e : 30.75 + e - z) : 0; } }
  for (const q of PITS) {
    if (q.lv !== lv || x < q.b[0] || x > q.b[1] || z < q.b[2] || z > q.b[3]) continue; let c = false; const p = q.p; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; if (!c) continue;
    for (let i = 0; i < q.F.length; i++) { const F = q.F[i], dx = x - F.ox, dz = z - F.oz, u = dx * F.ux + dz * F.uz, d = dx * F.nx + dz * F.nz; if (u >= 0 && u <= q.steps[i][4] && d < TREAD * 2) return STEP_H * (Math.floor(Math.max(0, d) / TREAD) + 1); } return DROP;
  }
  return 0;
}
const HALLS = [   // short halls leading to the department stores
  { p: rect(-65.5, -50.5, -22, -2), z: 'Center court' }, { p: rect(-89, -74, 36, 42), z: 'Center court' },
  { p: rect(-20, -16, -71.5, -56.5), z: "Dillard's court" }, { p: rect(40, 44, -71.5, -56.5), z: "Dillard's court" },
  { p: rect(5.5, 20.5, -155, -149), z: 'North wing' }, { p: rect(-152, -147, 3, 17), z: 'West wing' },
];
// pieces of marble: [polygon, zone, indexes of the openings above (lower level) or in it (upper level)]
const PUB = [
  [   // lower
    [rect(3, 23, -149, -75.2), 'North wing', [7, 9, 10]], [oct(DC[0], DC[1], 15), "Dillard's court", [8]], [rect(26.4, 40, -71.5, -56.5), "Dillard's court", []], [rect(-16, -.4, -71.5, -56.5), "Dillard's court", []],
    [rect(3, 23, -52.8, -5), 'North wing', [6]], [oct(KC[0], KC[1], 17), 'Corner court', [5]], [rect(-54, -2, -2, 17), 'West wing', [3, 4]],
    [centerLow, 'Center court', [2, 11]], [rect(-147, -107, -2, 17), 'West wing', [0, 1]], [rect(-118, -112, -22, -2), 'Main entrance', []], [rect(-30, 5.5, -154, -150), 'Northwest entrance', []],
  ],
  [   // upper
    [rect(3, 23, -149, -92), 'North wing', [7, 9, 10]], [diamond, "Dillard's court", [8]], [rect(5, 21, -36, -13), 'North wing', [6]],
    [foodPoly, 'Food court', [5]], [foodHall, 'Food court entrance', []], [rect(-47.6, -11, -2, 17), 'West wing', [3, 4]], [centerUp, 'Center court', [2, 11]], [rect(-147, -111, -2, 17), 'West wing', [0, 1]],
  ],
];
const pub = [new Uint8Array(GW * GH), new Uint8Array(GW * GH)];       // 1 = public corridor or court
for (const lv of [0, 1]) {
  for (const [p, n] of PUB[lv]) open(lv, p, n);
  for (const h of HALLS) open(lv, h.p, h.z);
  pub[lv].set(walk[lv]);
}
for (const v of VOIDS) block(1, v.p);

// ---- stores -----------------------------------------------------------------------------------
// d:1 = a directory, or someone who shopped here in 2003, puts this store in this spot. Without it the store is known to have been in the mall, but the spot is a guess.
const STORES = [];
const add = (n, cat, lv, F, w, D, o = {}) => { const s = { n, cat, lv, F, w, D, ...o }; STORES.push(s); return s; };
function along(lv, a, b, D, list) {       // stores from a to b, left to right as you face them
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; let p = 0;
  for (const [n, cat, w, d, dd] of list) { if (n) add(n, cat, lv, Frame(a[0] + ux * p, a[1] + uz * p, uz, -ux), w, dd || D, { d }); p += w; }
  if (p > L + .01) console.warn('row too long', list[0][0], p, L);
}
const R = Math.SQRT1_2;
// lower level, north wing: east side, then west side (listed south to north, as you face it)
along(0, [23, -148], [23, -80], 20, [['Naturalizer', 'shoes', 12], ['FYE', 'music', 18, 1], ['Eye Care Plus', 'optic', 10, 1], ['New York & Company', 'apparel', 24, 1]]);
along(0, [3, -82], [3, -148], 21, [['', '', 3], ['gate', 'gate', 15, 0, 3], ['Lane Bryant', 'apparel', 16], ['Old Navy', 'apparel', 32, 1]]);
along(0, [23, -50.5], [23, -9], 19.5, [['Eye Masters', 'optic', 12, 1], ['Express', 'apparel', 13, 1], ['', '', 4.5], ["Victoria's Secret", 'apparel', 11.5, 1]]);
along(0, [3, -17.5], [3, -50.5], 18, [['Pretzel Time', 'snack', 5, 1, 9], ['The Limited', 'apparel', 8], ['Bath & Body Works', 'beauty', 12, 1], ['Journeys', 'shoes', 8, 1]]);
// corner court, under the food court. The shutter on its east side became Spencer Gifts, but only after 2003; who had it before is not known
{ const [x, z] = KC, a = 17, t = a * T8; along(0, [x - a, z - t], [x - t, z - a], 8, [['', '', 1.5], ['EB Games', 'games', 12, 1]]); along(0, [x + a, z - t], [x + a, z + t], 15.5, [['gate', 'gate', 14, 0, 3]]); along(0, [x + a, z + t], [x + t, z + a], 10, [['Lasting Impressions', 'gifts', 14]]); along(0, [x + t, z + a], [x - t, z + a], 14, [['Waldenbooks', 'books', 14]]); }
// west wing
along(0, [-4, 17], [-49.5, 17], 18, [['Aeropostale', 'apparel', 13, 1], ['Things Remembered', 'gifts', 7], ['KB Toys', 'toys', 10, 1], ["Gordon's Jewelers", 'jewel', 7.5, 0, 11.4], ['GNC', 'health', 8, 1]]);
along(0, [-54, 17], [-74, 36], 6, [['', '', .8], ['Shoe Doctor', 'shoes', 12.5, 1], ['Hollywood Nails', 'salon', 13, 1]]);
along(0, [-89, 36], [-107, 17], 6, [['', '', .8], ['Sunglass Hut', 'optic', 11, 1], ['Perfumania', 'beauty', 13]]);
along(0, [-111.5, 17], [-147, 17], 20, [['5-7-9', 'apparel', 13], ['The Greenery', 'rest', 22, 1]]);
along(0, [-49.5, -2], [-12.5, -2], 18, [['Agaci Too', 'apparel', 18, 1], ['RadioShack', 'games', 12], ['Shoe Express', 'shoes', 7]]);
along(0, [-147, -2], [-66.5, -2], 18, [["Sylvia's Beauty Supply", 'beauty', 13.5, 1], ['gate', 'gate', 14, 0, 3], ['', '', 8.5], ['Wet Seal', 'apparel', 14], ['Dress Barn', 'apparel', 14, 1], ['Foot Locker', 'sport', 16]]);
// upper level, north wing
along(1, [23, -148], [23, -98], 17, [["Jerry's Perfect Pets", 'pets', 18, 1], ['Motherhood', 'apparel', 12], ['Jeans West', 'apparel', 14]]);
along(1, [3, -99], [3, -148], 19, [['', '', 2], ['Payless ShoeSource', 'shoes', 14, 1], ['CPI Photo', 'photo', 14], ['LensCrafters', 'optic', 18, 1]]);
// Dillard's court
along(1, [23, -92], [40, -71.5], 7, [['', '', .5], ['Moda Allettante', 'apparel', 13], ["Glorietta's Gift Gallery", 'gifts', 13, 1, 4.6]]);
along(1, [40, -56.5], [21, -36], 6.5, [['', '', .5], ['Time Square', 'jewel', 8, 1, 4.6], ['Cleopatra', 'jewel', 8, 1], ['Pacific Sunwear', 'apparel', 11, 1]]);
along(1, [5, -36], [-16, -56.5], 6.8, [['', '', .5], ['Gadzooks', 'edgy', 13.5], ['Regis Salon', 'salon', 15, 1, 5]]);
along(1, [-16, -71.5], [3, -92], 7, [['', '', .5], ['Modern Nails', 'salon', 11, 1, 4.6], ['Helzberg Diamonds', 'jewel', 16]]);
along(1, [21, -30.5], [21, -13.5], 17, [['American Eagle', 'apparel', 16.8, 1]]);
along(1, [5, -22.5], [5, -30.5], 15, [['gate', 'gate', 8, 0, 3]]);
// food court
along(1, [-9, -5.5], [5, -13], 8.6, [['', '', .4], ['Hot Topic', 'edgy', 15, 1]]);
along(1, [35, -7.5], [35, 23.5], 12, [['', '', 6.8], ['Subway', 'counter', 5.1, 1, 5.5], ['Wonderscoops', 'counter', 3.7, 0, 5.5], ['Chick-fil-A seating', 'rest', 4.4, 0, 11.5], ['Chick-fil-A', 'counter', 4.6, 1, 5.5], ['Hot Dog on a Stick', 'counter', 6.4, 1, 5.5]]);
along(1, [31, 29.5], [-4, 29.5], 5.5, [['Vitamin World', 'health', 7.6, 1, 9], ['Villa Pizza', 'counter', 5.4, 1], ['Steakpedos', 'counter', 4.6], ['Flaming Wok', 'counter', 4.8, 1], ['', '', 2.6]]);
// Gymboree has the whole slanted wall in this corner, and the room behind it runs on past the corner to the Subway counter
{ const F = Frame(21, -13, 5.5 / 15.042, -14 / 15.042); add('Gymboree', 'kids', 1, F, 15.042, 6, { d: 1, poly: [[21, -13], [35, -7.5], [35, -.7], [47, -.7], [47, -13.55], [21.3, -13.55]], build: s => gymboree(s), mid: 10.8, side: { F: Frame(35, -7.5, 1, 0), w: 6.8, t: 0 } }); }
// Chick-fil-A's own tables: an opening the size of a stall that goes back into a room. Which side of the counter it was on is a guess
Object.assign(STORES.find(s => s.n === 'Chick-fil-A seating'), { build: s => diningRoom(s), back: -2.5 });
// these two turn the corner into the entrance hall. t: tangent of half the turn, for joining the faces
{ const at = n => STORES.find(s => s.n === n), hd = at('Hot Dog on a Stick'), G = Frame(35, 23.5, 5.5 / 9.708, -8 / 9.708); hd.side = { F: G, w: 5, t: Math.tan(Math.acos(5.5 / 9.708) / 2) }; hd.build = s => cornerStand(s); hd.poly = [hd.F.P(0, 0), [35, 23.5], G.P(5, 0), G.P(5, 3), hd.F.P(0, 5.5)]; at('Vitamin World').side = { F: Frame(31, 36.5, -1, 0), w: 7, t: 1 }; }
// The theater: a broad lobby as deep as AMCD, then a hall between the screens that is narrower by AMCIN on each side. Screens 1 and 2 open at the back of the lobby, past the ticket taker, and 3 to 6 off the hall
const AMCD = 14.9, AMCIN = 3.5;
{ const F = Frame(43, 31, 1, 0); add('AMC Sunland Park 6', 'cinema', 1, F, 14, 40, { d: 1, mid: 7, in: 8, poly: [[0, 0], [14, 0], [14, AMCD], [14 - AMCIN, AMCD], [14 - AMCIN, 40], [AMCIN, 40], [AMCIN, AMCD], [0, AMCD]].map(p => F.P(...p)) }); }
// The six auditoriums, three each side. door: where along its back wall the doorway is. F: from the doorway toward the screen. drop: how far the floor has sloped down by then
const CINE = [0, 1, 2, 3, 4, 5].map(i => { const south = i % 2, x0 = 45.1 + (i >> 1) * 12.95, w = 12.6, D = south ? 14.3 : 17.9, e = i > 1 ? AMCIN : 0, door = i > 1 ? w / 2 : south ? x0 + w - 56 : 56 - x0, F = south ? Frame(x0 + w, 45.25 - e, 0, 1) : Frame(x0, 30.75 + e, 0, -1), n = south ? 7 : 10, sl = south ? .09 : .08, sw = south ? 9.6 : 10.4, pitch = .556, drop = d => sl * Math.max(0, Math.min(n + .8, d - 2.8));
  const full = i === 0 && { w: w - .24, h: (w - .24) * .6, y: H1 - drop(D) + .5, d: D - .03, full: 1 };      // on Screen 1 the picture is the whole wall, five wide by three high, and the ceiling sits right on top of it
  return { i, F, w, D, south, door, half: 1.15, H: full ? full.y + full.h - H1 : south ? 5.9 : 6.2, pitch, drop, rows: Array.from({ length: n }, (_, r) => 3.4 + r), banks: [[1.1, 1.1 + pitch * 8], [w - 1.1 - pitch * 8, w - 1.1]], lamps: south ? [2, 5.6, 9.2] : [2, 5.8, 9.6, 13.4], screen: full || { w: sw, h: sw * 306 / 640, y: H1 + (south ? .62 : .58), d: D - .3 } }; });
// west wing
along(1, [-11, 25], [-11, 17], 11.5, [['Kay Jewelers', 'jewel', 8, 1]]);
along(1, [-23.5, 17], [-41.7, 17], 18, [['Finish Line', 'sport', 10, 1], ["Claire's", 'gifts', 8, 1]]);
along(1, [-47.6, 17], [-74, 36], 7.5, [['', '', .7], ['Lids', 'hats', 11, 1], ['Jillian Leigh', 'apparel', 12], ['gate', 'gate', 8, 0, 3]]);
along(1, [-89, 36], [-111, 17], 6, [['', '', .7], ['Ooh La La', 'gifts', 12, 1], ['Tuxedo Junction', 'apparel', 16, 1]]);
along(1, [-116, 17], [-147, 17], 20, [['gate', 'gate', 15, 0, 3], ['Unique Sports', 'sport', 16]]);
along(1, [-49, -2], [-11.5, -2], 13, [["Jaime's Art Gallery", 'photo', 14, 1], ['gate', 'gate', 12, 0, 3], ['Zales', 'jewel', 11, 1, 9]]);
along(1, [-147, -2], [-66.5, -2], 18, [["D'Image Photo Studio", 'photo', 14, 1], ['gate', 'gate', 14, 0, 3], ['MasterCuts', 'salon', 12], ['', '', 8.5], ['J&M Sports Cards', 'cards', 14, 1], ['Champs Sports', 'sport', 18, 1]]);

Object.assign(STORES.find(s => s.n === 'Ooh La La'), { skin: ['#c2185b', '#ffe7a3'] });      // Mexican candy, behind a bright pink front

// the glass shops over the courts: which court, its half width, which corner. Mr. Hats was in one of them; which one is a guess. The ice cream was in the one near Claire's
for (const [n, cat, c, a, q] of [['Mr. Hats', 'hats', DC, 11.2, [-1, 1]], ['Cellular & Pagers', 'games', DC, 11.2, [1, 1]], ['Candles & Gifts', 'gifts', DC, 11.2, [-1, -1]], ['Purses & Belts', 'gifts', DC, 11.2, [1, -1]], ['Ice Cream', 'snack', CC, 11, [1, 1]], ['Perfume Corner', 'beauty', CC, 11, [-1, 1]]]) {
  const m = podMid(c, a, q), nx = -q[0] * R, nz = -q[1] * R, w = 8.8, F = Frame(m[0] + nz * w / 2, m[1] - nx * w / 2, nx, nz); add(n, cat, 1, F, w, w / 2, { pod: 1, in: n === 'Ice Cream' ? .8 : 2.1, d: n === 'Ice Cream' ? 1 : 0, back: -2.3, build: s => pod(s), poly: [0, 1, 2, 3, 4].map(i => F.P(w / 2 - Math.cos(i * Math.PI / 4) * w / 2, Math.sin(i * Math.PI / 4) * w / 2)) });
}
// ---- entrances and department stores ------------------------------------------------------------
// F faces out of the building. z = the zone you walk into.
const DOORS = [
  { n: 'Food court entrance', z: 'Food court entrance', F: Frame(43, 46, 0, 1), w: 12, lv: 1, main: 1 }, { n: 'Main entrance', z: 'Main entrance', F: Frame(-118, -22, 0, -1), w: 6, lv: 0, main: 1 },
  { n: 'Northwest entrance', z: 'Northwest entrance', F: Frame(-30, -150, -1, 0), w: 4, lv: 0 },
  { n: 'JCPenney, west doors', z: 'JCPenney', F: Frame(-92, -60, -1, 0), w: 8, lv: 0, s: 'JCPenney' },
  { n: "Mervyn's, west doors", z: "Mervyn's", F: Frame(-115, 64, -1, 0), w: 8, lv: 0, s: "Mervyn's" }, { n: "Mervyn's, east doors", z: "Mervyn's", F: Frame(-47, 56, 1, 0), w: 8, lv: 1, s: "Mervyn's" },
  { n: "Dillard's Women, west doors", z: "Dillard's Women", F: Frame(-46, -174, -1, 0), w: 8, lv: 0, s: "Dillard's" }, { n: "Dillard's Women, east doors", z: "Dillard's Women", F: Frame(70, -182, 1, 0), w: 8, lv: 1, s: "Dillard's" },
  { n: "Dillard's Men, east doors", z: "Dillard's Men", F: Frame(95, -68, 1, 0), w: 8, lv: 1, s: "Dillard's" },
  { n: 'Sears, north doors', z: 'Sears', F: Frame(-180, -50, 0, -1), w: 6, lv: 0, s: 'Sears', tip: 1 }, { n: 'Sears, south doors', z: 'Sears', F: Frame(-174, 56, 0, 1), w: 6, lv: 0, s: 'Sears', tip: 1 },      // in the points of the glass corners, at the two ends of the marble path
  { n: 'Sears, west doors', z: 'Sears', F: Frame(-228.767, -2.233, -R, -R), w: 6, lv: 0, s: 'Sears' },      // beside the glass, because the photographs show a planter around that point
].map(d => {      // two rows of doors with a space between them (js/doors.js). v: its sides, u along the front. At the food court it stands clear of the theater's front, with a strip of the hall on either side
  const v = d.main && d.lv ? [1.9, 10.1] : [0, d.w], W = v[1] - v[0], pairs = W > 5 ? 3 : 1, leaf = pairs > 1 ? Math.min(.92, (W - .6) / 6 - .05) : 1.1; return { ...d, v, pairs, leaf, o: pairs * leaf * 2 + (pairs - 1) * .1 };
});
// esc = where the up escalator starts; it climbs 12 m to the east
const ANCHORS = [
  { n: 'JCPenney', p: rect(-92, -20, -126, -22), fronts: [[-65.5, -22, 0, -1], [-20, -56.5, -1, 0]], tone: '#d9c7b4', aisles: [[-58, 'z'], [-64, 'x']], esc: [-75, -71] },
  { n: "Mervyn's", p: rect(-115, -47, 42, 78), fronts: [[-74, 42, 0, 1]], tone: '#e4dccb', aisles: [[-81.5, 'z'], [60, 'x']], esc: [-98, 53] },
  { n: "Dillard's", sub: 'Women & Children', p: rect(-46, 70, -200, -155), fronts: [[5.5, -155, 0, -1]], tone: '#d6c3ae', aisles: [[13, 'z'], [-178, 'x']], esc: [-4, -185] },
  { n: "Dillard's", sub: 'Men & Home', p: rect(44, 95, -124, -42), fronts: [[44, -71.5, 1, 0]], tone: '#c9b69f', aisles: [[70, 'z'], [-64, 'x']], esc: [53, -71] },
  { n: 'Sears', p: [[-152, -29], [-173, -50], [-181, -50], [-234, 3], [-181, 56], [-173, 56], [-152, 35]], fronts: [[-152, 17, -1, 0]], w: 14, tone: '#ded4c4', aisles: [[-180, 'z'], [3, 'x']], esc: [-176, 3] },
];

// ---- the grounds ----------------------------------------------------------------------------------
// the building from outside: corner, height of the wall that starts there, and whose wall it is
const OUTLINE = [[-152, -29, 14.6, 'Sears'], [-173, -50, 14.6, 'Sears'], [-181, -50, 14.6, 'Sears'], [-234, 3, 14.6, 'Sears'], [-181, 56, 14.6, 'Sears'], [-173, 56, 14.6, 'Sears'], [-152, 35, 13.4], [-152, 40, 13.4], [-115, 40, 14.4, "Mervyn's"], [-115, 78, 14.4, "Mervyn's"], [-47, 78, 14.4, "Mervyn's"], [-47, 43, 13.4], [-14, 43, 15.4], [-14, 62, 15.4], [26, 62, 15.4], [26, 46, 15.4], [43, 46, 17.5, 'AMC'], [43, 60, 17.5, 'AMC'], [85, 60, 17.5, 'AMC'], [85, -15, 17.5, 'AMC'], [44, -15, 13.4], [44, -42, 15.6, 'Dillard'], [95, -42, 15.6, 'Dillard'], [95, -124, 15.6, 'Dillard'], [44, -124, 13.4], [44, -155, 15.6, 'Dillard'], [70, -155, 15.6, 'Dillard'], [70, -200, 15.6, 'Dillard'], [-46, -200, 15.6, 'Dillard'], [-46, -155, 13.4], [-30, -155, 13.4], [-30, -126, 14.8, 'JCPenney'], [-92, -126, 14.8, 'JCPenney'], [-92, -22, 13.4], [-152, -22, 13.4]];
const SITE = [[-304, -70], [-252, -152], [-178, -274], [126, -274], [178, -232], [178, 112], [150, 155], [-226, 155], [-306, 92]];
// lots: outline, direction the rows run (degrees, 0 = east), and a point that one of the aisles passes through, so that crossings lead into an aisle
const LOTS = [
  { n: 'Northwest lot', p: [[-288.6, -60.6], [-240, -142.4], [-169, -259], [-62, -259], [-62, -139], [-108.5, -139], [-108.5, -38], [-142.6, -38], [-172.6, -68], [-185.5, -68], [-240.7, -12.8]], a: 42, at: [-115, -38] },
  { n: 'Sears lot', p: [[-289.5, -50.5], [-244.2, -5.2], [-252.4, 3], [-191.9, 63.5], [-290.6, 63.5]], a: 90, at: [-281.2, 0] },
  { n: 'Southwest lot', p: [[-132, 53], [-132, 141], [-219.5, 141], [-291, 86.5], [-290.8, 72.5], [-171.1, 72.5], [-151.6, 53]], a: 90, at: [-177, 90] },
  { n: 'South lot', p: [[-122, 92], [-32, 92], [-32, 141], [-122, 141]], a: 90, at: [-113.2, 100] },
  { n: 'Food court lot', p: [[-12, 75], [159.5, 75], [149.5, 105.5], [140.5, 141], [-24, 141], [-24, 87]], a: 90, at: [37, 75] },
  { n: 'East lot', p: [[111, -126], [163, -126], [163, 66.6], [98.5, 66.6], [98.5, -10], [111, -24]], a: 0, at: [111, -64] },
  { n: 'Northeast lot', p: [[86, -205.6], [163, -205.6], [163, -136], [86, -136]], a: 0, at: [86, -179.2] },
  { n: 'North lot', p: [[-53.5, -259], [64, -259], [80, -253], [94, -244.5], [107, -239.5], [124, -237], [146, -233], [157, -228], [163, -221], [163, -214], [-53.5, -214]], a: 90, at: [-44.7, -230] },
];
