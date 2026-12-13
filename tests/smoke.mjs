// Δοκιμή με τον τρόπο του χρήστη: μενού, τραγούδια με YouTube, συγχορδία στο κλαβιέ, μάθημα 2 με τα πλήκτρα της οθόνης.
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
  const nav = async name => { const b = await (await page.$(`#nav button[data-sec="${name}"]`)).boundingBox(); await page.mouse.click(b.x + 30, b.y + b.height / 2 + 4); await page.waitForSelector(`#nav button.cur[data-sec="${name}"]`); };
  await page.waitForSelector('#main .node[data-id]');
  // τραγούδια: είδη, αναζήτηση, σύνδεσμος YouTube
  await nav('songs');
  const genres = await page.$$eval('#songlist h3', hs => hs.map(h => h.textContent));
  if (genres.length < 3) fail('λιγότερα από 3 είδη τραγουδιών: ' + genres);
  const yt = await page.$eval('#songlist a.yt', a => a.href);
  if (!yt.startsWith('https://www.youtube.com/results?search_query=')) fail('λάθος σύνδεσμος YouTube: ' + yt);
  await page.fill('#songq', 'ωδη');
  const found = await page.$$eval('#songlist .song b', bs => bs.map(b => b.textContent));
  if (found.length !== 1 || !found[0].includes('Ωδή')) fail('η αναζήτηση «ωδη» έδωσε: ' + found);
  // συγχορδίες: κλικ στο Am του κύκλου, μετά πατάω Λα–Ντο–Μι στο μικρό κλαβιέ
  await nav('chords');
  const am = await (await page.$('.node[data-chord="9:min"]')).boundingBox();
  await page.mouse.click(am.x + am.width / 2 + 3, am.y + am.height / 2 - 2);
  const cname = await page.textContent('.cname');
  if (!cname.includes('Λα ελάσσονα')) fail('δεν επιλέχθηκε η Λα ελάσσονα: ' + cname);
  for (const m of [57, 60, 64]) { const b = await (await page.$(`[data-mk="${m}"]`)).boundingBox(); await page.mouse.click(b.x + b.width / 2 + 2, b.y + b.height - 30); }
  const chk = await page.textContent('#chk');
  if (!chk.startsWith('Σωστά')) fail('η συγχορδία δεν αναγνωρίστηκε: ' + chk);
  // μάθημα 2 από την ενότητα «Μαθήματα»
  await nav('lessons');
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
  if (!process.exitCode) console.log(`OK: μενού, τραγούδια (${genres.join(', ')}), YouTube, αναζήτηση, Am στο κλαβιέ, μάθημα 2 (${text})`);
} finally { await browser.close(); server.close(); }
