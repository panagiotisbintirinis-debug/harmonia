// Μικρό κλαβιέ οθόνης για Συγχορδίες και Θεωρία: κάθε πλήκτρο είναι κουμπί με data-mk = MIDI.
import { NAMES, isBlack } from './notes.js';

const W = 34; // πλάτος λευκού πλήκτρου (px)
export function miniKeyboard(on = [], from = 48, to = 83, names = true) {
  let white = '', black = '', x = 0;
  for (let m = from; m <= to; m++) {
    const cls = on.includes(m) ? ' on' : '';
    if (isBlack(m)) black += `<button class="mb${cls}" data-mk="${m}" style="left:${x - W * .32}px;width:${W * .64}px" aria-label="${NAMES[m % 12]}"></button>`;
    else { white += `<button class="mw${cls}${m === 60 ? ' c4' : ''}" data-mk="${m}" style="left:${x}px;width:${W}px" aria-label="${NAMES[m % 12]}"><span>${names ? NAMES[m % 12] : ''}</span></button>`; x += W; }
  }
  return `<div class="mkscroll"><div class="mk" style="width:${x}px">${white}${black}</div></div>`;
}
export function flashKey(m, cls) {
  document.querySelectorAll(`[data-mk="${m}"]`).forEach(k => { k.classList.add(cls); setTimeout(() => k.classList.remove(cls), 350); });
}
