// The tray at the top of the screen: the way out, the settings and the like. It is tucked away while
// the student works, and a menu button on the board opens it again.

/** Opens dialog from button. It closes with its close button, Escape, or a click outside it. */
export function openWith(button, dialog, { onOpen } = {}) {
  button.addEventListener('click', () => { dialog.showModal(); onOpen?.(); });
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  // The contents fill the dialog, so a click on the dialog itself is a click outside them.
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
}

/** Turns button into a fullscreen switch. It stays hidden where the browser has no fullscreen (iPhones). */
export function fullscreenButton(button, label) {
  const root = document.documentElement;
  // Older iPads only have the webkit names.
  const enter = root.requestFullscreen ?? root.webkitRequestFullscreen;
  const leave = document.exitFullscreen ?? document.webkitExitFullscreen;
  const isFull = () => Boolean(document.fullscreenElement ?? document.webkitFullscreenElement);
  const sync = () => { label.textContent = isFull() ? 'Exit fullscreen' : 'Fullscreen'; };
  button.hidden = !(enter && leave && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled));
  // The browser can say no, and then nothing changes.
  button.addEventListener('click', () => { Promise.resolve(isFull() ? leave.call(document) : enter.call(root)).catch(() => {}); });
  for (const type of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(type, sync);
  sync();
}

/**
 * tray: the row of controls. menu: the button that shows and hides it. tip: a line about it for the
 * first visit. firstVisit: starts open, with the tip; otherwise it starts tucked away.
 */
export function createTray({ tray, menu, tip, firstVisit }) {
  function show(on) {
    tray.hidden = !on;
    if (!on) tip.hidden = true;
    menu.setAttribute('aria-expanded', String(on));
    menu.setAttribute('aria-label', on ? 'Hide the menu' : 'Show the menu');
  }
  tip.hidden = !firstVisit;
  show(firstVisit);
  menu.addEventListener('click', () => show(tray.hidden));
  return {
    /** The student has started working: tucks the tray away. */
    tuck() { if (!tray.hidden) show(false); },
  };
}
