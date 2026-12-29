/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';
import game from './package.json' with {type: 'json'};

/** The version of Jesse's game this copy was made from, shown on the title screen and under About. */
const COPIED_FROM = '2026-12-27 · 941ab16';

export default defineConfig({
  // relative asset paths, so the built game runs from any folder of any site
  base: './',
  plugins: [react()],
  // for src/build.ts
  define: {__VERSION__: JSON.stringify(game.version), __COMMIT__: JSON.stringify(COPIED_FROM)},
  build: {
    // the site has no build step, so the built game is committed where the site serves it
    outDir: '../../site/cross-my-math',
    emptyOutDir: true,
    license: {fileName: 'third-party-licenses.md'},
    // plain names: the site's deploy adds its own version tag to them
    rolldownOptions: {output: {entryFileNames: 'assets/app.js', assetFileNames: 'assets/app[extname]'}},
  },
  server: {
    // listen on the local network so the game can be tested on a phone
    host: true,
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
