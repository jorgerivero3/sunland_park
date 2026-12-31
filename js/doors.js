// The ways in. Every entrance had two rows of doors, one behind the other, to keep the cool air in, with a space between them that you walk through.
// The doors swing out when somebody walks up and close behind them. How deep the space was, and how many doors stood side by side, are guesses.
// In DOORS (js/plan.js) each entrance has: v, the two sides of that space; pairs, how many pairs of doors; leaf, how wide one door is; o, how wide they are together.
const LOCK = { deep: 3.4, top: 2.55, post: .1, sets: [], frames: null, glass: null };
const lockAt = (lv, x, z, m = 0) => DOORS.find(D => { if (D.lv !== lv) return false; const dx = x - D.F.ox, dz = z - D.F.oz, u = dx * D.F.ux + dz * D.F.uz, d = dx * D.F.nx + dz * D.F.nz; return u > D.v[0] - m && u < D.v[1] + m && d < .3 && d > -LOCK.deep - m; });      // which entrance's inside area this spot is in
const pairMid = (D, i) => D.w / 2 + (i - (D.pairs - 1) / 2) * (D.leaf * 2 + LOCK.post);

function doorRow(D, d, p, q, H) {              // a wall of glass from p to q, d metres out from the building's edge, with openings for the doors
  const { F, lv } = D, y = lv * H1, T = LOCK.top, a = D.w / 2 - D.o / 2, b = D.w / 2 + D.o / 2;
  box(F, p, q, y + T, y + T + .23, d - .12, d + .14, STEEL, { bot: true }); panel(F, p, q, y + T + .23, y + H, d - .03, '#d6e6ea', 'glass');
  const post = (u, top = H) => box(F, u - .045, u + .045, y, y + top, d - .06, d + .08, STEEL, { top: false });
  for (const [s, e] of [[p, a], [b, q]]) { if (e - s < .05) continue; const n = Math.max(1, Math.round((e - s) / 1.15)); for (let k = 0; k <= n; k++) post(s + (e - s) * k / n); panel(F, s, e, y, y + T, d + .02, '#d6e6ea', 'glass'); if (e - s > .7) for (let k = 0; k < n; k++) box(F, s + (e - s) * (k + .2) / n, s + (e - s) * (k + .8) / n, y + 1, y + 1.05, d - .1, d - .05, '#8d9092'); }
  for (let i = 1; i < D.pairs; i++) post((pairMid(D, i - 1) + pairMid(D, i)) / 2);
  const ex = doors.ex || (doors.ex = textSign('EXIT', '#1d3b2c', '#c8ffd9', { w: 128, h: 56 })), m = D.w / 2; glow = 1.2; panel(F, m - .4, m + .4, y + 2.95, y + 3.3, d - .08, '#ffffff', 'sign', ex.uv, 1); glow = 0; panel(F, m - .42, m + .42, y + 2.93, y + 3.32, d - .05, '#2c3a33');
  for (let i = 0; i < D.pairs; i++) LOCK.sets.push({ D, d, u: pairMid(D, i), k: 0, on: false });
}
function doors(D) {
  const { F, w, lv, v } = D, y = lv * H1, H = lv ? UC - H1 : LC, a = w / 2 - D.o / 2, b = w / 2 + D.o / 2, E = -LOCK.deep, [p, q] = v, h = D.tip ? 3.4 : H; lvl = lv;      // h: how high the space is. The Sears corners rise to a glass roof, so there it is a low box with a top on it
  doorRow(D, 0, 0, w, H); for (const u of [.012, w - .012]) side(F, u, y, y + H, -.05, .55, '#c98464'); flat(F, 0, w, -.05, .55, y + H - .01, '#e8dac6');
  doorRow(D, E, p, q, h);
  // the space between: a mat from one row of doors to the other, and walls at the sides where the hall's own don't stand
  flat(F, p + .12, q - .12, E - .1, -.1, y + .034, '#5f554c'); flat(F, a, b, -.1, 1.2, y + .034, '#5f554c'); flat(F, a, b, E - 1.3, E - .1, y + .034, '#5f554c');
  if (D.s) {
    for (const [s, g] of [[p, 1], [q, -1]]) { const e = s + g * .14; box(F, Math.min(s, e), Math.max(s, e), y, y + h, E - .06, -.06, CREAM, { top: false }); side(F, e + g * .012, y, y + .3, E + .08, -.06, STONE, 'tile', 2); later(lv, F.poly(Math.min(s, e) - .06, Math.max(s, e) + .06, E - .1, .1)); }
    flat(F, p + .1, q - .1, E - .05, -.04, y + h - .035, CREAM); if (h < H) box(F, p, q, y + h, y + h + .14, E - .14, -.13, CREAM, { bot: true });
  } else if (p > 0) for (const u of [p, q]) {
    const m = E / 2; side(F, u, y, y + H, E, 0, '#d6e6ea', 'glass'); box(F, u - .04, u + .04, y + LOCK.top, y + LOCK.top + .23, E, 0, STEEL, { bot: true }); box(F, u - .045, u + .045, y, y + H, m - .05, m + .05, STEEL, { top: false }); box(F, u - .04, u + .04, y, y + .1, E, 0, STEEL); box(F, u - .03, u + .03, y + 1, y + 1.05, E + .1, -.1, '#8d9092'); later(lv, F.poly(u - .15, u + .15, E - .1, .1));
  }
  if (D.s || p <= 0) { glow = 1.25; for (const u of w > 5 ? [w * .27, w * .73] : [w / 2]) flat(F, u - .5, u + .5, E / 2 - .2, E / 2 + .2, y + h - .045, '#fff6e4'); glow = 0; }
  for (const [s, e] of [[0, a], [b, w]]) block(lv, F.poly(s, e, -.25, .3)); open(lv, F.poly(a + .06, b - .06, -1.6, 1.1), D.z);
  for (const [s, e] of [[p, a], [b, q]]) if (e - s > .05) later(lv, F.poly(s - .1, e, E - .2, E + .2));      // marked last, so that nothing already standing in the mall moves
}
// ---- the doors themselves ------------------------------------------------------------------------------------------------------------------
function buildDoors(scene) {
  const T = LOCK.top - .03, B = (a, b, c, x, y, z, col) => [new THREE.BoxGeometry(a, b, c), mat4(x, y, z), col], S = [.6, .63, .65], K = [.36, .37, .38], n = LOCK.sets.length * 2;
  const fr = mergeGeo([B(.07, T, .045, .035, T / 2, 0, S), B(.07, T, .045, .955, T / 2, 0, S), B(.99, .08, .045, .495, T - .04, 0, S), B(.99, .2, .045, .495, .1, 0, S), B(.84, .05, .04, .495, 1.02, -.05, K), B(.03, .5, .035, .88, 1.2, .055, K)]), gl = new THREE.PlaneGeometry(.88, T - .26); gl.translate(.495, T / 2 + .06, 0);
  const mk = (g, m) => { const q = new THREE.InstancedMesh(g, m, n); q.frustumCulled = false; q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(q); return q; };
  LOCK.frames = mk(fr, poolMat(new THREE.MeshLambertMaterial({ vertexColors: true }))); LOCK.glass = mk(gl, new THREE.MeshBasicMaterial({ color: '#d6e6ea', transparent: true, opacity: .15, depthWrite: false, side: THREE.DoubleSide })); LOCK.glass.renderOrder = 5;
  LOCK.sets.forEach(hangDoors);
  for (const D of DOORS) fillPoly(D.F.poly(D.w / 2 - D.o / 2 + .1, D.w / 2 + D.o / 2 - .1, -1.4, 1.3), i => { walk[2][i] = BASE2[i] = 1; }, OUT);      // the squares outside are coarse, and a pier beside the doors can round up into the way
  // shoppers go through the middle pair, never through a post, and nobody stops to rest between the doors
  for (const D of DOORS) { const c = D.F.P(D.w / 2, -LOCK.deep), R = D.w; for (let x = Math.floor(c[0] - R); x <= c[0] + R; x++) for (let z = Math.floor(c[1] - R); z <= c[1] + R; z++) { const dx = x + .5 - D.F.ox, dz = z + .5 - D.F.oz, u = dx * D.F.ux + dz * D.F.uz, d = dx * D.F.nx + dz * D.F.nz; if (Math.abs(d + LOCK.deep) < .8 && u > D.v[0] && u < D.v[1] && Math.abs(u - D.w / 2) > .76) coarse[D.lv][(z - Z0) * CW + x - X0] = 0; } }
}
function hangDoors(q, i) {                  // k: 0 shut, 1 wide open. They swing toward the parking lot
  const { D, d } = q, F = D.F, a = q.k * q.k * (3 - 2 * q.k) * 1.5, W = D.leaf - .01, M = new THREE.Matrix4();
  for (const s of [-1, 1]) { const [x, z] = F.P(q.u + s * (D.leaf - .005), d + .02), c = Math.cos(a), n = Math.sin(a), ux = -s * F.ux * c + F.nx * n, uz = -s * F.uz * c + F.nz * n; M.compose(new THREE.Vector3(x, D.lv * H1 + .036, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-uz, ux)), new THREE.Vector3(W, 1, s > 0 ? 1 : -1)); const j = i * 2 + (s > 0 ? 1 : 0); LOCK.frames.setMatrixAt(j, M); LOCK.glass.setMatrixAt(j, M); }
}
function stepDoors(dt) {
  const near = [], put = (o, vx, vz, r) => { if (o && !o.off && o.lv >= 0 && o.lv < 3) near.push([o.x, o.z, o.lv, vx, vz, r]); };
  if (started && !PL.car && !aloft()) put(PL, PL.vx, PL.vz, 2.7); if (LIVE.others) for (const o of LIVE.others.values()) if (!o.car) put(o, 0, 0, 2.1); for (const s of people.p) put(s, 0, 0, 1.7); if (PACK.on) for (let s = -3; s <= 3; s += 1.5) { const [x, z] = lapAt(Math.max(0, Math.min(PACK.len, PACK.S + s))); near.push([x, z, 1, 0, 0, 1.7]); } if (NYE.on) for (const w of NYE.pool) if (w && w.walk) put(w, 0, 0, 1.7);
  let moved = false; const cx = cam.position.x, cz = cam.position.z;
  LOCK.sets.forEach((q, i) => {
    const { D, d } = q, F = D.F, [x, z] = F.P(q.u, d), far = Math.hypot(x - cx, z - cz); if (far > 90 && !q.k) return; const shut = d === 0 && D.s && (q.gate || (q.gate = GATES.find(g => g.out && g.F === F) || {})).k > .3;
    const on = !shut && near.some(([px, pz, lv, vx, vz, r]) => { const dx = px - x, dz = pz - z; if (Math.abs(dx) > 3 || Math.abs(dz) > 3) return false; const u = dx * F.ux + dz * F.uz, e = dx * F.nx + dz * F.nz; if (lv === 2 ? d + e < -.3 : lv !== D.lv) return false; return Math.abs(u) < D.leaf + .12 && Math.abs(e) < (r > 2.5 && (vx * dx + vz * dz > -.25 || Math.hypot(vx, vz) < .4) ? 1.25 : r); });      // walking up to them, or right in front of them
    if (on && !q.on && q.k < .1 && far < 9) Sound.door(); q.on = on; const k = Math.max(0, Math.min(1, q.k + (on ? 3.4 : -1.2) * dt)); if (k !== q.k) { q.k = k; hangDoors(q, i); moved = true; }
  });
  if (moved) LOCK.frames.instanceMatrix.needsUpdate = LOCK.glass.instanceMatrix.needsUpdate = true;
}
function besidePosts() {                    // you go round the posts between the doors
  for (const D of DOORS) {
    if (PL.lv !== 2 && PL.lv !== D.lv) continue; const F = D.F, dx = PL.x - F.ox, dz = PL.z - F.oz, u = dx * F.ux + dz * F.uz, d = dx * F.nx + dz * F.nz; if (u < 0 || u > D.w || d > 1 || d < -LOCK.deep - 1) continue;
    if (Math.abs(d) < 1.2) { const c = D.w / 2, o = u - c, k = D.o / 2 - (Math.abs(F.nx * F.nz) > .1 ? .65 : .45); if (Math.abs(o) > k && Math.abs(o) < D.o / 2) { const [x, z] = F.P(u - Math.sign(o) * Math.min(.05, Math.abs(o) - k), d); if (roomFor(x, z) || !roomFor(PL.x, PL.z)) { PL.x = x; PL.z = z; } } }      // away from the sides, where the squares inside and outside don't quite line up. More so for doors set at a slant
    for (const e of [0, -LOCK.deep]) for (let i = 1; i < D.pairs; i++) { const m = (pairMid(D, i - 1) + pairMid(D, i)) / 2, a = u - m, c = d - e, L = Math.hypot(a, c), R = .3; if (L >= R) continue; const g = a < 0 ? -1 : 1, [x, z] = F.P(m + g * Math.sqrt(Math.max(0, R * R - c * c)), d); if (roomFor(x, z)) { PL.x = x; PL.z = z; } return; }
  }
}
