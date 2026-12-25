// Zoom: a step opened large in a popover, in a plain font, with its whole explanation. The step is
// copied from the board and its marks are drawn again at the larger size, so nothing on the board
// moves. Only lines that are already on the board are shown.
import { boxAnswer } from './box.js';
import { placeZoom } from './place.js';

const ICON = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.7 12.7 L17.5 17.5 M8.5 6 V11 M6 8.5 H11"/></svg>';
/** The button to put in a step's heading. name is what the step is called, such as "step 2". */
export const zoomButton = (name) => `<button type="button" class="es-zoombtn" aria-haspopup="dialog" aria-label="Zoom in on ${name}">${ICON}</button>`;

const SIZES = [1, 0.92, 0.84, 0.76, 0.68, 0.6];
const finished = () => -Infinity; // everything in the copy is already written

/**
 * board: the grid of work. dialog: an empty <dialog>. marks: the page's marks, as given to
 * createChalkboard. leave: a selector for what isn't copied (buttons that change the board).
 * open: a selector for what is hidden on the board but shown here (the longer explanation, the sign rules).
 */
export function createZoom({ board, dialog, marks, leave = '', open = '' }) {
  dialog.innerHTML = '<button type="button" class="es-zoom-close" aria-label="Close">×</button><div class="es-zoom-scroll"><div class="es-board es-zoom-board"></div></div>';
  const scroll = dialog.querySelector('.es-zoom-scroll');
  const copy = dialog.querySelector('.es-zoom-board');
  let from = []; // the pieces on the board that are showing large

  // Arrows find what they point at by id, so the copy's ids are its own.
  function rename(el) {
    for (const e of [el, ...el.querySelectorAll('[id], [data-arrows]')]) {
      if (e.id) e.id = `zoom-${e.id}`;
      if (e.dataset.arrows) e.dataset.arrows = e.dataset.arrows.split(' ').filter(Boolean).map((id) => `zoom-${id}`).join(' ');
    }
  }
  function copyOf(piece) {
    const el = piece.cloneNode(true);
    el.classList.remove('es-write', 'es-new', 'es-muted');
    el.removeAttribute('style'); // its place in the grid, and when it was written
    rename(el);
    for (const e of el.querySelectorAll(`.es-zoombtn${leave && `, ${leave}`}`)) e.remove();
    for (const b of el.querySelectorAll('button')) b.disabled = true; // they work on the board only
    if (open) for (const e of el.querySelectorAll(open)) e.hidden = false;
    return el;
  }
  function lay() {
    for (const size of SIZES) {
      copy.style.setProperty('--es-fit', size);
      if (scroll.scrollWidth <= scroll.clientWidth + 1) break;
    }
    const work = from.filter((c) => !('fade' in c.dataset)).map((c) => c.getBoundingClientRect());
    const at = placeZoom(
      { left: Math.min(...work.map((r) => r.left)), right: Math.max(...work.map((r) => r.right)), top: Math.min(...work.map((r) => r.top)) },
      { w: dialog.offsetWidth, h: dialog.offsetHeight },
      { w: window.innerWidth, h: window.innerHeight },
    );
    dialog.style.left = `${at.left}px`;
    dialog.style.top = `${at.top}px`;
    marks?.(copy, finished);
    boxAnswer(copy, finished);
  }

  board.addEventListener('click', (e) => {
    const button = e.target.closest('.es-zoombtn');
    if (!button) return;
    const { part } = button.closest('[data-part]').dataset;
    from = [...board.children].filter((c) => c.dataset.part === part && !c.hidden);
    // The explanation goes under the work.
    copy.replaceChildren(...from.filter((c) => !('fade' in c.dataset)).map(copyOf), ...from.filter((c) => 'fade' in c.dataset).map(copyOf));
    dialog.setAttribute('aria-label', button.getAttribute('aria-label').replace('Zoom in on ', 'Zoomed in: '));
    dialog.showModal();
    scroll.scrollTo(0, 0);
    lay();
  });
  dialog.querySelector('.es-zoom-close').addEventListener('click', () => dialog.close());
  // The step fills the dialog, so a click on the dialog itself is a click outside it.
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { copy.replaceChildren(); from = []; });
  window.addEventListener('resize', () => { if (dialog.open) lay(); });
}
