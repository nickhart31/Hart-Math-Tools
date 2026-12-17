import { primeFactors } from '../lib/math.js';
import { wireTool, int } from '../ui.js';

wireTool('prime-form', (data) => {
  const n = int(data, 'n');
  const factors = primeFactors(n);
  if (factors.length === 1 && factors[0][1] === 1) return `<strong>${n}</strong> is prime.`;
  const expr = factors.map(([p, e]) => (e > 1 ? `${p}<sup>${e}</sup>` : `${p}`)).join(' × ');
  return `${n} = <strong>${expr}</strong>`;
});
