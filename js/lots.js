// The roads round the mall and everything painted on them. One loop road runs along the edge of the site and one drive runs round the building;
// SPOKES join the two between the lots, and every aisle opens onto one or the other. Widths are kept so that two cars can pass everywhere.
const RING = [[-296, -62], [-246, -146], [-173, -266], [60, -266], [79, -262.6], [91, -254.6], [104, -248.2], [122, -244.2], [146, -240.4], [160, -235], [170, -226], [170, 66], [156, 108], [146, 148], [-222, 148], [-298, 90]];
const INNER = [[-57.8, -209.3], [81.8, -209.3], [81.8, -132.2], [106.8, -132.2], [106.8, -27], [94, -12], [94, 70.8], [-18, 70.8], [-34, 87.2], [-127.3, 87.2], [-127.3, 48.8], [-153.4, 48.8], [-172.6, 68], [-181.4, 68], [-246.4, 3], [-180.6, -62.8], [-173.4, -62.8], [-144.4, -33.8], [-104, -33.8], [-104, -134.8], [-57.8, -134.8]];
const SPOKES = [[[-57.8, -209.3], [-57.8, -266]], [[81.8, -209.8], [170, -209.8]], [[106.8, -132.2], [170, -132.2]], [[94, 70.8], [168.4, 70.8]], [[-28, 82], [-28, 148]], [[-127.3, 87.2], [-127.3, 148]], [[-181.4, 68], [-297.4, 68]], [[-243, -10], [-294.6, -61.6]]];      // from the drive out to the loop
const SIDEWAY = (() => { const [a, b] = [M18(655, 440), M18(690, 505)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[1] - a[1]) / L * 5.6, z = -(b[0] - a[0]) / L * 5.6; return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]]; })();      // the restaurants' own way in
const ENTRY = [[-210.8, -203.9], [-284.8, -249]], ENTRYP = (() => { const [a, b] = ENTRY, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; return (o, s0 = 0, s1 = L) => [[a[0] + ux * s0 - uz * o, a[1] + uz * s0 + ux * o], [a[0] + ux * s1 - uz * o, a[1] + uz * s1 + ux * o], [a[0] + ux * s1 + uz * o, a[1] + uz * s1 - ux * o], [a[0] + ux * s0 + uz * o, a[1] + uz * s0 - ux * o]]; })();      // the way in from Sunland Park Drive

function rounded(P, r) {                      // a closed line with its corners eased
  const n = P.length, out = []; for (let i = 0; i < n; i++) { const p = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), t = Math.min(r, la * .45, lb * .45), A = [p[0] + (a[0] - p[0]) / la * t, p[1] + (a[1] - p[1]) / la * t], B = [p[0] + (b[0] - p[0]) / lb * t, p[1] + (b[1] - p[1]) / lb * t]; for (let k = 0; k <= 6; k++) { const q = k / 6, s = 1 - q; out.push([A[0] * s * s + 2 * p[0] * s * q + B[0] * q * q, A[1] * s * s + 2 * p[1] * s * q + B[1] * q * q]); } } return out;
}
const besideLoop = (P, o) => P.map((q, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / L * o, q[1] + (b[0] - a[0]) / L * o]; });
const LOOP = rounded(RING, 16), LANE = besideLoop(LOOP, 3.1);      // the middle of the loop road, and the right-hand lane that traffic keeps to

// ---- the walk round the building ---------------------------------------------------------------------------------------------------------
const WALKW = 4.5, APRON = 7.6;
function grown(P, d) {                        // a closed outline moved outward, round at its outer corners
  const n = P.length, area = P.reduce((s, p, i) => { const q = P[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), g = area > 0 ? 1 : -1, N = P.map((p, i) => { const q = P[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / L * g, -(q[0] - p[0]) / L * g]; }), out = [];
  for (let i = 0; i < n; i++) { const p = P[i], a = N[(i + n - 1) % n], b = N[i], cr = (a[0] * b[1] - a[1] * b[0]) * g, dt = a[0] * b[0] + a[1] * b[1]; if (cr > .01) { const t0 = Math.atan2(a[1], a[0]), dl = Math.atan2(a[0] * b[1] - a[1] * b[0], dt); for (let k = 0; k <= 6; k++) out.push([p[0] + Math.cos(t0 + dl * k / 6) * d, p[1] + Math.sin(t0 + dl * k / 6) * d]); } else { const m = d / (1 + dt); out.push([p[0] + (a[0] + b[0]) * m, p[1] + (a[1] + b[1]) * m]); } } return out;
}
const WALKS = (() => {                        // the food court's recess, the corner by the northwest doors and the court east of Mervyn's are paved right across
  const O = OUTLINE.map(p => [p[0], p[1]]), swap = (a, b, mid) => { const i = O.findIndex(p => p[0] === a[0] && p[1] === a[1]), j = O.findIndex(p => p[0] === b[0] && p[1] === b[1]); O.splice(i + 1, j - i - 1, ...mid); }; swap([-181, 56], [-115, 40], [[-173, 56], [-157, 40]]); O[0] = [-145, -22]; O.pop(); swap([26, 62], [43, 60], []); swap([-46, -155], [-30, -126], [[-46, -147], [-30, -147]]); swap([-47, 43], [-14, 62], [[-26.5, 43], [-26.5, 62]]);
  return [grown(O, WALKW), ...DOORS.filter(D => D.w > 5 && !(D.main && D.lv)).map(D => D.main ? D.F.poly(-13, D.w + 13, 0, APRON + .9) : D.F.poly(-4, D.w + 4, 0, APRON))];
})();
const BEDS = [rect(-27.5, -19.5, 48.5, 56)], DOCKS = [rect(49, 57, -38, -19), rect(49, 57, -151, -128)];      // planting in that court; and the two service courts, kept clear for trucks
const onWalk = (x, z, but = -1) => WALKS.some((w, i) => i !== but && inPoly(x, z, w));
const CROSS = DOORS.map(D => {                // from the end of the walk at each set of doors straight over the drive
  const m = D.w / 2; let a = 2; while (onWalk(...D.F.P(m, a)) && a < 40) a += .1; let b = a + 1; const lot = (x, z) => LOTS.some(l => inPoly(x, z, l.p)); while (!lot(...D.F.P(m, b)) && !onWalk(...D.F.P(m, b)) && b < a + 20) b += .1; return { D, F: D.F, m, a, b, lot: lot(...D.F.P(m, b)) };
});
const PLAZA = (() => { const c = CROSS.find(c => c.D.main && !c.D.lv); return { ...c, w: 7.6, p: c.F.poly(c.m - 7.6, c.m + 7.6, 0, c.b) }; })();      // the red paving in front of the main entrance, from the doors straight over the drive
const inCross = (x, z, w = 2.3, pad = .6) => CROSS.some(c => { const u = (x - c.F.ox) * c.F.ux + (z - c.F.oz) * c.F.uz - c.m, d = (x - c.F.ox) * c.F.nx + (z - c.F.oz) * c.F.nz; return Math.abs(u) < w && d > c.a - pad && d < c.b + pad; });

// ---- rows of stalls ------------------------------------------------------------------------------------------------------------------------
const STALL = 2.75, DEEP = 5.3, ROWGAP = 17.4;   // width and depth of a stall; two rows and the aisle between them
function lots() {
  const paint = [], posts = [], isles = [], clear = [], stops = [], spots = []; const doorDist = (x, z) => Math.min(...DOORS.map(d => Math.hypot(d.F.ox - x, d.F.oz - z)));
  for (const lot of LOTS) {
    const t = lot.a * Math.PI / 180, ca = Math.cos(t), sa = Math.sin(t), L = p => [p[0] * ca + p[1] * sa, -p[0] * sa + p[1] * ca], W = (a, b) => [a * ca - b * sa, a * sa + b * ca], q = lot.p.map(L), a0 = Math.min(...q.map(p => p[0])), a1 = Math.max(...q.map(p => p[0])), b0 = Math.min(...q.map(p => p[1])), b1 = Math.max(...q.map(p => p[1])), mid = L(lot.at)[1], n = Math.floor((a1 - a0 - .6) / STALL);
    const has = (a, b) => inPoly(...W(a, b), lot.p), a = i => a0 + .3 + i * STALL, bank = (i, lo) => [0, 1].every(e => has(a(i + e), lo + .02) && has(a(i + e), lo + DEEP - .02)); let r = 0;
    // stop lines where the aisles meet the loop road
    for (let c = mid + Math.ceil((b0 - mid) / ROWGAP) * ROWGAP; c < b1; c += ROWGAP) for (const g of [-1, 1]) { const ends = [.4, 1.7, 3].map(o => { const v = []; for (let s = a0; s <= a1; s += .1) if (has(s, c + g * o)) v.push(s); return v.length > 120 ? g > 0 ? v[v.length - 1] : v[0] : null; }); if (ends.includes(null)) continue; const e = g > 0 ? Math.min(...ends) : Math.max(...ends), p = W(e, c); if (polyDist([...LOOP, LOOP[0]], ...p) < 13) stops.push([W(e - g * .5, c + g * .4), W(e - g * .5, c + g * 3)]); }
    for (let c = mid - ROWGAP / 2 + Math.floor((b0 - mid) / ROWGAP) * ROWGAP; c < b1 + ROWGAP; c += ROWGAP, r++) {      // c: the line where two rows stand nose to nose
      const A = [], B = []; for (let i = 0; i < n; i++) { A.push(bank(i, c - DEEP)); B.push(bank(i, c)); } const runs = (ok, sides) => { for (let i = 0; i < n; i++) { if (!ok(i)) continue; let j = i; while (j < n && ok(j)) j++; if (j - i > 6) row(i, j, sides); i = j; } };
      const row = (i0, i1, sides) => {
        const lo = sides[0] < 0 ? c - DEEP : c, hi = sides[sides.length - 1] > 0 ? c + DEEP : c, len = i1 - i0, parts = Math.max(1, Math.round(len / 22)), bed = new Set(); for (let k = 0; k <= parts; k++) bed.add(i0 + Math.round((len - 1) * k / parts));
        for (let i = i0; i < i1; i++) {
          const m = W(a(i) + STALL / 2, (lo + hi) / 2), way = sides.map(s => W(a(i) + STALL / 2, c + s * DEEP / 2)).some(p => CROSS.some(k => { if (!k.lot) return false; const u = (p[0] - k.F.ox) * k.F.ux + (p[1] - k.F.oz) * k.F.uz - k.m, d = (p[0] - k.F.ox) * k.F.nx + (p[1] - k.F.oz) * k.F.nz; return Math.abs(u) < 2.6 && d > k.a && d < k.b + 13; }));
          const cor = [W(a(i), lo), W(a(i) + STALL, lo), W(a(i) + STALL, hi), W(a(i), hi)]; if (way) { clear.push(cor); continue; }
          if (bed.has(i)) { const e = .3; isles.push([m, W(a(i) + e, lo + e), W(a(i) + STALL - e, lo + e), W(a(i) + STALL - e, hi - e), W(a(i) + e, hi - e)]); if (r % 2 === 0) posts.push(m); continue; }
          for (const dir of sides) {
            const bb = dir > 0 ? c : c - DEEP, p = W(a(i) + STALL / 2, bb + DEEP / 2); paint.push([W(a(i), bb), W(a(i), bb + DEEP), ca, sa]); if (i + 1 === i1 || bed.has(i + 1)) paint.push([W(a(i + 1), bb), W(a(i + 1), bb + DEEP), ca, sa]);
            const ds = doorDist(...p); spots.push({ p, dir, ca, sa, cor: [W(a(i), bb), W(a(i) + STALL, bb), W(a(i) + STALL, bb + DEEP), W(a(i), bb + DEEP)] });
            if (rnd() < (.95 - ds / 150) * (TOUCH ? .55 : 1) + .02) { const nose = rnd() < .8 ? 1 : -1; CARS.push({ x: p[0] + (rnd() - .5) * .3, z: p[1] + (rnd() - .5) * .3, a: Math.atan2(-sa * dir * -nose, ca * dir * -nose), t: rnd() < .52 ? 0 : rnd() < .55 ? 1 : 2, c: pick(CARCOL), d: ds }); if (ds < 95) OUTPTS.push(W(a(i) + STALL / 2, dir > 0 ? c + DEEP + 2.2 : c - DEEP - 2.2)); }
          }
        }
        if (sides.length === 2) paint.push([W(a(i0 + 1), c), W(a(i1 - 1), c), -sa, ca]);
      };
      const two = []; for (let i = 0; i < n; i++) two[i] = A[i] && B[i]; const many = two.filter(Boolean).length > 6; if (many) runs(i => two[i], [-1, 1]); else { runs(i => A[i], [-1]); runs(i => B[i], [1]); }
    }
  }
  // the nearest stalls to each crossing are kept for people with a placard
  const blue = new Set(); for (const k of CROSS) if (k.lot) { const p = k.F.P(k.m, k.b); spots.map(s => [Math.hypot(s.p[0] - p[0], s.p[1] - p[1]), s]).sort((x, y) => x[0] - y[0]).slice(0, 4).forEach(([d, s]) => { if (d < 16) blue.add(s); }); }
  return { paint, posts, isles, clear, stops, blue: [...blue] };
}

// ---- paint -----------------------------------------------------------------------------------------------------------------------------------
const LINEW = '#dedace', LINEY = '#d9b23e';
const paintY = (p, h = .016) => [p[0], ground(...p) + h, p[1]];
function stroke2(a, b, w, c, h) {             // a painted line, in short pieces so that it follows the ground
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .01) return; const n = Math.ceil(L / 2.8), nx = (b[1] - a[1]) / L * w / 2, nz = -(b[0] - a[0]) / L * w / 2; for (let i = 0; i < n; i++) { const p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], q = [a[0] + (b[0] - a[0]) * (i + 1) / n, a[1] + (b[1] - a[1]) * (i + 1) / n]; quad('line', paintY([p[0] - nx, p[1] - nz], h), paintY([q[0] - nx, q[1] - nz], h), paintY([q[0] + nx, q[1] + nz], h), paintY([p[0] + nx, p[1] + nz], h), c); }
}
function curbLine(l, w = .16, c = '#d2cabc') { for (let i = 0; i < l.length - 1; i++) { const a = l[i], b = l[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / L * w, nz = -(b[0] - a[0]) / L * w, P = (p, e, h) => [p[0] + nx * e, ground(...p) + h, p[1] + nz * e]; quad('flat', P(a, 1, .13), P(b, 1, .13), P(b, -1, .13), P(a, -1, .13), c); for (const e of [-1, 1]) quad('flat', P(a, e, -.1), P(b, e, -.1), P(b, e, .13), P(a, e, .13), c); } }
function curbRound(P, skip) {                 // a curb along a closed outline, left out wherever skip says so
  let run = []; const end = () => { if (run.length > 1) curbLine(run); run = []; }; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .02) continue; const n = Math.ceil(L / .5); let last = null; for (let k = 0; k <= n; k++) { const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; if (skip(...p)) { if (last) run.push(last); last = null; end(); continue; } if (!run.length || k === n || k % 8 === 0) { run.push(p); last = null; } else last = p; } } end();
}
function dashed(P, on, off, w, c, skip) {     // along a line, leaving out what skip says
  let s = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let u = 0; while (u < L) { const f = s % (on + off), step = Math.min(L - u, f < on ? on - f : on + off - f) + 1e-4; if (f < on) { const p = [a[0] + (b[0] - a[0]) * u / L, a[1] + (b[1] - a[1]) * u / L], q = [a[0] + (b[0] - a[0]) * Math.min(1, (u + step) / L), a[1] + (b[1] - a[1]) * Math.min(1, (u + step) / L)]; if (!skip(...p) && !skip(...q)) stroke2(p, q, w, c); } u += step; s += step; } }
}
function hatch(p, c, gap = 1.3, w = .14) {    // slanting bars inside a four-sided patch
  const at = (s, t) => [0, 1].map(k => (p[0][k] * (1 - s) + p[1][k] * s) * (1 - t) + (p[3][k] * (1 - s) + p[2][k] * s) * t), A = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), B = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]); for (let i = 0; i < 4; i++) stroke2(p[i], p[(i + 1) % 4], w, c); for (let q = gap; q < A + B; q += gap) { const a = [Math.min(q, A), Math.max(0, q - A)], b = [Math.max(0, q - B), Math.min(q, B)]; stroke2(at(a[0] / A, a[1] / B), at(b[0] / A, b[1] / B), w, c); }
}
function placard(s) {                         // the wheelchair, white on blue, read from the aisle
  const F = Frame(s.p[0], s.p[1], s.sa * s.dir, -s.ca * s.dir), P = (u, d) => F.P(u * .62, d * .62 - 1), l = (a, b, w = .11) => stroke2(P(...a), P(...b), w, '#f1efe8', .04); quad('line', ...F.poly(-.85, .85, -1.85, -.1).map(p => paintY(p, .018)), '#2a62a8');
  const ring = Array.from({ length: 11 }, (_, i) => { const a = 2.5 + i / 10 * 4.3; return [-.12 + Math.cos(a) * .52, -.42 + Math.sin(a) * .52]; }); for (let i = 0; i < 10; i++) l(ring[i], ring[i + 1], .08); l([-.2, .72], [-.12, -.2]); l([-.12, -.2], [.42, -.2]); l([.42, -.2], [.62, -.8]); l([-.16, .3], [.32, .3], .08); l([-.3, .98], [-.1, .98], .14);
}
function lotMarks({ paint, isles, clear, stops, blue }) {
  glow = 1; const zone = (x, z) => inCross(x, z, 4.4, 0) || inPoly(x, z, PLAZA.p), near = (l, r) => (x, z) => l.some(p => Math.hypot(p[0] - x, p[1] - z) < r);
  for (const [p, q] of paint) stroke2(p, q, .11, '#d9d5cc', .012); for (const p of clear) hatch(p, LINEW); for (const p of DOCKS) hatch(p, LINEY, 1.8); for (const s of blue) placard(s);
  // the loop road, the drive round the building, and what joins them
  const mouths = [...SPOKES.map(s => s[1]), ENTRY[0], [83, -261]], roots = SPOKES.map(s => s[0]); dashed([...LOOP, LOOP[0]], 3, 6, .14, LINEY, near(mouths, 7)); { const I = rounded(INNER, 11); dashed([...I, I[0]], 2.4, 5, .12, LINEY, (x, z) => zone(x, z) || near(roots, 7)(x, z)); }
  for (const [a, b] of [...SPOKES, [ENTRY[1], ENTRY[0]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, at = (s, o) => [a[0] + ux * s - uz * o, a[1] + uz * s + ux * o], gate = a === ENTRY[1], from = gate ? 1 : 8, to = L - 7.6; for (const o of [-.13, .13]) stroke2(at(from, o), at(to, o), .1, LINEY); stroke2(at(to, .4), at(to, 3.6), .4, LINEW); if (!gate) stroke2(at(from - .6, -.4), at(from - .6, -3.4), .4, LINEW); }
  for (const [p, q] of stops) stroke2(p, q, .35, LINEW);
  // crossings: bars lying the way the cars go, one after another from curb to curb, with a line where the cars wait
  { const { F, m, b, w } = PLAZA, c = '#8a5c4d'; for (let u = -w; u <= w + .01; u += w / 6) stroke2(F.P(m + u, 1.7), F.P(m + u, b), .05, c); for (let d = 2; d < b; d += w / 6) stroke2(F.P(m - w, d), F.P(m + w, d), .05, c); }
  for (const { D, F, m, a, b } of CROSS) { if (D === PLAZA.D) continue; const n = Math.max(3, Math.round((b - a - .3) / 1.15)), s = (b - a) / n; for (let k = 0; k < n; k++) { const d = a + s * (k + .5); quad('line', ...F.poly(m - 1.9, m + 1.9, d - .29, d + .29).map(p => paintY(p, .018)), '#e6e2d8'); } const c = (a + b) / 2; stroke2(F.P(m - 3.2, a + .3), F.P(m - 3.2, c - .3), .35, LINEW); stroke2(F.P(m + 3.2, c + .3), F.P(m + 3.2, b - .1), .35, LINEW); }
  // curbs: the walk, dropped at the crossings; the islands; the edge of the site, open where roads come in
  WALKS.forEach((w, i) => curbRound(w, (x, z) => onWalk(x, z, i) || inPoly(x, z, OUTLINE) || inCross(x, z) || inPoly(x, z, PLAZA.p))); for (const p of BEDS) curbRound(p, () => false); for (const s of isles) curbLine([...s.slice(1), s[1]], .11);
  const edge = grown(SITE, -1.3); curbRound(edge, (x, z) => inPoly(x, z, ENTRYP(6)) || inPoly(x, z, SIDEWAY) || x > 62 && x < 172 && z < -225); curbLine([[62, -272.7], [74.5, -273]]); curbLine([[92.2, -262], [97.5, -258], [107, -252.6], [122, -249], [146, -245], [160, -240], [168, -235.6], [174, -230.6], [176.7, -225]]); { const [p, q, r, s] = ENTRYP(5.8, 8); curbLine(cut2(p, q)); curbLine(cut2(s, r)); } glow = 0;
}
const cut2 = (a, b) => Array.from({ length: 16 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 15, a[1] + (b[1] - a[1]) * i / 15]);
function paintDrives(g, path, isles) {        // the same plan on the half-metre picture of the ground
  const fill = (p, c) => { path(g, p); g.fillStyle = c; g.fill(); }; fill(ENTRYP(7.6, 7), '#cbb79c'); path(g, SITE); g.fillStyle = '#74706b'; g.fill(); g.strokeStyle = '#cbb79c'; g.lineWidth = 5; g.stroke(); fill(ENTRYP(5.8, -1, 96), '#74706b'); fill(SIDEWAY, '#74706b'); for (const l of LOTS) fill(l.p, '#827d77');
  for (const w of WALKS) fill(w, '#d3b8a0'); fill(PLAZA.p, '#96705f'); path(g, OUTLINE); g.strokeStyle = 'rgba(150,104,82,.35)'; g.lineWidth = 7; g.stroke(); for (const p of BEDS) fill(p, '#a98f6c'); for (const s of isles) fill(s.slice(1), '#a98f6c');
}
