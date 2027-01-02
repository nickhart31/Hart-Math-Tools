// February 1992, Meet 3. Only its third round is in the PDFs, and December 1992 has one too, so it shows under the topic. See `older` in helpers.js.
import { raw, number, expression, steps, q, review, older3 } from './helpers.js';

export default older3('1992-02-lines', 'February 1992', {
  angles: [
    q(raw`Find the length of the shortest diagonal of a regular hexagon with a perimeter of 110 ft. Express your answer to the nearest tenth of a foot.`, number('31.8', { units: ['ft', 'feet'] }), steps(
      'Find a side', raw`$$110 \div 6 = \tfrac{55}{3}$$`,
      'Find the short diagonal', raw`It joins the ends of two sides that meet at 120°, so it is $\sqrt3$ times a side: $$\tfrac{55}{3}\sqrt3 \approx 31.75$$ To the nearest tenth, that is 31.8.`),
    review('answer', raw`The key says 36.7 feet.`, raw`The answer is 31.8 feet.`, raw`36.7 is twice a side, which is the longest diagonal. The shortest one is $\sqrt3$ times a side.`)),
    q(raw`A regular octagon is formed by clipping the corners off a square that is 4 ft by 4 ft. Find the exact perimeter of the octagon, in feet.`, expression('32√2 - 32', { form: 'simplest', units: ['ft', 'feet'] }), steps(
      'Write a side of the square', raw`If a side of the octagon is $s$, each clipped corner has legs of $\frac{s}{\sqrt2}$: $$s + 2 \cdot \frac{s}{\sqrt2} = 4$$ $$s(1 + \sqrt2) = 4$$`,
      'Solve', raw`$$s = \frac{4}{1 + \sqrt2} = 4(\sqrt2 - 1)$$`,
      'Multiply by 8', raw`$$32\sqrt2 - 32$$`)),
    q(raw`If the number of sides of a regular polygon is increased by 4, the resulting regular polygon will have an interior angle that is 3 degrees more than the measure of an interior angle of the original polygon. How many sides does the original polygon have?`, number('20', { units: ['sides'] }), steps(
      'Use exterior angles', raw`The exterior angle goes down by 3°: $$\frac{360}{n} - \frac{360}{n + 4} = 3$$`,
      'Solve', raw`$$360(4) = 3n(n + 4)$$ $$n(n + 4) = 480$$ $$20 \cdot 24 = 480$$ So $n = 20$.`)),
  ],
}, { topicOnly: true });
