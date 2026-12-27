// Eight pretend players join a private mall on the live site and report whether they can see each other.
// The answer is kept for half a minute, so opening this over and over does not start more tests.
import { randomBytes } from 'node:crypto';
import { WebSocket } from 'ws';

const wait = ms => new Promise(r => setTimeout(r, ms)), N = 8;
export async function check(base) {
  const room = randomBytes(6).toString('hex'), P = [], laps = [], url = new URL('/api/live', base); url.protocol = url.protocol.replace('http', 'ws');
  for (let i = 0; i < N; i++) {
    const p = { i, seen: new Set(), moved: new Set(), on: null, code: null, error: null }, w = p.w = new WebSocket(url, { origin: new URL(base).origin, handshakeTimeout: 8000 }); P.push(p);
    w.on('error', e => { p.error = e.message; }); w.on('close', c => { p.code = c; }); w.on('open', () => w.send(JSON.stringify({ t: 'j', k: randomBytes(16).toString('hex'), n: 'Check ' + (i + 1), c: i, l: i, r: room, s: [3740, 600, 3650, 1, 0, 0, 0] })));
    w.on('message', d => { const m = JSON.parse(d); if (m.t === 'w') { p.on = m.on; p.linked = m.linked; for (const c of m.p) p.seen.add(c[0]); } else if (m.t === 'j') p.seen.add(m.p[0]); else if (m.t === 'm') for (const [id, x] of m.p) { if (p.seen.has(id)) p.moved.add(id); if (i === 0 && P[1]?.at && x === P[1].x) { laps.push(Date.now() - P[1].at); P[1].at = 0; } } });
    await wait(120);
  }
  for (let i = 0; i < 80 && P.some(p => !p.on && p.code === null); i++) await wait(100); await wait(500);
  for (let s = 1; s <= 8; s++) { for (const p of P) if (p.w.readyState === 1) { p.x = 3000 + p.i * 100 + s; if (p.i === 1 && !p.at) p.at = Date.now(); p.w.send(JSON.stringify({ t: 's', s: [p.x, 600, 3650, 1, s, 0, 0] })); } await wait(200); } await wait(400);
  const all = N * (N - 1), sum = k => P.reduce((n, p) => n + p[k].size, 0), out = { ok: sum('moved') === all, players: P.filter(p => p.on).length + ' of ' + N, see: sum('seen') + ' of ' + all, seeMove: sum('moved') + ' of ' + all, delayMs: laps.length ? Math.round(laps.reduce((a, b) => a + b) / laps.length) : null, servers: new Set(P.map(p => p.on).filter(Boolean)).size, linkedByRedis: P.some(p => p.linked), problems: [...new Set(P.map(p => p.error || (p.code && 'closed ' + p.code)).filter(Boolean))] };
  for (const p of P) p.w.terminate(); return out;
}
export async function GET() {
  const out = await check('https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || 'sunland-park.vercel.app'));
  return Response.json(out, { headers: { 'cache-control': 'public, max-age=0, s-maxage=30' } });
}
