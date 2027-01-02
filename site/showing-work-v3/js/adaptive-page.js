// Adaptive, next to Practice at the top, and the level beside it with Easier, Harder and the types of numbers.
// What comes next is worked out in adaptive.js.
import { NUMBERS, afterSkip, afterSolved, equationFor, levelOf, loadClimb, move, newClimb, pickNumbers, saveClimb } from './adaptive.js';

/**
 * bar is an empty element for the controls, button starts Adaptive, practice stops it, next is the page's own New problem
 * button, which skips a problem that isn't done, and said is where it says what comes next. newProblem makes the page ask for an equation, and name is the username, or '' while nothing is saved.
 */
export function createAdaptive({ bar, button, practice, next, said: saidEl, newProblem, name }) {
  let climb = null; // null while Adaptive is off
  let solved = true; // whether the problem on the board is done, so a new one isn't a skip
  let who = '';
  const label = next.querySelector('span');
  const plain = label.textContent;

  bar.innerHTML = `<div class="sw-ad-top"><p class="sw-ad-level"><b id="ad-no"></b> <span id="ad-name"></span></p><div class="sw-ad-acts">
    <button type="button" class="secondary" data-ad="numbers" aria-expanded="false" aria-controls="ad-numbers">Numbers</button><button type="button" class="secondary" data-ad="easier">Easier</button><button type="button" class="secondary" data-ad="harder">Harder</button></div></div>
    <div class="sw-ad-track" role="presentation"><u></u></div>
    <fieldset id="ad-numbers" hidden><legend>Use these numbers</legend>${NUMBERS.map((n) => `<label><input type="checkbox" value="${n.id}"> ${n.label}</label>`).join('')}</fieldset>`;
  const $ = (q) => bar.querySelector(q);
  const boxes = [...bar.querySelectorAll('input')];

  function show(said) {
    const on = Boolean(climb);
    bar.hidden = !on;
    document.querySelector('.sw-app').dataset.adaptive = on ? 'on' : '';
    label.textContent = on ? (solved ? 'Next problem' : 'Skip') : plain;
    if (!on) { saidEl.textContent = ''; return; }
    const { no, of, name: what } = levelOf(climb);
    $('#ad-no').textContent = `Level ${no} of ${of}`;
    $('#ad-name').textContent = what;
    $('.sw-ad-track u').style.width = `${(100 * no) / of}%`;
    $('[data-ad="easier"]').disabled = no === 1;
    $('[data-ad="harder"]').disabled = no === of;
    for (const b of boxes) b.checked = climb.numbers.includes(b.value);
    if (said !== undefined) saidEl.textContent = said;
  }
  function go(to, said) {
    climb = to;
    saveClimb(who, climb);
    solved = true; // this change is the student's own, not a skip
    newProblem();
    show(said);
  }
  button.addEventListener('click', () => {
    if (climb) return; // it was only behind the reports
    who = name();
    const start = loadClimb(who);
    go(start, start.at > newClimb(start.numbers).at ? 'Welcome back. This is where you left off.' : 'Solve each one. They get harder as you get them right.');
  });
  bar.addEventListener('click', (e) => {
    const what = e.target.closest('button')?.dataset.ad;
    if (what === 'numbers') {
      const open = $('fieldset').hidden;
      $('fieldset').hidden = !open;
      e.target.closest('button').setAttribute('aria-expanded', open);
    }
    else if (what) go({ ...move(climb, what === 'harder' ? 1 : -1), finding: false }, what === 'harder' ? 'Up a level.' : 'Down a level.');
  });
  bar.addEventListener('change', () => {
    const numbers = boxes.filter((b) => b.checked).map((b) => b.value);
    if (numbers.length) go(pickNumbers(climb, numbers), ''); else show('Keep at least one type of number.');
  });
  practice.addEventListener('click', () => { if (climb) { stop(); newProblem(); } });
  function stop() { climb = null; show(); }

  return {
    stop,
    /** The next equation, or null while Adaptive is off. */
    equation(avoid) {
      if (!climb) return null;
      // Someone else took over: this is their level now.
      if (name() !== who) { who = name(); climb = loadClimb(who); solved = true; show(''); }
      if (!solved) {
        const { climb: to, said } = afterSkip(climb);
        climb = to;
        saveClimb(who, climb);
        solved = false;
        show(said);
      } else { solved = false; show(''); }
      return equationFor(climb, Math.random, avoid);
    },
    /** problem is the finished record (record.js). */
    solved(problem) {
      if (!climb || solved || !problem) return;
      const { climb: to, said } = afterSolved(climb, problem);
      climb = to;
      solved = true;
      saveClimb(who, climb);
      show(said);
    },
  };
}
