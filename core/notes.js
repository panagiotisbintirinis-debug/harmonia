// Νότες: ονόματα, θέσεις στο πεντάγραμμο, ανάγνωση της γραφής των τραγουδιών.
export const NAMES = ['Ντο','Ντο♯','Ρε','Ρε♯','Μι','Φα','Φα♯','Σολ','Σολ♯','Λα','Λα♯','Σι'];
export const LETTER = [0,0,1,1,2,3,3,4,4,5,5,6]; // βαθμίδα (Ντο=0 … Σι=6) κάθε ημιτονίου
export const MIDDLE_C = 60;                     // MIDI του Ντο κάτω από το πεντάγραμμο του Σολ (C4)

// "C4" → 60, "F#3" → 54
export function midi(name) {
  const m = name.match(/^([A-G])(#?)(\d)$/);
  if (!m) throw new Error('Άγνωστη νότα: ' + name);
  return 12 * (+m[3] + 1) + { C:0, D:2, E:4, F:5, G:7, A:9, B:11 }[m[1]] + (m[2] ? 1 : 0);
}

// "E4:1 D4:.5 C3+C4:2" → [{m:[64],d:1},{m:[62],d:.5},{m:[48,60],d:2}]  (d = διάρκεια σε χρόνους)
export function parseNotes(text) {
  return text.trim().split(/\s+/).map(tok => {
    const [n, d] = tok.split(':');
    return { m: n.split('+').map(midi), d: +(d || 1) };
  });
}

// διατονική θέση: C4 → 28 (για τον υπολογισμό του ύψους στο πεντάγραμμο)
export const step = m => (Math.floor(m / 12) - 1) * 7 + LETTER[m % 12];
export const isBlack = m => [1,3,6,8,10].includes(m % 12);
