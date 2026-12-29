/// <reference types="node" />
import {readdirSync, readFileSync} from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';

/*
 * Guards the game's button language (see "Buttons" in CLAUDE.md):
 * keyboard focus is the one shared ring in focus-ring.css, and hover never
 * looks like focus. Give a new button a look through <GameButton> or the
 * --focus-ring-* tokens instead of writing :focus or outline rules.
 */
const SRC = fileURLToPath(new URL('..', import.meta.url));

/** Every stylesheet under src, keyed by its path from src, like 'user-interface/focus-ring.css'. */
function stylesheets(dir: string): [string, string][] {
  return readdirSync(dir, {withFileTypes: true}).flatMap((entry): [string, string][] => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { return stylesheets(path); }
    return entry.name.endsWith('.css') ? [[relative(SRC, path).split('\\').join('/'), readFileSync(path, 'utf8')]] : [];
  });
}

const RING_FILE = 'user-interface/focus-ring.css';

/** Rules allowed to style focus or draw an outline themselves, and why. */
const ALLOWED = [
  // the volume slider shows focus as a glow on its thumb, and opens on hover or while anything in it has focus
  {file: 'user-interface/music-control.component.css', selector: /music-volume|music-control/},
  // an open map stop uncovers a preview of its place for keyboard focus, as it does on hover; the ring itself is still the shared one
  {file: 'user-interface/map.component.css', selector: /^\.map-node\.available:focus-visible (\.map-node-window|> \.icon)$/},
];

interface IRule { file: string; selector: string; body: string }

/** Every innermost `selector { body }` in the file, so rules inside @layer and @media count too. */
function rules(file: string, source: string): IRule[] {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '');
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({file, selector: selector.trim(), body}));
}

const ALL_RULES = stylesheets(SRC).flatMap(([file, css]) => rules(file, css));
const allowed = (rule: IRule) => rule.file === RING_FILE
  || ALLOWED.some((a) => a.file === rule.file && a.selector.test(rule.selector));
const describeRule = (rule: IRule) => `${rule.file}: ${rule.selector}`;

describe('button styles', () => {
  it('finds the stylesheets', () => {
    expect(ALL_RULES.some((rule) => rule.file === RING_FILE)).toBe(true);
  });

  it('styles keyboard focus only in focus-ring.css', () => {
    const offenders = ALL_RULES.filter((rule) => /:focus/.test(rule.selector) && !allowed(rule));
    expect(offenders.map(describeRule)).toEqual([]);
  });

  it('draws outlines only in focus-ring.css', () => {
    const offenders = ALL_RULES.filter((rule) => /(^|[;\s])outline\s*:\s*(?!none)/.test(rule.body) && !allowed(rule));
    expect(offenders.map(describeRule)).toEqual([]);
  });

  it('never gives hover and focus one shared rule', () => {
    const offenders = ALL_RULES.filter((rule) => /:hover/.test(rule.selector) && /:focus/.test(rule.selector) && !allowed(rule));
    expect(offenders.map(describeRule)).toEqual([]);
  });
});
