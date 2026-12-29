import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import {defineConfig, globalIgnores} from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    rules: {
      // carried over from the old tslint.json
      'max-len': ['error', {code: 140}],
      'quotes': ['error', 'single', {avoidEscape: true}],
      // the engine leans on loosely typed fields in a few places
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
  {
    // Every button is a <GameButton>, so it gets the shared look, hover and focus ring. See "Buttons" in CLAUDE.md.
    files: ['src/**/*.tsx'],
    ignores: ['src/user-interface/game-button.component.tsx', '**/*.test.tsx'],
    rules: {
      'no-restricted-syntax': ['error', {
        selector: "JSXOpeningElement[name.name='button']",
        message: 'Use <GameButton> for buttons (see "Buttons" in CLAUDE.md). '
          + 'For an accepted one-off, add: eslint-disable-next-line no-restricted-syntax -- one-off: <why>',
      }],
    },
  },
]);
