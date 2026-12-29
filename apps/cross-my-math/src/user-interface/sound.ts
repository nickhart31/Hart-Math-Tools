/**
 * Wood sounds, synthesized with Web Audio, so there are no audio files or licenses to track.
 * A knock on wood is a very short click plus a few tones that die away fast; higher tones die
 * first. Audio starts on the first press, as browsers require.
 */
const VOLUME = 0.5;
const MAX_TUMBLE = 4;
const MUTE_KEY = 'cross-my-math/muted';

let context: AudioContext | undefined;
let master: GainNode | undefined;

function readMuted(): boolean {
  try { return localStorage.getItem(MUTE_KEY) === 'yes'; } catch { return false; }
}
let muted = readMuted();

export const isMuted = () => muted;

export function setMuted(next: boolean): void {
  muted = next;
  try { localStorage.setItem(MUTE_KEY, next ? 'yes' : 'no'); } catch { /* private browsing: just this visit */ }
  if (master) { master.gain.value = next ? 0 : VOLUME; }
}

export function enableSoundOnFirstGesture(): void {
  if (!('AudioContext' in window)) { return; }
  const start = () => {
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : VOLUME;
      master.connect(context.destination);
    }
    // iOS stops audio when the app goes to the background, so every press may need to restart it
    if (context.state !== 'running') { void context.resume(); }
  };
  window.addEventListener('pointerdown', start, {capture: true});
  window.addEventListener('keydown', start, {capture: true});
}

function fade(ctx: AudioContext, at: number, length: number, volume: number): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(master!);
  return gain;
}

/** One knock. `pitch` is the lowest tone in Hz, and `ring` how long it lasts in seconds. */
function knock(delay: number, pitch: number, volume: number, ring: number, click = 1): void {
  if (!context || !master) { return; }
  const ctx = context;
  const at = ctx.currentTime + delay;
  // each knock differs a little, as real ones do
  const base = pitch * (0.96 + Math.random() * 0.08);
  // the tones of a struck wooden bar aren't whole multiples of the lowest
  [[1, 1, 1], [2.76, 0.5, 0.55], [5.4, 0.25, 0.3]].forEach(([ratio, loudness, length]) => {
    const osc = ctx.createOscillator();
    osc.frequency.value = base * ratio;
    osc.connect(fade(ctx, at, ring * length, volume * loudness));
    osc.start(at);
    osc.stop(at + ring * length);
  });
  if (click) { snap(ctx, at, 0.018, 'bandpass', 2400, volume * 1.4 * click); }
}

/** Something sliding: a swish of noise that moves from one pitch to another. */
function swish(delay: number, length: number, volume: number, from: number, to: number): void {
  if (!context || !master) { return; }
  const at = context.currentTime + delay;
  const source = noise(context, length);
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.6;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + length);
  // it swells before it fades, unlike a knock
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + length * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(filter).connect(gain).connect(master);
  source.start(at);
}

/** A sheet of paper sliding: two soft swishes, the second fainter. */
function paperSlide(delay = 0): void {
  swish(delay, 0.17, 0.3, 1800, 4800);
  swish(delay + 0.13, 0.12, 0.13, 1800, 4800);
}

function noise(ctx: AudioContext, length: number): AudioBufferSourceNode {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) { data[i] = Math.random() * 2 - 1; }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  return source;
}

/** A very short burst of filtered noise. */
function snap(ctx: AudioContext, at: number, length: number, type: BiquadFilterType, frequency: number, volume: number): void {
  const source = noise(ctx, length);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = 0.8;
  source.connect(filter).connect(fade(ctx, at, length, volume));
  source.start(at);
}

/** A fruit being squashed: a wet squelch that drops, a few drips, and a soft low thump. */
function squishFruit(): void {
  if (!context || !master) { return; }
  const ctx = context;
  const start = ctx.currentTime;
  // a narrow filter sliding over noise is what makes it sound wet
  [[0, 0.13, 1900, 420, 1.5], [0.09, 0.1, 600, 1500, 0.8], [0.17, 0.07, 1300, 500, 0.45]].forEach(([delay, length, from, to, volume]) => {
    const at = start + delay;
    const source = noise(ctx, length);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 5;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + length);
    source.connect(filter).connect(fade(ctx, at, length, volume));
    source.start(at);
  });
  const osc = ctx.createOscillator();
  osc.frequency.setValueAtTime(260, start);
  osc.frequency.exponentialRampToValueAtTime(80, start + 0.12);
  osc.connect(fade(ctx, start, 0.14, 0.35));
  osc.start(start);
  osc.stop(start + 0.14);
}

/** A rubber stamp on paper: a soft, low thump that drops in pitch, with a muffled pat and no hard click. */
function stampThump(): void {
  if (!context || !master) { return; }
  const at = context.currentTime;
  const osc = context.createOscillator();
  osc.frequency.setValueAtTime(190, at);
  osc.frequency.exponentialRampToValueAtTime(70, at + 0.09);
  osc.connect(fade(context, at, 0.2, 0.75));
  osc.start(at);
  osc.stop(at + 0.2);
  // small phone speakers can't play the low tone, so this has to carry it there
  snap(context, at, 0.07, 'lowpass', 520, 0.9);
}

/**
 * Going up a level: a deep gong, a warm chord that swells and opens up like brass, then a
 * shower of small bells left ringing.
 */
function levelFanfare(): void {
  if (!context || !master) { return; }
  const ctx = context;
  const at = ctx.currentTime + 0.05;
  const tone = (type: OscillatorType, pitch: number, start: number, length: number, out: AudioNode) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = pitch;
    osc.connect(out);
    osc.start(start);
    osc.stop(start + length);
  };
  // the tones of a gong clash a little, which is what makes it shimmer
  [[98, 0.5], [147.5, 0.25], [233, 0.16], [371, 0.09]].forEach(([pitch, volume]) => {
    tone('sine', pitch, at, 2.6, fade(ctx, at, 2.6, volume));
  });
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(250, at);
  filter.frequency.exponentialRampToValueAtTime(2600, at + 0.55);
  filter.frequency.exponentialRampToValueAtTime(400, at + 2.2);
  const swell = ctx.createGain();
  swell.gain.setValueAtTime(0.0001, at);
  swell.gain.exponentialRampToValueAtTime(0.11, at + 0.5);
  swell.gain.exponentialRampToValueAtTime(0.0001, at + 2.2);
  filter.connect(swell).connect(master);
  // G major, each note doubled slightly out of tune, so it sounds like more than one player
  [196, 247, 294, 392].forEach((pitch) => [0.997, 1.003].forEach((off) => tone('sawtooth', pitch * off, at, 2.2, filter)));
  [784, 988, 1175, 1568, 1976, 2349].forEach((pitch, k) => {
    const start = at + 0.42 + k * 0.075;
    tone('sine', pitch, start, 1.5, fade(ctx, start, 1.5, 0.13));
    tone('sine', pitch * 2.76, start, 0.4, fade(ctx, start, 0.4, 0.03));
  });
}

export const sounds = {
  lift: () => knock(0, 720, 0.12, 0.05, 0.6),
  /** A solid clack, with a tiny second bounce. */
  place: () => {
    knock(0, 340, 0.55, 0.11);
    knock(0.055, 420, 0.13, 0.05);
  },
  rack: () => knock(0, 520, 0.28, 0.07),
  /** One tile dealt onto the rack. */
  deal: () => knock(0.12, 500 + Math.random() * 90, 0.2, 0.06),
  /** Several tiles moving at once. More than a few knocks is just noise, so it stops at MAX_TUMBLE. */
  tumble: (count: number) => {
    for (let k = 0; k < Math.min(count, MAX_TUMBLE); k++) { knock(k * 0.045, 460 + Math.random() * 160, 0.26, 0.07); }
  },
  /** The clipboard arriving. */
  paper: () => paperSlide(),
  /** Everything on the table being shoved off it. */
  sweep: () => {
    swish(0, 0.48, 0.5, 700, 2200);
    swish(0.06, 0.4, 0.3, 300, 500);
  },
  /** The board set down on the table. */
  boardDown: () => {
    knock(0.24, 130, 0.6, 0.2, 0.5);
    knock(0.3, 190, 0.2, 0.1, 0.4);
  },
  /** The home screen's papers landing, then its pencils rolling in, at these times in seconds. */
  desk: (papers: readonly number[], pencils: readonly number[]) => {
    papers.forEach((at) => paperSlide(at));
    pencils.forEach((at) => { for (let k = 0; k < 6; k++) { knock(at + 0.07 * k + 0.008 * k * k, 900, 0.09 - k * 0.01, 0.03, 0.5); } });
  },
  /** An ink stamp landing: CLEAN! or NEW BEST! */
  stamp: stampThump,
  /** A lost fruit. */
  squish: squishFruit,
  /** An equation came out true: two warm notes, like a wooden xylophone. */
  lineTrue: () => {
    knock(0.1, 523, 0.3, 0.35, 0.2);
    knock(0.2, 784, 0.3, 0.45, 0.2);
  },
  /** An equation doesn't add up: a dull double thud. */
  lineFalse: () => {
    knock(0.1, 150, 0.5, 0.14, 0.3);
    knock(0.23, 125, 0.45, 0.16, 0.3);
  },
  /** The clock running forward after a hint. */
  clockRush: () => {
    for (let k = 0; k < 14; k++) { knock(k * 0.07, k % 2 ? 1250 : 1000, 0.13, 0.035, 0.8); }
  },
  /** One line of the score, each a little higher than the last. */
  tally: (step: number) => knock(0, 523 * 2 ** (step / 6), 0.3, 0.22, 0.4),
  total: () => {
    knock(0, 392, 0.35, 0.6, 0.4);
    knock(0.08, 784, 0.35, 0.7, 0.2);
  },
  /** The level bar filling, over this many seconds: soft taps that climb. */
  fill: (seconds: number) => {
    for (let k = 0; k < 12; k++) { knock(seconds * (k / 12) ** 1.4, 392 * 2 ** (k / 12), 0.16, 0.12, 0.3); }
  },
  levelUp: levelFanfare,
  solved: () => {
    [523, 659, 784, 1047, 1319].forEach((pitch, k) => knock(0.25 + k * 0.11, pitch, 0.32, 0.6, 0.2));
  },
};
