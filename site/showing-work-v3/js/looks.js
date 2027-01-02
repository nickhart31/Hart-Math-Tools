// The color schemes: picked in Settings, or one after another with the Colors button, and remembered. They are in css/looks.css.
// edge, board and chalk are for the little board beside each name.
const LOOKS = [
  { id: 'gray', label: 'Grayscale', board: 'black', edge: '#9a9a9a', fill: '#121315', chalk: '#fff' },
  { id: 'white', label: 'Whiteboard', board: 'white', edge: '#c0c6f5', fill: '#fff', chalk: '#693abb' },
  { id: 'green', label: 'Green chalkboard', board: 'black', edge: '#8a5a33', fill: '#2c463a', chalk: '#fff' },
  { id: 'dusk', label: 'Twilight', board: 'black', edge: '#ffc3d3', fill: '#241f4d', chalk: '#ffcb98' },
];
const KEY = 'sw3-look';
const app = document.querySelector('.sw-app');

const box = document.createElement('fieldset');
box.className = 'es-options sw-boards sw-schemes';
box.innerHTML = `<legend>Color scheme</legend><div class="es-chips">${LOOKS.map((l) => `<label class="es-chip"><input type="radio" name="sw-look" value="${l.id}"> <i class="sw-scheme" aria-hidden="true" style="border-color:${l.edge};background:${l.fill};color:${l.chalk}">x</i> ${l.label}</label>`).join('')}</div>`;
document.getElementById('kind-options').before(box);
const button = document.getElementById('look-next');

function show(look) {
  app.dataset.look = look.id;
  app.dataset.board = look.board;
  box.querySelector(`[value="${look.id}"]`).checked = true;
  button.textContent = `Colors: ${look.label}`;
}
function pick(look) {
  show(look);
  try { localStorage.setItem(KEY, look.id); } catch { /* private mode: it stays until the page is closed */ }
}
const named = (id) => LOOKS.find((l) => l.id === id);
let saved = null;
try { saved = localStorage.getItem(KEY); } catch { /* private mode */ }
show(named(saved) ?? named(app.dataset.look));
box.addEventListener('change', (e) => pick(named(e.target.value)));
button.addEventListener('click', () => pick(LOOKS[(LOOKS.indexOf(named(app.dataset.look)) + 1) % LOOKS.length]));
