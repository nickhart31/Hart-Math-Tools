import { simplifyFraction, fmt } from '../lib/math.js';
import { wireTool, int } from '../ui.js';

wireTool('fraction-form', (data) => {
  const [n, d] = simplifyFraction(int(data, 'numerator'), int(data, 'denominator'));
  const reduced = d === 1 ? `${n}` : `${n}/${d}`;
  return `Simplified: <strong>${reduced}</strong><br>Decimal: ${fmt(n / d)}`;
});
