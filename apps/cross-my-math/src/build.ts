/** Which build this is. vite.config.ts fills these in. */
declare const __VERSION__: string;
declare const __COMMIT__: string;

export const VERSION = __VERSION__;
/** The date and short id of the commit in Jesse's repository that this copy was made from. */
export const COMMIT = __COMMIT__;
