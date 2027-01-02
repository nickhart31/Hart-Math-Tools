// Every title in Showing Work v2's list of videos has its video and its picture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const at = (path) => new URL(`../site/showing-work-v2/${path}`, import.meta.url);

test('each video in the list has its files', () => {
  const names = [...readFileSync(at('index.html'), 'utf8').matchAll(/data-demo="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(names.length > 1);
  assert.equal(new Set(names).size, names.length);
  for (const n of names) for (const kind of ['mp4', 'jpg']) assert.ok(existsSync(at(`demos/${n}.${kind}`)), `demos/${n}.${kind}`);
});

test('each video in the list in v3, which plays these, has its files', () => {
  const names = [...readFileSync(at('../showing-work-v3/index.html'), 'utf8').matchAll(/data-demo="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(names.length > 1);
  for (const n of names) for (const kind of ['mp4', 'jpg']) assert.ok(existsSync(at(`demos/${n}.${kind}`)), `demos/${n}.${kind}`);
});
