// Μικρός server για τις δοκιμές: σερβίρει το repo σε τυχαία θύρα.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const root = new URL('../', import.meta.url);
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.json':'application/json', '.css':'text/css', '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json' };
export function serve() {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
    try { res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }); res.end(await readFile(new URL(path, root))); }
    catch { res.writeHead(404); res.end(); }
  }).listen(0);
  return new Promise(ok => server.on('listening', () => ok({ url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() })));
}
