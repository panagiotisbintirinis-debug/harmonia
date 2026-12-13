// Εικόνες της θεωρίας (SVG): πεντάγραμμο με νότες, διάρκειες, παύσεις, μέτρα.
import { step, NAMES } from '../core/notes.js';

const SP = 9;                                   // μισό διάστημα (px)
const BOTTOM = { treble: 30, bass: 18 };        // διατονική θέση της κάτω γραμμής: Μι4 / Σολ2
const CLEF = { treble: ['𝄞', 84, -2], bass: ['𝄢', 76, -9] }; // σύμβολο, μέγεθος, μετατόπιση

// πεντάγραμμο ενός κλειδιού με νότες: notes = [{m, label?, col?}]
export function staff(clef, notes, { w = 420, names = false } = {}) {
  const Y0 = 78, H = 128; let h = `<svg class="svgbox thpic" viewBox="0 0 ${w} ${H}" style="max-width:${w}px" aria-hidden="true">`;
  for (let i = 0; i < 5; i++) h += `<line x1="4" x2="${w - 4}" y1="${Y0 - i * 2 * SP}" y2="${Y0 - i * 2 * SP}" stroke="currentColor" opacity=".55" stroke-width="1.3"/>`;
  const [g, size, dy] = CLEF[clef];
  h += `<text x="8" y="${Y0 + dy}" font-family="Noto Music" font-size="${size}" fill="currentColor">${g}</text>`;
  const gap = (w - 90) / Math.max(1, notes.length);
  notes.forEach((n, i) => {
    const x = 80 + gap * (i + .5), s = step(n.m) - BOTTOM[clef], y = Y0 - s * SP, col = n.col || 'currentColor';
    for (let k = -2; k >= s; k -= 2) h += `<line x1="${x - 13}" x2="${x + 13}" y1="${Y0 - k * SP}" y2="${Y0 - k * SP}" stroke="currentColor" stroke-width="1.3"/>`;
    for (let k = 10; k <= s; k += 2) h += `<line x1="${x - 13}" x2="${x + 13}" y1="${Y0 - k * SP}" y2="${Y0 - k * SP}" stroke="currentColor" stroke-width="1.3"/>`;
    h += `<ellipse cx="${x}" cy="${y}" rx="8.5" ry="6.3" transform="rotate(-20 ${x} ${y})" fill="${col}"/>`;
    if (names || n.label) h += `<text x="${x}" y="${H - 6}" font-size="12" font-weight="700" text-anchor="middle" fill="${col}">${n.label || NAMES[n.m % 12]}</text>`;
  });
  return h + '</svg>';
}

// μία νότα με τη διάρκειά της (4 ολόκληρο, 2 μισό, 1 τέταρτο, .5 όγδοο, 3 μισό με τελεία)
export function noteShape(d, x = 30, y = 48, col = 'var(--blue)') {
  let h = `<ellipse cx="${x}" cy="${y}" rx="9" ry="6.5" transform="rotate(-20 ${x} ${y})" fill="${d >= 2 ? 'none' : col}" stroke="${col}" stroke-width="2.5"/>`;
  if (d < 4) h += `<line x1="${x + 8}" x2="${x + 8}" y1="${y}" y2="${y - 34}" stroke="${col}" stroke-width="2"/>`;
  if (d < 1) h += `<path d="M${x + 8} ${y - 34} q10 8 8 20" stroke="${col}" fill="none" stroke-width="2"/>`;
  if (d === 3) h += `<circle cx="${x + 16}" cy="${y - 2}" r="2.6" fill="${col}"/>`;
  return h;
}
export const REST = { 4: '𝄻', 2: '𝄼', 1: '𝄽', .5: '𝄾' };
export const BEATS = { 4: '4', 3: '3', 2: '2', 1: '1', .5: '½' };

export function durations(list, { rests = false, labels = true } = {}) {
  const w = 70 * list.length + 20; let h = `<svg class="svgbox thpic" viewBox="0 0 ${w} 96" style="max-width:${w * 1.4}px" aria-hidden="true">`;
  list.forEach((d, i) => {
    const x = 40 + i * 70;
    h += rests ? `<text x="${x}" y="58" font-family="Noto Music" font-size="40" text-anchor="middle" fill="var(--blue)">${REST[d]}</text>` : noteShape(d, x - 6, 54);
    if (labels) h += `<text x="${x}" y="88" font-size="14" font-weight="800" text-anchor="middle" fill="currentColor">${BEATS[d]}</text>`;
  });
  return h + '</svg>';
}

// μέτρο: δύο αριθμοί και τα χτυπήματα του μέτρου (ισχυρό = μεγάλος κύκλος)
export function meter(top, bottom, groups) {
  const beats = groups.reduce((a, b) => a + b, 0), w = 90 + beats * 34;
  let h = `<svg class="svgbox thpic" viewBox="0 0 ${w} 80" style="max-width:${w * 1.3}px" aria-hidden="true">`;
  h += `<text x="28" y="36" font-size="30" font-weight="800" text-anchor="middle" fill="var(--violet)">${top}</text><text x="28" y="68" font-size="30" font-weight="800" text-anchor="middle" fill="var(--violet)">${bottom}</text>`;
  let k = 0; groups.forEach((g, gi) => { for (let i = 0; i < g; i++, k++) {
    const x = 80 + k * 34, strong = i === 0;
    h += `<circle cx="${x}" cy="44" r="${k === 0 ? 13 : strong ? 10 : 6}" fill="${k === 0 ? 'var(--red)' : strong ? 'var(--gold)' : 'currentColor'}" opacity="${strong ? 1 : .45}"/>`;
  } });
  return h + '</svg>';
}
