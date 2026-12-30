// Photo booths on the upper level, right in front of the railing round the opening between Dillard's court and the food court, as remembered.
// How many there were and how they looked are guesses. They stand with their backs to the railing.
// Sit down, pick a pose before each flash, and a strip of four drops into the slot. A friend can squeeze in beside you.
const BOOTH = { L: 1.9, D: .95, H: 2.08, seat: 1.36, all: [[15.15, 'Color', '#23508e', '#f0b429', '#d9772b', '#8a3f17'], [12.75, 'Black and white', '#a8262a', '#fff2dc', '#7d838a', '#3c4147']].map(([x, n, c, c2, cloth, fold], i) => ({ i, n, c, c2, cloth, fold, bw: i === 1, F: Frame(x, -34.35, 0, 1), k: 0 })), me: null, set: null };      // u runs away from the machine toward the seat, d from the hall to the wall
const boothSpot = (b, d = .475) => b.F.P(BOOTH.seat, d), boothDoor = b => b.F.P(1.2, -.62), boothYaw = b => facing(-b.F.ux, -b.F.uz);      // the way you face on the stool
const BSHEET = { x: 0, y: 0, h: 0 };            // the booths' own sheet of signs: the mall's is full
function boothCell(w, h, draw) {
  const S = BSHEET; if (!S.c) [S.c, S.g] = canvas(1024, 1024); if (S.x + w > 1024) { S.x = 0; S.y += S.h; S.h = 0; } const { x, y, g } = S; if (y + h > 1024) console.warn('booth sheet full'); S.x += w; S.h = Math.max(S.h, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); draw(g, w, h); g.restore();
  const a = (x + .6) / 1024, b = (x + w - .6) / 1024, p = 1 - (y + h - .6) / 1024, q = 1 - (y + .6) / 1024; return { uv: [a, p, b, p, b, q, a, q] };
}
const boothSign = (t, bg, fg, w, h, weight = 700) => boothCell(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = h * .72; g.font = `${weight} ${s}px ${SANS}`; const m = g.measureText(t).width; if (m > w * .9) { s *= w * .9 / m; g.font = `${weight} ${s}px ${SANS}`; } g.fillText(t, w / 2, h * .54); });
function stripSign(n, bw, seed) {               // n strips of made-up faces, for the outside
  return boothCell(n * 72 + 8, 270, (g, w, h) => {
    g.fillStyle = bw ? '#2b2b2e' : '#fff6e4'; g.fillRect(0, 0, w, h);
    for (let s = 0; s < n; s++) { const k = s + seed, X = 8 + s * 72; g.fillStyle = '#fdfaf3'; g.fillRect(X, 7, 64, 256); for (let i = 0; i < 4; i++) { g.save(); g.beginPath(); g.rect(X + 4, 11 + i * 62.5, 56, 58); g.clip(); g.fillStyle = bw ? '#8f9499' : ['#d9772b', '#3f7fae', '#c8536b', '#4f9a7a'][k % 4]; g.fillRect(X, 0, 64, 270); const G = c => { const q = new THREE.Color(c), l = Math.round((q.r * .3 + q.g * .59 + q.b * .11) ** .4545 * 255); return bw ? `rgb(${l},${l},${l})` : c; };
      for (const o of k % 2 ? [-11, 11] : [0]) { const p = k * 3 + (o > 0 ? 1 : 0), H = HEADS[(p * 5 + 2) % 8], dye = G(DYES[p % 5][1]), tone = G(TONES[(p * 3 + 1) % 7]); g.save(); g.translate(X + 32 + o + [0, 3, -3, 0][i], 42 + i * 62.5 + [0, 2, -2, 5][i]); g.rotate([.05, -.2, .22, 0][(i + s) % 4]); g.scale(1.25, 1.25); g.translate(-20, -21); g.fillStyle = G(['#b5312f', '#2f4a6d', '#e8e2d6', '#3a7a55'][p % 4]); g.fill(new Path2D('M5 41C5 33 11.5 30.6 20 30.6S35 33 35 41Z')); if (H[0]) { g.fillStyle = dye; g.fill(new Path2D(H[0])); } g.fillStyle = tone; g.beginPath(); g.ellipse(20, 18.6, 8.6, 10.2, 0, 0, 7); g.fill(); g.fillStyle = dye; g.fill(new Path2D(H[1])); g.fillStyle = '#241814'; for (const e of [-3.4, 3.4]) { g.beginPath(); g.arc(20 + e, 18.6, 1.1, 0, 7); g.fill(); } g.strokeStyle = '#5a2622'; g.lineWidth = 1.2; g.beginPath(); g.arc(20, 21.4, 3.4, .3, 2.84); g.stroke(); g.restore(); } g.restore(); } }
  });
}
function photoBooths() {
  const { L, D, H } = BOOTH, y = H1, M = .64, steel = '#c4c8cb', dark = '#1c1d20'; lvl = 1;
  for (const b of BOOTH.all) {
    const { F, c, c2 } = b, sg = boothSign('PHOTOS', c2, c, 512, 88, 800), pr = boothSign('4 poses  $3', c2, c, 256, 52), kind = boothSign(b.n, c, c2, 320, 48), many = stripSign(4, b.bw, b.i * 7), few = stripSign(3, b.bw, b.i * 7 + 4);
    shadow(F, 0, L, 0, D, y); box(F, 0, L, y, y + .08, .02, D, '#2a2a2e', { topCol: '#4b4a4c' });
    // the machine, the back, the far end, the roof and the rail the curtain hangs from
    box(F, 0, M, y + .08, y + H, 0, D, c, { ao: .85 }); box(F, M, L, y + .08, y + H, D - .04, D, c, { ao: .85 }); box(F, L - .04, L, y + .08, y + H, 0, D - .04, c, { ao: .85 }); box(F, M, L - .04, y + H - .22, y + H, 0, D - .04, c, { bot: true }); beam(V(F, M, y + 1.84, .05), V(F, L - .04, y + 1.84, .05), .025, steel);
    // the sign on top, lit
    box(F, .04, L - .04, y + H, y + H + .32, .04, .3, c); glow = 1.15; panel(F, .1, L - .1, y + H + .02, y + H + .3, .034, '#ffffff', 'booth', sg.uv, 1);
    // toward the hall: strips to look at, the slot, the price
    glow = 1.08; panel(F, .07, M - .07, y + 1.06, y + 1.56, -.006, '#ffffff', 'booth', many.uv, 1); glow = 1; panel(F, .07, M - .07, y + 1.64, y + 1.72, -.006, '#ffffff', 'booth', kind.uv, 1); panel(F, .07, M - .07, y + .9, y + 1, -.006, '#ffffff', 'booth', pr.uv, 1); glow = 0;
    panel(F, .17, .37, y + .56, y + .8, -.006, steel); panel(F, .2, .34, y + .59, y + .77, -.012, dark); panel(F, M - .012, M + .012, y + .08, y + 1.86, -.005, c2); panel(F, 0, L, y + 1.9, y + 1.95, -.005, c2); side(F, L + .005, y + 1.9, y + 1.95, 0, D, c2);
    // the end you see from Dillard's court
    glow = 1.08; side(F, L + .006, y + .92, y + 1.72, .1, D - .1, '#ffffff', 'booth', few.uv, 1); glow = 0;
    // the back, seen across the opening from the food court
    { const B = Frame(...F.P(L, D), -F.nx, -F.nz); glow = 1.05; panel(B, .3, L - .3, y + 1.3, y + 1.3 + (L - .6) * 88 / 512, -.006, '#ffffff', 'booth', sg.uv, 1); glow = 0; panel(B, 0, L, y + 1.9, y + 1.95, -.005, c2); }
    // inside: a stool, dark glass between two lights
    { const [x, z] = boothSpot(b); cyl(x, z, y + .08, y + .4, .05, .05, 8, steel, { cap: false }); cyl(x, z, y + .4, y + .47, .19, .19, 16, dark); }
    side(F, L - .046, y + .08, y + H - .22, .01, D - .04, b.cloth, 'flat', undefined, .8); panel(F, M, L - .04, y + .08, y + H - .22, D - .046, b.cloth, 'flat', undefined, .75);
    side(F, M + .004, y + .86, y + 1.72, .05, D - .09, steel, 'flat', undefined, .9); side(F, M + .008, y + .98, y + 1.56, .24, D - .28, dark, 'flat', undefined, 1); glow = 1.35; for (const [p, q] of [[.08, .21], [D - .25, D - .12]]) side(F, M + .008, y + .98, y + 1.56, p, q, '#fff6e6'); glow = 1; { const s = boothSign('Look here', dark, '#ffffff', 256, 44, 600); side(F, M + .009, y + 1.6, y + 1.67, .27, D - .31, '#ffffff', 'booth', s.uv, 1); } glow = 0;
    side(F, M + .008, y + .89, y + .94, .4, .5, dark); later(1, F.poly(-.05, L + .05, -.05, D + .15));
  }
}
function boothCurtains() {                      // half drawn, and shut while somebody is inside
  const n = 26, W = BOOTH.L - .04 - .66, h = 1.08; for (const b of BOOTH.all) {
    const p = [], c = [], ix = [], a = new THREE.Color(b.cloth), f = new THREE.Color(b.fold); for (let i = 0; i <= n; i++) for (const v of [0, 1]) { p.push(i / n * W, v * h, 0); const q = i % 2 ? a : f; c.push(q.r, q.g, q.b); if (i < n) { const o = i * 2 + v; if (!v) ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); const m = b.m = new THREE.Mesh(g, worldMat({ side: THREE.DoubleSide })), o = b.F.P(BOOTH.L - .05, .05); m.position.set(o[0], H1 + .76, o[1]); m.rotation.y = Math.atan2(b.F.uz, -b.F.ux); m.userData.where = 'in'; m.frustumCulled = false; b.k = -1; scene.add(m);
  }
}
const inBooth = b => { const [x, z] = boothSpot(b), F = b.F; return [...LIVE.others.values()].filter(o => o.lv === 1 && o.pose === 1 && Math.abs((o.x - x) * F.ux + (o.z - z) * F.uz) < .5 && Math.abs((o.x - x) * F.nx + (o.z - z) * F.nz) < .6); };
function stepBooths(dt) {
  for (const b of BOOTH.all) { if (!b.m) continue; const to = BOOTH.me === b || inBooth(b).length ? 1 : .36, k = b.k < 0 ? to : b.k + (to - b.k) * Math.min(1, dt * 6); if (Math.abs(k - b.k) < .0005) continue; b.k = k; const p = b.m.geometry.attributes.position, n = p.count / 2 - 1, W = BOOTH.L - .04 - .66; for (let i = 0; i <= n; i++) for (const v of [0, 1]) { const q = i * 2 + v; p.setX(q, i / n * W * k); p.setZ(q, (i % 2 ? 1 : -1) * (.034 - .02 * k)); } p.needsUpdate = true; b.m.geometry.computeVertexNormals(); }
}
const boothNear = () => PL.lv !== 1 ? null : BOOTH.all.find(b => { const [u, d] = inFrame(b.F); return u > -.2 && u < BOOTH.L + .25 && d > -1.5 && d < .1; });
function enterBooth(b) {
  if (inBooth(b).length > 1) { toast('It’s full. Try the other one'); return; } const [x, z] = boothDoor(b), back = [x, z], [sx, sz] = boothSpot(b);
  stepTo(x, z, facing(sx - x, sz - z), -.05, () => { if (inBooth(b).length > 1) { toast('It’s full. Try the other one'); return; } Sound.rustle(); PL.back = back; PL.seat = [sx, sz, 1, boothYaw(b)]; PL.x = sx; PL.z = sz; PL.yaw = boothYaw(b); PL.pitch = -.02; PL.vx = PL.vz = 0; BOOTH.me = b; openBooth(b); });
}

// ---- the pictures -----------------------------------------------------------------------------------------------------------------------------------
// a: which way you turn, r: how far you tip over, x y z: where you go, w: an arm in the air
const BPOSE = [['Smile', { a: .12 }], ['Lean in', { a: -.1, r: -.24, x: .05, y: -.03, z: .2 }], ['Wave', { a: .1, x: .05, w: 1 }], ['Profile', { a: 1.3 }], ['Duck', { a: 0, r: .1, y: -.27 }], ['Turn around', { a: Math.PI }]], B0 = { a: 0, r: 0, x: 0, y: 0, z: 0, w: 0 };
function boothSet(b) {                          // a small room of its own: a curtain, the light of the flash, and whoever is on the stool
  const s = new THREE.Scene(), a = new THREE.Color(b.cloth), f = new THREE.Color(b.fold), g = new THREE.PlaneGeometry(2.6, 2, 104, 1), p = g.attributes.position, c = []; s.background = f; for (let i = 0; i < p.count; i++) { const w = Math.sin(p.getX(i) * 34 + Math.sin(p.getX(i) * 9)) * .5 + .5; p.setZ(i, w * .03); const q = f.clone().lerp(a, .25 + .75 * w); c.push(q.r, q.g, q.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const back = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true })); back.position.set(0, 1.55, -.4); s.add(back);
  const d = new THREE.DirectionalLight('#fff8ee', 2.3); d.position.set(.35, 2.3, 2.6); s.add(new THREE.HemisphereLight('#ffffff', '#c9b3a4', 1.9), d); const who = [0, 1].map(() => { const q = new THREE.Group(), v = new THREE.Group(); q.add(v); s.add(q); return { g: q, fig: new Avatars(v, 1, LIVE.fig.parts), key: '', p: { ...B0 } }; }), rt = new THREE.WebGLRenderTarget(240, 288, { type: THREE.HalfFloatType });
  rt.texture.wrapS = THREE.RepeatWrapping; rt.texture.repeat.x = -1; rt.texture.offset.x = 1; const m = new THREE.Mesh(new THREE.PlaneGeometry(.43, .58), new THREE.MeshBasicMaterial({ map: rt.texture })), [x, z] = b.F.P(.64 + .012, .455); m.position.set(x, H1 + 1.27, z); m.rotation.y = Math.atan2(b.F.ux, b.F.uz); m.name = 'tags'; scene.add(m);
  return { s, who, rt, m, cam: new THREE.PerspectiveCamera(26, .8, .1, 12) };
}
function boothFig(w, look, shirt, gear, pose, x, dt) {
  const key = [look, shirt, gear].join(); if (w.key !== key) { w.key = key; w.fig.wear(0, look, shirt, gearNum({ ...gearOf(gear), hold: 0 })); } const q = Math.min(1, dt * 9), t = { ...B0, ...pose }; for (const k in t) w.p[k] += (t[k] - w.p[k]) * q; const p = w.p, up = p.w > .3; w.g.visible = true; const m = x > 0 ? -1 : 1; w.g.position.set(x + p.x * m, 1.2 + p.y, p.z); w.g.rotation.z = p.r * m; w.g.scale.x = m;      // of two, the one on the right is turned about, so both lean together and wave outward
  w.fig.stand(0, 0, -1.2, 0, p.a, 0, up ? .9 + Math.sin(clock * 7) * .12 : 0); w.fig.flush();
}
function openBooth(b) {
  const S = BOOTH.set = boothSet(b); let pose = 0, shots = [], left = 0, t = 0, state = 'pick', n = 0, pic, row, go, foot, seen = -1;
  const pal = () => inBooth(b)[0], place = (dt) => {
    const o = pal(), two = !!o, first = !o || String(LIVE.id) < String(o.id), d = two ? first ? .28 : .67 : .475, [x, z] = boothSpot(b, d); PL.seat[0] = PL.x = x; PL.seat[1] = PL.z = z;      // two on one stool: each moves over
    boothFig(S.who[0], LIVE.look, LIVE.shirt, LIVE.gear, BPOSE[pose][1], two ? first ? .19 : -.19 : 0, dt); if (o) boothFig(S.who[1], o.look, o.shirt, o.gear, o.wave || o.up ? BPOSE[2][1] : { r: -.07, a: .1 }, first ? -.19 : .19, dt); else S.who[1].g.visible = false;
    if (seen >= 0 && seen !== +two) toast(two ? o.n + ' squeezed in' : 'Just you now'); seen = +two; const C = S.cam; C.position.set(0, 1.53, two ? 2.05 : 1.72); C.lookAt(0, 1.52, 0);
  };
  const draw = (g, x, y, w, h) => {              // drawn by the mall's own renderer in a corner of the screen, then copied out
    const pr = R3.getPixelRatio(), k = Math.min(1, innerWidth / (w / pr), innerHeight / (h / pr)), W = Math.floor(w / pr * k), H = Math.floor(h / pr * k), e = R3.toneMappingExposure; S.cam.aspect = w / h; S.cam.updateProjectionMatrix(); R3.setViewport(0, 0, W, H); R3.setScissorTest(true); R3.setScissor(0, 0, W, H); R3.toneMappingExposure = 1; R3.render(S.s, S.cam); R3.toneMappingExposure = e; const pw = Math.floor(W * pr), ph = Math.floor(H * pr); g.drawImage(R3.domElement, 0, R3.domElement.height - ph, pw, ph, x, y, w, h);
    R3.setScissorTest(false); R3.setViewport(0, 0, innerWidth, innerHeight); R3.setScissor(0, 0, innerWidth, innerHeight);
  };
  const shoot = () => {
    const [c, g] = canvas(336, 304); place(0); draw(g, 0, 0, 336, 304); render(); if (b.bw) { const d = g.getImageData(0, 0, 336, 304), a = d.data; for (let i = 0; i < a.length; i += 4) { const l = a[i] * .32 + a[i + 1] * .56 + a[i + 2] * .12, v = 128 + (l - 122) * 1.18 + (Math.random() - .5) * 9; a[i] = v * 1.01; a[i + 1] = v; a[i + 2] = v * .97; } g.putImageData(d, 0, 0); }
    shots.push(c); Sound.puff(5200, .7, .12, .2); const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  };
  const strip = () => { const [c, g] = canvas(376, 1328); g.fillStyle = '#fdfaf3'; g.fillRect(0, 0, 376, 1328); shots.forEach((s, i) => g.drawImage(s, 20, 20 + i * 316)); g.fillStyle = '#3b2a22'; g.textAlign = 'center'; g.font = `italic 600 20px ${SERIF}`; g.fillText('Sunland Park Mall, August 2003', 188, 1309); return c.toDataURL('image/jpeg', .9); };
  const start = () => { shots = []; n = 0; state = 'count'; left = 3; t = 0; pic.hidden = true; row.hidden = false; go.hidden = true; sayShop('Picture 1 of 4. ' + left); Sound.ping(2300, .25, .05); $('shop').scrollTop = 0; };
  openPanel('Photo booth', 'Four pictures. Change your pose before each flash', box => {
    pic = el('img', 'strip'); pic.alt = 'Your strip of four pictures'; pic.hidden = true; box.append(pic); const tiles = BPOSE.map(() => el('canvas')); row = tapRow(box, BPOSE.map(([name], i) => [name, tiles[i], () => { pose = i; Sound.rustle(); }]), { cls: 'cards six poses', keep: 1, bare: 1 }); row.setAttribute('aria-label', 'Pose'); row.firstChild.setAttribute('aria-pressed', true); go = mainButton(box, 'Start', start);
    tiles.forEach((c, i) => { pose = i; c.width = c.height = 150; place(1); draw(c.getContext('2d'), 0, 0, 150, 150); }); pose = 0; place(1); render();
  }, { /* half a metre up: the panel aims from standing height, and you are sitting */ at: [...b.F.P(.65, .475)].flatMap((v, i) => i ? [H1 + 1.77, v] : [v]), done: 'Get out', end: () => {
    DOING.step = null; BOOTH.me = BOOTH.set = null; PL.seat = null; [PL.x, PL.z] = PL.back; PL.yaw = facing(-b.F.nx, -b.F.nz); PL.pitch = 0; Sound.rustle(); scene.remove(S.m); S.m.geometry.dispose(); S.m.material.dispose(); S.rt.dispose();
    for (const w of S.who) for (const m of [...w.fig.all, ...Object.values(w.fig.more)]) { m.geometry.dispose(); m.material.dispose(); m.dispose(); } S.s.children.forEach(q => { if (q.isMesh) { q.geometry.dispose(); q.material.dispose(); } if (q.isLight) q.dispose(); });
  } });
  DOING.step = dt => {
    place(dt); { S.cam.aspect = .74; S.cam.updateProjectionMatrix(); const e = R3.getRenderTarget(); R3.setRenderTarget(S.rt); R3.render(S.s, S.cam); R3.setRenderTarget(e); } if (state === 'pick' || state === 'done') return; t += dt;
    if (state === 'count' && t > .75) { t = 0; if (--left > 0) { sayShop(`Picture ${n + 1} of 4. ${left}`); Sound.ping(1200, .1, .05); } else { shoot(); if (++n < 4) { left = 4; sayShop('Next pose'); } else { state = 'wait'; row.hidden = true; sayShop('Developing…'); } } }
    if (state === 'wait') { if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) Sound.puff(150 + Math.random() * 60, 1.6, .16, .07); if (t > 2.6) { state = 'done'; pic.src = strip(); pic.hidden = false; go.hidden = false; go.textContent = 'Take four more'; Sound.puff(900, 1.2, .09, .14); sayShop(TOUCH ? 'Hold down on the strip to keep it' : 'Right-click the strip to keep it'); $('shop').scrollTop = 0; done('photo'); done('booth'); } }
  };
}
