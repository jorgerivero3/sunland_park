// Who is in which mall, and telling everyone where everyone is. A player exists only while they are connected.
// The one thing that outlasts them is the polish they left on the floor, until noon.
import { createHash, randomBytes } from 'node:crypto';
import { cleanName } from './_names.js';

export const CAP = 30;                         // players in one private mall. The public one takes everybody
const PUBLIC = 'open-1';                       // there is only one, however many come
const TICK = 150, BEAT = 8000, QUIET = 20000, AWAY = 10 * 60000, PEER = 32000, PER_IP = 40, SHIRTS = 8, WELLS = 3, ATMS = 3, LOOKS = 1 << 27, GEARS = 2 ** 51;
const LOW = [-34000, -1000, -49000, 0, -629, 0, 0], HIGH = [33500, 9000, 20000, 3, 629, 6, 399999], DAY = 1440000, SPOTS = 12000;   // cm: x y z, floor, turn x100, pose, and which car, machine or person
export const CLOSE = { bad: 4000, moved: 4001, away: 4002, full: 4003, busy: 4004 };

const state = v => Array.isArray(v) && v.length === 7 && v.every(Number.isFinite) ? v.map((n, i) => Math.round(Math.max(LOW[i], Math.min(HIGH[i], n)))) : null;
const whole = (v, n) => Number.isInteger(v) && v >= 0 && v < n, int = (v, n) => whole(v, n) ? v : 0;
const same = (a, b) => a.every((v, i) => v === b[i]);
// The floors. Whoever rides a floor machine (pose 5) leaves a line of points, 32 bits each: x and z in tenths of a metre, which level,
// and whether it joins the point before. A night runs from noon to noon in the mall, which is every 24 minutes.
const partyShift = t => { const d = new Date(t - 252e5), m = d.getUTCMonth(), n = d.getUTCDate(); return (m === 11 ? n > 27 : m === 0 && n < 2) ? DAY / 2 : 0; };      // around New Year's the mall's clock runs half a day ahead (partyDays in js/day.js)
const nightAt = t => Math.floor((t + partyShift(t) - DAY / 2) / DAY), dot = ([x, z, lv], on) => ((Math.round(x / 10) + 2400) * 2 ** 20 + ((Math.round(z / 10) + 2050) << 8 | lv << 1 | on)) >>> 0, inHalls = (x, z, lv) => lv < 2 && x > -23900 && x < 9900 && z > -20300 && z < 8100;
const pack = L => Buffer.from(Uint32Array.from(L).buffer).toString('base64'), open = s => { try { const b = Buffer.from(s, 'base64'), L = []; for (let i = 0; i + 4 <= b.length; i += 4) L.push(b.readUInt32LE(i)); return L; } catch { return []; } };
function thin(P) { const out = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const [ax, az] = out.at(-1), [bx, bz] = P[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1; if (Math.abs((P[i][0] - ax) * dz - (P[i][1] - az) * dx) / L > 7 || L > 1200) out.push(P[i]); } out.push(P.at(-1)); return out; }
const card = p => [p.id, p.n, p.c, p.k, p.s, p.g];      // name, shirt, look, where they are, and what they have on from the stores

const r_near = (p, q) => q && p.s[3] === q.s[3] && Math.hypot(p.s[0] - q.s[0], p.s[2] - q.s[2]) < 500;

export class Mall {
  constructor({ link = null, maxAge = 800, tick = TICK, beat = BEAT, away = AWAY, now = Date.now } = {}) { Object.assign(this, { link, maxAge, tick, beat, away, now, me: randomBytes(4).toString('hex'), rooms: new Map(), ips: new Map() }); }
  count() { let n = 0; for (const r of this.rooms.values()) for (const p of r.players.values()) if (p.ws) n++; return n; }
  linked() { return !!this.link && this.link.ready(); }

  connect(ws, ip) {
    const n = (this.ips.get(ip) || 0) + 1; if (n > PER_IP) { ws.close(CLOSE.busy); return; } this.ips.set(ip, n);
    const c = { ws, p: null, r: null, heard: this.now(), left: 30, at: this.now(), bad: 0 }, hello = setTimeout(() => { if (!c.p) ws.close(CLOSE.bad); }, 10000);
    ws.on('message', (d, bin) => { const t = this.now(); c.heard = t; c.left = Math.min(30, c.left + (t - c.at) * .015); c.at = t; if (c.left < 1) { if (++c.bad > 300) ws.close(CLOSE.bad); return; } c.left--; let m; try { m = bin ? null : JSON.parse(d); } catch { } if (!m || typeof m !== 'object') { ws.close(CLOSE.bad); return; } this.hear(c, m); });
    ws.on('error', () => { });
    ws.on('close', () => { clearTimeout(hello); const k = this.ips.get(ip) - 1; k > 0 ? this.ips.set(ip, k) : this.ips.delete(ip); if (c.p && c.p.ws === ws) this.leave(c.r, c.p); });
  }
  hear(c, m) {
    if (m.t === 'j') { if (!c.p) this.join(c, m); return; } const p = c.p; if (!p || p.ws !== c.ws) return;
    if (m.t === 's') { const s = state(m.s); if (s && !same(s, p.s)) { p.s = s; p.dirty = true; p.stir = this.now(); this.follow(c.r, p); } }
    else if (m.t === 'v' && this.now() - (p.waved || 0) > 1200) { p.waved = p.stir = this.now(); this.tell(c.r, { t: 'v', id: p.id }); if (c.r.peers.size) this.link.send(c.r.name, { f: this.me, t: 'v', id: p.id }); }
    else if (m.t === 'c' && whole(m.c, SHIRTS) && whole(m.l, LOOKS) && this.now() - (p.changed || 0) > 300) { p.changed = p.stir = this.now(); p.c = m.c; p.k = m.l; p.g = int(m.g, GEARS); this.tell(c.r, { t: 'c', p: card(p) }, p); c.r.roster = true; }      // another shirt or another look
    else if (m.t === 'f' && typeof m.to === 'string' && m.to !== p.id && r_near(p, c.r.players.get(m.to)) && this.now() - (p.fived || 0) > 400) {      // a hand up for a high five
      p.fived = p.stir = this.now(); this.tell(c.r, { t: 'f', id: p.id, to: m.to }, p); if (c.r.peers.size) this.link.send(c.r.name, { f: this.me, t: 'f', id: p.id, to: m.to }); }
    else if (m.t === 'b' && whole(m.y, 3) && typeof m.to === 'string' && m.to !== p.id && (m.y === 2 ? c.r.players.has(m.to) : r_near(p, c.r.players.get(m.to))) && (m.y || this.now() - (p.bit || 0) > 400)) {      // food held out to somebody (0), a bite taken from them (1), or taken back (2)
      p.stir = this.now(); if (!m.y) p.bit = p.stir; const d = { t: 'b', id: p.id, to: m.to, y: m.y }; this.tell(c.r, d, p); if (c.r.peers.size) this.link.send(c.r.name, { ...d, f: this.me }); }
    else if (m.t === 'q' && whole(m.w, ATMS) && this.now() - (p.cash || 0) > 600) { p.cash = p.stir = this.now(); this.tell(c.r, { t: 'q', id: p.id, w: m.w }, p); if (c.r.peers.size) this.link.send(c.r.name, { f: this.me, t: 'q', id: p.id, w: m.w }); }      // money out of a cash machine
    else if (m.t === 'o' && whole(m.y, 2) && (m.y ? p.s[5] === 2 && !p.honk && this.now() - (p.honked || 0) > 150 : p.honk)) {      // a car horn, down (1) and up (0)
      p.honk = !!m.y; p.honked = p.stir = this.now(); const d = { t: 'o', id: p.id, y: m.y }; this.tell(c.r, d, p); if (c.r.peers.size) this.link.send(c.r.name, { ...d, f: this.me }); }
    else if (m.t === 'd' && whole(m.w, WELLS) && whole(m.k, 256) && this.now() - (p.gave || 0) > 350) {      // a coin into a donation stand: which stand, and how it was let go
      p.gave = p.stir = this.now(); const d = { t: 'd', id: p.id, w: m.w, k: m.k }; this.tell(c.r, d, p); if (c.r.peers.size) this.link.send(c.r.name, { ...d, f: this.me }); }
  }
  join(c, m) {
    const s = state(m.s); if (typeof m.k !== 'string' || !/^[\w-]{16,64}$/.test(m.k) || !s || (m.r && !/^[a-z0-9]{8,16}$/.test(m.r))) { c.ws.close(CLOSE.bad); return; }
    const id = createHash('sha256').update(m.k).digest('hex').slice(0, 10), name = m.r ? 'p-' + m.r : PUBLIC, full = this.rooms.get(name);
    if (m.r && full && !full.players.has(id) && full.players.size >= CAP) { c.ws.close(CLOSE.full); return; }
    const r = this.room(name), was = r.players.get(id), p = { id, f: this.me, at: this.now(), n: cleanName(m.n), c: int(m.c, SHIRTS), k: int(m.l, LOOKS), g: int(m.g, GEARS), s, ws: c.ws, stir: this.now() }; for (const q of r.players.values()) this.lay(r, q); c.p = p; c.r = r; p.conn = c; r.players.set(id, p);
    if (was?.ws && was.ws !== c.ws) { const w = was.ws; was.ws = null; w.close(CLOSE.moved); }
    this.say(c.ws, { t: 'w', id, n: p.n, max: this.maxAge, on: this.me, linked: this.linked(), p: [...r.players.values()].filter(q => q !== p).map(card), f: this.floor(r).length ? pack(r.floor) : undefined });
    this.tell(r, was ? { t: 'c', p: card(p) } : { t: 'j', p: card(p) }, p); r.roster = true;
  }
  leave(r, p) { if (r.players.get(p.id) !== p) return; this.lay(r, p); r.players.delete(p.id); this.tell(r, { t: 'l', id: p.id }); r.roster = true; if (![...r.players.values()].some(q => q.ws)) this.shut(r); }

  room(name) {
    let r = this.rooms.get(name); if (r) return r;
    r = { name, players: new Map(), peers: new Map(), roster: true, beat: this.now(), sent: 0, floor: [], night: nightAt(this.now()) }; this.rooms.set(name, r); r.timer = setInterval(() => this.turn(r), this.tick);
    if (this.link) this.link.on(name, m => { if (this.rooms.get(name) === r) this.peer(r, m); }, async () => {      // now, and whenever the line comes back: ask who else is here and say who is here
      if (this.rooms.get(name) !== r) return; this.link.send(name, { f: this.me, t: 'a' }); r.roster = true; if (r.asked) return; r.asked = true;
      const n = r.night, got = await this.link.laid(name, n); if (!got) { r.asked = false; return; } const L = got.flatMap(open).slice(0, SPOTS); if (L.length && this.rooms.get(name) === r && r.night === n) { r.floor = L.concat(r.floor); this.tell(r, { t: 'p', l: pack(L) }); }
    });
    return r;
  }
  shut(r) { clearInterval(r.timer); this.rooms.delete(r.name); if (this.link) { this.link.send(r.name, { f: this.me, t: 'r', p: [] }); this.link.off(r.name); } }

  floor(r) { const n = nightAt(this.now()); if (r.night !== n) { r.night = n; r.floor = []; for (const p of r.players.values()) p.line = null; } return r.floor; }
  follow(r, p) {                               // someone on a floor machine: remember the way they go
    const [x, , z, lv, , pose] = p.s; if (pose !== 5 || !inHalls(x, z, lv)) { if (p.line) { this.lay(r, p); p.line = null; } return; }
    const l = p.line, q = l && l.at(-1), d = q ? Math.hypot(x - q[0], z - q[1]) : 0; if (!l || d > 700 || q[2] !== lv) { this.lay(r, p); p.line = [[x, z, lv]]; p.laid = this.now(); } else if (d > 50) l.push([x, z, lv]);
  }
  lay(r, p) {                                  // put it down, and keep it for whoever comes later
    const l = p.line; if (!l || l.length < 2) return; const F = this.floor(r), L = p.line === l ? thin(l).map((q, i) => dot(q, i ? 1 : 0)) : []; p.line = [l.at(-1)]; p.laid = this.now(); if (!L.length || F.length + L.length > SPOTS) return; F.push(...L); if (p.ws && this.link) this.link.lay(r.name, r.night, pack(L));
  }

  turn(r) {                                    // several times a second: send on whatever moved
    const t = this.now(), mine = []; for (const p of r.players.values()) if (p.line && p.line.length > 1 && t - p.laid > 2000) this.lay(r, p); for (const p of r.players.values()) if (p.dirty) { p.dirty = false; mine.push([p.id, ...p.s]); }
    if (mine.length) { this.tell(r, { t: 'm', p: mine }, null, true); if (r.peers.size) { const own = mine.filter(m => r.players.get(m[0]).ws); if (own.length) this.link.send(r.name, { f: this.me, t: 'm', p: own }); } }
    if (this.link && (r.roster || t - r.sent > this.beat * 1.5)) { r.roster = false; r.sent = t; this.link.send(r.name, { f: this.me, t: 'r', p: [...r.players.values()].filter(p => p.ws).map(p => [p.id, p.n, p.c, p.k, p.s, p.at, p.g]) }); }
    if (t - r.beat > this.beat) {
      r.beat = t; for (const [f, at] of r.peers) if (t - at > PEER) this.peer(r, { f, t: 'r', p: [] });
      for (const p of [...r.players.values()]) if (p.ws) { if (t - p.conn.heard > QUIET) p.ws.terminate(); else if (t - p.stir > this.away) p.ws.close(CLOSE.away); else this.say(p.ws, { t: 'h' }); }
    }
  }
  peer(r, m) {                                 // word from another server
    if (m.f === this.me || typeof m.f !== 'string') return; const fresh = !r.peers.has(m.f); r.peers.set(m.f, this.now()); if (fresh || m.t === 'a') r.roster = true;
    if (m.t === 'm') { for (const [id, ...s] of m.p) { const p = r.players.get(id); if (p && p.f === m.f) { p.s = s; p.dirty = true; this.follow(r, p); } } }
    else if (m.t === 'v') { if (r.players.get(m.id)?.f === m.f) this.tell(r, { t: 'v', id: m.id }); }
    else if (m.t === 'f') { if (r.players.get(m.id)?.f === m.f) this.tell(r, { t: 'f', id: m.id, to: m.to }); }
    else if (m.t === 'b') { if (r.players.get(m.id)?.f === m.f) this.tell(r, { t: 'b', id: m.id, to: m.to, y: m.y }); }
    else if (m.t === 'q') { if (r.players.get(m.id)?.f === m.f) this.tell(r, { t: 'q', id: m.id, w: m.w }); }
    else if (m.t === 'o') { if (r.players.get(m.id)?.f === m.f) this.tell(r, { t: 'o', id: m.id, y: m.y }); }
    else if (m.t === 'd') { if (r.players.get(m.id)?.f === m.f) this.tell(r, { t: 'd', id: m.id, w: m.w, k: m.k }); }
    else if (m.t === 'r') {
      const seen = new Set(); for (const [id, n, c, k, s, at, g = 0] of m.p) {
        seen.add(id); const was = r.players.get(id); if (was && was.f !== m.f && was.at >= at) continue; const p = { id, f: m.f, at, n, c, k, g, s: was && was.f === m.f ? was.s : s, ws: null, dirty: was?.dirty, line: was?.line, laid: was?.laid }; r.players.set(id, p);
        if (was?.ws) { const w = was.ws; was.ws = null; w.close(CLOSE.moved); } if (!was) this.tell(r, { t: 'j', p: card(p) }); else if (was.n !== n || was.c !== c || was.k !== k || was.g !== g) this.tell(r, { t: 'c', p: card(p) });
      }
      for (const p of [...r.players.values()]) if (p.f === m.f && !seen.has(p.id)) { r.players.delete(p.id); this.tell(r, { t: 'l', id: p.id }); }
      if (!m.p.length) r.peers.delete(m.f); if (![...r.players.values()].some(q => q.ws)) this.shut(r);
    }
  }
  say(ws, m) { if (ws.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)); }
  tell(r, m, but, skip) { const d = JSON.stringify(m); for (const p of r.players.values()) if (p.ws && p !== but && !(skip && p.ws.bufferedAmount > 65536)) this.say(p.ws, d); }
}
