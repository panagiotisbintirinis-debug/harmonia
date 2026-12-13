// Ενότητα «Τραγούδια»: ανά είδος, αναζήτηση, και σε κάθε τραγούδι αναζήτηση στο YouTube.
// Ολόκληρη μελωδία μόνο για έργα ελεύθερα δικαιωμάτων (βλ. docs/DESIGN.md).
import { esc, ytUrl, YT_ICON } from '../core/html.js';
import * as progress from '../core/progress.js';

let genre = 'all', q = '';
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const card = (s, g) => `<div class="item song"><span class="strip" style="background:${g.color || 'var(--teal)'}"></span>
  <b>${esc(s.title)}</b><small>${esc(s.composer)} · ${esc(s.hands)}</small>${progress.starHtml(progress.stars(s.id))}
  <div class="row"><button class="main" data-id="${esc(s.id)}">Παίξε</button>
  <a class="yt" href="${ytUrl(s.title, s.composer)}" target="_blank" rel="noopener">${YT_ICON} YouTube</a></div></div>`;

export function list({ genres }) {
  const n = norm(q), parts = genres.filter(g => genre === 'all' || g.id === genre)
    .map(g => [g, g.songs.filter(s => !n || norm(s.title + ' ' + s.composer).includes(n))]).filter(([, ss]) => ss.length);
  return parts.map(([g, ss]) => `<h3>${esc(g.title)}</h3><div class="grid sect">${ss.map(s => card(s, g)).join('')}</div>`).join('') || '<p>Δεν βρέθηκε τραγούδι.</p>';
}
export const setGenre = g => { genre = g; };
export const setQuery = s => { q = s; };
export const render = ctx => `<div class="row sect"><input id="songq" class="search" type="search" placeholder="Τίτλος ή δημιουργός" value="${esc(q)}" aria-label="Αναζήτηση τραγουδιού">
  <div class="chips"><button class="chip${genre === 'all' ? ' on' : ''}" data-genre="all">Όλα</button>${ctx.genres.map(g => `<button class="chip${g.id === genre ? ' on' : ''}" data-genre="${esc(g.id)}">${esc(g.title)}</button>`).join('')}</div></div>
  <div id="songlist">${list(ctx)}</div>
  <p class="note">Το κουμπί YouTube ανοίγει αναζήτηση με τον τίτλο του τραγουδιού, για να το ακούσεις πριν το παίξεις.</p>`;
