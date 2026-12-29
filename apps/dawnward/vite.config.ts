/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';
import packageJson from './package.json' with {type: 'json'};

export default defineConfig({
  // relative asset paths, so the built game runs from any folder, e.g.
  // the site's dawnward/ folder as well as a domain root
  base: './',
  plugins: [
    react(),
  ],
  define: {
    // the version in package.json, shown on the title screen and in the credits;
    // scripts/release.mjs bumps it when a build goes to the demo site
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
  server: {
    // listen on the local network so the game can be tested on a phone
    host: true,
    // the math comes from the site's own Fact Fluency files, outside this folder
    fs: {allow: ['../..']},
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
