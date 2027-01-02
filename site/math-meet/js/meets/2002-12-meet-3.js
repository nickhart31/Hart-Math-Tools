// December 2002, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, complex, steps, q, older3 } from './helpers.js';

export default older3('2002-12', 'December 2002', {
  probability: [
    q(raw`Find the difference between the probability of randomly selecting a heart from a deck of 52 cards, and randomly selecting a face card from a deck of 52 cards. Express the answer as a fraction in lowest terms. (Face cards include jacks, queens, and kings only.)`, number('1/52'), steps(
      'Count each', raw`There are 13 hearts and 12 face cards: $$\tfrac{13}{52} - \tfrac{12}{52} = \tfrac{1}{52}$$`)),
    q(raw`A fair coin is tossed six times. The outcomes are recorded. What is the probability that the number of heads recorded was not the same as the number of tails recorded? Express your answer as a fraction in lowest terms.`, number('11/16'), steps(
      'Find the chance that they match', raw`That is 3 heads and 3 tails: $$\frac{\binom63}{2^6} = \frac{20}{64} = \frac{5}{16}$$`,
      'Subtract from 1', raw`$$1 - \tfrac{5}{16} = \tfrac{11}{16}$$`)),
    q(raw`A monkey is given a box which contains 3 squares, 3 triangles, and 3 circles. The monkey picks all nine figures out of the box, one at a time. What is the probability that the monkey picks them out by kinds? That is, all of one kind, then all of another kind and then finally all of the third kind. The kinds can be selected in any order.`, number('1/280'), steps(
      'Pick the first three', raw`The first can be anything. The next two must match it: $$\tfrac28 \cdot \tfrac17 = \tfrac{1}{28}$$`,
      'Pick the next three', raw`Again the first can be anything: $$\tfrac25 \cdot \tfrac14 = \tfrac{1}{10}$$`,
      'Multiply', raw`The last three always match: $$\tfrac{1}{28} \cdot \tfrac{1}{10} = \tfrac{1}{280}$$`)),
  ],
  exponents: [
    q(raw`Find $n$ in simplest form, if $n = \sqrt[3]{81} \cdot \sqrt[6]{81}$`, number('9'), steps(
      'Use base 3', raw`$$3^{\frac43} \cdot 3^{\frac46} = 3^2 = 9$$`)),
    q(raw`Find the smallest possible sum of $n + x + y$, if each is a natural number and $$\sqrt[3]{a^2b} \cdot \sqrt[4]{ab^2} = \sqrt[n]{a^xb^y}$$`, number('33'), steps(
      'Add the exponents', raw`For $a$: $\frac23 + \frac14 = \frac{11}{12}$. For $b$: $\frac13 + \frac24 = \frac{10}{12}$.`,
      'Read n, x and y', raw`The smallest bottom for both is 12: $$12 + 11 + 10 = 33$$`)),
    q(raw`Find all $x$, such that $x - 36 = 5\sqrt x$`, number('81'), steps(
      'Use u for the root', raw`$$u^2 - 5u - 36 = 0$$ $$(u - 9)(u + 4) = 0$$`,
      'Go back to x', raw`A root can't be $-4$, so $\sqrt x = 9$ and $x = 81$.`,
      'Check', raw`$$81 - 36 = 45 = 5(9)$$`)),
  ],
  angles: [
    q(raw`A regular polygon has 20 diagonals. Find the degree measure of one of its angles.`, degrees('135'), steps(
      'Find the sides', raw`$$\frac{n(n - 3)}{2} = 20$$ $$n(n - 3) = 40$$ $8 \cdot 5 = 40$, so $n = 8$.`,
      'Find the angle', raw`$$180 - \tfrac{360}{8} = 135$$`)),
    q(raw`In the figure, $AC = CD = BD$ and $m\angle BDC = 5m\angle ACD$. Find $m\angle ACB$.`, degrees('60'), steps(
      'Use the equal sides', raw`Let $\angle B = b$. $CD = BD$, so $\angle BCD = b$ and $\angle CDA = 2b$. $AC = CD$, so $\angle A = 2b$ too.`,
      'Use the 5', raw`$\angle ACD = 180 - 4b$ and $\angle BDC = 180 - 2b$: $$180 - 2b = 5(180 - 4b)$$ $$18b = 720$$ $$b = 40$$`,
      'Add the parts at C', raw`$$20 + 40 = 60$$`), { figure: 'o3-2002-4' }),
    q(raw`$ABCD$ is a trapezoid with $AB = BC = AD = \frac12DC$. $\overline{MQ} \perp \overline{DC}$, and $\overline{AC}$, $\overline{BD}$, and $\overline{MQ}$ meet at $F$. If $BD = 12$ units, find the measure of $MQ$.`, number('6'), steps(
      'See the shape', raw`It is half of a regular hexagon: three equal sides, and a base twice as long. So $\angle C = 60°$ and $\angle CBD = 90°$.`,
      'Find angle BDC', raw`In triangle $BCD$: $$180 - 90 - 60 = 30$$`,
      'Find the height', raw`$MQ$ is as tall as $B$ is above $DC$. In a 30-60-90 triangle with a long side of 12, the side across from 30° is half: $$12 \div 2 = 6$$`), { figure: 'o3-2002-5' }),
  ],
  complex: [
    q(raw`If $x = 3 - 2i$ and $y = 2 - 3i$, find the complex number $\frac xy$ in $a + bi$ form, where $a$ and $b$ are real numbers. Express it in simplest form.`, complex('12/13 + 5i/13'), steps(
      'Multiply by the conjugate', raw`$$\frac{(3 - 2i)(2 + 3i)}{4 + 9} = \frac{6 + 9i - 4i + 6}{13}$$`,
      'Simplify', raw`$$\frac{12}{13} + \frac{5}{13}i$$`)),
    q(raw`If $n = (3 + 3i)^4$, find the complex number $n$ in simplest $a + bi$ form.`, complex('-324'), steps(
      'Square it', raw`$$(3 + 3i)^2 = 9 + 18i - 9 = 18i$$`,
      'Square again', raw`$$(18i)^2 = -324$$`)),
    q(raw`The equation below has 4 complex roots. If one of these is $2 + i$, what are the other three? $$x^4 - 10x^3 + 42x^2 - 82x + 65 = 0$$`, { ...complex('2 - i', '3 + 2i', '3 - 2i'), show: '2 - i, 3 + 2i and 3 - 2i' }, steps(
      'Use the conjugate', raw`$2 - i$ is a root too. The pair adds to 4 and multiplies to 5: $$x^2 - 4x + 5$$`,
      'Divide it out', raw`$65 \div 5 = 13$ and $-10 + 4 = -6$: $$(x^2 - 4x + 5)(x^2 - 6x + 13)$$`,
      'Solve the rest', raw`$$x = \frac{6 \pm \sqrt{36 - 52}}{2} = 3 \pm 2i$$`)),
  ],
  percent: [
    q(raw`$\frac23$ is what percent of $\frac16$?`, number('400', { units: ['%', 'percent'], show: '400%' }), steps(
      'Divide', raw`$$\tfrac23 \div \tfrac16 = 4$$ That is 400%.`)),
    q(raw`212 (base 8) is what percent of 10220 (base 6)? Write your answer as a percent in base 10.`, number('10', { units: ['%', 'percent'], show: '10%' }), steps(
      'Change both to base 10', raw`$$2(64) + 8 + 2 = 138$$ $$1296 + 2(36) + 2(6) = 1380$$`,
      'Divide', raw`$$138 \div 1380 = 0.1$$ That is 10%.`)),
    q(raw`DollMart is selling a product at price $A$. Price $A$ was reduced by 20%, creating the new price $B$. Price $B$ was then increased to price $C$. Price $C$ represents a 10% reduction from price $A$. By what percent was price $B$ increased to reach price $C$?`, number('12.5', { units: ['%', 'percent'], show: '12.5%' }), steps(
      'Use A = 100', raw`Then $B = 80$ and $C = 90$.`,
      'Compare', raw`$$\tfrac{10}{80} = 0.125$$ That is 12.5%.`)),
  ],
});
