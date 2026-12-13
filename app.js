// Αρμονία: πλαϊνό μενού με τις ενότητες, φόρτωση περιεχομένου, σύνδεση κλαβιέ, οθόνη μαθήματος.
import { parseNotes } from './core/notes.js';
import { tone, audio, noteStart, noteEnd, setPedal, audioReady } from './core/audio.js';
import { connectMidi } from './core/midi.js';
import { Keyboard } from './core/keyboard.js';
import { Player } from './core/player.js';
import { esc } from './core/html.js';
import * as progress from './core/progress.js';
import * as today from './sections/today.js';
import * as lessonsSec from './sections/lessons.js';
import * as songsSec from './sections/songs.js';
import * as chordsSec from './sections/chords.js';
import * as progressSec from './sections/progress.js';
import * as soon from './sections/soon.js';
import * as theorySec from './sections/theory.js';
import { RHYTHM_PIECE } from './theory/durations.js';

const $ = id => document.getElementById(id);
const getJson = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url + ': ' + r.status); return r.json(); };

// ---------- ενότητες ----------
const SECTIONS = [
  { id: 'today',    t: 'Σήμερα',             i: '⌂', c: 'var(--red)',    r: c => today.render(c) },
  { id: 'lessons',  t: 'Μαθήματα',           i: '1', c: 'var(--violet)', r: c => lessonsSec.render(c) },
  { id: 'theory',   t: 'Θεωρία',             i: '♩', c: 'var(--blue)',   r: () => theorySec.render() },
  { id: 'chords',   t: 'Συγχορδίες',         i: '♯', c: 'var(--teal)',   r: () => chordsSec.render() },
  { id: 'lab',      t: 'Εργαστήρι ακόρντων', i: '→', c: 'var(--teal)',   r: () => soon.render('lab'), soon: true },
  { id: 'songs',    t: 'Τραγούδια',          i: '♫', c: 'var(--red)',    r: c => songsSec.render(c) },
  { id: 'practice', t: 'Εξάσκηση',           i: '◷', c: 'var(--gold)',   r: () => soon.render('practice'), soon: true },
  { id: 'progress', t: 'Πρόοδος',            i: '★', c: 'var(--gold)',   r: c => progressSec.render(c) },
];
const sectionNow = () => SECTIONS.find(s => s.id === location.hash.slice(1)) || SECTIONS[0];

// ---------- περιεχόμενο ----------
const ctx = { lessons: [], genres: [], midi: { state: 'ask', text: 'Κλαβιέ: έλεγχος…' } };
let all = [];
// κομμάτια εξάσκησης που ανοίγουν από τη θεωρία (δεν είναι στη λίστα μαθημάτων)
const practicePieces = { t2p: { ...RHYTHM_PIECE, notes: parseNotes(RHYTHM_PIECE.notes) } };
async function loadContent() {
  const basics = await getJson('lessons/basics.json');
  ctx.lessons = basics.lessons.map(l => ({ ...l, notes: parseNotes(l.notes) }));
  ctx.theory = theorySec.items();
  const index = await getJson('songs/index.json');
  ctx.genres = await Promise.all(index.genres.map(async g => ({
    ...g, songs: await Promise.all(g.songs.map(async p => { const s = await getJson('songs/' + p); return { ...s, about: `${s.composer} · ${s.hands}`, notes: parseNotes(s.notes) }; }))
  })));
  all = [...ctx.lessons, ...ctx.genres.flatMap(g => g.songs)];
}

function render() {
  const cur = sectionNow();
  $('nav').innerHTML = SECTIONS.map(s => `<button data-sec="${s.id}" class="${s === cur ? 'cur' : ''}"${s === cur ? ' aria-current="page"' : ''}><span class="ic" style="background:${s.c}">${s.i}</span>${s.t}${s.soon ? '<span class="soonb">σύντομα</span>' : ''}</button>`).join('');
  $('main').innerHTML = `<h2 class="title">${esc(cur.t)}</h2>` + (all.length ? cur.r(ctx) : '<p>Φόρτωση…</p>');
}
window.addEventListener('hashchange', () => { if ($('lesson').style.display !== 'block') { render(); window.scrollTo(0, 0); } });

document.addEventListener('click', e => {
  const t = e.target.closest('[data-sec],[data-id],[data-chord],[data-ctype],[data-cplay],[data-mk],[data-genre],[data-midi],[data-thopen],[data-thpage],[data-thquiz],[data-thclose],[data-thans],[data-thsound],[data-thmeter],[data-thpiece]'); if (!t) return;
  const d = t.dataset;
  if (d.sec) { if (d.sec === 'theory') theorySec.close(); location.hash = d.sec; if (d.sec === 'theory') render(); }
  else if (d.id) openPiece(all.find(x => x.id === d.id));
  else if (d.chord) { const [r, ty] = d.chord.split(':'); chordsSec.select(+r, ty); render(); chordsSec.play(); }
  else if (d.ctype) { chordsSec.setType(d.ctype); render(); chordsSec.play(); }
  else if (d.cplay) chordsSec.play();
  else if (d.mk) { tone(+d.mk); onNote(+d.mk); }
  else if (d.thopen) { theorySec.openLesson(d.thopen); render(); window.scrollTo(0, 0); }
  else if (d.thpage) { theorySec.goPage(+d.thpage); render(); }
  else if (d.thquiz) { theorySec.startQuiz(); render(); }
  else if (d.thclose) { theorySec.close(); render(); }
  else if (d.thans) { if (theorySec.answer(d.thans)) render(); }
  else if (d.thsound) theorySec.sound(d.thsound);
  else if (d.thmeter) theorySec.meterSound(d.thmeter);
  else if (d.thpiece) openPiece(practicePieces[d.thpiece]);
  else if (d.genre) { songsSec.setGenre(d.genre); render(); }
  else if (d.midi) { audio(); connectMidi(midiOpts(true)); }
});
document.addEventListener('input', e => { if (e.target.id === 'songq') { songsSec.setQuery(e.target.value); $('songlist').innerHTML = songsSec.list(ctx); } });

// ---------- κλαβιέ ----------
const STATUS = {
  unsupported: 'Ο browser δεν υποστηρίζει σύνδεση — άνοιξε τη σελίδα στον Chrome',
  none: 'Δεν βρέθηκε κλαβιέ — έλεγξε το καλώδιο USB',
  blocked: 'Η σύνδεση δεν επιτράπηκε — έλεγξε τις άδειες της σελίδας στον Chrome',
  ask: 'Πάτησε «Σύνδεση κλαβιέ»',
};
function onStatus(state, name) {
  ctx.midi = { state, text: state === 'connected' ? 'Συνδεδεμένο: ' + name : STATUS[state] };
  $('midiPill').textContent = ctx.midi.text;
  $('midiPill').classList.toggle('ok', state === 'connected');
  $('midiBtn').style.display = state === 'connected' ? 'none' : '';
  if (sectionNow().id === 'today' && $('lesson').style.display !== 'block') render();
}
// κάθε νότα από το κλαβιέ πηγαίνει εκεί που ακούει η σελίδα: στο μάθημα ή στις συγχορδίες
const onNote = m => {
  if ($('lesson').style.display === 'block') player.noteOn(m);
  else if (sectionNow().id === 'chords') chordsSec.noteOn(m);
  else if (sectionNow().id === 'theory') theorySec.noteOn(m, render);
};
// ήχος του tablet για τις νότες του αρμονίου (κλείνει αν το αρμόνιο ακούγεται μόνο του)
const SOUND_KEY = 'harmonia.sound';
let soundOn = localStorage.getItem(SOUND_KEY) !== 'off';
function showSound() {
  $('soundBtn').textContent = soundOn ? '🔊 Ήχος από το tablet: ναι' : '🔈 Ήχος από το tablet: όχι';
  $('soundHint').hidden = !soundOn || audioReady();
}
$('soundBtn').onclick = () => { soundOn = !soundOn; localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off'); audio(); showSound(); };
// ο Chrome ανοίγει τον ήχο μόνο μετά από άγγιγμα της οθόνης· το πρώτο άγγιγμα τον ενεργοποιεί
document.addEventListener('pointerdown', () => { audio(); setTimeout(showSound, 100); });
const fromKeyboard = (m, velocity) => { if (soundOn) noteStart(m, velocity); onNote(m); };
const midiOpts = asked => ({ onNote: fromKeyboard, onNoteOff: noteEnd, onPedal: setPedal, onStatus, asked });
$('midiBtn').onclick = () => { audio(); connectMidi(midiOpts(true)); };

// ---------- μάθημα ----------
const keyboard = new Keyboard($('kb'), $('keys'), m => { tone(m); player.noteOn(m); });
const player = new Player({
  svg: $('staff'), keyboard,
  say: text => $('msg').textContent = text,
  onState: s => {
    $('start').textContent = s === 'wait' || s === 'rhythm' ? 'Σταμάτα' : 'Ξεκίνα';
    $('listen').textContent = s === 'demo' ? '■ Σταμάτα' : '▶ Δείξε μου';
  },
  onFinish: r => {
    progress.record(current.id, r.stars);
    $('oStars').innerHTML = progress.starHtml(r.stars).replace('class="stars"', '');
    $('oTitle').textContent = ['Ξαναδοκίμασε', 'Καλή αρχή!', 'Πολύ καλά!', 'Τέλεια!'][r.stars];
    $('oText').textContent = r.mode === 'wait' ? `Λάθος πλήκτρα: ${r.mistakes}` : `Στον χρόνο: ${r.hits} από ${r.total}`;
    $('oNext').style.display = all.includes(current) && all[all.indexOf(current) + 1] ? '' : 'none';
    $('over').style.display = 'flex';
  },
});
let current = null;
function openPiece(p) {
  current = p;
  $('shell').style.display = 'none'; $('lesson').style.display = 'block'; $('lt').textContent = p.title;
  player.load(p);
  setMode(p.mode || userMode); // κομμάτι εξάσκησης με δικό του τρόπο· αλλιώς ό,τι διάλεξε ο χρήστης
  $('msg').textContent = p.about + ' — πάτα «Δείξε μου» να το δεις πρώτα.';
  window.scrollTo(0, 0);
}
$('back').onclick = () => { player.reset(); $('lesson').style.display = 'none'; $('shell').style.display = ''; render(); };
const setMode = m => { player.mode = m; $('mWait').classList.toggle('on', m === 'wait'); $('mRhy').classList.toggle('on', m === 'rhythm'); player.reset(); };
let userMode = 'wait';
$('mWait').onclick = () => { userMode = 'wait'; setMode('wait'); };
$('mRhy').onclick = () => { userMode = 'rhythm'; setMode('rhythm'); };
$('names').onclick = () => { player.names = !player.names; $('names').classList.toggle('on', player.names); player.draw(); };
$('metro').onclick = () => { player.metronome = !player.metronome; $('metro').classList.toggle('on', player.metronome); };
$('speed').oninput = e => { player.speed = e.target.value / 100; $('spdv').textContent = e.target.value + '%'; if (player.state === 'demo' || player.state === 'rhythm') player.reset(); };
$('listen').onclick = () => { if (player.state === 'demo') { player.reset(); $('msg').textContent = current.about; } else player.demo(); };
$('start').onclick = () => { if (player.state === 'wait' || player.state === 'rhythm') player.reset(); else player.start(); };
$('oAgain').onclick = () => { $('over').style.display = 'none'; player.reset(); };
$('oHome').onclick = () => { $('over').style.display = 'none'; $('back').click(); };
$('oNext').onclick = () => { $('over').style.display = 'none'; openPiece(all[all.indexOf(current) + 1]); };

// ---------- εκκίνηση ----------
render();
connectMidi(midiOpts(false));
showSound();
loadContent().then(render).catch(e => { $('main').textContent = 'Δεν φόρτωσε το περιεχόμενο: ' + e.message; });
