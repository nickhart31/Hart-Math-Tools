// December 2010, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, all, steps, q, older3 } from './helpers.js';

export default older3('2010-12', 'December 2010', {
  probability: [
    q(raw`Of all the natural numbers less than 50, what is the probability of randomly selecting a number that contains only one “2”?`, number('13/49'), steps(
      'Count the numbers', raw`2 in the ones place: 2, 12, 32, 42. 2 in the tens place: 20 to 29, but not 22. That is $4 + 9 = 13$.`,
      'Divide', raw`There are 49 numbers: $$\tfrac{13}{49}$$`)),
    q(raw`There are 3 green socks, 4 brown socks and 2 white socks in a drawer. What is the probability of selecting socks of three different colors, if you take three socks out of the drawer at once?`, number('2/7'), steps(
      'Count the ones that work', raw`$$3 \cdot 4 \cdot 2 = 24$$`,
      'Divide', raw`$\binom93 = 84$: $$\tfrac{24}{84} = \tfrac27$$`)),
    q(raw`Two people, A and B, are selected at random. Find the probability the first letter in A's first name is a letter that appears in the alphabet before the first letter in B's first name. Assume an equal number of names begin with each of the 26 letters in the alphabet.`, number('25/52'), steps(
      'Find the chance that they differ', raw`$$1 - \tfrac{1}{26} = \tfrac{25}{26}$$`,
      'Take half', raw`When they differ, each one is first half the time: $$\tfrac12 \cdot \tfrac{25}{26} = \tfrac{25}{52}$$`)),
  ],
  exponents: [
    q(raw`Simplify: $\sqrt[3]{3672}$`, expression('6*17^(1/3)', { show: '6∛17', help: 'Type a cube root as ∛17 or cbrt(17).' }), steps(
      'Factor', raw`$$3672 = 216 \cdot 17$$`,
      'Take the cube root', raw`$$\sqrt[3]{216} \cdot \sqrt[3]{17} = 6\sqrt[3]{17}$$`)),
    q(raw`Find all values of $x$ such that $$\frac{\sqrt{x + 12}}{\sqrt{x + 4}} = \frac{\sqrt{33 - x}}{\sqrt{x + 7}}$$`, all('-3', '8'), steps(
      'Square and cross-multiply', raw`$$(x + 12)(x + 7) = (33 - x)(x + 4)$$ $$x^2 + 19x + 84 = -x^2 + 29x + 132$$`,
      'Solve', raw`$$2x^2 - 10x - 48 = 0$$ $$(x - 8)(x + 3) = 0$$`,
      'Check', raw`At 8: $\sqrt{\frac{20}{12}} = \sqrt{\frac{25}{15}}$. At $-3$: $\frac31 = \frac62$. Both work.`)),
    q(raw`If $4^x - 4^{x - 1} = 24$, find the exact value of $(2x)^x$.`, expression('25√5', { form: 'simplest' }), steps(
      'Factor', raw`$$4^x\left(1 - \tfrac14\right) = 24$$ $$4^x = 32$$`,
      'Use base 2', raw`$$2x = 5$$ $$x = \tfrac52$$`,
      'Put it in', raw`$$5^{\frac52} = 5^2\sqrt5 = 25\sqrt5$$`)),
  ],
  angles: [
    q(raw`In the figure, line $l$ is parallel to ray $m$, line $n$ is parallel to line $p$, and ray $m$ is perpendicular to ray $q$. Find $x$ in terms of $a$.`, expression('90 - a', { units: ['°', 'degrees'] }), steps(
      'Carry the angle a over', raw`$l \parallel m$ and $n \parallel p$. So if ray $m$ is extended down to line $p$, it makes an angle of $a$ with $p$.`,
      'Use the right triangle', raw`$m$, $q$ and $p$ make a triangle with a right angle. Its other angles are $a$ and $x$: $$x = 90 - a$$`), { figure: 'o3-2010-3' }),
    q(raw`A polygon has 135 diagonals. Find the sum of its interior angles.`, degrees('2880'), steps(
      'Find the sides', raw`$$\frac{n(n - 3)}{2} = 135$$ $$n(n - 3) = 270$$ $18 \cdot 15 = 270$, so $n = 18$.`,
      'Add the angles', raw`$$180(16) = 2880$$`)),
    q(raw`Triangle $ABC$ is isosceles. $Q$ is the centroid of the triangle. $AC = AB = 2BC$. $BC = 8$. Find the unit length of $\overline{BD}$ in simplest form.`, expression('4√6', { form: 'simplest' }), steps(
      'Put it on a grid', raw`$BD$ is a median, so $D$ is the middle of $AC$. Let $B = (0, 0)$ and $C = (8, 0)$. $A$ is above $(4, 0)$, and its height is $\sqrt{256 - 16} = \sqrt{240}$.`,
      'Find D', raw`$$D = \left(6, \tfrac{\sqrt{240}}{2}\right)$$`,
      'Find BD', raw`$$\sqrt{36 + 60} = \sqrt{96} = 4\sqrt6$$`), { figure: 'o3-2010-5' }),
  ],
  complex: [
    q(raw`If $x = 3 - 2i$, and $y = 4 - i$, find the product of $x$ and $y$.`, complex('10 - 11i'), steps(
      'Multiply', raw`$$12 - 3i - 8i + 2i^2 = 10 - 11i$$`)),
    q(raw`Find the solutions for $x^2 + 2x = -6$.`, complex('-1 + √5i', '-1 - √5i'), steps(
      'Complete the square', raw`$$x^2 + 2x + 1 = -5$$ $$(x + 1)^2 = -5$$`,
      'Solve', raw`$$x = -1 \pm \sqrt5i$$`)),
    q(raw`If $\sqrt{-16 - 30i} = a + bi$, where $a$ and $b$ are real numbers, find the value of $(a + b)^2$.`, number('4'), steps(
      'Square both sides', raw`$$a^2 - b^2 = -16 \qquad 2ab = -30$$`,
      'Use the sizes', raw`$a^2 + b^2$ is the size of $-16 - 30i$: $$\sqrt{256 + 900} = 34$$`,
      'Put them together', raw`$$(a + b)^2 = a^2 + b^2 + 2ab = 34 - 30 = 4$$`)),
  ],
  percent: [
    q(raw`The Oldies Club has 27 men. 62.5% of the group is female. How many folks belong to the club altogether?`, number('72', { units: ['folks', 'people'] }), steps(
      'Find the percent of men', raw`$$100 - 62.5 = 37.5$$`,
      'Divide', raw`$$27 \div 0.375 = 72$$`)),
    q(raw`How many natural numbers divide the number 3000 evenly?`, number('32'), steps(
      'Factor', raw`$$3000 = 2^3 \cdot 3 \cdot 5^3$$`,
      'Add 1 to each exponent and multiply', raw`$$4 \cdot 2 \cdot 4 = 32$$`)),
    q(raw`A merchant has an item originally priced at $p$. Wanting to make more profit, he raised the price by 25%. Later the store had a store-wide reduction sale of 25%. The item sold well, so he decided to make more profit on the item and raised the price 25% again. Later the store had another store-wide reduction sale of 25%. After all four price adjustments, the price of the item is \$56.25. Find $p$.`, number('64', { units: ['dollars'], show: '$64' }), steps(
      'Multiply the changes', raw`$$1.25(0.75) = \tfrac{15}{16}$$ That happens twice: $\frac{225}{256}$.`,
      'Divide', raw`$$56.25 \cdot \tfrac{256}{225} = 64$$`)),
  ],
});
