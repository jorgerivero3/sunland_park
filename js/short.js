// What plays on Screen 1: The Sidewalk Artist (2023), by David Velez and Brandon Rivera, about a man who leaves his mark in wet concrete.
// It is their film. Nothing of it is kept here: it plays in their own Vimeo player, laid over the theater's screen, and only for whoever takes a seat.
// If they take it down or turn embedding off, it stops playing here too.
const SHORT = { id: 877473729, i: 0, from: 37, n: 'The Sidewalk Artist', by: 'David Velez and Brandon Rivera', home: 'https://player.vimeo.com', el: null, seat: null, w: 0, h: 0, t: 0, at: 0 };      // from: the second of the video where the film itself begins
const shortHere = () => !!PL.seat && !!PL.seat.cine && PL.seat.cine.i === SHORT.i, shortOn = r => !!SHORT.el && (!r || r.i === SHORT.i);
function shortAct() { return shortHere() && !SHORT.el ? ['Watch it again', playShort] : null; }      // it starts when you sit down
const shortToo = () => shortHere() && !SHORT.el ? ['Stand up', () => { PL.seat = null; [PL.x, PL.z] = PL.back; }] : null;
function playShort() {
  if (SHORT.el) return; const f = document.createElement('iframe'), from = '#t=' + Math.floor(Math.max(SHORT.t, SHORT.from)) + 's'; f.id = 'short'; f.title = SHORT.n + ', a short film by ' + SHORT.by; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.src = SHORT.home + '/video/' + SHORT.id + '?dnt=1&playsinline=1' + from; f.style.visibility = 'hidden'; SHORT.el = f; SHORT.seat = PL.seat; SHORT.at = Date.now(); SHORT.w = 0; $('view').after(f); if (document.pointerLockElement) document.exitPointerLock();
  toast(SHORT.n + ', by ' + SHORT.by);
}
function stopShort() { if (!SHORT.el) return; SHORT.el.remove(); SHORT.el = SHORT.seat = null; keys && Object.keys(keys).forEach(k => { keys[k] = false; }); }
addEventListener('message', e => {              // the player says when it is ready, how far it is, and when the film is over
  if (!SHORT.el || e.origin !== SHORT.home || e.source !== SHORT.el.contentWindow) return; let d = e.data; if (typeof d === 'string') try { d = JSON.parse(d); } catch (_) { return; } if (!d) return;
  const f = SHORT.el, ask = (method, value) => f.contentWindow && f.contentWindow.postMessage(value === undefined ? { method } : { method, value }, SHORT.home);
  if (d.event === 'ready' && !f.asked) {        // with sound. Asked for this way and not by its autoplay setting, which would rather start silently than not at all
    f.asked = 1; for (const q of ['timeupdate', 'ended']) ask('addEventListener', q); ask('setVolume', 1); ask('setMuted', false); ask('play'); setTimeout(() => { if (SHORT.el === f && !f.runs) toast('Tap play on the picture'); }, 3000);      // iPhones only start sound from a tap on the picture itself
  } else if (d.event === 'timeupdate' && d.data && d.data.seconds >= 0) { SHORT.t = d.data.seconds; if (!f.runs) { f.runs = 1; if (SHORT.t < SHORT.from - 1) ask('setCurrentTime', SHORT.from); ask('getMuted'); } }
  else if (d.method === 'getMuted' && d.value === true) toast('Tap the speaker on the picture for sound'); else if (d.event === 'ended') { SHORT.t = 0; stopShort(); }
});
function overQuad(w, h, [a, b, c, d]) {         // the CSS matrix that lays a w by h box over four points, clockwise from the top left
  const x1 = b[0] - c[0], x2 = d[0] - c[0], x3 = a[0] - b[0] + c[0] - d[0], y1 = b[1] - c[1], y2 = d[1] - c[1], y3 = a[1] - b[1] + c[1] - d[1], k = x1 * y2 - x2 * y1, g = (x3 * y2 - x2 * y3) / k, i = (x1 * y3 - x3 * y1) / k;
  return `matrix3d(${[(b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w, (d[0] - a[0] + i * d[0]) / h, (d[1] - a[1] + i * d[1]) / h, 0, i / h, 0, 0, 1, 0, a[0], a[1], 0, 1].map(v => +v.toFixed(9)).join()})`;
}
function stepShort() {                          // keep the player on the screen while you look around
  const f = SHORT.el; if (!f) return; if (PL.seat !== SHORT.seat || !started) { stopShort(); return; }
  const r = PL.seat.cine, S = r.screen, m = r.w / 2, W = innerWidth, H = innerHeight, P = [[-1, S.y + S.h], [1, S.y + S.h], [1, S.y], [-1, S.y]].map(([g, y]) => { const [x, z] = r.F.P(m + g * S.w / 2, S.d - .04); return new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse); });
  if (P.some(p => p.z > -.2)) { f.style.visibility = 'hidden'; return; }      // looking away: it plays on behind you
  const Q = P.map(p => { p.applyMatrix4(cam.projectionMatrix); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }), wide = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]);
  if (!SHORT.w || Math.abs(wide / SHORT.w - 1) > .2) { SHORT.w = Math.max(240, Math.round(wide)); SHORT.h = Math.round(SHORT.w * S.h / S.w); f.style.width = SHORT.w + 'px'; f.style.height = SHORT.h + 'px'; }      // as many pixels as it covers, so that its buttons stay a normal size
  f.style.transform = overQuad(SHORT.w, SHORT.h, Q); f.style.visibility = 'visible';
}
function shortCard(g) { g.fillStyle = '#000'; g.fillRect(0, 0, MW, MH + MC); }      // what lies under the player
