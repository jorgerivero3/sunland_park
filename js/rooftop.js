// The roof of the mall as you see it from the air. From the ground the walls hide it, so it is only drawn when you are up high.
// It lies flat a little under the top of the walls, higher over the department stores, with the skylights coming up through it. What stands on it is a guess.
const ROOFTOP = { m: null, y: 12.72, from: 16 }, ROOFTONE = ['#cfc8bb', '#c6bfb2', '#d6cfc2'], ROOFUNIT = '#bdbab2';
function roofTop() {
  const L = into = new Map(), was = lvl; lvl = 2; glow = 1; const Y = ROOFTOP.y, dull = '#a9a294', all = OUTLINE.map(p => [p[0], p[1]]);
  surface(all, [], Y, ROOFTONE[0], 'flat');
  const high = [...ANCHORS.filter(a => a.n !== 'Sears').map(a => a.p), rect(43, 85, -15, 60)], tops = high.map(p => { const [x, z] = p[2]; const o = OUTLINE.reduce((b, q) => Math.hypot(q[0] - x, q[1] - z) < Math.hypot(b[0] - x, b[1] - z) ? q : b); return Math.max(Y + .3, o[2] - 1.1); });
  high.forEach((p, i) => { surface(p, [], tops[i], ROOFTONE[1 + i % 2], 'flat'); p.forEach((a, k) => { const b = p[(k + 1) % p.length]; quad('flat', [a[0], Y, a[1]], [b[0], Y, b[1]], [b[0], tops[i], b[1]], [a[0], tops[i], a[1]], '#d8cdbd'); }); });
  // what you may not build on: skylights, tents, the glass over Sears
  const keep = (x, z, r) => SKYLIGHTS.some(([a, b, c, ax]) => { const t = ax === 'x' ? x : z, o = ax === 'x' ? z : x; return t > a - r && t < b + r && Math.abs(o - c) < 7 + r; }) || [[CC, 13], [DC, 17], [SC, 10], ...FOOD.oc.map(c => [c, 9])].some(([c, q]) => Math.hypot(x - c[0], z - c[1]) < q + r) || x < -146 && z > -40;
  const at = (x, z) => { const i = high.findIndex(p => inPoly(x, z, p)); return i < 0 ? Y : tops[i]; }, clear = (x, z, r) => !keep(x, z, r) && [[-r, -r], [r, -r], [r, r], [-r, r]].every(([a, b]) => inPoly(x + a, z + b, all) && at(x + a, z + b) === at(x, z));
  // seams in the roofing, then the coolers, ducts and hatches
  for (let x = -148; x < 95; x += 12) for (let z = -198; z < 78; z += 6) if (clear(x, z + 3, 3.1)) { const y = at(x, z + 3) + .03; quad('flat', [x - .09, y, z], [x + .09, y, z], [x + .09, y, z + 6], [x - .09, y, z + 6], dull); }
  let n = 0; for (let x = -142; x < 92; x += 21) for (let z = -190; z < 74; z += 19) { const h = Math.sin(x * 12.9 + z * 78.2) * 43758.5, q = h - Math.floor(h), px = x + q * 7, pz = z + (q * 7 % 1) * 6; if (q < .18 || !clear(px, pz, 4.2)) continue; const y = at(px, pz), w = 1.5 + q * .8, d = 1.1 + (q * 3 % 1) * .5; n++; lvl = 2;
    wbox(px - w, px + w, y, y + 1.5, pz - d, pz + d, ROOFUNIT); wbox(px - w - .1, px + w + .1, y, y + .25, pz - d - .1, pz + d + .1, '#8f897e'); cyl(px - w * .45, pz, y + 1.5, y + 1.68, .5, .5, 10, '#77736b'); cyl(px + w * .45, pz, y + 1.5, y + 1.68, .5, .5, 10, '#77736b'); if (q > .55) wbox(px + w, px + w + 2, y + .3, y + .95, pz - .35, pz + .35, '#d0ccc3'); }
  glow = 0; lvl = was; into = null; const mat = outMat(new THREE.MeshBasicMaterial()); ROOFTOP.m = [];
  for (const c of L.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(c.p.done(), 3)); g.setAttribute('uv', new THREE.BufferAttribute(c.u.done(), 2)); g.setAttribute('color', new THREE.BufferAttribute(c.c.done(), 3)); g.setAttribute('li', new THREE.BufferAttribute(c.l.done(), 4, true)); const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.name = 'rooftop'; m.visible = false; scene.add(m); ROOFTOP.m.push(m); }
}
const roofShow = () => { const on = cam.position.y > ROOFTOP.from && PL.lv === 2; for (const m of ROOFTOP.m || []) m.visible = on; };
