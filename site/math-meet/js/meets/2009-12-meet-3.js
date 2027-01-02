// December 2009, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, steps, q, older3 } from './helpers.js';

export default older3('2009-12', 'December 2009', {
  probability: [
    q(raw`A six-sided die has been altered so that the side that had been a single dot is now a blank zero-valued face. Another die has been altered to show a zero-valued face instead of the face with four dots. What is the probability that a sum of 7 is rolled when the two dice are thrown?`, number('1/9'), steps(
      'List the faces', raw`First die: 0, 2, 3, 4, 5, 6. Second die: 1, 2, 3, 0, 5, 6.`,
      'Find the 7s', raw`2 and 5, 4 and 3, 5 and 2, 6 and 1. That is 4 of the 36 results: $$\tfrac{4}{36} = \tfrac19$$`)),
    q(raw`Megan is throwing a die and wants to get all six different outcomes. What is the probability, expressed as a fraction in lowest terms, that she succeeds in her first six rolls?`, number('5/324'), steps(
      'Count the orders', raw`All six numbers can come in $6! = 720$ orders.`,
      'Divide', raw`$$\tfrac{720}{6^6} = \tfrac{720}{46656} = \tfrac{5}{324}$$`)),
    q(raw`Bob and Betty are playing a game in which either player is equally likely to win any given point. Bob currently has four points and Betty has three points. If the first to get 7 points wins, what is the probability that Bob wins the game?`, number('21/32'), steps(
      'Pretend they play 6 more points', raw`Bob needs 3 and Betty needs 4. In 6 points, exactly one of them gets there.`,
      'Count the ways Bob gets 3 or more', raw`$$20 + 15 + 6 + 1 = 42$$`,
      'Divide', raw`$$\tfrac{42}{64} = \tfrac{21}{32}$$`)),
  ],
  exponents: [
    q(raw`Solve the following for $x$: $\sqrt[3]{432} = x\sqrt[3]2$`, number('6'), steps(
      'Divide', raw`$$x = \sqrt[3]{216} = 6$$`)),
    q(raw`Simplify: $$\left(\frac{3^0 \cdot 2^{-2} \cdot 5^3}{3 \cdot 5 \cdot 12}\right)^{\frac12}$$`, number('5/12'), steps(
      'Simplify inside', raw`The top is $\frac{125}{4}$ and the bottom is 180: $$\frac{125}{720} = \frac{25}{144}$$`,
      'Take the root', raw`$$\tfrac{5}{12}$$`)),
    q(raw`Express the following in simplest form, with no roots on the bottom: $$\frac{1 + \sqrt[4]2}{1 - \sqrt[4]2}$$`, expression('-3 - 2√2 - 2*2^(1/4) - 2*8^(1/4)', { show: '-3 - 2√2 - 2∜2 - 2∜8', help: 'Type a fourth root as a power, like 7^(1/4).' }), steps(
      'Use r for the fourth root', raw`Let $r = \sqrt[4]2$, so $r^2 = \sqrt2$. Multiply by $1 + r$: $$\frac{(1 + r)^2}{1 - r^2} = \frac{1 + 2r + \sqrt2}{1 - \sqrt2}$$`,
      'Clear the last root', raw`Multiply by $1 + \sqrt2$. The bottom is $1 - 2 = -1$: $$-(1 + \sqrt2)(1 + \sqrt2 + 2r)$$`,
      'Multiply it out', raw`$r\sqrt2 = r^3 = \sqrt[4]8$: $$-3 - 2\sqrt2 - 2\sqrt[4]2 - 2\sqrt[4]8$$`)),
  ],
  angles: [
    q(raw`In the triangle below, $AB = CB$ and $\overline{AC} \cong \overline{AD} \cong \overline{BD}$. Determine the measure of angle $ABC$.`, degrees('36'), steps(
      'Use the equal sides', raw`Let $\angle B = b$. $AD = BD$, so $\angle BAD = b$ and $\angle ADC = 2b$. $AC = AD$, so $\angle C = 2b$.`,
      'Use the big triangle', raw`$AB = CB$, so $\angle BAC = \angle C = 2b$: $$b + 2b + 2b = 180$$ $$b = 36$$`), { figure: 'o3-2009-3' }),
    q(raw`Let's define a new kind of exterior angle and call it the “outer angle.” The quickest way to define the outer angle is visually. The outer angles are drawn in the quadrilateral below. What is the sum of the outer angles of a convex or concave polygon of $n$ sides, in degrees?`, expression('180n + 360', { units: ['°', 'degrees'] }), steps(
      'Look at one corner', raw`The outer angle and the inside angle make a full turn, 360°. For $n$ corners, that is $360n$.`,
      'Take out the inside angles', raw`$$360n - 180(n - 2) = 180n + 360$$`), { figure: 'o3-2009-4' }),
    q(raw`The lengths of the sides in parallelogram $ABCD$ are 5 and 6, and $0° < m\angle DAB < 90°$. If diagonal $AC = w$ and diagonal $BD = z$, find the value of $w^2 + z^2$.`, number('122'), steps(
      'Use heights', raw`Let $D$ be $a$ across from $A$ and $h$ up, so $a^2 + h^2 = 25$. Then $$w^2 = (6 + a)^2 + h^2$$ $$z^2 = (6 - a)^2 + h^2$$`,
      'Add', raw`The $12a$ parts cancel: $$2(36) + 2(a^2 + h^2) = 72 + 50 = 122$$`), { figure: 'o3-2009-5' }),
  ],
  complex: [
    q(raw`For what value of $k$ is $x - i$ a factor of $x^2 - 6x + k$?`, complex('1 + 6i'), steps(
      'Put in x = i', raw`It must give 0: $$-1 - 6i + k = 0$$ $$k = 1 + 6i$$`)),
    q(raw`Solve over the set of complex numbers: $$3z + iz + 4 - i = 2i$$`, complex('-9/10 + 13i/10'), steps(
      'Get z alone', raw`$$(3 + i)z = -4 + 3i$$`,
      'Divide', raw`$$\frac{(-4 + 3i)(3 - i)}{10} = \frac{-9 + 13i}{10}$$ $$-\frac{9}{10} + \frac{13}{10}i$$`)),
    q(raw`The square of a complex number $a + bi$, where $a$ and $b$ are real numbers and $i$ is $\sqrt{-1}$, is $2i$. What complex numbers satisfy this?`, { ...complex('1 + i', '-1 - i'), show: '1 + i and -1 - i' }, steps(
      'Match the parts', raw`$$a^2 - b^2 = 0$$ $$2ab = 2$$`,
      'Solve', raw`$ab = 1$ and $a^2 = b^2$, so $a$ and $b$ are both 1 or both $-1$: $$1 + i \text{ and } -1 - i$$`)),
  ],
  percent: [
    q(raw`Increasing $x$ by $y$ percent gives 12. Decreasing $x$ by $y$ percent gives 8. Find $x$.`, number('10'), steps(
      'Find the middle', raw`The two changes are the same size, so $x$ is halfway between 8 and 12: $$x = 10$$`)),
    q(raw`The Smiths press carrots by hand to make carrot juice. 25% of the juice is extracted from the first pressing. Each subsequent pressing extracts 25% of the remaining juice from the carrots. What is the least number of times that the carrots need to be pressed to extract at least $66\frac23$% of the juice?`, number('4', { units: ['times'] }), steps(
      'Look at what is left', raw`Each pressing leaves 75%. At most $\frac13$ can be left.`,
      'Multiply', raw`$0.75^3 \approx 0.42$ is too much. $0.75^4 \approx 0.32$ is less than $\frac13$, so 4 times is enough.`)),
    q(raw`Darren bought supplies for a pumpkin-carving contest, but the receipt went through the wash with his clothes. All that could be read was “72 pumpkins \$▢67.9▢”. The first and last digits of the total cost were unreadable. Assuming that all pumpkins were the same price, what is the price of a single pumpkin, assuming no quantity discount and no tax was added?`, number('5.11', { units: ['dollars'], show: '$5.11' }), steps(
      'Use 8', raw`The cost in cents is a multiple of 72, so of 8 and 9. The last three digits, 79▢, must be a multiple of 8: 792.`,
      'Use 9', raw`The digits of ▢6792 must add to a multiple of 9: $6 + 7 + 9 + 2 = 24$, so the first digit is 3.`,
      'Divide', raw`$$367.92 \div 72 = 5.11$$`)),
  ],
});
