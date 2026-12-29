/**
 * Small JRPG-style sound effects, synthesized with the Web Audio API, so there
 * are no audio files or licenses to track. Audio starts after the first click
 * or key press, as browsers require; until then (and where Web Audio is
 * missing, as in tests) every sound quietly does nothing.
 */

const MASTER_VOLUME = 0.35;

let context: AudioContext | undefined;
let master: GainNode | undefined;
const readyListeners: ((ctx: AudioContext) => void)[] = [];

/**
 * Calls back once the audio context exists, inside the first user gesture, so
 * the background music can start there too. Calls straight away if it already exists.
 * Returns a function that cancels the call if it hasn't happened yet.
 */
export function onAudioReady(listener: (ctx: AudioContext) => void): () => void {
  if (context) {
    listener(context);
  } else {
    readyListeners.push(listener);
  }
  return () => {
    const index = readyListeners.indexOf(listener);
    if (index >= 0) { readyListeners.splice(index, 1); }
  };
}

function audio(): {ctx: AudioContext; out: GainNode} | undefined {
  if (!context || !master || context.state !== 'running') { return undefined; }
  return {ctx: context, out: master};
}

/** Creates the audio context on the first user gesture. Safe to call more than once. */
export function enableSoundOnFirstGesture(): void {
  if (typeof window === 'undefined' || !('AudioContext' in window)) { return; }
  const start = () => {
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = MASTER_VOLUME;
      master.connect(context.destination);
      const ctx = context;
      readyListeners.splice(0).forEach((listener) => listener(ctx));
    }
    void context.resume();
  };
  window.addEventListener('pointerdown', start, {capture: true, once: true});
  window.addEventListener('keydown', start, {capture: true, once: true});
}

function noiseBuffer(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) { data[i] = Math.random() * 2 - 1; }
  return buffer;
}

/** A gain that rises to volume over attack seconds, then fades out exponentially by start + length. */
function envelope(ctx: BaseAudioContext, start: number, attack: number, length: number, volume: number): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  return gain;
}

/** A tone with a quick attack and an exponential fade. */
function tone(
  ctx: BaseAudioContext, out: AudioNode, type: OscillatorType, frequency: number, start: number, length: number, volume: number,
  endFrequency?: number,
): void {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (endFrequency) { osc.frequency.exponentialRampToValueAtTime(endFrequency, start + length); }
  osc.connect(envelope(ctx, start, 0.01, length, volume)).connect(out);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

/** Filtered noise, for swishes and impacts. A longer attack makes it swell in, like a rushing wind. */
function noise(
  ctx: BaseAudioContext, out: AudioNode, filter: BiquadFilterType, from: number, to: number, start: number, length: number, volume: number,
  attack = 0.008,
): void {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx, length);
  const biquad = ctx.createBiquadFilter();
  biquad.type = filter;
  biquad.Q.value = 1.2;
  biquad.frequency.setValueAtTime(from, start);
  biquad.frequency.exponentialRampToValueAtTime(to, start + length);
  source.connect(biquad).connect(envelope(ctx, start, attack, length, volume)).connect(out);
  source.start(start);
}

const note = (semitonesFromA4: number) => 440 * 2 ** (semitonesFromA4 / 12);

/** A sustained, slightly chorused note that swells in: two sines a few cents apart, so it shimmers. */
function swell(
  ctx: BaseAudioContext, out: AudioNode, frequency: number, start: number, attack: number, length: number, volume: number,
): void {
  const gain = envelope(ctx, start, attack, length, volume);
  gain.connect(out);
  [-6, 6].forEach((cents) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    osc.detune.value = cents;
    osc.connect(gain);
    osc.start(start);
    osc.stop(start + length + 0.02);
  });
}

type Recipe = (ctx: BaseAudioContext, out: AudioNode, t: number) => void;

/**
 * A quick, ragged tear of parchment as a poster comes off its nail, about 0.2 seconds: a rasp of
 * paper sliding down in pitch, crackling at uneven gaps as the fibres snap.
 */
const tearRecipe: Recipe = (ctx, out, t) => {
  noise(ctx, out, 'bandpass', 3200, 1400, t, 0.2, 1.2, 0.02);
  [0, 0.018, 0.031, 0.052, 0.07, 0.083, 0.104, 0.127, 0.141, 0.168].forEach((at, i) => {
    noise(ctx, out, 'bandpass', 2600 - i * 90, 1800 - i * 60, t + at, 0.014, 1.2 - i * 0.06);
  });
};

/** One deep war-drum thud: a low boom falling in pitch, its overtone, and a soft slap of the beater on the skin. */
const drumRecipe: Recipe = (ctx, out, t) => {
  tone(ctx, out, 'sine', 95, t, 0.6, 0.5, 42);
  tone(ctx, out, 'sine', 150, t, 0.18, 0.2, 70);
  noise(ctx, out, 'lowpass', 1200, 180, t, 0.1, 0.3);
};

/** How each sound is made, starting at time t. Exported so a page can render them offline. */
export const SOUND_RECIPES: {[name: string]: Recipe} = {
  /** A card being played: a quick paper swish. */
  playCard: (ctx, out, t) => {
    noise(ctx, out, 'bandpass', 900, 3200, t, 0.14, 1.6);
  },
  /** A direct hit: a punchy thump with a crack. */
  hit: (ctx, out, t) => {
    tone(ctx, out, 'sine', 160, t, 0.16, 0.9, 55);
    noise(ctx, out, 'lowpass', 3000, 400, t, 0.12, 0.6);
  },
  /** Block, gained or soaking up a hit: a short bright clank. */
  block: (ctx, out, t) => {
    [520, 1170, 1890].forEach((frequency, i) => tone(ctx, out, 'triangle', frequency, t, 0.22 - i * 0.04, 0.28 - i * 0.07));
    noise(ctx, out, 'highpass', 4000, 6000, t, 0.05, 0.25);
  },
  /** A button press: a soft wooden tock. */
  click: (ctx, out, t) => {
    tone(ctx, out, 'sine', 1100, t, 0.05, 0.35, 650);
    noise(ctx, out, 'highpass', 3000, 5000, t, 0.015, 0.15);
  },
  /**
   * The title screen's Start: a magical entrance, about 1.4 seconds. A soft whoosh swells up
   * under a rising sparkle of bell notes, which lands on a shimmering chord with glints on top.
   */
  start: (ctx, out, t) => {
    // the whoosh: wind rising in pitch, swelling in, then rushing away
    noise(ctx, out, 'bandpass', 350, 5000, t, 0.75, 0.8, 0.4);
    // the sparkle: C major climbing from G4 to C7, each note a bell with a faint octave on top
    [-2, 3, 7, 10, 15, 19, 22, 27].forEach((n, i) => {
      const at = t + 0.06 + i * 0.05;
      tone(ctx, out, 'triangle', note(n), at, 0.35, 0.24);
      tone(ctx, out, 'sine', note(n + 12), at, 0.2, 0.07);
    });
    // the chord it lands on: C major add 9, swelling in and ringing out
    [3, 10, 14, 15, 17, 19].forEach((n) => swell(ctx, out, note(n), t + 0.42, 0.18, 1.0, 0.09));
    tone(ctx, out, 'triangle', note(-9), t + 0.42, 0.9, 0.18);
    // the glints: a few high, quiet pings scattered over the chord
    [[31, 0.55], [34, 0.68], [29, 0.8], [39, 0.92], [34, 1.05]].forEach(([n, at]) => tone(ctx, out, 'sine', note(n), t + at, 0.25, 0.07));
  },
  /** Choosing a card reward: a bright two-note chime. */
  pick: (ctx, out, t) => {
    tone(ctx, out, 'triangle', note(19), t, 0.22, 0.4);
    tone(ctx, out, 'triangle', note(26), t + 0.07, 0.3, 0.36);
  },
  /**
   * Taking a bounty: about 0.7 seconds. The poster tearing off its nail, then the war drum
   * answering the call.
   */
  bounty: (ctx, out, t) => {
    tearRecipe(ctx, out, t);
    drumRecipe(ctx, out, t + 0.24);
  },
  /** A poster torn off the board, as when a cleared board is taken down. */
  tear: (ctx, out, t) => tearRecipe(ctx, out, t),
  /** A war-drum thud, as each new poster lands on the board. */
  drum: (ctx, out, t) => drumRecipe(ctx, out, t),
  /**
   * One stroke of the red X across a cleared bounty: a felt marker dragged hard across paper,
   * about 0.3 seconds, as long as the stroke is drawn. A dry rasp swells as the hand speeds up,
   * with the paper's grain catching under the tip more and more often, then a quick flick as
   * the marker lifts off.
   */
  crossOut: (ctx, out, t) => {
    // the drag: a papery rasp rising a little in pitch as the stroke speeds up
    noise(ctx, out, 'bandpass', 1300, 2600, t, 0.3, 1.5, 0.2);
    // the grain: tiny catches of the tip on the paper, closer together as it goes
    [0.02, 0.06, 0.095, 0.125, 0.15, 0.172, 0.19, 0.207, 0.222, 0.236, 0.249, 0.261].forEach((at, i) => {
      noise(ctx, out, 'bandpass', 2400 + i * 80, 3400 + i * 80, t + at, 0.012, 0.25 + i * 0.04);
    });
    // the flick: the tip leaving the paper
    noise(ctx, out, 'highpass', 3500, 6500, t + 0.27, 0.05, 0.5);
  },
  /**
   * Gold coming in: a handful of coins dropping into a leather purse, about 0.6 seconds, the
   * same for any amount. Each coin is a short metallic clink of a few out-of-tune partials, as a
   * real coin rings, landing at uneven gaps and a little softer as the pile grows. Under them
   * the purse takes the weight: a soft, low thump with a rustle of leather, then a last chink as
   * the coins settle.
   */
  coins: (ctx, out, t) => {
    const clink = (at: number, pitch: number, volume: number) => {
      [1, 1.47, 2.09, 2.76].forEach((ratio, i) => {
        tone(ctx, out, 'sine', pitch * ratio, at, 0.16 - i * 0.03, volume / (i + 1.5));
      });
      noise(ctx, out, 'highpass', 6000, 8000, at, 0.01, volume * 0.6);
    };
    [[0, 2350, 0.32], [0.055, 2780, 0.28], [0.1, 2150, 0.3], [0.17, 2600, 0.24], [0.21, 2450, 0.22], [0.28, 2900, 0.18]]
      .forEach(([at, pitch, volume]) => clink(t + at, pitch, volume));
    // the purse: a muffled thump and a brush of leather as the coins pile in
    tone(ctx, out, 'sine', 180, t + 0.06, 0.14, 0.3, 90);
    noise(ctx, out, 'lowpass', 1400, 500, t + 0.05, 0.3, 0.35, 0.03);
    // the settle
    clink(t + 0.42, 3100, 0.12);
  },
  /**
   * Spending gold: a till's ka-ching, about 0.7 seconds, the same for any amount. The "ka" is the
   * drawer's latch, a quick double clack of wood and metal; the "ching" is a bright little bell,
   * a few out-of-tune partials struck twice in quick succession and left to ring.
   */
  purchase: (ctx, out, t) => {
    // the ka: the latch giving, then the drawer knocking open
    [[0, 0.35], [0.035, 0.45]].forEach(([at, volume]) => {
      noise(ctx, out, 'bandpass', 1800, 900, t + at, 0.03, volume);
      tone(ctx, out, 'square', 420, t + at, 0.025, 0.06, 260);
    });
    tone(ctx, out, 'sine', 140, t + 0.035, 0.1, 0.3, 80);
    // the ching: the bell, a quick double strike that rings out
    [[0.09, 0.2], [0.13, 0.26]].forEach(([at, volume]) => {
      [[2093, 1, 0.55], [2093 * 2.32, 0.5, 0.35], [2093 * 3.9, 0.25, 0.2]].forEach(([frequency, share, length]) => {
        tone(ctx, out, 'sine', frequency, t + at, length, volume * share);
      });
    });
    noise(ctx, out, 'highpass', 6000, 9000, t + 0.13, 0.04, 0.25);
  },
  /**
   * A poison tick: a short acid sizzle, about half a second. A bright hiss swells in and sinks
   * as it burns off, with a few tiny pops of fizz across it. Kept soft, as poison ticks often.
   */
  poison: (ctx, out, t) => {
    noise(ctx, out, 'bandpass', 7000, 3500, t, 0.45, 0.5, 0.04);
    [0.03, 0.09, 0.16, 0.22, 0.31].forEach((at) => noise(ctx, out, 'highpass', 5000, 8000, t + at, 0.012, 0.35));
  },
  /**
   * A heal: a gentle shimmer of warmth, about a second. A soft breath of air swells up under
   * four quiet bell notes climbing an E major chord, which settle into a held, chorused chord
   * with two faint glints on top. Sines only, so nothing in it lands like a blow.
   */
  heal: (ctx, out, t) => {
    // the breath: airy noise drifting upward, swelling in slowly
    noise(ctx, out, 'bandpass', 1800, 5200, t, 0.6, 0.25, 0.25);
    // the bells: E5 G#5 B5 E6, each with a faint octave on top
    [7, 11, 14, 19].forEach((n, i) => {
      const at = t + i * 0.07;
      tone(ctx, out, 'sine', note(n), at, 0.45, 0.28);
      tone(ctx, out, 'sine', note(n + 12), at, 0.25, 0.07);
    });
    // the glow: the chord, held and shimmering
    [7, 11, 14].forEach((n) => swell(ctx, out, note(n), t + 0.2, 0.2, 0.85, 0.08));
    // the glints
    [[26, 0.36], [31, 0.5]].forEach(([n, at]) => tone(ctx, out, 'sine', note(n), t + at, 0.3, 0.07));
  },
  /**
   * Drinking a potion: a cork popping out, then three quick gulps, about 0.35 seconds, the same
   * for every potion. Each gulp is a low bubble rising in pitch over a wet, muffled swallow. It
   * stays low and short because a potion's own effect lands right after it: the heal's bells and
   * the block's clank ring well above it, so the two layer instead of clashing.
   */
  drink: (ctx, out, t) => {
    // the cork: a hollow pop falling in pitch, with a squeak of cork on glass
    tone(ctx, out, 'sine', 950, t, 0.04, 0.5, 320);
    noise(ctx, out, 'bandpass', 2500, 1200, t, 0.02, 0.4);
    // the gulps: each one a bubble rising and a soft swallow under it
    [[0.09, 190, 0.45], [0.17, 210, 0.4], [0.25, 180, 0.32]].forEach(([at, pitch, volume]) => {
      tone(ctx, out, 'sine', pitch, t + at, 0.07, volume, pitch * 2.2);
      noise(ctx, out, 'lowpass', 700, 250, t + at, 0.06, volume * 0.5);
    });
  },
  /** Drawing a card: a light, short flick, quieter than playing one. */
  draw: (ctx, out, t) => {
    noise(ctx, out, 'bandpass', 2200, 4500, t, 0.07, 0.9);
  },
  /** Victory: a short rising fanfare. */
  victory: (ctx, out, t) => {
    // C5 E5 G5, then a held C major chord
    [3, 7, 10].forEach((n, i) => tone(ctx, out, 'square', note(n), t + i * 0.11, 0.14, 0.12));
    [15, 10, 7, 3].forEach((n) => tone(ctx, out, 'triangle', note(n), t + 0.36, 0.9, 0.16));
    tone(ctx, out, 'square', note(15), t + 0.36, 0.5, 0.08);
  },
  /** Defeat: a slow falling minor phrase. */
  defeat: (ctx, out, t) => {
    // G4 Eb4 C4, then a low C minor chord
    [-2, -6, -9].forEach((n, i) => tone(ctx, out, 'triangle', note(n), t + i * 0.28, 0.32, 0.4));
    [-21, -18, -14].forEach((n) => tone(ctx, out, 'triangle', note(n), t + 0.84, 1.1, 0.28));
  },
};

function play(name: string, delay = 0): void {
  const a = audio();
  if (!a) { return; }
  SOUND_RECIPES[name](a.ctx, a.out, a.ctx.currentTime + delay);
}

export const playCardSound = (): void => play('playCard');
/** Timed to land as the attacker's lunge reaches its target. */
export const hitSound = (delay = 0.12): void => play('hit', delay);
export const blockSound = (delay = 0): void => play('block', delay);
export const poisonSound = (): void => play('poison');
export const healSound = (): void => play('heal');
/** Drinking a potion, whichever it is. Its effect (a heal, block and so on) sounds on its own right after. */
export const drinkSound = (): void => play('drink');
export const clickSound = (): void => play('click');
export const pickSound = (): void => play('pick');
export const bountySound = (): void => play('bounty');
/** A poster torn off the board. */
export const tearSound = (): void => play('tear');
/** A war-drum thud as a poster lands on the board. */
export const drumSound = (): void => play('drum');
/** Gold coming into the purse, whatever the amount. */
export const coinsSound = (): void => play('coins');
/** Gold going out of the purse, whatever the amount. */
export const purchaseSound = (): void => play('purchase');
/** One stroke of the red X on a cleared bounty. */
export const crossOutSound = (): void => play('crossOut');
export const startSound = (): void => play('start');
export const drawSound = (): void => play('draw');
export const victorySound = (): void => play('victory');
export const defeatSound = (): void => play('defeat');
