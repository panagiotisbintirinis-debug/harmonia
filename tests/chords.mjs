// Ορθογραφία συγχορδιών: κάθε νότα γράφεται με το σωστό γράμμα (όχι Λα♯ στη Σολ ελάσσονα 7η).
import { chord } from '../core/chords.js';
const cases = [[7,'m7','Σολ–Σι♭–Ρε–Φα'],[2,'7','Ρε–Φα♯–Λα–Ντο'],[6,'dim','Φα♯–Λα–Ντο'],[10,'maj7','Σι♭–Ρε–Φα–Λα'],[4,'aug','Μι–Σολ♯–Σι♯'],[9,'min','Λα–Ντο–Μι'],[0,'sus4','Ντο–Φα–Σολ'],[3,'maj','Μι♭–Σολ–Σι♭']];
let bad = 0;
for (const [r, t, want] of cases) { const got = chord(r, t).names.join('–'); if (got !== want) { console.error(`ΑΠΟΤΥΧΙΑ: ${chord(r, t).sym} = ${got}, αναμενόταν ${want}`); bad++; } }
if (bad) process.exit(1); else console.log(`OK: ${cases.length} συγχορδίες γράφονται σωστά`);
