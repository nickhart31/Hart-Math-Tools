// The Recipes page, for the teacher: how each kind of new problem is made, to read, try out and change.
import { POINTS, topicById } from './lib/library.js';
import { OFTEN, allItems, changesOf, draftText, ruleProblem, setDraft, withDraft } from './lib/drafts.js';
import { answerText } from './lib/answers.js';
import { NEW_TOPICS, cook, makeProblem, realQuestion, written } from './generate/index.js';
import { RECIPES, realOfType } from './recipes/index.js';
import { copyBox, el, figure, heading, lede, mathText, solution, tagList } from './view.js';

const realLinks = (topic, places) => el('ul', { class: 'mm-similar' }, ...places.map((place) => realQuestion(topic, place)).map((q) => el('li', {},
  el('a', { href: `#/question/${q.id}` }, `${q.paper.date}, ${q.points} points`))));

const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** `store` has the saved `drafts` and save(drafts); `fit` shrinks wide math once it is on the page. */
export function recipesScreen(id, store, fit) {
  const topic = NEW_TOPICS.find((t) => t.id === id) ?? NEW_TOPICS[0];
  const { types, recipes } = RECIPES[topic.id];
  const ready = POINTS.flatMap((p) => written(topic.id, p));
  const send = el('section', { class: 'panel mm-decided' });

  function drawSend() {
    const changed = allItems().filter(([place, item]) => Object.keys(changesOf(item, store.drafts[place])).length);
    send.hidden = !changed.length;
    send.replaceChildren(
      el('h2', {}, `Your changes (${changed.length})`),
      el('p', {}, 'These are saved only in this browser, and students don’t get them yet. Copy them and paste them in the chat with Claude to put them in the app.'),
      ...copyBox('draft-text', 'Your changes, from every category', draftText(store.drafts), 'Copy my changes'),
    );
  }
  const change = (place, what) => {
    store.save(setDraft(store.drafts, place, what));
    drawSend();
  };

  const field = (fieldId, label, input, ...more) => el('div', { class: 'mm-field' }, el('label', { for: fieldId }, label), input, ...more);

  /** Keep or take out, how often, and a note. */
  function controls(place, item, retired) {
    const draft = store.drafts[place] ?? {};
    const key = place.replace('/', '-');
    const keep = el('input', { type: 'checkbox', id: `keep-${key}`, checked: !(draft.off ?? Boolean(item.off)), onchange: () => change(place, { off: !keep.checked }) });
    const note = el('textarea', { id: `note-${key}`, rows: '2', oninput: () => change(place, { note: note.value }) });
    note.value = draft.note ?? '';
    const often = el('select', { id: `often-${key}`, onchange: () => change(place, { often: Number(often.value) }) },
      ...OFTEN.map(([n, name]) => el('option', { value: n, selected: n === (draft.often ?? item.often ?? 1) }, name)));
    return [
      el('p', { class: 'mm-keep' }, keep, el('label', { for: `keep-${key}` }, retired)),
      ...(item.numbers ? [field(`often-${key}`, 'How often', often)] : []),
      field(`note-${key}`, 'Your note', note),
    ];
  }

  function recipeCard(item) {
    const place = `${topic.id}/${item.code}`;
    const draft = () => store.drafts[place];
    const examples = el('div', { class: 'mm-examples', 'aria-live': 'polite' });
    let seed = 1;

    const rules = Object.entries(item.numbers).map(([letter, rule]) => {
      const fieldId = `rule-${topic.id}-${item.code}-${letter}`;
      const wrong = el('p', { class: 'mm-feedback wrong', role: 'status', id: `${fieldId}-wrong` });
      const input = el('input', { type: 'text', id: fieldId, autocomplete: 'off', spellcheck: 'false', 'aria-describedby': `${fieldId}-wrong`, oninput: () => {
        wrong.textContent = ruleProblem(input.value);
        change(place, { numbers: { [letter]: input.value } });
      } });
      input.value = draft()?.numbers?.[letter] ?? rule;
      wrong.textContent = ruleProblem(input.value);
      return field(fieldId, letter, input, wrong);
    });

    function show() {
      const now = withDraft(item, draft());
      const found = [];
      let message = '';
      try {
        for (let i = 0; i < 3; i += 1) found.push(cook(topic.id, now, seed + i, 5000));
      } catch (error) {
        message = Object.values(now.numbers).map(ruleProblem).find(Boolean)
          ?? (error.message.startsWith('No numbers fit') ? 'No problems fit these number rules. Try a wider range.' : 'These number rules don’t work in this problem. Put one back and try again.');
      }
      seed += 3;
      examples.replaceChildren(
        ...(message ? [el('p', { class: 'mm-feedback wrong' }, message)] : []),
        ...found.map((problem) => el('div', { class: 'mm-example' },
          mathText(problem.text, { class: 'mm-review-question' }), ...figure(problem.figure),
          el('p', {}, el('strong', {}, 'Answer: '), answerText(problem.answer)), solution(problem, () => {}))),
      );
      more.textContent = 'Show 3 more';
      fit(examples);
    }
    const more = el('button', { type: 'button', class: 'secondary', onclick: show }, 'Show 3 examples');

    return el('details', { class: 'panel mm-recipe', id: `recipe-${item.code}` },
      el('summary', {}, el('strong', {}, item.code), ` ${item.name}`, ...(item.off ? [' (taken out)'] : [])),
      el('p', {}, item.pattern),
      el('h4', {}, 'Based on'), realLinks(topic.id, item.real),
      el('dl', {},
        ...(item.keep ? [el('dt', {}, 'Every problem has'), el('dd', {}, item.keep)] : []),
        el('dt', {}, 'Mistake it catches'), el('dd', {}, item.trap),
        el('dt', {}, 'To make it harder'), el('dd', {}, item.harder),
        ...(item.notes ? [el('dt', {}, 'Notes'), el('dd', {}, item.notes)] : [])),
      el('h4', {}, 'Numbers'), el('div', { class: 'mm-rules' }, ...rules),
      el('div', { class: 'mm-actions' }, more), examples,
      ...controls(place, item, 'Students can get this kind of problem'));
  }

  function readyCard(item) {
    const problem = makeProblem(topic.id, item.points, item.code.slice(1));
    return el('details', { class: 'panel mm-recipe mm-ready', id: `recipe-${item.code}`, ontoggle: (event) => event.target.open && fit(event.target) },
      el('summary', {}, el('strong', {}, item.code), ' Pre-made problem', ...(item.off ? [' (taken out)'] : [])),
      mathText(item.text, { class: 'mm-review-question' }),
      el('p', {}, el('strong', {}, 'Answer: '), answerText(item.answer)), solution(problem, () => {}),
      el('h4', {}, 'Based on'), realLinks(topic.id, item.real),
      el('p', {}, el('a', { href: `#/${problem.id}` }, 'Try it as a student')),
      ...controls(`${topic.id}/${item.code}`, item, 'Students can get this problem'));
  }

  const typeSection = (type) => {
    const own = recipes.filter((r) => r.type === type.id);
    const made = ready.filter((w) => w.type === type.id);
    const real = realOfType(type);
    return el('section', { class: 'mm-type' },
      el('h2', {}, type.name),
      el('p', { class: 'mm-section-about' }, type.about),
      tagList(count(real.length, 'real question'), own.length ? count(own.length, 'recipe') : 'No recipe yet', ...(made.length ? [count(made.length, 'pre-made problem')] : [])),
      el('details', { class: 'mm-real' }, el('summary', {}, 'All the real questions of this type'), realLinks(topic.id, real)),
      ...own.map(recipeCard), ...made.map(readyCard));
  };

  drawSend();
  return [
    heading('Problem recipes'),
    lede('This is how the app makes new problems. Each category is split into the types of question that real meets ask.'),
    el('p', {}, 'Open a recipe to see what it is based on, and to try it. You can change its numbers, take it out, or leave a note.'),
    el('nav', { class: 'mm-actions mm-tabs', 'aria-label': 'Category' }, ...NEW_TOPICS.map((t) => el('a', {
      href: `#/recipes/${t.id}`, ...(t === topic ? { 'aria-current': 'page' } : {}),
    }, topicById(t.id).name))),
    el('details', { class: 'mm-real' }, el('summary', {}, 'How to write a number rule'), el('ul', {},
      ...[['2 to 7', 'a whole number from 2 to 7'], ['20 to 200, by 5', '20, 25, 30 and so on'], ['-9 to 9, not 0', 'leaves 0 out'], ['one of 10, 15, 25', 'picks from a list, and words work too'],
        ['4 numbers, -6 to 7', 'a list of 4 numbers'], ['3 different numbers, 4 to 20', 'a list with no repeats']].map(([rule, means]) => el('li', {}, el('code', {}, rule), ` ${means}`)))),
    send,
    ...types.map(typeSection),
  ];
}
