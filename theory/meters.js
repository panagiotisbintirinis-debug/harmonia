// Θεωρία 3 · Μέτρα: χρόνοι στο μέτρο, ισχυρό χτύπημα, 2/4 · 3/4 · 4/4 και ο καλαματιανός 7/8 (3+2+2).
// Άσκηση: ακούς τον μετρονόμο με τόνους και διαλέγεις το μέτρο.
import { meter } from './pics.js';
import { click } from '../core/audio.js';

// μέτρο → [αριθμητής, παρονομαστής, ομάδες χτυπημάτων, δευτερόλεπτα ανά χτύπημα]
export const METERS = { '2/4': [2, 4, [2], .55], '3/4': [3, 4, [3], .55], '4/4': [4, 4, [4], .55], '7/8': [7, 8, [3, 2, 2], .26] };
const BARS = 3; // μέτρα που ακούγονται στην άσκηση
export function playMeter(name) {
  const [, , groups, spb] = METERS[name]; let t = .1;
  for (let b = 0; b < BARS; b++) groups.forEach(g => { for (let i = 0; i < g; i++) { click(i === 0, t); t += spb; } });
}

export default {
  id: 't3', title: 'Μέτρα', summary: 'Πώς ομαδοποιούνται οι χρόνοι: 2/4, 3/4, 4/4 και 7/8 του καλαματιανού.',
  pages: [
    `<p>Οι χρόνοι μαζεύονται σε <b>μέτρα</b>. Ο <b>πάνω αριθμός</b> λέει πόσοι χρόνοι έχει κάθε μέτρο, ο <b>κάτω</b> ποια αξία μετράμε (4 = τέταρτο, 8 = όγδοο).</p>
     <p>Ο <b>1ος χρόνος</b> κάθε μέτρου είναι ο πιο <b>ισχυρός</b> (κόκκινος).</p>
     ${meter(2, 4, [2])}${meter(3, 4, [3])}${meter(4, 4, [4])}
     <div class="row">${['2/4', '3/4', '4/4'].map(m => `<button class="chip" data-thmeter="${m}">▶ ${m}</button>`).join('')}</div>
     <p class="mut">2/4: εμβατήριο, χασάπικο · 3/4: βαλς · 4/4: τα περισσότερα ποπ και ροκ τραγούδια.</p>`,
    `<p>Στα ελληνικά τραγούδια υπάρχουν και <b>ασύμμετρα μέτρα</b>, με ομάδες που δεν είναι ίσες. Ο <b>καλαματιανός</b> είναι σε <b>7/8</b>: 7 όγδοα σε ομάδες <b>3 + 2 + 2</b> — «μακρύ, κοντό, κοντό».</p>
     ${meter(7, 8, [3, 2, 2])}
     <div class="row"><button class="chip" data-thmeter="7/8">▶ 7/8</button></div>`,
    `<p><b>Άσκηση:</b> θα ακούσεις 6 φορές τον μετρονόμο· ο δυνατός χτύπος είναι η αρχή κάθε μέτρου (ή ομάδας). Μέτρα και διάλεξε το μέτρο.</p>`,
  ],
  questions() {
    const names = Object.keys(METERS), list = [...names, ...[...names].sort(() => Math.random() - .5).slice(0, 2)];
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list.map(n => ({ kind: 'choice', answer: n, choices: names, meter: n,
      prompt: `<p class="mut">Άκου και μέτρα: ποιο είναι το μέτρο;</p><button class="chip" data-thmeter="${n}">▶ Άκου ξανά</button>` }));
  },
};
