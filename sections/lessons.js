// Ενότητα «Μαθήματα»: τα βασικά μαθήματα με τα αστέρια σου.
import { esc } from '../core/html.js';
import * as progress from '../core/progress.js';

export const card = x => `<button class="item" data-id="${esc(x.id)}"><b>${esc(x.title)}</b><small>${esc(x.about)}</small>${progress.starHtml(progress.stars(x.id))}</button>`;
export const render = ({ lessons }) => `<p class="mut sect">Επίπεδο 1 · Πρώτα βήματα. Τα επόμενα επίπεδα μπαίνουν μαζί με τη θεωρία τους.</p><div class="grid">${lessons.map(card).join("")}</div>`;
