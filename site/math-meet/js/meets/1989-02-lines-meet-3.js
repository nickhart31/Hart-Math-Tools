// February 1989, Meet 3. Only its third round is in the PDFs, and December 1988 has one too, so it shows under the topic. See `older` in helpers.js.
import { raw, number, degrees, expression, steps, q, older3 } from './helpers.js';

export default older3('1989-02-lines', 'February 1989', {
  angles: [
    q(raw`Find the number of sides of a polygon given that each interior angle is $7\frac12$ times the exterior angle at the same vertex.`, number('17', { units: ['sides'] }), steps(
      'Find the exterior angle', raw`The two angles make a straight line: $$7.5e + e = 180$$ $$e = \frac{360}{17}$$`,
      'Divide', raw`The exterior angles add to 360°: $$360 \div \tfrac{360}{17} = 17$$`)),
    q(raw`Find the sum of these six angles, in degrees. $$\begin{aligned} &m\angle QAM + m\angle MBN \\ &+ m\angle NCO + m\angle ODE \\ &+ m\angle PED + m\angle PFQ \end{aligned}$$`, degrees('360'), steps(
      'Use the pentagon in the middle', raw`Call the angles inside pentagon $MNOPQ$ $m$, $n$, $o$, $p$ and $q$. They add to $3(180) = 540$.`,
      'Write the points with them', raw`Triangle $AQM$ has angles of $180 - q$ and $180 - m$, so $$\angle A = q + m - 180$$ In the same way: $$\angle B = m + n - 180$$ $$\angle C = n + o - 180$$ $$\angle F = p + q - 180$$`,
      'Write D and E', raw`In quadrilateral $PODE$ the angles at $P$ and $O$ are $180 - p$ and $180 - o$, so $$\angle D + \angle E = p + o$$`,
      'Add', raw`Each pentagon angle is counted twice: $$2(540) - 4(180) = 360$$`), { figure: 'o3-1989-02-4' }),
    q(raw`A regular octagon $ABCDEFGH$ has sides of 8. Two line segments are drawn from point $F$, one to point $A$ and the other to point $C$. Find the number of square units in the area of the quadrilateral $ABCF$.`, expression('64 + 64√2'), steps(
      'See the shapes', raw`$AF$ is at a right angle to $AB$. Put $A$ at $(0, 0)$ and $B$ at $(8, 0)$.`,
      'Find the points', raw`Each slanted side goes over $4\sqrt2$ and up $4\sqrt2$. So $C = (8 + 4\sqrt2, 4\sqrt2)$ and $F = (0, 8 + 8\sqrt2)$.`,
      'Split it along BF', raw`Right triangle $FAB$: $$\tfrac12(8)(8 + 8\sqrt2) = 32 + 32\sqrt2$$`,
      'Find triangle BCF', raw`$\angle BCF$ is a right angle too, because $BF$ is a diameter. $BF$ is shared, and $BC = 8$ matches $AB$, so this triangle is the same size. $$2(32 + 32\sqrt2) = 64 + 64\sqrt2$$`)),
  ],
}, { topicOnly: true });
