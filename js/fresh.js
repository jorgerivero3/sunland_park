// New versions. When the page names a version address, an open page keeps asking it. Once a newer mall is live the page refreshes itself
// at a quiet moment and puts you back where you stood, in the same mall, under the same name. Without the address none of this runs.
const FRESH = { url: document.querySelector('meta[name="version"]')?.content || '', v: '', next: '', every: 20000, since: 0, back: null, busy: false, going: false, off: 0 };
if (FRESH.url) {
  try { const b = JSON.parse(sessionStorage.getItem('spm-back')); sessionStorage.removeItem('spm-back'); if (b && Date.now() - b.t < 180000) FRESH.back = b; } catch (e) { }
  if (FRESH.back?.in) { document.getElementById('go').textContent = 'Updating the mall…'; for (const i of ['who', 'alone', 'fine']) document.getElementById(i).style.display = 'none'; }
  askVersion(); setInterval(() => { if (!document.hidden) askVersion(); }, FRESH.every); setInterval(freshen, 500); document.addEventListener('visibilitychange', () => { if (!document.hidden) askVersion(); }); addEventListener('online', askVersion);
}
async function askVersion() {
  if (FRESH.busy || FRESH.going) return; FRESH.busy = true;
  try { const t0 = Date.now(), r = await fetch(FRESH.url, { cache: 'no-store' }), t1 = Date.now(), d = Date.parse(r.headers.get('date') || ''), v = r.ok && (await r.json()).v; if (d && t1 - t0 < 3000) { const o = FRESH.lag = d + 500 - (t0 + t1) / 2; if (Math.abs(o - FRESH.off) > 20000) FRESH.off = Math.abs(o) > 20000 ? o : 0; if (typeof DAY !== 'undefined') DAY.off = FRESH.off; }      // the mall's day follows the server's clock, in case this device's is wrong
    if (v) { FRESH.v = FRESH.v || v; const n = v === FRESH.v ? '' : v; if (n && !FRESH.next) FRESH.since = Date.now(); FRESH.next = n; } } catch (e) { }
  FRESH.busy = false;
}
function quietNow() {                          // not while you type a name, read the menu, ride or drive, and not in mid-stride. Nobody holds it up for ever
  const s = (Date.now() - FRESH.since) / 1000; if (!started) return document.activeElement?.id !== 'name' && !NEWS.on || s > 90; if (shortOn() && Date.now() - SHORT.at < 1800000) return false; if (s > 180) return true;
  if (document.getElementById('sheet').classList.contains('on') || PL.car || PL.train === 'ride' || PL.toy || PL.ride || PL.watch || ME.on || DOING.on || DOING.busy || WITH.auto || WITH.lead) return false; return s > 20 || Math.hypot(PL.vx, PL.vz) < .05;
}
function freshen() {
  if (!FRESH.next || FRESH.going || document.hidden || (FRESH.back && Date.now() - FRESH.back.t < 60000)) return;      // never twice within a minute
  if (typeof R3 === 'undefined' || !R3 || document.getElementById('go').disabled) {      // still opening, or this version is broken: then the next one may be the cure
    if (performance.now() < 45000) return; FRESH.going = true; try { if (FRESH.back) sessionStorage.setItem('spm-back', JSON.stringify({ ...FRESH.back, t: Date.now() })); } catch (e) { } location.reload(); return;
  }
  if (!quietNow()) return;
  FRESH.going = true; if (started) toast('The mall was updated. Refreshing…');
  setTimeout(() => {
    const b = { t: Date.now(), in: started, x: PL.x, z: PL.z, lv: PL.lv, yaw: PL.yaw, pitch: PL.pitch, alone: !LIVE.on, quiet: !Sound.on, name: document.getElementById('name').value, shirt: LIVE.shirt, look: LIVE.look, gear: LIVE.gear, food: eating() ? [HANDS.it.food, HANDS.it.o, HANDS.it.from] : null, pal: WITH.who, go: WITH.auto };
    try { sessionStorage.setItem('spm-back', JSON.stringify(b)); } catch (e) { } location.reload();
  }, started ? 1500 : 0);
}
function comeBack() {                          // the mall is built: walk back in
  const b = FRESH.back; if (!b) return; if (b.name) document.getElementById('name').value = b.name; if (b.shirt >= 0) { LIVE.shirt = b.shirt; LIVE.look = b.look; LIVE.gear = gearNum({ ...gearOf(b.gear || 0), hold: 0 }); keepGear(); drawFaces(); drawWorn(); shades(); } if (!b.in) return;
  PL.lv = b.lv; let at = null; for (let r = 0; r <= 8 && !at; r += .5) for (let i = 0; i < 12 && !at; i++) { const x = b.x + Math.cos(i * .5236) * r, z = b.z + Math.sin(i * .5236) * r; if (roomFor(x, z)) at = [x, z]; }      // a wall may have moved
  if (!at) { PL.lv = START.lv; at = [START.x, START.z]; } Object.assign(PL, { x: at[0], z: at[1], y: floorY(PL.lv, at[0], at[1]), yaw: b.yaw, pitch: b.pitch || 0 });
  if (b.food) takeFood(...b.food); enter(b.alone); document.getElementById('hint').classList.remove('on'); toast('The mall was updated'); if (b.quiet) document.getElementById('bsnd').click(); if (b.pal >= 0 && b.pal !== null && b.pal < 8) { walkWith(b.pal, true); if (!b.go) WITH.auto = false; }
  const wake = () => { Sound.start(); for (const e of ['pointerup', 'touchend', 'keydown']) removeEventListener(e, wake); }; for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, wake);      // browsers keep sound off until the next tap or key
}
