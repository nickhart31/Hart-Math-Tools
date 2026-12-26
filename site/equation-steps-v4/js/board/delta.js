// Delta, the coach. Stands on the ledge by the board, with a speech bubble. Everything
// Delta says also goes in the notes, with what prompted it. The notes are a drawer, opened from a tab
// on the edge of the board. What to say is up to the page.
import { characterSvg, findCharacter } from '../../../characters/js/characters.js';
import { createMoves } from './moves.js';
import { createNotes } from './notes.js';
import { openWith } from './tray.js';
import { along, step, walkTime } from './walk.js';

/**
 * margin: the strip of wall by the board, where Delta stands. dock: the row under the board, where
 * Delta's bubble goes (and Delta, on phones, which have no wall). transcript: the notes, a <dialog> with a data-notes part for each
 * of title, problem, prev, next, now and log, and a data-close button. tab: the button that opens it. isOn() says
 * whether Delta is coaching, and canMove() whether Delta waves, jumps and walks on. onHint() gives the next hint: tapping the bubble asks for one.
 */
export function createDelta({ margin, dock, transcript, tab, isOn, canMove, onHint }) {
  const part = Object.fromEntries([...transcript.querySelectorAll('[data-notes]')].map((el) => [el.dataset.notes, el]));
  const notes = createNotes();
  const deltaEl = document.createElement('div');
  deltaEl.className = 'es-delta';
  deltaEl.innerHTML = `<div class="es-delta-fig" aria-hidden="true">${characterSvg(findCharacter('delta'), 'coach')}</div>`
    + `<div class="es-bubble" hidden><p class="es-bubble-text" role="status" aria-live="polite"></p>
      <button type="button" class="es-bubble-hint">Hint</button>
      <button type="button" class="es-bubble-close" aria-label="Close what Delta says">×</button></div>`;
  const bubble = deltaEl.querySelector('.es-bubble');
  const deltaFig = deltaEl.querySelector('.es-delta-fig');
  const moves = createMoves(deltaFig, 'delta');
  // The same widths as in chalkboard.css.
  const phone = window.matchMedia('(max-width: 640px)');
  const upright = window.matchMedia('(max-width: 900px)');
  function place() {
    if (phone.matches || !upright.matches) dock.prepend(deltaEl); else margin.append(deltaEl);
    if (upright.matches) deltaEl.prepend(deltaFig); else margin.append(deltaFig);
  }
  place();
  for (const size of [phone, upright]) size.addEventListener('change', place);
  const bubbleText = bubble.querySelector('.es-bubble-text');
  const bubbleHint = bubble.querySelector('.es-bubble-hint');
  let canHint = false;
  // Tapping Delta or the bubble asks for the next hint, and the × closes the bubble. The hint
  // button inside is the same thing, for the keyboard and screen readers.
  bubble.addEventListener('click', (e) => {
    if (e.target.closest('.es-bubble-close')) hideBubble();
    else if (canHint) onHint();
  });
  deltaFig.addEventListener('click', () => { if (canHint) onHint(); });
  let bubbleTimer = 0;
  let talkTimer = 0;

  function showCoach() {
    deltaEl.hidden = deltaFig.hidden = tab.hidden = !isOn();
    deltaFig.classList.toggle('es-lively', canMove());
    if (!canMove()) moves.stop();
    if (!isOn()) { stopTalking(); transcript.close(); }
  }
  function face(expr) {
    for (const g of deltaFig.querySelectorAll('[data-expr]')) g.style.display = g.dataset.expr === expr ? '' : 'none';
  }
  function stopTalking() {
    clearInterval(talkTimer);
    talkTimer = 0;
    const talk = deltaFig.querySelector('[data-part="mouth-talk"]');
    if (talk) talk.style.display = 'none';
    for (const m of deltaFig.querySelectorAll('[data-role="mouth"]')) m.style.display = '';
    deltaFig.classList.remove('talking');
  }
  // Delta's mouth opens and shuts for a moment, longer for more to say.
  function talk(text) {
    stopTalking();
    const talkMouth = deltaFig.querySelector('[data-part="mouth-talk"]');
    const mouths = deltaFig.querySelectorAll('[data-role="mouth"]');
    let open = false;
    let left = Math.min(14, 4 + Math.round(text.length / 18));
    deltaFig.classList.add('talking');
    talkTimer = setInterval(() => {
      open = !open && left > 1;
      if (talkMouth) talkMouth.style.display = open ? '' : 'none';
      for (const m of mouths) m.style.display = open ? 'none' : '';
      if (--left <= 0) stopTalking();
    }, 140);
  }
  const when = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  function entryEl({ text, why, expr }) {
    const li = document.createElement('li');
    li.className = `es-entry es-entry-${expr}`;
    const head = document.createElement('span');
    head.className = 'es-why';
    head.textContent = why;
    const body = document.createElement('p');
    body.textContent = text;
    li.append(head, body);
    return li;
  }
  function renderNotes() {
    const p = notes.current;
    part.log.replaceChildren(...(p ? p.entries.map(entryEl) : []));
    part.title.textContent = p ? `Problem ${p.no}${notes.atNewest ? ' (this one)' : ''}` : '';
    part.problem.textContent = p ? p.title : '';
    part.prev.disabled = notes.atOldest;
    part.next.disabled = notes.atNewest;
    part.now.hidden = notes.atNewest;
    part.log.scrollTop = part.log.scrollHeight;
  }
  part.prev.addEventListener('click', () => { notes.back(); renderNotes(); });
  part.next.addEventListener('click', () => { notes.forward(); renderNotes(); });
  part.now.addEventListener('click', () => { notes.toNewest(); renderNotes(); });

  // The drawer. As a modal dialog it closes with Escape and gives the focus back to the tab.
  const dot = tab.querySelector('.es-notes-dot');
  function markUnread(unread) {
    dot.hidden = !unread;
    tab.setAttribute('aria-label', unread ? 'Delta\'s notes, with a new note' : 'Delta\'s notes');
  }
  markUnread(false);
  openWith(tab, transcript, {
    onOpen() {
      markUnread(false);
      renderNotes(); // scrolls to the last note, which only works once it is showing
    },
  });

  function hideBubble() {
    clearTimeout(bubbleTimer);
    bubble.hidden = true;
    deltaFig.classList.remove('es-forward');
  }

  let entering = 0;
  function enter() {
    cancelAnimationFrame(entering);
    moves.stop();
    if (!canMove()) return;
    const { left, right, top } = deltaFig.getBoundingClientRect();
    if (!right) return;
    // How far the figure starts to the left of its place, just out of the window.
    const start = performance.now();
    const from = -right;
    const trip = [{ x: from, y: top, at: start }, { x: 0, y: top, at: start + walkTime(right + left) * 1000 }];
    const walk = (now) => {
      const { x, walking } = along(trip, now);
      deltaFig.style.transform = walking || x ? `translateX(${x}px)` : '';
      step(deltaFig, walking, now);
      if (now < trip[1].at) entering = requestAnimationFrame(walk);
      else moves.play('wave');
    };
    walk(start);
  }

  return {
    /** Walks in from the edge of the window, for a new problem. */
    enter,
    /** Plays a move from moves.js. */
    play(name) { if (isOn() && canMove()) moves.play(name); },
    /** Shows or hides Delta and the notes, after the switch changes. */
    sync: showCoach,
    hideBubble,
    /** Whether there is a next step to give a hint for. */
    offerHint(on) {
      canHint = on;
      bubbleHint.hidden = !on;
      for (const el of [deltaFig, bubble]) el.classList.toggle('es-can-hint', on);
    },
    /** Whether Delta has said nothing about this problem yet. */
    get quiet() { return !notes.newest?.entries.length; },
    /** Starts the notes for a new problem. Returns its number. */
    startNotes(title) {
      const no = notes.start(title);
      renderNotes();
      return no;
    },
    /**
     * Delta says something: in the bubble, and in the notes with what prompted it. With fade, the
     * bubble goes away again after that many milliseconds (a short cheer). With forward, Delta steps
     * forward to say it (a hint).
     */
    say(text, why, expr = 'happy', { fade = 0, forward = false } = {}) {
      if (!isOn() || !text) return;
      clearTimeout(bubbleTimer);
      if (fade) bubbleTimer = setTimeout(hideBubble, fade);
      bubbleText.textContent = text;
      bubble.hidden = false;
      deltaFig.classList.toggle('es-forward', forward);
      bubble.classList.remove('es-pop');
      void bubble.offsetWidth;
      bubble.classList.add('es-pop');
      face(expr);
      talk(text);
      notes.add({ text, why: `${why} · ${when()}`, expr });
      renderNotes();
      if (!transcript.open) markUnread(true);
    },
  };
}
