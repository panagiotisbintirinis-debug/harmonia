// Ενότητα «Συγχορδίες»: διαλέγεις στον κύκλο των πεμπτών, βλέπεις και ακούς τις νότες,
// και την παίζεις στο κλαβιέ — η σελίδα ακούει και λέει αν είναι σωστή.
import { chord, TYPES, SY, NM, CIRCLE, circlePos } from '../core/chords.js';
import { tone } from '../core/audio.js';
import { esc } from '../core/html.js';

const CHORD_WINDOW = 900;   // ms: νότες που πατήθηκαν μέσα σε τόσο χρόνο μετρούν ως ένα ακόρντο
const KB_FROM = 48, KB_TO = 83; // Ντο3–Σι5 στο μικρό κλαβιέ
let root = 0, type = 'maj', recent = [];

export const select = (r, t) => { root = r; if (t) type = t; recent = []; };
export const setType = t => { type = t; recent = []; };
const base = () => root <= 4 ? 60 + root : 48 + root; // η ρίζα κοντά στο μεσαίο Ντο
export const notes = () => chord(root, type).iv.map(i => base() + i);
export const play = () => notes().forEach((m, i) => tone(m, i * .04, 1.2));

function circle() {
  const size = 360, C = size / 2, R1 = size * .42, R2 = size * .28;
  const P = (idx, minor) => { const a = (idx * 30 - 90) * Math.PI / 180, R = minor ? R2 : R1; return [C + R * Math.cos(a), C + R * Math.sin(a)]; };
  const sel = circlePos(root, type);
  let h = `<svg class="svgbox" viewBox="0 0 ${size} ${size}" style="max-width:${size}px" role="img" aria-label="Κύκλος των πεμπτών">`;
  for (const r of [R1 + 24, (R1 + R2) / 2, R2 - 22]) h += `<circle cx="${C}" cy="${C}" r="${r}" fill="none" stroke="currentColor" opacity=".12" stroke-width="2"/>`;
  for (let i = 0; i < 12; i++) for (const minor of [false, true]) {
    const r = minor ? (CIRCLE[i] + 9) % 12 : CIRCLE[i], t = minor ? 'min' : 'maj', [x, y] = P(i, minor), on = sel.idx === i && sel.minor === minor;
    h += `<g class="node" data-chord="${r}:${t}" role="button" aria-label="${esc(NM[r] + (minor ? ' ελάσσονα' : ' μείζονα'))}"><circle cx="${x}" cy="${y}" r="${minor ? 17 : 20}" fill="${on ? 'var(--teal)' : 'transparent'}" stroke="${on ? 'var(--teal)' : 'currentColor'}" stroke-opacity="${on ? 1 : .3}" stroke-width="2"/><text x="${x}" y="${y + 4}" font-size="${minor ? 11 : 13}" font-weight="800" text-anchor="middle" fill="${on ? '#fff' : 'currentColor'}">${SY[r]}${minor ? 'm' : ''}</text></g>`;
  }
  return h + `<text x="${C}" y="${C + 4}" font-size="11" text-anchor="middle" fill="currentColor" opacity=".6">πέμπτες ↻</text></svg>`;
}

function miniKeyboard(on) {
  const W = 34; let white = '', black = '', x = 0;
  for (let m = KB_FROM; m <= KB_TO; m++) {
    const pc = m % 12, cls = on.includes(m) ? ' on' : '';
    if ([1,3,6,8,10].includes(pc)) black += `<button class="mb${cls}" data-mk="${m}" style="left:${x - W * .32}px;width:${W * .64}px" aria-label="${esc(NM[pc])}"></button>`;
    else { white += `<button class="mw${cls}" data-mk="${m}" style="left:${x}px;width:${W}px"><span>${NM[pc]}</span></button>`; x += W; }
  }
  return `<div class="mkscroll"><div class="mk" style="width:${x}px">${white}${black}</div></div>`;
}

export function render() {
  const c = chord(root, type), T = TYPES.find(x => x[0] === type);
  return `<div class="two">
  <div class="panel"><h3>Διάλεξε στον κύκλο</h3>${circle()}<p class="note">Έξω οι μείζονες, μέσα οι ελάσσονες. Οι γειτονικές συγχορδίες ταιριάζουν μεταξύ τους.</p></div>
  <div><h3>Είδος</h3><div class="chips">${TYPES.map(t => `<button class="chip${t[0] === type ? ' on' : ''}" data-ctype="${t[0]}">${t[1]}</button>`).join('')}</div>
  <div class="panel" style="margin-top:14px"><b class="cname">${esc(c.gr)} <span>(${esc(c.sym)})</span></b>
  <p class="mut">Νότες: ${c.names.join(' – ')} · διαστήματα ${T[3].join('-')} ημιτόνια</p>
  ${miniKeyboard(notes())}
  <div class="row"><button class="chip" data-cplay="1">▶ Άκουσε</button></div>
  <p id="chk" class="chk">Παίξε τη στο κλαβιέ — όλες τις νότες μαζί, σε όποια οκτάβα θέλεις.</p></div></div></div>`;
}

// κάθε πάτημα (κλαβιέ USB ή πλήκτρο οθόνης): ελέγχει αν οι πρόσφατες νότες σχηματίζουν τη συγχορδία
export function noteOn(m) {
  const now = performance.now();
  recent = recent.filter(([, t]) => now - t < CHORD_WINDOW); recent.push([m, now]);
  const el = document.getElementById('chk'); if (!el) return;
  document.querySelectorAll(`[data-mk="${m}"]`).forEach(k => { k.classList.add('hit'); setTimeout(() => k.classList.remove('hit'), 300); });
  const c = chord(root, type), got = new Set(recent.map(([n]) => n % 12));
  const wrong = [...got].filter(p => !c.pcs.includes(p));
  if (!wrong.length && c.pcs.every(p => got.has(p))) { el.textContent = `Σωστά! ${c.gr}`; el.className = 'chk ok'; recent = []; }
  else if (wrong.length) { el.textContent = `Το ${NM[wrong[0]]} δεν ανήκει στη ${c.gr}`; el.className = 'chk bad'; }
  else { el.textContent = `Έχεις ${[...got].map(p => NM[p]).join(', ')} — συνέχισε`; el.className = 'chk'; }
}
