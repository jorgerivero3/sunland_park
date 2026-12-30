// What plays on Screen 1: The Sidewalk Artist (2023), by David Velez and Brandon Rivera, about a man who leaves his mark in wet concrete.
// It is their film. Nothing of it is kept here: it plays in their own Vimeo player, and only for whoever is in that theater. If they take it down or turn embedding off, it stops playing here too.
// It is one showing, around the clock: the mall's shared time says which moment is on, so everybody in the room sees the same one, and from the end it goes straight back to the beginning.
const SHORT = { id: 877473729, i: 0, from: 37, n: 'The Sidewalk Artist', by: 'David Velez and Brandon Rivera', home: 'https://player.vimeo.com', q: 360, len: 0, box: null, on: false, at: 0, w: 0, h: 0, hole: null };      // from: the second of the video where the film itself begins; q: how many lines of picture to ask for, since left to itself the player may pick 4K; len: how long the film is, once the player has said, kept for the next visit; box: the player; on: its picture is up
const shortOn = r => SHORT.on && (!r || r.i === SHORT.i), shortIn = () => started && !!CINEMA.at && CINEMA.at.i === SHORT.i, shortSat = () => !!PL.seat && !!PL.seat.cine && PL.seat.cine.i === SHORT.i;
const shortNow = () => SHORT.from + (SHORT.len ? (Date.now() + DAY.off) / 1000 % SHORT.len : 0);      // the moment that is on
const askShort = (f, method, value) => f.contentWindow && f.contentWindow.postMessage(value === undefined ? { method } : { method, value }, SHORT.home);
function loadShort() {
  SHORT.len = SHORT.len || +keep.get('spm-short') || 0;
  const f = document.createElement('iframe'); f.id = 'short'; f.title = SHORT.n + ', a short film by ' + SHORT.by; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.lead = 1; f.gap = 20000; f.from = shortNow(); f.sought = 0;
  f.src = SHORT.home + '/video/' + SHORT.id + '?quality=' + SHORT.q + 'p&dnt=1&playsinline=1&title=0&byline=0&portrait=0#t=' + Math.floor(f.from) + 's'; f.style.visibility = 'hidden'; const S = CINE[SHORT.i].screen; SHORT.w = Math.max(360, Math.min(640, innerWidth)); SHORT.h = Math.round(SHORT.w * S.h / S.w); f.style.width = SHORT.w + 'px'; f.style.height = SHORT.h + 'px';      // one size for good: the player picks its quality by it, and would load anew at each change
  $('view').after(f); return SHORT.box = f;
}
function dropShort() { if (SHORT.box) SHORT.box.remove(); SHORT.box = null; SHORT.on = false; }
function seekShort(f) { f.sought = Date.now(); askShort(f, 'setCurrentTime', Math.min(shortNow() + f.lead, SHORT.from + SHORT.len)); }
function rollShort(f) { const off = f.fresh === undefined ? Math.abs(shortNow() - f.from) : 99; f.fresh = 0; f.rolling = 1; f.runs = 0; f.first = 0; f.gap = 20000; if (off > 6) seekShort(f); if (!f.heard) { askShort(f, 'setVolume', 1); askShort(f, 'setMuted', false); } askShort(f, 'play'); }
function sitShort() {                           // sound is only allowed in answer to a tap, so if it runs silent, the tap that sits you down asks again
  const f = SHORT.box; if (document.pointerLockElement) document.exitPointerLock(); if (!f || !f.ready) return; if (f.runs && f.heard) return;
  askShort(f, 'setVolume', 1); askShort(f, 'setMuted', false); askShort(f, 'play'); f.asks = 1;
  setTimeout(() => { if (SHORT.box !== f || !shortSat()) return; if (!f.runs) { f.tap = 1; toast('Tap play on the picture'); return; } for (const q of ['getPaused', 'getMuted']) askShort(f, q); }, 1200);
}
addEventListener('message', e => {              // the player says when it is ready, how long the film is and how far along
  const f = SHORT.box; if (!f || e.origin !== SHORT.home || e.source !== f.contentWindow) return; let d = e.data; if (typeof d === 'string') try { d = JSON.parse(d); } catch (_) { return; } if (!d) return;
  if (d.event === 'ready' && !f.ready) { f.ready = 1; for (const q of ['timeupdate', 'ended', 'pause', 'seeked', 'volumechange']) askShort(f, 'addEventListener', q); askShort(f, 'getDuration'); askShort(f, 'getQualities'); }
  else if (d.method === 'getQualities' && Array.isArray(d.value)) { const q = d.value.filter(v => v && parseInt(v.id) >= SHORT.q).sort((a, b) => parseInt(a.id) - parseInt(b.id))[0]; if (q && !q.active) askShort(f, 'setQuality', q.id); }      // in case the address was not enough; if the player won't have it, it goes on as it was
  else if (d.method === 'getDuration' && d.value > SHORT.from + 30) keep.set('spm-short', SHORT.len = Math.floor(d.value - .5) - SHORT.from);      // whole seconds, so that everybody counts the same, and never quite to the end, where the player would put up its own closing screen
  else if (d.event === 'timeupdate' && d.data && d.data.seconds >= 0 && f.rolling && SHORT.len) {
    const now = Date.now(), far = shortNow() - d.data.seconds; if (!f.first) { f.first = now; askShort(f, 'getMuted'); askShort(f, 'getQualities'); }
    if (!f.runs && (Math.abs(far) < 8 || now - f.first > 5000)) { f.runs = 1; if (f.tap) askShort(f, 'getMuted'); }      // up on the wall once it is at the right moment
    // Every jump empties what the player has loaded, so on a slow connection chasing the clock would only make it stop more. A few seconds behind is let be; further behind, it jumps once and then waits longer each time. Only the loop, or coming back to the page, moves it at once
    const since = now - Math.max(f.sought, f.first); if (Math.abs(far) > 30 ? since > 5000 || !f.sought : Math.abs(far) > 7 && since > f.gap) { if (Math.abs(far) <= 30) { f.gap = Math.min(240000, f.gap * 2); f.lead = Math.min(4, f.lead + 1); } seekShort(f); }
  } else if (d.event === 'ended' && f.rolling) { seekShort(f); askShort(f, 'play'); }
  else if (d.event === 'volumechange') askShort(f, 'getMuted');
  else if (d.method === 'getMuted') { f.heard = d.value === false; if (f.heard && f.runs && f.tap) { f.tap = 0; if (document.activeElement === f) { f.blur(); focus(); } } if (f.asks && !f.heard && shortSat()) { f.tap = 1; toast('Tap the speaker on the picture for sound'); } f.asks = 0; }
  else if (d.event === 'pause' && f.rolling && !f.asks && !document.hidden) setTimeout(() => { if (SHORT.box === f && f.rolling && !f.asks) askShort(f, 'play'); }, 400);      // nobody stops the show, or skips in it
  else if (d.event === 'seeked' && f.tap && f.rolling && d.data && Math.abs(shortNow() - d.data.seconds) > 3 && Date.now() - f.sought > 1500) seekShort(f);
  else if (d.method === 'getPaused' && d.value === true && f.asks && f.rolling) { askShort(f, 'setMuted', true); askShort(f, 'play'); }      // refused the sound and stopped: better silent than still
});
function overScreen(w, h, a, b, d) {            // the CSS matrix that lays a w by h box over a flat picture, from where its top left, top right and bottom left corners are before they are divided by depth
  const s = v => [(v.x + v.w) / 2 * innerWidth, (v.w - v.y) / 2 * innerHeight, 0, v.w], A = s(a), B = s(b), D = s(d), k = Math.max(...A.map(Math.abs), 1e-6), n = v => +(v / k).toPrecision(9);
  return `matrix3d(${[...A.map((v, i) => n((B[i] - v) / w)), ...A.map((v, i) => n((D[i] - v) / h)), 0, 0, 1, 0, ...A.map(n)].join()})`;
}
function stepShort() {                          // before each frame: the player lies behind the game's picture, seen through a hole the size of the screen, so people and seats are in front of it and its buttons are out of reach. It comes to the front only while a seated visitor has to tap it for sound
  const near = started && PL.lv === 1 && !PL.car && PL.x > 43 && PL.x < 84 && PL.z > 12 && PL.z < 46, r = CINE[SHORT.i], here = shortIn(), sat = here && shortSat(); let f = SHORT.box;
  if (!near) { if (f) dropShort(); } else if (!f && (here || Math.hypot(PL.x - r.F.P(r.w / 2, 0)[0], PL.z - r.F.P(r.w / 2, 0)[1]) < 9)) f = loadShort();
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
function solidView() {                          // the picture is see-through nowhere but at that hole, which only the theater has: everywhere else, close whatever some material left open
  if (SHORT.on) return; const g = R3.getContext(); R3.state.buffers.color.setClear(0, 0, 0, 1, false); g.colorMask(false, false, false, true); g.clear(g.COLOR_BUFFER_BIT); g.colorMask(true, true, true, true);
}
function shortCard(g) { g.fillStyle = '#000'; g.fillRect(0, 0, MW, MH + MC); }      // what lies under the player
