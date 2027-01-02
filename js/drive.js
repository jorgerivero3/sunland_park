// Any parked car can be borrowed: get in, drive the lots, leave it wherever you stop.
const DRV = { v: 0, st: 0, up: 0, idle: 0, was: 0, cd: 6.6, hit: 0, far: 0, out: false, last: null, moved: new Set(), g: null }, CARKIND = [['car', 2.3, .92, 1.4, 1, .56], ['SUV', 2.3, .95, 1.42, 1.12, .66], ['truck', 2.6, .96, 1.65, 1.12, .66]]; // name, half length, half width, axle, wheel size, lamp height
let BASE2 = null, SOLID = null;            // the outdoor grid without any cars, and the building itself
const carBox = (x, z, a, l, w) => { const s = Math.sin(a), c = Math.cos(a), e = (u, v) => [x + s * u + c * v, z + c * u - s * v]; return [e(l, w), e(l, -w), e(-l, -w), e(-l, w)]; };
function recoarse(x, z) { const q = walk[2]; for (let r = Math.max(0, Math.floor(z - OZ) - 5); r <= Math.min(OH - 1, Math.floor(z - OZ) + 5); r++) for (let c = Math.max(0, Math.floor(x - OX) - 5); c <= Math.min(OW - 1, Math.floor(x - OX) + 5); c++) { const i = r * 2 * OUT.w + c * 2; coarse[2][r * OW + c] = q[i] & q[i + 1] & q[i + OUT.w] & q[i + OUT.w + 1]; } }
const setDown = c => { const k = CARKIND[c.t]; block(2, carBox(c.x, c.z, c.a, k[1] + .05, k[2] + .02)); recoarse(c.x, c.z); };
function liftOut(c) { const k = CARKIND[c.t]; fillPoly(carBox(c.x, c.z, c.a, k[1] + .4, k[2] + .4), i => { walk[2][i] = BASE2[i]; }, OUT); for (const o of CARS) if (o !== c && !o.gone && Math.abs(o.x - c.x) < 8 && Math.abs(o.z - c.z) < 8) { const q = CARKIND[o.t]; block(2, carBox(o.x, o.z, o.a, q[1] + .05, q[2] + .02)); } recoarse(c.x, c.z); }
const shadePose = (c, k = 1) => carPose(c.x + .3, c.z - .4, c.a).multiply(mat4(0, .03, 0, 0, 0, 0, k, k, k));
function shadeAt(c, k) { parked.shade.setMatrixAt(c.i, shadePose(c, k)); parked.shade.instanceMatrix.needsUpdate = true; }

function buildDrive(scene) {               // the one car that moves under you: same shapes, but with wheels that turn
  const G = DRV.g = new THREE.Group(), M = c => poolMat(new THREE.MeshLambertMaterial({ vertexColors: true, color: c || '#fff' })), L = c => new THREE.MeshBasicMaterial({ color: c }); G.matrixAutoUpdate = false; G.visible = false; G.name = 'drive'; scene.add(G);
  const wheel = mergeGeo([[new THREE.CylinderGeometry(.33, .33, .22, 16), mat4(0, 0, 0, 0, 0, Math.PI / 2), [.02, .02, .022]], [new THREE.CylinderGeometry(.19, .19, .235, 12), mat4(0, 0, 0, 0, 0, Math.PI / 2), [.5, .5, .5]], ...[0, 1, 2].map(i => [new THREE.BoxGeometry(.24, .34, .05), mat4(0, 0, 0, i * 1.047), [.12, .12, .125]])]), lamp = new THREE.BoxGeometry(.29, .2, .05), wm = M();
  DRV.kinds = carModels(true).map(([paint, trim], t) => { const [, l, , wb, k, y] = CARKIND[t], g = new THREE.Group(), hull = new THREE.Group(), body = new THREE.Mesh(paint, M()); hull.add(body, new THREE.Mesh(trim, M())); const lamps = (w, x, c) => [-1, 1].map(s => { const m = new THREE.Mesh(lamp, L(c)); m.scale.x = w; m.position.set(s * x, y + .13, -l - .015); m.visible = false; hull.add(m); return m; }), red = lamps(1, .7, '#ff3a22'), white = lamps(.45, .47, '#fff8ea'); g.add(hull);
    const wheels = [[.8, wb, 1], [-.8, wb, 1], [.8, -wb, 0], [-.8, -wb, 0]].map(([x, z, f]) => { const p = new THREE.Group(), m = new THREE.Mesh(wheel, wm); p.position.set(x, .33 * k, z); m.scale.set(1, k, k); p.add(m); g.add(p); return { p, m, f }; }); g.visible = false; G.add(g); return { g, hull, body, red, white, wheels }; });
  const s = new THREE.Mesh(parked.shade.geometry, parked.shade.material); s.position.set(0, .03, 0); G.add(s);
}
function showCar() { const c = PL.car, D = DRV; D.g.visible = !!c; if (!c) return; D.kinds.forEach((k, i) => { k.g.visible = i === c.t; }); D.kinds[c.t].body.material.color.copy(c.k); }

// ---- getting in and out ------------------------------------------------------------------------------------
function carNear() { let b = null, m = 1.25; for (const c of CARS) { if (c.gone) continue; const dx = PL.x - c.x, dz = PL.z - c.z; if (dx > 5 || dx < -5 || dz > 5 || dz < -5) continue; const s = Math.sin(c.a), k = Math.cos(c.a), q = CARKIND[c.t], d = Math.hypot(Math.max(0, Math.abs(dx * s + dz * k) - q[1]), Math.max(0, Math.abs(dx * k - dz * s) - q[2])); if (d < m) { m = d; b = c; } } return b; }
function getIn(c) {
  const D = DRV; liftOut(c); PL.car = D.last = c; D.moved.delete(c); Object.assign(D, { v: 0, st: 0, up: 0, idle: 9, cd: 3, hit: 0, out: false, spin: 0, lean: 0, dip: 0, jam: [0, 0] }); PL.x = c.x; PL.z = c.z; PL.y = ground(c.x, c.z); PL.yaw = D.was = c.a + Math.PI; PL.pitch = 0; PL.vx = PL.vz = 0; shadeAt(c, 0); sortCars(PL.x, PL.z); showCar(); poseCar(0, 0); Sound.door();
  if (!D.told) { D.told = 1; $('hint').textContent = TOUCH ? 'Left thumb up for gas, down to brake or reverse, sideways to steer. Hold the horn to honk.' : 'W for gas, S to brake or reverse, A and D to steer, H to honk, E to get out.'; $('hint').classList.add('on'); clearTimeout(D.ht); D.ht = setTimeout(() => $('hint').classList.remove('on'), 7000); }
}
function leaveCar() {                      // set the car down where it is
  const c = PL.car; if (!c) return; PL.car = null; c.m = carPose(c.x, c.z, c.a); setDown(c); DRV.moved.add(c); shadeAt(c, 1); showCar(); sortCars(c.x, c.z); DRV.out = false; DRV.v = 0; Sound.motor(-1);
}
function getOut() {
  const c = PL.car, k = CARKIND[c.t], s = Math.sin(c.a), q = Math.cos(c.a); leaveCar(); for (const [u, w] of [[.3, k[2] + .75], [.3, -k[2] - .75], [-.8, k[2] + .75], [-.8, -k[2] - .75], [-k[1] - .8, 0], [k[1] + .8, 0], [0, k[2] + 1.5], [0, -k[2] - 1.5], ...Array.from({ length: 48 }, (_, i) => [Math.cos(i * .785) * (3.2 + (i >> 3) * .6), Math.sin(i * .785) * (3.2 + (i >> 3) * .6)])]) { PL.x = c.x + s * u + q * w; PL.z = c.z + q * u - s * w; if (roomFor(PL.x, PL.z)) { PL.yaw = c.a + Math.PI; PL.pitch = .03; PL.y = ground(PL.x, PL.z); Sound.door(); return; } }
  toast('No room to open the door here'); const told = DRV.told; DRV.told = 1; getIn(c); DRV.told = told;
}

// ---- driving -------------------------------------------------------------------------------------------------
const solid2 = (x, z) => { const c = Math.floor((x - OX) / OC), r = Math.floor((z - OZ) / OC); if (c < 0 || r < 0 || c >= OUT.w || r >= OUT.h) return true; const i = r * OUT.w + c; return !walk[2][i] || SOLID[i] === 1 || !!basketAt(x, z); };
function knocks(x, z, a, k, give = 0) {    // how many points round the car are inside something; give = squeeze allowed when wedged
  let n = 0; const s = Math.sin(a), c = Math.cos(a), L = k[1] - .08 - give, W = k[2] - .06 - give, t = (u, w) => { if (solid2(x + s * u + c * w, z + c * u - s * w)) n++; }; for (const u of [-1, -.55, 0, .55, 1]) for (const w of [-1, 1]) t(u * L, w * W); for (const w of [-.5, 0, .5]) { t(L, w * W); t(-L, w * W); } return n;
}
function moverGap(x, z, a, k) { let m = 9; const s = Math.sin(a), c = Math.cos(a); for (const L of [movers, ROADCARS]) for (const o of L) { if (Math.abs(o.x - x) > 9 || Math.abs(o.z - z) > 9) continue; if (o.a === undefined) continue; const p = Math.sin(o.a), q = Math.cos(o.a); for (const u of [-.62, 0, .62]) for (const w of [-1.45, 0, 1.45]) m = Math.min(m, Math.hypot(x + s * u * k[1] - o.x - p * w, z + c * u * k[1] - o.z - q * w)); } return m; }
function drive(dt) {
  const c = PL.car, D = DRV, k = CARKIND[c.t], wb = k[3], dead = v => Math.abs(v) < .14 ? 0 : (v - Math.sign(v) * .14) / .86, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), jy = dead(-stick.y), jx = dead(stick.x);
  let gas = clamp((keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + jy * 1.25, -1, 1), turnTo = clamp((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + Math.sign(jx) * Math.pow(Math.abs(jx), 1.3) * 1.1, -1, 1), stop = 0; const v0 = D.v;
  if (keys.Space || D.out) stop = 11; else if (gas > 0) { if (D.v < -.25) stop = 9 * gas; else D.v += 5.4 * Math.max(-.12, gas - D.v / 16) * dt; } else if (gas < 0) { if (D.v > .25) stop = 10 * -gas; else D.v = Math.max(-4.6, D.v - 3.4 * -gas * dt); } else D.v -= Math.sign(D.v) * Math.min(Math.abs(D.v), (.8 + .012 * D.v * D.v) * dt);
  // nobody gets hurt: the car slows for shoppers and they step out of its way
  const s0 = Math.sin(c.a), c0 = Math.cos(c.a), way = D.v < 0 || (D.v === 0 && gas < 0) ? -1 : 1; let cap = 99; for (const p of people.p) { if (p.lv !== 2 || p.post) continue; const dx = p.x - c.x, dz = p.z - c.z; if (Math.abs(dx) > 18 || Math.abs(dz) > 18) continue; const u = (dx * s0 + dz * c0) * way, w = dx * c0 - dz * s0, inW = k[2] + .5 - Math.abs(w); if (inW < 0 || u < -k[1] - .4) continue; const gap = u - k[1] - .45; if (gap > 14) continue; if (gap > 0) cap = Math.min(cap, Math.sqrt(2 * 7 * gap)); else if (u > 0) cap = 0;
    if (gap < 2.2 + Math.abs(D.v) * .8) { const g = w < 0 ? -1 : 1, step = (gap < .4 ? 3 : 1.9) * dt; for (const h of [g, -g]) { const x = p.x + c0 * h * step, z = p.z - s0 * h * step; if (canStand(2, x, z)) { p.x = x; p.z = z; break; } } } }
  if (Math.abs(D.v) > cap) { D.v = way * Math.max(cap, Math.abs(D.v) - 16 * dt); stop = Math.max(stop, .1); }
  if (stop) D.v -= Math.sign(D.v) * Math.min(Math.abs(D.v), stop * dt);
  const lim = Math.atan(Math.min(.66, 6.6 * wb * 2 / Math.max(1, D.v * D.v))); D.st += clamp(turnTo * lim - D.st, -2.6 * dt, 2.6 * dt);
  // roll forward from the back axle in short steps, sliding along whatever is touched
  const go = D.v * dt, n = Math.max(1, Math.ceil(Math.abs(go) / .1)), dir = D.v > 0 ? 0 : 1, give = Math.min(.42, Math.max(0, Math.min(...D.jam) - .4) * .5); let a0 = c.a, held = false; for (let i = 0; i < n && D.v; i++) {
    const d = go / n, da = -d / (wb * 2) * Math.tan(D.st), rx = c.x - Math.sin(c.a) * wb, rz = c.z - Math.cos(c.a) * wb, b0 = knocks(c.x, c.z, c.a, k, give), m0 = moverGap(c.x, c.z, c.a, k), at = (a, side = 0) => { const s = Math.sin(a), q = Math.cos(a), x = rx + s * (d + wb) + q * side, z = rz + q * (d + wb) - s * side, b = knocks(x, z, a, k, give), m = moverGap(x, z, a, k); return (b === 0 || (b0 > 0 && b <= b0)) && (m > 1.95 || m > m0) ? [x, z, a] : null; };
    let p = at(c.a + da); if (!p) { for (const q of [.015, -.015, .035, -.035, .07, -.07]) if ((p = at(c.a + da + q))) break; if (!p) for (const q of [.05, -.05, .1, -.1]) if ((p = at(c.a, q))) break; if (p) { D.v *= .985; if (Math.abs(D.v) > 1.5 && Math.random() < .2) Sound.puff(1500, .7, .08, .05); } }
    if (!p) { held = true; const h = Math.abs(D.v); if (h > 1.6) { Sound.bump(Math.min(1, h / 9)); D.hit = Math.min(1, h / 8); D.v *= -.2; } else D.v = 0; break; } [c.x, c.z, c.a] = p;
  }
  if (held && roadEnd(c.x, c.z) && (D.end = (D.end || 0) - dt) <= 0) { D.end = 9; toast('That’s as far as Mesa Hills Drive goes here'); }
  if (held) D.jam[dir] += dt; else if (D.jam[0] + D.jam[1] && Math.abs(D.v) > .6 && !knocks(c.x, c.z, c.a, k)) D.jam = [0, 0];      // only a car blocked both ways may squeeze out
  // anyone who has walked up against the car goes round it
  { const s = Math.sin(c.a), q = Math.cos(c.a), L = k[1] + .32, W = k[2] + .32; for (const p of people.p) { if (p.lv !== 2 || p.post) continue; const dx = p.x - c.x, dz = p.z - c.z, u = dx * s + dz * q, w = dx * q - dz * s; if (Math.abs(u) >= L || Math.abs(w) >= W) continue; const sw = w < 0 ? -W : W, su = u < 0 ? -L : L, way = [[u, sw], [su, w], [u, -sw], [-su, w]]; if (L - Math.abs(u) < W - Math.abs(w)) way.unshift(way.splice(1, 1)[0]); for (const [m, n] of way) { const x = c.x + s * m + q * n, z = c.z + q * m - s * n; if (canStand(2, x, z)) { p.x = x; p.z = z; break; } } } }
  let turned = c.a - a0; D.far += Math.abs(D.v) * dt; if (D.far > 160) done('drive'); D.hit = Math.max(0, D.hit - dt * 3);
  // the view follows the car unless you're looking around
  if (Math.abs(PL.yaw - D.was) > .0004 || look.id !== null) D.idle = 0; else D.idle += dt; if (D.idle > 1.1) { if (Math.abs(D.v) > .3) { let e = c.a + Math.PI - PL.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); PL.yaw += e * (1 - Math.exp(-dt * 4.2)); PL.pitch += (0 - PL.pitch) * (1 - Math.exp(-dt * 2.5)); } } else PL.yaw += turned; D.was = PL.yaw;
  PL.x = c.x; PL.z = c.z; PL.y = ground(c.x, c.z); PL.vx = PL.vz = 0; D.braking = !!stop && Math.abs(v0) > .05 || !!keys.Space; const acc = clamp((D.v - v0) / Math.max(dt, .001), -9, 6); D.dip = (D.dip || 0) + (-acc * .0042 - (D.dip || 0)) * Math.min(1, dt * 6); D.lean = (D.lean || 0) + (D.v * D.v * Math.tan(D.st) / (wb * 2) * .008 - (D.lean || 0)) * Math.min(1, dt * 6); poseCar(dt); Sound.motor(Math.abs(D.v), Math.max(0, D.v < 0 ? -gas : gas));
  if (D.out && Math.abs(D.v) < .15) { D.out = false; D.v = 0; getOut(); }
}
function poseCar(dt) {
  const c = PL.car, D = DRV, K = D.kinds[c.t], k = CARKIND[c.t]; D.g.matrix.copy(carPose(c.x, c.z, c.a)); D.g.matrixWorldNeedsUpdate = true; D.spin = (D.spin || 0) + D.v * dt / (.33 * k[4]); for (const w of K.wheels) { w.p.rotation.y = w.f ? -D.st : 0; w.m.rotation.x = D.spin; } K.hull.rotation.set(D.dip || 0, 0, -(D.lean || 0)); K.red.forEach(m => { m.visible = !!D.braking; }); K.white.forEach(m => { m.visible = D.v < -.05; });
}
function carCam(dt) {
  const D = DRV, back = D.v < -.35; D.up += ((back ? 1 : 0) - D.up) * Math.min(1, dt * 2.4); const u = D.up, want = 6.7 + u * 2.2 + Math.abs(D.v) * .09, p = Math.max(-1.25, Math.min(.12, PL.pitch - .21 - u * .4)), cy = Math.cos(PL.yaw), sy = Math.sin(PL.yaw), cp = Math.cos(p), sp = Math.sin(p), tx = PL.x, ty = PL.y + 1.6, tz = PL.z; let q = 1; while (q < want && !inPoly(tx + sy * cp * (q + .5), tz + cy * cp * (q + .5), OUTLINE)) q += .2; q = Math.min(q, want); D.cd = q < D.cd ? q : D.cd + (q - D.cd) * Math.min(1, dt * 3.5);
  const x = tx + sy * cp * D.cd, z = tz + cy * cp * D.cd, h = D.hit ? Math.sin(clock * 70) * D.hit * .07 : 0; cam.position.set(x, Math.max(ground(x, z) + .5, ty - sp * D.cd) + h, z); cam.rotation.set(p + .05, PL.yaw, 0);
}
