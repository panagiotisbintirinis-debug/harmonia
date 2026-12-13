// Θεωρία 2 · Διάρκειες: ολόκληρο, μισό, τέταρτο, όγδοο, τελεία, παύσεις.
// Άσκηση: πόσους χρόνους κρατά το σύμβολο · μετά «Με ρυθμό» στο κλαβιέ.
import { durations, noteShape, REST, BEATS } from './pics.js';
import { tone } from '../core/audio.js';

const SPB = 1; // δευτερόλεπτα ανά χρόνο για το «Άκου» (60 χτύποι το λεπτό)
export const playDur = d => tone(72, .05, d * SPB);
export const RHYTHM_PIECE = { id: 't2p', title: 'Ρυθμός με διάρκειες', about: 'Μόνο Ντο: ολόκληρο, μισά, τέταρτα, όγδοα', bpm: 60, mode: 'rhythm', hideNames: false,
  notes: 'C4:4 C4:2 C4:2 C4 C4 C4 C4 C4:.5 C4:.5 C4:.5 C4:.5 C4:2' };

export default {
  id: 't2', title: 'Διάρκειες', summary: 'Πόσο κρατά κάθε νότα: ολόκληρο, μισό, τέταρτο, όγδοο, παύσεις.',
  pages: [
    `<p>Η μουσική έχει έναν σταθερό <b>χρόνο</b>, σαν το τικ-τακ του μετρονόμου. Το σχήμα της νότας λέει <b>πόσους χρόνους κρατά</b>.</p>
     ${durations([4, 2, 1, .5])}
     <p><b>Ολόκληρο</b> = 4 χρόνοι (άδειο, χωρίς ουρά) · <b>μισό</b> = 2 (άδειο, με ουρά) · <b>τέταρτο</b> = 1 (γεμάτο, με ουρά) · <b>όγδοο</b> = ½ (με σημαιούλα).</p>
     <div class="row">${[4, 2, 1, .5].map(d => `<button class="chip" data-thsound="${d}">▶ ${BEATS[d]}</button>`).join('')}</div>`,
    `<p>Η <b>τελεία</b> δίπλα σε μια νότα προσθέτει το μισό της αξίας της: μισό με τελεία = 2 + 1 = <b>3 χρόνοι</b>.</p>
     <svg class="svgbox thpic" viewBox="0 0 120 70" style="max-width:160px" aria-hidden="true">${noteShape(3, 40, 50)}<text x="90" y="56" font-size="16" font-weight="800" fill="currentColor">= 3</text></svg>`,
    `<p>Οι <b>παύσεις</b> είναι σιωπή με την ίδια διάρκεια: όσο κρατά η παύση, δεν πατάς τίποτα.</p>
     ${durations([4, 2, 1, .5], { rests: true })}
     <p class="mut">Παύση ολόκληρου, μισού, τετάρτου, ογδόου.</p>`,
    `<p><b>Άσκηση:</b> θα δεις 8 σύμβολα· διάλεξε πόσους χρόνους κρατά το καθένα. Μετά παίξε τον ρυθμό στο κλαβιέ με τον μετρονόμο.</p>`,
  ],
  questions() {
    const all = [4, 2, 1, .5, 3, 4, 2, 1, .5].map(d => ({ d, rest: false })).concat([4, 2, 1].map(d => ({ d, rest: true })));
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return all.slice(0, 8).map(({ d, rest }) => ({
      kind: 'choice', answer: BEATS[d], choices: ['4', '3', '2', '1', '½'], sound: rest ? null : d,
      prompt: `<p class="mut">${rest ? 'Πόσους χρόνους κρατά αυτή η παύση;' : 'Πόσους χρόνους κρατά αυτή η νότα;'}</p><svg class="svgbox thpic" viewBox="0 0 120 80" style="max-width:150px" aria-hidden="true">${rest ? `<text x="60" y="58" font-family="Noto Music" font-size="48" text-anchor="middle" fill="var(--blue)">${REST[d]}</text>` : noteShape(d, 54, 60)}</svg>`,
    }));
  },
  after: `<button class="main" data-thpiece="t2p">Παίξε τον ρυθμό στο κλαβιέ</button>`,
};
