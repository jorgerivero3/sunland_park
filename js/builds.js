// Body builds, for you and for everybody else in the mall. One table of proportions, and one small piece of shader that shapes the same few models to it.
// How much wider than the medium one, part by part: hip, waist, chest, shoulder, then arm, thigh and ankle, then how far the arms hang out to the side.
const BUILDS = [      // in the order they travel. 0 is the figure everybody had before there was a choice, so nobody's look changed
  ['Medium', 0, 0, 0, 0, 0, 0, 0, 0], ['Slim', -.1, -.12, -.1, -.08, -.14, -.15, -.12, -.01], ['Athletic', .08, .03, .13, .15, .24, .12, .06, .05],
  ['Curvy', .26, .08, .17, .04, .13, .27, .06, .06], ['Stocky', .19, .27, .2, .15, .28, .24, .15, .08], ['Full', .4, .44, .37, .17, .38, .4, .18, .13]], BUILDROW = [1, 0, 2, 3, 4, 5];      // BUILDROW: the order in the picker
const MIX = [.27, .15, .14, .15, .14, .15], buildOf = r => { let i = 0; while (i < 5 && (r -= MIX[i]) >= 0) i++; return i; };      // who you meet in the halls: r from 0 to 1
const reach = (b, w = .215) => { const [, , , , s, a, t, , o] = BUILDS[b]; return { w: w * (1 + s), arm: 1 + a, out: o, leg: .172 * (1 + BUILDS[b][1]) - .088 * (1 + t) }; };      // where the arms and legs go on a build: how far out the shoulder is, how thick the arm, how far out the hip, so that the thigh ends where the shirt does
const trunkOf = b => BUILDS[b].slice(1, 5), legOf = (b, sat, shin) => { const [, , , , , , t, a] = BUILDS[b], k = (t + a) / 2; return [sat && shin ? k : t, sat && !shin ? k : a, 0, 0]; };
const BUILDGL = `attribute vec4 aBuild;
float wideAt(float y){float w=mix(aBuild.x,aBuild.y,smoothstep(.95,1.1,y));w=mix(w,aBuild.z,smoothstep(1.12,1.29,y));w=mix(w,aBuild.w,smoothstep(1.3,1.4,y));return w*mix(.45,1.,smoothstep(0.,.75,y))*(1.-smoothstep(1.43,1.5,y));}
float frontAt(float y){float q=(y-1.09)/.17;return .15*max(0.,aBuild.y-.08)*exp(-q*q);}
vec3 builtAt(vec3 p,bool leg){if(leg){p.xz*=1.+mix(aBuild.x,aBuild.y,clamp(-p.y/.84,0.,1.));return p;}float w=wideAt(p.y);p.x*=1.+w;p.z=p.z*(1.+.85*w)+frontAt(p.y)*clamp(p.z/.1,0.,1.);return p;}
vec3 builtNormal(vec3 n,vec3 p,bool leg){if(leg)return n;float w=wideAt(p.y),d=(wideAt(p.y+.01)-wideAt(p.y-.01))/.02,f=(frontAt(p.y+.01)-frontAt(p.y-.01))/.02*clamp(p.z/.1,0.,1.),a=n.x/(1.+w),c=n.z/(1.+.85*w);return normalize(vec3(a,n.y-a*p.x*d-c*(p.z*.85*d+f),c));}
`;
const shapeShader = (s, leg) => { s.vertexShader = BUILDGL + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nobjectNormal=builtNormal(objectNormal,position,${leg});`).replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed=builtAt(transformed,${leg});`); };
function buildMat(m, leg) { const was = m.onBeforeCompile, key = m.customProgramCacheKey; m.onBeforeCompile = s => { was(s); shapeShader(s, leg ? 'true' : 'false'); }; m.customProgramCacheKey = () => 'build' + (leg ? 1 : 0) + key.call(m); return m; }      // the shoppers' plain cloth, shaped
function buildSlots(g0, n) { const g = new THREE.BufferGeometry(), t = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); t.setUsage(THREE.DynamicDrawUsage); for (const a in g0.attributes) g.setAttribute(a, g0.attributes[a]); if (g0.index) g.setIndex(g0.index); g.setAttribute('aBuild', t); return g; }      // the same model, with room for n people's builds
function setBuild(m, i, v) { const a = m.geometry.attributes.aBuild; a.setXYZW(i, ...v); a.needsUpdate = true; }

// ---- the picker's little figures: drawn from the same numbers, on the shape you have -------------------------------------------------------------------
function buildPic(b, style, col) {
  const Y = [.9, .98, 1.1, 1.24, 1.38, 1.45, 1.5], W = [[.168, .17, .156, .167, .184, .16, .055], [.168, .169, .165, .186, .208, .18, .058], [.18, .178, .143, .15, .164, .134, .052]][style], [h, w, c, s] = trunkOf(b), D = [h, h, w, w + (c - w) * .8, s, s * .7, 0], R = reach(b, [.198, .222, .179][style]), L = legOf(b), f = v => (v * 100).toFixed(1);
  const side = g => Y.map((y, i) => f(g * W[i] * (1 + D[i])) + ' ' + f(-y)), k = 5 * R.arm * [1, 1.14, .88][style], x = R.w - .02, X = x + Math.sin(.12 + R.out) * .5, leg = g => { const a = .088 * (1 + L[0]), z = .07 * (1 + L[1]), o = R.leg; return `M${f(g * o - a)} -92L${f(g * o + a)} -92L${f(g * o + z)} -4L${f(g * o - z)} -4Z`; };
  return `<svg viewBox="-42 -184 84 186" aria-hidden="true" fill="${col}"><ellipse cx="0" cy="-166" rx="10" ry="13"/><path d="M-5 -158H5V-148H-5Z"/><path d="M${side(1).join('L')}L${side(-1).reverse().join('L')}Z" stroke="${col}" stroke-width="2" stroke-linejoin="round"/><path d="${leg(1)}${leg(-1)}"/><path d="M${f(x)} -138L${f(X)} -88M${f(-x)} -138L${f(-X)} -88" stroke="${col}" stroke-width="${(k * 2).toFixed(1)}" stroke-linecap="round"/></svg>`;
}
