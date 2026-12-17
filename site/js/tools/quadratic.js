import { solveQuadratic, fmt } from '../lib/math.js';
import { wireTool, num } from '../ui.js';

const showRoot = ({ re, im }) => {
  if (im === 0) return fmt(re);
  const sign = im < 0 ? '−' : '+';
  return `${fmt(re)} ${sign} ${fmt(Math.abs(im))}i`;
};

wireTool('quadratic-form', (data) => {
  const { discriminant, roots } = solveQuadratic(num(data, 'a'), num(data, 'b'), num(data, 'c'));
  const items = roots.map((r, i) => `<li>x<sub>${i + 1}</sub> = ${showRoot(r)}</li>`).join('');
  const disc = discriminant === null ? 'Linear equation (a = 0).' : `Discriminant: ${fmt(discriminant)}`;
  return `${disc}<ul>${items}</ul>`;
});
