// Ενότητα «Σήμερα»: η διαδρομή των μαθημάτων με τα αστέρια σου, το επόμενο βήμα, οι μέρες εξάσκησης και το κλαβιέ.
import { esc } from '../core/html.js';
import * as progress from '../core/progress.js';

export const nextLesson = lessons => lessons.find(l => !progress.stars(l.id)) || lessons.find(l => progress.stars(l.id) < 3) || lessons[0];

function path(lessons, next) {
  const W = 1000, H = 150, n = lessons.length, x = i => 50 + i * (W - 100) / Math.max(1, n - 1), y = i => i % 2 ? 95 : 55;
  let h = `<svg class="svgbox" viewBox="0 0 ${W} ${H}" role="img" aria-label="Διαδρομή μαθημάτων">`;
  h += `<path d="${lessons.map((_, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(i)).join(' ')}" fill="none" stroke="var(--violet)" stroke-width="6" opacity=".3" stroke-linecap="round" stroke-linejoin="round"/>`;
  lessons.forEach((l, i) => {
    const s = progress.stars(l.id), cur = l === next;
    h += `<g class="node" data-id="${esc(l.id)}" role="button" aria-label="${esc(l.title)}">
      <circle cx="${x(i)}" cy="${y(i)}" r="${cur ? 26 : 22}" fill="${s ? 'var(--violet)' : 'var(--bg)'}" stroke="var(--violet)" stroke-width="${cur ? 5 : 3}"/>
      <text x="${x(i)}" y="${y(i) + 6}" font-size="17" font-weight="800" text-anchor="middle" fill="${s ? '#fff' : 'var(--violet)'}">${i + 1}</text>
      <text x="${x(i)}" y="${y(i) + (i % 2 ? 46 : -36)}" font-size="15" text-anchor="middle" fill="#f0a400" letter-spacing="2">${'★'.repeat(s)}<tspan fill="currentColor" opacity=".25">${'★'.repeat(3 - s)}</tspan></text></g>`;
  });
  return h + '</svg>';
}

function lastDays(n) {
  const set = new Set(progress.days()), out = [], d = new Date();
  d.setDate(d.getDate() - n + 1);
  for (let i = 0; i < n; i++) { out.push(set.has(progress.ymd(d))); d.setDate(d.getDate() + 1); }
  return `<div class="days" aria-label="Μέρες εξάσκησης">${out.map(on => `<i class="${on ? 'on' : ''}"></i>`).join('')}</div>`;
}

export function render({ lessons, midi }) {
  const next = nextLesson(lessons), s = progress.streak();
  return `<div class="panel sect"><h3>Η διαδρομή σου</h3><p class="mut">Κάθε κύκλος είναι ένα μάθημα· πάτα όποιον θέλεις.</p>${path(lessons, next)}</div>
  <div class="grid">
    <div class="item"><small>Συνέχισε</small><b>${esc(next.title)}</b><small>${esc(next.about)}</small><button class="main" data-id="${esc(next.id)}" style="align-self:flex-start">Συνέχισε</button></div>
    <div class="item"><small>Μέρες στη σειρά</small><span class="big">${s}</span>${lastDays(14)}<small>Οι τελευταίες 14 μέρες</small></div>
    <div class="item"><small>Κλαβιέ</small><b class="${midi.state === 'connected' ? 'okc' : ''}">${esc(midi.text)}</b>
      ${midi.state === 'connected' ? '' : '<button data-midi="1" style="align-self:flex-start">Σύνδεση κλαβιέ</button>'}
      <small>Καλώδιο USB του κλαβιέ → αντάπτορας USB-OTG → tablet. Στον Chrome, «Να επιτρέπεται» στις συσκευές MIDI.</small></div>
  </div>`;
}
