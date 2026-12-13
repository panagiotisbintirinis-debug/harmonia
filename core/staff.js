// Πεντάγραμμο: κλειδί Σολ και Φα, νότες που κυλούν, βοηθητικές γραμμές, ονόματα νοτών.
import { NAMES, step, MIDDLE_C } from './notes.js';

export const SPACE = 10;          // μισό διάστημα ανάμεσα σε γραμμές (px)
const TREBLE = 100, BASS = 260;   // y της κάτω γραμμής: πεντάγραμμο Σολ / Φα
const E4 = 30, G2 = 18;           // διατονική θέση της κάτω γραμμής: Μι4 (Σολ), Σολ2 (Φα)
export const CURSOR_X = 150;      // θέση του δείκτη (px)

const onTreble = m => m >= MIDDLE_C;
const noteY = m => onTreble(m) ? TREBLE - (step(m) - E4) * SPACE : BASS - (step(m) - G2) * SPACE;

// events: [{m:[midi], d, x, st:''|'ok'|'bad', hot:bool}] · scroll: px · names: εμφάνιση ονομάτων
export function drawStaff(svg, events, { scroll = 0, names = true } = {}) {
  const W = svg.clientWidth || 800; let h = '';
  const line = (x1, x2, y, extra = '') => `<line x1="${x1}" x2="${x2}" y1="${y}" y2="${y}" stroke="currentColor" stroke-width="1.2" ${extra}/>`;
  for (const base of [TREBLE, BASS]) for (let i = 0; i < 5; i++) h += line(0, W, base - i * 2 * SPACE, 'opacity=".55"');
  h += `<text x="8" y="${TREBLE + 10}" font-family="Noto Music" font-size="80" fill="currentColor">𝄞</text>`;
  h += `<text x="10" y="${BASS - 36}" font-family="Noto Music" font-size="64" fill="currentColor">𝄢</text>`;
  h += `<line x1="${CURSOR_X}" x2="${CURSOR_X}" y1="10" y2="300" stroke="var(--teal)" stroke-width="3" opacity=".8"/>`;
  for (const e of events) {
    const x = CURSOR_X + e.x - scroll + 10; if (x < 60 || x > W + 30) continue;
    const col = e.st === 'ok' ? 'var(--ok)' : e.st === 'bad' ? 'var(--bad)' : e.hot ? 'var(--red)' : 'currentColor';
    for (const m of e.m) {
      const y = noteY(m), base = onTreble(m) ? TREBLE : BASS, s = step(m) - (onTreble(m) ? E4 : G2);
      if (s < 0) for (let k = -2; k >= s; k -= 2) h += line(x - 14, x + 14, base - k * SPACE);
      if (s > 8) for (let k = 10; k <= s; k += 2) h += line(x - 14, x + 14, base - k * SPACE);
      const open = e.d >= 2; // μισή και ολόκληρη: άδειο κεφάλι
      h += `<ellipse cx="${x}" cy="${y}" rx="9.5" ry="7" transform="rotate(-20 ${x} ${y})" fill="${open ? 'none' : col}" stroke="${col}" stroke-width="${open ? 2.6 : 1}"/>`;
      if (e.d < 4) { const up = m < (onTreble(m) ? 71 : 50), sx = up ? x + 8.5 : x - 8.5; h += `<line x1="${sx}" x2="${sx}" y1="${y}" y2="${up ? y - 34 : y + 34}" stroke="${col}" stroke-width="1.6"/>`; }
      if (e.d < 1) h += `<path d="M${x + 8.5} ${y - 34} q10 8 8 22" stroke="${col}" fill="none" stroke-width="2"/>`;
      if (e.d % 1 && e.d > 1) h += `<circle cx="${x + 15}" cy="${y - 3}" r="2.4" fill="${col}"/>`;
      if (names) {
        const row = e.m.filter(z => onTreble(z) === onTreble(m)).indexOf(m) * 14;
        h += `<text x="${x}" y="${(onTreble(m) ? TREBLE + 48 : BASS + 44) + row}" font-size="12" font-weight="700" text-anchor="middle" fill="${col}" font-family="Manrope">${NAMES[m % 12]}</text>`;
      }
    }
  }
  svg.innerHTML = h;
}
