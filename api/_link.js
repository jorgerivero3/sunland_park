// Vercel can put two players on two different servers. When the project has a Redis database, the servers pass
// each other's players along through it. Without one, players only see people who landed on the same server.
import { createClient } from 'redis';

export const redisAt = env => [env.REDIS_URL, env.KV_URL, ...Object.values(env)].find(v => /^rediss?:\/\/.+/.test(v || '')), prefix = env => 'mall:' + (env.VERCEL_ENV || 'dev') + ':';
export async function link(env = process.env) {
  const url = redisAt(env); if (!url) return null;
  const pre = prefix(env), opts = { url, pingInterval: 20000, socket: { connectTimeout: 4000, reconnectStrategy: n => Math.min(200 * 2 ** n, 15000) } };
  const pub = createClient(opts), sub = createClient(opts); let last = 0;
  for (const c of [pub, sub]) c.on('error', e => { if (Date.now() - last > 30000) { last = Date.now(); console.error('redis:', e.code || e.message); } });
  const up = Promise.all([pub.connect(), sub.connect()]).catch(() => { }), want = new Map(), have = new Set(); let line = up;
  const settle = room => line = line.then(async () => {               // one at a time, so closing and reopening a room can't cross over
    if (want.has(room) && !have.has(room)) { await sub.subscribe(pre + room, m => { try { want.get(room)?.(JSON.parse(m)); } catch { } }); have.add(room); }
    else if (!want.has(room) && have.has(room)) { have.delete(room); await sub.unsubscribe(pre + room); }
  }).catch(() => { });
  return {
    ready: () => pub.isReady && sub.isReady,
    on(room, fn) { want.set(room, fn); return settle(room); },
    off(room) { want.delete(room); return settle(room); },
    send(room, msg) { if (pub.isReady) pub.publish(pre + room, JSON.stringify(msg)).catch(() => { }); },
    // the polish on a mall's floors is kept for one night, so it is still there when a server is replaced
    lay(room, night, piece) { const k = pre + 'floor:' + room + ':' + night; if (pub.isReady) pub.multi().rPush(k, piece).expire(k, 1500).exec().catch(() => { }); },
    async laid(room, night) { try { await up; return pub.isReady ? await pub.lRange(pre + 'floor:' + room + ':' + night, 0, -1) : []; } catch { return []; } },
    close() { pub.destroy(); sub.destroy(); },
  };
}
