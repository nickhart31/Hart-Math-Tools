// The Adaptive button, and the bar over the moves with the level, Skip, Easier, Harder and the types of numbers.
// What comes next is worked out in adaptive.js.
import { NUMBERS, afterSkip, afterSolved, equationFor, levelOf, loadClimb, move, newClimb, pickNumbers, saveClimb } from './adaptive.js';

/**
 * bar is an empty element for the controls, button starts Adaptive, and next is the page's own New problem
 * button. newProblem makes the page ask for an equation, and name is the username, or '' while nothing is saved.
 */
export function createAdaptive({ bar, button, next, newProblem, name }) {
  let climb = null; // null while Adaptive is off
  let solved = true; // whether the problem on the board is done, so a new one isn't a skip
  let who = '';
  const plain = next.textContent;

  bar.innerHTML = `<div class="sw-ad-top"><p class="sw-ad-level"><b id="ad-no"></b> <span id="ad-name"></span></p><div class="sw-ad-acts">
    <button type="button" class="secondary" data-ad="numbers" aria-expanded="false" aria-controls="ad-numbers">Numbers</button><button type="button" class="secondary" data-ad="easier">Easier</button><button type="button" class="secondary" data-ad="harder">Harder</button><button type="button" class="secondary" data-ad="stop">Stop</button><button type="button" data-ad="skip">Skip \u2192</button></div></div>
    <div class="sw-ad-track" role="presentation"><u></u></div>
    <fieldset id="ad-numbers" hidden><legend>Use these numbers</legend>${NUMBERS.map((n) => `<label><input type="checkbox" value="${n.id}"> ${n.label}</label>`).join('')}</fieldset>
    <p id="ad-said" role="status"></p>`;
  const $ = (q) => bar.querySelector(q);
  const boxes = [...bar.querySelectorAll('input')];

  function show(said) {
    const on = Boolean(climb);
    bar.hidden = !on;
    button.hidden = on; // Stop is in the bar
    next.textContent = on ? 'Next problem' : plain;
    next.classList.toggle('sw-ad-wait', on && !solved);
    if (!on) return;
    const { no, of, name: what } = levelOf(climb);
    $('#ad-no').textContent = `Level ${no} of ${of}`;
    $('#ad-name').textContent = what;
    $('.sw-ad-track u').style.width = `${(100 * no) / of}%`;
    $('[data-ad="easier"]').disabled = no === 1;
    $('[data-ad="harder"]').disabled = no === of;
    $('[data-ad="skip"]').hidden = solved;
    for (const b of boxes) b.checked = climb.numbers.includes(b.value);
    if (said !== undefined) $('#ad-said').textContent = said;
  }
  function go(to, said) {
    climb = to;
    saveClimb(who, climb);
    solved = true; // this change is the student's own, not a skip
    newProblem();
    show(said);
  }
  button.addEventListener('click', () => {
    who = name();
    const start = loadClimb(who);
    go(start, start.at > newClimb(start.numbers).at ? 'Welcome back. This is where you left off.' : 'Solve each one. They get harder as you get them right.');
  });
  bar.addEventListener('click', (e) => {
    const what = e.target.closest('button')?.dataset.ad;
    if (what === 'skip') next.click();
    else if (what === 'stop') { stop(); newProblem(); button.focus(); } else if (what === 'numbers') {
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
