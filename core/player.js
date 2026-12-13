// Μάθημα σε εξέλιξη: «Δείξε μου», «Περιμένει εμένα», «Με ρυθμό», μετρονόμος, ταχύτητα, βαθμολογία.
import { tone, click, audio } from './audio.js';
import { drawStaff } from './staff.js';

const PX_PER_BEAT = 80;   // απόσταση ανά χρόνο στο πεντάγραμμο (px)
const MIN_GAP = 46;       // ελάχιστη απόσταση δύο νοτών (px), για να μη συμπίπτουν
const HIT_WINDOW = .3;    // ανοχή στο «Με ρυθμό» (χρόνοι)
const CHORD_MS = 700;     // νότες συγχορδίας μετρούν μαζί αν πατηθούν μέσα σε τόσα ms
const COUNT_IN = 4;       // χρόνοι μετρήματος πριν ξεκινήσει το «Με ρυθμό»

export class Player {
  constructor({ svg, keyboard, say, onFinish, onState }) {
    Object.assign(this, { svg, keyboard, say, onFinish, onState });
    this.mode = 'wait'; this.names = true; this.speed = 1; this.metronome = true;
    this.state = 'idle'; this.events = []; this.raf = 0;
    new ResizeObserver(() => this.draw()).observe(svg);
  }

  load(piece) {
    this.piece = piece; let b = 0, x = 0;
    this.events = piece.notes.map(e => { const r = { m: e.m, d: e.d, b, x, st: '', hot: false }; b += e.d; x += Math.max(MIN_GAP, e.d * PX_PER_BEAT); return r; });
    this.endX = x; this.endB = b;
    this.reset();
    this.keyboard.show(piece.notes[0].m[0]);
  }

  bpm() { return this.piece.bpm * this.speed; }
  beatNow() { return (performance.now() - this.t0) / (60000 / this.bpm()); }
  xAt(beat) {
    if (beat <= 0) return beat * PX_PER_BEAT;
    const ev = this.events;
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i];
      if (beat < e.b + e.d) { const nx = i + 1 < ev.length ? ev[i + 1].x : this.endX; return e.x + (beat - e.b) / e.d * (nx - e.x); }
    }
    return this.endX + (beat - this.endB) * PX_PER_BEAT;
  }
  tickMetronome(beat) {
    const k = Math.floor(beat + 1e-6);
    if (this.lastBeat === null || k > this.lastBeat) { this.lastBeat = k; if (this.metronome) click(((k % 4) + 4) % 4 === 0); }
  }
  draw() { drawStaff(this.svg, this.events, { scroll: this.scroll, names: this.names && !this.piece?.hideNames }); }
  setState(s) { this.state = s; this.onState(s); }

  reset() {
    cancelAnimationFrame(this.raf);
    Object.assign(this, { cur: 0, scroll: 0, mistakes: 0, hits: 0, recent: {}, flat: [], lastBeat: null });
    this.events.forEach(e => { e.st = ''; e.hot = false; });
    this.setState('idle'); this.keyboard.target([]); this.draw();
  }

  // «Δείξε μου»: παίζει το κομμάτι και φωτίζει τα πλήκτρα με τη σειρά
  demo() {
    this.reset(); audio(); this.setState('demo');
    const spb = 60 / this.bpm(), lead = .3;
    this.events.forEach(e => e.m.forEach(m => tone(m, e.b * spb + lead, e.d * spb)));
    this.t0 = performance.now() + lead * 1000; let last = -1;
    this.say('Κοίτα και άκου: τα πλήκτρα φωτίζουν με τη σειρά');
    const run = () => {
      if (this.state !== 'demo') return;
      const beat = this.beatNow(); if (beat >= 0) this.tickMetronome(beat);
      this.scroll = this.xAt(Math.max(0, beat));
      let i = -1; this.events.forEach((e, k) => { if (beat >= e.b) i = k; });
      this.events.forEach((e, k) => e.hot = k === i);
      if (i !== last) { this.keyboard.target(i >= 0 ? this.events[i].m : []); last = i; }
      const end = this.events[this.events.length - 1];
      if (i >= 0 && beat > end.b + end.d) { this.reset(); this.say('Τώρα εσύ! Πάτα «Ξεκίνα»'); return; }
      this.draw(); this.raf = requestAnimationFrame(run);
    };
    run();
  }

  start() {
    this.reset(); audio();
    if (this.mode === 'wait') {
      this.setState('wait'); this.say('Πάτα το πλήκτρο που φωτίζει'); this.highlight(); this.draw(); return;
    }
    this.setState('rhythm');
    this.events.forEach((e, i) => e.m.forEach(m => this.flat.push({ m, b: e.b, ev: i, done: 0 })));
    this.t0 = performance.now() + COUNT_IN * 60000 / this.bpm();
    const tick = () => {
      const beat = this.beatNow(); this.tickMetronome(beat); this.scroll = this.xAt(beat);
      this.say(beat < 0 ? 'Ετοιμάσου… ' + Math.ceil(-beat) : '');
      this.flat.forEach(f => { if (!f.done && beat > f.b + HIT_WINDOW) { f.done = -1; this.events[f.ev].st = 'bad'; } });
      this.draw();
      const end = this.events[this.events.length - 1];
      if (beat > end.b + end.d + .5) { this.finish(); return; }
      this.raf = requestAnimationFrame(tick);
    };
    tick();
  }

  highlight() {
    const e = this.events[this.cur];
    this.events.forEach((x, k) => x.hot = this.state === 'wait' && k === this.cur);
    this.keyboard.target(this.state === 'wait' && e ? e.m : []);
  }

  noteOn(m) {
    if (this.state === 'wait') {
      const e = this.events[this.cur], now = performance.now();
      if (e.m.includes(m)) {
        this.recent[m] = now; this.keyboard.flash(m, 'hit');
        if (e.m.every(x => this.recent[x] && now - this.recent[x] < CHORD_MS)) {
          e.st = 'ok'; this.cur++; this.recent = {};
          if (this.cur >= this.events.length) { this.draw(); this.finish(); return; }
          this.scroll = this.events[this.cur].x;
        }
      } else { this.mistakes++; this.keyboard.flash(m, 'miss'); this.say('Όχι αυτό — ψάξε το κίτρινο πλήκτρο'); }
      this.highlight(); this.draw(); return;
    }
    if (this.state === 'rhythm') {
      const beat = this.beatNow();
      const f = this.flat.find(f => !f.done && f.m === m && Math.abs(beat - f.b) <= HIT_WINDOW);
      if (f) {
        f.done = 1; this.hits++; this.keyboard.flash(m, 'hit');
        if (this.flat.filter(x => x.ev === f.ev).every(x => x.done === 1)) this.events[f.ev].st = 'ok';
      } else { this.mistakes++; this.keyboard.flash(m, 'miss'); }
      return;
    }
    this.keyboard.flash(m, 'hit');
  }

  finish() {
    cancelAnimationFrame(this.raf);
    const acc = this.mode === 'wait'
      ? this.events.length / (this.events.length + this.mistakes)
      : this.hits / Math.max(1, this.flat.length + this.mistakes * .5);
    const stars = acc >= .9 ? 3 : acc >= .7 ? 2 : acc >= .4 ? 1 : 0;
    this.setState('done'); this.highlight();
    this.onFinish({ stars, mode: this.mode, mistakes: this.mistakes, hits: this.hits, total: this.flat.length });
  }
}
