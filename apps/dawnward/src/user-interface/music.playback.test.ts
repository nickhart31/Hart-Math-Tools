import type {MusicTrack} from './music';

/**
 * Drives the music player with a stand-in for the browser's audio, to check that only one
 * track is ever heard, however quickly the screens change, and that nothing keeps playing
 * once the module is disposed (as Vite's hot reload does).
 */

let readyListener: ((ctx: AudioContext) => void) | undefined;
vi.mock('./sound', () => ({
  onAudioReady: (listener: (ctx: AudioContext) => void) => {
    readyListener = listener;
    return () => { readyListener = undefined; };
  },
}));

class FakeAudio {
  static all: FakeAudio[] = [];
  paused = true;
  currentTime = 0;
  loop = false;
  preload = '';
  constructor(readonly src: string) { FakeAudio.all.push(this); }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
}

class FakeGain {
  /** Where the gain is heading: the last ramp's target. */
  target = 0;
  connected = true;
  readonly gain = {
    cancelScheduledValues: () => undefined,
    linearRampToValueAtTime: (value: number) => { this.target = value; },
    setTargetAtTime: (value: number) => { this.target = value; },
    setValueAtTime: () => undefined,
    get value() { return 0; },
    set value(_: number) { /* the starting level */ },
  };
  connect<T>(next: T): T { return next; }
  disconnect() { this.connected = false; }
}

const gains = new Map<FakeAudio, FakeGain>();
const fakeContext = {
  createGain: () => new FakeGain(),
  createMediaElementSource: (element: FakeAudio) => ({
    connect: (gain: FakeGain) => { gains.set(element, gain); return gain; },
  }),
  currentTime: 0,
  destination: {},
} as unknown as AudioContext;

const documentListeners = new Set<() => void>();

/** The tracks that can be heard: playing, and not fading to silence. */
function audible(): string[] {
  return FakeAudio.all.filter((a) => !a.paused && (gains.get(a)?.target ?? 0) > 0).map((a) => a.src);
}

/** The tracks whose elements are still running, fading or not. */
function playing(): string[] {
  return FakeAudio.all.filter((a) => !a.paused).map((a) => a.src);
}

let music: typeof import('./music');

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  readyListener = undefined;
  FakeAudio.all = [];
  gains.clear();
  documentListeners.clear();
  vi.stubGlobal('Audio', FakeAudio);
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('localStorage', undefined);
  vi.stubGlobal('document', {
    addEventListener: (_: string, listener: () => void) => documentListeners.add(listener),
    hidden: false,
    removeEventListener: (_: string, listener: () => void) => documentListeners.delete(listener),
  });
  music = await import('./music');
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const url = (track: MusicTrack) => music.TRACK_URL[track];

describe('music playback', () => {
  it('waits for the first press, then plays the wanted track', () => {
    music.playMusic('menu');
    expect(playing()).toEqual([]);
    readyListener?.(fakeContext);
    expect(audible()).toEqual([url('menu')]);
  });

  it('fades the old track out and stops it when the screen changes', () => {
    readyListener?.(fakeContext);
    music.playMusic('menu');
    music.playMusic('map');
    expect(audible()).toEqual([url('map')]);
    vi.runAllTimers();
    expect(playing()).toEqual([url('map')]);
  });

  it('ends with one track however quickly the screens change', () => {
    readyListener?.(fakeContext);
    const screens: MusicTrack[] = ['menu', 'map', 'heartfelt', 'map', 'witch-kesiah', 'map', 'menu', 'map', 'hope'];
    screens.forEach((track) => {
      music.playMusic(track);
      expect(audible()).toEqual([url(track)]);
      vi.advanceTimersByTime(200);
    });
    vi.runAllTimers();
    expect(playing()).toEqual([url('hope')]);
  });

  it('keeps a track that comes back mid-fade instead of pausing it', () => {
    readyListener?.(fakeContext);
    music.playMusic('map');
    music.playMusic('heartfelt');
    music.playMusic('map');
    vi.runAllTimers();
    expect(playing()).toEqual([url('map')]);
  });

  it('loads preloaded tracks without playing them', () => {
    music.preloadMusic(['witch-kesiah', 'evil-battle']);
    music.playMusic('map');
    readyListener?.(fakeContext);
    music.preloadMusic(['relic-under-the-ice']);
    expect(FakeAudio.all).toHaveLength(4);
    expect(playing()).toEqual([url('map')]);
  });

  it('stops every track when disposed, as on a hot reload', () => {
    readyListener?.(fakeContext);
    music.playMusic('map');
    music.playMusic('heartfelt');
    music.disposeMusic();
    expect(playing()).toEqual([]);
    expect([...gains.values()].every((gain) => !gain.connected)).toBe(true);
    expect(documentListeners.size).toBe(0);
  });

  it('never starts once disposed before the first press', () => {
    music.playMusic('menu');
    music.disposeMusic();
    expect(readyListener).toBeUndefined();
  });
});
