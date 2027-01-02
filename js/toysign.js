// The Toys R Us sign, redrawn by hand: fat letters in the colors the logo wore from 1999 to 2007, the backward R on its blue star, and a
// giraffe of our own looking over the top. The colors come from descriptions of that logo; the letter shapes and the giraffe are made up.
const RAINBOW = ['#e0302a', '#f58a1f', '#ffd024', '#2fa84c', '#2468d2', '#d63a8e'], TBLUE = '#2468d2', TNAVY = '#1b3f9c';
const TSHEET = {}, TCUT = { logo: [0, 0, 2048, 850], plain: [0, 850, 1360, 380], head: [0, 1240, 800, 800], whole: [1400, 850, 640, 1190], star: [810, 1240, 580, 580] };      // where each picture is on its sheet of 2048 by 2048
const toyCut = n => { const [x, y, w, h] = TCUT[n], e = 1.5, a = (x + e) / 2048, b = (x + w - e) / 2048, p = 1 - (y + h - e) / 2048, q = 1 - (y + e) / 2048; return { uv: [a, p, b, p, b, q, a, q], a: w / h }; };
function starPath(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .56 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
// one letter in a box 100 wide and 100 tall, as strokes
const TLETTER = {
  T: 'M12 14H88M50 14V88', O: 'M50 13A37 37 0 1 0 50 87A37 37 0 1 0 50 13Z', Y: 'M14 13L50 52L86 13M50 52V88', S: 'M80 25C70 8 24 8 24 32C24 54 78 46 78 69C78 93 28 93 18 74', U: 'M16 13V54C16 98 84 98 84 54V13',
  R: 'M76 88V13H46C16 13 16 56 46 56H76M46 56L22 88' };      // the R faces the wrong way, as it should
function toyLetter(g, c, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = 27; g.stroke(new Path2D(TLETTER[c])); g.restore(); }
function edged(g, w, h, px, f) {                // the same picture with a white edge round it, like a sticker
  const [a, p] = canvas(w, h); f(p); const W = Math.ceil(w / 2), H = Math.ceil(h / 2), [b, q] = canvas(W, H); for (let i = 0; i < 16; i++) q.drawImage(a, Math.cos(i * Math.PI / 8) * px / 2, Math.sin(i * Math.PI / 8) * px / 2, w / 2, h / 2);      // the edge at half size: it is only white, and this was a fifth of the whole opening
  q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffffff'; q.fillRect(0, 0, W, H); g.drawImage(b, 0, 0, W * 2, H * 2); g.drawImage(a, 0, 0);
}
function toyWords(g, x, y, s) {           // TOYS R US, x to the left edge, s the height of a letter
  const L = [['T', 0, '#e0302a'], ['O', .93, '#f58a1f'], ['Y', 1.88, '#2fa84c'], ['S', 2.76, '#d63a8e'], ['U', 5.26, '#2fa84c'], ['S', 6.2, '#e0302a']], m = x + 4.5 * s, r = s * .98;
  for (const [c, u, col] of L) toyLetter(g, c, x + u * s, y, s, col); starPath(g, m, y + s * .52, r); g.strokeStyle = '#ffffff'; g.lineWidth = s * .09; g.stroke();
  starPath(g, m, y + s * .52, r); g.fillStyle = TNAVY; g.fill(); toyLetter(g, 'R', m - s * .39, y + s * .13, s * .8, '#ffd024');
}
const TFUR = '#f6a534', TSPOT = '#b8622a', TCREAM = '#ffe6b0';
function toyGiraffe(g, x, y, s) {               // head and neck, x at the middle, y at the top of the horns, about 1.0 s wide. The neck runs down as far as the picture does
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = g.lineCap = 'round';
  const el = (a, b, p, q, c, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(a, b, p, q, t, 0, 7); g.fill(); }, pt = (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
  pt('M-.15 .55C-.14 .9 -.19 1.2 -.25 1.9H.25C.19 1.2 .14 .9 .15 .55Z', TFUR); for (const [a, b, p, q, t] of [[-.09, .98, .055, .07, .2], [.08, 1.06, .06, .08, -.2], [-.08, 1.2, .07, .075, 0], [.1, 1.3, .065, .08, .3], [-.12, 1.42, .07, .085, .1], [.06, 1.52, .08, .08, 0], [-.1, 1.7, .08, .1, 0], [.12, 1.74, .07, .1, 0]]) el(a, b, p, q, TSPOT, t);
  for (const k of [-1, 1]) { g.strokeStyle = TFUR; g.lineWidth = .06; g.beginPath(); g.moveTo(k * .1, .25); g.lineTo(k * .135, .08); g.stroke(); el(k * .138, .065, .058, .058, TSPOT); el(k * .37, .33, .165, .085, TFUR, k * -.38); el(k * .38, .33, .105, .047, '#f5b9a0', k * -.38); }      // horns and ears
  pt('M0 .17C.2 .17 .275 .3 .26 .45C.25 .56 .22 .62 .22 .7H-.22C-.22 .62 -.25 .56 -.26 .45C-.275 .3 -.2 .17 0 .17Z', TFUR); el(0, .235, .062, .045, TSPOT); el(-.16, .29, .035, .03, TSPOT, .6); el(.16, .29, .035, .03, TSPOT, -.6);
  el(0, .74, .27, .185, TCREAM); el(-.095, .665, .022, .03, TSPOT, .3); el(.095, .665, .022, .03, TSPOT, -.3);      // muzzle
  pt('M-.15 .745C-.08 .79 .08 .79 .15 .745C.14 .9 -.14 .9 -.15 .745Z', '#8e2f2a'); pt('M-.085 .835C-.04 .8 .04 .8 .085 .835C.05 .868 -.05 .868 -.085 .835Z', '#f0767a'); g.strokeStyle = TSPOT; g.lineWidth = .016; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * .165, .735, .026, k > 0 ? 3.6 : 4.2, k > 0 ? 5.3 : 5.9); g.stroke(); }
  for (const k of [-1, 1]) { el(k * .115, .45, .083, .102, '#ffffff'); el(k * .1, .465, .05, .064, '#2a1a12'); el(k * .1 + .018, .44, .018, .022, '#ffffff'); el(k * .235, .575, .04, .028, 'rgba(240,110,90,.45)'); g.strokeStyle = '#2a1a12'; g.lineWidth = .02; g.beginPath(); g.arc(k * .115, .45, .092, k > 0 ? 4.3 : 3.5, k > 0 ? 5.9 : 5.1); g.stroke(); }
  g.restore();
}
function toyWhole(g, w, h) {                    // the giraffe standing, for the figure by the doors: 640 by 1190
  const el = (a, b, p, q, c, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(a, b, p, q, t, 0, 7); g.fill(); }, bx = (x, y, W, H, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, W, H, r); g.fill(); }, m = w / 2;
  g.save(); g.beginPath(); g.rect(0, 0, w, 760); g.clip(); toyGiraffe(g, m, 24, 500); g.restore(); for (const k of [-1, 1]) bx(m + k * 74 - 42, 900, 84, 240, 26, TFUR); for (const k of [-1, 1]) bx(m + k * 74 - 46, 1106, 92, 62, 18, '#7a3f1c');
  // a striped shirt in the store's colors, with the star on it
  g.save(); g.beginPath(); g.ellipse(m, 820, 172, 190, 0, 0, 7); g.clip(); RAINBOW.slice(0, 5).forEach((c, i) => { g.fillStyle = c; g.fillRect(0, 680 + i * 56, w, 57); }); g.fillStyle = TSPOT; g.fillRect(0, 960, w, 60); g.restore();
  for (const k of [-1, 1]) { g.lineCap = 'round'; g.strokeStyle = TFUR; g.lineWidth = 62; g.beginPath(); g.moveTo(m + k * 150, 760); if (k < 0) g.quadraticCurveTo(m - 260, 730, m - 262, 600); else g.quadraticCurveTo(m + 236, 850, m + 176, 930); g.stroke(); el(k < 0 ? m - 262 : m + 176, k < 0 ? 590 : 934, 36, 36, TSPOT); }
  starPath(g, m, 822, 92); g.fillStyle = '#ffffff'; g.fill(); starPath(g, m, 822, 78); g.fillStyle = TNAVY; g.fill(); toyLetter(g, 'R', m - 33, 794, 64, '#ffd024');
}
// The sheet is painted a picture at a time once the mall is open: the store is across the street, and nobody sees it from where they come in
{
  const [c, g] = canvas(2048, 2048); TSHEET.c = c; TSHEET.todo = []; const at = (n, f) => TSHEET.todo.push(() => { const [x, y, w, h] = TCUT[n]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(w, h); g.restore(); });
  at('logo', (w, h) => { edged(g, w, h, 12, p => { p.save(); p.beginPath(); p.rect(0, 0, w, 700); p.clip(); toyGiraffe(p, 1217, 22, 388); p.restore(); }); edged(g, w, h, 12, p => toyWords(p, 115, 505, 245)); }); at('plain', (w, h) => edged(g, w, h, 9, p => toyWords(p, 42, 96, 176)));
  at('head', (w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w / 2, h / 2, 396, 0, 7); g.fill(); g.fillStyle = '#ffd024'; g.beginPath(); g.arc(w / 2, h / 2, 366, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2, h / 2, 366, 0, 7); g.clip(); toyGiraffe(g, w / 2, 84, 640); });
  at('whole', (w, h) => edged(g, w, h, 10, p => toyWhole(p, w, h))); at('star', (w, h) => { starPath(g, w / 2, h / 2 + 14, 276); g.fillStyle = '#ffffff'; g.fill(); starPath(g, w / 2, h / 2 + 14, 240); g.fillStyle = TNAVY; g.fill(); toyLetter(g, 'R', w / 2 - 104, h / 2 - 84, 200, '#ffd024'); });
  TSHEET.todo.push(() => { g.globalCompositeOperation = 'destination-over'; g.fillStyle = 'rgba(255,255,255,.012)'; g.fillRect(0, 0, 2048, 2048); TSHEET.tex.needsUpdate = true; });      // white, not black, behind the clear parts, or the edges come out dark
}
function paintToys() { const f = TSHEET.todo.shift(); if (!f) return; f(); setTimeout(paintToys, 120); }
function toyPic(F, m, y, w, d, n) { const S = toyCut(n), h = w / S.a; panel(F, m - w / 2, m + w / 2, y, y + h, d, '#ffffff', 'toysign', S.uv, 1); return h; }      // one of the pictures, its foot at y
