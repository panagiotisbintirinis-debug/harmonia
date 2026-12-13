// Ενότητα «Πρόοδος»: αστέρια, μέρες στη σειρά και ημερολόγιο εξάσκησης 6 εβδομάδων — μόνο ό,τι έχει καταγραφεί στη συσκευή.
import { esc } from '../core/html.js';
import * as progress from '../core/progress.js';

const DAYS = 42;
export function render({ lessons, genres, theory = [] }) {
  const items = [...lessons, ...theory, ...genres.flatMap(g => g.songs)], got = items.reduce((a, x) => a + progress.stars(x.id), 0);
  const set = new Set(progress.days()), d = new Date(); d.setDate(d.getDate() - DAYS + 1); let cal = '';
  for (let i = 0; i < DAYS; i++) { cal += `<i class="${set.has(progress.ymd(d)) ? 'on' : ''}" title="${progress.ymd(d)}"></i>`; d.setDate(d.getDate() + 1); }
  const row = x => `<div class="prow"><span>${esc(x.title)}</span>${progress.starHtml(progress.stars(x.id))}</div>`;
  return `<div class="grid sect">
    <div class="item"><small>Αστέρια</small><span class="big">${got}</span><small>από ${items.length * 3}</small></div>
    <div class="item"><small>Μέρες στη σειρά</small><span class="big">${progress.streak()}</span><small>σύνολο ${set.size} μέρες εξάσκησης</small></div></div>
  <div class="panel sect"><h3>Ημερολόγιο (6 εβδομάδες)</h3><div class="days cal">${cal}</div></div>
  <div class="two"><div class="panel"><h3>Μαθήματα</h3>${lessons.map(row).join('')}<h3 style="margin-top:16px">Θεωρία</h3>${theory.map(row).join('')}</div><div class="panel"><h3>Τραγούδια</h3>${genres.flatMap(g => g.songs).map(row).join('')}</div></div>`;
}
