// Αρμονία: αρχική οθόνη, φόρτωση μαθημάτων και τραγουδιών, σύνδεση κλαβιέ, οθόνη μαθήματος.
import { parseNotes } from './core/notes.js';
import { tone } from './core/audio.js';
import { connectMidi } from './core/midi.js';
import { Keyboard } from './core/keyboard.js';
import { Player } from './core/player.js';
import * as progress from './core/progress.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const getJson = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url + ': ' + r.status); return r.json(); };

// ---------- περιεχόμενο ----------
let lessons = [], genres = [], all = [];
async function loadContent() {
  const basics = await getJson('lessons/basics.json');
  lessons = basics.lessons.map(l => ({ ...l, notes: parseNotes(l.notes) }));
  const index = await getJson('songs/index.json');
  genres = await Promise.all(index.genres.map(async g => ({
    ...g, songs: await Promise.all(g.songs.map(async p => { const s = await getJson('songs/' + p); return { ...s, about: `${s.composer} · ${s.hands}`, notes: parseNotes(s.notes) }; }))
  })));
  all = [...lessons, ...genres.flatMap(g => g.songs)];
}

// ---------- αρχική ----------
function renderHome() {
  const card = x => `<button class="item" data-id="${esc(x.id)}"><b>${esc(x.title)}</b><small>${esc(x.about)}</small>${progress.starHtml(progress.stars(x.id))}</button>`;
  $('lessons').innerHTML = lessons.map(card).join('');
  $('songs').innerHTML = genres.map(g => `<h2>${esc(g.title)}</h2><div class="grid">${g.songs.map(card).join('')}</div>`).join('');
  const s = progress.streak();
  $('streakPill').textContent = s ? `Εξάσκηση ${s} ${s === 1 ? 'μέρα' : 'μέρες'} στη σειρά` : 'Ξεκίνα τη σημερινή εξάσκηση';
}
document.addEventListener('click', e => { const b = e.target.closest('.item'); if (b) openPiece(all.find(x => x.id === b.dataset.id)); });

// ---------- κλαβιέ ----------
const STATUS = {
  unsupported: 'Κλαβιέ: ο browser δεν υποστηρίζει σύνδεση (άνοιξε τη σελίδα στον Chrome)',
  none: 'Κλαβιέ: δεν βρέθηκε — έλεγξε το καλώδιο USB',
  blocked: 'Κλαβιέ: η σύνδεση δεν επιτράπηκε — έλεγξε τις άδειες της σελίδας στον Chrome',
  ask: 'Κλαβιέ: πάτησε «Σύνδεση κλαβιέ»',
};
function onStatus(state, name) {
  const pill = $('midiPill');
  pill.classList.toggle('ok', state === 'connected');
  pill.textContent = state === 'connected' ? 'Κλαβιέ: ' + name : STATUS[state];
  $('midiBtn').style.display = state === 'connected' ? 'none' : '';
}
const midiOpts = asked => ({ onNote: m => player.noteOn(m), onStatus, asked });
$('midiBtn').onclick = () => connectMidi(midiOpts(true));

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
    $('oNext').style.display = all[all.indexOf(current) + 1] ? '' : 'none';
    $('over').style.display = 'flex';
  },
});
let current = null;
function openPiece(p) {
  current = p;
  $('home').style.display = 'none'; $('lesson').style.display = 'block'; $('lt').textContent = p.title;
  player.load(p);
  $('msg').textContent = p.about + ' — πάτα «Δείξε μου» να το δεις πρώτα.';
  window.scrollTo(0, 0);
}
$('back').onclick = () => { player.reset(); $('lesson').style.display = 'none'; $('home').style.display = 'block'; renderHome(); };
const setMode = m => { player.mode = m; $('mWait').classList.toggle('on', m === 'wait'); $('mRhy').classList.toggle('on', m === 'rhythm'); player.reset(); };
$('mWait').onclick = () => setMode('wait');
$('mRhy').onclick = () => setMode('rhythm');
$('names').onclick = () => { player.names = !player.names; $('names').classList.toggle('on', player.names); player.draw(); };
$('metro').onclick = () => { player.metronome = !player.metronome; $('metro').classList.toggle('on', player.metronome); };
$('speed').oninput = e => { player.speed = e.target.value / 100; $('spdv').textContent = e.target.value + '%'; if (player.state === 'demo' || player.state === 'rhythm') player.reset(); };
$('listen').onclick = () => { if (player.state === 'demo') { player.reset(); $('msg').textContent = current.about; } else player.demo(); };
$('start').onclick = () => { if (player.state === 'wait' || player.state === 'rhythm') player.reset(); else player.start(); };
$('oAgain').onclick = () => { $('over').style.display = 'none'; player.reset(); };
$('oHome').onclick = () => { $('over').style.display = 'none'; $('back').click(); };
$('oNext').onclick = () => { $('over').style.display = 'none'; openPiece(all[all.indexOf(current) + 1]); };

// ---------- εκκίνηση ----------
connectMidi(midiOpts(false));
loadContent().then(renderHome).catch(e => { $('lessons').textContent = 'Δεν φόρτωσαν τα μαθήματα: ' + e.message; });
