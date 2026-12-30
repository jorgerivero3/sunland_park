// The short before the feature on Screen 6: The Sidewalk Artist (2023), by David Velez and Brandon Rivera, about a man who leaves his mark in wet concrete.
// It is their film. Nothing of it is kept here: it plays in their own Vimeo player, laid over the theater's screen, and only for whoever presses the button.
// If they take it down or turn embedding off, it stops playing here too. To take it out of the mall, set SHORT.id to 0.
const SHORT = { id: 877473729, i: 5, n: 'The Sidewalk Artist', by: 'David Velez and Brandon Rivera', home: 'https://player.vimeo.com', el: null, seat: null, w: 0, h: 0, t: 0, at: 0 };
const shortHere = () => !!SHORT.id && !!PL.seat && !!PL.seat.cine && PL.seat.cine.i === SHORT.i, shortOn = r => !!SHORT.el && (!r || r.i === SHORT.i);
function shortAct() { return !shortHere() ? null : SHORT.el ? ['Stop the short film', stopShort] : ['Watch ' + SHORT.n, playShort]; }
const shortToo = () => shortHere() ? ['Stand up', () => { stopShort(); PL.seat = null; [PL.x, PL.z] = PL.back; }] : null;
function playShort() {
  if (SHORT.el) return; const f = document.createElement('iframe'), from = SHORT.t > 5 ? '#t=' + Math.floor(SHORT.t) + 's' : ''; f.id = 'short'; f.title = SHORT.n + ', a short film by ' + SHORT.by; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.src = SHORT.home + '/video/' + SHORT.id + '?autoplay=1&dnt=1&playsinline=1' + from; f.style.visibility = 'hidden'; SHORT.el = f; SHORT.seat = PL.seat; SHORT.at = Date.now(); SHORT.w = 0; $('view').after(f); if (document.pointerLockElement) document.exitPointerLock();
  toast(SHORT.n + ', by ' + SHORT.by);
}
function stopShort() { if (!SHORT.el) return; SHORT.el.remove(); SHORT.el = SHORT.seat = null; keys && Object.keys(keys).forEach(k => { keys[k] = false; }); }
addEventListener('message', e => {              // the player says when it is ready, how far it is, and when the film is over
  if (!SHORT.el || e.origin !== SHORT.home || e.source !== SHORT.el.contentWindow) return; let d = e.data; if (typeof d === 'string') try { d = JSON.parse(d); } catch (_) { return; } if (!d) return;
  if (d.event === 'ready') for (const value of ['timeupdate', 'ended']) e.source.postMessage({ method: 'addEventListener', value }, SHORT.home); else if (d.event === 'timeupdate' && d.data && d.data.seconds >= 0) SHORT.t = d.data.seconds; else if (d.event === 'ended') { SHORT.t = 0; stopShort(); }
});
function overQuad(w, h, [a, b, c, d]) {         // the CSS matrix that lays a w by h box over four points, clockwise from the top left
  const x1 = b[0] - c[0], x2 = d[0] - c[0], x3 = a[0] - b[0] + c[0] - d[0], y1 = b[1] - c[1], y2 = d[1] - c[1], y3 = a[1] - b[1] + c[1] - d[1], k = x1 * y2 - x2 * y1, g = (x3 * y2 - x2 * y3) / k, i = (x1 * y3 - x3 * y1) / k;
  return `matrix3d(${[(b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w, (d[0] - a[0] + i * d[0]) / h, (d[1] - a[1] + i * d[1]) / h, 0, i / h, 0, 0, 1, 0, a[0], a[1], 0, 1].map(v => +v.toFixed(9)).join()})`;
}
function stepShort() {                          // keep the player on the screen while you look around
  const f = SHORT.el; if (!f) return; if (PL.seat !== SHORT.seat || !started) { stopShort(); return; }
  const r = PL.seat.cine, S = r.screen, m = r.w / 2, W = innerWidth, H = innerHeight, y0 = S.y + S.h * MC / (MH + MC), P = [[-1, S.y + S.h], [1, S.y + S.h], [1, y0], [-1, y0]].map(([g, y]) => { const [x, z] = r.F.P(m + g * S.w / 2, S.d - .04); return new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse); });
  if (P.some(p => p.z > -.2)) { f.style.visibility = 'hidden'; return; }      // looking away: it plays on behind you
  const Q = P.map(p => { p.applyMatrix4(cam.projectionMatrix); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }), wide = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]);
  if (!SHORT.w || Math.abs(wide / SHORT.w - 1) > .2) { SHORT.w = Math.max(240, Math.round(wide)); SHORT.h = Math.round(SHORT.w * S.h * MH / (MH + MC) / S.w); f.style.width = SHORT.w + 'px'; f.style.height = SHORT.h + 'px'; }      // as many pixels as it covers, so that its buttons stay a normal size
  f.style.transform = overQuad(SHORT.w, SHORT.h, Q); f.style.visibility = 'visible';
}
function shortCard(g) { g.fillStyle = '#000'; g.fillRect(0, 0, MW, MH + MC); }      // what lies under the player
