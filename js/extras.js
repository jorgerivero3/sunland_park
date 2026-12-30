// The small things a mall has: directories, cash machines, strollers, coin-operated rides, and the fountains outside the doors.
const DIRS = [], TOYS = [];
function freeSpot(lv, x, z, hu, hv) {     // nearest clear patch of floor for something hu by hv (half sizes), with room to walk round it
  for (let r = 0; r < 7; r += .5) for (let i = 0; i < (r ? 16 : 1); i++) { const X = x + Math.cos(i * .3927) * r, Z = z + Math.sin(i * .3927) * r; let ok = true; for (let a = -hu - 1.1; a <= hu + 1.1 && ok; a += .4) for (let b = -hv - 1.1; b <= hv + 1.1; b += .4) if (!canStand(lv, X + a, Z + b)) { ok = false; break; } if (ok) return [X, Z]; } console.warn('no room', lv, x, z); return null;
}

// ---- directories -------------------------------------------------------------------------------------------
const DW = 768, DH = 1280, dirMap = lv => ({ k: 1.92, x: 62 + 238 * 1.92, y: (lv ? 96 : 566) + 200 * 1.92 * .82 }), dirPos = (lv, x, z) => { const m = dirMap(lv); return [m.x + x * m.k, m.y + z * m.k * .82]; };
function directoryTexture() {
  const [c, g] = canvas(DW, DH); g.fillStyle = '#17120f'; g.fillRect(0, 0, DW, DH); g.textBaseline = 'middle';
  for (const lv of [1, 0]) {
    const P = (p, f) => { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...dirPos(lv, q[0], q[1]))); g.closePath(); g.fillStyle = f; g.fill(); }, T = (t, x, z, s, f) => { g.fillStyle = f; g.font = `600 ${s}px ${SANS}`; g.textAlign = 'center'; g.fillText(t, ...dirPos(lv, x, z)); };
    g.save(); for (const a of ANCHORS) P(a.p, '#2f6f86'); for (const [p] of PUB[lv]) P(p, '#8f857b'); for (const h of HALLS) P(h.p, '#8f857b'); if (lv) { P(BACK.hall, '#8f857b'); for (const v of VOIDS) P(v.p, '#4a423b'); } for (const s of STORES) if (s.lv === lv) P(s.poly || s.F.poly(.3, s.w - .3, .4, s.D), s.cat === 'gate' ? '#3a332d' : s.counter || s.cat === 'counter' ? '#e08a5a' : '#efe6da'); if (lv) { P(BACK.men, '#6fb3b0'); P(BACK.women, '#6fb3b0'); }
    for (const [t, x, z] of [['Sears', -186, 3], ['JCPenney', -56, -74], ["Mervyn's", -81, 60], ["Dillard's", 12, -178], ["Dillard's", 70, -83]]) T(t, x, z, 21, '#fff'); if (lv) T('Food court', 12, 8, 16, '#17120f'); g.restore();
    g.fillStyle = '#e9d9b3'; g.font = `600 24px ${SANS}`; g.textAlign = 'left'; g.fillText(lv ? 'Upper level' : 'Lower level', 40, lv ? 92 : 562);
  }
  g.fillStyle = '#e9d9b3'; g.font = `600 34px ${SERIF}`; g.textAlign = 'center'; g.fillText('Sunland Park Mall', DW / 2, 36);
  const L = STORES.filter(s => s.cat !== 'gate').map(s => s.n).sort((a, b) => a.localeCompare(b)); g.font = `500 12.5px ${SANS}`; g.textAlign = 'left'; const R = Math.ceil(L.length / 4); L.forEach((n, i) => { g.fillStyle = '#d9d0c4'; g.fillText(n.length > 24 ? n.slice(0, 23) + '…' : n, 40 + (i / R | 0) * 178, 1050 + (i % R) * (212 / R)); });
  return tex(c, false, 8);
}
function directory(lv, x, z, turn) {
  const at = freeSpot(lv, x, z, turn ? .25 : .7, turn ? .7 : .25); if (!at) return; [x, z] = at; const y = floorY(lv, x, z), n = turn ? [1, 0] : [0, 1], W = 1.3, wd = 1.06, hd = wd * DH / DW; lvl = lv; if (directory.t === undefined) directory.t = textSign('Directory', '#efe2c4', '#8a7648', { w: 512, h: 72, font: SERIF, weight: 600, size: .72 });
  for (const g of [1, -1]) {
    const nx = n[0] * g, nz = n[1] * g, F = Frame(x + nz * W / 2, z - nx * W / 2, nx, nz); if (g > 0) { box(F, -.06, W + .06, y, y + .34, -.24, .24, '#efe2c4'); box(F, 0, W, y + .34, y + 2.16, -.13, .13, '#17120f'); box(F, -.08, W + .08, y + 2.16, y + 2.44, -.22, .22, '#efe2c4', { bot: true }); }
    glow = 1; panel(F, (W - wd) / 2, (W + wd) / 2, y + .37, y + .37 + hd, -.135, '#ffffff', 'dir', undefined, 1); const [px, py] = dirPos(lv, x, z), u = (W - wd) / 2 + px / DW * wd, v = y + .37 + (1 - py / DH) * hd; for (const [r, c, d] of [[.03, '#ffffff', -.139], [.021, '#d2322d', -.142]]) panel(F, u - r, u + r, v - r, v + r, d, c); panel(F, W / 2 - .52, W / 2 + .52, y + 2.2, y + 2.2 + 1.04 / directory.t.a, -.225, '#ffffff', 'sign', directory.t.uv, 1); glow = 0;
  }
  block(lv, turn ? rect(x - .3, x + .3, z - .75, z + .75) : rect(x - .75, x + .75, z - .3, z + .3)); DIRS.push([x, z, lv]);
}

// ---- cash machines and strollers -------------------------------------------------------------------------------
function atm(F, u, lv) {
  const y = lv * H1; lvl = lv; box(F, u - .4, u + .4, y, y + 1.08, -.55, 0, '#2f4a6d'); box(F, u - .4, u + .4, y + 1.08, y + 1.72, -.32, 0, '#2f4a6d'); box(F, u - .4, u + .4, y + 1.72, y + 2.04, -.5, 0, '#e8e2d6', { bot: true }); glow = 1.05; panel(F, u - .24, u + .2, y + 1.2, y + 1.56, -.325, '#7fb7d9'); for (let k = 0; k < 3; k++) panel(F, u - .2, u + .06, y + 1.27 + k * .09, y + 1.3 + k * .09, -.328, '#eaf6fc'); atm.s = atm.s || textSign('ATM', '#e8e2d6', '#2f4a6d', { w: 192, h: 72, weight: 800, size: .8 }); panel(F, u - .36, u + .36, y + 1.74, y + 2.01, -.505, '#ffffff', 'sign', atm.s.uv, 1); glow = 0;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) flat(F, u - .16 + j * .085, u - .1 + j * .085, -.5 + i * .055, -.46 + i * .055, y + 1.084, '#d9dde0'); box(F, u + .24, u + .34, y + 1.28, y + 1.32, -.35, -.31, '#111'); box(F, u - .2, u + .2, y + .82, y + .87, -.58, -.54, '#111'); block(lv, F.poly(u - .45, u + .45, -.6, .1));
}
function strollers(F, u, lv) {
  const y = lv * H1; lvl = lv; const s = textSign('Strollers', '#8b2f39', '#fff4dc', { w: 320, h: 72, weight: 600, size: .66 }); box(F, u - .1, u + 3.1, y + 1.72, y + 2.24, -.08, 0, '#8b2f39'); glow = 1; panel(F, u + .4, u + 2.6, y + 1.74, y + 1.74 + 2.2 / s.a, -.09, '#ffffff', 'sign', s.uv, 1); glow = 0;
  for (let i = 0; i < 4; i++) { const a = u + .35 + i * .77, c = ['#2f7fc1', '#a8262a', '#3a9d5d', '#2f7fc1'][i], P = (du, h, d) => V(F, a + du, y + h, d); for (const g of [-.21, .21]) { beam(P(g, .12, -.95), P(g, 1.02, -.18), .028, '#b9bcbd', 1); beam(P(g, .12, -.28), P(g, .62, -.72), .028, '#b9bcbd', 1); for (const d of [-.95, -.28]) box(F, a + g - .02, a + g + .02, y, y + .2, d - .1, d + .1, '#26282b'); } beam(P(-.21, 1.02, -.18), P(.21, 1.02, -.18), .035, '#26282b', 1); quad('flat', P(-.19, .42, -.82), P(.19, .42, -.82), P(.19, .4, -.5), P(-.19, .4, -.5), c, undefined, 1.05); quad('flat', P(-.19, .4, -.5), P(.19, .4, -.5), P(.19, .84, -.32), P(-.19, .84, -.32), c, undefined, .95); quad('flat', P(-.21, .86, -.3), P(.21, .86, -.3), P(.21, .98, -.62), P(-.21, .98, -.62), c, undefined, 1.15); quad('flat', P(-.21, .98, -.62), P(.21, .98, -.62), P(.21, .84, -.78), P(-.21, .84, -.78), c, undefined, 1); box(F, a - .19, a + .19, y + .5, y + .54, -.86, -.82, '#26282b'); }
  block(lv, F.poly(u - .1, u + 3.1, -1.15, .1));
}

// ---- coin-operated rides ---------------------------------------------------------------------------------------
const TOY_AT = [['race car', 8.1, -5.75, 0], ['carousel', 11.05, -5.95, 0], ['rocket', .4, -6.3, 0]];
function coinRides() {                    // the parts that stay still
  lvl = 1; const y = H1, s = textSign('50¢', '#ffd23f', '#a8262a', { w: 128, h: 72, weight: 800, size: .8 }); for (const [n, x, z] of TOY_AT) {
    if (n === 'carousel') { cyl(x, z, y, y + .2, 1.16, 1.12, 20, '#2f7fc1'); cyl(x, z, y + .2, y + .24, 1.14, 1.14, 20, '#ffd23f'); } else { wbox(x - .48, x + .48, y, y + .3, z - .85, z + .85, n === 'rocket' ? '#7b2f8f' : '#26282b', { topCol: '#ffd23f' }); wbox(x - .15, x + .15, y + .3, y + .5, z - .3, z + .3, '#8d9192', { top: false }); }
    const px = x + (n === 'carousel' ? 1.42 : .72), pz = z - (n === 'carousel' ? .5 : .35); wbox(px - .1, px + .1, y, y + 1.02, pz - .1, pz + .1, '#a8262a'); glow = 1.05; panel(Frame(px + .13, pz - .11, 0, 1), 0, .26, y + .78, y + .78 + .26 / s.a, 0, '#ffffff', 'sign', s.uv, 1); glow = 0; block(1, rect(px - .15, px + .15, pz - .15, pz + .15)); const r = n === 'carousel' ? 1.15 : .5; block(1, rect(x - r, x + r, z - (r > 1 ? 1.15 : .88), z + (r > 1 ? 1.15 : .88)));
  }
}
function buildToys(scene) {
  const B = (L, w, h, d, x, y, z, c, rx = 0, ry = 0, rz = 0) => L.push([new THREE.BoxGeometry(w, h, d), mat4(x, y, z, rx, ry, rz), C(c)]), Y = (L, a, b, h, x, y, z, c, rx = 0, rz = 0, n = 14) => L.push([new THREE.CylinderGeometry(a, b, h, n), mat4(x, y, z, rx, 0, rz), C(c)]), S = (L, r, x, y, z, c, sx = 1, sy = 1, sz = 1) => L.push([new THREE.SphereGeometry(r, 12, 8), mat4(x, y, z, 0, 0, 0, sx, sy, sz), C(c)]);
  // each faces -z, toward the walkway
  const car = []; B(car, .72, .26, 1.5, 0, .2, 0, '#d2322d'); B(car, .6, .18, .5, 0, .38, -.48, '#d2322d', -.12); B(car, .74, .05, .14, 0, .36, .76, '#ffd23f'); B(car, .62, .3, .08, 0, .47, .5, '#26282b', .15); B(car, .5, .06, .4, 0, .34, .24, '#26282b'); B(car, .56, .22, .02, 0, .52, -.2, '#bcdce8', .5); Y(car, .13, .13, .03, 0, .53, -.06, '#111111', 1.1); for (const x of [-.4, .4]) for (const z of [-.48, .48]) { Y(car, .2, .2, .14, x, .14, z, '#1b1c1e', 0, Math.PI / 2); Y(car, .1, .1, .15, x, .14, z, '#d9dde0', 0, Math.PI / 2, 10); } B(car, .16, .012, .5, 0, .478, -.5, '#ffffff', -.12); for (const x of [-.2, .2]) S(car, .06, x, .3, -.76, '#fff8d8');
  const roc = []; Y(roc, .3, .3, 1.0, 0, .36, .1, '#e8e9ea', Math.PI / 2); Y(roc, .02, .3, .5, 0, .36, -.65, '#d2322d', -Math.PI / 2); Y(roc, .3, .22, .16, 0, .36, .68, '#d2322d', -Math.PI / 2); Y(roc, .31, .31, .07, 0, .36, -.36, '#2f7fc1', Math.PI / 2); for (const a of [0, 1, 2]) { const t = a * 2.094 + Math.PI / 2; B(roc, .05, .34, .42, Math.cos(t) * .4, .36 + Math.sin(t) * -.4, .55, '#ffd23f', 0, 0, t + Math.PI / 2); } B(roc, .42, .06, .44, 0, .58, .16, '#26282b'); B(roc, .4, .34, .07, 0, .74, .38, '#26282b', .12); B(roc, .34, .12, .1, 0, .72, -.12, '#2f7fc1', -.4); Y(roc, .03, .03, .3, 0, .82, -.06, '#d9dde0', 0, Math.PI / 2, 8);
  const mer = [], tot = []; Y(mer, .06, .06, 1.75, 0, .9, 0, '#e9d9a8'); for (let i = 0; i < 8; i++) { const g = new THREE.ConeGeometry(1.2, .5, 2, 1, true, i * Math.PI / 4, Math.PI / 4); mer.push([g, mat4(0, 2.02, 0), C(i % 2 ? '#d2322d' : '#ffd23f')]); const h = new THREE.CylinderGeometry(1.2, 1.2, .16, 2, 1, true, i * Math.PI / 4, Math.PI / 4); mer.push([h, mat4(0, 1.72, 0), C(i % 2 ? '#ffd23f' : '#2f7fc1')]); } S(mer, .1, 0, 2.3, 0, '#d2322d');
  [['#f1ece2', '#8a6238'], ['#8d5c3f', '#2a1c14'], ['#c9cdd0', '#4a4d52']].forEach(([c, m], i) => { const a = i * 2.094, L = [], T = []; Y(L, .02, .02, 1.7, 0, .85, 0, '#e9d9a8', 0, 0, 8); S(L, .17, 0, .5, 0, c, .8, .85, 1.7); Y(L, .06, .11, .32, 0, .68, -.27, c, -.5, 0, 9); S(L, .085, 0, .84, -.42, c, .8, .85, 1.5); B(L, .03, .26, .12, 0, .74, -.2, m, -.5); B(L, .2, .05, .24, 0, .645, .02, ['#d2322d', '#2f7fc1', '#3a9d5d'][i]); for (const x of [-.08, .08]) for (const z of [-.2, .2]) Y(L, .035, .028, .34, x, .24, z, c, z < 0 ? .35 : -.25, 0, 7); Y(L, .02, .045, .26, 0, .46, .33, m, .5, 0, 7); if (i === 1) { Y(T, .08, .11, .3, 0, .82, .03, '#efb63e'); S(T, .09, 0, 1.07, .02, SKIN[2], .95, 1.1, 1); S(T, .096, 0, 1.1, .045, HAIR[0], 1, 1, 1); for (const g of [-1, 1]) { Y(T, .035, .03, .3, g * .13, .66, .0, '#33475f', 0, 0, 7); Y(T, .025, .022, .24, g * .09, .84, -.09, '#efb63e', -1.2, 0, 6); } } const R = mat4(Math.sin(a) * .74, .02, Math.cos(a) * .74, 0, a - Math.PI / 2, 0); for (const [P, to] of [[L, mer], [T, tot]]) for (const [g, M, k] of P) to.push([g, new THREE.Matrix4().multiplyMatrices(R, M), k]); });
  for (const [i, L] of [car, mer, roc].entries()) { const [n, x, z] = TOY_AT[i], m = new THREE.Mesh(mergeGeo(L), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.position.set(x, H1 + (i === 1 ? .24 : .46), z); m.userData.where = 'in'; scene.add(m); TOYS.push({ n, x, z, m, y0: m.position.y, k: 0, t: 0, i }); if (i === 1) { const q = TOYS[1].kid = new THREE.Mesh(mergeGeo(tot), m.material); q.visible = totHours(); m.add(q); } }
}
const totHours = (h = mallHour()) => h > OPENS + 1.6 && h < SHUTS - .55;      // when a child is out on the carousel, the same as the ones in the play area
function stepTot(t) { const on = totHours(DAY.h); if (t.kid.visible !== on && (!storesOpen() || !inSight(t.x, t.z, 1))) t.kid.visible = on; return t.kid.visible; }      // comes and goes while you aren't looking, and is never there once the stores are shut
const toyNear = () => PL.lv === 1 ? TOYS.find(t => Math.hypot(PL.x - t.x, PL.z - t.z) < 1.95) : null;
function onToy(t) { PL.back = [PL.x, PL.z]; PL.toy = t; PL.vx = PL.vz = 0; t.t = 0; t.at = t.m.rotation.y; PL.yaw = 0; PL.pitch = 0; Sound.ping(2300, .3, .05); setTimeout(() => Sound.ping(1650, .3, .05), 120); }
function offToy() { const t = PL.toy; PL.toy = null; if (!t) return; [PL.x, PL.z] = PL.back; PL.yaw = Math.atan2(-(t.x - PL.x), -(t.z - PL.z)); PL.y = H1; }
function stepToys(dt) {
  for (const t of TOYS) {
    const mine = PL.toy === t, tot = t.i === 1 && stepTot(t); t.t += dt; const run = mine ? t.t < 16 : tot && t.t % 34 < 15; t.k += ((run ? 1 : 0) - t.k) * Math.min(1, dt * 1.6); const s = clock * 3.1 + t.i; if (t.i === 1) { const w = t.k * .8 * dt; t.m.rotation.y += w; if (mine) PL.yaw += w; } else { t.m.rotation.x = Math.sin(s) * .13 * t.k; t.m.rotation.z = Math.sin(s * .5 + 1) * .05 * t.k; t.m.position.y = t.y0 + (Math.sin(s * 1.02) * .035 + .02) * t.k; }
    const hear = PL.lv === 1 ? Math.max(0, 1 - Math.hypot(PL.x - t.x, PL.z - t.z) / 13) : 0; if (run && hear > 0) { t.n8 = (t.n8 || 0) - dt; if (t.n8 <= 0) { t.n8 = .24; t.j = (t.j || 0) + 1; const sc = [523, 587, 659, 784, 880, 1047], q = (t.j * 5 + (t.j >> 2) * 3 + (t.j >> 3)) % 7; if (q < 6) Sound.ping(sc[q] * (t.i === 2 ? 1.5 : 1), .2, .03 * hear); } }
    if (mine) { if (t.t > 9) done('kid'); const c = t.m; if (t.i === 1) { const a = c.rotation.y + Math.PI * 2 / 3 * 2; PL.x = t.x + Math.sin(a) * .74; PL.z = t.z + Math.cos(a) * .74; } else { PL.x = t.x; PL.z = t.z; } PL.y = H1; if (t.t > 18.5) offToy(); }
  }
}
function toyView() { const t = PL.toy; cam.position.set(PL.x, t.y0 + (t.i === 1 ? 1.12 + Math.sin(clock * 2.4) * .04 * t.k : 1.2 + (t.m.position.y - t.y0) * 1.4), PL.z + (t.i === 1 ? 0 : .18)); cam.rotation.set(PL.pitch + t.m.rotation.x * .5, PL.yaw, t.m.rotation.z * .7); }

function extras() {
  for (const [lv, x, z, t] of [[0, -58, 4.5, 1], [0, 21, 12, 1], [0, 13, -56, 0], [0, -128, 1, 0], [0, 7, -100, 1], [1, -51.5, 4.5, 1], [1, 27.5, -62, 1], [1, -6, 4.2, 1], [1, 34, 34.6, 0], [1, 13, -106, 0]]) directory(lv, x, z, t);
  const D = Frame(35, 23.5, 5.5 / 9.708, -8 / 9.708); atm(D, 5.6, 1); strollers(D, 6.35, 1); atm(Frame(-118, -7, -1, 0), 2, 0); atm(Frame(8.6, 39.2, 0, -1), 17.7, 1); coinRides(); coinWells(); massageChairs();
}

// ---- outside the two mall entrances -------------------------------------------------------------------------------
function cypress(x, z, y, h) { const c = ['#2f4a2c', '#36542f', '#2a4327']; for (let i = 0; i < 7; i++) { const a = i / 7, b = (i + 1) / 7, r = t => .62 * Math.pow(Math.sin(Math.PI * Math.min(.98, .12 + t * .87)), .55) * (1 - t * .45); cyl(x, z, y + .25 + a * h, y + .25 + b * h, r(a), i === 6 ? .02 : r(b), 9, c[i % 3], { cap: false, ao: .8 }); } cyl(x, z, y, y + .3, .08, .08, 6, '#5a4535', { cap: false }); block(2, rect(x - .5, x + .5, z - .5, z + .5)); }
function wallFountain(G, L, scene, withHorse, T = 4.4) {     // tiled basin against the wall, water sliding down behind it. G faces the wall
  const c = G.P(L / 2, -1.6), y = ground(...c), tile = ['#ffffff', 'tile', 4]; xbox(G, 0, L, y - .6, y + .62, -3.1, -2.78, ...tile); for (const u of [0, L - .3]) xbox(G, u, u + .3, y - .6, y + .62, -2.8, -.42, ...tile); lvl = 2; glow = 1; flat(G, .3, L - .3, -2.8, -.4, y + .2, '#4f8f8a'); xpanel(G, .7, L - .7, y + .4, y + T, -.44, '#c98a52'); xbox(G, .4, L - .4, y + T, y + T + .35, -.75, -.42, ...tile); glow = 0;
  WATER.push({ pts: G.poly(.3, L - .3, -2.8, -.4), y: y + .46, out: 1 }); WATER.push({ wall: [V(G, .75, y + .45, -.47), V(G, L - .75, y + .45, -.47), V(G, L - .75, y + T, -.47), V(G, .75, y + T, -.47)], n: L * .42, out: 1 });
  for (const u of withHorse ? [.95, L - .95] : [.16, .33, .5, .67, .84].map(k => L * k)) { const [x, z] = G.P(u, -1.75); FOUNTAINS.push([x, z, withHorse ? .8 : 1.35, y + .44]); }
  if (withHorse) { xbox(G, L / 2 - 1.45, L / 2 + 1.45, y, y + .82, -2.15, -1.05, ...tile); const h = new THREE.Mesh(horse(), poolMat(new THREE.MeshLambertMaterial({ color: '#f1ece2' }))), p = G.P(L / 2, -1.6); h.position.set(p[0], y + .82, p[1]); h.rotation.y = Math.atan2(G.uz, -G.ux); h.userData.where = 'out'; scene.add(h); forecourts.horse = p; }
  block(2, G.poly(-.1, L + .1, -3.35, .5));
}
function forecourts(scene) {
  lvl = 2; wallFountain(Frame(-123.75, -22, 0, 1), 5.8, scene, true); foodApproach();
  for (const D of DOORS) if (D.main) for (let u = D.w / 2 - 4.95; u < D.w / 2 + 5; u += 3.3) { const [x, z] = D.F.P(u, D.lv ? 18.2 : 6.9); if (!canStand(2, x, z) || !canStand(2, x + .6, z) || !canStand(2, x - .6, z)) continue; const y = ground(x, z), c = '#f1ece2'; lvl = 2; cyl(x, z, y - .1, y + .72, .17, .17, 12, c, { cap: false }); cyl(x, z, y + .72, y + .84, .17, .11, 12, c, { cap: false }); cyl(x, z, y + .84, y + .89, .11, .03, 12, c); cyl(x, z, y + .3, y + .33, .178, .178, 12, '#b9a99a', { cap: false }); block(2, rect(x - .2, x + .2, z - .2, z + .2)); }
  for (const [x, z, h] of [[-103.6, -24, 7.6], [-102, -24.6, 6]]) cypress(x, z, ground(x, z), h);
  { const G = Frame(-30.4, -144.5, 1, 0), S = textSign('Old Navy', '#fdf8ef', '#1d2f57', { w: 512, h: 84, weight: 800, size: .8 }), w = 10, y = 7.4; xbox(G, -.2, w + .2, y - .2, y + w / S.a + .2, -.3, .1, '#fdf8ef'); glow = lamp = 1; panel(G, 0, w, y, y + w / S.a, -.32, '#ffffff', 'sign', S.uv, 1); glow = lamp = 0; SIGNAGE.push([G, w / 2, y + w / S.a / 2, w, w / S.a, [1, .96, .88], .8]); }
}
