// New problems made on the spot: the panel that makes one, and its screen.
import { MEETS, POINTS, meetName, topicById } from './lib/library.js';
import { NEW_TOPICS, newTopics, nextCode } from './generate/index.js';
import { calculatorTag } from './round.js';
import { el, heading, tagList } from './view.js';

const address = (topic, points, store) => `#/new/${topic}/${points}/${nextCode(topic, points, store.seen[`${topic}/${points}`])}`;

/** Pick a meet, a category and points, and make a problem. `store` has the last pick and the codes seen. */
export function makerPanel(store, title = 'Make a new problem') {
  const [lastTopic, lastPoints] = (store.last ?? `${NEW_TOPICS[0].id}/3`).split('/');
  const ready = MEETS.filter((m) => newTopics(m).length);
  const list = (id, options) => el('select', { id }, ...options);
  const option = (value, text, selected, disabled = false) => el('option', { value, selected, disabled }, text);

  const meetOf = ready.find((m) => newTopics(m).some((t) => t.id === lastTopic));
  const meet = list('new-meet', MEETS.filter((m) => m !== 'State').map((m) => (ready.includes(m)
    ? option(m, meetName(m), m === meetOf) : option(m, `${meetName(m)} (coming later)`, false, true))));
  const topicOptions = () => newTopics(ready.find((m) => String(m) === meet.value)).map((t) => option(t.id, t.name, t.id === lastTopic));
  const topic = list('new-topic', topicOptions());
  const points = list('new-points', POINTS.map((p) => option(p, `${p} points`, String(p) === lastPoints)));
  meet.addEventListener('change', () => topic.replaceChildren(...topicOptions()));

  const field = (label, select) => el('div', {}, el('label', { for: select.id }, label), select);
  return el('form', {
    class: 'panel mm-maker',
    onsubmit: (event) => {
      event.preventDefault();
      window.location.hash = address(topic.value, Number(points.value), store);
    },
  },
  el('h2', {}, title),
  el('p', {}, 'Get a brand new problem like the ones on real meets, with a step-by-step solution.'),
  el('div', { class: 'mm-maker-row' }, field('Meet', meet), field('Category', topic), field('Points', points), el('button', { type: 'submit' }, 'Make a problem')));
}

/** Links to the real questions like a new problem. */
function similarPanel({ type, based, more }) {
  const links = (list) => el('ul', { class: 'mm-similar' }, ...list.map((q) => el('li', {},
    el('a', { href: `#/question/${q.id}` }, `${q.paper.date}, ${q.points} points`))));
  return el('section', { class: 'panel mm-similar-panel' },
    el('h2', {}, 'Similar problems from real meets'),
    el('p', {}, based.length > 1 ? 'This problem is based on these. The first one is the closest.' : 'This problem is based on this one.'),
    links(based),
    ...(more.length ? [el('details', {}, el('summary', {}, `${more.length} more of the same type: ${type.name}`), links(more))] : []));
}

/** A new problem. `questionPanel` draws a question with its answer box and solution. */
export function newScreen(problem, store, questionPanel) {
  const { topic, points, code, similar } = problem;
  return [
    heading(`New ${points} point problem`),
    tagList(topicById(topic).name, similar.type.name, ...calculatorTag(problem), `${code.startsWith('w') ? 'Pre-made problem' : 'Problem'} ${code}`),
    questionPanel(problem, () => {}),
    el('div', { class: 'mm-actions mm-next' },
      el('button', { type: 'button', onclick: () => { window.location.hash = address(topic, points, store); } }, 'Another problem')),
    similarPanel(similar),
    makerPanel(store, 'Make a different problem'),
  ];
}
