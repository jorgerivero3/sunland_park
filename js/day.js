// Day and night. One real minute is one mall hour, and the clock is the same for everybody, so friends see the same sky.
// The date is late August 2003: sunrise about 6:40, sunset about 7:30, a full moon. The stores close at 9 and open again at 7.
// Nothing here is baked: every surface keeps its own color and a note of where its light comes from, and sun, sky and lamps are added as you look.
const OPENS = 7, SHUTS = 23, V3 = (x = 1, y = x, z = x) => ({ value: new THREE.Vector3(x, y, z) });
const DAY = { set: null, off: FRESH.off, h: 12, alt: 30, exp: .8, expNow: .8, out: false, told: '' };
const LIT = { sun: V3(0, 1, 0), moon: V3(0, 1, 0), s: V3(), a: V3(), g: V3(), hz: V3(), dayI: V3(), lampI: V3(), tent: V3(0), patch: V3(0), farS: V3(), farA: V3(), far: V3(), shut: { value: 0 }, night: { value: 0 }, win: { value: 0 }, t: { value: 0 }, out: { value: 0 }, water: V3(), waterO: V3(), wax: { value: null }, grime: { value: 0 }, gloss: { value: 0 },      // the marble: where it has been polished, how much the day has dulled it, how strongly the polish shows
 
  pool: { value: null }, poolB: { value: new THREE.Vector4(OX, OZ, OW, OH) }, shade: { value: null }, holes: { value: null }, holesB: { value: new THREE.Vector4(-150, -156, 196, 204) }, roads: { value: null } };
// Around New Year's (December 28 to January 1, El Paso time) the clock runs half a day ahead, so that a mall midnight falls on the real one. The server counts its nights the same way (partyShift in api/_mall.js)
const partyDays = t => { const d = new Date(t - 252e5), m = d.getUTCMonth(), n = d.getUTCDate(); return m === 11 ? n > 27 : m === 0 && n < 2; }, partyOn = () => typeof NYE !== 'undefined' && NYE.set !== null ? NYE.set : partyDays(Date.now() + DAY.off);
const mallNow = () => { const t = Date.now() + DAY.off; return partyDays(t) ? t + 720000 : t; };
const mallHour = () => DAY.set !== null ? (DAY.set % 24 + 24) % 24 : (mallNow() / 60000) % 24;
const clockText = (h, step = 1) => { const m = Math.floor(h * 60 / step + 1e-6) * step % 1440, q = Math.floor(m / 60); return (q % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (q < 12 ? ' AM' : ' PM'); };
const hourText = h => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM'), storesOpen = (h = DAY.h) => h >= OPENS && h < SHUTS;
// sun and moon over El Paso: [x, y, z] in the mall's own axes, which are turned 6 degrees
function overhead(h, noon, decl) { const f = 31.82 * Math.PI / 180, H = (h - noon) * Math.PI / 12, d = decl * Math.PI / 180, y = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H), n = Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(H), e = -Math.cos(d) * Math.sin(H); return [n * -.10453 + e * .99452, y, n * -.99452 + e * -.10453]; }
const ramp = (T, a, o) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < a) i++; const p = T[i], q = T[i + 1], t = Math.max(0, Math.min(1, (a - p[0]) / (q[0] - p[0]))); for (let k = 0; k < 3; k++) _r[k] = p[k + 1] + (q[k + 1] - p[k + 1]) * t; if (o) o.value.set(_r[0], _r[1], _r[2]); return _r; }, _r = [0, 0, 0];
// how things look at each height of the sun, in degrees above or below the horizon
const SKYBOOK = {
  s: [[-1.2, 0, 0, 0], [0, .42, .13, .035], [2, .95, .38, .12], [6, 1.25, .68, .3], [12, 1.34, .92, .5], [25, 1.25, 1.02, .7], [45, 1.2, 1.06, .84], [70, 1.16, 1.07, .92]],                             // the sun itself
  a: [[-18, .019, .024, .045], [-12, .028, .034, .066], [-8, .055, .062, .12], [-5, .11, .115, .2], [-2, .21, .2, .3], [0, .31, .285, .38], [4, .45, .42, .5], [10, .56, .55, .64], [25, .66, .69, .78], [45, .64, .72, .88], [70, .62, .72, .92]],      // light from above
  g: [[-18, .006, .007, .012], [-12, .011, .012, .02], [-8, .024, .024, .04], [-5, .05, .045, .065], [-2, .1, .08, .1], [0, .16, .125, .13], [4, .28, .21, .18], [10, .4, .32, .26], [25, .5, .42, .34], [45, .56, .48, .4], [70, .58, .5, .42]],         // and back up off the ground
  hz: [[-18, .015, .015, .021], [-12, .033, .029, .043], [-8, .085, .06, .08], [-5, .19, .12, .13], [-2, .38, .22, .2], [0, .52, .3, .24], [4, .68, .45, .33], [10, .76, .56, .43], [25, .76, .62, .52], [45, .72, .67, .64], [70, .7, .69, .7]],
  dayI: [[-18, .004, .006, .013], [-12, .01, .013, .03], [-6, .06, .07, .15], [-2, .22, .2, .3], [0, .4, .32, .36], [4, .68, .56, .49], [10, .87, .79, .71], [25, 1, 1, 1], [45, 1.09, 1.11, 1.13], [70, 1.13, 1.17, 1.21]],      // through the skylights
  patch: [[20, 0, 0, 0], [30, .85, .72, .5], [45, 1.08, .98, .78], [70, 1.2, 1.12, .96]],
  zen: [[-18, .0028, .0042, .0125], [-10, .008, .013, .04], [-5, .025, .045, .12], [0, .07, .13, .3], [6, .11, .24, .5], [20, .13, .32, .66], [60, .1, .29, .66]],
  mid: [[-18, .0075, .0095, .022], [-10, .03, .034, .08], [-5, .115, .115, .24], [0, .34, .31, .45], [6, .45, .52, .68], [20, .42, .62, .85], [60, .36, .59, .9]],
  hor: [[-18, .02, .019, .026], [-10, .062, .043, .07], [-5, .19, .115, .15], [0, .42, .262, .27], [6, .68, .49, .37], [20, .93, .73, .52], [60, .76, .82, .88]],
  glow: [[-16, 0, 0, 0], [-12, .05, .017, .013], [-8, .27, .077, .026], [-4, .86, .235, .03], [0, 1.08, .32, .04], [6, .62, .25, .045], [18, .1, .05, .01], [30, 0, 0, 0]],
  belt: [[-8, 0, 0, 0], [-4, .05, .02, .045], [-1, .15, .06, .1], [3, .09, .045, .05], [8, 0, 0, 0]],
  cl: [[-18, .022, .021, .027], [-9, .06, .034, .05], [-5, .42, .14, .13], [-1, 1.15, .42, .2], [3, 1.2, .72, .42], [10, 1.08, .88, .72], [25, 1, .93, .86], [70, 1.02, 1, .99]],
  cd: [[-18, .018, .018, .025], [-9, .035, .03, .05], [-5, .11, .08, .13], [-1, .38, .26, .32], [3, .66, .48, .47], [10, .92, .8, .74], [25, 1, .93, .86], [70, 1.02, 1, .99]],
  exp: [[-18, 1.28, 0, 0], [-6, 1.08, 0, 0], [0, .92, 0, 0], [10, .83, 0, 0], [25, .8, 0, 0], [45, .73, 0, 0], [70, .69, 0, 0]],
};
const SKYU = { uSun: V3(0, 1, 0), uMoon: LIT.moon, uZen: V3(), uMid: V3(), uHor: V3(), uGlow: V3(0), uBelt: V3(0), uCl: V3(), uCd: V3(), uHz: LIT.hz, uDisc: V3(0), uCity: V3(0), uStar: { value: 0 }, uMoonK: { value: 0 }, uT: LIT.t, uRot: { value: new THREE.Matrix3() } };
const ease = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
function stepDay(dt) {
  const h = DAY.h = mallHour(), sun = overhead(h, 13.1, 9.5), moon = overhead(h, 1.1, -9.5), a = DAY.alt = Math.asin(sun[1]) / Math.PI * 180, ma = Math.asin(moon[1]) / Math.PI * 180, B = SKYBOOK; LIT.t.value = (LIT.t.value + dt) % 3600;
  for (const k of ['s', 'a', 'g', 'hz', 'dayI', 'patch']) ramp(B[k], a, LIT[k]); ramp(B.zen, a, SKYU.uZen); ramp(B.mid, a, SKYU.uMid); ramp(B.hor, a, SKYU.uHor); ramp(B.glow, a, SKYU.uGlow); ramp(B.belt, a, SKYU.uBelt); ramp(B.cl, a, SKYU.uCl); ramp(B.cd, a, SKYU.uCd); DAY.exp = ramp(B.exp, a)[0];
  // once the sun is well down the moon takes its place
  const night = LIT.night.value = 1 - ease(-1.6, 2.6, a), mk = ease(0, 16, ma) * ease(-4, -9, a); LIT.moon.value.set(...moon); LIT.sun.value.set(...(a < -4 ? moon : sun)); if (a < -4) LIT.s.value.set(.05 * mk, .063 * mk, .105 * mk);
  { const d = LIT.sun.value; if (d.y < .02) { d.y = .02; d.normalize(); } } SKYU.uSun.value.set(...sun); { const q = 1 - ease(3, 16, a); SKYU.uDisc.value.copy(ramp(B.s, Math.max(-1.2, a)) && _v.set(..._r)).multiply(_m.set(1.1 - .1 * q, 1.1 - .42 * q, 1.1 - .66 * q)); } SKYU.uCity.value.set(.075, .04, .016).multiplyScalar(ease(0, -10, a)); SKYU.uStar.value = ease(-5, -14, a); SKYU.uMoonK.value = ease(2, -8, a) * .92 + .08; SKYU.uRot.value.copy(starTurn(h));
  // the mountains keep the sun a little longer than the lots do
  ramp(B.s, a < -4 ? -9 : a + 1.4, LIT.farS); if (a < -4) LIT.farS.value.copy(LIT.s.value); LIT.farS.value.multiply(_v.set(1.2, 1.29, 1.5)); LIT.farA.value.copy(LIT.a.value).multiply(_v.set(1.52, 1.45, 1.28)); LIT.far.value.copy(LIT.a.value).multiplyScalar(.62).add(_v.copy(LIT.s.value).multiplyScalar(.46)).multiply(_v.set(1.02, 1.12, 1.24));
  // indoors: the lamps hold steady, a few go off once the stores are shut
  const late = ease(SHUTS + .2, SHUTS + .8, h) + 1 - ease(6.3, 6.9, h); LIT.lampI.value.setScalar(1 + .04 * night - .36 * Math.min(1, late)); LIT.tent.value.set(.44, .37, .28).multiplyScalar(night * (1 - .3 * Math.min(1, late))); LIT.shut.value = h > 12 ? ease(SHUTS + .04, SHUTS + .42, h) : 1 - ease(6.62, 6.96, h); LIT.win.value = h > 12 ? .8 - .5 * ease(21.5, 24, h) : .3 - .22 * ease(0, 3, h) + .3 * ease(4.6, 6.2, h);
  LIT.water.value.copy(LIT.dayI.value).multiplyScalar(.5).addScalar(.5 * LIT.lampI.value.x); LIT.waterO.value.copy(LIT.far.value).multiplyScalar(.96).addScalar(.4 * night);
}
{ const b = new THREE.DataTexture(new Uint8Array(4), 1, 1); b.needsUpdate = true; for (const k of ['pool', 'roads', 'shade', 'holes']) LIT[k].value = b; }
const _v = new THREE.Vector3(), _m = new THREE.Vector3(), _m3 = new THREE.Matrix3(), _m4 = new THREE.Matrix4(), POLE = new THREE.Vector3(-.10453 * .8496, .5274, -.99452 * .8496).normalize(), starTurn = h => _m3.setFromMatrix4(_m4.makeRotationAxis(POLE, h / 24 * Math.PI * 2));

// ---- indoor surfaces: li = how much of the light here is daylight, glow of the fabric roofs at night, which store it is in ------------------
const DAY_IN = 'attribute vec4 li;uniform vec3 uDayI,uLampI,uTent;uniform float uShut;vec3 roomLight(){vec3 L=mix(uLampI,uDayI,li.x)+uTent*li.y;if(li.z>0.)L*=mix(1.,.085,smoothstep(li.z*.86,li.z*.86+.14,uShut));return L;}\n';
function dayMat(m) { m.onBeforeCompile = s => { Object.assign(s.uniforms, { uDayI: LIT.dayI, uLampI: LIT.lampI, uTent: LIT.tent, uShut: LIT.shut }); s.vertexShader = DAY_IN + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb*=roomLight();'); }; m.customProgramCacheKey = () => 'dayin'; return m; }

// ---- outdoor surfaces: li = lights itself, a window (and when it is lit), -, letters that light up. Each face is lit by the way it points -------
const OUT_V = 'attribute vec3 color;attribute vec4 li;varying vec3 vP,vC;varying vec2 vU;varying vec4 vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vC=color;vU=uv;vL=li;gl_Position=projectionMatrix*viewMatrix*w;}';
const POOLFN = 'uniform sampler2D uPool;uniform vec4 uPB;uniform float uNight;vec3 poolAt(vec3 p,vec3 n){vec4 q=texture2D(uPool,(p.xz+n.xz*1.4-uPB.xy)/uPB.zw);float h=p.y-q.a*20.;return q.rgb*q.rgb*2.4*uNight*(n.y>.5?1.:n.y<-.5?.25:.28+.5*(1.-smoothstep(1.5,9.5,h)));}\n';
const OUT_F = 'varying vec3 vP,vC;varying vec2 vU;varying vec4 vL;uniform vec3 uSun,uS,uA,uG;uniform float uWin;\n#ifdef MAP\nuniform sampler2D map;\n#endif\n' + POOLFN + `void main(){vec4 t=vec4(1.);
#ifdef MAP
t=texture2D(map,vU);
#endif
#ifdef CUT
if(t.a<CUT)discard;
#endif
vec3 a=t.rgb*vC,n=normalize(cross(dFdx(vP),dFdy(vP)));vec3 L=uA*(.5+.5*n.y)+uG*(.5-.5*n.y)+uS*max(0.,dot(n,uSun));if(uNight>.004)L+=poolAt(vP,n);vec3 c=a*L;
if(vL.x>.5)c=a*(1.+.12*uNight);
if(vL.y>.002&&vL.y<uWin)c+=mix(vec3(1.,.6,.26),vec3(.72,.86,1.),step(.82,fract(vL.y*91.)))*(.2+.5*fract(vL.y*37.))*uNight;
if(vL.w>.5){
#ifdef CUT
c=mix(c,vC*5.+vec3(.05,.16,.13),uNight);
#else
float k=1.-smoothstep(.2,.5,dot(t.rgb,vec3(.3,.5,.2)));c=mix(a*max(L,vec3(.12)),vec3(1.,.93,.8)*1.12,k*uNight);
#endif
}
if(vL.z>.5)c=mix(c,vec3(1.,.99,.96)*1.2,smoothstep(.45,.75,dot(t.rgb,vec3(.3,.5,.2)))*uNight);
gl_FragColor=vec4(c,t.a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const OUTSIDE = () => ({ uSun: LIT.sun, uS: LIT.s, uA: LIT.a, uG: LIT.g, uPool: LIT.pool, uPB: LIT.poolB, uNight: LIT.night, uWin: LIT.win });
function outMat(m) { const d = {}, u = OUTSIDE(); if (m.map) { d.MAP = ''; u.map = { value: m.map }; } if (m.alphaTest) d.CUT = m.alphaTest.toFixed(2); return new THREE.ShaderMaterial({ side: THREE.DoubleSide, extensions: { derivatives: true }, defines: d, uniforms: u, vertexShader: OUT_V, fragmentShader: OUT_F, transparent: m.transparent, depthWrite: m.depthWrite, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits }); }
// moving things (people, cars) are lit by the scene's own lamps; out in the lots the posts and the building's shadow count too
function poolMat(m) { m.onBeforeCompile = s => { Object.assign(s.uniforms, { uPool: LIT.pool, uPB: LIT.poolB, uNight: LIT.night, uOut: LIT.out, uShade: LIT.shade }); s.vertexShader = 'uniform sampler2D uPool,uShade;uniform vec4 uPB;uniform float uOut;varying vec4 vPool;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPool=vec4(0.);if(uOut>.5){vec4 wq=vec4(position,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nwq=modelMatrix*wq;vec2 pq=(wq.xz-uPB.xy)/uPB.zw;vec4 pt=texture2D(uPool,pq);vPool=vec4(pt.rgb*pt.rgb*2.4,texture2D(uShade,pq).a*step(wq.y-pt.a*20.,5.));}'); s.fragmentShader = 'uniform float uNight;varying vec4 vPool;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vPool.rgb*uNight*(.42+.5*max(0.,vNormal.y));').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=1.-vPool.a*.9;'); }; m.customProgramCacheKey = () => 'poolmat'; return m; }
// far houses, trees and traffic: one light for all of them, and windows that come on after dark
function farMat(m, panes) { m.onBeforeCompile = s => { Object.assign(s.uniforms, { uFar: LIT.far, uWin: LIT.win, uNight: LIT.night }); s.vertexShader = 'uniform vec3 uFar;uniform float uWin,uNight;\n' + (panes ? 'attribute float pane;\n' : '') + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb*=uFar;' + (panes ? 'if(pane>.5){float q=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*437.5);vColor.rgb+=vec3(1.,.62,.28)*.9*uNight*step(q,uWin*.72);}' : '')); }; m.customProgramCacheKey = () => panes ? 'farpane' : 'far'; return m; }

// ---- where the sun can come through: glazing, the wells under it, the openings in the upper floor --------------------------------------------
function holesTexture() {
  const [x0, z0, w, d] = LIT.holesB.value.toArray(), W = w * 4, H = d * 4, a = new Uint8Array(W * H * 4), G = { x: x0, z: z0, c: .25, w: W, h: H }, on = (p, k, v = 255) => fillPoly(p, i => { a[i * 4 + k] = v; }, G), strip = (s, a, b, r0, r1) => s[3] === 'x' ? rect(a, b, s[2] + r0, s[2] + r1) : rect(s[2] + r0, s[2] + r1, a, b);
  for (const s of SKYLIGHTS) { for (let t = s[0] + 1.75; t < s[1] - 1.8; t += 2) for (const [p, q] of [[-2.8, -.14], [.14, 2.8]]) on(strip(s, t, Math.min(s[1] - 1.7, t + 1.7), p, q), 0); on(strip(s, s[0] + .4, s[1] - .4, -5.6, 5.6), 1); }
  { const c = CC, pie = (r0, r1, i) => { const A = i / 16 * 6.2832 + .3927 + .03, B = (i + 1) / 16 * 6.2832 + .3927 - .03; return [[c[0] + Math.cos(A) * r0, c[1] + Math.sin(A) * r0], [c[0] + Math.cos(A) * r1, c[1] + Math.sin(A) * r1], [c[0] + Math.cos(B) * r1, c[1] + Math.sin(B) * r1], [c[0] + Math.cos(B) * r0, c[1] + Math.sin(B) * r0]]; }; for (let i = 0; i < 16; i++) { on(pie(7.7, 9.35, i), 0); on(pie(9.6, 11.3, i), 0); on(pie(.5, 3.7, i), 0); } on(oct(c[0], c[1], 11.7), 1); }
  for (const v of VOIDS) on(v.p, 2); const t = new THREE.DataTexture(a, W, H, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
const BEAM_F = 'uniform sampler2D uHoles;uniform vec4 uHB;uniform vec3 uPatch,uSunD;uniform float uFY;vec3 sunOnFloor(vec2 w){if(uPatch.r<.01)return vec3(0.);vec2 k=uSunD.xz/uSunD.y;float s=texture2D(uHoles,(w+k*(14.6-uFY)-uHB.xy)/uHB.zw).r*texture2D(uHoles,(w+k*(10.9-uFY)-uHB.xy)/uHB.zw).g;if(uFY<3.)s*=texture2D(uHoles,(w+k*(6.-uFY)-uHB.xy)/uHB.zw).b;return uPatch*s;}\n';
// the slanting light you can see in the air under a skylight. It leans the way the sun does
function lightShafts(scene) {
  const P = [], T = []; for (const [a, b, c, ax] of [...SKYLIGHTS, SEARSKY]) for (let t = a + 4; t < b - 5; t += 7) for (const [o, w] of [[1.4, 1.3], [-1.6, 1], [.2, .8]]) for (const q of [0, 1]) { const e = q ? [0, w] : [w, 0], at = (k, s) => ax === 'x' ? [t + o + e[0] * k, 14, c + o + e[1] * k] : [c + o + e[1] * k, 14, t + o + e[0] * k], A = at(0), B = at(1); for (const [p, s] of [[A, 0], [B, 0], [B, 1], [A, 0], [B, 1], [A, 1]]) { P.push(...p); T.push(s); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(T, 1)); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uSunD: LIT.sun, uPatch: LIT.patch }, vertexShader: 'attribute float aT;uniform vec3 uSunD;varying float vT;void main(){vT=aT;vec3 p=position-uSunD/uSunD.y*(position.y-6.)*aT;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'uniform vec3 uPatch;varying float vT;void main(){gl_FragColor=vec4(uPatch*.013*(1.-vT*.6),1.);\n#include <colorspace_fragment>\n}' })); m.name = 'shaft'; m.userData.where = 'in'; m.frustumCulled = false; m.renderOrder = 6; m.matrixAutoUpdate = false; scene.add(m); DAY.shafts = m;
}
// the building's own shadow on the lots, redrawn as the sun moves
const SHN = 324;
function shadeStep(force) {
  const S = shadeStep; if (!S.c) { [S.c, S.g] = canvas(SHN, SHN); const t = S.t = new THREE.CanvasTexture(S.c); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; LIT.shade.value = t; } const d = LIT.sun.value, now = performance.now(); if (!force && (!DAY.out || now - (S.at || 0) < 700)) return; S.at = now;
  const g = S.g, k = SHN / OW, r = Math.min(190, 15.5 / Math.max(.05, d.y) * Math.hypot(d.x, d.z)), l = Math.hypot(d.x, d.z) || 1, ex = -d.x / l * r, ez = -d.z / l * r, n = Math.ceil(r / 2.5) + 1; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, SHN, SHN); if (LIT.s.value.x < .004) { S.t.needsUpdate = true; return; }
  g.fillStyle = '#000'; for (let i = 0; i <= n; i++) { g.setTransform(k, 0, 0, k, (ex * i / n - OX) * k, (ez * i / n - OZ) * k); g.beginPath(); OUTLINE.forEach((p, j) => g[j ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fill(); } S.t.needsUpdate = true;
}
// the lamps that light people, cars and the train
function castLight() {
  const L = DAY.lights; if (!L) return; const [H, D] = L, out = DAY.out = PL.lv === 2 && started; LIT.out.value = out ? 1 : 0; const room = CINEMA.at ? .22 : CLOSE.zones.has(zoneAt(PL.lv, PL.x, PL.z)) ? 1 - .84 * LIT.shut.value : 1;
  scene.background.setRGB(...LIT.hz.value.toArray(), THREE.LinearSRGBColorSpace);
  if (out) { const a = LIT.a.value, s = LIT.s.value, g = LIT.g.value, m = Math.max(a.x, a.y, a.z), q = Math.max(s.x, s.y, s.z, .0001), e = Math.max(g.x, g.y, g.z); H.color.setRGB(a.x / m, a.y / m, a.z / m, THREE.LinearSRGBColorSpace); H.groundColor.setRGB(g.x / m, g.y / m, g.z / m, THREE.LinearSRGBColorSpace); H.intensity = 3.05 * m; D.color.setRGB(s.x / q, s.y / q, s.z / q, THREE.LinearSRGBColorSpace); D.intensity = 2.3 * q; D.position.copy(LIT.sun.value).multiplyScalar(10); }
  else { H.color.set('#fff6ea'); H.groundColor.set('#b98e78'); const k = LIT.lampI.value.x; H.intensity = 2.5 * k * room; D.color.set('#fff1dc'); D.intensity = 1.5 * k * room; D.position.set(-3, 8, 4); }
}
