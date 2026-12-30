// What plays on Screen 1: The Sidewalk Artist (2023), by David Velez and Brandon Rivera, about a man who leaves his mark in wet concrete.
// It is their film. Nothing of it is kept here: it plays in their own Vimeo player, and only for whoever is in that theater. If they take it down or turn embedding off, it stops playing here too.
// It is one showing, around the clock: the mall's shared time says which moment is on, so everybody in the room sees the same one, and from the end it goes straight back to the beginning.
const SHORT = { id: 877473729, i: 0, from: 37, n: 'The Sidewalk Artist', by: 'David Velez and Brandon Rivera', home: 'https://player.vimeo.com', len: 0, box: null, on: false, at: 0, w: 0, h: 0, hole: null };      // from: the second of the video where the film itself begins; len: how long the film is, once the player has said; box: the player; on: its picture is up
const shortOn = r => SHORT.on && (!r || r.i === SHORT.i), shortIn = () => started && !!CINEMA.at && CINEMA.at.i === SHORT.i, shortSat = () => !!PL.seat && !!PL.seat.cine && PL.seat.cine.i === SHORT.i;
const shortNow = () => SHORT.from + (SHORT.len ? (Date.now() + DAY.off) / 1000 % SHORT.len : 0);      // the moment that is on
const askShort = (f, method, value) => f.contentWindow && f.contentWindow.postMessage(value === undefined ? { method } : { method, value }, SHORT.home);
function loadShort() {
  const f = document.createElement('iframe'); f.id = 'short'; f.title = SHORT.n + ', a short film by ' + SHORT.by; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.lead = 0;
  f.src = SHORT.home + '/video/' + SHORT.id + '?dnt=1&playsinline=1#t=' + Math.floor(shortNow()) + 's'; f.style.visibility = 'hidden'; SHORT.w = 0; $('view').after(f); return SHORT.box = f;
}
function dropShort() { if (SHORT.box) SHORT.box.remove(); SHORT.box = null; SHORT.on = false; }
function seekShort(f) { f.sought = Date.now(); askShort(f, 'setCurrentTime', Math.min(shortNow() + f.lead, SHORT.from + SHORT.len)); }
function rollShort(f) { f.rolling = 1; f.runs = 0; f.first = 0; seekShort(f); if (!f.heard) { askShort(f, 'setVolume', 1); askShort(f, 'setMuted', false); } askShort(f, 'play'); }
function sitShort() {                           // sound is only allowed in answer to a tap, so if it runs silent, the tap that sits you down asks again
  const f = SHORT.box; if (document.pointerLockElement) document.exitPointerLock(); if (!f || !f.ready) return; if (f.runs && f.heard) return;
  askShort(f, 'setVolume', 1); askShort(f, 'setMuted', false); askShort(f, 'play'); f.asks = 1;
  setTimeout(() => { if (SHORT.box !== f || !shortSat()) return; if (!f.runs) { toast('Tap play on the picture'); return; } for (const q of ['getPaused', 'getMuted']) askShort(f, q); }, 1200);
}
addEventListener('message', e => {              // the player says when it is ready, how long the film is and how far along
  const f = SHORT.box; if (!f || e.origin !== SHORT.home || e.source !== f.contentWindow) return; let d = e.data; if (typeof d === 'string') try { d = JSON.parse(d); } catch (_) { return; } if (!d) return;
  if (d.event === 'ready' && !f.ready) { f.ready = 1; for (const q of ['timeupdate', 'ended', 'play', 'volumechange']) askShort(f, 'addEventListener', q); askShort(f, 'getDuration'); }
  else if (d.method === 'getDuration' && d.value > SHORT.from + 30) SHORT.len = Math.floor(d.value - .5) - SHORT.from;      // whole seconds, so that everybody counts the same, and never quite to the end, where the player would put up its own closing screen
  else if (d.event === 'timeupdate' && d.data && d.data.seconds >= 0 && f.rolling && SHORT.len) {
    const now = Date.now(), far = shortNow() - d.data.seconds; if (!f.first) { f.first = now; askShort(f, 'getMuted'); }
    if (!f.runs && (Math.abs(far) < 3 || now - f.first > 5000)) f.runs = 1;      // up on the wall once it is at the right moment
    if (Math.abs(far) > 2 && now - (f.sought || 0) > 4000) { if (far > 0 && far < 12) f.lead = Math.min(5, f.lead + far); else f.lead = 0; seekShort(f); }      // a slow connection falls behind: aim a little ahead next time
  } else if (d.event === 'ended' && f.rolling) { seekShort(f); askShort(f, 'play'); }
  else if (d.event === 'volumechange') askShort(f, 'getMuted');
  else if (d.method === 'getMuted') { f.heard = d.value === false; if (f.asks && !f.heard && shortSat()) toast('Tap the speaker on the picture for sound'); f.asks = 0; }
  else if (d.method === 'getPaused' && d.value === true && f.asks && f.rolling) { askShort(f, 'setMuted', true); askShort(f, 'play'); }      // refused the sound and stopped: better silent than still
});
function overScreen(w, h, a, b, d) {            // the CSS matrix that lays a w by h box over a flat picture, from where its top left, top right and bottom left corners are before they are divided by depth
  const s = v => [(v.x + v.w) / 2 * innerWidth, (v.w - v.y) / 2 * innerHeight, 0, v.w], A = s(a), B = s(b), D = s(d), k = Math.max(...A.map(Math.abs), 1e-6), n = v => +(v / k).toPrecision(9);
  return `matrix3d(${[...A.map((v, i) => n((B[i] - v) / w)), ...A.map((v, i) => n((D[i] - v) / h)), 0, 0, 1, 0, ...A.map(n)].join()})`;
}
function stepShort() {                          // before each frame: the player lies behind the game's picture, seen through a hole the size of the screen, so people and seats are in front of it. From a seat it comes to the front, where it can be tapped
  const near = started && PL.lv === 1 && !PL.car && PL.x > 43 && PL.x < 84 && PL.z > 12 && PL.z < 46, r = CINE[SHORT.i], here = shortIn(), sat = here && shortSat(); let f = SHORT.box;
  if (!near) { if (f) dropShort(); } else if (!f && (here || Math.hypot(PL.x - r.F.P(r.w / 2, 0)[0], PL.z - r.F.P(r.w / 2, 0)[1]) < 9)) f = loadShort();
  if (f && f.ready && SHORT.len) { if (here && !f.rolling) { rollShort(f); SHORT.at = Date.now(); } else if (!here && f.rolling) { f.rolling = f.runs = 0; askShort(f, 'pause'); } if (f.sat && !sat) { if (document.activeElement === f) { f.blur(); focus(); } Object.keys(keys).forEach(k => { keys[k] = false; }); askShort(f, 'play'); } f.sat = sat; }
  let up = !!f && here && !!f.ready && !!(f.runs || sat); if (up) {
    const S = r.screen, m = r.w / 2, P = [[-1, S.y + S.h], [1, S.y + S.h], [-1, S.y]].map(([g, y]) => { const [x, z] = r.F.P(m + g * S.w / 2, S.d - .04); return new THREE.Vector4(x, y, z, 1).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix); }), w = P.map(p => p.w); w.push(w[1] + w[2] - w[0]);
    if (w.every(v => v < .1)) up = false; else {
      const wide = sat ? Math.hypot((P[1].x / w[1] - P[0].x / w[0]) / 2 * innerWidth, (P[1].y / w[1] - P[0].y / w[0]) / 2 * innerHeight) : SHORT.w || Math.min(960, innerWidth);
      if (!SHORT.w || Math.abs(wide / SHORT.w - 1) > .2) { SHORT.w = Math.max(240, Math.min(2560, Math.round(wide))); SHORT.h = Math.round(SHORT.w * S.h / S.w); f.style.width = SHORT.w + 'px'; f.style.height = SHORT.h + 'px'; }      // from a seat, as many pixels as it covers, so that its buttons stay a normal size
      f.style.transform = overScreen(SHORT.w, SHORT.h, P[0], P[1], P[2]); f.style.zIndex = sat ? 'auto' : -1;
    }
  }
  if (f) f.style.visibility = up ? 'visible' : 'hidden'; SHORT.on = !!f && here && !!f.ready && !!(f.runs || sat);
  if (r.shot) { SHORT.hole = SHORT.hole || new THREE.MeshBasicMaterial({ color: 0, opacity: 0, transparent: true, blending: THREE.NoBlending, side: THREE.DoubleSide, toneMapped: false }); r.shot.material = up ? SHORT.hole : r.shot.pic; }
}
function solidView() {                          // the picture is see-through nowhere but at that hole, which only the theater has: everywhere else, close whatever some material left open
  if (SHORT.on) return; const g = R3.getContext(); R3.state.buffers.color.setClear(0, 0, 0, 1, false); g.colorMask(false, false, false, true); g.clear(g.COLOR_BUFFER_BIT); g.colorMask(true, true, true, true);
}
function shortCard(g) { g.fillStyle = '#000'; g.fillRect(0, 0, MW, MH + MC); }      // what lies under the player
