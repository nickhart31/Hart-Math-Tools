// Delta's notes, one list per problem. The arrows go back to an earlier problem's notes; anything
// new Delta says brings the notes back to the newest problem. No DOM here, so it can be unit tested.

/** max: how many problems to keep. */
export function createNotes(max = 30) {
  const list = []; // { no, title, entries }
  let made = 0;
  let at = -1;
  const notes = {
    get current() { return list[at] ?? null; }, // the problem whose notes are showing
    get newest() { return list.at(-1) ?? null; },
    get atNewest() { return at >= list.length - 1; },
    get atOldest() { return at <= 0; },
    /** Starts the notes for a new problem. Returns its number. */
    start(title) {
      list.push({ no: ++made, title, entries: [] });
      while (list.length > max) list.shift();
      at = list.length - 1;
      return made;
    },
    add(entry) {
      if (!list.length) notes.start('');
      list.at(-1).entries.push(entry);
      at = list.length - 1;
    },
    back() { if (at > 0) at--; },
    forward() { if (at < list.length - 1) at++; },
    toNewest() { at = list.length - 1; },
  };
  return notes;
}
