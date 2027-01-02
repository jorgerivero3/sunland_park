// Dancing, for whoever is visiting: the button with the dancer, G on a keyboard, or the one that comes up on the dance floors of the mariachi, the DJ and the rock band. You see yourself from a few steps
// away, and can walk, look around, sip, toast and wave as you go on. What you hold stays in your hand. Everybody nearby is on the same beat: the mariachi's where you hear them.
const DANCE = { on: false, me: { k: 0, b: 0, p: null } }, BPM = 112;
const canDance = () => started && freeHands() && !DOING.busy && !PL.seat && !BAL.me && !inStep();
const danceSeen = () => DANCE.on && canDance();
function danceNow(on = !DANCE.on) {
  if (on === DANCE.on || on && !canDance()) return; DANCE.on = on; $('bdance').setAttribute('aria-pressed', on); if (!on) return;
  if (!WITH.k) { const o = LIVE.url && [...LIVE.others.values()].find(o => o.lv === PL.lv && near2(o) < 3.5 && (o.x - PL.x) * -Math.sin(PL.yaw) + (o.z - PL.z) * -Math.cos(PL.yaw) > 0); WITH.a = o ? Math.atan2(o.x - PL.x, o.z - PL.z) : PL.yaw - .65; } DANCE.me.seed = Math.floor(Math.random() * 4); $('hint').classList.remove('on');      // toward a friend, or else half toward your own view, so that you see your face and your glass
}
const onFloor = () => PL.lv === 1 && MAR.g && MAR.g.visible && onDanceFloor(PL.x, PL.z) || PL.lv === 0 && (DJ.out && onDjFloor(PL.x, PL.z) || ROCK.out && onRockFloor(PL.x, PL.z)), danceAct = () => DANCE.on ? ['Stop dancing', () => danceNow(false)] : canDance() && onFloor() ? ['Dance', () => danceNow(true)] : null;
const danceToo = () => act && /^(Dance|Stop dancing)$/.test(act[0]) ? null : danceAct();
const hearsBand = o => { const [, t] = mariachiNow(); return t >= 0 && o.lv === 1 && marOpen() && mariachiHush() > .1 && Math.hypot(o.x - MAR.at[0], o.z - MAR.at[1]) < 26; };
function beatAt(o) {                            // [beats so far, beats a second]
  for (const [hears, Q] of [[hearsRock, ROCK], [hearsBand, MAR]]) if (hears(o)) { const [i, t] = songNow(Q), r = Q.songs[i][2] / (Q.songs[i][2] > 130 ? 120 : 60); return [(t - .15) * r, r]; }
  if (hearsDj(o)) { const [i, t] = djNow(), r = DJ.songs[i][2] / 60; return [(t - .15) * r, r]; } return [mallNow() / 1000 % 3600 * BPM / 60, BPM / 60];
}
// ---- the moves, eight beats each. b: the beat. What comes back: how high, how far to the side, turned, leaning, a leg forward, then which way each arm points (right, left: out, up, forward) and how far the glass is held out
const MOVES = [
  b => { const s = Math.sin(b * Math.PI), c = Math.cos(b * Math.PI / 2); return [Math.abs(s) * .035, c * .13, c * .22, .03, s * .24, .3, -.72, .55 + s * .5, .3, -.72, .55 - s * .5, .12 + .1 * Math.abs(s)]; },      // step to one side, step to the other
  b => { const s = Math.sin(b * Math.PI), c = Math.cos(b * Math.PI); return [Math.abs(s) * .05, s * .06, s * .12, -.03, s * .16, .36 + s * .22, .9, .12 + c * .12, .36 - s * .22, .9, .12 + c * .12, .62 + .2 * c]; },      // hands in the air
  b => { const s = Math.sin(b * Math.PI); return [.012 + Math.abs(s) * .02, -s * .04, s * .62, .07, -s * .2, .55, -.3 + s * .28, .72, .55, -.3 - s * .28, .72, .2 + .14 * s]; },      // the twist
  b => { const s = Math.sin(b * Math.PI), q = b % 8, e = Math.min(1, q / 4), r = Math.min(1, Math.max(0, (q - 4) / 4)), f = v => v * v * (3 - 2 * v); return [Math.abs(s) * .04, 0, (f(e) - f(r)) * 6.2832, .02, s * .2, .9, -.12 + s * .16, .2, .9, -.12 - s * .16, .2, .3]; }];      // all the way round, and back
const STILL = [0, 0, 0, 0, 0, .13, -.99, .06, .13, -.99, .06, 0];
function danceStep(d, o, on, dt) {              // d: somebody's dancing so far. on: whether they are at it
  d.k = Math.max(0, Math.min(1, d.k + (on ? dt / .5 : -dt / .4))); if (!d.k) { d.p = null; return false; } const [b, r] = beatAt(o); d.b += dt * r; const off = b - d.b; d.b = Math.abs(off) > 1.5 ? b : d.b + off * Math.min(1, dt * 3);
  const M = hearsRock(o) ? ROCKMOVES : MOVES, n = (Math.floor(Math.max(0, d.b) / 8) + (d.seed || 0)) % M.length, P = M[n](Math.max(0, d.b)), e = Math.min(1, dt * 13); d.p ??= STILL.slice(); P.forEach((v, i) => { d.p[i] += (STILL[i] + (v - STILL[i]) * d.k - d.p[i]) * e; }); return true;
}
function drawDance(F, i, x, y, z, a, d, { sw = 0, hi = 0, give = 0, sip = 0 }) {      // in place of standing. sw: a leg forward because they are walking as well
  const w = F.who[i], [up, side, turn, lean, leg, ...A] = d.p, run = Math.min(1, Math.abs(sw) * 2.5), has = w.g.hold, X = x + Math.cos(a) * side, Z = z - Math.sin(a) * side; w.turn = turn * (1 - run * .5); w.lean = lean; w.give = has ? Math.max(give, A[6] * (1 - sip)) : 0; w.sip = has ? sip : 0; const gives = w.give;
  F.stand(i, X, y + up, Z, a, sw + leg * (1 - run), hi); const B = leanOver(mat4(X, y + up, Z, 0, a + w.turn, 0, w.h, w.h, w.h), lean + gives * .07), wide = w.g.gown === 1 ? .55 : 0;
  for (const o of [0, 1]) { if (o ? has : hi) continue; const g = o ? 1 : -1, v = new THREE.Vector3(...A.slice(o * 3, o * 3 + 3)); if (v.y < 0) v.x = Math.max(v.x, wide, w.out || 0); v.normalize().multiplyScalar(.53); handTo(F, i, o, B, [g * (w.w + v.x), 1.385 + v.y, v.z]); } w.turn = w.lean = w.give = w.sip = 0;
}
function danceMe(F, sw, hi) {                   // your own figure, as you see it from behind
  const d = DANCE.me; if (!d.p || F.who[ME.slot].five) return false; const s = HANDS.bite > 0 ? Math.sin(Math.min(1, 1 - HANDS.bite) * Math.PI) : 0; drawDance(F, ME.slot, PL.x, PL.y, PL.z, WITH.a, d, { sw, hi, give: NYE.clink ? NYE.clink.k : 0, sip: Math.min(1, s * 1.5) }); return true;
}
function danceOther(F, o, sw, hi, dt) {         // somebody else's. False: they are only standing or walking
  const d = o.dn ??= { k: 0, b: 0, p: null, seed: parseInt(o.id.slice(0, 4), 16) % 4 || 0 }; if (!danceStep(d, o, o.dance, dt) || F.who[o.i].five) return false; drawDance(F, o.i, o.x, o.y, o.z, o.a, d, { sw, hi }); return true;
}
function stepDance(dt) {
  if (!started) return; const can = canDance(), b = $('bdance'); if (DANCE.on && !can) danceNow(false); if (b.hidden === can) b.hidden = !can; danceStep(DANCE.me, PL, DANCE.on, dt); if (!DANCE.on) return;
  const v = Math.hypot(PL.vx, PL.vz); if (v > .3 && !courtSeen()) { turnTo(Math.atan2(PL.vx, PL.vz), dt); WITH.ph = (WITH.ph || 0) + dt * Math.min(v, 5) * 3.1; } if (hearsBand(PL) && Math.hypot(PL.x - MAR.at[0], PL.z - MAR.at[1]) < 9) done('dance'); if (hearsDj(PL) && onDjFloor(PL.x, PL.z, 2)) done('party'); if (hearsRock(PL) && onRockFloor(PL.x, PL.z, 2)) done('rock');
}
