// The cash machines, gone cartoon. Press the button and one shakes, swells up and blows: bills, coins and sacks of money all over the floor.
// It piles up in heaps, you can wade through it and kick it around, and pressing again brings more. A while after the last of it, it all pops away.
const ATMS = [], CASH = { near: 60, wind: .95, gush: 4.6, most: 10, lie: 16, cell: .2, calm: matchMedia('(prefers-reduced-motion:reduce)').matches, live: [] };      // seconds: shaking, pouring, the most that can be waiting to come out, lying about
// how many there can be at once, how many a second come out, how thick one lies in the heap, half its height
const LOOT = { bill: { n: 480, rate: 78, h: .011, up: .006 }, coin: { n: 170, rate: 25, h: .008, up: .011 }, sack: { n: 9, rate: 1.1, h: 0, up: 0 } };

function atm(F, u, lv) {                        // only the place, while the mall is laid out. The machine moves, so it is built later
  block(lv, F.poly(u - .45, u + .45, -.6, .1)); const [x, z] = F.P(u, 0); ATMS.push({ i: ATMS.length, lv, x, z, y: lv * H1, nx: -F.nx, nz: -F.nz, ux: F.ux, uz: F.uz, t: 0, left: 0, idle: 99, heap: new Map(), owe: { bill: 0, coin: 0, sack: 0 }, puff: 0, face: '' });      // nx, nz: out into the hall
}

// ---- what it looks like -----------------------------------------------------------------------------------------
function billTexture() {
  const [c, g] = canvas(256, 112); g.fillStyle = '#12351c'; g.fillRect(0, 0, 256, 112); g.fillStyle = '#5cc46a'; g.beginPath(); g.roundRect(8, 8, 240, 96, 10); g.fill(); g.strokeStyle = '#d9f7c8'; g.lineWidth = 5; g.beginPath(); g.roundRect(19, 19, 218, 74, 6); g.stroke();
  g.fillStyle = '#d9f7c8'; g.beginPath(); g.ellipse(128, 56, 36, 32, 0, 0, 7); g.fill(); g.fillStyle = '#12351c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 56px ${SANS}`; g.fillText('$', 128, 59); g.fillStyle = '#12351c'; for (const x of [48, 208]) { g.beginPath(); g.arc(x, 56, 9, 0, 7); g.fill(); } return tex(c, false, 8);
}
function coinTexture() {
  const [c, g] = canvas(128, 128), disc = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(64, 64, r, 0, 7); g.fill(); }; g.fillStyle = '#5a3500'; g.fillRect(0, 0, 128, 128); disc(58, '#ffc21f'); disc(45, '#e79a08'); disc(41, '#ffd84a'); g.fillStyle = '#5a3500'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 66px ${SANS}`; g.fillText('$', 64, 68); return tex(c, false, 4);
}
function sackTexture() {                        // wraps round the sack: a dollar sign front and back
  const [c, g] = canvas(512, 256); g.fillStyle = '#d9b27a'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#c0965c'; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(i * 64 + 32, 40, 5, 34, 0, 0, 7); g.fill(); } g.fillStyle = '#7a4a1c'; g.fillRect(0, 60, 512, 14);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 128px ${SANS}`; for (const x of [128, 384]) { g.lineWidth = 12; g.strokeStyle = '#f3dcae'; g.strokeText('$', x, 158); g.fillStyle = '#1f6b34'; g.fillText('$', x, 158); } return tex(c, true, 4);
}
function bangTexture() {
  const [c, g] = canvas(640, 400), star = (k, f) => { g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = (i % 2 ? .7 : 1 - (i * 7 % 5) * .035) * k; g[i ? 'lineTo' : 'moveTo'](320 + Math.cos(a) * r * 312, 200 + Math.sin(a) * r * 194); } g.closePath(); g.fillStyle = f; g.fill(); };
  star(1, '#1b1210'); star(.94, '#e5352b'); star(.8, '#ffd92e'); g.translate(320, 204); g.rotate(-.09); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `italic 900 84px ${SANS}`; g.lineWidth = 20; g.strokeStyle = '#1b1210'; g.strokeText('KA-CHING!', 0, 0); g.fillStyle = '#fff'; g.fillText('KA-CHING!', 0, 0); return tex(c, false, 4);
}
function atmFace(a, face, k = 0) {              // its screen: a menu, spinning dollar eyes, wide-eyed glee, all out
  const key = face + k; if (a.face === key) return; a.face = key; const g = a.g; g.fillStyle = face === 'menu' ? '#7fb7d9' : face === 'wind' ? k % 2 ? '#e5352b' : '#ffd92e' : face === 'pour' ? '#3aa655' : '#5d8fb0'; g.fillRect(0, 0, 220, 180); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (face === 'menu') { g.fillStyle = '#eaf6fc'; for (let i = 0; i < 3; i++) g.fillRect(20, 92 + i * 26, 130, 14); g.fillStyle = '#1d3a5c'; g.font = `800 25px ${SANS}`; g.fillText('PRESS FOR CASH', 110, 44, 200); }
  else {
    for (const x of [62, 158]) { const r = face === 'pour' ? 38 + (k % 2) * 4 : 34; g.fillStyle = '#fff'; g.strokeStyle = '#1b1210'; g.lineWidth = 7; if (face === 'done') { g.beginPath(); g.arc(x, 78, 24, Math.PI, 0); g.stroke(); continue; } g.beginPath(); g.arc(x, 66, r, 0, 7); g.fill(); g.stroke(); g.save(); g.translate(x, 67); if (face === 'wind') g.rotate(k * .9); g.fillStyle = '#1b7a35'; g.font = `900 ${r * 1.5}px ${SANS}`; g.fillText('$', 0, 2); g.restore(); }
    g.strokeStyle = g.fillStyle = '#1b1210'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); if (face === 'wind') { for (let i = 0; i <= 8; i++) g[i ? 'lineTo' : 'moveTo'](54 + i * 14, 142 + (i % 2 ? 9 : -9)); g.stroke(); } else if (face === 'pour') { g.arc(110, 120, 42, 0, Math.PI); g.fill(); g.fillStyle = '#e5352b'; g.beginPath(); g.ellipse(110, 148, 22, 10, 0, 0, 7); g.fill(); } else { g.arc(110, 118, 30, .25, Math.PI - .25); g.stroke(); }
  }
  a.tex.needsUpdate = true;
}
function buildAtms(scene) {
  const G = CASH.g = new THREE.Group(); G.name = 'atm'; scene.add(G); const B = (L, x0, x1, y0, y1, z0, z1, c) => L.push([new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat4((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), C(c)]), L = [];
  B(L, -.4, .4, 0, 1.08, 0, .55, '#2f4a6d'); B(L, -.4, .4, 1.08, 1.72, 0, .32, '#2f4a6d'); B(L, -.4, .4, 1.72, 2.04, 0, .5, '#e8e2d6'); B(L, .24, .34, 1.28, 1.32, .31, .35, '#111111'); B(L, -.25, .25, .79, .9, .53, .565, '#b9bcbd'); B(L, -.2, .2, .82, .87, .54, .58, '#111111'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) B(L, .1 - j * .085, .16 - j * .085, 1.08, 1.09, .46 - i * .055, .5 - i * .055, '#d9dde0');
  const body = mergeGeo(L), solid = new THREE.MeshLambertMaterial({ vertexColors: true }), [sc, sg] = canvas(192, 72); sg.fillStyle = '#e8e2d6'; sg.fillRect(0, 0, 192, 72); sg.fillStyle = '#2f4a6d'; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.font = `800 58px ${SANS}`; sg.fillText('ATM', 96, 39); const sign = new THREE.MeshBasicMaterial({ map: tex(sc, false, 8) }), pg = new THREE.PlaneGeometry(1, 1), bang = new THREE.MeshBasicMaterial({ map: bangTexture(), transparent: true, alphaTest: .4, depthTest: false });
  for (const a of ATMS) {
    const m = a.m = new THREE.Group(), [c, g] = canvas(220, 180); a.g = g; a.tex = tex(c, false, 4); m.position.set(a.x, a.y, a.z); m.rotation.y = Math.atan2(a.nx, a.nz); m.add(new THREE.Mesh(body, solid)); G.add(m);
    const s = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: a.tex })); s.scale.set(.44, .36, 1); s.position.set(-.02, 1.38, .325); m.add(s); const t = new THREE.Mesh(pg, sign); t.scale.set(.72, .27, 1); t.position.set(0, 1.875, .505); m.add(t);
    a.bang = new THREE.Mesh(pg, bang); a.bang.visible = false; a.bang.renderOrder = 8; G.add(a.bang); atmFace(a, 'menu');
  }
  const bend = new THREE.PlaneGeometry(.32, .14, 5, 1); bend.rotateX(-Math.PI / 2); { const p = bend.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 13) * .012); bend.computeVertexNormals(); const n = p.count, two = (k, w, f) => { const v = bend.attributes[k].array, q = new Float32Array(v.length * 2); q.set(v); q.set(v.map(f), v.length); bend.setAttribute(k, new THREE.BufferAttribute(q, w)); }, ix = [...bend.index.array]; two('position', 3, x => x); two('normal', 3, x => -x); two('uv', 2, (x, i) => i % 2 ? x : 1 - x); bend.setIndex([...ix, ...ix.map((_, i) => ix[i - i % 3 + 2 - i % 3] + n)]); }      // a back of its own, so the dollar sign never reads backwards
  const disc = new THREE.CylinderGeometry(.052, .052, .02, 18), lathe = k => new THREE.LatheGeometry([[0, 0], [.13, .005], [.185, .06], [.195, .13], [.165, .22], [.09, .29], [.055, .315], [.075, .35], [.11, .39], [.04, .395], [0, .38]].map(([r, y]) => new THREE.Vector2(r ? r + k : 0, y + (y > .3 ? k : y < .01 ? -k : 0))), 20), rim = new THREE.CylinderGeometry(.06, .06, .028, 18), ink = new THREE.MeshBasicMaterial({ color: '#1b1210', side: THREE.BackSide }), gold = new THREE.MeshLambertMaterial({ color: '#eaa010', emissive: '#4a2c00' }), face = new THREE.MeshLambertMaterial({ map: coinTexture(), emissive: '#3a2500' });
  const many = (k, g, m, line) => { const q = LOOT[k], M = q.m = new THREE.InstancedMesh(g, m, q.n); M.instanceMatrix.setUsage(THREE.DynamicDrawUsage); M.frustumCulled = false; for (let i = 0; i < q.n; i++) M.setMatrixAt(i, NIL); q.at = Array(q.n).fill(null); q.next = 0; M.visible = false; G.add(M); if (line) { const O = q.line = new THREE.InstancedMesh(line, ink, q.n); O.instanceMatrix = M.instanceMatrix; O.frustumCulled = false; O.visible = false; G.add(O); } };      // the ink round a coin or a sack is a slightly bigger one, seen from inside
  many('bill', bend, new THREE.MeshLambertMaterial({ map: billTexture(), emissive: '#0c2410' })); many('coin', disc, [gold, face, face], rim); many('sack', lathe(0), new THREE.MeshLambertMaterial({ map: sackTexture(), side: THREE.DoubleSide }), lathe(.013));
}

// ---- you ------------------------------------------------------------------------------------------------------------
const atmNear = () => PL.lv < 2 ? ATMS.find(a => { if (a.lv !== PL.lv) return false; const x = PL.x - a.x, z = PL.z - a.z; return Math.hypot(x, z) < 2.1 && x * a.nx + z * a.nz > .3; }) : null;
function atmAct() { const a = atmNear(); return a && [a.left > 0 ? 'More money!' : 'Get cash', () => useAtm(a)]; }
function useAtm(a) {
  if (a.wait > clock) return; a.wait = clock + .9; const fresh = a.left <= 0; openAtm(a); if (LIVE.mode === 'here') sayLive({ t: 'q', w: a.i }); if (fresh) { CASH.look = { a, t: .8 }; PL.turned = 0; } done('atm');
}
function openAtm(a) {                           // yours, or somebody else's you hear of
  if (a.left > 0) { a.left = Math.min(CASH.most, a.left + 3); return; } a.left = CASH.gush; a.t = 0; a.blown = false; a.idle = 0; a.k = -1; const h = hearAtm(a); Sound.swoop(210, 1250, CASH.wind, .07 * h, 'triangle');
}
const hearAtm = a => PL.lv === a.lv ? Math.max(0, 1 - Math.hypot(PL.x - a.x, PL.z - a.z) / 22) : 0;

// ---- the money ------------------------------------------------------------------------------------------------------
const heapKey = (x, z) => Math.floor(x / CASH.cell) + ',' + Math.floor(z / CASH.cell), heapAt = (a, x, z) => a.heap.get(heapKey(x, z)) || 0;
function heapAdd(o, s) { const h = LOOT[o.k].h * s, v = (o.a.heap.get(o.at) || 0) + h; if (v > .001) o.a.heap.set(o.at, v); else o.a.heap.delete(o.at); }
function throwLoot(a, k, big = 1) {
  const q = LOOT[k], i = q.next; q.next = (i + 1) % q.n; const was = q.at[i]; if (was && was.rest) heapAdd(was, -1); const r = Math.random, side = (r() - .5) * 2, out = (k === 'sack' ? 1.7 : 1.1) + r() * (k === 'sack' ? 1.1 : 3) * big, up = (k === 'sack' ? 3.3 : 2.3) + r() * (k === 'sack' ? .8 : 3.6) * big, w = k === 'sack' ? (side < 0 ? -1 : 1) * (1 + r() * .7) : side * 1.7 * big;      // sacks go to either side of you, not into your face
  q.at[i] = { k, i, a, x: a.x + a.nx * .6 + a.ux * side * .16, y: a.y + .86, z: a.z + a.nz * .6 + a.uz * side * .16, vx: a.nx * out + a.ux * w, vy: up, vz: a.nz * out + a.uz * w, rx: r() * 6, ry: r() * 6.28, rz: r() * 6, sx: (r() - .5) * 16, sy: (r() - .5) * 9, sz: (r() - .5) * 16, ph: r() * 6.28, age: 0, rest: false, s: 1, sq: 0, die: 0, last: r() * 2.6 };
}
function landLoot(o) {                          // slides down the heap until it finds somewhere to lie
  const a = o.a, c = CASH.cell; if (LOOT[o.k].h) for (let n = 0; n < 7; n++) { const h = heapAt(a, o.x, o.z); let b = null, low = h - .045; for (const [p, q] of [[c, 0], [-c, 0], [0, c], [0, -c]].sort(() => Math.random() - .5)) { const v = heapAt(a, o.x + p, o.z + q); if (v < low && canStand(a.lv, o.x + p, o.z + q)) { low = v; b = [p, q]; } } if (!b) break; o.x += b[0]; o.z += b[1]; }
  o.at = heapKey(o.x, o.z); o.y = floorY(a.lv, o.x, o.z) + (a.heap.get(o.at) || 0) + LOOT[o.k].up + Math.random() * .004; o.rest = true; o.vx = o.vy = o.vz = 0; o.rx = (Math.random() - .5) * (o.k === 'bill' ? .3 : .16); o.rz = (Math.random() - .5) * (o.k === 'bill' ? .3 : .16); if (o.k === 'sack') o.rx = o.rz = 0; heapAdd(o, 1);
}
function flyLoot(o, dt, h) {
  o.age += dt; const bill = o.k === 'bill'; if (bill) { const d = Math.exp(-dt * 1.7); o.vx *= d; o.vz *= d; o.vy = Math.max(o.vy - 8 * dt, -1.15 - .35 * Math.sin(o.ph)); } else o.vy -= 9.8 * dt;
  let x = o.x + o.vx * dt, z = o.z + o.vz * dt; if (bill && o.vy < 0) { x += Math.sin(o.age * 5 + o.ph) * .5 * dt; z += Math.cos(o.age * 4.3 + o.ph) * .5 * dt; }
  const free = canStand(o.a.lv, x, z); if (free) o.out = true; if (free || !o.out) { o.x = x; o.z = z; } else { o.vx *= -.35; o.vz *= -.35; }      // off a wall or a railing
  o.y += o.vy * dt; const k = bill && o.vy < 0 ? .45 : 1; o.rx += o.sx * k * dt; o.ry += o.sy * k * dt; o.rz += o.sz * k * dt; if (o.k === 'sack') { o.rx = Math.sin(o.age * 7 + o.ph) * .35; o.rz = Math.cos(o.age * 6 + o.ph) * .35; }
  const f = floorY(o.a.lv, o.x, o.z) + heapAt(o.a, o.x, o.z) + LOOT[o.k].up; if (o.y > f || o.vy > 0) return; if (!bill && o.vy < -1.4) { o.y = f; if (o.k === 'sack') { o.sq = 1; Sound.puff(105, .9, .2, .5 * h); Sound.puff(3400, 1.4, .09, .08 * h); } else if (Math.random() < .5) Sound.ping(3300 + Math.random() * 2600, .13, .013 * h); o.vy *= o.k === 'sack' ? -.3 : -.45; o.vx *= .6; o.vz *= .6; return; } landLoot(o);
}
const _lm = new THREE.Matrix4(), _lq = new THREE.Quaternion(), _le = new THREE.Euler(), _lp = new THREE.Vector3(), _ls = new THREE.Vector3();
function stepLoot(dt) {
  const pace = Math.hypot(PL.vx, PL.vz), feet = PL.lv < 2 && started && !PL.ride && !PL.seat && pace > .6; let kicked = 0; for (const k in LOOT) {
    const q = LOOT[k]; let any = false, n = 0; for (let i = 0; i < q.n; i++) {
      const o = q.at[i]; if (!o) { q.m.setMatrixAt(i, NIL); continue; } const a = o.a; any = true; n = i + 1; if (!o.rest) { if (!o.gone) flyLoot(o, dt, hearAtm(a)); }
      else if (feet && a.lv === PL.lv && k !== 'sack' && kicked < 14 && Math.abs(o.x - PL.x) < .42 && Math.abs(o.z - PL.z) < .42 && Math.random() < dt * 9) { heapAdd(o, -1); kicked++; o.rest = false; o.vx = PL.vx * .7 + (Math.random() - .5) * 1.6; o.vz = PL.vz * .7 + (Math.random() - .5) * 1.6; o.vy = 1.1 + Math.random() * 1.5; }
      if (o.die || a.idle > CASH.lie + o.last) { if (!o.die && o.rest) { heapAdd(o, -1); o.rest = false; o.gone = true; } o.die += dt / .28; o.s = o.die < .35 ? 1 + o.die : Math.max(0, 1.35 * (1 - (o.die - .35) / .65)); if (o.gone) { o.vx = o.vy = o.vz = 0; } if (o.die >= 1) { q.at[i] = null; q.m.setMatrixAt(i, NIL); if (Math.random() < .12) Sound.ping(900 + Math.random() * 900, .06, .02 * hearAtm(a)); continue; } }
      o.sq = Math.max(0, o.sq - dt * 3.2); const w = o.sq ? Math.sin(o.sq * 9) * o.sq * .32 : 0, near = Math.min(1, Math.max(0, (Math.hypot(o.x - cam.position.x, o.y - cam.position.y, o.z - cam.position.z) - (k === 'sack' ? .45 : .22)) / .3)), s = o.s * (o.rest ? 1 : near); _ls.set(s * (1 + w), s * (1 - w), s * (1 + w)); _lm.compose(_lp.set(o.x, o.y, o.z), _lq.setFromEuler(_le.set(o.rx, o.ry, o.rz, 'YXZ')), _ls); q.m.setMatrixAt(i, _lm);      // nothing slaps flat against your eye
    }
    q.m.visible = any; if (q.line) q.line.visible = any; q.m.count = n; if (q.line) q.line.count = n; q.m.instanceMatrix.needsUpdate = true; CASH.any = CASH.any || any;
  } if (kicked && (CASH.swish || 0) < clock) { CASH.swish = clock + .16; Sound.puff(2700, .8, .1, .05); }
}

// ---- each frame -------------------------------------------------------------------------------------------------------
function stepAtms(dt) {
  if (!CASH.g) return; const L = CASH.look; if (L) { if ((L.t -= dt) < 0 || PL.turned || Math.hypot(PL.vx, PL.vz) > .5) CASH.look = null; else { const x = L.a.x + L.a.nx * .3 - PL.x, z = L.a.z + L.a.nz * .3 - PL.z, y = Math.atan2(-x, -z) - PL.yaw, k = Math.min(1, dt * 6); PL.yaw += Math.atan2(Math.sin(y), Math.cos(y)) * k; PL.pitch += (-.12 - PL.pitch) * k; } }      // turn to face it
  let show = false, busy = CASH.any; for (const a of ATMS) {
    const d = Math.hypot(cam.position.x - a.x, cam.position.z - a.z), h = hearAtm(a), m = a.m, calm = CASH.calm ? .2 : 1; m.visible = d < CASH.near; show = show || m.visible; if (a.left <= 0) { a.idle += dt; if (a.pop > 0) { a.pop = Math.max(0, a.pop - dt * 1.6); const w = Math.sin(a.pop * 14) * a.pop * .14 * calm; m.scale.set(1 - w, 1 + w, 1 - w); if (!a.pop) m.scale.set(1, 1, 1); } if (a.idle > 5) atmFace(a, 'menu'); a.bang.visible = false; continue; }
    busy = true; a.t += dt; a.idle = 0; const T = a.t - CASH.wind;
    if (T < 0) {                                // holding it in: rattling, swelling, eyes going round
      const p = a.t / CASH.wind, k = Math.floor(a.t / .09); if (k !== a.k) { a.k = k; Sound.puff(k % 2 ? 260 : 340, 2.4, .07, .3 * p * h); atmFace(a, 'wind', k); } const s = p * p * calm; m.scale.set(1 + .2 * s, 1 - .1 * s + Math.sin(a.t * 60) * .02 * s, 1 + .3 * s); m.rotation.z = Math.sin(a.t * 71) * .045 * p * calm; continue;
    }
    if (!a.blown) { a.blown = true; m.rotation.z = 0; Sound.kaching(h); for (let i = 0; i < 70; i++) throwLoot(a, 'bill', 1.25); for (let i = 0; i < 26; i++) throwLoot(a, 'coin', 1.15); throwLoot(a, 'sack'); }
    a.left -= dt; const beat = T * 7.5, pulse = Math.abs(Math.sin(beat * Math.PI)), kick = Math.exp(-T * 5) * Math.cos(T * 24) * .3; m.scale.set(1 + (.07 * pulse - kick * .5) * calm, 1 + (-.05 * pulse + kick) * calm, 1 + (.1 * pulse - kick * .4) * calm); m.rotation.z = Math.sin(T * 23) * .018 * calm; atmFace(a, 'pour', Math.floor(beat) % 2);
    for (const k in LOOT) { a.owe[k] += LOOT[k].rate * dt; while (a.owe[k] >= 1) { a.owe[k]--; throwLoot(a, k); if (k === 'sack') Sound.swoop(180, 420, .16, .09 * h, 'sine'); } }
    if ((a.puff -= dt) < 0) { a.puff = .055; Sound.puff(2300 + Math.random() * 1500, .9, .06, .085 * h); if (Math.random() < .35) Sound.ping(2800 + Math.random() * 2600, .15, .016 * h); }
    { const b = a.bang, q = T / 1.5; b.visible = q < 1 && d < 25; if (b.visible) { const e = Math.min(1, T / .16), s = (e < 1 ? e * 1.25 : 1 + .25 * Math.exp(-(T - .16) * 9) * Math.cos((T - .16) * 30)) * (q > .85 ? (1 - q) / .15 : 1), w = Math.min(1.25, .3 + d * .42); b.position.set(a.x + a.nx * .45, a.y + 1.86, a.z + a.nz * .45); b.quaternion.copy(cam.quaternion); b.scale.set(w * s + .001, w * s * .625 + .001, 1); } }
    if (a.left <= 0) { a.left = 0; m.rotation.z = 0; a.pop = 1; atmFace(a, 'done'); throwLoot(a, 'bill', .5); Sound.swoop(520, 130, .34, .09 * h, 'triangle'); setTimeout(() => Sound.ping(1568, .3, .05 * h), 420); }
  }
  if (busy) { CASH.any = false; stepLoot(dt); } CASH.g.visible = show || CASH.any;
}
Object.assign(Sound, {
  swoop(f0, f1, d, g, type = 'sine') {          // a slide whistle
    if (!this.ctx || !this.on || g <= .0006) return; const c = this.ctx, o = c.createOscillator(), a = c.createGain(), t = c.currentTime; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .03); a.gain.setValueAtTime(g, t + d * .8); a.gain.linearRampToValueAtTime(0, t + d); o.connect(a); a.connect(this.out); a.connect(this.rev); o.start(t); o.stop(t + d + .02);
  },
  kaching(g) { if (g <= 0) return; this.puff(90, .8, .35, .9 * g); this.puff(1500, .7, .16, .25 * g); setTimeout(() => this.puff(3200, 1.2, .05, .22 * g), 60); setTimeout(() => { for (const [f, v] of [[2093, .06], [2637, .055], [3136, .045], [4186, .025]]) this.ping(f, .95, v * g); }, 130); },
});
