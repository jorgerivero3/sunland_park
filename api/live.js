// The live server: one WebSocket per player at /api/live. A plain GET says whether it is up.
import http from 'node:http';
import { WebSocketServer } from 'ws';
import { Mall } from './_mall.js';
import { link } from './_link.js';

export const MAX_AGE = 800;                    // seconds; the same as maxDuration in vercel.json
const mall = new Mall({ link: await link(), maxAge: MAX_AGE });

const server = http.createServer((req, res) => {
  const head = { 'content-type': 'application/json', 'cache-control': 'no-store' };
  if (req.method !== 'GET') { res.writeHead(405, head); res.end('{"ok":false}'); return; }
  res.writeHead(200, head); res.end(JSON.stringify({ ok: true, here: mall.count(), linked: mall.linked() }));
});

// only pages from this same site may connect
const sameSite = req => { try { const o = new URL(req.headers.origin).host; return o === req.headers.host || o === req.headers['x-forwarded-host']; } catch { return false; } };
const wss = new WebSocketServer({ server, maxPayload: 2048, verifyClient: ({ req }, ok) => ok(sameSite(req), 403) });
wss.on('connection', (ws, req) => mall.connect(ws, String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim()));

export default server;
