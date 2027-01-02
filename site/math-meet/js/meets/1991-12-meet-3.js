// December 1991, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, steps, q, review, older3 } from './helpers.js';

export default older3('1991-12', 'December 1991', {
  probability: [
    q(raw`What is the probability that a 6-letter word chosen from the letters in the word “factoring” ends with “a” and begins with “f”? A word here is any order of 6 different letters.`, number('1/72'), steps(
      'Look at the two places', raw`The 9 letters are all different. The first letter is “f” 1 time in 9. Then the last letter is “a” 1 time in 8.`,
      'Multiply', raw`$$\tfrac19 \cdot \tfrac18 = \tfrac{1}{72}$$`)),
    q(raw`There are 12 people in a room. The number of permutations of $N$ of these people is 120 times the number of combinations of $N$ of these people. Find $N$.`, number('5'), steps(
      'Compare the two counts', raw`Each group of $N$ people can be put in order in $N!$ ways, so the permutations are $N!$ times the combinations.`,
      'Solve', raw`$$N! = 120 = 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1$$ $$N = 5$$`),
    review('answer', raw`The key says 7.`, raw`The answer is 5.`, raw`$5! = 120$, so $N = 5$: 95,040 permutations and 792 combinations. 7 people have the same number of combinations, 792, but their permutations are $7! = 5040$ times as many.`)),
    q(raw`Find all real values of $x$ such that the sum of the last four terms of $(x - 2)^5$ is 128.`, number('2'), steps(
      'Expand', raw`The last four terms are $$40x^3 - 80x^2 + 80x - 32$$`,
      'Set it equal to 128', raw`$$40x^3 - 80x^2 + 80x - 160 = 0$$ $$x^3 - 2x^2 + 2x - 4 = 0$$`,
      'Group and factor', raw`$$x^2(x - 2) + 2(x - 2) = 0$$ $$(x - 2)(x^2 + 2) = 0$$ $x^2 + 2$ is never 0, so $x = 2$.`)),
  ],
  exponents: [
    q(raw`Simplify, for $x \ne 0$: $$\frac{5x^0 - 1}{125^{\frac23}} \div \frac{(5x)^0 + 3}{(9^2 + 12^2)^{\frac12}}$$`, number('3/5'), steps(
      'Use x⁰ = 1', raw`The top of the first fraction is $5(1) - 1 = 4$. The top of the second is $1 + 3 = 4$.`,
      'Work out the bottoms', raw`$$125^{\frac23} = 5^2 = 25$$ $$\sqrt{81 + 144} = 15$$`,
      'Divide', raw`$$\tfrac{4}{25} \cdot \tfrac{15}{4} = \tfrac35$$`)),
    q(raw`Simplify: $$\sqrt{2\sqrt{63} + \frac{2}{8 + 3\sqrt7}}$$`, number('4'), steps(
      'Clear the root below', raw`$$\frac{2(8 - 3\sqrt7)}{64 - 63} = 16 - 6\sqrt7$$`,
      'Simplify the other root', raw`$$2\sqrt{63} = 2(3\sqrt7) = 6\sqrt7$$`,
      'Add and take the root', raw`$$\sqrt{6\sqrt7 + 16 - 6\sqrt7} = \sqrt{16} = 4$$`)),
    q(raw`Find the solution set within the real numbers for $x$ in the equation: $$\sqrt{x + 7} + \sqrt{3x - 2} = \frac{4x + 9}{\sqrt{3x - 2}}$$`, number('9'), steps(
      'Multiply by √(3x − 2)', raw`$$\sqrt{(x + 7)(3x - 2)} + 3x - 2 = 4x + 9$$ $$\sqrt{(x + 7)(3x - 2)} = x + 11$$`,
      'Square both sides', raw`$$3x^2 + 19x - 14 = x^2 + 22x + 121$$ $$2x^2 - 3x - 135 = 0$$ $$(x - 9)(2x + 15) = 0$$`,
      'Check', raw`$x = -7.5$ puts a negative number under the root. $x = 9$ gives $4 + 5 = 9$ and $\frac{45}{5} = 9$.`)),
  ],
  angles: [
    q(raw`Two consecutive angles of a quadrilateral are 62° and 83°. Find the angle $P$ made by the bisectors of the other two angles.`, degrees('72.5'), steps(
      'Find the other two angles together', raw`$$360 - 62 - 83 = 215$$`,
      'Use the triangle at the bottom', raw`The bisectors cut those angles in half, so two angles of the triangle add to $215 \div 2 = 107.5$: $$180 - 107.5 = 72.5$$`), { figure: 'o3-1991-3' }),
    q(raw`The shorter diagonal of a rhombus is $\frac34$ of the length of the other diagonal. If the perimeter of the rhombus is 60 cm, find the perimeter of the quadrilateral that joins the midpoints of the sides of the rhombus.`, number('42', { units: ['cm'] }), steps(
      'Find the diagonals', raw`A side is 15. Half the diagonals are $3k$ and $4k$, at a right angle, so $5k = 15$ and $k = 3$. The diagonals are 18 and 24.`,
      'Join the midpoints', raw`Each side of the new shape is half of a diagonal: two are 9 and two are 12. $$2(9) + 2(12) = 42$$`)),
    q(raw`In the figure, $AB = AC = CD = DE$ and $$m\angle E = \tfrac{1}{10}m\angle CDE$$ Find $m\angle BAF$.`, degrees('60'), steps(
      'Find angle E', raw`$CD = DE$, so $\angle DCE = \angle E$. Call each one $e$: $$10e + e + e = 180$$ $$e = 15$$`,
      'Work along the chain', raw`$\angle CDA$ is outside triangle $CDE$: $15 + 15 = 30$. $AC = CD$, so $\angle CAD = 30$ too.`,
      'Find angle B', raw`$\angle ACB$ is outside triangle $ACE$: $30 + 15 = 45$. $AB = AC$, so $\angle B = 45$.`,
      'Use triangle ABE', raw`$\angle BAF$ is outside it: $$45 + 15 = 60$$`), { figure: 'o3-1991-5' }),
  ],
  complex: [
    q(raw`Evaluate $x^3 - 2x - 4$, if $x = -1 + i$.`, number('0'), steps(
      'Find the cube', raw`$$(-1 + i)^2 = 1 - 2i - 1 = -2i$$ $$-2i(-1 + i) = 2i + 2$$`,
      'Put it together', raw`$$2 + 2i - 2(-1 + i) - 4 = 0$$`)),
    q(raw`Simplify and express your answer in $a + bi$ form: $$\frac{i^{18} - 3i^{11}}{5i^{100} + i^{53}}$$`, complex('-1/13 + 8i/13'), steps(
      'Shrink the powers', raw`Powers of $i$ repeat every 4: $i^{18} = i^2 = -1$, $i^{11} = i^3 = -i$, $i^{100} = 1$ and $i^{53} = i$. $$\frac{-1 + 3i}{5 + i}$$`,
      'Multiply by the conjugate', raw`$$\frac{(-1 + 3i)(5 - i)}{26} = \frac{-2 + 16i}{26}$$ $$-\frac{1}{13} + \frac{8}{13}i$$`)),
    q(raw`For what positive real values of $k$ will $(2 + ki)^3$ be a real number?`, expression('2√3', { form: 'simplest' }), steps(
      'Expand', raw`$$8 + 12ki - 6k^2 - k^3i$$`,
      'Make the i part 0', raw`$$12k - k^3 = 0$$ $$k(12 - k^2) = 0$$`,
      'Keep the positive one', raw`$$k = \sqrt{12} = 2\sqrt3$$`),
    review('answer', raw`The key says 0 and $\pm2\sqrt3$.`, raw`The answer is $2\sqrt3$.`, raw`The problem asks for positive values, and 0 and $-2\sqrt3$ aren't positive.`)),
  ],
});
