// The review screen, for the teacher: questions that differ from their PDF, to confirm or deny.
import { answerText } from './lib/answers.js';
import { meetName } from './lib/library.js';
import { isPassword } from './lib/lock.js';
import { KINDS, pickReviews, reviewGroups, reviewName, reviewOf, setReview, reviewText } from './lib/review.js';
import { el, mathText, figure, heading, lede, solution, tagList } from './view.js';

const LABEL = { confirm: '✓ Confirmed', deny: '✗ Denied' };

/** Asks for the password, then calls `onOpen`. */
export function lockScreen(onOpen) {
  const input = el('input', { id: 'password', type: 'password', autocomplete: 'current-password' });
  const button = el('button', { type: 'submit' }, 'Open');
  const status = el('p', { class: 'mm-feedback', role: 'status' });
  return [
    heading('Question review'),
    lede('This page is for teachers.'),
    el('form', { class: 'panel', onsubmit: async (event) => {
      event.preventDefault();
      if (button.disabled) return;
      button.disabled = true;
      status.className = 'mm-feedback';
      status.textContent = 'Checking…';
      let message = 'That is not the password. Try again.';
      try {
        if (await isPassword(input.value)) {
          // If the teacher has gone to another screen meanwhile, stay there.
          if (input.isConnected) onOpen();
          return;
        }
      } catch {
        message = 'This browser can’t check the password here. Open the page with https.';
      } finally {
        button.disabled = false;
      }
      status.className = 'mm-feedback wrong';
      status.textContent = message;
      input.select();
    } },
    el('div', { class: 'mm-answer' },
      el('label', { for: 'password' }, 'Password'),
      el('div', { class: 'mm-answer-row' }, input, button)), status),
  ];
}

const ABOUT = {
  all: ['These are all the questions to look at: the ones that are not quite the same as their PDF, and the new problems.',
    'Confirm keeps what is in the app. Deny goes back to the PDF, or takes a new problem out. You can stop at any time and come back.'],
  real: ['These questions are not quite the same as their PDF. The suggested change is already in the app.',
    'Confirm keeps the change. Deny goes back to what the PDF says. You can stop at any time and come back.'],
  written: ['These are the new problems Claude wrote by hand. Students can already get them from Make a new problem.',
    'Confirm keeps the problem. Deny takes it out, or changes it if your note says how.'],
  made: ['The app makes these with different numbers each time. Here is one example of each kind.',
    'Confirm keeps the kind. Deny takes it out, or changes it if your note says how.'],
};
/** What is on the screen, kept while the page is open. */
const shown = { group: 'real', meet: 'all' };

/** `store` has the saved `reviews` and save(reviews); `fit` shrinks wide math once it is on the page. */
export function reviewScreen(store, fit) {
  const groups = reviewGroups();
  const everything = groups.flatMap(([, , list]) => list);
  let questions;
  const box = el('div', {});
  const change = (question, what) => store.save(setReview(store.reviews, question, what));

  const roundLink = (q) => {
    const [paper, round] = q.id.split('/');
    return el('a', { href: `#/meet/${paper}/${round}` }, 'Open its round');
  };

  const fact = (name, text) => [el('dt', {}, name), el('dd', {}, mathText(text, {}))];

  /** A question with no choice yet. */
  function openCard(q, i) {
    const noteId = `note-${i}`;
    const note = el('textarea', { id: noteId, rows: '2', oninput: () => change(q, { note: note.value }) });
    note.value = reviewOf(store.reviews, q).note;
    const name = reviewName(q);
    const button = (choice, text, props) => el('button', {
      type: 'button', 'aria-label': `${text}: ${name}`, ...props, onclick: () => decide(q, choice),
    }, text);
    const real = q.kind !== 'new';
    return el('li', { class: 'panel mm-review' },
      el('h3', { tabindex: '-1' }, name),
      tagList(real ? KINDS.find((k) => k.id === q.review.kind).name : groups.find(([id]) => id === q.review.kind)[1]),
      mathText(q.text, { class: 'mm-review-question' }),
      ...figure(q.figure),
      el('dl', {},
        el('dt', {}, 'Answer in the app'), el('dd', {}, answerText(q.answer)),
        ...(real ? [...fact('The PDF', q.review.pdf), ...fact('Suggested change', q.review.app), ...fact('Why', q.review.why)]
          : [el('dt', {}, 'Like this real question'), el('dd', {}, mathText(q.real.text, {}), ...figure(q.real.figure))])),
      ...(real ? [] : [solution(q, () => {})]),
      el('label', { for: noteId }, 'Note (optional)'), note,
      el('div', { class: 'mm-actions' }, button('confirm', 'Confirm'), button('deny', 'Deny', { class: 'secondary' }), real ? roundLink(q) : el('a', { href: `#/${q.id}` }, 'Try it as a student')));
  }

  function decidedRow(q) {
    const { choice, note } = reviewOf(store.reviews, q);
    return el('li', {},
      el('p', {}, el('strong', { class: `mm-${choice}` }, LABEL[choice]), ` ${reviewName(q)}`),
      ...(note.trim() ? [el('p', { class: 'mm-help' }, `Note: ${note.trim()}`)] : []),
      el('button', { type: 'button', class: 'secondary', 'aria-label': `Undo: ${reviewName(q)}`, onclick: () => decide(q, '') }, 'Undo'));
  }

  /** Saves a choice, then moves to the question that took its place (or to the question brought back). */
  function decide(q, choice) {
    const at = waiting().indexOf(q);
    change(q, { choice });
    draw();
    fit(box);
    const cards = box.querySelectorAll('.mm-review h3');
    const next = choice ? cards[Math.min(at, cards.length - 1)] : cards[waiting().indexOf(q)];
    const target = next ?? box.querySelector('.mm-decided h2');
    target.focus({ preventScroll: true });
    (next?.closest('.mm-review') ?? target).scrollIntoView({ block: 'start' });
  }

  const waiting = () => questions.filter((q) => !reviewOf(store.reviews, q).choice);

  function sendBox(count) {
    const text = el('textarea', { id: 'review-text', rows: String(Math.min(10, count + 2)), readonly: true });
    text.value = reviewText(store.reviews, everything);
    const status = el('p', { class: 'mm-feedback', role: 'status' });
    return [
      el('p', {}, 'Your choices are saved only in this browser. The box has all of them, from every group. Copy them and paste them in the chat with Claude to have them carried out.'),
      el('label', { for: 'review-text' }, 'Your choices'), text,
      el('button', { type: 'button', onclick: async () => {
        try {
          await navigator.clipboard.writeText(text.value);
          status.textContent = '✓ Copied. Now paste it in the chat.';
        } catch {
          text.select();
          status.textContent = 'The text is selected. Copy it, then paste it in the chat.';
        }
      } }, 'Copy my choices'), status,
    ];
  }

  /** A row of buttons that changes `shown.group` or `shown.meet`. */
  const choices = (what, label, list) => el('div', { class: 'mm-actions mm-tabs', role: 'group', 'aria-label': label }, el('span', { class: 'mm-tabs-name' }, label),
    ...list.map(([id, name, left]) => el('button', {
      type: 'button', class: id === shown[what] ? '' : 'secondary', 'aria-pressed': String(id === shown[what]), [`data-${what}`]: id, onclick: () => {
        shown[what] = id;
        draw();
        fit(box);
        box.querySelector(`[data-${what}="${id}"]`).focus();
      },
    }, `${name} (${left})`)));

  function draw() {
    const picked = pickReviews(groups, store.reviews, shown.group, shown.meet);
    questions = picked.questions;
    const left = waiting();
    const decided = questions.filter((q) => !left.includes(q));
    box.replaceChildren(
      heading('Question review'),
      choices('group', 'Show', picked.groups),
      choices('meet', 'Meet', picked.meets.map(([meet, count]) => [meet, meet === 'all' ? 'All meets' : meetName(meet), count])),
      lede(ABOUT[shown.group][0]),
      el('p', {}, ABOUT[shown.group][1]),
      el('p', { class: 'mm-count' }, left.length ? `${left.length} of ${questions.length} left to review` : questions.length ? '✓ Nothing left to review' : 'Nothing to review here'),
      ...(decided.length ? [el('section', { class: 'panel mm-decided' },
        el('h2', { tabindex: '-1' }, `Decided (${decided.length})`), ...sendBox(decided.length),
        el('details', {}, el('summary', {}, 'See or undo a choice'), el('ul', {}, ...decided.map(decidedRow))))] : []),
      el('ol', { class: 'mm-reviews' }, ...left.map(openCard)),
    );
  }

  draw();
  return box;
}
