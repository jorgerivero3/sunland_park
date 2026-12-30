// Sharing what you eat. Hold it out to whoever is in front of you: another player, one of the regulars, the couple, your court, a clerk or a shopper.
// Another player is asked first and takes the bite with a button of their own. Everybody else makes up their mind on the spot. After two bites they say you should finish it.
const SHARE = { now: null, mine: null, got: null, had: new Map(), full: new Map(), last: '' }, HOLDOUT = 9;      // now: a bite on its way to somebody. mine: held out to a player who hasn't answered. got: one you are taking
const SPICY = new Set([34, 35, 39, 42]), biteOr = k => FOODS[k] && FOODS[k][1] === 'sip' ? 'sip' : 'bite';
const YUM = {
  pack: ['Just a little. Okay, that wasn’t a little.', 'Don’t tell my wife. I’m on a diet.', 'I haven’t shared my food since 1979. This is nice.', 'My doctor said no. My doctor isn’t here.', 'Oh, thank you, hon. Have a mint after.', 'Fuel! Let’s go faster.', 'Needs salt. Everything needs salt.', 'That was a small bite. For me.'],
  pair: ['She always says she doesn’t want any. Then she eats mine.', 'I said I wasn’t hungry. I lied.'], court: ['Careful, not on the dress!', 'I’ve been standing since this morning. Thank you.', 'Save some for the cake.', 'Quick, before the pictures.'],
  clerk: ['I’m on the clock. Okay, quick.', 'My break isn’t for two hours. You’re an angel.', 'If my manager asks, I was tasting it.', 'I smell that all day. I never get to eat it.'],
  sip: ['Same straw? We’re family now.', '¡Ay! Brain freeze.', 'Oh, that’s cold. That’s perfect.', 'I only wanted a sip. Sorry about that.'], hot: ['¡Pica! Give me a second. Okay, one more.', '¡Ay, el chile! So good.', 'My nose is running. I love it.'],
  any: ['¡Qué rico! Where did you get that?', 'Mmm. Now I have to go get one.', 'For me? You’re so nice!', 'My mom said never to do this. Mmm.', 'Okay, but just one bite.', 'I was looking at it the whole time.', 'You just made my day.', '¡Gracias! I skipped lunch.'],
  full: ['No, no, you finish it. It’s yours.', '¡Ya, gracias! I’ll ruin my dinner.', 'I’m full! You eat.', 'Any more and I owe you one.'] };
function yumLine(c, k) { const own = YUM[c.kind]; let L = biteOr(k) === 'sip' ? YUM.sip : SPICY.has(k) ? YUM.hot : YUM.any; if (c.kind === 'pack' || c.kind === 'pair') { if (!SHARE.had.get(c.key)) return own[c.i]; } else if (own) L = Math.random() < .6 ? own : L; const M = L.filter(t => t !== SHARE.last); return SHARE.last = M[Math.floor(Math.random() * M.length)]; }

// ---- who is in front of you ----------------------------------------------------------------------------------------------------------------------------------
// each: key, name on the button, spot() where they are now, fig() their figure and its place in it (or the shopper), say() a bubble over their head
function sharers() {
  const L = [], add = (kind, key, n, c, o) => { if (c && c.x !== undefined && c.lv === PL.lv) L.push({ kind, key, n, c, r: 1.9, ...o }); }, over = (key, c, alive) => t => bubble(key, t, 3.6, () => alive() && [c.x, c.y + (c.top || 2), c.z]);
  if (LIVE.mode === 'here') for (const o of LIVE.others.values()) if (o.pose < 2) add('live', o.id, o.n, o, { r: 2.1, fig: () => LIVE.fig.who[o.i] });
  if (WITH.who !== null && WITH.w) { const k = WITH.who; add('pack', 'w' + k, WALKERS[k].n, WITH.w, { i: k, fig: () => PACK.fig.who[MINE], say: t => tell(t, 3.6) }); }
  if (PACK.me) WALKERS.forEach((w, i) => { if (!walksWith(i)) add('pack', 'w' + i, w.n, w.x === undefined ? null : { x: w.x, z: w.z, a: w.a, lv: 1 }, { i, r: 2.4, live: () => w, fig: () => pack(i), say: t => { talk(i, t, 3.6); PACK.quiet = clock + 5; } }); });
  if (!PAIR.hug) PAIR.c.forEach((c, i) => { if (c && c.seen && !(PAIR.hold && PAIR.hold.i === i)) add('pair', 'p' + i, i ? 'her' : 'him', c, { i, fig: () => PAIR.fig.who[i], say: t => pairSay(i, t, 3.6) }); });
  { const q = QC.all.get('me'); if (q && q.bye === undefined) q.p.forEach((c, n) => { if (c) add('court', 'q' + n, isDama(n) ? 'your dama' : 'your chambelán', c, { fig: () => QC.fig.who[c.i], say: over('q', c, () => QC.all.get('me') === q) }); }); }
  if (people) {
    for (const s of people.p) if (s && !s.off && !s.riding && s.h > .87) add('shopper', s, 'this shopper', s, { live: () => s, walk: s, say: t => bubble('s', t, 3.6, () => !s.off && [s.x, (s.y ?? s.lv * H1) + 2.02 * s.h, s.z]) });
    for (const p of people.slots) if (p && p.look !== 'play' && p.look !== 'dance') add('clerk', p, 'the clerk', p, { r: 2.5, over: 1, say: t => bubble('s', t, 3.6, () => p.slot >= 0 && [p.x, floorY(p.lv, p.x, p.z) + 2.02 * p.h, p.z]) });
    for (const s of people.sitters) if (s.on) { const [x, z, l, a] = s.at, y = l === 2 ? ground(x, z) : l * H1; add('sitter', s, 'this shopper', { x, z, a, lv: l === 2 ? 2 : Math.ceil(l - .01) }, { over: 1, say: t => bubble('s', t, 3.6, () => s.on && [x, y + 1.52, z]) }); }
  }
  return L;
}
function shareNear() {
  let b = null, m = 1e9; for (const c of sharers()) {
    const dx = c.c.x - PL.x, dz = c.c.z - PL.z, d = Math.hypot(dx, dz); if (d > c.r || d < .3 || (SHARE.full.get(c.key) || 0) > clock) continue; if (WITH.k < .1 && (dx * -Math.sin(PL.yaw) + dz * -Math.cos(PL.yaw)) / d < .72) continue;
    if (c.over && (dx * Math.sin(c.c.a) + dz * Math.cos(c.c.a)) / d > -.25) continue; if (!c.over && !PL.seat && ![.35, .65].every(q => canStand(PL.lv, PL.x + dx * q, PL.z + dz * q))) continue; const w = d - (c.kind === 'live' ? 2 : c.fig ? 1 : 0); if (w < m) { m = w; b = c; }      // friends before strangers, nobody through a wall, and whoever can't turn round has to be facing you
  } return b;
}
const freeHands = () => !PL.car && !PL.ride && !PL.toy && PL.train !== 'ride' && !POL.me && !POL.back && !CINEMA.at && !ME.on && !DOING.on && (!DOING.busy || !!PACK.me);
function shareToo() {                           // the second button, while you have something to eat
  const it = eating(), W = WITH; if (isFlute(it) || !it || !it.left || HANDS.up < .7 || HANDS.bite > 0 || SHARE.now || SHARE.got || !freeHands() || W.offer > clock && W.auto && W.who !== null) return null; if (SHARE.mine) return ['Never mind', () => takeBack()];
  const c = shareNear(); return c && ['Share a ' + biteOr(it.food) + ' with ' + c.n, () => shareWith(c)];
}
// ---- giving ----------------------------------------------------------------------------------------------------------------------------------------------------
function shareWith(c) {
  const it = eating(); if (!it || !it.left) return; if (c.kind === 'live') { SHARE.mine = { id: c.key, n: c.n, t: clock, it }; sayLive({ t: 'b', to: c.key, y: 0 }); toast('You hold it out for ' + c.n); return; }
  if ((SHARE.had.get(c.key) || 0) > 1) { SHARE.had.delete(c.key); SHARE.full.set(c.key, clock + 90); c.say(YUM.full[Math.floor(Math.random() * YUM.full.length)]); return; }
  SHARE.now = { c, it, t: 0 }; if (WITH.auto) WITH.wait = Math.max(WITH.wait, 2.6); if (c.walk) c.walk.bite = 2.7;
}
function takeBack(quiet) { const m = SHARE.mine; if (!m) return; SHARE.mine = null; sayLive({ t: 'b', to: m.id, y: 2 }); if (quiet) toast(quiet); }
const sharing = () => { if (SHARE.mine) takeBack(); return !!SHARE.now; };      // you go to eat it yourself: whoever was asked is too late
// ---- taking --------------------------------------------------------------------------------------------------------------------------------------------------
const offers = (o, id) => o.offer && o.offer.to === id && !o.offer.end && clock - o.offer.t < HOLDOUT + .5, foodOf = o => gearOf(o.gear).hold;
function takeAct() {
  if (LIVE.mode !== 'here' || SHARE.now || SHARE.got || !freeHands()) return null; let b = null, m = 2.8; for (const o of LIVE.others.values()) { const d = Math.hypot(o.x - PL.x, o.z - PL.z); if (o.lv === PL.lv && d < m && offers(o, LIVE.id) && foodOf(o)) { m = d; b = o; } } return b && ['Take a ' + biteOr(foodOf(b)) + ' from ' + b.n, () => takeFrom(b)];
}
function takeFrom(o) { const k = foodOf(o); o.offer.end = clock + 1; sayLive({ t: 'b', to: o.id, y: 1 }); SHARE.got = { o, k, t: 0 }; }
function heardBite(id, to, y) {                 // everyone hears: 0 held out, 1 taken, 2 taken back
  const o = LIVE.others.get(id), q = LIVE.others.get(to); if (!o) return; if (y === 2) { if (o.offer && !o.offer.end) o.offer = null; return; }
  if (!y) { o.offer = { to, t: clock }; if (to === LIVE.id) { toast(o.n + ' wants to share' + (foodOf(o) ? ': ' + FOODS[foodOf(o)][0] : '')); Sound.ping(880, .3, .05); } return; }
  o.nib = 1.3; if (q) { if (q.offer) q.offer.end = clock + 1; return; } const m = SHARE.mine; if (to === LIVE.id && m && m.id === id) { SHARE.mine = null; if (eating() === m.it) SHARE.now = { c: { kind: 'live', key: id, n: o.n, c: o, fig: () => LIVE.fig.who[o.i] }, it: m.it, t: .3 }; }
}
// ---- each frame ------------------------------------------------------------------------------------------------------------------------------------------------
const bowTo = t => { const q = Math.max(0, Math.min(1, (t - .3) / 1.1)); return Math.sin(q * Math.PI) ** 2; }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));      // leaning in for it and back
function stepShare(dt) {
  const S = SHARE, N = S.now; if (!started || !LIVE.fig) return; let to = null;
  if (S.mine) { const m = S.mine, o = LIVE.others.get(m.id); if (eating() !== m.it || LIVE.mode !== 'here' || !freeHands()) takeBack(); else if (!o) S.mine = null; else if (o.lv !== PL.lv || Math.hypot(o.x - PL.x, o.z - PL.z) > 3) takeBack(o.n + ' is too far away'); else if (clock - m.t > HOLDOUT) takeBack(o.n + ' didn’t take it'); else to = o; }
  if (N) {
    N.t += dt; const c = N.c, at = c.live ? c.live() : c.c, f = c.fig && c.fig(), live = c.kind === 'live'; to = at; if (f && !live) { const k = Math.min(1, N.t * 4, Math.max(0, (2.7 - N.t) * 3)); f.lean = .13 * bowTo(N.t); f.turn = wrap(Math.atan2(PL.x - at.x, PL.z - at.z) - at.a) * k; }
    if (N.t > .85 && !N.bit) { N.bit = 1; if (eating() === N.it && N.it.left) { biteDown(N.it, c.n); S.had.set(c.key, (S.had.get(c.key) || 0) + 1); if (live && N.it.left) toast(c.n + ' took a ' + biteOr(N.it.food)); done('share'); } else N.t = 9; } else if (N.bit && !N.said && N.t > 1.35) { N.said = 1; if (c.say) { S.had.set(c.key, S.had.get(c.key) - 1); const t = yumLine(c, N.it.food); S.had.set(c.key, S.had.get(c.key) + 1); c.say(t); } }
    if (N.t > 2.7) { if (f) f.lean = f.turn = 0; S.now = null; }
  }
  const G = S.got; if (G) { G.t += dt; to = G.o; if (G.t > .5 && !G.bit) { G.bit = 1; Sound.eat(FOODS[G.k][1], false, 5); if (did.share) toast('You had a ' + biteOr(G.k) + ' of ' + G.o.n + '’s ' + FOODS[G.k][0].replace(/^[A-Z]/, c => c.toLowerCase())); done('share'); } if (G.t > 1.5) S.got = null; }
  if (to) HANDS.low += ((!PL.seat && (N && N.c.kind === 'sitter' || to.pose === 1) ? 1 : 0) - HANDS.low) * Math.min(1, dt * 9);
  const out = S.mine || N && N.t < 1.3 || holdingOut(); HANDS.out = Math.max(0, Math.min(1, HANDS.out + (out ? dt : -dt) / .38)); for (const [k, t] of S.full) if (t < clock) S.full.delete(k);
  { const me = LIVE.fig.who[ME.slot]; if (me) { me.give = HANDS.out; me.lean = G ? .13 * bowTo(G.t) : 0; me.turn = to && WITH.k > .12 ? (me.turn || 0) + (wrap(Math.atan2(to.x - PL.x, to.z - PL.z) - WITH.a) - (me.turn || 0)) * Math.min(1, dt * 7) : 0; } }      // your own figure, when you walk with somebody and see yourself
  for (const o of LIVE.others.values()) { const f = LIVE.fig.who[o.i]; if (o.offer && (o.offer.end ? clock > o.offer.end : clock - o.offer.t > HOLDOUT + 1)) o.offer = null; o.give = Math.max(0, Math.min(1, (o.give || 0) + (o.offer || o.up && FLUTE.has(foodOf(o)) ? dt : -dt) / .38)); o.nib = Math.max(0, (o.nib || 0) - dt); if (f) { f.give = o.give; f.lean = o.nib ? .13 * bowTo(1.4 - o.nib) : 0; } }
}
