// Who is in which mall, and telling everyone where everyone is. Nothing here is written down anywhere:
// a player exists only while they are connected.
import { createHash, randomBytes } from 'node:crypto';
import { cleanName } from './_names.js';

export const CAP = 30;                         // players in one mall
const TICK = 150, BEAT = 8000, QUIET = 20000, AWAY = 10 * 60000, PEER = 32000, PER_IP = 40, SHIRTS = 8, WELLS = 3, LOOKS = 1 << 18, GEARS = 2 ** 46;
const LOW = [-34000, -1000, -49000, 0, -629, 0, 0], HIGH = [33500, 3000, 20000, 3, 629, 4, 99];   // cm: x y z, floor, turn x100, pose, car
export const CLOSE = { bad: 4000, moved: 4001, away: 4002, full: 4003, busy: 4004 };

const state = v => Array.isArray(v) && v.length === 7 && v.every(Number.isFinite) ? v.map((n, i) => Math.round(Math.max(LOW[i], Math.min(HIGH[i], n)))) : null;
const whole = (v, n) => Number.isInteger(v) && v >= 0 && v < n, int = (v, n) => whole(v, n) ? v : 0;
const same = (a, b) => a.every((v, i) => v === b[i]);
const card = p => [p.id, p.n, p.c, p.k, p.s, p.g];      // name, shirt, look, where they are, and what they have on from the stores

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
    if (m.t === 's') { const s = state(m.s); if (s && !same(s, p.s)) { p.s = s; p.dirty = true; p.stir = this.now(); } }
    else if (m.t === 'v' && this.now() - (p.waved || 0) > 1200) { p.waved = p.stir = this.now(); this.tell(c.r, { t: 'v', id: p.id }); if (c.r.peers.size) this.link.send(c.r.name, { f: this.me, t: 'v', id: p.id }); }
    else if (m.t === 'c' && whole(m.c, SHIRTS) && whole(m.l, LOOKS) && this.now() - (p.changed || 0) > 300) { p.changed = p.stir = this.now(); p.c = m.c; p.k = m.l; p.g = int(m.g, GEARS); this.tell(c.r, { t: 'c', p: card(p) }, p); c.r.roster = true; }      // another shirt or another look
    else if (m.t === 'd' && whole(m.w, WELLS) && whole(m.k, 256) && this.now() - (p.gave || 0) > 350) {      // a coin into a donation stand: which stand, and how it was let go
      p.gave = p.stir = this.now(); const d = { t: 'd', id: p.id, w: m.w, k: m.k }; this.tell(c.r, d, p); if (c.r.peers.size) this.link.send(c.r.name, { ...d, f: this.me }); }
  }
  join(c, m) {
    const s = state(m.s); if (typeof m.k !== 'string' || !/^[\w-]{16,64}$/.test(m.k) || !s || (m.r && !/^[a-z0-9]{8,16}$/.test(m.r))) { c.ws.close(CLOSE.bad); return; }
    const id = createHash('sha256').update(m.k).digest('hex').slice(0, 10), open = r => !r || r.players.has(id) || r.players.size < CAP;
    let name = m.r ? 'p-' + m.r : ''; if (m.r) { if (!open(this.rooms.get(name))) { c.ws.close(CLOSE.full); return; } } else for (let i = 1; !name; i++) if (open(this.rooms.get('open-' + i))) name = 'open-' + i;
    const r = this.room(name), was = r.players.get(id), p = { id, f: this.me, at: this.now(), n: cleanName(m.n), c: int(m.c, SHIRTS), k: int(m.l, LOOKS), g: int(m.g, GEARS), s, ws: c.ws, stir: this.now() }; c.p = p; c.r = r; p.conn = c; r.players.set(id, p);
    if (was?.ws && was.ws !== c.ws) { const w = was.ws; was.ws = null; w.close(CLOSE.moved); }
    this.say(c.ws, { t: 'w', id, n: p.n, max: this.maxAge, on: this.me, linked: this.linked(), p: [...r.players.values()].filter(q => q !== p).map(card) });
    this.tell(r, was ? { t: 'c', p: card(p) } : { t: 'j', p: card(p) }, p); r.roster = true;
  }
  leave(r, p) { if (r.players.get(p.id) !== p) return; r.players.delete(p.id); this.tell(r, { t: 'l', id: p.id }); r.roster = true; if (![...r.players.values()].some(q => q.ws)) this.shut(r); }

  room(name) {
    let r = this.rooms.get(name); if (r) return r;
    r = { name, players: new Map(), peers: new Map(), roster: true, beat: this.now(), sent: 0 }; this.rooms.set(name, r); r.timer = setInterval(() => this.turn(r), this.tick);
    if (this.link) this.link.on(name, m => { if (this.rooms.get(name) === r) this.peer(r, m); }).then(() => { if (this.rooms.get(name) === r) this.link.send(name, { f: this.me, t: 'a' }); });
    return r;
  }
  shut(r) { clearInterval(r.timer); this.rooms.delete(r.name); if (this.link) { this.link.send(r.name, { f: this.me, t: 'r', p: [] }); this.link.off(r.name); } }

  turn(r) {                                    // several times a second: send on whatever moved
    const t = this.now(), mine = []; for (const p of r.players.values()) if (p.dirty) { p.dirty = false; mine.push([p.id, ...p.s]); }
    if (mine.length) { this.tell(r, { t: 'm', p: mine }, null, true); if (r.peers.size) { const own = mine.filter(m => r.players.get(m[0]).ws); if (own.length) this.link.send(r.name, { f: this.me, t: 'm', p: own }); } }
    if (this.link && (r.roster || t - r.sent > this.beat * 1.5)) { r.roster = false; r.sent = t; this.link.send(r.name, { f: this.me, t: 'r', p: [...r.players.values()].filter(p => p.ws).map(p => [p.id, p.n, p.c, p.k, p.s, p.at, p.g]) }); }
    if (t - r.beat > this.beat) {
      r.beat = t; for (const [f, at] of r.peers) if (t - at > PEER) this.peer(r, { f, t: 'r', p: [] });
      for (const p of [...r.players.values()]) if (p.ws) { if (t - p.conn.heard > QUIET) p.ws.terminate(); else if (t - p.stir > this.away) p.ws.close(CLOSE.away); else this.say(p.ws, { t: 'h' }); }
    }
  }
  peer(r, m) {                                 // word from another server
    if (m.f === this.me || typeof m.f !== 'string') return; const fresh = !r.peers.has(m.f); r.peers.set(m.f, this.now()); if (fresh || m.t === 'a') r.roster = true;
    if (m.t === 'm') { for (const [id, ...s] of m.p) { const p = r.players.get(id); if (p && p.f === m.f) { p.s = s; p.dirty = true; } } }
    else if (m.t === 'v') { if (r.players.get(m.id)?.f === m.f) this.tell(r, { t: 'v', id: m.id }); }
    else if (m.t === 'd') { if (r.players.get(m.id)?.f === m.f) this.tell(r, { t: 'd', id: m.id, w: m.w, k: m.k }); }
    else if (m.t === 'r') {
      const seen = new Set(); for (const [id, n, c, k, s, at, g = 0] of m.p) {
        seen.add(id); const was = r.players.get(id); if (was && was.f !== m.f && was.at >= at) continue; const p = { id, f: m.f, at, n, c, k, g, s: was && was.f === m.f ? was.s : s, ws: null, dirty: was?.dirty }; r.players.set(id, p);
        if (was?.ws) { const w = was.ws; was.ws = null; w.close(CLOSE.moved); } if (!was) this.tell(r, { t: 'j', p: card(p) }); else if (was.n !== n || was.c !== c || was.k !== k || was.g !== g) this.tell(r, { t: 'c', p: card(p) });
      }
      for (const p of [...r.players.values()]) if (p.f === m.f && !seen.has(p.id)) { r.players.delete(p.id); this.tell(r, { t: 'l', id: p.id }); }
      if (!m.p.length) r.peers.delete(m.f); if (![...r.players.values()].some(q => q.ws)) this.shut(r);
    }
  }
  say(ws, m) { if (ws.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)); }
  tell(r, m, but, skip) { const d = JSON.stringify(m); for (const p of r.players.values()) if (p.ws && p !== but && !(skip && p.ws.bufferedAmount > 65536)) this.say(p.ws, d); }
}
