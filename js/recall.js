// "Remember something else?" Stand still in front of a store, or in one, and say whether it is the way you remember it. A closed shutter asks what was there.
// Answers go to /api/notes, where only whoever runs the mall can read them, on /notes.html. Nothing in the mall changes by itself.
// Without a server address in the page none of this shows.
const RECALL = { url: document.querySelector('meta[name="notes"]')?.content || '', still: 0, at: null, sent: {} };
try { RECALL.sent = JSON.parse(keep.get('spm-told') || '{}') || {}; } catch (e) { }
const recallKey = () => { let k = keep.get('spm-teller') || RECALL.key; if (!k) keep.set('spm-teller', k = randomWord(24)); return RECALL.key = k; };
const bigName = a => a.n + (a.sub ? ', ' + a.sub.toLowerCase() : ''), spotName = s => s.cat === 'gate' ? 'Closed shutter' : s.big && s.sub ? bigName(s) : s.n;
const spotId = s => { const [x, z] = s.F.P(s.w / 2, 0); return s.lv + ':' + Math.round(x) + ':' + Math.round(z); }, told = s => !!RECALL.sent[spotId(s)];
const asksWhat = s => s.cat === 'gate' ? 'What was here?' : s.d ? 'Remember something else?' : 'Was this here?';
let BIGSPOTS = null; const bigSpots = () => BIGSPOTS = BIGSPOTS || ANCHORS.flatMap(a => [0, 1].flatMap(lv => a.fronts.map(f => ({ n: bigName(a), F: Frame(...f), w: a.w || 15, D: 1, lv, d: 1 }))));
function spotNear() {                          // the store you are in, or else the front you are facing
  if (PL.lv > 1) return null; const n = zoneAt(PL.lv, PL.x, PL.z), hx = -Math.sin(PL.yaw), hz = -Math.cos(PL.yaw); let best = null, m = 99;
  for (const s of STORES) if (s.lv === PL.lv && s.n === n && s.cat !== 'gate' && !(s.pod && s.in < 1)) return s;      // the ice cream stand is too shallow to be in: there you face the store behind it
  for (const s of [...STORES, ...bigSpots()]) { if (s.lv !== PL.lv) continue; const F = s.F, dx = PL.x - F.ox, dz = PL.z - F.oz, u = dx * F.ux + dz * F.uz, d = -(dx * F.nx + dz * F.nz); if (u < -.2 || u > s.w + .2 || d < (s.pod ? 0 : -.6) || d > 6 || hx * F.nx + hz * F.nz < .6) continue; const k = d + Math.abs(u - s.w / 2) * .5; if (k < m) { m = k; best = s; } } return best;
}
function stepRecall(dt) {                      // only once you stop, so the button doesn't chase you down the hall
  const b = $('ask'), idle = RECALL.url && !PL.car && !PL.seat && !PL.ride && !PL.toy && !PL.train && !DOING.on && !DOING.busy && !WITH.auto && !WITH.lead && !$('sheet').classList.contains('on') && Math.hypot(PL.vx, PL.vz) < .25;
  RECALL.still = idle ? RECALL.still + dt : 0; const s = RECALL.still > .6 ? spotNear() : null; RECALL.at = s && !told(s) ? s : null;
  if (RECALL.at) { const t = asksWhat(RECALL.at); if (enText(b) !== t) b.textContent = t; b.dataset.up = (act ? 1 : 0) + (act2 ? 1 : 0); } b.classList.toggle('on', !!RECALL.at);
}
const askNow = () => { if (RECALL.at) openRecall(RECALL.at, true); };
function openRecall(s, here) {                 // s: a storefront, or nothing for the place you are standing
  if (!RECALL.url) return; const gate = s && s.cat === 'gate', zone = zoneAt(PL.lv, PL.x, PL.z) || (PL.lv === 2 ? outName(PL.x, PL.z) : ''), shown = s ? spotName(s) : zone || 'The mall', id = s ? spotId(s) : [PL.lv, Math.round(PL.x), Math.round(PL.z)].join(':'), me = $('name').value.trim();
  const out = here && s && zoneAt(PL.lv, PL.x, PL.z) !== s.n, [ax, az] = s ? s.F.P(s.w / 2, 0) : [0, 0]; let say = gate ? 'other' : s ? '' : 'spot', busy = false;
  openPanel(shown, gate ? 'We don’t know what was here in 2003. Do you?' : !s ? 'What was different here in 2003?' : s.d ? 'Was it like this in 2003?' : 'It was in the mall, but this spot is a guess. Was it here?', b => {
    const was = el('input'), note = el('textarea'), form = el('div', 'tell'), send = el('button', 'big go', 'Send'); was.type = 'text'; was.maxLength = 60; was.placeholder = 'Name of the store'; was.setAttribute('aria-label', 'What was here'); was.autocomplete = 'off'; note.maxLength = 500; note.rows = 3; note.setAttribute('aria-label', 'What you remember');
    const ready = () => { send.disabled = busy || !say || say === 'other' && !was.value.trim() || (say === 'look' || say === 'spot') && !note.value.trim(); }, show = () => { form.hidden = !say; was.hidden = say !== 'other'; note.placeholder = say === 'right' ? 'Anything else you remember? (optional)' : say === 'look' ? 'What did it look like?' : say === 'spot' ? 'What do you remember?' : gate ? 'Anything else you remember? (optional)' : 'Where was ' + shown + ', if you know? (optional)'; ready(); };
    if (s && !gate) tapRow(b, [['Yes, this is right', null, () => { say = 'right'; show(); }], ['No, something else was here', null, () => { say = 'other'; show(); }], ['Right store, but it looked different', null, () => { say = 'look'; show(); }]], { cls: 'rows', keep: 1 });
    was.oninput = note.oninput = ready; send.onclick = async () => {
      if (send.disabled) return; busy = true; send.textContent = 'Sending…'; ready(); let ok = false, slow = false;
      try { const r = await fetch(RECALL.url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, k: recallKey(), shown, sure: !!(s && s.d), say, was: was.value, note: note.value, by: me }) }); ok = r.ok; slow = r.status === 429; } catch (e) { }
      busy = false; if (ok) { if (s) { RECALL.sent[id] = 1; keep.set('spm-told', JSON.stringify(RECALL.sent)); } if (send.isConnected && DOING.on) closePanel(true); toast('Thank you. Your answer was sent'); drawList(); return; }
      send.textContent = 'Send'; ready(); if (send.isConnected) sayShop(slow ? 'That is a lot of answers at once. Try again in an hour' : 'That didn’t send. Check your connection and try again');
    };
    form.append(was, note, el('p', 'fine', 'Only the person who runs this mall sees your answer' + (me ? ', with your name, ' + me + '.' : '. You didn’t give a name.')), send); b.append(form); show();
  }, { food: 1, done: 'Close', at: out ? [ax, PL.lv * H1 + 2, az] : null });
}
function recallPicked(s) { const b = $('pask'); b.hidden = !RECALL.url || mapLv > 1 || !s; if (s) b.textContent = told(s) ? 'Change your answer' : asksWhat(s); b.onclick = () => { sheet(false); openRecall(s); }; }
function recallList(L) {                       // the shutters, under the stores in the menu
  $('askhere').hidden = !RECALL.url; if (!RECALL.url || mapLv > 1) return; for (const s of STORES) if (s.cat === 'gate' && s.lv === mapLv) { const b = el('button', '', 'Closed shutter'), i = el('i', '', told(s) ? 'you answered' : 'what was here?'); b.append(i); b.onclick = () => goTo(s); L.append(b); }
}
