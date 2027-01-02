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

/** A new problem. `questionPanel` draws a question with its answer box and solution. */
export function newScreen(problem, store, questionPanel) {
  const { topic, points, code, real } = problem;
  return [
    heading(`New ${points} point problem`),
    tagList(topicById(topic).name, ...calculatorTag(problem), `Problem ${code}`),
    questionPanel(problem, () => {}),
    el('div', { class: 'mm-actions mm-next' },
      el('a', { href: `#/question/${real.id}` }, `See the real question it is like (${real.paper.date})`),
      el('button', { type: 'button', onclick: () => { window.location.hash = address(topic, points, store); } }, 'Another problem')),
    makerPanel(store, 'Make a different problem'),
  ];
}
