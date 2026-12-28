// Runs the whole thing on your computer: npm install, npm run dev, then http://localhost:8000
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import live from './api/live.js';
import version from './api/version.js';
const root = import.meta.dirname, types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' }, isLive = u => u.split('?')[0] === '/api/live';
const site = http.createServer(async (req, res) => {
  if (isLive(req.url)) { live.emit('request', req, res); return; } if (req.url.split('?')[0] === '/api/version') { version(req, res); return; }
  let p = '/'; try { p = normalize(decodeURIComponent(req.url.split('?')[0])); } catch { } if (p.endsWith('/')) p += 'index.html';
  try { const d = await readFile(join(root, p)); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(d); } catch { res.writeHead(404); res.end('Not found'); }
});
site.on('upgrade', (req, socket, head) => { if (isLive(req.url)) live.emit('upgrade', req, socket, head); else socket.destroy(); });
site.listen(+process.env.PORT || 8000, () => console.log('http://localhost:' + site.address().port));
