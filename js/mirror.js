// The mirror wall that closes off the space under the up escalator in the corner court, with massage chairs along it (js/massage.js).
// Remembered by somebody who shopped here. It is a real mirror: the hall is drawn a second time from behind the glass, and only while the glass is in view and near.
const MIRR = { e: ESC[1], half: .99, from: 1.75, to: 11.9, near: 17, k: 0, skip: 0, me: null, sig: '', rt: null };      // from, to: metres along the escalator
const underEsc = d => Math.max(0, Math.min(1, (d - 1.25) / 9.5)) * H1 - .3;      // how high the glass goes: up to the side of the escalator

function mirrorWall() {                         // the parts that stand still
  const { e, half: w, from: a, to: b } = MIRR, F = Frame(e.x - w, e.z, e.fx, e.fz), W = w * 2; lvl = 0;      // u across from the plaza side, d along the way up
  panel(F, 0, W, 0, underEsc(b), b, '#d39a7c', 'marbleflat', 4.6); for (const u of [0, W]) { box(F, u - .035, u + .035, 0, underEsc(b), b - .05, b + .02, '#b9bcbd'); box(F, u - .03, u + .03, 0, .12, a + .2, b, '#8d9092'); }
  later(0, F.poly(-.02, W + .02, .5, b + .05));
}
function buildMirror(scene) {
  const { e, half: w, from: a, to: b } = MIRR, P = [[a, 0], [b, 0], [b, underEsc(b)], [10.75, underEsc(10.75)]], v = []; for (const s of [-w, w]) for (const i of [0, 1, 2, 0, 2, 3]) v.push(e.x + s, P[i][1], e.z - P[i][0]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); MIRR.box = new THREE.Box3().setFromBufferAttribute(g.attributes.position);
  MIRR.rt = new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType }); MIRR.cam = new THREE.PerspectiveCamera(); MIRR.cam.layers.enable(5); MIRR.tm = new THREE.Matrix4();
  const m = MIRR.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: { value: MIRR.rt.texture }, uTM: { value: MIRR.tm }, uK: { value: 0 }, uLampI: LIT.lampI },
    vertexShader: 'varying vec4 vR;varying vec3 vP;uniform mat4 uTM;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vR=uTM*w;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec4 vR;varying vec3 vP;uniform sampler2D uT;uniform float uK;uniform vec3 uLampI;void main(){vec3 far=mix(vec3(.3,.23,.19),vec3(.46,.4,.35),smoothstep(0.,4.5,vP.y))*uLampI;vec3 c=far;if(uK>0.)c=mix(far,texture2D(uT,vR.xy/vR.w).rgb*vec3(.9,.93,.92),uK);
float s=abs(fract((vP.z+.1)/1.4)-.5)*1.4;c*=mix(.45,1.,smoothstep(.004,.012,s));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); m.name = 'mirror'; m.userData.where = 'in'; m.userData.lvl = 0; scene.add(m);
}
function meInGlass() {                          // your own figure, which only the mirror sees. When you already see yourself from outside, that one is in it as well
  if (!LIVE.fig) return; const F = MIRR.me ??= new Avatars(scene, 1, LIVE.fig.parts), sig = LIVE.look + '/' + LIVE.shirt + '/' + LIVE.gear; if (!started || PL.lv > 1 || WITH.seenMe || ME.on || ME.k || POL.me || POL.back || PL.toy || PL.train === 'ride') { F.hide(0); F.flush(); return; }
  if (MIRR.sig !== sig) { MIRR.sig = sig; F.hide(0); F.wear(0, LIVE.look, LIVE.shirt, LIVE.gear); } const v = Math.hypot(PL.vx, PL.vz), wave = LIVE.hand > 0 ? LIVE.hand : 0, sw = PL.ride ? 0 : Math.sin(PL.bob) * .55 * Math.min(1, v / 2.6);
  if (PL.seat) F.sit(0, PL.x, floorY(PL.lv, PL.x, PL.z), PL.z, PL.seat[3] + Math.PI, wave); else F.who[0].five = fiveOf(PL), F.stand(0, PL.x, PL.y, PL.z, PL.yaw + Math.PI, sw, wave); F.flush(); for (const m of [...F.all, ...Object.values(F.more)]) m.layers.set(5);
}
const _gf = new THREE.Frustum(), _gm = new THREE.Matrix4();
function drawMirror(out) {                      // once a frame, before the hall itself
  const M = MIRR.m; if (!M) return; const U = M.material.uniforms, p = cam.position, far = MIRR.box.distanceToPoint(p), x0 = MIRR.e.x, side = p.x > x0 ? 1 : -1, c = x0 + side * MIRR.half, R = MIRR.near - (tier > 1 ? 5 : 0);
  if (out || !M.visible || far > R || (p.x - c) * side < .02 || !_gf.setFromProjectionMatrix(_gm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).intersectsBox(MIRR.box)) { U.uK.value = 0; return; }
  const fresh = U.uK.value === 0 || MIRR.side !== side; U.uK.value = Math.min(1, (R - far) / 4); MIRR.side = side; if (!fresh && tier > 1 && (MIRR.skip = !MIRR.skip)) return;      // slower devices get a new image every other frame
  const b = R3.getDrawingBufferSize(new THREE.Vector2()), q = tier > 1 ? .5 : .8, w = Math.max(64, b.x * q | 0), h = Math.max(64, b.y * q | 0); if (MIRR.rt.width !== w || MIRR.rt.height !== h) MIRR.rt.setSize(w, h);
  const V = MIRR.cam, up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); V.position.set(2 * c - p.x, p.y, p.z); V.up.set(-up.x, up.y, up.z); V.lookAt(V.position.x - f.x, p.y + f.y, p.z + f.z); V.far = cam.far; V.updateMatrixWorld(); V.projectionMatrix.copy(cam.projectionMatrix);
  MIRR.tm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(V.projectionMatrix).multiply(V.matrixWorldInverse);
  { const pl = new THREE.Plane(new THREE.Vector3(side, 0, 0), -side * c - .005).applyMatrix4(V.matrixWorldInverse), v = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = V.projectionMatrix.elements, s = new THREE.Vector4((Math.sign(v.x) + e[8]) / e[0], (Math.sign(v.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v.multiplyScalar(2 / v.dot(s)); e[2] = v.x; e[6] = v.y; e[10] = v.z + 1; e[14] = v.w; V.projectionMatrixInverse.copy(V.projectionMatrix).invert(); }      // nothing between the glass and the eye behind it
  meInGlass(); const hide = scene.children.filter(m => m.visible && (m === M || m.name === 'tags' || m.name === 'land' || m.userData.where === 'out')), on = floorMats.map(m => m.uniforms.uOn.value); hide.forEach(m => { m.visible = false; }); floorMats.forEach(m => { m.uniforms.uOn.value = 0; });
  R3.setRenderTarget(MIRR.rt); R3.clear(); R3.render(scene, V); R3.setRenderTarget(null); hide.forEach(m => { m.visible = true; }); floorMats.forEach((m, i) => { m.uniforms.uOn.value = on[i]; });
}
