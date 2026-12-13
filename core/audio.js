// Ήχος του tablet: νότες για το «Δείξε μου» και τα πλήκτρα της οθόνης, χτύπος μετρονόμου.
let ac = null;
export function audio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (ac && ac.state === 'suspended') ac.resume();
  return ac;
}

export function tone(m, when = 0, dur = .5) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + when, f = 440 * 2 ** ((m - 69) / 12), len = Math.max(.35, dur * 1.5);
  const g = a.createGain(); g.connect(a.destination);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(.25, t + .01);
  g.gain.exponentialRampToValueAtTime(.001, t + Math.max(.3, dur * 1.4));
  for (const [type, mul, vol] of [['triangle', 1, 1], ['sine', 2, .3]]) {
    const o = a.createOscillator(), og = a.createGain();
    o.type = type; o.frequency.value = f * mul; og.gain.value = vol;
    o.connect(og); og.connect(g); o.start(t); o.stop(t + len);
  }
}

export function click(accent, when = 0) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = 'square'; o.frequency.value = accent ? 1600 : 1000;
  g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .05);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .06);
}

// ---------- νότες από το αρμόνιο: κρατούν όσο το πλήκτρο, ένταση από τη δύναμη, πεντάλ ----------
const DECAY = .9;      // s: πόσο γρήγορα σβήνει μια κρατημένη νότα προς το 35% (σαν πιάνο)
const RELEASE = .08;   // s: σβήσιμο όταν αφήνεις το πλήκτρο
const held = new Map(), sustained = new Set(); let pedal = false;

export function noteStart(m, velocity = 100) {
  const a = audio(); if (!a) return;
  release(m);
  const t = a.currentTime, f = 440 * 2 ** ((m - 69) / 12), peak = .06 + .24 * Math.min(127, velocity) / 127;
  const g = a.createGain(); g.connect(a.destination);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + .01); g.gain.setTargetAtTime(peak * .35, t + .05, DECAY);
  const os = [['triangle', 1, 1], ['sine', 2, .3]].map(([type, mul, vol]) => {
    const o = a.createOscillator(), og = a.createGain(); o.type = type; o.frequency.value = f * mul; og.gain.value = vol;
    o.connect(og); og.connect(g); o.start(t); return o;
  });
  held.set(m, { g, os }); sustained.delete(m);
}
function release(m) {
  const n = held.get(m); if (!n) return; held.delete(m);
  const t = ac.currentTime; n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.setTargetAtTime(0, t, RELEASE);
  n.os.forEach(o => o.stop(t + RELEASE * 8));
}
export function noteEnd(m) { if (pedal) sustained.add(m); else release(m); }
export function setPedal(down) { pedal = down; if (!down) { sustained.forEach(release); sustained.clear(); } }
export const audioReady = () => !!ac && ac.state === 'running';
