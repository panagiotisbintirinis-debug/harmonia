// Πληκτρολόγιο οθόνης: 3 οκτάβες (Ντο3–Ντο6), φωτίζει το επόμενο πλήκτρο, δέχεται αφή.
import { NAMES, isBlack, MIDDLE_C } from './notes.js';

const LOW = 48, HIGH = 84, WHITE_W = 44; // MIDI από–έως · πλάτος λευκού πλήκτρου (px)

export class Keyboard {
  constructor(scroller, inner, onPress) {
    this.scroller = scroller; this.inner = inner; this.el = {};
    let x = 0, html = ''; const pos = {};
    for (let m = LOW; m <= HIGH; m++) { if (!isBlack(m)) { pos[m] = x; x += WHITE_W; } else pos[m] = x - WHITE_W * .32; }
    for (let m = LOW; m <= HIGH; m++) {
      const b = isBlack(m);
      html += `<div class="${b ? 'b' : 'w'}${m === MIDDLE_C ? ' c4' : ''}" data-m="${m}" style="left:${pos[m]}px;width:${b ? WHITE_W * .64 : WHITE_W}px"><span>${b ? '' : NAMES[m % 12]}</span></div>`;
    }
    inner.innerHTML = html; inner.style.width = x + 'px';
    inner.querySelectorAll('[data-m]').forEach(k => this.el[k.dataset.m] = k);
    inner.addEventListener('pointerdown', e => {
      const k = e.target.closest('[data-m]'); if (!k) return;
      e.preventDefault(); onPress(+k.dataset.m);
    });
  }
  flash(m, cls) { const k = this.el[m]; if (!k) return; k.classList.add(cls); setTimeout(() => k.classList.remove(cls), 250); }
  target(notes) {
    this.inner.querySelectorAll('.tg').forEach(k => k.classList.remove('tg'));
    (notes || []).forEach(m => this.el[m] && this.el[m].classList.add('tg'));
    if (notes && notes.length) this.show(notes[notes.length - 1]);
  }
  show(m) {
    const k = this.el[m]; if (!k) return;
    const s = this.scroller, l = k.offsetLeft, r = l + k.offsetWidth;
    if (l < s.scrollLeft + 20 || r > s.scrollLeft + s.clientWidth - 20) s.scrollTo({ left: l - s.clientWidth / 2, behavior: 'smooth' });
  }
}
