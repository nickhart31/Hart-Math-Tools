// Little synthesized sounds for the stage, made with Web Audio so there are no files to load.
// Nothing plays until the page has been clicked or tapped (browsers require that), and
// nothing plays while muted.

let ctx = null;
let muted = false;

export function setMuted(on) { muted = on; }

function audio() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// One note: a waveform that slides from f0 to f1 over `time` seconds and fades out.
function tone({ f0, f1 = f0, time = 0.12, type = 'sine', volume = 0.12, delay = 0 }) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + time);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + time);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + time + 0.02);
}

// A short burst of filtered noise: the crunch of a bite.
function crunch(delay = 0, volume = 0.18) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const len = Math.floor(a.sampleRate * 0.09);
  const buffer = a.createBuffer(1, len, a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
  const src = a.createBufferSource();
  src.buffer = buffer;
  const filter = a.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1800;
  filter.Q.value = 0.9;
  const gain = a.createGain();
  gain.gain.value = volume;
  src.connect(filter).connect(gain).connect(a.destination);
  src.start(t);
}

export const sounds = {
  jump: (pitch = 1) => tone({ f0: 220 * pitch, f1: 660 * pitch, time: 0.22, type: 'triangle', volume: 0.1 }),
  land: () => tone({ f0: 140, f1: 60, time: 0.1, type: 'sine', volume: 0.14 }),
  step: () => tone({ f0: 180, f1: 120, time: 0.05, type: 'sine', volume: 0.03 }),
  pop: () => tone({ f0: 500, f1: 900, time: 0.07, type: 'sine', volume: 0.06 }),
  // One syllable of chatter in a character's voice.
  blip: (voice) => tone({ f0: voice * (0.9 + Math.random() * 0.3), time: 0.05, type: 'square', volume: 0.025 }),
  oops: (voice) => {
    tone({ f0: voice * 1.4, f1: voice * 0.9, time: 0.16, type: 'triangle', volume: 0.08 });
    tone({ f0: voice * 1.1, f1: voice * 0.6, time: 0.2, type: 'triangle', volume: 0.08, delay: 0.16 });
  },
  think: (voice) => tone({ f0: voice * 0.8, f1: voice * 1.1, time: 0.35, type: 'sine', volume: 0.05 }),
  crunch: () => { crunch(0); crunch(0.07, 0.12); },
  cheer: () => [523, 659, 784].forEach((f, i) => tone({ f0: f, time: 0.14, type: 'triangle', volume: 0.07, delay: i * 0.09 })),
};
