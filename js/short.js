// What plays on Screen 1: The Sidewalk Artist (2023), by David Velez and Brandon Rivera, about a man who leaves his mark in wet concrete.
// It is their film. Nothing of it is kept here: it plays in their own Vimeo player, and only for whoever is in that theater. If they take it down or turn embedding off, it stops playing here too.
// It is one showing, around the clock: the mall's shared time says which moment is on, so everybody in the room sees the same one, and from the end it goes straight back to the beginning.
const SHORT = { id: 877473729, i: 0, from: 37, n: 'The Sidewalk Artist', by: 'David Velez and Brandon Rivera', home: 'https://player.vimeo.com', q: 240, len: 0, box: null, on: false, at: 0, w: 0, h: 0, hole: null, sign: null };      // from: the second of the video where the film itself begins; q: how many lines of picture to ask for, the fewest that Vimeo makes, since left to itself the player may pick 4K; len: how long the film is, once the player has said, kept for the next visit; box: the player; on: its picture is up
const shortOn = r => SHORT.on && (!r || r.i === SHORT.i), shortIn = () => started && !!CINEMA.at && CINEMA.at.i === SHORT.i, shortSat = () => !!PL.seat && !!PL.seat.cine && PL.seat.cine.i === SHORT.i;
const shortNow = () => SHORT.from + (SHORT.len ? (Date.now() + DAY.off) / 1000 % SHORT.len : 0);      // the moment that is on
const askShort = (f, method, value) => f.contentWindow && f.contentWindow.postMessage(value === undefined ? { method } : { method, value }, SHORT.home);
function loadShort() {
  const f = document.createElement('iframe'); f.id = 'short'; f.title = SHORT.n + ', a short film by ' + SHORT.by; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.lead = 1; f.gap = 20000; f.from = shortNow(); f.sought = 0;
  f.src = SHORT.home + '/video/' + SHORT.id + '?quality=' + (+keep.get('spm-short-q') || SHORT.q) + 'p&dnt=1&playsinline=1&title=0&byline=0&portrait=0#t=' + Math.floor(f.from) + 's'; f.style.visibility = 'hidden'; const S = CINE[SHORT.i].screen; SHORT.w = Math.max(360, Math.min(426, innerWidth)); SHORT.h = Math.round(SHORT.w * S.h / S.w); f.style.width = SHORT.w + 'px'; f.style.height = SHORT.h + 'px';      // one size for good: the player picks its quality by it, and would load anew at each change
  $('view').after(f); return SHORT.box = f;
}
function dropShort() { if (SHORT.box) SHORT.box.remove(); SHORT.box = null; SHORT.on = false; }
function seekShort(f) { f.sought = Date.now(); askShort(f, 'setCurrentTime', Math.min(shortNow() + f.lead, SHORT.from + SHORT.len)); }
function rollShort(f) { const off = f.fresh === undefined ? Math.abs(shortNow() - f.from) : 99; f.fresh = 0; f.rolling = 1; f.runs = 0; f.first = 0; f.gap = 20000; if (off > 6) seekShort(f); if (!f.heard) { askShort(f, 'setVolume', 1); askShort(f, 'setMuted', false); } askShort(f, 'play'); }
function sitShort() {                           // sound is only allowed in answer to a tap, so if it runs silent, the tap that sits you down asks again. If that is refused too, it plays silent, with its own buttons within reach and no message about it
  const f = SHORT.box; if (document.pointerLockElement) document.exitPointerLock(); if (!f || !f.ready) return; if (f.runs && f.heard) return;
  askShort(f, 'setVolume', 1); askShort(f, 'setMuted', false); askShort(f, 'play'); f.asks = 1;
  setTimeout(() => { if (SHORT.box !== f || !shortSat()) return; if (!f.runs) f.asks = 1; askShort(f, 'getPaused'); if (f.runs) askShort(f, 'getMuted'); }, 1200);
  setTimeout(() => { if (SHORT.box === f && shortSat() && !f.runs) f.tap = 1; }, 5000);      // some phones let nothing start by itself, not even silent: then its own play button comes within reach
}
addEventListener('message', e => {              // the player says when it is ready, how long the film is and how far along
  const f = SHORT.box; if (!f || e.origin !== SHORT.home || e.source !== f.contentWindow) return; let d = e.data; if (typeof d === 'string') try { d = JSON.parse(d); } catch (_) { return; } if (!d) return; f.said = Date.now();
  if (d.event === 'ready' && !f.ready) { f.ready = 1; for (const q of ['timeupdate', 'ended', 'pause', 'seeked', 'volumechange']) askShort(f, 'addEventListener', q); askShort(f, 'getDuration'); askShort(f, 'getQualities'); }
  else if (d.method === 'getQualities' && Array.isArray(d.value)) { const q = d.value.filter(v => v && parseInt(v.id) > 0).sort((a, b) => parseInt(a.id) - parseInt(b.id))[0]; if (q) { keep.set('spm-short-q', parseInt(q.id)); if (!q.active) askShort(f, 'setQuality', q.id); } }      // the smallest it has, in case the address was not enough; kept for the next visit, since an address that names a size the film lacks is ignored
  else if (d.method === 'getDuration' && d.value > SHORT.from + 30) keep.set('spm-short', SHORT.len = Math.floor(d.value - .5) - SHORT.from);      // whole seconds, so that everybody counts the same, and never quite to the end, where the player would put up its own closing screen
  else if (d.event === 'timeupdate' && d.data && d.data.seconds >= 0 && f.rolling && SHORT.len) {
    const now = Date.now(), far = shortNow() - d.data.seconds; f.far = far; f.told = now; if (!f.first) { f.first = now; askShort(f, 'getMuted'); askShort(f, 'getQualities'); }
    if (!f.runs && (Math.abs(far) < 8 || now - f.first > 5000)) { f.runs = 1; if (f.tap) askShort(f, 'getMuted'); }      // up on the wall once it is at the right moment
    // Every jump empties what the player has loaded, so on a slow connection chasing the clock would only make it stop more. A few seconds behind is let be; further behind, it jumps once and then waits longer each time. Only the loop, or coming back to the page, moves it at once
    const since = now - Math.max(f.sought, f.first); if (Math.abs(far) > 30 ? since > 5000 || !f.sought : Math.abs(far) > 7 && since > f.gap) { if (Math.abs(far) <= 30) { f.gap = Math.min(240000, f.gap * 2); f.lead = Math.min(4, f.lead + 1); } seekShort(f); }
  } else if (d.event === 'ended' && f.rolling) { seekShort(f); askShort(f, 'play'); }
  else if (d.event === 'volumechange') askShort(f, 'getMuted');
  else if (d.method === 'getMuted') { f.heard = d.value === false; if (f.heard && f.runs && f.tap) { f.tap = 0; if (document.activeElement === f) { f.blur(); focus(); } } if (f.asks && !f.heard && shortSat()) f.tap = 1; f.asks = 0; }
  else if (d.event === 'pause' && f.rolling && !f.asks && !document.hidden) setTimeout(() => { if (SHORT.box === f && f.rolling && !f.asks) askShort(f, 'play'); }, 400);      // nobody stops the show, or skips in it
  else if (d.event === 'seeked' && f.tap && f.rolling && d.data && Math.abs(shortNow() - d.data.seconds) > 3 && Date.now() - f.sought > 1500) seekShort(f);
  else if (d.method === 'getPaused' && d.value === true && f.asks && f.rolling) { askShort(f, 'setMuted', true); askShort(f, 'play'); }      // refused the sound and stopped: better silent than still
});
function backShort() {                          // back at the page after leaving it. Phones stop the film meanwhile and computers may let it lag, so it goes to the moment that is on now; if it kept up by itself, it is left alone
  const f = SHORT.box, t = Date.now(); if (document.hidden || !f || !f.ready || !f.rolling || !SHORT.len) return; if (t - f.told < 1500 && Math.abs(f.far) < 2.5) return;
  rollShort(f); f.back = t; const mine = () => SHORT.box === f && f.back === t && f.rolling && !document.hidden;
  setTimeout(() => { if (mine()) { f.asks = 1; askShort(f, 'getPaused'); } }, 1200); setTimeout(() => { if (mine()) askShort(f, 'getMuted'); }, 2000);      // it may start again only without sound, as when sitting down
  setTimeout(() => { if (!mine()) return; if (f.said < t) dropShort(); else if (!f.runs && shortSat()) f.tap = 1; }, 5000);      // not a word from it: the browser has thrown it out, so load it anew
}
document.addEventListener('visibilitychange', backShort);
function overScreen(w, h, a, b, d) {            // the CSS matrix that lays a w by h box over a flat picture, from where its top left, top right and bottom left corners are before they are divided by depth
  const s = v => [(v.x + v.w) / 2 * innerWidth, (v.w - v.y) / 2 * innerHeight, 0, v.w], A = s(a), B = s(b), D = s(d), k = Math.max(...A.map(Math.abs), 1e-6), n = v => +(v / k).toPrecision(9);
  return `matrix3d(${[...A.map((v, i) => n((B[i] - v) / w)), ...A.map((v, i) => n((D[i] - v) / h)), 0, 0, 1, 0, ...A.map(n)].join()})`;
}
function stepShort() {                          // before each frame: the player lies behind the game's picture, seen through a hole the size of the screen, so people and seats are in front of it and its buttons are out of reach. It comes to the front only while a seated visitor has to tap it for sound
  if (!SHORT.read) { SHORT.read = 1; SHORT.len = +keep.get('spm-short') || 0; } stepSign();
  const near = started && PL.lv === 1 && !PL.car && PL.x > 43 && PL.x < 84 && PL.z > 12 && PL.z < 46, r = CINE[SHORT.i], here = shortIn(), sat = here && shortSat(); let f = SHORT.box;
  if (!near) { if (f) dropShort(); } else if (!f && (here || Math.hypot(PL.x - r.F.P(r.door, 0)[0], PL.z - r.F.P(r.door, 0)[1]) < (SHORT.len ? 9 : 14))) f = loadShort();
  if (f && f.ready && SHORT.len) { if (here && !f.rolling) { rollShort(f); SHORT.at = Date.now(); } else if (!here && f.rolling) { f.rolling = f.runs = f.tap = 0; askShort(f, 'pause'); } if (f.sat && !sat) { f.tap = 0; if (document.activeElement === f) { f.blur(); focus(); } Object.keys(keys).forEach(k => { keys[k] = false; }); askShort(f, 'play'); } f.sat = sat; }
  let up = !!f && here && !!f.ready && !!(f.runs || f.tap); if (up) {
    const S = r.screen, m = r.w / 2, P = [[-1, S.y + S.h], [1, S.y + S.h], [-1, S.y]].map(([g, y]) => { const [x, z] = r.F.P(m + g * S.w / 2, S.d - .04); return new THREE.Vector4(x, y, z, 1).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix); }), w = P.map(p => p.w); w.push(w[1] + w[2] - w[0]);
    if (w.every(v => v < .1)) up = false; else {
      f.style.transform = overScreen(SHORT.w, SHORT.h, P[0], P[1], P[2]); f.style.zIndex = f.tap ? 'auto' : -1;
    }
  }
  if (f) f.style.visibility = up ? 'visible' : 'hidden'; SHORT.on = !!f && here && !!f.ready && !!(f.runs || f.tap);
  if (r.shot) { SHORT.hole = SHORT.hole || new THREE.MeshBasicMaterial({ color: 0, opacity: 0, transparent: true, blending: THREE.NoBlending, side: THREE.DoubleSide, toneMapped: false }); r.shot.material = up ? SHORT.hole : r.shot.pic; }
}
// The countdown by the door: how long until the film starts over, and how far along it is, by the same clock as the showing. Until the player has said how long the film is, it shows no time
function shortSpot() { const y = H1 + 1.3; return [amcEnd(), 2.05, 3.15, y, y + .8]; }      // on the lobby's back wall, beside the door of Screen 1 and in sight from the way in
function stepSign() {
  let s = SHORT.sign; const on = started ? PL.lv === 1 && PL.x > 42 && PL.x < 84 && PL.z > 30 && PL.z < 60 : false; if (!on) { if (s) s.visible = false; return; }
  if (!s) {
    const [c, g] = canvas(550, 400), T = new THREE.CanvasTexture(c), [F, u, v, a, b] = shortSpot(), p = F.P(u, -.105), q = F.P(v, -.105), e = new THREE.BufferGeometry(); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4;
    e.setAttribute('position', new THREE.Float32BufferAttribute([p[0], a, p[1], q[0], a, q[1], q[0], b, q[1], p[0], a, p[1], q[0], b, q[1], p[0], b, p[1]], 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
    s = SHORT.sign = new THREE.Mesh(e, new THREE.MeshBasicMaterial({ map: T, side: THREE.DoubleSide, toneMapped: false })); s.matrixAutoUpdate = false; s.g = g; scene.add(s);
  }
  s.visible = true; const at = Math.floor(shortNow() - SHORT.from), left = SHORT.len - at, key = SHORT.len ? at : -1; if (key === s.key) return; s.key = key; drawSign(s.g, at, left); s.material.map.needsUpdate = true;
}
function drawSign(g, at, left) {
  const N = SHORT.len, fresh = N && at < 10, t = (s, y, px, c, w = 700) => { g.font = `${w} ${px}px ${SANS}`; const k = g.measureText(s).width; if (k > 500) g.font = `${w} ${px * 500 / k}px ${SANS}`; g.fillStyle = c; g.fillText(s, 275, y); };
  g.fillStyle = '#160d0e'; g.fillRect(0, 0, 550, 400); g.textAlign = 'center'; g.textBaseline = 'middle'; t(fresh ? SHORT.n : N ? 'Next showing in' : 'Now showing', 58, 46, '#f3ead6');
  g.shadowColor = '#ff8a1a'; g.shadowBlur = 22; if (fresh) t('Starting now', 185, 84, '#ffb43a', 800); else if (N) t(Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'), 185, 168, '#ffb43a', 800); else t(SHORT.n, 185, 60, '#ffb43a', 800); g.shadowBlur = 0; if (!N) return;
  g.fillStyle = '#4a3420'; g.fillRect(40, 292, 470, 16); g.fillStyle = '#ffb43a'; g.fillRect(40, 292, Math.max(4, 470 * at / N), 16); t(`Minute ${Math.floor(at / 60) + 1} of ${Math.ceil(N / 60)}`, 348, 38, '#d8c6a4', 600);
}
function solidView() {                          // the picture is see-through nowhere but at that hole, which only the theater has: everywhere else, close whatever some material left open
  if (SHORT.on) return; const g = R3.getContext(); R3.state.buffers.color.setClear(0, 0, 0, 1, false); g.colorMask(false, false, false, true); g.clear(g.COLOR_BUFFER_BIT); g.colorMask(true, true, true, true);
}
function shortCard(g) { g.fillStyle = '#000'; g.fillRect(0, 0, MW, MH + MC); }      // what lies under the player
