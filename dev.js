// Runs the whole thing on your computer: npm install, npm run dev, then http://localhost:8000
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import live from './api/live.js';
import version from './api/version.js';
import * as notes from './api/notes.js';
const root = import.meta.dirname, types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' }, isLive = u => u.split('?')[0] === '/api/live';
const site = http.createServer(async (req, res) => {
  if (isLive(req.url)) { live.emit('request', req, res); return; } if (req.url.split('?')[0] === '/api/version') { version(req, res); return; }
  if (req.url.split('?')[0] === '/api/notes') { const b = []; for await (const c of req) b.push(c); const f = notes[req.method], a = f ? await f(new Request('http://' + req.headers.host + req.url, { method: req.method, headers: req.headers, body: b.length ? Buffer.concat(b) : undefined })) : new Response(null, { status: 405 }); res.writeHead(a.status, Object.fromEntries(a.headers)); res.end(await a.text()); return; }
  let p = '/'; try { p = normalize(decodeURIComponent(req.url.split('?')[0])); } catch { } if (p.endsWith('/')) p += 'index.html';
  try { const d = await readFile(join(root, p)); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(d); } catch { res.writeHead(404); res.end('Not found'); }
});
site.on('upgrade', (req, socket, head) => { if (isLive(req.url)) live.emit('upgrade', req, socket, head); else socket.destroy(); });
site.listen(+process.env.PORT || 8000, () => console.log('http://localhost:' + site.address().port));
