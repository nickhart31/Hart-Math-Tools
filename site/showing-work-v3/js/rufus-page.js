// The buttons on rufus.html. rufus.js makes the problems and saves them.
import { COUNT, addRufus, removeRufus, rufusCount } from './rufus.js';

const $ = (id) => document.getElementById(id);
function show(said) {
  const count = rufusCount();
  $('said').textContent = said ?? (count ? `Rufus is in this browser, with ${count} sample problems.` : '');
  $('add').textContent = count ? 'Add Rufus again, up to today' : 'Add Rufus';
  $('remove').hidden = $('next').hidden = !count;
}
function doIt(act, said) {
  try { act(); show(said); } catch { show('That didn’t work, and nothing was changed. This browser may be out of room, or it may be private.'); }
}
$('how-many').textContent = COUNT;
$('add').addEventListener('click', () => doIt(() => addRufus(), `Done. Rufus now has ${COUNT} sample problems.`));
$('remove').addEventListener('click', () => doIt(() => removeRufus(), 'Done. The sample work is gone.'));
show();
