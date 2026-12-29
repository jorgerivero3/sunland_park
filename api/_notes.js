// What people remember about a storefront. Anyone in the mall can send a correction; only whoever holds NOTES_KEY can read them.
// Nothing here changes the mall. Each browser has one answer per storefront, so sending again replaces the earlier one.
import { createHash, timingSafeEqual } from 'node:crypto';
import { createClient } from 'redis';
import { cleanName } from './_names.js';
import { prefix, redisAt } from './_link.js';

export const MAX = 5000, PER_HOUR = 60, BAD_KEYS = 20, KINDS = ['right', 'other', 'look', 'spot'];
const sha = v => createHash('sha256').update(String(v)).digest(), short = v => sha(v).toString('hex').slice(0, 16);
const line = (v, n) => typeof v === 'string' ? [...v.normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, n).join('') : '';

export function clean(b, now) {                // a tidy answer, or nothing when it doesn't say anything
  if (!b || typeof b !== 'object' || !/^[0-3]:-?\d{1,3}:-?\d{1,3}$/.test(b.id) || !/^[a-z0-9]{16,40}$/.test(b.k) || !KINDS.includes(b.say)) return null;
  const a = { id: b.id, shown: line(b.shown, 60), sure: b.sure === true, say: b.say, was: b.say === 'other' ? line(b.was, 60) : '', note: line(b.note, 500), by: typeof b.by === 'string' && b.by.trim() ? cleanName(b.by) : '', t: now };
  if (!a.shown || a.say === 'other' && !a.was || (a.say === 'look' || a.say === 'spot') && !a.note) return null; return a;
}

// Where answers are kept: Redis when the project has it, else (only on your own computer) this process's memory
const mem = new Map(), hits = new Map();
export const memory = { async open() { return { all: async () => Object.fromEntries(mem), has: async f => mem.has(f), size: async () => mem.size, put: async (f, v) => { mem.set(f, v); }, del: async f => +mem.delete(f), hit: async (k, s) => { const h = hits.get(k), t = Date.now(), n = h && h.end > t ? h : { n: 0, end: t + s * 1000 }; n.n++; hits.set(k, n); return n.n; }, seen: async k => { const h = hits.get(k); return h && h.end > Date.now() ? h.n : 0; }, close() { } }; } };
export function storeFrom(env = process.env) {
  const url = redisAt(env), pre = prefix(env), H = pre + 'notes'; if (!url) return env.VERCEL ? null : memory;
  return { async open() {
    const c = createClient({ url, socket: { connectTimeout: 4000, reconnectStrategy: false } }); c.on('error', () => { }); await c.connect();
    return { all: () => c.hGetAll(H), has: async f => !!await c.hExists(H, f), size: () => c.hLen(H), put: (f, v) => c.hSet(H, f, v), del: f => c.hDel(H, f), hit: async (k, s) => { const [n] = await c.multi().incr(pre + k).expire(pre + k, s, 'NX').exec(); return Number(n); }, seen: async k => Number(await c.get(pre + k) || 0), close() { c.destroy(); } };
  } };
}

const say = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const ipOf = r => (r.headers.get('x-real-ip') || r.headers.get('x-forwarded-for') || '').split(',')[0].trim();
const sameSite = r => { try { const o = new URL(r.headers.get('origin')).host; return o === r.headers.get('host') || o === r.headers.get('x-forwarded-host'); } catch { return false; } };

export function handlers({ store = storeFrom(), key = process.env.NOTES_KEY, now = Date.now } = {}) {
  const using = async f => { if (!store) return say(503, { ok: false, why: 'store' }); let s; try { s = await store.open(); return await f(s); } catch (e) { console.error('notes:', e.code || e.message); return say(503, { ok: false, why: 'store' }); } finally { s?.close(); } };
  const reader = (r, f) => { if (!key || key.length < 12) return say(503, { ok: false, why: 'key' }); return using(async s => { const k = 'notes-bad:' + short(ipOf(r)); if (await s.seen(k) >= BAD_KEYS) return say(429, { ok: false, why: 'slow' }); if (!timingSafeEqual(sha((r.headers.get('authorization') || '').replace(/^Bearer /, '')), sha(key))) { await s.hit(k, 600); return say(401, { ok: false }); } return f(s); }); };
  return {
    async POST(r) {
      if (!sameSite(r)) return say(403, { ok: false }); const text = await r.text(); if (text.length > 6000) return say(413, { ok: false }); let b; try { b = JSON.parse(text); } catch { } const a = clean(b, now()); if (!a) return say(400, { ok: false });
      return using(async s => { if (await s.hit('notes-ip:' + short(ipOf(r)), 3600) > PER_HOUR) return say(429, { ok: false, why: 'slow' }); const f = a.id + '|' + short(b.k); if (!await s.has(f) && await s.size() >= MAX) return say(507, { ok: false, why: 'full' }); await s.put(f, JSON.stringify(a)); return say(200, { ok: true }); });
    },
    GET: async r => reader(r, async s => say(200, { ok: true, notes: Object.entries(await s.all()).map(([f, v]) => ({ f, ...JSON.parse(v) })).sort((a, b) => b.t - a.t) })),
    DELETE: async r => reader(r, async s => say(200, { ok: true, gone: Number(await s.del(new URL(r.url).searchParams.get('f') || '')) })),
  };
}
