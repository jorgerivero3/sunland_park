// Eight pretend players join a private mall on the live site and report whether they can see each other.
// With Redis attached, four of them come in through a second server started here, to prove that two servers share one mall.
// The answer is kept for half a minute, so opening this over and over does not start more tests.
import { randomBytes } from 'node:crypto';
import http from 'node:http';
import { WebSocket, WebSocketServer } from 'ws';
import { Mall } from './_mall.js';
import { link } from './_link.js';

const wait = ms => new Promise(r => setTimeout(r, ms)), N = 8;
async function second() {                       // another mall server, joined to the live one only by Redis
  const l = await link(); if (!l) return null; for (let i = 0; i < 50 && !l.ready(); i++) await wait(100); if (!l.ready()) { l.close(); return null; }
  const mall = new Mall({ link: l }), s = http.createServer(), w = new WebSocketServer({ server: s, maxPayload: 2048 }); w.on('connection', ws => mall.connect(ws, 'check')); await new Promise(r => s.listen(0, '127.0.0.1', r));
  return { url: 'ws://127.0.0.1:' + s.address().port, async stop() { for (const c of w.clients) c.terminate(); await wait(300); s.close(); l.close(); } };
}
export async function check(base) {
  const other = await second();
  const room = randomBytes(6).toString('hex'), P = [], laps = []; let left = 0, gone = null; const url = new URL('/api/live', base); url.protocol = url.protocol.replace('http', 'ws');
  for (let i = 0; i < N; i++) {
    const p = { i, seen: new Set(), moved: new Set(), on: null, code: null, error: null }, w = p.w = new WebSocket(other && i % 2 ? other.url : url, { origin: new URL(base).origin, handshakeTimeout: 8000 }); P.push(p);
    w.on('error', e => { p.error = e.message; }); w.on('close', c => { p.code = c; }); w.on('open', () => w.send(JSON.stringify({ t: 'j', k: randomBytes(16).toString('hex'), n: 'Check ' + (i + 1), c: i, l: i, r: room, s: [3740, 600, 3650, 1, 0, 0, 0] })));
    w.on('message', d => { const m = JSON.parse(d); if (m.t === 'w') { p.id = m.id; p.on = m.on; p.linked = m.linked; for (const c of m.p) p.seen.add(c[0]); } else if (m.t === 'j') p.seen.add(m.p[0]); else if (m.t === 'l' && i === 0 && left && m.id === P[2].id) gone = Date.now() - left; else if (m.t === 'm') for (const [id, x] of m.p) { if (p.seen.has(id)) p.moved.add(id); if (i === 0 && P[1]?.at && x === P[1].x) { laps.push(Date.now() - P[1].at); P[1].at = 0; } } });
    await wait(120);
  }
  for (let i = 0; i < 80 && P.some(p => !p.on && p.code === null); i++) await wait(100); await wait(500);
  for (let s = 1; s <= 8; s++) { for (const p of P) if (p.w.readyState === 1) { p.x = 3000 + p.i * 100 + s; if (p.i === 1 && !p.at) p.at = Date.now(); p.w.send(JSON.stringify({ t: 's', s: [p.x, 600, 3650, 1, s, 0, 0] })); } await wait(200); } await wait(400);
  const all = N * (N - 1), sum = k => P.reduce((n, p) => n + p[k].size, 0), out = { ok: sum('moved') === all, players: P.filter(p => p.on).length + ' of ' + N, see: sum('seen') + ' of ' + all, seeMove: sum('moved') + ' of ' + all, delayMs: laps.length ? Math.round(laps.reduce((a, b) => a + b) / laps.length) : null, servers: new Set(P.map(p => p.on).filter(Boolean)).size, linkedByRedis: P.some(p => p.linked), problems: [...new Set(P.map(p => p.error || (p.code && 'closed ' + p.code)).filter(Boolean))] };
  // one rides a floor machine; does somebody who walks in afterwards, through the other server, find the floor polished?
  for (let i = 0; i < 6; i++) { P[0].w.send(JSON.stringify({ t: 's', s: [-1000 - i * 150, 0, 300, 0, 0, 5, 1] })); await wait(80); } P[0].w.send(JSON.stringify({ t: 's', s: [3000, 600, 3650, 1, 0, 0, 0] })); await wait(600);
  out.floor = await new Promise(done => { const w = new WebSocket(other ? other.url : url, { origin: new URL(base).origin, handshakeTimeout: 8000 }), end = v => { clearTimeout(t); try { w.close(); } catch { } done(v); }, t = setTimeout(() => end(false), 5000); w.on('error', () => end(false)); w.on('open', () => w.send(JSON.stringify({ t: 'j', k: randomBytes(16).toString('hex'), n: 'Late', c: 0, l: 0, r: room, s: [3740, 600, 3650, 1, 0, 0, 0] }))); w.on('message', d => { const m = JSON.parse(d); if (m.t === 'w' && m.f || m.t === 'p') end(true); }); }); out.ok = out.ok && out.floor;
  left = Date.now(); P[2].w.close(); for (let i = 0; i < 60 && gone === null; i++) await wait(50); out.leaveMs = gone; for (const p of P) p.w.close(); await wait(200); if (other) await other.stop(); return out;
}
export async function GET() {
  const out = await check('https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || 'sunland-park.vercel.app'));
  return Response.json(out, { headers: { 'cache-control': 'public, max-age=0, s-maxage=30' } });
}
