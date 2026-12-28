import test from 'node:test';
import assert from 'node:assert/strict';
import version from './version.js';

const ask = () => { const head = {}; let body = ''; version({}, { setHeader: (k, v) => { head[k] = v; }, end: s => { body = s; } }); return { head, body: JSON.parse(body) }; };

test('names the commit that is live, and is never cached for long', () => {
  process.env.VERCEL_GIT_COMMIT_SHA = '0123456789abcdef0123456789abcdef01234567';
  const { head, body } = ask(); assert.deepEqual(body, { v: '0123456789ab' }); assert.match(head['cache-control'], /max-age=0, s-maxage=10$/);
});
test('says nothing when it does not know, so pages stay put', () => { delete process.env.VERCEL_GIT_COMMIT_SHA; assert.deepEqual(ask().body, { v: '' }); });
