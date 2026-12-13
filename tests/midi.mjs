// Δοκιμή με εικονικό αρμόνιο: η σελίδα παίρνει μηνύματα MIDI όπως από το USB (πάτημα, άφημα, πεντάλ)
// και ελέγχει: ένδειξη σύνδεσης, ήχος από το tablet που κρατά όσο το πλήκτρο, πεντάλ, κουμπί ήχου, αναγνώριση συγχορδίας.
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const { url, close } = await serve();
const fail = msg => { console.error('ΑΠΟΤΥΧΙΑ: ' + msg); process.exitCode = 1; };
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => {
    const input = { name: 'Δοκιμαστικό κλαβιέ', onmidimessage: null };
    navigator.requestMIDIAccess = async () => ({ inputs: new Map([['1', input]]), onstatechange: null });
    window.__midi = (...data) => input.onmidimessage && input.onmidimessage({ data: new Uint8Array(data) });
    window.__osc = { started: 0, stopped: 0 };
    const C = OscillatorNode.prototype, start = C.start, stop = C.stop;
    C.start = function (...a) { window.__osc.started++; return start.apply(this, a); };
    C.stop = function (...a) { window.__osc.stopped++; return stop.apply(this, a); };
  });
  await page.goto(url + '#chords');
  await page.waitForSelector('.cname');
  await page.mouse.click(700, 60); // ένα άγγιγμα στην οθόνη, όπως ο χρήστης, ανοίγει τον ήχο
  const pill = await page.textContent('#midiPill');
  if (!pill.includes('Συνδεδεμένο: Δοκιμαστικό κλαβιέ')) fail('ένδειξη σύνδεσης: ' + pill);
  const osc = () => page.evaluate(() => ({ ...window.__osc }));
  const midi = (...d) => page.evaluate(d => window.__midi(...d), d);

  let o0 = await osc();
  await midi(0x90, 60, 100); await midi(0x90, 64, 90); await midi(0x90, 67, 80);
  let o1 = await osc();
  if (o1.started - o0.started !== 6) fail(`3 νότες έπρεπε να ξεκινήσουν 6 ταλαντωτές, ξεκίνησαν ${o1.started - o0.started}`);
  if (o1.stopped !== o0.stopped) fail('οι νότες σταμάτησαν πριν αφεθούν τα πλήκτρα');
  const chk = await page.textContent('#chk');
  if (!chk.startsWith('Σωστά')) fail('η Ντο μείζονα από το αρμόνιο δεν αναγνωρίστηκε: ' + chk);
  await midi(0x80, 60, 0); await midi(0x90, 64, 0); await midi(0x80, 67, 0); // άφημα: NOTE_OFF και «πάτημα με δύναμη 0»
  let o2 = await osc();
  if (o2.stopped - o1.stopped !== 6) fail(`το άφημα έπρεπε να σταματήσει 6 ταλαντωτές, σταμάτησε ${o2.stopped - o1.stopped}`);

  await midi(0xb0, 64, 127); await midi(0x90, 62, 100); await midi(0x80, 62, 0); // πεντάλ πατημένο
  let o3 = await osc();
  if (o3.stopped !== o2.stopped) fail('με πατημένο πεντάλ η νότα σταμάτησε');
  await midi(0xb0, 64, 0);
  let o4 = await osc();
  if (o4.stopped - o3.stopped !== 2) fail('με το άφημα του πεντάλ η νότα δεν σταμάτησε');

  await page.click('#soundBtn');
  if (!(await page.textContent('#soundBtn')).includes('όχι')) fail('το κουμπί ήχου δεν άλλαξε');
  await midi(0x90, 60, 100);
  let o5 = await osc();
  if (o5.started !== o4.started) fail('με κλειστό ήχο το tablet έπαιξε νότα');
  await page.reload(); await page.waitForSelector('#soundBtn');
  if (!(await page.textContent('#soundBtn')).includes('όχι')) fail('η επιλογή ήχου δεν κρατήθηκε μετά την ανανέωση');
  if (errs.length) fail('σφάλματα σελίδας: ' + errs.join(' | '));
  if (!process.exitCode) console.log('OK: εικονικό αρμόνιο — σύνδεση, ήχος που κρατά όσο το πλήκτρο, πεντάλ, κουμπί ήχου, Ντο μείζονα αναγνωρίστηκε');
} finally { await browser.close(); close(); }
