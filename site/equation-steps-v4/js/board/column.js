// The column of notes beside the steps, and the button that opens and closes it. On phones the notes are
// under each step's heading, and the button does the same there. Styles: css/chalkboard.css.

/**
 * board: the grid of work. button: the .es-colbtn on the frame. chalk: from createChalkboard. isOpen() says whether
 * the notes show, and setOpen(open) keeps that. onChange() runs once the board has its new layout.
 */
export function createColumn({ board, button, chalk, isOpen, setOpen, onChange }) {
  function show() {
    board.classList.toggle('es-no-notes', !isOpen());
    button.setAttribute('aria-expanded', String(isOpen()));
  }
  show();
  button.addEventListener('click', () => {
    setOpen(!isOpen());
    // The work moves sideways, so a line still being written is finished first.
    if (chalk.writingFor) {
      chalk.show(chalk.shown, false);
      chalk.finishWriting();
    }
    chalk.keepPlace(show);
    onChange?.();
  });
}
