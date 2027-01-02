// The colors around the board, picked in Settings and remembered. They are in css/looks.css.
const LOOKS = [
  { id: 'sky', label: 'Sky', colors: ['#9ec7ff', '#c0aeff', '#f2a5de'] }, { id: 'sunrise', label: 'Sunrise', colors: ['#ffd766', '#ffa794', '#ffa6ca'] },
  { id: 'garden', label: 'Garden', colors: ['#a9da8c', '#85d6be', '#f5d05a'] }, { id: 'gumdrop', label: 'Gumdrop', colors: ['#ff94a8', '#a0d97a', '#82cdf6'] },
];
const KEY = 'sw2-look';
const app = document.querySelector('.sw-app');
let look = null;
try { look = localStorage.getItem(KEY); } catch { /* private mode */ }
if (LOOKS.some((l) => l.id === look)) app.dataset.look = look;

const box = document.createElement('fieldset');
box.className = 'es-options sw-boards';
box.innerHTML = `<legend>Colors</legend><div class="es-chips">${LOOKS.map((l) => `<label class="es-chip"><input type="radio" name="sw-look" value="${l.id}"${l.id === app.dataset.look ? ' checked' : ''}> <i class="sw-look" aria-hidden="true">${l.colors.map((c) => `<u style="background:${c}"></u>`).join('')}</i> ${l.label}</label>`).join('')}</div>`;
document.getElementById('kind-options').before(box);
box.addEventListener('change', (e) => {
  app.dataset.look = e.target.value;
  try { localStorage.setItem(KEY, e.target.value); } catch { /* private mode: it stays until the page is closed */ }
});
