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
