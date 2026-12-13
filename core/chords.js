// Συγχορδίες: ονόματα, ορθογραφία με βάση το γράμμα της ρίζας (Σολ ελάσσονα 7η = Σολ–Σι♭–Ρε–Φα, όχι Λα♯),
// και θέσεις στον κύκλο των πεμπτών. Καθαρός υπολογισμός, ελέγχεται από το tests/chords.mjs.
export const NM = ['Ντο','Ρε♭','Ρε','Μι♭','Μι','Φα','Φα♯','Σολ','Λα♭','Λα','Σι♭','Σι'];
export const SY = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const LET = ['Ντο','Ρε','Μι','Φα','Σολ','Λα','Σι'], LPC = [0,2,4,5,7,9,11];
const ROOTL = [0,1,1,2,2,3,3,4,5,5,6,6];                       // γράμμα της ρίζας όπως τη γράφει το SY
const DEG = { 0:0, 2:1, 3:2, 4:2, 5:3, 6:4, 7:4, 8:4, 10:6, 11:6 }; // ημιτόνια → βαθμίδα (0 = ρίζα)

export function spell(root, iv) {
  const L = (ROOTL[root] + DEG[iv]) % 7, pc = (root + iv) % 12;
  let d = ((pc - LPC[L]) % 12 + 12) % 12; if (d > 6) d -= 12;
  return LET[L] + ({ 1:'♯', 2:'𝄪', '-1':'♭', '-2':'𝄫' }[d] || '');
}

// [κωδικός, ελληνικό όνομα, σύμβολο, διαστήματα σε ημιτόνια]
export const TYPES = [
  ['maj','μείζονα','',[0,4,7]], ['min','ελάσσονα','m',[0,3,7]], ['7','έβδομης','7',[0,4,7,10]],
  ['maj7','μείζονα 7η','maj7',[0,4,7,11]], ['m7','ελάσσονα 7η','m7',[0,3,7,10]],
  ['sus2','sus2','sus2',[0,2,7]], ['sus4','sus4','sus4',[0,5,7]], ['dim','ελαττωμένη','dim',[0,3,6]], ['aug','αυξημένη','aug',[0,4,8]],
];

export function chord(root, type) {
  const T = TYPES.find(x => x[0] === type);
  return { root, type, sym: SY[root] + T[2], gr: `${NM[root]} ${T[1]}`, iv: T[3],
           pcs: T[3].map(i => (root + i) % 12), names: T[3].map(i => spell(root, i)) };
}

export const CIRCLE = [0,7,2,9,4,11,6,1,8,3,10,5]; // C G D A E B F♯ D♭ A♭ E♭ B♭ F
export const isMinor = t => ['min','m7','dim'].includes(t);
// θέση στον κύκλο: οι ελάσσονες στο εσωτερικό, δίπλα στη σχετική μείζονα
export const circlePos = (root, type) => ({ idx: CIRCLE.indexOf(isMinor(type) ? (root + 3) % 12 : root), minor: isMinor(type) });
