// DALANG audio: synthesized gamelan (saron plucks, gong, kendang) — no assets.
let ctx = null, master = null, timer = null, step = 0, muted = localStorage.getItem('dalang-muted') === '1';
let mood = 'menu'; // menu | bright | dim | boss
const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
const PATTERN = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];

export function isMuted() { return muted; }
export function setMood(m) { mood = m; }
export function toggleMute() {
  muted = !muted;
  localStorage.setItem('dalang-muted', muted ? '1' : '0');
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
    timer = setInterval(tick, 340);
    return true;
  } catch { return false; }
}
function pluck(freq, vol = 0.16, dur = 0.5, type = 'triangle') {
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  o2.type = 'sine'; o2.frequency.value = freq * 3.01;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g2.gain.setValueAtTime(vol * 0.35, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.4);
  o.connect(g).connect(master); o2.connect(g2).connect(master);
  o.start(t); o2.start(t); o.stop(t + dur); o2.stop(t + dur);
}
function gong(vol = 0.3, base = 98) {
  if (!ctx) return;
  const t = ctx.currentTime;
  for (const [m, v] of [[1, 1], [1.5, 0.6], [2.02, 0.45], [2.74, 0.25], [3.76, 0.12]]) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = base * m;
    g.gain.setValueAtTime(vol * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    o.connect(g).connect(master); o.start(t); o.stop(t + 2.9);
  }
}
function drum(vol = 0.12) {
  if (!ctx) return;
  const t = ctx.currentTime, len = ctx.sampleRate * 0.12;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(master); src.start(t);
}
function tick() {
  if (!ctx || muted) return;
  const note = SCALE[PATTERN[step % PATTERN.length]];
  const bright = mood === 'bright' || mood === 'menu';
  pluck(note, bright ? 0.11 : 0.07, bright ? 0.55 : 0.8);
  if (bright && step % 2 === 0) pluck(note * 2, 0.035, 0.35);
  if (mood === 'dim' && step % 4 === 2) drum(0.07);
  if (mood === 'boss' && step % 8 === 0) drum(0.14);
  if (step % 16 === 15) gong(0.1, mood === 'boss' ? 73.4 : 98);
  step++;
}
export function startAudio() { ensure(); }
export function sfx(name) {
  if (!ensure() || muted) return;
  if (name === 'card') pluck(660, 0.12, 0.25);
  else if (name === 'hit') { drum(0.2); pluck(196, 0.14, 0.3, 'square'); }
  else if (name === 'block') pluck(440, 0.1, 0.3);
  else if (name === 'echo') { pluck(880, 0.08, 0.6); setTimeout(() => pluck(1174, 0.06, 0.6), 90); }
  else if (name === 'lamp') pluck(523, 0.1, 0.4);
  else if (name === 'gong') gong(0.32, 87.3);
  else if (name === 'win') { gong(0.3, 130.8); [0, 2, 4, 7].forEach((n, i) => setTimeout(() => pluck(SCALE[n] * 2, 0.1, 0.7), i * 140)); }
  else if (name === 'lose') gong(0.3, 65.4);
  else if (name === 'coin') pluck(1318, 0.07, 0.2);
  else if (name === 'click') pluck(740, 0.05, 0.12);
}
