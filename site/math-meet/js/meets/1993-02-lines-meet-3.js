// February 1993, Meet 3. Only its third round is in the PDFs, and December 1993 has one too, so it shows under the topic. See `older` in helpers.js.
import { raw, number, degrees, steps, q, review, older3 } from './helpers.js';

export default older3('1993-02-lines', 'February 1993', {
  angles: [
    q(raw`Ted drew a large circle and labeled 39 distinct points on it. He then proceeded to connect pairs of these points in as many ways as he possibly could. He found that there were $39N$ ways. Find $N$.`, number('19'), steps(
      'Count the pairs', raw`$$\frac{39 \cdot 38}{2} = 39 \cdot 19$$`,
      'Compare', raw`$39N = 39 \cdot 19$, so $N = 19$.`),
    review('answer', raw`The key says 18.`, raw`The answer is 19.`, raw`18 counts only the diagonals of the 39-sided shape: $\frac{39 \cdot 36}{2} = 39 \cdot 18$. The problem counts every pair of points, and that adds the 39 pairs of neighbors.`)),
    q(raw`A pentagon is circumscribed about a circle with a diameter of 20. $P$, $Q$, $R$, $S$, and $T$ are points of tangency. $AS = 3$, $BS = 16$, $CQ = 6$, $DQ = 5$, and $PE = 4$. Find the area of the pentagon.`, number('340'), steps(
      'Find the perimeter', raw`The two tangents from a corner are equal, so each length is there twice: $$2(3 + 16 + 6 + 5 + 4) = 68$$`,
      'Cut it into triangles', raw`Lines from the center make 5 triangles. Each has a side of the pentagon as its base, and the radius, 10, as its height.`,
      'Find the area', raw`$$\tfrac12(10)(68) = 340$$`),
    { figure: 'o3-1993-02-4', ...review('wording', raw`The circle has a diameter of 20.`, raw`It is the same as the PDF, and the answer is the key's 340.`, raw`No pentagon fits all of these numbers. With these five tangent lengths, the circle's diameter has to be about 15.9. The method still gives 340. Confirm to keep it as it is.`) }),
    q(raw`If the number of sides of a regular polygon is increased by three, the number of degrees in each angle is increased by 20. Find the number of degrees in each angle of the new polygon.`, degrees('140'), steps(
      'Use exterior angles', raw`The exterior angle goes down by 20°: $$\frac{360}{n} - \frac{360}{n + 3} = 20$$`,
      'Solve', raw`$$1080 = 20n(n + 3)$$ $$n(n + 3) = 54$$ $$n = 6$$`,
      'Find the new angle', raw`The new polygon has 9 sides: $$180 - \tfrac{360}{9} = 140$$`)),
  ],
}, { topicOnly: true });
