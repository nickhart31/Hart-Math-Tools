/// <reference types="vite/client" />

/** The version in package.json, filled in by vite.config.ts. Read it as GAME_VERSION, from user-interface/version.ts. */
declare const __APP_VERSION__: string;

/** Dev-only shortcuts, read by user-interface/devSettings.ts. */
interface ImportMetaEnv {
  readonly VITE_DEV_HEROES_HIRED?: string;
  readonly VITE_DEV_START_GOLD?: string;
  readonly VITE_DEV_START_BOUNTIES_CLEARED?: string;
  readonly VITE_DEV_TIME_TRAVEL?: string;
}
