/**
 * Fetching pictures a screen or two before they are needed, so they are on hand when the player
 * gets there instead of popping in. Preloads wait until the browser is idle and go at low priority,
 * so they never hold up the screen on show. See runAssets.ts for what each stage fetches.
 */
import {useLayoutEffect, useSyncExternalStore} from 'react';

const loads = new Map<string, Promise<void>>();
const ready = new Set<string>();
const listeners = new Set<() => void>();

function markReady(url: string): void {
  ready.add(url);
  listeners.forEach((listener) => listener());
}

/**
 * Fetches and decodes a picture, once however often it is asked for. A picture that fails
 * counts as ready too, so nothing waits on it forever: the screen shows what the browser can.
 */
function load(url: string, priority: 'low' | 'auto'): void {
  if (loads.has(url)) { return; }
  // outside a browser, such as in tests, there is nothing to fetch
  if (typeof Image === 'undefined') { markReady(url); return; }
  const image = new Image();
  image.fetchPriority = priority;
  image.src = url;
  // already in the browser's memory: ready straight away, with nothing to wait for
  if (image.complete || typeof image.decode !== 'function') { markReady(url); return; }
  loads.set(url, image.decode().catch(() => undefined).then(() => markReady(url)));
}

const whenIdle = (task: () => void): void => {
  if (typeof window === 'undefined') { return; }
  // without an idle callback (older Safari), a short wait lets the screen on show start its own fetches first
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(task, {timeout: 2000});
  } else {
    window.setTimeout(task, 200);
  }
};

/** Fetches pictures in the background, once the browser is idle, for screens the player is likely to reach next. */
export function preloadImages(urls: Iterable<string>): void {
  const list = [...urls];
  whenIdle(() => list.forEach((url) => load(url, 'low')));
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/**
 * Whether a picture is fetched and decoded, so it can show without popping in, for a screen to
 * fade it in when it wasn't. No picture is ready at once. Fetches it now if no preload has: before the first paint, so a
 * picture already in the browser's memory shows at once, without a fade.
 */
export function useImageReady(url: string | undefined): boolean {
  useLayoutEffect(() => { if (url) { load(url, 'auto'); } }, [url]);
  return useSyncExternalStore(subscribe, () => !url || ready.has(url), () => true);
}
