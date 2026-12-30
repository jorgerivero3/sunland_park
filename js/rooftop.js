// The mall from the air. From the ground none of this shows. Up high the roof turns to glass: skylights and ceilings are left out, so you
// look down into the stores and halls.
const ROOFTOP = { y: 12.72, from: 15, on: false, L: [], cut: [] };
function outMesh(build, name, mat) {          // whatever build() draws, as things of its own instead of part of the grounds
  const L = into = new Map(), was = lvl, g0 = glow; lvl = 2; glow = 1; build(); glow = g0; lvl = was; into = null; mat ??= outMat(new THREE.MeshBasicMaterial());
  return [...L.values()].map(c => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(c.p.done(), 3)); g.setAttribute('uv', new THREE.BufferAttribute(c.u.done(), 2)); g.setAttribute('color', new THREE.BufferAttribute(c.c.done(), 3)); g.setAttribute('li', new THREE.BufferAttribute(c.l.done(), 4, true)); const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.name = name; scene.add(m); return m; });
}
function ceilingsLast() {                      // ceilings go to the end of every indoor piece, so that they can be left off
  for (const m of scene.children) {
    if (m.userData.where !== 'in' || !m.isMesh || m.isInstancedMesh || !m.geometry.attributes.li || m.geometry.index) continue; const g = m.geometry, p = g.attributes.position.array, n = p.length / 9, keep = [], off = [];
    for (let i = 0; i < n; i++) { const a = p[i * 9 + 1], b = p[i * 9 + 4], c = p[i * 9 + 7]; (Math.min(a, b, c) > 10.4 || Math.min(a, b, c) > 8.7 && Math.max(a, b, c) - Math.min(a, b, c) < .12 ? off : keep).push(i); }
    if (!off.length) continue; const order = keep.concat(off); for (const k in g.attributes) { const q = g.attributes[k], w = q.itemSize * 3, o = q.array.slice(); order.forEach((from, to) => { q.array.set(o.subarray(from * w, from * w + w), to * w); }); } ROOFTOP.cut.push([g, keep.length * 3]);
  }
}
function roofTop() {
  const Y = ROOFTOP.y, all = OUTLINE.map(p => [p[0], p[1]]), cast = '#8fb7c4'; ceilingsLast();
  const pane = outMat(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); pane.fragmentShader = pane.fragmentShader.replace('gl_FragColor=vec4(c,t.a)', 'gl_FragColor=vec4(c,.1)');
  const P = outMesh(() => surface(all, [], Y, cast, 'flat'), 'rooftop', pane); P.forEach(m => { m.renderOrder = 8; });
  const B = outMesh(() => { surface(all, [], -.35, '#94877a', 'flat'); for (const p of [rect(43, 85, -15, 60), rect(-14, 26, 44, 62)]) surface(p, [], H1 - .3, '#94877a', 'flat'); }, 'rooftop');      // a plain floor where nothing was built
  ROOFTOP.L = [...P, ...B]; for (const m of ROOFTOP.L) m.visible = false;
}
function roofShow() {                          // called just before each picture. True while the mall lies open under you
  const R = ROOFTOP, on = started && PL.lv === 2 && cam.position.y > R.from + (R.on ? -1 : 0); if (on !== R.on) { R.on = on; for (const m of R.L) m.visible = on; for (const [g, n] of R.cut) g.setDrawRange(0, on ? n : Infinity); }
  return on;
}
