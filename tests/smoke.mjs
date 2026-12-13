// Δοκιμή με τον τρόπο του χρήστη: ανοίγει την αρχική, μπαίνει στο μάθημα 2, πατά τα πλήκτρα της οθόνης.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const root = new URL('../', import.meta.url);
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.css':'text/css', '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
  try { res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }); res.end(await readFile(new URL(path, root))); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const url = `http://127.0.0.1:${server.address().port}/`;

const fail = msg => { console.error('ΑΠΟΤΥΧΙΑ: ' + msg); process.exitCode = 1; };
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(url);
  await page.waitForSelector('[data-id="l2"]');
  const genres = await page.$$eval('#songs h2', hs => hs.map(h => h.textContent));
  if (genres.length < 3) fail('λιγότερα από 3 είδη τραγουδιών: ' + genres);
  await page.click('[data-id="l2"]');
  await page.click('#start');
  for (const m of [60,62,64,64,62,60,60,62,64,62,60]) {
    const box = await (await page.$(`[data-m="${m}"]`)).boundingBox();
    await page.mouse.click(box.x + box.width / 2 + 3, box.y + box.height - 20); // λίγο δίπλα στο κέντρο, όπως το δάχτυλο
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(200);
  const shown = await page.$eval('#over', e => getComputedStyle(e).display);
  const text = await page.textContent('#oText');
  if (shown !== 'flex') fail('δεν εμφανίστηκε το τέλος του μαθήματος');
  if (!/0$/.test(text.trim())) fail('λάθη στο μάθημα: ' + text);
  if (errs.length) fail('σφάλματα σελίδας: ' + errs.join(' | '));
  if (!process.exitCode) console.log(`OK: μάθημα 2 ολοκληρώθηκε (${text}), είδη: ${genres.join(', ')}`);
} finally { await browser.close(); server.close(); }
