// The panel of derivative rules. The function rules are Calculus Steps' own, so the two always agree.
import { FUNCTION_TYPES, derivativeRule } from '../../calculus-steps/js/functions.js';

const X = '<i class="es-var">x</i>';
const frac = (top, bottom) => `<span class="es-frac"><span>${top}</span><span>${bottom}</span></span>`;
const card = (title, rows) => `<section class="v4-card" aria-label="${title}"><h2>${title}</h2><ul class="swc-rules">${rows.map(([rule, words = '']) => `<li><b>${rule}</b>${words && ` <span>${words}</span>`}</li>`).join('')}</ul></section>`;
const rows = (ids) => FUNCTION_TYPES.filter((t) => ids.includes(t.id)).map(({ id }) => { const r = derivativeRule(id); return [`${r.left.html} = ${r.right.html}`]; });

/** Fills the panel. */
export function fillRules(box) {
  box.innerHTML = card('Terms', [
    [`(${X}<sup><i>n</i></sup>)′ = <i>n</i>${X}<sup><i>n</i> − 1</sup>`, 'Power rule: bring the exponent down, then take 1 off it.'],
    ['(<i>c</i>)′ = 0', 'Constant rule: a number alone never changes.'],
    ['(<i>c</i> · <i>f</i>)′ = <i>c</i> · <i>f</i>′', 'A number in front stays there.'],
  ]) + card('Two pieces', [
    ['(<i>fg</i>)′ = <i>f</i>′<i>g</i> + <i>fg</i>′', 'Product rule'],
    [`(${frac('<i>f</i>', '<i>g</i>')})′ = ${frac('<i>f</i>′<i>g</i> − <i>fg</i>′', '<i>g</i><sup>2</sup>')}`, 'Quotient rule: the order on top matters.'],
  ]) + card('One inside the other', [
    ['(<i>f</i>(<i>u</i>))′ = <i>f</i>′(<i>u</i>) · <i>u</i>′', 'Chain rule: u is the inside. Differentiate the outside, then multiply by the derivative of the inside.'],
  ]) + card('Exponentials and logarithms', rows(['e', 'exp', 'ln', 'log'])) + card('Trig', rows(['sin', 'cos', 'tan', 'csc', 'sec', 'cot']))
    + card('Exponents', [[`${frac('1', `${X}<sup><i>n</i></sup>`)} = ${X}<sup>−<i>n</i></sup>`, 'An x on the bottom has a negative exponent on top.']])
    + card('Signs', [['(+)(+) = + &nbsp; (−)(−) = +', 'Same signs multiply to a positive.'], ['(+)(−) = − &nbsp; (−)(+) = −', 'Different signs multiply to a negative.']]);
}
