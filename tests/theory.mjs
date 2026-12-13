// Δοκιμή με τον τρόπο του χρήστη: Θεωρία → Νότες στο πεντάγραμμο. Διαβάζει τη νότα από την εικόνα
// (θέση του κεφαλιού πάνω στις γραμμές), πατά το πλήκτρο λίγο δίπλα στο κέντρο· μία φορά λάθος οκτάβα επίτηδες.
// Μετά Διάρκειες και Μέτρα με τα κουμπιά επιλογής ως το τέλος.
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const { url, close } = await serve();
const fail = msg => { console.error('ΑΠΟΤΥΧΙΑ: ' + msg); process.exitCode = 1; };
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(url + '#theory');
  await page.click('[data-thopen="t1"]');
  for (let i = 1; i <= 4; i++) await page.click(`[data-thpage="${i}"]`);
  await page.click('[data-thquiz]');
  const press = async m => { const b = await (await page.$(`[data-mk="${m}"]`)).boundingBox(); await page.mouse.click(b.x + b.width / 2 + 3, b.y + b.height - 25); };
  // κάτω γραμμή: Μι4 (Σολ) / Σολ2 (Φα)· κάθε μισό διάστημα = μία βαθμίδα
  const read = () => page.evaluate(() => {
    const svg = document.querySelector('.thquiz svg'), lines = [...svg.querySelectorAll('line')].slice(0, 5).map(l => +l.getAttribute('y1'));
    const bottom = Math.max(...lines), half = (bottom - Math.min(...lines)) / 8, cy = +svg.querySelector('ellipse').getAttribute('cy');
    const treble = svg.querySelector('text').textContent === '𝄞';
    const st = Math.round((bottom - cy) / half) + (treble ? 30 : 18), oct = Math.floor(st / 7), deg = st % 7;
    return 12 * (oct + 1) + [0, 2, 4, 5, 7, 9, 11][deg];
  });
  for (let q = 0; q < 10; q++) {
    const m = await read();
    if (q === 0) {
      await press(m + 12 <= 79 ? m + 12 : m - 12);
      const msg = await page.textContent('#thmsg');
      if (!msg.includes('λάθος οκτάβα')) fail('δεν είπε «λάθος οκτάβα»: ' + msg);
    }
    await press(m);
    await page.waitForTimeout(550);
  }
  const res = await page.textContent('.thquiz');
  if (!res.includes('Λάθη: 1 σε 10')) fail('αποτέλεσμα νοτών: ' + res);
  // διάρκειες και μέτρα: δοκιμάζει τις επιλογές ως τη σωστή
  for (const id of ['t2', 't3']) {
    await page.click('[data-thclose]');
    await page.click(`[data-thopen="${id}"]`);
    while (await page.$('.thnav [data-thpage].main')) await page.click('.thnav [data-thpage].main');
    await page.click('[data-thquiz]');
    for (let guard = 0; guard < 60 && await page.$('[data-thans]'); guard++) {
      const n = await page.textContent('.thquiz b');
      for (const c of await page.$$eval('[data-thans]', bs => bs.map(b => b.dataset.thans))) {
        await page.click(`[data-thans="${c}"]`);
        if (!(await page.$('[data-thans]')) || await page.textContent('.thquiz b') !== n) break;
      }
    }
    if (!(await page.textContent('.thquiz')).includes('Λάθη:')) fail(`το ${id} δεν τελείωσε`);
  }
  await page.click('#nav [data-sec="progress"]');
  await page.waitForSelector('#nav button.cur[data-sec="progress"]');
  if (!(await page.textContent('#main')).includes('Θεωρία · Νότες στο πεντάγραμμο')) fail('η θεωρία λείπει από την Πρόοδο');
  if (errs.length) fail('σφάλματα σελίδας: ' + errs.join(' | '));
  if (!process.exitCode) console.log('OK: θεωρία — 10 νότες διαβασμένες από το πεντάγραμμο (1 λάθος οκτάβα επίτηδες), διάρκειες, μέτρα, πρόοδος');
} finally { await browser.close(); close(); }
