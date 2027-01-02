// Vercel can put two players on two different servers. When the project has a Redis database, the servers pass
// each other's players along through it. Without one, players only see people who landed on the same server.
import { randomBytes } from 'node:crypto';
import { createClient } from 'redis';

export const redisAt = env => [env.REDIS_URL, env.KV_URL, ...Object.values(env)].find(v => /^rediss?:\/\/.+/.test(v || '')), prefix = env => 'mall:' + (env.VERCEL_ENV || 'dev') + ':';
const ECHO = 4000, DEAF = 2500, DOWN = 12000;                 // how often a server checks that it can hear itself, how long it waits for that, and how long a line may take to open, before starting over
export async function link(env = process.env) {
  const url = redisAt(env); if (!url) return null;
  const pre = prefix(env), self = pre + 'echo:' + randomBytes(6).toString('hex'), want = new Map(); let L = null, timer = null, last = 0, over = false;
  const say = (...a) => { if (Date.now() - last > 30000) { last = Date.now(); console.error('redis:', ...a); } }, up = l => l === L && l.pub.isReady && l.sub.isReady;
  const hear = (m, ch) => { const l = L; if (ch === self) { l.asked = 0; l.heard = Date.now(); return; } let d; try { d = JSON.parse(m); } catch { return; } want.get(ch.slice(pre.length))?.fn(d); };
  const back = (l, room) => { if (up(l) && l.have.has(room)) want.get(room)?.back(); };      // the room can hear the other servers, for the first time or again
  function open() {                            // one line out and one line in
    const opts = { url, pingInterval: 20000, socket: { connectTimeout: 4000, reconnectStrategy: n => Math.min(200 * 2 ** n, 3000) } }, l = L = { pub: createClient(opts), sub: createClient(opts), have: new Set(), asked: 0, heard: 0, down: 0 };
    for (const c of [l.pub, l.sub]) { c.on('error', e => { if (l === L) say(e.code || e.message); }); c.on('ready', () => { l.asked = 0; for (const room of l.have) back(l, room); }); }
    l.up = Promise.all([l.pub.connect(), l.sub.connect()]).catch(() => { }); l.line = l.up; settle(self); for (const room of want.keys()) settle(room);
  }
  const shut = l => { for (const c of [l.pub, l.sub]) try { c.destroy(); } catch { } };
  function settle(room) {                      // one at a time, so closing and reopening a room can't cross over
    const l = L, on = () => room === self || want.has(room), ch = room === self ? self : pre + room;
    l.line = l.line.then(async () => {
      if (l !== L) return; if (on() && !l.have.has(room)) { await l.sub.subscribe(ch, hear); l.have.add(room); back(l, room); } else if (!on() && l.have.has(room)) { l.have.delete(room); await l.sub.unsubscribe(ch, hear); }
    }).catch(() => { if (l === L && !over && on()) setTimeout(() => { if (l === L && !over) settle(room); }, 300); });      // the line broke just then: keep asking, or this server would stay deaf to everyone on the others
  }
  // A server sleeps when nobody is connected, and its lines to Redis can die meanwhile without a word. So while anyone is here it listens for its own voice.
  function watch() {
    const l = L, t = Date.now(); if (!up(l) || !l.have.has(self)) { l.asked = 0; l.down ||= t; if (t - l.down > DOWN) again(l); return; } l.down = 0;
    if (l.asked) { if (t - l.asked > DEAF) again(l); } else if (t - l.heard > ECHO) { l.asked = t; l.pub.publish(self, '1').catch(() => { }); }
  }
  const again = l => { say('no answer, starting a new line'); shut(l); open(); };
  open();
  return {
    ready: () => up(L),
    on(room, fn, back) { want.set(room, { fn, back }); if (!timer) { L.heard = L.down = 0; timer = setInterval(watch, 250); watch(); } settle(room); },
    off(room) { want.delete(room); if (!want.size) { clearInterval(timer); timer = null; L.asked = 0; } settle(room); },
    send(room, msg) { if (L.pub.isReady) L.pub.publish(pre + room, JSON.stringify(msg)).catch(() => { }); },
    // the polish on a mall's floors is kept for one night, so it is still there when a server is replaced
    lay(room, night, piece) { const k = pre + 'floor:' + room + ':' + night; if (L.pub.isReady) L.pub.multi().rPush(k, piece).expire(k, 1500).exec().catch(() => { }); },
    async laid(room, night) { const l = L; try { await l.up; return await l.pub.lRange(pre + 'floor:' + room + ':' + night, 0, -1); } catch { return null; } },      // null: couldn't ask
    close() { over = true; clearInterval(timer); shut(L); },
  };
}
