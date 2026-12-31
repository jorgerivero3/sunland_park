// The roof of the mall as you see it from the air. From the ground the walls hide it, so it is only drawn when you are up high.
// It is solid, with the skylights coming up through it: their glass and the cloth of the tents are clear from above, and the halls show below,
// lit up after dark. What stands on the roof (coolers, ducts) is a guess.
const ROOFTOP = { y: 12.72, food: 14.56, from: 15, on: false, L: [], cut: [], holes: [] }, ROOFTONE = ['#cfc8bb', '#c6bfb2', '#d6cfc2'], ROOFUNIT = '#bdbab2';
function outMesh(build, name, mat) {          // whatever build() draws, as things of its own instead of part of the grounds
  const L = into = new Map(), was = lvl, g0 = glow; lvl = 2; glow = 1; build(); glow = g0; lvl = was; into = null; mat ??= outMat(new THREE.MeshBasicMaterial());
  return [...L.values()].map(c => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(c.p.done(), 3)); g.setAttribute('uv', new THREE.BufferAttribute(c.u.done(), 2)); g.setAttribute('color', new THREE.BufferAttribute(c.c.done(), 3)); g.setAttribute('li', new THREE.BufferAttribute(c.l.done(), 4, true)); const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.name = name; scene.add(m); return m; });
}
// openings, each just inside the foot of the skylight that stands on it
const roofHoles = () => [...SKYLIGHTS.map(([a, b, c, ax]) => ax === 'x' ? rect(a + 1, b - 1, c - 4.2, c + 4.2) : rect(c - 4.2, c + 4.2, a + 1, b - 1)), oct(...CC, 11.3), oct(...DC, 14.5), oct(...SC, 8.2), ...SEARSROOMS.map(([a, b, c]) => rect(a[0] + .1, b[0] - .1, a[1] + .1, c[1] - .1)), [[-233.4, 3], [-230, -.4], [-162.1, -.4], [-162.1, 6.4], [-230, 6.4]]], tentHoles = () => FOOD.oc.map(c => oct(...c, FOOD.a - .32));
function clearGlass() {                       // a second, see-through copy of the panes and the tent cloth
  const mat = (day, night, tint) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { uNight: LIT.night, uD: { value: new THREE.Vector4(...C(day[0]), day[1]) }, uN: { value: new THREE.Vector4(...C(night[0]), night[1]) } }, vertexShader: 'attribute vec3 color;varying vec3 vP;varying float vC;void main(){vP=position;vC=color.g;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', extensions: { derivatives: true }, fragmentShader: `uniform float uNight;uniform vec4 uD,uN;varying vec3 vP;varying float vC;void main(){vec4 q=mix(uD,uN,uNight);vec3 n=normalize(cross(dFdx(vP),dFdy(vP))),e=normalize(cameraPosition-vP);float r=pow(1.-abs(dot(n,e)),3.);gl_FragColor=vec4(q.rgb*${tint},min(1.,q.a+r*mix(.45,.12,uNight)));}` });
  const pane = mat(['#a9cbdc', .16], ['#ffe2ae', .07], '1.'), cloth = mat(['#fffaf0', .42], ['#ffdca0', .3], '(.8+.2*vC)'), add = (g, m) => { const q = new THREE.Mesh(g, m); q.matrixAutoUpdate = false; q.renderOrder = 8; q.name = 'rooftop'; scene.add(q); ROOFTOP.L.push(q); };
  for (const m of scene.children.slice()) {
    if (m.userData.where !== 'roof' || !m.isMesh) continue; if (m.name === 'glaze') { m.userData.solid = 1; add(m.geometry, pane); continue; }
    const g = m.geometry, li = g.attributes.li.array, keep = [], off = []; for (let i = 0, n = li.length / 12; i < n; i++) (li[i * 12 + 1] ? off : keep).push(i); if (!off.length) continue; const order = keep.concat(off), h = new THREE.BufferGeometry();      // cloth goes to the end, so that it can be left off
    for (const k in g.attributes) { const q = g.attributes[k], w = q.itemSize * 3, o = q.array.slice(); order.forEach((from, to) => q.array.set(o.subarray(from * w, from * w + w), to * w)); h.setAttribute(k, new THREE.BufferAttribute(q.array.slice(keep.length * w), q.itemSize, q.normalized)); } ROOFTOP.cut.push([g, keep.length * 3]); add(h, cloth);
  }
}
function roofDeck() {
  const Y = ROOFTOP.y, dull = '#a9a294', all = OUTLINE.map(p => [p[0], p[1]]), food = FOOD.T[0], holes = roofHoles(), tents = tentHoles(); ROOFTOP.holes = [...holes, ...tents];
  surface(all, [...holes, food], Y, ROOFTONE[0], 'flat', 1, 0);      // in one piece: cut up small, the lit halls sparkle through the joints
  const high = [...ANCHORS.filter(a => a.n !== 'Sears').map(a => a.p), rect(43, 85, -15, 60), food], tops = high.map(p => { if (p === food) return ROOFTOP.food; const [x, z] = p[2]; const o = OUTLINE.reduce((b, q) => Math.hypot(q[0] - x, q[1] - z) < Math.hypot(b[0] - x, b[1] - z) ? q : b); return Math.max(Y + .3, o[2] - 1.1); });      // department stores, the movies and the food court stand higher
  high.forEach((p, i) => { surface(p, p === food ? tents : [], tops[i], ROOFTONE[1 + i % 2], 'flat', 1, 0); p.forEach((a, k) => { const b = p[(k + 1) % p.length]; quad('flat', [a[0], Y, a[1]], [b[0], Y, b[1]], [b[0], tops[i], b[1]], [a[0], tops[i], a[1]], '#d8cdbd'); }); });
  // what you may not build on: skylights, tents, the glass over Sears
  const keep = (x, z, r) => SKYLIGHTS.some(([a, b, c, ax]) => { const t = ax === 'x' ? x : z, o = ax === 'x' ? z : x; return t > a - r && t < b + r && Math.abs(o - c) < 7 + r; }) || [[CC, 13], [DC, 17], [SC, 10], ...FOOD.oc.map(c => [c, 9])].some(([c, q]) => Math.hypot(x - c[0], z - c[1]) < q + r) || x < -146 && z > -40;
  const at = (x, z) => { const i = high.findIndex(p => inPoly(x, z, p)); return i < 0 ? Y : tops[i]; }, clear = (x, z, r) => !keep(x, z, r) && [[-r, -r], [r, -r], [r, r], [-r, r]].every(([a, b]) => inPoly(x + a, z + b, all) && at(x + a, z + b) === at(x, z));
  for (let x = -148; x < 95; x += 12) for (let z = -198; z < 78; z += 6) if (clear(x, z + 3, 3.1)) { const y = at(x, z + 3) + .03; quad('flat', [x - .09, y, z], [x + .09, y, z], [x + .09, y, z + 6], [x - .09, y, z + 6], dull); }
  for (let x = -142; x < 92; x += 21) for (let z = -190; z < 74; z += 19) { const h = Math.sin(x * 12.9 + z * 78.2) * 43758.5, q = h - Math.floor(h), px = x + q * 7, pz = z + (q * 7 % 1) * 6; if (q < .18 || !clear(px, pz, 4.2)) continue; const y = at(px, pz), w = 1.5 + q * .8, d = 1.1 + (q * 3 % 1) * .5;
    wbox(px - w, px + w, y, y + 1.5, pz - d, pz + d, ROOFUNIT); wbox(px - w - .1, px + w + .1, y, y + .25, pz - d - .1, pz + d + .1, '#8f897e'); cyl(px - w * .45, pz, y + 1.5, y + 1.68, .5, .5, 10, '#77736b'); cyl(px + w * .45, pz, y + 1.5, y + 1.68, .5, .5, 10, '#77736b'); if (q > .55) wbox(px + w, px + w + 2, y + .3, y + .95, pz - .35, pz + .35, '#d0ccc3'); }
}
function roofTop() {
  ROOFTOP.L = outMesh(roofDeck, 'rooftop'); clearGlass(); for (const m of ROOFTOP.L) m.visible = false;
  // indoors, only what lies near a skylight can be seen from up here
  const near = (x, z, r) => ROOFTOP.holes.some(p => { const X = p.map(a => a[0]), Z = p.map(a => a[1]); return Math.hypot(Math.max(0, Math.min(...X) - x, x - Math.max(...X)), Math.max(0, Math.min(...Z) - z, z - Math.max(...Z))) < r; });
  for (const m of scene.children) { if (m.userData.where !== 'in' || !m.isMesh || m.isInstancedMesh) continue; const g = m.geometry; g.computeBoundingBox(); const b = g.boundingBox, x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2, X = (b.max.x - b.min.x) / 2, Z = (b.max.z - b.min.z) / 2; m.userData.under = near(x, z, Math.hypot(X, Z) + 14); }
}
function roofShow() {                          // called just before each picture. True while you look down on the roof
  const R = ROOFTOP, on = started && PL.lv === 2 && cam.position.y > R.from + (R.on ? -1 : 0); if (on !== R.on) { R.on = on; for (const m of R.L) m.visible = on; for (const [g, n] of R.cut) g.setDrawRange(0, on ? n : Infinity); } for (const m of SEARSPANES) m.visible = PL.lv === 2 && !(on && m.name === 'searsroof') || !started;      // the dark glass of Sears is dark only from the lot
  return on;
}
