import {LineState} from '../engine/equation';

/**
 * How the marker at the end of a line looks. 'open' and 'clean' have never been wrong; 'cracked' and
 * 'mended' are the same two states for a line that was wrong once.
 */
export type StudLook = 'open' | 'cracked' | 'clean' | 'mended' | 'bad';

/** What the marker's tooltip says. A 'clean' line gets the clean badge beside it too. */
export const STUD_TIP: Record<StudLook, string> = {
  open: 'Clean so far',
  cracked: 'Was wrong once',
  clean: 'The math works out!',
  mended: 'The math works out!',
  bad: 'Oops, check your math!',
};

/** Whether the line is filled and true, so its squares are green. */
export const isTrue = (look: StudLook) => look === 'clean' || look === 'mended';

export function studLook(state: LineState, spoiled: boolean): StudLook {
  if (state === 'open') { return spoiled ? 'cracked' : 'open'; }
  if (state === 'bad') { return 'bad'; }
  return spoiled ? 'mended' : 'clean';
}
