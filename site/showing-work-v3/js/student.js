// Asks for the student's username. store.js does the saving.
import { cleanName, lastName, nameKey, rememberName } from './store.js';

/**
 * dialog asks for the username, and button opens it again and shows the name. onName is called with each name that is
 * used, and onChange when someone else starts working. Returns { name, ask }: name is '' while nothing is being saved.
 */
export function askName({ dialog, button, onName, onChange }) {
  const [input, error, skip, form] = ['#who-name', '#who-error', '#who-skip', 'form'].map((q) => dialog.querySelector(q));
  let name = '';
  let asked = false;
  function use(next) {
    const changed = asked && nameKey(next) !== nameKey(name);
    name = next;
    asked = true;
    if (name) rememberName(name);
    // A phone has room for the name, or for "Not saving".
    const extra = document.createElement('span');
    extra.textContent = name ? 'Username: ' : ': add a username';
    button.replaceChildren(...(name ? [extra, name] : ['Not saving', extra]));
    onName(name);
    dialog.close();
    if (changed) onChange();
  }
  function ask() {
    input.value = name || lastName();
    error.textContent = '';
    dialog.showModal();
    input.select();
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const typed = cleanName(input.value);
    if (typed) { use(typed); return; }
    error.textContent = 'Type a username with letters or numbers.';
    input.focus();
  });
  skip.addEventListener('click', () => use(''));
  // Escape goes back to the work. At the start there is nothing to go back to, so the question stays.
  dialog.addEventListener('cancel', (e) => { if (!asked) e.preventDefault(); });
  button.addEventListener('click', ask);
  return { get name() { return name; }, ask };
}
