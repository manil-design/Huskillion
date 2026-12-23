/* 8-bit Web Audio synth. Public API: window.DawgAudio */
(() => {
'use strict';
let ac = null, out = null, muted = false;
try { muted = localStorage.getItem('dawg-muted') === '1'; } catch {}
function unlock() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ac) { ac = new AC(); out = ac.createGain(); out.gain.value = muted ? 0 : .5; out.connect(ac.destination); }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
function envelope(at, dur, vol) {
  const g = ac.createGain();
  g.gain.setValueAtTime(.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + .008);
  g.gain.exponentialRampToValueAtTime(.0001, at + dur);
  g.connect(out);
  return g;
}
function tone(freq, dur, type = 'square', vol = .15, delay = 0, slide = freq) {
  if (!ac || muted) return;
  const at = ac.currentTime + delay, o = ac.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  o.frequency.exponentialRampToValueAtTime(slide, at + dur);
  o.connect(envelope(at, dur, vol));
  o.start(at); o.stop(at + dur + .02);
}
function splash(points = 10) {
  if (!ac || muted || points <= 0) return;
  const dur = .3 + points / 160, at = ac.currentTime;
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(), f = ac.createBiquadFilter();
  src.buffer = buf; f.type = 'bandpass'; f.Q.value = .8;
  f.frequency.setValueAtTime(600, at);
  f.frequency.exponentialRampToValueAtTime(1200 + points * 25, at + dur * .4);
  f.frequency.exponentialRampToValueAtTime(400, at + dur);
  src.connect(f); f.connect(envelope(at, dur, .25 + points / 500));
  src.start(at);
}
function fanfare(points = 10) {
  if (points <= 0) return;
  const notes = [523, 659, 784, 1047, 1319, 1568, 2093];
  const count = points >= 100 ? 7 : points >= 85 ? 6 : points >= 60 ? 5 : points >= 30 ? 3 : 2;
  notes.slice(0, count).forEach((n, i) => tone(n, .14, 'square', .12, i * .085));
  if (points >= 60) tone(131, count * .085 + .2, 'triangle', .25);
  if (points >= 85) [1047, 1319, 1568].forEach(n => tone(n, .5, 'square', .07, count * .085));
  if (points >= 100) [1568, 2093, 2637, 2093, 2637, 3136].forEach((n, i) => tone(n, .09, 'square', .06, count * .085 + .45 + i * .07));
}
window.DawgAudio = {
  unlock,
  setMuted(value) {
    muted = !!value;
    if (out) out.gain.setValueAtTime(muted ? 0 : .5, ac.currentTime);
    try { localStorage.setItem('dawg-muted', muted ? '1' : '0'); } catch {}
  },
  isMuted: () => muted,
  click: () => tone(1800 + Math.random() * 300, .025, 'square', .04),
  buzz: () => { tone(130, .25, 'sawtooth', .25, 0, 70); tone(98, .25, 'sawtooth', .18, .02, 55); },
  tick: s => { if (s > 0 && s <= 5) { const f = 880 + (5 - s) * 110; tone(f, .07, 'square', .14); if (s <= 3) tone(f, .07, 'square', .14, .14); } },
  splash,
  fanfare
};
})();
