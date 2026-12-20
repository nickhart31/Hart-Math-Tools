// The words the modules use, in one place, so the Learn module, its quiz, and every hint use the
// same definitions.
export const VOCABULARY = [
  { term: 'Integer', definition: 'A whole number that can be positive, negative, or zero, like −7, 0 or 12.' },
  { term: 'Positive number', definition: 'A number greater than zero. It sits to the right of 0 on the number line.' },
  { term: 'Negative number', definition: 'A number less than zero. It sits to the left of 0 on the number line.' },
  { term: 'Zero', definition: 'The number that is neither positive nor negative. It is the middle of the number line.' },
  { term: 'Number line', definition: 'A line with numbers placed in order: smaller numbers to the left, larger to the right.' },
  { term: 'Opposites', definition: 'Two numbers the same distance from 0 on opposite sides, like 6 and −6.' },
  { term: 'Distance', definition: 'How many steps apart two numbers are on the number line. It is never negative.' },
  { term: 'Difference', definition: 'The answer to a subtraction problem.' },
  { term: 'Greater than (>)', definition: 'Farther to the right on the number line. 3 > −5.' },
  { term: 'Less than (<)', definition: 'Farther to the left on the number line. −5 < 3.' },
  { term: 'Sign', definition: 'Whether a number is positive (+) or negative (−).' },
];

/**
 * A vocabulary quiz of `count` questions, each about a different word. Half the questions give a
 * definition and ask for the word; the others give the word and ask for its definition. Each has
 * four choices. Returns [{ prompt, kind, options, index }].
 */
export function vocabularyQuiz(count = 6, rng = Math.random) {
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return shuffle(VOCABULARY).slice(0, count).map((word, i) => {
    const others = shuffle(VOCABULARY.filter((w) => w !== word)).slice(0, 3);
    const choices = shuffle([word, ...others]);
    const askWord = i % 2 === 0;
    return {
      kind: askWord ? 'word' : 'definition',
      prompt: askWord ? word.definition : word.term,
      options: choices.map((w) => (askWord ? w.term : w.definition)),
      index: choices.indexOf(word),
    };
  });
}
