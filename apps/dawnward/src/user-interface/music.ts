/**
 * Background music: one looping track for the menus, one for the map and one
 * for each battle, crossfading as the screen changes. Battles play the everyday
 * battle music, or their bounty's own for its elites and boss (see engine/data/Music).
 * See src/user-interface/music/CREDITS.md for where the tracks come from and their licenses.
 *
 * Browsers block audio until the player clicks or presses a key, so nothing
 * plays on the title screen until its Start button (or any other first press);
 * the menu music then fades in with the sunrise.
 *
 * The music has its own volume and mute, kept apart from the sound effects:
 * muting the music leaves the effects playing. Both settings are saved in
 * localStorage. Each track plays through an <audio> element, so it streams
 * instead of being decoded whole into memory, and is routed through Web Audio,
 * because iOS ignores an <audio> element's own volume.
 */
import {useEffect, useSyncExternalStore} from 'react';
import {BATTLE_MUSIC, BattleMusic} from '../engine/data/Music';
import mapUrl from './music/map-grasslands.mp3';
import menuUrl from './music/menu-calm-town.mp3';
import {onAudioReady} from './sound';

/** The menus' track, the map's, or a battle's (by its id). */
export type MusicTrack = 'menu' | 'map' | BattleMusic;

const battleFiles = import.meta.glob<string>('./music/battle-*.mp3', {eager: true, import: 'default', query: '?url'});

/** The file for each track. */
export const TRACK_URL: {readonly [track in MusicTrack]: string} = {
  ...Object.fromEntries(BATTLE_MUSIC.map((id) => [id, battleFiles[`./music/battle-${id}.mp3`]])) as {[id in BattleMusic]: string},
  map: mapUrl,
  menu: menuUrl,
};

/** Tracks that start over each time they come back, instead of carrying on where they left off: every battle's. */
const RESTARTS: readonly MusicTrack[] = BATTLE_MUSIC;

/** The loudest the music gets, at full volume. Kept low so it sits under the sound effects. */
const MUSIC_LEVEL = 0.7;
const FADE_SECONDS = 1.5;

export interface IMusicSettings {
  readonly muted: boolean;
  /** From 0 to 1. */
  readonly volume: number;
}

export const DEFAULT_MUSIC_SETTINGS: IMusicSettings = {muted: false, volume: 0.6};
export const MUSIC_SETTINGS_KEY = 'rogue-like-deck-builder/settings/music';

function defaultStorage(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

const clampVolume = (volume: number) => Math.min(1, Math.max(0, volume));

/** The saved settings, or the defaults when there are none or they can't be read. */
export function readMusicSettings(storage = defaultStorage()): IMusicSettings {
  try {
    const saved: unknown = JSON.parse(storage?.getItem(MUSIC_SETTINGS_KEY) ?? 'null');
    if (typeof saved !== 'object' || saved === null) { return DEFAULT_MUSIC_SETTINGS; }
    const {muted, volume} = saved as Partial<IMusicSettings>;
    return {
      muted: typeof muted === 'boolean' ? muted : DEFAULT_MUSIC_SETTINGS.muted,
      volume: typeof volume === 'number' && Number.isFinite(volume) ? clampVolume(volume) : DEFAULT_MUSIC_SETTINGS.volume,
    };
  } catch {
    return DEFAULT_MUSIC_SETTINGS;
  }
}

export function writeMusicSettings(settings: IMusicSettings, storage = defaultStorage()): void {
  try {
    storage?.setItem(MUSIC_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // private browsing or a full disk: the setting lasts until the page closes
  }
}

/** How loud the music bus plays for a volume setting. */
export const musicLevel = (volume: number): number => MUSIC_LEVEL * clampVolume(volume) ** 2;

interface IPlayer {
  readonly track: MusicTrack;
  readonly element: HTMLAudioElement;
  readonly gain: GainNode;
  pauseTimer?: number;
}

let settings = readMusicSettings();
const settingsListeners = new Set<() => void>();
let wanted: MusicTrack | undefined;
let audio: {readonly ctx: AudioContext, readonly bus: GainNode} | undefined;
const players = new Map<MusicTrack, IPlayer>();
let current: IPlayer | undefined;
/** Tracks asked for ahead of time, before there was audio to load them into. */
const upcoming = new Set<MusicTrack>();

function player(track: MusicTrack): IPlayer | undefined {
  if (!audio) { return undefined; }
  let found = players.get(track);
  if (!found) {
    const element = new Audio(TRACK_URL[track]);
    element.loop = true;
    element.preload = 'auto';
    const gain = audio.ctx.createGain();
    gain.gain.value = 0;
    audio.ctx.createMediaElementSource(element).connect(gain).connect(audio.bus);
    found = {element, gain, track};
    players.set(track, found);
  }
  return found;
}

function rampTo(p: IPlayer, value: number): void {
  if (!audio) { return; }
  const now = audio.ctx.currentTime;
  const gain = p.gain.gain;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(gain.value, now);
  gain.linearRampToValueAtTime(value, now + FADE_SECONDS);
}

function fadeIn(p: IPlayer): void {
  window.clearTimeout(p.pauseTimer);
  if (p.element.paused && RESTARTS.includes(p.track)) { p.element.currentTime = 0; }
  // a failed play (such as a file that won't load) just leaves the music silent
  p.element.play().catch(() => undefined);
  rampTo(p, 1);
}

function fadeOut(p: IPlayer): void {
  rampTo(p, 0);
  window.clearTimeout(p.pauseTimer);
  p.pauseTimer = window.setTimeout(() => p.element.pause(), FADE_SECONDS * 1000 + 100);
}

/** Crossfades to the track that should be playing now. */
function sync(): void {
  if (!audio) { return; }
  const target = settings.muted || document.hidden ? undefined : wanted;
  if (current?.track === target) { return; }
  if (current) { fadeOut(current); }
  current = target ? player(target) : undefined;
  if (current) { fadeIn(current); }
}

const cancelAudioReady = onAudioReady((ctx) => {
  const bus = ctx.createGain();
  bus.gain.value = musicLevel(settings.volume);
  bus.connect(ctx.destination);
  audio = {bus, ctx};
  // let the music rest while the game is in a background tab
  document.addEventListener('visibilitychange', sync);
  sync();
  // after the track that is wanted now, so it loads first
  upcoming.forEach((track) => player(track));
  upcoming.clear();
});

/**
 * Stops every track for good and lets go of the audio. Vite's hot reload calls it before it
 * replaces this module: the new copy starts its own players, and without this the old copy's
 * <audio> elements would carry on playing underneath them, out of reach of the new one.
 */
export function disposeMusic(): void {
  cancelAudioReady();
  document.removeEventListener('visibilitychange', sync);
  players.forEach((p) => {
    window.clearTimeout(p.pauseTimer);
    p.element.pause();
    p.gain.disconnect();
  });
  players.clear();
  audio?.bus.disconnect();
  audio = undefined;
  current = undefined;
  upcoming.clear();
}

import.meta.hot?.dispose(disposeMusic);

/** Sets the track for the current screen. It starts once the player has first pressed something. */
export function playMusic(track: MusicTrack | undefined): void {
  wanted = track;
  sync();
}

/**
 * Starts loading tracks the player is likely to hear soon, such as a bounty's battle music
 * once it is picked, so each is ready to fade in when its screen comes. Each track gets its
 * silent player now (see player), whose <audio> element buffers ahead.
 */
export function preloadMusic(tracks: Iterable<MusicTrack>): void {
  for (const track of tracks) {
    if (audio) { player(track); } else { upcoming.add(track); }
  }
}

/** Plays a track while the calling component is on screen. */
export function useMusic(track: MusicTrack): void {
  useEffect(() => { playMusic(track); }, [track]);
}

function updateSettings(next: IMusicSettings): void {
  settings = next;
  writeMusicSettings(next);
  if (audio) { audio.bus.gain.setTargetAtTime(musicLevel(next.volume), audio.ctx.currentTime, 0.05); }
  sync();
  settingsListeners.forEach((listener) => listener());
}

export const setMusicMuted = (muted: boolean): void => updateSettings({...settings, muted});
export const setMusicVolume = (volume: number): void => updateSettings({...settings, volume: clampVolume(volume)});

function subscribe(listener: () => void): () => void {
  settingsListeners.add(listener);
  return () => { settingsListeners.delete(listener); };
}

/** The current music settings, kept up to date. */
export function useMusicSettings(): IMusicSettings {
  return useSyncExternalStore(subscribe, () => settings);
}
