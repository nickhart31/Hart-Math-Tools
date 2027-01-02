// December 2004, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, steps, q, review, older3 } from './helpers.js';

export default older3('2004-12', 'December 2004', {
  probability: [
    q(raw`The Family Dollar Store has 5 goblin, 4 witch, and 6 Batman costumes left. If each of the 15 costumes has an equal chance of selling, what is the probability that the next costume will be a goblin or a Batman costume? Express it in simplest form.`, number('11/15'), steps(
      'Count', raw`$5 + 6 = 11$ of the 15 work: $$\tfrac{11}{15}$$`)),
    q(raw`From an ordinary deck of 52 playing cards, John is dealt three cards. What is the probability that the 3 cards that John has are all from the same suit? Express it in simplest form.`, number('22/425'), steps(
      'Match the first card', raw`After the first card, 12 of 51 match its suit, and then 11 of 50: $$\tfrac{12}{51} \cdot \tfrac{11}{50} = \tfrac{22}{425}$$`)),
    q(raw`From a set of 3 red, 4 white, and 5 blue balls, four are selected at random. Find the probability that of those chosen, none are red or none are white. Express it in simplest form.`, number('191/495'), steps(
      'Count all the picks', raw`$$\tbinom{12}{4} = 495$$`,
      'Count each kind', raw`No red: $\binom94 = 126$. No white: $\binom84 = 70$.`,
      'Take out the overlap', raw`No red and no white means 4 blue: $\binom54 = 5$. Those were counted twice: $$126 + 70 - 5 = 191$$`,
      'Divide', raw`$$\tfrac{191}{495}$$`),
    review('answer', raw`The key says $\frac{196}{495}$.`, raw`The answer is $\frac{191}{495}$.`, raw`The key adds 126 and 70. The 5 ways to pick 4 blue balls are in both numbers, so they get counted twice.`)),
  ],
  exponents: [
    q(raw`If $(a \cdot a^3)^6 = (a^2 \cdot a^4)^k$, find $k$.`, number('4'), steps(
      'Simplify both sides', raw`$$(a^4)^6 = (a^6)^k$$ $$24 = 6k$$ $$k = 4$$`)),
    q(raw`Express the following as a single radical in simplest form: $$\frac{\sqrt[3]9\sqrt[4]4}{\sqrt[6]{27}}$$`, expression('24^(1/6)', { show: '24^(1/6)', help: 'Type a sixth root as a power, like 7^(1/6).' }), steps(
      'Use powers', raw`$$\frac{3^{\frac23} \cdot 2^{\frac12}}{3^{\frac12}} = 3^{\frac16} \cdot 2^{\frac12}$$`,
      'Use sixth roots', raw`$2^{\frac12} = 2^{\frac36} = 8^{\frac16}$: $$\sqrt[6]{3 \cdot 8} = \sqrt[6]{24}$$`)),
    q(raw`Find all real values of $x$ such that: $$\sqrt{5x + 4} - \sqrt{3x - 11} = \sqrt{2x - 9}$$`, number('9'), steps(
      'Square both sides', raw`Write the two roots multiplied as $R$: $$8x - 7 - 2R = 2x - 9$$ $$R = 3x + 1$$`,
      'Square again', raw`$$(5x + 4)(3x - 11) = (3x + 1)^2$$ $$15x^2 - 43x - 44 = 9x^2 + 6x + 1$$ $$6x^2 - 49x - 45 = 0$$ $$(x - 9)(6x + 5) = 0$$`,
      'Check', raw`$-\frac56$ puts a negative number under a root. At 9: $7 - 4 = 3$ and $\sqrt9 = 3$.`)),
  ],
  angles: [
    q(raw`Triangle $ABC$ is equilateral. $m\angle PDQ = 90°$. Find the sum of $x$ and $y$.`, degrees('150'), steps(
      'Use quadrilateral APDQ', raw`Its angles are 60° at $A$, $180 - x$ at $P$, 90° at $D$ and $180 - y$ at $Q$: $$60 + 180 - x + 90 + 180 - y = 360$$`,
      'Solve', raw`$$510 - (x + y) = 360$$ $$x + y = 150$$`), { figure: 'o3-2004-3' }),
    q(raw`Squares are attached to the nonconsecutive sides of the regular hexagon $ABCDEF$ as shown in the figure. The figure begins to form 3 more regular polygons at vertices $P, A, B, Q$; $R, C, D, S$; and $T, E, F, U$. If $AB = 6$, find the sum of the perimeters of all the regular polygons, including the 3 to be formed.`, number('324'), steps(
      'Find the new polygons', raw`The angle at $A$ outside the hexagon and the square is $$360 - 120 - 90 = 150$$ A regular polygon with 150° angles has $360 \div 30 = 12$ sides.`,
      'Add the perimeters', raw`Hexagon: 36. Three squares: $3(24) = 72$. Three 12-sided polygons: $3(72) = 216$. $$36 + 72 + 216 = 324$$`), { figure: 'o3-2004-4' }),
    q(raw`Squares are attached to the nonconsecutive sides of the regular hexagon $ABCDEF$ as shown in the figure. If $AB = 6$, find the perimeter of the hexagon $PQRSTU$. Express it in simplest form.`, expression('36 + 18√3', { form: 'simplest' }), steps(
      'Find the short sides', raw`$QR$, $ST$ and $UP$ are sides of squares, so each is 6.`,
      'Find PQ', raw`The angle between $AP$ and $AB$ is $360 - 120 - 90 = 150$. So $P$ is past $A$, sideways, by $6\cos 30° = 3\sqrt3$. The same is true at $Q$: $$PQ = 6 + 2(3\sqrt3) = 6 + 6\sqrt3$$`,
      'Add', raw`$$3(6) + 3(6 + 6\sqrt3) = 36 + 18\sqrt3$$`), { figure: 'o3-2004-4' }),
  ],
  complex: [
    q(raw`Simplify completely: $$(3 + 2i)(3 - 2i) - (2 - 3i)(2 + 3i)$$`, number('0'), steps(
      'Multiply each pair', raw`$$(9 + 4) - (4 + 9) = 0$$`)),
    q(raw`Express $\frac{4 + 3i}{2 - i}$ as a complex number in simplest $a + bi$ form.`, complex('1 + 2i'), steps(
      'Multiply by the conjugate', raw`$$\frac{(4 + 3i)(2 + i)}{5} = \frac{5 + 10i}{5} = 1 + 2i$$`)),
    q(raw`$P$ is a complex number in the form $a + bi$, where $a$ and $b$ are integers. If $P(P + 1) = -19 + 77i$, find $P$.`, complex('5 + 7i', '-6 - 7i'), steps(
      'Match the i parts', raw`$P^2 + P$ has an $i$ part of $2ab + b$: $$b(2a + 1) = 77$$`,
      'Match the real parts', raw`$$a^2 + a - b^2 = -19$$`,
      'Try factors of 77', raw`$b = 7$ gives $2a + 1 = 11$, so $a = 5$: $25 + 5 - 49 = -19$. $b = -7$ gives $a = -6$: $36 - 6 - 49 = -19$. The others fail.`,
      'Write P', raw`$$5 + 7i \text{ or } -6 - 7i$$`)),
  ],
  percent: [
    q(raw`If 8 is 4% of $N$, and 10 is 20% of $M$, what percent of $M$ is $N$?`, number('400', { units: ['%', 'percent'], show: '400%' }), steps(
      'Find N and M', raw`$$N = 8 \div 0.04 = 200$$ $$M = 10 \div 0.2 = 50$$`,
      'Divide', raw`$$200 \div 50 = 4$$ That is 400%.`)),
    q(raw`Find the LCM of 21, 25, and 27.`, number('4725'), steps(
      'Factor', raw`$21 = 3 \cdot 7$, $25 = 5^2$, $27 = 3^3$`,
      'Use the highest powers', raw`$$27 \cdot 25 \cdot 7 = 4725$$`)),
    q(raw`How many pints of an antifreeze solution, which is 72% alcohol, should be mixed with 21 pints of an antifreeze solution that is 96% alcohol to make an antifreeze solution that will be 81% alcohol?`, number('35', { units: ['pints'] }), steps(
      'Write an equation', raw`$$72x + 96(21) = 81(x + 21)$$`,
      'Solve', raw`$$15(21) = 9x$$ $$x = 35$$`)),
  ],
});
