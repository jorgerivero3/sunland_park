// Other people. When the page names a live server, everyone in the same mall sees each other walk around.
// Without one (or when it can't be reached) none of this shows and the mall works as it always did, alone.
const SHIRTS = [['Red', '#b8392f'], ['Orange', '#d07a2c'], ['Yellow', '#dcb93c'], ['Green', '#4a7a4d'], ['Teal', '#2f7f85'], ['Navy', '#2b4a78'], ['Purple', '#7c4f8c'], ['White', '#eceae4']], CROWD = 40, LAG = 330;
const LIVE = { url: document.querySelector('meta[name="live"]')?.content || '', on: false, ws: null, key: '', id: '', others: new Map(), wait: new Map(), mode: 'off', room: '', name: '', shirt: 5, look: 0, gear: 0, sent: 0, last: null, tries: 0, timers: {}, m: null };
const roomIn = () => { const r = (new URLSearchParams(location.search).get('mall') || '').toLowerCase(); return /^[a-z0-9]{8,16}$/.test(r) ? r : ''; };
const keep = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
const randomWord = (n, from = 'abcdefghjkmnpqrstuvwxyz23456789') => [...crypto.getRandomValues(new Uint8Array(n))].map(v => from[v % from.length]).join('');
const ago = () => performance.now();

// ---- the line to the server ----------------------------------------------------------------------------
function myState() {                           // whole centimetres: x y z, floor, facing, pose (0 up, 1 seated, 2 car, 3 train, 4 ride, 5 floor machine, 6 on the back of one), car
  let x = PL.x, y = PL.y, z = PL.z, a = PL.yaw + Math.PI, pose = 0, car = 0;
  if (BAL.me) { pose = 4; car = balCode(); } else if (FAIR.me && FAIR.me.r !== undefined) { pose = 4; car = fairCode(); } else if (FAIR.me && FAIR.me.sat) pose = 4; else if (PL.car) { const c = PL.car; pose = 2; x = c.x; z = c.z; y = ground(x, z); a = c.a; car = c.t * 20 + Math.max(0, CARCOL.indexOf(c.c)); } else if (PL.train === 'ride') { pose = 3; y = TY; a = TRAIN.cars[4].rotation.y; }
  else if (POL.me) { const m = POL.me; pose = 5; x = m.x; z = m.z; y = m.lv * H1; a = m.a; car = m.k; } else if (POL.back) { const o = LIVE.others.get(POL.back); pose = 6; a = o ? o.a : a; car = tagOf(POL.back); } else if (PL.toy) { pose = 4; y = PL.toy.y0; } else { if (PL.seat) { pose = 1; a = PL.seat[3] + Math.PI; } else if (inStep() || courtSeen() || danceSeen()) a = WITH.a; car = strollCode(); }
  return [x * 100, y * 100, z * 100, PL.lv, (a - Math.floor(a / 6.283185) * 6.283185) * 100 - (!pose && DANCE.on ? 629 : 0), pose, car].map(Math.round);      // facing below zero: dancing
}
function liveStart() { if (!LIVE.url) return; LIVE.on = true; LIVE.tries = 0; LIVE.key = LIVE.key || randomWord(32); dial(); }
function liveStop() { LIVE.on = false; clearTimeout(LIVE.timers.dial); hangUp(); forget(); LIVE.mode = 'off'; liveLabel(); }
function hangUp() { clearTimeout(LIVE.timers.renew); clearTimeout(LIVE.timers.quiet); const w = LIVE.ws, n = LIVE.next; LIVE.ws = LIVE.next = null; for (const s of [w, n]) if (s) { s.onmessage = s.onclose = s.onopen = null; try { s.close(); } catch (e) { } } }
function forget() { LIVE.wait.clear(); for (const o of [...LIVE.others.values()]) drop(o.id); }
function dial(renew) {
  clearTimeout(LIVE.timers.dial); if (!LIVE.on || LIVE.next || (!renew && LIVE.ws)) return; if (!renew && LIVE.mode !== 'here') { LIVE.mode = LIVE.tries ? 'lost' : 'join'; liveLabel(); }
  let w; try { const u = new URL(LIVE.url, location.href); u.protocol = u.protocol === 'https:' ? 'wss:' : 'ws:'; w = new WebSocket(u); } catch (e) { lostLine(); return; } LIVE.next = w;
  const slow = setTimeout(() => { if (LIVE.next === w) { w.onclose = null; try { w.close(); } catch (e) { } LIVE.next = null; if (!LIVE.ws) lostLine(); } }, 12000);
  w.onopen = () => { LIVE.last = myState(); w.send(JSON.stringify({ t: 'j', k: LIVE.key, n: LIVE.name, c: LIVE.shirt, l: LIVE.look, g: LIVE.gear, r: LIVE.room, s: LIVE.last })); };
  w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (_) { return; } if (w === LIVE.next) { if (m.t !== 'w') return; clearTimeout(slow); const old = LIVE.ws; LIVE.ws = w; LIVE.next = null; if (old) { old.onmessage = old.onclose = null; try { old.close(); } catch (_) { } } } if (w === LIVE.ws) hearLive(m); };
  w.onclose = e => { clearTimeout(slow); if (w === LIVE.next) { LIVE.next = null; if (LIVE.ws) { LIVE.timers.renew = setTimeout(() => dial(true), 15000); return; } } else if (w === LIVE.ws) LIVE.ws = null; else return; clearTimeout(LIVE.timers.renew); clearTimeout(LIVE.timers.quiet);
    if (e.code === 4002) { LIVE.mode = 'away'; forget(); liveLabel(); toast('You stood still a while, so you left the shared mall'); } else if (e.code === 4003) { LIVE.on = false; LIVE.mode = 'off'; forget(); liveLabel(); toast('That private mall is full, so you are walking alone'); } else lostLine(); };
}
function lostLine() {                          // try again, waiting longer each time
  LIVE.tries++; if (LIVE.mode === 'here' || LIVE.tries === 3) toast(LIVE.mode === 'here' ? 'Lost the connection. Trying to get you back' : "Can't reach the others right now. The mall is all yours"); if (LIVE.mode === 'here') { clearTimeout(LIVE.timers.gone); LIVE.timers.gone = setTimeout(() => { if (!LIVE.ws) forget(); }, 4000); } LIVE.mode = 'lost'; liveLabel();
  clearTimeout(LIVE.timers.dial); LIVE.timers.dial = setTimeout(() => dial(), Math.min(30000, 700 * 2 ** Math.min(LIVE.tries, 6)) * (.7 + Math.random() * .6));
}
function hearLive(m) {
  clearTimeout(LIVE.timers.quiet); LIVE.timers.quiet = setTimeout(() => { const w = LIVE.ws; if (w) { w.onclose = null; try { w.close(); } catch (e) { } LIVE.ws = null; lostLine(); } }, 25000);
  if (m.t === 'w') { const back = LIVE.mode === 'lost'; LIVE.id = m.id; LIVE.name = m.n; LIVE.mode = 'here'; LIVE.since = ago(); if (back && LIVE.tries > 1) toast('You are back with everyone'); LIVE.tries = 0; LIVE.wait.clear(); const now = new Set(m.p.map(c => c[0])); for (const o of [...LIVE.others.values()]) if (!now.has(o.id)) drop(o.id); m.p.forEach(meet); if (m.f) floorFrom(m.f); clearTimeout(LIVE.timers.renew); LIVE.timers.renew = setTimeout(() => dial(true), Math.max(30, m.max - 60 - Math.random() * 60) * 1000); }   // the server lets go after a while: have a new line ready first
  else if (m.t === 'j') { const o = meet(m.p); if (o && LIVE.others.size <= 8 && ago() - LIVE.since > 2500) toast(o.n + ' walked in'); } else if (m.t === 'c') meet(m.p); else if (m.t === 'l') { const o = LIVE.others.get(m.id); drop(m.id); if (o && LIVE.others.size < 8) toast(o.n + ' left'); }
  else if (m.t === 'm') { for (const [id, ...s] of m.p) { const o = LIVE.others.get(id); if (o) heardFrom(o, s); else if (LIVE.wait.has(id)) LIVE.wait.get(id)[4] = s; } } else if (m.t === 'v') { const o = LIVE.others.get(m.id); if (o) { o.wave = 2.4; if (near2(o) < 40) Sound.ping(880, .35, .04); } } else if (m.t === 'd') { const w = WELLS[m.w]; if (w) spinCoin(w, m.k); } else if (m.t === 'q') { const a = ATMS[m.w]; if (a) openAtm(a); } else if (m.t === 'o') heardHonk(m.id, m.y); else if (m.t === 'f') heardFive(m.id, m.to); else if (m.t === 'b') heardBite(m.id, m.to, m.y); else if (m.t === 'p') floorFrom(m.l); else if (m.t === 'h') sayLive({ t: 'h' });
  if (m.t !== 'm' && m.t !== 'h' && m.t !== 'v' && m.t !== 'd' && m.t !== 'q' && m.t !== 'o' && m.t !== 'f' && m.t !== 'b' && m.t !== 'p') liveLabel();
}
const sayLive = m => { if (LIVE.ws && LIVE.ws.readyState === 1) LIVE.ws.send(JSON.stringify(m)); }, near2 = o => Math.hypot(o.x - PL.x, o.y - PL.y, o.z - PL.z);
function sendLive() {
  if (!LIVE.on || !started) return; const t = ago(); if (t - LIVE.sent < 150) return; const s = myState(), l = LIVE.last; if (l && s.every((v, i) => v === l[i])) return;
  if (LIVE.mode === 'away') { if (l && Math.hypot(s[0] - l[0], s[2] - l[2]) > 40) { LIVE.tries = 0; LIVE.mode = 'join'; dial(); } return; } if (!LIVE.ws) return; LIVE.sent = t; LIVE.last = s; sayLive({ t: 's', s });
}
function waveNow() { if (!started || LIVE.waved && ago() - LIVE.waved < 1300) return; LIVE.waved = ago(); if (LIVE.mode === 'here') sayLive({ t: 'v' }); const back = hello(); LIVE.hand = 1.5; $('bwave').classList.add('go'); setTimeout(() => $('bwave').classList.remove('go'), 1300); if (LIVE.others.size || !back) toast('You waved'); }

// ---- their figures -----------------------------------------------------------------------------------------
function buildLive() {                         // everyone's figure, and one more place for your own when you look at yourself
  const seats = LIVE.url ? CROWD : 0; LIVE.fig = new Avatars(scene, seats + 1); ME.slot = seats; if (!LIVE.url) return;
  LIVE.cars = parked.slice(0, 3).map(pair => pair.map(s => { const m = new THREE.InstancedMesh(s.geometry, s.material, CROWD); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new THREE.Color('#fff')); m.userData.where = 'out'; scene.add(m); return m; })); LIVE.tags = new THREE.Group(); LIVE.tags.name = 'tags'; scene.add(LIVE.tags); LIVE.free = Array.from({ length: CROWD }, (_, i) => i);
}
const NIL = mat4(0, 0, 0, 0, 0, 0, 0, 0, 0);
function meet([id, n, c, k, s, g = 0]) {
  if (id === LIVE.id) return null; let o = LIVE.others.get(id); if (!o && !LIVE.free.length) { LIVE.wait.set(id, [id, n, c, k, s, g]); return null; }      // more people than figures: they count, and get one when somebody leaves
  if (!o) { o = { id, i: LIVE.free.shift(), ph: 0, sp: 0, wave: 0, buf: [] }; LIVE.others.set(id, o); const p = unpack(s); Object.assign(o, p); o.buf.push({ t: ago() - LAG, ...p }); }
  if (o.look !== k || o.shirt !== c || o.gear !== g) { o.look = k; o.shirt = c; o.gear = g; LIVE.fig.wear(o.i, k, c, g); o.h = LIVE.fig.who[o.i].h; }
  if (!o.tag || o.n !== n || o.c !== c) { if (o.tag) unTag(o); o.n = n; o.c = c; o.tag = nameTag(n, SHIRTS[c][1]); LIVE.tags.add(o.tag); } heardFrom(o, s); return o;
}
function drop(id) { LIVE.wait.delete(id); const o = LIVE.others.get(id); if (!o) return; LIVE.others.delete(id); offMachine(o); unTag(o); LIVE.fig.clear(o.i); LIVE.free.push(o.i); const [next] = LIVE.wait.values(); if (next) { LIVE.wait.delete(next[0]); meet(next); } }
function unTag(o) { LIVE.tags.remove(o.tag); o.tag.material.map.dispose(); o.tag.material.dispose(); }
function nameTag(n, col) {
  const H = 64, font = `600 34px ${UI}`, [c0, g0] = canvas(8, 8); g0.font = font; const W = Math.ceil(g0.measureText(n).width) + 78, [c, g] = canvas(W, H); g.fillStyle = 'rgba(47,29,21,.8)'; g.beginPath(); g.roundRect(1, 5, W - 2, H - 10, 27); g.fill(); g.fillStyle = col; g.strokeStyle = 'rgba(255,248,240,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(31, 32, 10, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff8f0'; g.font = font; g.textBaseline = 'middle'; g.fillText(n, 53, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); s.center.set(.5, 0); s.renderOrder = 20; s.userData.a = W / H; return s;
}
const unpack = s => ({ x: s[0] / 100, y: s[1] / 100, z: s[2] / 100, lv: s[3], a: s[4] / 100, pose: s[5], car: s[6], dance: s[4] < 0 && !s[5] });
function heardFrom(o, s) { const t = ago(), l = o.buf[o.buf.length - 1]; if (l && t - l.t > 320) o.buf.push({ ...l, t: t - 160 }); o.buf.push({ t, ...unpack(s) }); if (o.buf.length > 24) o.buf.splice(0, o.buf.length - 24); }
function stepLive(dt) {
  if (!LIVE.fig) return; sendLive(); LIVE.hand = Math.max(0, (LIVE.hand || 0) - dt); if (!LIVE.url) return; const F = LIVE.fig, some = LIVE.others.size > 0; for (const p of LIVE.cars) for (const m of p) m.count = 0; if (!some) { if (F.was && !ME.k) F.flush(); return; }
  const at = ago() - LAG, eye = started && !PL.car ? { x: PL.x, y: PL.y + 1.6, z: PL.z } : cam.position, tall = 2 * Math.tan(cam.fov * Math.PI / 360) / innerHeight;
  for (const o of LIVE.others.values()) {                             // a third of a second behind, so their steps join up smoothly
    while (o.buf.length > 1 && o.buf[1].t <= at) o.buf.shift(); const p = o.buf[0], q = o.buf[1], x0 = o.x, z0 = o.z, i = o.i; let u = q && at > p.t ? (at - p.t) / (q.t - p.t) : 0; if (q && Math.hypot(q.x - p.x, q.z - p.z) > 9) u = u < 1 ? 0 : 1; const w = q && u > .5 ? q : p; o.x = p.x; o.y = p.y; o.z = p.z; o.a = p.a;
    if (q && u) { o.x += (q.x - p.x) * u; o.y += (q.y - p.y) * u; o.z += (q.z - p.z) * u; o.a += Math.atan2(Math.sin(q.a - p.a), Math.cos(q.a - p.a)) * u; } o.lv = w.lv; o.pose = w.pose; o.car = w.car; o.dance = w.dance;
    const step = Math.hypot(o.x - x0, o.z - z0), v = dt && step < 3 ? step / dt : 0; o.sp += (v - o.sp) * Math.min(1, dt * 10); o.wave = Math.max(0, o.wave - dt); o.up = Math.max(0, (o.up || 0) - dt); const hi = o.up && !FLUTE.has(foodOf(o)) ? 1.2083 : o.wave, on = o.pose === 6 && hostOf(o); let top = 2.02; if (inBalloon(o)) rideWith(o, dt); else o.bal = null; if (onRide(o)) seatWith(o); if (o.pose === 5) rideOf(o); else if (o.m) offMachine(o);
    if (o.pose === 2) { F.hide(i); const t = Math.min(2, Math.floor(o.car / 20)), pr = LIVE.cars[t], P = carPose(o.x, o.z, o.a), n = pr[0].count, col = new THREE.Color(CARCOL[o.car % 20] || CARCOL[0]); for (const m of pr) { m.setMatrixAt(n, P); m.count = n + 1; m.instanceMatrix.needsUpdate = true; } pr[0].setColorAt(n, col); pr[0].instanceColor.needsUpdate = true; pr[1].setColorAt(n, new THREE.Color('#fff')); pr[1].instanceColor.needsUpdate = true; top = t ? 2.2 : 1.8; }
    else if (o.pose === 5) { F.sit(i, o.x - Math.sin(o.a) * .13, o.lv * H1 + BUFF.seat, o.z - Math.cos(o.a) * .13, o.a, hi); top = 1.95; }
    else if (o.pose === 6) { const h = on || o, [x, z] = on ? onBack(h) : [o.x, o.z]; F.stand(i, x, h.lv * H1 + .25, z, h.a, 0, hi, true); if (on) { o.x = x; o.z = z; o.a = h.a; } top = 2.27; }
    else if (o.bal) F.stand(i, o.x, o.y, o.z, o.a, 0, hi);
    else if (o.pose) { F.sit(i, o.x, o.y + (o.pose === 3 ? .1 : 0), o.z, o.a, hi); top = 1.6; }
    else { o.ph += dt * Math.min(o.sp, 5) * 3.1; const sw = offFloor(o.lv, o.x, o.y, o.z) ? .5 : Math.sin(o.ph) * .55 * Math.min(1, o.sp / 1.3); F.who[i].five = fiveOf(o); if (!danceOther(F, o, sw, hi, dt)) F.stand(i, o.x, o.y - Math.abs(sw) * .03, o.z, o.a, sw, hi); }
    if (o.wave && o.pose !== 2 && Math.min(o.wave * 4, (2.4 - o.wave) * 5) > .5) top = 2.2;
    const d = Math.hypot(o.x - eye.x, o.y + 1.6 - eye.y, o.z - eye.z), k = Math.max(.17, Math.min(1.5, 24 * tall * d)), g = o.tag; g.visible = d < 60 && started && POL.back !== o.id; g.position.set(o.x, o.y + top * (o.pose === 2 ? 1 : o.h), o.z); g.scale.set(k * g.userData.a, k, 1); g.material.opacity = Math.max(0, Math.min(1, (60 - d) / 15));
  }
  F.flush();
}

// ---- the label, the map and the list of who is here -----------------------------------------------------------
const placeOf = o => o.lv === 2 ? outName(o.x, o.z) : o.lv === 3 ? 'Toys R Us, ' + toySpot(o.x, o.z).replace(/^[A-Z]/, c => c.toLowerCase()) : (ZONES[zone[o.lv][gi(o.x, o.z)]] || 'Sunland Park Mall') + ', ' + (o.lv ? 'upper' : 'lower');
const doingOf = o => leads(o) ? 'Walking' + (companyOf(o) >= 0 ? ' with ' + WALKERS[companyOf(o)].n : '') : o.pose < 2 && o.car >= 200000 ? 'Walking' + [...LIVE.others.values()].filter(q => follows(o, q.id)).map(q => ' with ' + q.n)[0] || '' : towing(o) >= 0 && apart() ? 'Helping the lost couple' : inBalloon(o) ? 'Up in a balloon' : onRide(o) ? 'On ' + theRide(rideOfOther(o)) : o.dance ? 'Dancing' : o.pose === 5 ? 'Polishing' : o.pose === 6 ? 'Riding along' : o.pose === 2 ? 'Driving' : PACK.on && o.lv === 1 && !o.pose && o.sp > .8 && WALKERS.some(w => { const q = PACK.S - w.at[0]; if (q < 0 || q > PACK.len) return false; const [x, z] = lapAt(q); return Math.hypot(x - o.x, z - o.z) < 3.4; }) ? 'Walking laps' : '', whereabouts = o => (doingOf(o) ? doingOf(o) + ', ' : '') + (doingOf(o) ? placeOf(o).replace(/, (upper|lower)$/, '') : placeOf(o));      // what they are up to, and where
function liveLabel() {
  if (!LIVE.url) return; const n = LIVE.others.size + LIVE.wait.size, e = $('live'); e.dataset.mode = LIVE.mode; e.textContent = { off: '', join: 'Joining…', lost: 'Reconnecting…', away: 'Walk to rejoin', here: (LIVE.room ? 'Private mall · ' : '') + (n ? n + 1 + ' here' : LIVE.room ? 'just you' : 'Just you here') }[LIVE.mode]; $('bwave').hidden = false; if ($('sheet').classList.contains('on')) { drawPeople(); drawMap(); drawPals(); }
}
function drawLive(g, k) {                      // dots on the map
  if (!LIVE.url) return; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; for (const o of LIVE.others.values()) if (Math.min(2, o.lv) === mapLv) { const r = 5.2 / k; g.fillStyle = '#fff'; g.beginPath(); g.arc(o.x, o.z, r * 1.3, 0, 7); g.fill(); g.fillStyle = SHIRTS[o.c][1]; g.strokeStyle = '#3b241a'; g.lineWidth = 1 / k; g.beginPath(); g.arc(o.x, o.z, r, 0, 7); g.fill(); g.stroke(); g.font = `600 ${Math.max(8.4, 11 / k)}px ${UI}`; g.lineWidth = 3 / k; g.lineJoin = 'round'; g.strokeStyle = 'rgba(253,247,240,.92)'; g.strokeText(o.n, o.x, o.z - r * 1.9); g.fillStyle = '#3b241a'; g.fillText(o.n, o.x, o.z - r * 1.9); }
}
function drawPeople() {
  if (!LIVE.url) return; const L = $('people'), here = LIVE.mode === 'here', row = (n, w, f) => { const b = document.createElement(f ? 'button' : 'div'), i = document.createElement('i'); b.className = 'row'; b.textContent = n; i.textContent = w; b.append(i); if (f) { b.onclick = f; b.dataset.raw = ''; } L.append(b); }; $('crew').hidden = false; L.textContent = '';
  $('crowdn').textContent = here ? LIVE.others.size + LIVE.wait.size + 1 : ''; $('crewnote').textContent = here ? (LIVE.room ? 'Private mall. Only people with your link can walk in.' : 'The public mall. Anyone on this site can walk in.') + (LIVE.others.size ? ' Tap a name to go to them.' : '') : { off: 'You are walking alone.', join: 'Joining the shared mall…', lost: 'The shared mall is out of reach. Still trying.', away: 'You left the shared mall after standing still. Walk to rejoin.' }[LIVE.mode];
  if (here) { row(LIVE.name + ' (you)', placeOf(PL)); for (const o of [...LIVE.others.values()].sort((a, b) => a.n.localeCompare(b.n))) row(o.n, whereabouts(o), () => goToPerson(o)); }
  $('invite').hidden = !here; $('private').textContent = LIVE.on ? LIVE.room ? 'Go to the public mall' : 'Start a private mall' : 'Join the shared mall'; $('alone2').hidden = !LIVE.on; $('linkbox').hidden = true;
}
function goToPerson(o) {
  if (inBalloon(o)) { goToBalloon(); toast(o.n + ' is up in a balloon. Take the next one'); return; }
  if (onRide(o)) { goToFair(); toast(o.n + ' is on ' + theRide(rideOfOther(o))); return; }
  const lv = o.lv, old = PL.lv; PL.lv = lv; let spot = null; for (const r of [1.7, 2.3, 3, 4, 5.5, 7]) { for (let i = 0; i < 16 && !spot; i++) { const a = o.a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .39, x = o.x + Math.sin(a) * r, z = o.z + Math.cos(a) * r; if (!roomFor(x, z)) continue; let ok = true; if (!o.pose && r < 5) for (let q = .5; q < r; q += .3) if (!canStand(lv, o.x + Math.sin(a) * q, o.z + Math.cos(a) * q)) ok = false; if (ok) spot = [x, z]; } if (spot) break; } PL.lv = old;
  if (!spot) { toast("Can't get to " + o.n + ' right now'); return; } stopFun(); leaveCar(); PL.ride = PL.seat = PL.train = PL.toy = null; PL.lv = lv; [PL.x, PL.z] = spot; PL.y = floorY(lv, PL.x, PL.z); PL.yaw = Math.atan2(PL.x - o.x, PL.z - o.z); PL.pitch = 0; PL.vx = PL.vz = 0; PL.cool = 1; sheet(false);
}
const linkHere = () => location.origin + location.pathname + (LIVE.room ? '?mall=' + LIVE.room : '');
function moveMall(room) { hangUp(); forget(); LIVE.room = room; try { history.replaceState(null, '', room ? '?mall=' + room : location.pathname); } catch (e) { } LIVE.mode = 'join'; LIVE.key = randomWord(32); LIVE.on = false; liveStart(); liveLabel(); }
async function invite() {
  const url = linkHere(), show = () => { $('linkbox').hidden = false; $('linkbox').value = url; $('linkbox').focus(); $('linkbox').select(); };
  if (TOUCH && navigator.share) { try { await navigator.share({ title: 'Sunland Park Mall, 2003', text: say2('Come walk around the mall with me'), url }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (e) { show(); }
}

// ---- the way in ---------------------------------------------------------------------------------------------------
function liveDoors() {                         // name and shirt on the title page
  if (!LIVE.url) return; LIVE.room = roomIn(); LIVE.name = keep.get('spm-name') || '';
  document.body.classList.add('shared'); $('name').value = LIVE.name; $('name').onblur = () => scrollTo(0, 0); if (LIVE.room) $('intro').textContent = 'You were invited to a private mall. Only people with this link are inside.';
  $('alone').onclick = () => enter(true); $('live').onclick = () => { sheet(true); $('crew').scrollIntoView(); }; $('invite').onclick = invite; $('alone2').onclick = () => { liveStop(); drawPeople(); drawMap(); }; $('private').onclick = () => { if (!LIVE.on) liveStart(); else if (LIVE.room) moveMall(''); else { moveMall(randomWord(10)); invite(); } drawPeople(); };
  document.addEventListener('visibilitychange', () => { clearTimeout(LIVE.timers.hide); if (!LIVE.on) return; if (document.hidden) LIVE.timers.hide = setTimeout(() => { hangUp(); clearTimeout(LIVE.timers.dial); forget(); LIVE.mode = 'join'; }, 60000); else if (LIVE.mode !== 'away' && (!LIVE.ws || LIVE.ws.readyState > 1)) { LIVE.ws = null; LIVE.tries = 0; dial(); } }); addEventListener('pagehide', () => { if (LIVE.on) { hangUp(); LIVE.mode = 'join'; } }); addEventListener('pageshow', e => { if (e.persisted && LIVE.on) dial(); }); addEventListener('online', () => { if (LIVE.on && !LIVE.ws && LIVE.mode === 'lost') dial(); });
}
function liveEnter(alone) { if (!LIVE.url) return; LIVE.name = $('name').value.trim(); keep.set('spm-name', LIVE.name); $('name').blur(); if (!alone) liveStart(); }
