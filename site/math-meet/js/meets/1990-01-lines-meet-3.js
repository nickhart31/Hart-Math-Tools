// January 1990, Meet 3. Only its third round is in the PDFs. Meet 4 has a January 1990 paper too. See `older` in helpers.js.
import { raw, number, expression, pair, steps, q, older3 } from './helpers.js';

export default older3('1990-01-lines', 'January 1990', {
  angles: [
    q(raw`A regular hexagon is inscribed in a circle. Find the ratio of the length of a side of the hexagon to the length of the shorter arc intercepted by the side. State your answer as a fraction in terms of $\pi$.`, expression('3/π'), steps(
      'Find the side', raw`Lines from the center cut the hexagon into equilateral triangles, so a side is $r$.`,
      'Find the arc', raw`It is one sixth of the circle: $$\frac{2\pi r}{6} = \frac{\pi r}{3}$$`,
      'Divide', raw`$$r \div \frac{\pi r}{3} = \frac3\pi$$`)),
    q(raw`Find the number of sides of the regular polygon inscribed in a circle if each vertex angle is three times as large as each central angle determined by a side of the polygon.`, number('8', { units: ['sides'] }), steps(
      'Write both angles', raw`With $n$ sides, a vertex angle is $\frac{180(n - 2)}{n}$ and a central angle is $\frac{360}{n}$.`,
      'Solve', raw`$$180(n - 2) = 3(360)$$ $$n - 2 = 6$$ $$n = 8$$`)),
    q(raw`Given two equiangular polygons $P_1$ and $P_2$ with different numbers of sides: each angle of $P_1$ is $x$ degrees and each angle of $P_2$ is $kx$ degrees, where $k$ is an integer greater than 1. Find all the possible numbers of sides for $P_1$ and $P_2$. Give your answer as (sides of $P_1$, sides of $P_2$).`, pair('3', '6'), steps(
      'See how big x can be', raw`Every angle is less than 180°, so $kx < 180$. With $k$ at least 2, $x < 90$.`,
      'Find the first polygon', raw`Only an equiangular triangle has angles less than 90°, so $P_1$ has 3 sides and $x = 60$.`,
      'Find the second', raw`$60k < 180$ means $k = 2$, and the angle is 120°. That is a hexagon, with 6 sides.`)),
  ],
});
