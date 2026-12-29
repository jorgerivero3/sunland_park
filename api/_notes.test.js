import test from 'node:test';
import assert from 'node:assert/strict';
import { clean, handlers, memory, storeFrom, PER_HOUR, BAD_KEYS } from './_notes.js';

const KEY = 'a-long-enough-key', K = 'abcdefghjkmnpqrstuvw', good = { id: '0:23:-120', k: K, shown: 'Waldenbooks', sure: false, say: 'other', was: 'B. Dalton', note: 'Waldenbooks was upstairs', by: 'Ana' };
const post = (b, h = {}) => new Request('http://mall.test/api/notes', { method: 'POST', headers: { host: 'mall.test', origin: 'http://mall.test', 'x-real-ip': '1.1.1.1', ...h }, body: typeof b === 'string' ? b : JSON.stringify(b) });
const read = (key, method = 'GET', q = '', ip = '2.2.2.2') => new Request('http://mall.test/api/notes' + q, { method, headers: { 'x-real-ip': ip, ...key ? { authorization: 'Bearer ' + key } : {} } });

test('an answer that says nothing, or is not shaped right, is turned away', () => {
  assert.ok(clean(good, 1)); for (const b of [null, {}, { ...good, id: '9:1:1' }, { ...good, id: 'x' }, { ...good, k: 'short' }, { ...good, say: 'maybe' }, { ...good, was: '  ' }, { ...good, shown: '' }, { ...good, say: 'look', note: '' }, { ...good, say: 'spot', note: ' \n ' }]) assert.equal(clean(b, 1), null);
  assert.equal(clean({ ...good, say: 'right', note: '' }, 1).was, ''); assert.equal([...clean({ ...good, note: 'ñ'.repeat(900) }, 1).note].length, 500); assert.equal(clean({ ...good, note: 'a\u0000\nb' }, 1).note, 'a b'); assert.equal(clean({ ...good, by: '' }, 1).by, '');
});

const kinds = [['memory', memory]]; if (process.env.TEST_REDIS) kinds.push(['redis', storeFrom({ REDIS_URL: process.env.TEST_REDIS, VERCEL_ENV: 'test' + process.pid })]);
for (const [name, store] of kinds) test('sent, kept once per browser, read and removed with the key: ' + name, async () => {
  const H = handlers({ store, key: KEY, now: () => 5 });
  assert.equal((await H.POST(post(good))).status, 200); assert.equal((await H.POST(post({ ...good, was: 'Crown Books' }))).status, 200); assert.equal((await H.POST(post({ ...good, k: K + '2', say: 'right' }))).status, 200);
  assert.equal((await H.POST(post('{'))).status, 400); assert.equal((await H.POST(post(good, { origin: 'http://elsewhere.test' }))).status, 403); assert.equal((await H.POST(post('x'.repeat(7000)))).status, 413);
  assert.equal((await H.GET(read())).status, 401); assert.equal((await H.GET(read('wrong'))).status, 401);
  const r = await (await H.GET(read(KEY))).json(); assert.equal(r.notes.length, 2); assert.deepEqual(r.notes.map(n => n.was).sort(), ['', 'Crown Books']); assert.ok(!JSON.stringify(r).includes(K), "a browser's own key is never kept");
  assert.equal((await H.DELETE(read('', 'DELETE', '?f=' + encodeURIComponent(r.notes[0].f)))).status, 401); for (const n of r.notes) assert.equal((await (await H.DELETE(read(KEY, 'DELETE', '?f=' + encodeURIComponent(n.f)))).json()).gone, 1); assert.equal((await (await H.GET(read(KEY))).json()).notes.length, 0);
  let last; for (let i = 0; i <= PER_HOUR; i++) last = await H.POST(post(good, { 'x-real-ip': '3.3.3.3' })); assert.equal(last.status, 429);
  for (let i = 0; i < BAD_KEYS; i++) await H.GET(read('guess', 'GET', '', '4.4.4.4')); assert.equal((await H.GET(read(KEY, 'GET', '', '4.4.4.4'))).status, 429); assert.equal((await H.GET(read(KEY))).status, 200);
});
test('without a key nobody can read, and without a database a live site says so', async () => {
  assert.equal((await handlers({ store: memory, key: '' }).GET(read(''))).status, 503); assert.equal((await handlers({ store: memory, key: 'short' }).GET(read('short'))).status, 503);
  assert.equal(storeFrom({ VERCEL: '1' }), null); assert.equal((await handlers({ store: null, key: KEY }).POST(post(good))).status, 503);
});
