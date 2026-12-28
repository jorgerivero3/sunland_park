import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { WebSocket, WebSocketServer } from 'ws';
import { Mall, CAP, CLOSE } from './_mall.js';
import { cleanName } from './_names.js';
import { link } from './_link.js';

const wait = ms => new Promise(r => setTimeout(r, ms)), key = () => crypto.randomUUID().replaceAll('-', ''), at = (x, z, y = 600) => [x, y, z, 1, 0, 0, 0];
async function serve(o = {}) { const mall = new Mall({ tick: 20, ...o }), s = http.createServer(), w = new WebSocketServer({ server: s, maxPayload: 2048 }); w.on('connection', (ws, req) => mall.connect(ws, req.headers['x-ip'] || key())); await new Promise(r => s.listen(0, r)); return { mall, url: 'ws://127.0.0.1:' + s.address().port, stop() { for (const c of w.clients) c.terminate(); s.close(); } }; }
async function player(url, o = {}) {
  const ws = new WebSocket(url, { headers: o.ip ? { 'x-ip': o.ip } : {} }), p = { ws, got: [], seen: new Map(), k: o.k || key(), code: null }; ws.on('close', c => p.code = c); ws.on('error', () => { });
  ws.on('message', d => { const m = JSON.parse(d); p.got.push(m); if (m.t === 'w') { p.me = m; for (const c of m.p) p.seen.set(c[0], c); } if (m.t === 'j') p.seen.set(m.p[0], m.p); if (m.t === 'l') p.seen.delete(m.id); if (m.t === 'm') for (const [id, ...s] of m.p) if (p.seen.has(id)) p.seen.get(id)[4] = s; });
  p.send = m => ws.send(typeof m === 'string' ? m : JSON.stringify(m)); p.go = s => p.send({ t: 's', s }); await new Promise(r => { ws.on('open', r); ws.on('close', r); }); if (!o.quiet && ws.readyState === 1) { p.send({ t: 'j', k: p.k, n: o.n || 'Ana', c: o.c ?? 2, l: 5, r: o.r || '', s: o.s || at(100, 200) }); for (let i = 0; i < 100 && !p.me && p.code === null; i++) await wait(10); } return p;
}

test('players see each other arrive, move, wave and leave', async () => {
  const S = await serve(), a = await player(S.url, { n: 'Ana' }), b = await player(S.url, { n: 'Beto', c: 4 }); await wait(60);
  assert.equal(b.seen.get(a.me.id)[1], 'Ana'); assert.deepEqual(a.seen.get(b.me.id).slice(1, 3), ['Beto', 4]); assert.ok(!JSON.stringify(b.got).includes(a.k), 'the private key is never passed on');
  a.go(at(555, 777)); await wait(80); assert.deepEqual(b.seen.get(a.me.id)[4], at(555, 777)); a.send({ t: 'v' }); a.send({ t: 'v' }); await wait(50); assert.equal(b.got.filter(m => m.t === 'v').length, 1);
  for (const m of [{ w: 1, k: 77 }, { w: 3, k: 1 }, { w: -1, k: 1 }, { w: 0, k: 256 }, { w: 0, k: 1.5 }, { w: '0', k: 1 }, {}, { w: 0, k: 9 }]) a.send({ t: 'd', ...m }); await wait(60); assert.deepEqual(b.got.filter(m => m.t === 'd'), [{ t: 'd', id: a.me.id, w: 1, k: 77 }]); assert.equal(a.got.filter(m => m.t === 'd').length, 0); await wait(330); a.send({ t: 'd', w: 0, k: 9 }); await wait(50); assert.equal(b.got.filter(m => m.t === 'd').length, 2);      // coins into a donation stand
  a.ws.close(); await wait(60); assert.equal(b.seen.size, 0); b.ws.close(); await wait(60); assert.equal(S.mall.rooms.size, 0); assert.equal(S.mall.ips.size, 0); S.stop();
});
test('a new look reaches the others', async () => {
  const S = await serve(), a = await player(S.url, { n: 'Ana', c: 1 }), b = await player(S.url, { n: 'Beto' }); await wait(50); const look = 262143, gear = 2 ** 46 - 1;
  for (const m of [{ c: 6, l: look, g: gear }, { c: 8, l: 5 }, { c: 1, l: 262144 }, { c: -1, l: 5 }, { l: 5 }, { c: 1, l: '5' }, { c: 2, l: 7 }]) a.send({ t: 'c', ...m }); await wait(60);
  assert.deepEqual(b.got.filter(m => m.t === 'c').map(m => m.p.slice(0, 4)), [[a.me.id, 'Ana', 6, look]]); assert.equal(a.got.filter(m => m.t === 'c').length, 0); const c = await player(S.url); assert.deepEqual(c.seen.get(a.me.id).slice(2, 4), [6, look], 'whoever comes later sees it too');
  assert.equal(b.got.filter(m => m.t === 'c')[0].p[5], gear, 'and what they have on from the stores'); assert.equal(c.seen.get(a.me.id)[5], gear); await wait(330); a.send({ t: 'c', c: 6, l: look, g: 2 ** 46 }); await wait(40); assert.equal(b.got.filter(m => m.t === 'c').at(-1).p[5], 0, 'a number that means nothing is nothing'); S.stop();
});
test('private malls are separate', async () => { const S = await serve(), a = await player(S.url, { r: 'abcd2345' }), b = await player(S.url), c = await player(S.url, { r: 'abcd2345' }); await wait(50); assert.deepEqual([a, b, c].map(p => p.seen.size), [1, 0, 1]); S.stop(); });
test('a full public mall opens another, a full private one says so', async () => {
  const S = await serve(), pub = [], prv = []; for (let i = 0; i < CAP + 2; i++) { pub.push(await player(S.url)); prv.push(await player(S.url, { r: 'fullfull' })); }
  await wait(50); assert.deepEqual([...S.mall.rooms].map(([n, r]) => [n, r.players.size]), [['open-1', CAP], ['p-fullfull', CAP], ['open-2', 2]]); assert.equal(prv.at(-1).code, CLOSE.full); S.stop();
});
test('coming back with the same key replaces the old connection without a blink', async () => {
  const S = await serve(), a = await player(S.url), w = await player(S.url), a2 = await player(S.url, { k: a.k, s: at(300, 300) }); await wait(60);
  assert.equal(a.me.id, a2.me.id); assert.equal(a.code, CLOSE.moved); assert.equal(w.seen.size, 1); assert.equal(w.got.filter(m => m.t === 'l').length, 0); a2.go(at(1, 1)); await wait(60); assert.deepEqual(w.seen.get(a.me.id)[4], at(1, 1)); S.stop();
});
test('nonsense is refused or held in bounds', async () => {
  const S = await serve(), w = await player(S.url); for (const bad of ['hi', '[]x', 'null', '7', JSON.stringify({ t: 'j', k: 'short', s: at(0, 0) }), JSON.stringify({ t: 'j', k: key(), s: [1, 2] }), JSON.stringify({ t: 'j', k: key(), r: '../x', s: at(0, 0) })]) { const p = await player(S.url, { quiet: true }); p.send(bad); await wait(40); assert.equal(p.code, CLOSE.bad, bad); }
  const p = await player(S.url, { n: '<img src=x onerror=1>', c: 'red' }); assert.equal(p.me.n, 'img srcx onerror'); p.go([1e9, -1e9, 1e9, 7, 9e9, 9, 1e6]); await wait(60); assert.deepEqual(w.seen.get(p.me.id)[4], [33500, -1000, 20000, 3, 629, 4, 99]); assert.equal(w.seen.get(p.me.id)[2], 0);
  p.go(['a', 1, 1, 1, 1, 1, 1]); p.go(null); p.send({ t: 's', s: [NaN, 1, 1, 1, 1, 1, 1] }); await wait(50); assert.equal(p.code, null); const big = await player(S.url); big.send('x'.repeat(5000)); await wait(50); assert.equal(big.code, 1009);
  for (let i = 0; i < 500; i++) p.go(at(i, i)); await wait(150); assert.equal(p.code, CLOSE.bad, 'a flood is cut off'); S.stop();
});
test('one address cannot open endless connections', async () => { const S = await serve(), l = []; for (let i = 0; i < 42; i++) l.push(await player(S.url, { ip: '9.9.9.9' })); await wait(50); assert.equal(l.filter(p => p.code === CLOSE.busy).length, 2); S.stop(); });
test('someone who stands still for a long time is let go', async () => { const S = await serve({ beat: 40, away: 200 }), a = await player(S.url), b = await player(S.url); for (let i = 0; i < 8; i++) { b.go(at(i, 5)); await wait(50); } assert.equal(a.code, CLOSE.away); assert.equal(b.code, null); assert.ok(b.got.some(m => m.t === 'h')); S.stop(); });
test('names', () => { for (const n of ['Jorge', 'José Luis', 'Cassandra', 'Dickson', 'Ana-María', 'Bad Bunny']) assert.equal(cleanName(n), n); for (const n of ['', null, 'fuck', 'f u c k', 'PuT0', 'Chingón', '915 555 1234', '🙂']) assert.equal(cleanName(n), 'Shopper'); });

test('two servers share a mall through Redis', { skip: !process.env.TEST_REDIS && 'set TEST_REDIS to run' }, async () => {
  const env = { REDIS_URL: process.env.TEST_REDIS, VERCEL_ENV: 'test-' + key() }, L = [await link(env), await link(env)], S = [await serve({ link: L[0], beat: 300 }), await serve({ link: L[1], beat: 300 })]; await wait(200); assert.ok(S[0].mall.linked());
  const a = await player(S[0].url, { n: 'Ana' }), b = await player(S[1].url, { n: 'Beto' }); await wait(250); assert.equal(a.seen.get(b.me.id)?.[1], 'Beto'); assert.equal(b.seen.get(a.me.id)?.[1], 'Ana');
  a.go(at(900, 901)); a.send({ t: 'v' }); a.send({ t: 'd', w: 2, k: 140 }); await wait(150); assert.deepEqual(b.seen.get(a.me.id)[4], at(900, 901)); assert.ok(b.got.some(m => m.t === 'v')); assert.deepEqual(b.got.filter(m => m.t === 'd'), [{ t: 'd', id: a.me.id, w: 2, k: 140 }]); a.send({ t: 'c', c: 5, l: 4321, g: 70000000001 }); await wait(250); assert.equal(b.got.filter(m => m.t === 'c')[0].p[5], 70000000001); assert.deepEqual(b.got.filter(m => m.t === 'c').map(m => m.p.slice(0, 4)), [[a.me.id, 'Ana', 5, 4321]], 'a new look crosses to the other server');
  const a2 = await player(S[1].url, { k: a.k, n: 'Ana', s: at(5, 5) }); await wait(250); assert.equal(a.code, CLOSE.moved, 'moving to the other server closes the old connection'); assert.equal(b.seen.size, 1); assert.equal(b.got.filter(m => m.t === 'l').length, 0);
  a2.ws.close(); await wait(200); assert.equal(b.seen.size, 0); const c = await player(S[0].url); await wait(250); assert.equal(b.seen.size, 1); assert.equal(c.seen.size, 1); S[0].stop(); await wait(250); assert.equal(b.seen.size, 0); S[1].stop(); await wait(100); for (const l of L) l.close();
});
