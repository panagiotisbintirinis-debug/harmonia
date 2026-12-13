// Ενότητα «Θεωρία»: λίστα μαθημάτων και μάθημα σε σελίδες με άσκηση στο τέλος.
// Η άσκηση ακούει το κλαβιέ (USB ή οθόνης) ή κουμπιά επιλογής· αστέρια όπως στα μαθήματα πιάνου.
import { THEORY, NEXT_PART } from '../theory/index.js';
import { playDur } from '../theory/durations.js';
import { playMeter } from '../theory/meters.js';
import { miniKeyboard, flashKey } from '../core/minikb.js';
import { NAMES } from '../core/notes.js';
import { tone } from '../core/audio.js';
import * as progress from '../core/progress.js';
import { esc } from '../core/html.js';

const QUIZ_FROM = 48, QUIZ_TO = 79;        // Ντο3–Σολ5: όλες οι νότες της άσκησης χωρούν
const starsFor = mistakes => mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
let open = null, page = 0, quiz = null;    // quiz = {qs, i, mistakes, done, msg}

export const items = () => THEORY.map(t => ({ id: t.id, title: 'Θεωρία · ' + t.title }));
export const close = () => { open = null; quiz = null; };
export const active = () => !!(quiz && !quiz.done && quiz.qs[quiz.i].kind === 'key');

function list() {
  return `<div class="grid sect">${THEORY.map((t, i) => `<button class="item" data-thopen="${t.id}"><small>Μάθημα θεωρίας ${i + 1}</small><b>${esc(t.title)}</b><small>${esc(t.summary)}</small>${progress.starHtml(progress.stars(t.id))}</button>`).join('')}</div>
  <p class="note">${esc(NEXT_PART)}</p>`;
}

function quizView(t) {
  if (quiz.done) {
    const s = starsFor(quiz.mistakes);
    return `<div class="panel thquiz"><div class="stars big">${'★'.repeat(s)}<span class="e">${'★'.repeat(3 - s)}</span></div>
      <h3>${['', 'Καλή αρχή!', 'Πολύ καλά!', 'Τέλεια!'][s]}</h3><p class="mut">Λάθη: ${quiz.mistakes} σε ${quiz.qs.length} ερωτήσεις</p>
      <div class="row"><button data-thquiz="1">Ξανά</button>${t.after || ''}<button data-thclose="1">Όλα τα μαθήματα θεωρίας</button></div></div>`;
  }
  const q = quiz.qs[quiz.i];
  const answer = q.kind === 'key' ? miniKeyboard([], QUIZ_FROM, QUIZ_TO, false)
    : `<div class="chips">${q.choices.map(c => `<button class="chip" data-thans="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
  return `<div class="panel thquiz"><div class="row"><b>Ερώτηση ${quiz.i + 1} από ${quiz.qs.length}</b><span class="mut">λάθη: ${quiz.mistakes}</span></div>
    <div class="qbar"><i style="width:${quiz.i / quiz.qs.length * 100}%"></i></div>
    ${q.prompt}${q.sound ? `<button class="chip" data-thsound="${q.sound}">▶ Άκου</button>` : ''}
    ${answer}<p id="thmsg" class="chk ${quiz.msgCls || ''}">${esc(quiz.msg || (q.kind === 'key' ? 'Πάτα το πλήκτρο της νότας (χωρίς ονόματα στο κλαβιέ).' : ''))}</p></div>`;
}

export function render() {
  if (!open) return list();
  const t = THEORY.find(x => x.id === open), last = t.pages.length - 1;
  const dots = t.pages.map((_, i) => `<i class="${i === page ? 'on' : ''}"></i>`).join('');
  return `<div class="row sect"><button data-thclose="1">← Θεωρία</button><b class="thtitle">${esc(t.title)}</b></div>
    ${quiz ? quizView(t) : `<div class="panel thpage">${t.pages[page]}</div>
    <div class="row thnav"><button data-thpage="${page - 1}" ${page ? '' : 'disabled'}>← Πίσω</button><span class="pdots">${dots}</span>
    ${page < last ? `<button class="main" data-thpage="${page + 1}">Επόμενο →</button>` : '<button class="main" data-thquiz="1">Ξεκίνα την άσκηση</button>'}</div>`}`;
}

export function openLesson(id) { open = id; page = 0; quiz = null; }
export function goPage(p) { page = p; }
export function startQuiz() { const t = THEORY.find(x => x.id === open); quiz = { qs: t.questions(), i: 0, mistakes: 0, done: false }; ask(); }
function ask() { const q = quiz.qs[quiz.i]; if (q.meter) playMeter(q.meter); }
function next() {
  quiz.msg = ''; quiz.msgCls = ''; quiz.i++;
  if (quiz.i >= quiz.qs.length) { quiz.done = true; progress.record(open, starsFor(quiz.mistakes)); } else ask();
}
const say = (text, cls) => { quiz.msg = text; quiz.msgCls = cls; const el = document.getElementById('thmsg'); if (el) { el.textContent = text; el.className = 'chk ' + cls; } };

// επιλογή απάντησης· επιστρέφει true αν χρειάζεται νέο σχέδιο της σελίδας
export function answer(v) {
  const q = quiz.qs[quiz.i];
  if (v === q.answer) { next(); return true; }
  quiz.mistakes++; say(`Όχι ${v} — ξαναδοκίμασε`, 'bad'); return false;
}
// νότα από το κλαβιέ στην άσκηση «νότες»· callback rerender όταν προχωρά
export function noteOn(m, rerender) {
  const q = quiz && !quiz.done && quiz.qs[quiz.i]; if (!q || q.kind !== 'key' || q.solved) return;
  if (m === q.answer) { q.solved = true; flashKey(m, 'hit'); say(`Σωστά! ${NAMES[m % 12]}`, 'ok'); setTimeout(() => { next(); rerender(); }, 450); }
  else {
    quiz.mistakes++; flashKey(m, 'miss');
    const same = m % 12 === q.answer % 12;
    say(same ? `Σωστή νότα (${NAMES[m % 12]}), λάθος οκτάβα — ${m < q.answer ? 'πιο ψηλά' : 'πιο χαμηλά'}` : `Αυτό είναι ${NAMES[m % 12]} — ξαναδοκίμασε`, 'bad');
  }
}
export const sound = d => playDur(+d);
export const meterSound = n => playMeter(n);
export const keyTone = m => tone(m);
