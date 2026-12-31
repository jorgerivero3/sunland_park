// Counting with Vercel Web Analytics: who opens the mall, where they go, what they do there and how long they stay. No cookies and no names.
// Each place and each thing to do counts once a visit. The address goes without its query, because ?mall= is the key to a private mall.
// A page that refreshed itself for a new version carries on with the same visit.
const COUNT = {
  ok: false, stays: [1, 2, 5, 10, 15, 20, 30, 45, 60, 90, 120], most: 120, idle: 300, touched: Date.now(), at: '', here: 0, door: '', why: '', hid: false,
  v: { s: 0, n: 0, seen: [] },                 // this visit: seconds inside, how many were sent, and which
  // buttons that only end something
  ends: /^(Stop|Stand up|Get (off|out|up)|Never mind|Leave|Step out|Hop off|Climb out|Put (the (car back|ball|stick)|.* back)|Say goodbye|I changed|Let (him|her) wait|Close)/,
  // buttons with somebody's name on them lose it here
  who: [[/^High five .*/, 'High five'], [/^Clink glasses with .*/, 'Clink glasses'], [/^Hop on with .*/, 'Ride along on a floor polisher'], [/^Walk with them$/, 'Walk with the mall walkers'], [/^Walk with .*/, 'Walk with somebody'], [/^(Share|Take) an? .* (with|from) .*/, 'Share food'], [/^(Take a (bite|sip|lick)|Bite the cone)$/, 'Eat or drink']],
};
function countOnce(name, data) {
  const k = name + '|' + Object.values(data)[0] + '|' + (data.where || ''), v = COUNT.v; if (!COUNT.ok || v.n >= COUNT.most || v.seen.includes(k)) return;
  v.n++; v.seen.push(k); window.va('event', { name, data }); keepCount();
}
function keepCount() { try { sessionStorage.setItem('spm-count', JSON.stringify(COUNT.v)); } catch (e) { } }
const countPlace = () => PL.lv === 2 ? BAL.me && aloft() ? 'Hot air balloon' : outName(PL.x, PL.z) : CINEMA.at ? CINEMA.at.i === SHORT.i ? 'The Sidewalk Artist' : 'Movie screen ' + (CINEMA.at.i + 1) : zoneAt(PL.lv, PL.x, PL.z);
function countWord(t) {                        // what a button said, safe to send, or nothing
  if (!t || COUNT.ends.test(t)) return ''; for (const [r, w] of COUNT.who) if (r.test(t)) return w;
  for (const o of LIVE.others.values()) if (o.n && t.endsWith(' ' + o.n)) return ''; return t;      // a new button with a name on it that nobody listed above
}
function countAct(a) {                         // presses the button, and counts it
  let t = '', where = ''; try { t = countWord(a[0]); where = countPlace(); } catch (e) { } a[1]();
  try { if (DOING.on) { const n = enText($('shopname')); if (STORES.some(s => s.n === n)) where = n; } if (t) countOnce('Did', { what: t, where: where || 'The halls' }); } catch (e) { }      // at a food counter the panel knows whose it is
}
// At the front door, before anybody walks in: whether the mall got ready and how fast, why not, and who left without walking in
const doorReady = () => typeof R3 !== 'undefined' && R3 && !$('go').disabled, WAITS = [3, 5, 10, 20, 40];
function countDoor() {
  const s = performance.now() / 1000, C = COUNT; if (C.door || typeof started !== 'undefined' && started) return;
  if (doorReady()) { C.door = 'ready'; const w = WAITS.find(q => s < q); countOnce('Front door', { state: 'Mall ready', took: C.hid ? 'In the background' : w ? 'Under ' + w + ' seconds' : 'Over 40 seconds' }); }
  else if (C.why || s > 45 && !C.hid) { C.door = 'failed'; countOnce('Front door', { state: 'Did not load', why: C.why || 'Still loading after 45 seconds' }); }
}
function countLeft() { if (typeof started !== 'undefined' && started) return; countDoor(); countOnce('Front door', { state: COUNT.door === 'ready' ? 'Left without walking in' : COUNT.door ? 'Left after it did not load' : 'Left while it was loading' }); }
const doorWhy = t => { COUNT.why = COUNT.why || String(t).split('?')[0].slice(0, 100); };
function countTick() {                         // once a second
  countDoor();
  if (typeof started === 'undefined' || !started || document.hidden) return; const v = COUNT.v; if (Date.now() - COUNT.touched > COUNT.idle * 1000 && !PL.seat) return;      // left open on a desk, not somebody at the movies
  countOnce('Walked in', { how: LIVE.mode === 'off' ? 'Alone' : LIVE.room ? 'Private mall' : 'With everyone' }); v.s++;
  for (const m of COUNT.stays) if (v.s === m * 60) countOnce('Stayed', { time: m === 1 ? '1 minute' : m + ' minutes' });
  const p = countPlace(); if (p !== COUNT.at) { COUNT.at = p; COUNT.here = 0; } if (++COUNT.here === 5 && p) countOnce('Went to', { place: p }); if (DANCE.on) countOnce('Did', { what: 'Dance', where: p || 'The halls' });
  if (v.s % 10 === 0) keepCount();
}
(() => {
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
  let sent = !!FRESH.back; if (sent) try { const v = JSON.parse(sessionStorage.getItem('spm-count')); if (v && Array.isArray(v.seen)) COUNT.v = v; } catch (e) { }
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', e => { if (e.type === 'pageview') { if (sent) return null; sent = true; } const u = new URL(e.url); return { ...e, url: u.origin + u.pathname }; });
  const s = document.createElement('script'); s.defer = true; s.src = '/_vercel/insights/script.js'; document.head.appendChild(s); COUNT.ok = true;
  for (const t of ['pointerdown', 'pointermove', 'keydown', 'touchstart']) addEventListener(t, () => { COUNT.touched = Date.now(); }, { capture: true, passive: true });
  addEventListener('error', e => { const f = e.target && e.target.src; if (f && !f.includes('/_vercel/') && e.target.tagName === 'SCRIPT') doorWhy('File missing: ' + f.split('?')[0].split('/').pop()); }, true);      // a script that never came
  document.addEventListener('visibilitychange', () => { if (document.hidden) { countLeft(); COUNT.hid = true; } }); if (document.hidden) COUNT.hid = true;      // phones often say no more than this when somebody leaves
  addEventListener('pagehide', () => { countLeft(); keepCount(); }); setInterval(() => { try { countTick(); } catch (e) { } }, 1000);
})();
