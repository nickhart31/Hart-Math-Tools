// State Meet 2009. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, interval, pair, matrix, all, steps, review, p, s, state } from './helpers.js';

const sumAndDifference = (sum) => raw`The sum of two numbers is ${sum}. Their difference is 5. What is their product?`;
const sumSteps = (sum) => steps(
  'Find the numbers', raw`Add the two equations: $2x = ${sum + 5}$. So they are ${(sum + 5) / 2} and ${(sum - 5) / 2}.`,
  'Multiply', raw`$$${(sum + 5) / 2}(${(sum - 5) / 2}) = ${(sum * sum - 25) / 4}$$`);
const ages = (ask) => raw`Peter is 13 years older than Mary. In 19 years Mary will be $\frac34$ as old as Peter. ${ask}`;
const ageSteps = (...last) => steps(
  'Write an equation', raw`Mary is $m$ and Peter is $m + 13$. In 19 years: $$m + 19 = \tfrac34(m + 32)$$`,
  'Solve', raw`$$4m + 76 = 3m + 96$$ $$m = 20$$`, ...last);
const close = (which) => raw`Find the ${which} integer that satisfies $|3x - 5| < x$.`;
const closeSteps = steps(
  'Write two inequalities', raw`$3x - 5$ must be between $-x$ and $x$.`,
  'Solve each one', raw`$$3x - 5 > -x$$ $$x > 1\tfrac14$$ $$3x - 5 < x$$ $$x < 2\tfrac12$$`,
  'Find the integer', raw`The only integer between them is **2**.`);
const evens = (which) => raw`The sum of three consecutive even integers is 66. Find the ${which} of the three.`;
const evenSteps = (which, answer) => steps(
  'Find the middle one', raw`It is the average: $$66 \div 3 = 22$$`,
  `Find the ${which}`, raw`They are 20, 22 and 24, so it is **${answer}**.`);
const circleRatio = (r) => raw`The radius of a circle is ${r}. Find the ratio of the area to the circumference.`;
const circleSteps = (r) => steps(
  'Find each one', raw`The area is $${r * r}\pi$ and the circumference is $${2 * r}\pi$.`,
  'Divide', raw`$$\frac{${r * r}\pi}{${2 * r}\pi} = ${r / 2}$$`);
const cubic = (which) => raw`Find the ${which} value of $m$ for which $m^3 + 3m^2 - m - 3 = 0$.`;
const cubicSteps = (which, answer) => steps(
  'Factor in groups', raw`$$m^2(m + 3) - (m + 3) = 0$$ $$(m^2 - 1)(m + 3) = 0$$`,
  `Pick the ${which}`, raw`$m$ is 1, $-1$ or $-3$, so the ${which} is **${answer}**.`);
const cosine = (range) => raw`Find the largest value for $\theta$ in degrees, where $${range}$ and $$2\cos^2\theta - \cos\theta - 1 = 0$$`;
const cosineSteps = (last) => steps(
  'Factor', raw`$$(2\cos\theta + 1)(\cos\theta - 1) = 0$$ $$\cos\theta = -\tfrac12 \text{ or } 1$$`,
  'Find the angle', last);

export default state(2009, {
  individual: [
    [
      p('statistics', raw`Find the sum of the mean, median and mode for: $$3, 5, -2, 18, 6, 2, 3$$`, number('11'), steps(
        'Put them in order', raw`$$-2, 2, 3, 3, 5, 6, 18$$`,
        'Find each one', raw`The mean is $35 \div 7 = 5$. The median is the middle one, 3. The mode is 3.`,
        'Add', raw`$$5 + 3 + 3 = 11$$`)),
      p('matrices', raw`Find $x + y + z$ if: $$x + y - z = 8$$ $$x - y - 2z = 0$$ $$2x + y + z = 12$$`, number('8'), steps(
        'Get rid of y', raw`Add the first two: $$2x - 3z = 8$$ Subtract the first from the third: $$x + 2z = 4$$`,
        'Solve', raw`Double the last one and subtract: $-7z = 0$. So $z = 0$, $x = 4$ and $y = 4$.`,
        'Add', raw`$$4 + 4 + 0 = 8$$`)),
      p('complex', raw`If $$\frac{-1 + 3i}{-2 + i} \div \frac{-1 + i}{1 + i} = a + bi$$ find $a + b$.`, number('-2'), steps(
        'Simplify the first fraction', raw`Multiply the top and bottom by $-2 - i$: $$\frac{2 + i - 6i + 3}{5} = 1 - i$$`,
        'Simplify the second fraction', raw`Multiply the top and bottom by $1 - i$: $$\frac{-1 + i + i + 1}{2} = i$$`,
        'Divide', raw`$$\frac{1 - i}{i} \cdot \frac{-i}{-i} = \frac{-i + i^2}{1}$$ $$= -1 - i$$`,
        'Add', raw`$$-1 + (-1) = -2$$`)),
    ],
    [
      p('angles', raw`In $\triangle ABC$, $C$ is the complement of $\frac12B$ and $A + C + 20 = B$. Find the degree measure of angle $A$.`, number('40', { units: ['degrees', '°'] }), steps(
        'Find B', raw`$A + C = B - 20$, and all three add to 180: $$2B - 20 = 180$$ $$B = 100$$`,
        'Find C', raw`$$C = 90 - 50 = 40$$`,
        'Find A', raw`$$A = 180 - 100 - 40 = 40$$`)),
      p('coordinate', raw`Find the distance from $(3, -1)$ to the line $3x - 4y = 12$ in simplest form.`, number('1/5'), steps(
        'Use the distance rule', raw`Put the point in $\frac{|ax + by - c|}{\sqrt{a^2 + b^2}}$: $$\frac{|3(3) - 4(-1) - 12|}{\sqrt{9 + 16}}$$`,
        'Simplify', raw`$$\frac{|13 - 12|}{5} = \frac15$$`)),
      p('conics', raw`Find the area in terms of $\pi$ of the ellipse $$4x^2 + y^2 - 8x - 4y = 28$$`, expression('18π'), steps(
        'Complete the squares', raw`$$4(x - 1)^2 + (y - 2)^2$$ $$= 28 + 4 + 4 = 36$$`,
        'Divide by 36', raw`$$\frac{(x - 1)^2}{9} + \frac{(y - 2)^2}{36} = 1$$`,
        'Find the area', raw`The half-lengths are 3 and 6: $$\pi(3)(6) = 18\pi$$`)),
    ],
    [
      p('percent', raw`The volume of a rectangular solid $A$ is 20 cm³. If each of the dimensions is increased by 20% to form rectangular solid $B$, determine the volume of $B$. Express your answer as a decimal.`, number('34.56', { units: ['cm^3', 'cubic cm', 'cubic centimeters'] }), steps(
        'Find the change in volume', raw`Each of the 3 dimensions is 1.2 times as long: $$1.2^3 = 1.728$$`,
        'Multiply', raw`$$20(1.728) = 34.56$$`)),
      p('exponents', raw`If $8^{1/2} \cdot 4^{1/3} = \sqrt[a]{b^c}$ where $a$ and $c$ are relatively prime integers, and $b$ is a prime number, find the sum $a + b + c$.`, number('21'), steps(
        'Use powers of 2', raw`$$2^{3/2} \cdot 2^{2/3} = 2^{9/6 + 4/6} = 2^{13/6}$$`,
        'Write it as a root', raw`$$\sqrt[6]{2^{13}}$$`,
        'Add', raw`$$6 + 2 + 13 = 21$$`)),
      p('similarity', raw`$ABCD$ is a rectangle with $AB = 2BC$. $\overline{BE} \perp \overline{AC}$. Find the ratio of the area of $\triangle BEC$ to the area of quadrilateral $ABCD$.`, { type: 'ratio', value: '1:10', show: '1/10' }, steps(
        'Find similar triangles', raw`$\triangle AEB$ and $\triangle BEC$ both have a right angle at $E$ and are similar to $\triangle ABC$. Their longest sides are $AB$ and $BC$, in the ratio $2 : 1$.`,
        'Compare their areas', raw`The ratio of areas is $2^2 : 1^2 = 4 : 1$. So $BEC$ is 1 of 5 equal parts of $\triangle ABC$.`,
        'Use the rectangle', raw`$\triangle ABC$ is half of it: $$\tfrac15 \cdot \tfrac12 = \tfrac{1}{10}$$`), { figure: 's-2009-rectangle' }),
    ],
    [
      p('areas', raw`Each of the sides of a regular hexagon is 6. Find its area.`, expression('54√3', { form: 'simplest' }), steps(
        'Cut it up', raw`It is 6 equilateral triangles with sides of 6.`,
        'Find the area of one', raw`The height is $3\sqrt3$: $$\tfrac12(6)(3\sqrt3) = 9\sqrt3$$`,
        'Multiply', raw`$$6(9\sqrt3) = 54\sqrt3$$`)),
      p('counting', raw`How many distinguishable rearrangements of the letters of the word "gagegele" are possible if all the words begin with the letter "e"?`, number('420'), steps(
        'Put an e first', raw`7 letters are left: 3 g's, 2 e's, 1 a and 1 l.`,
        'Divide out the repeats', raw`$$\frac{7!}{3! \cdot 2!} = \frac{5040}{12} = 420$$`)),
      p('probability', raw`There are 10 DVDs in a case. Mike reads the front of the case and realizes that 3 of the DVDs are ones he likes. If he selects 4 at random, what is the probability that he gets exactly two of the ones he likes?`, number('3/10'), steps(
        'Count all the ways', raw`$$\binom{10}{4} = 210$$`,
        'Count the ways with exactly two', raw`Choose 2 of the 3 he likes and 2 of the other 7: $$\binom32\binom72 = 3(21) = 63$$`,
        'Divide', raw`$$\tfrac{63}{210} = \tfrac{3}{10}$$`)),
    ],
    [
      p('inequalities', raw`Find the values of $x$, such that $\frac32x - \frac12x^2 < 1$.`, interval('x < 1 or x > 2'), steps(
        'Move everything to one side', raw`Multiply by $-2$, which turns the sign around: $$x^2 - 3x > -2$$ $$x^2 - 3x + 2 > 0$$`,
        'Factor', raw`$$(x - 1)(x - 2) > 0$$`,
        'Find where it is true', raw`Both parts are negative when $x < 1$. Both are positive when $x > 2$.`)),
      p('coordinate', raw`Quadrilateral $ABCD$ has vertices $A(0, 0)$, $B(1, 1)$, $C(3, 1)$ and $D(4, 0)$. Find $k$ so that $y = x + k$ divides $ABCD$ into two equal areas.`, number('-3/2'), steps(
        'Find the whole area', raw`It is a trapezoid with parallel sides 4 and 2 and height 1: $$\tfrac12(1)(4 + 2) = 3$$`,
        'Look at the line', raw`It has a slope of 1, the same as $AB$. So the left part is a parallelogram with height 1.`,
        'Find its base', raw`Its area is 1.5, so its base is 1.5. The line crosses the $x$-axis at $(1.5, 0)$.`,
        'Find k', raw`$$0 = 1.5 + k$$ $$k = -1.5$$`),
      review('answer', raw`The worked solution ends with $k = 1\frac12$. The answer sheet has $-\frac32$.`, raw`The answer is $-\frac32$.`, raw`The line crosses the $x$-axis at 1.5, so $0 = 1.5 + k$ and $k$ is negative. The answer sheet is right.`)),
      p('polynomials', raw`Find the leading coefficient of a cubic function, with decreasing powers of the variable, that has zeroes of $\frac12$, 2 and 3, and has a $y$-intercept of 10.`, number('-10/3'), steps(
        'Write the function', raw`$$f(x) = c\left(x - \tfrac12\right)(x - 2)(x - 3)$$`,
        'Use the y-intercept', raw`Put in $x = 0$: $$c\left(-\tfrac12\right)(-2)(-3) = 10$$ $$-3c = 10$$ $$c = -\tfrac{10}{3}$$`)),
    ],
    [
      p('sequences', raw`Evaluate $\displaystyle\sum_{k=3}^{5} \frac{k}{k + 2}$. Express it in the form $\frac ab$ in simplest form.`, number('208/105'), steps(
        'Write the terms', raw`$$\tfrac35 + \tfrac46 + \tfrac57$$`,
        'Use one denominator', raw`$\frac46 = \frac23$, so the LCD is 105: $$\tfrac{63}{105} + \tfrac{70}{105} + \tfrac{75}{105} = \tfrac{208}{105}$$`)),
      p('sequences', raw`The first 4 terms of an arithmetic sequence are 2, 5, 8, and 11. Which term is 242?`, number('81', { units: ['st', 'st term'] }), steps(
        'Count the steps', raw`Each step is 3: $$\frac{242 - 2}{3} = 80$$`,
        'Find the term', raw`The first term has 0 steps, so add 1: $$80 + 1 = 81$$`)),
      p('inequalities', raw`Let $x$, $y$ and $z$ be three positive real numbers whose sum is 1. If no one of these numbers is more than twice any other, then find the minimum value for the product $xyz$.`, number('1/32'), steps(
        'Think about the product', raw`When a sum stays the same, moving two numbers farther apart makes their product smaller. So push them apart until the largest is twice the smallest.`,
        'Find the two end cases', raw`The middle number can be pushed down to the smallest: $$\tfrac12, \tfrac14, \tfrac14$$ Or up to the largest: $$\tfrac25, \tfrac25, \tfrac15$$`,
        'Compare the products', raw`$$\tfrac12 \cdot \tfrac14 \cdot \tfrac14 = \tfrac{1}{32} = 0.03125$$ $$\tfrac25 \cdot \tfrac25 \cdot \tfrac15 = \tfrac{4}{125} = 0.032$$ The smaller one is $\frac{1}{32}$.`)),
    ],
  ],
  relays: [
    [
      s('inequalities', close('smallest'), '2', 'A^2 - 2A + 3', '4 - 4 + 3', '3', closeSteps),
      s('literal', evens('largest'), '24', 'B - X - 2', '24 - 3 - 2', '19', evenSteps('largest', 24)),
      s('circles', circleRatio(4), '2', 'CX', '2(19)', '38', circleSteps(4)),
      s('algebraic-fractions', raw`Find the largest value of $x$ such that $$\frac{1}{x - 1} - \frac{x - 2}{5} = 1$$`, '2', raw`\frac XD`, raw`\frac{38}{2}`, '19', steps(
        'Clear the fractions', raw`Multiply by $5(x - 1)$: $$5 - (x - 2)(x - 1) = 5(x - 1)$$`,
        'Write a quadratic', raw`$$x^2 + 2x - 8 = 0$$ $$(x + 4)(x - 2) = 0$$`,
        'Pick the largest', raw`$x = 2$`)),
      s('logs', raw`Let $\log b = 24$, $\log w = 0.24$ and $\log_bw = x$. Find $x$.`, ['0.01', number('1/100')], raw`\frac XE`, raw`\frac{19}{0.01}`, '1900', steps(
        'Change the base', raw`$$\log_bw = \frac{\log w}{\log b}$$`,
        'Divide', raw`$$\frac{0.24}{24} = 0.01$$`)),
    ],
    [
      s('inequalities', close('largest'), '2', 'A^2 - 2A + 2', '4 - 4 + 2', '2', closeSteps),
      s('literal', evens('smallest'), '20', 'B - X', '20 - 2', '18', evenSteps('smallest', 20)),
      s('circles', circleRatio(6), '3', 'CX', '3(18)', '54', circleSteps(6)),
      s('algebraic-fractions', raw`Find the largest value of $x$ such that $$\frac{2}{x - 2} - \frac{x - 3}{2} = 2$$`, '3', raw`\frac XD`, raw`\frac{54}{3}`, '18', steps(
        'Clear the fractions', raw`Multiply by $2(x - 2)$: $$4 - (x - 3)(x - 2) = 4(x - 2)$$`,
        'Write a quadratic', raw`$$x^2 - x - 6 = 0$$ $$(x - 3)(x + 2) = 0$$`,
        'Pick the largest', raw`$x = 3$`)),
      s('logs', raw`$\log B = 42$, $\log W = 0.42$, and $\log_WB = x$. Find $x$.`, '100', 'E - 4X', '100 - 72', '28', steps(
        'Change the base', raw`$$\log_WB = \frac{\log B}{\log W}$$`,
        'Divide', raw`$$\frac{42}{0.42} = 100$$`)),
    ],
    [
      s('literal', sumAndDifference(35), '300', raw`\frac A6`, raw`\frac{300}{6}`, '50', sumSteps(35)),
      s('literal', ages('How old will Peter be in 2 years?'), '35', raw`\frac{BX}{5}`, raw`\frac{35(50)}{5}`, '350', ageSteps('Find Peter in 2 years', raw`Peter is 33 now: $$33 + 2 = 35$$`)),
      s('circles', raw`From point $P$ a secant is drawn to a circle. The part from $P$ to the circle is 7 units long. The chord made by the secant is 21 units long. How long is the tangent segment from $P$ to the circle?`, '14', raw`\frac XC`, raw`\frac{350}{14}`, '25', steps(
        'Find the whole secant', raw`$$7 + 21 = 28$$`,
        'Use the tangent rule', raw`The tangent squared is the outside part times the whole secant: $$t^2 = 7(28) = 196$$ $$t = 14$$`),
      review('wording', raw`"The secant segment to a circle is 7 units long."`, raw`"The part from $P$ to the circle is 7 units long."`, raw`A secant segment often means the whole length, but that can't be 7 with a chord of 21 inside it.`)),
      s('polynomials', cubic('smallest'), '-3', '2X - 3D', '50 + 9', '59', cubicSteps('smallest', -3)),
      s('trig-identities', cosine(raw`90° \le \theta \le 180°`), '120', 'E - 2X', '120 - 118', '2', cosineSteps(raw`From 90° to 180°, the cosine is negative. So it is $-\frac12$, at **120°**.`)),
    ],
    [
      s('literal', sumAndDifference(55), '750', raw`\frac{A}{10}`, raw`\frac{750}{10}`, '75', sumSteps(55)),
      s('literal', ages('How old will Mary be in 5 years?'), '25', 'X + B', '75 + 25', '100', ageSteps('Find Mary in 5 years', raw`$$20 + 5 = 25$$`)),
      s('circles', raw`A tangent segment from point $P$ to a circle is 14 units long. A secant is also drawn from $P$, and the part from $P$ to the circle is 7 units long. How long is the chord made by the secant?`, '21', 'X - 4C', '100 - 84', '16', steps(
        'Use the tangent rule', raw`The tangent squared is the outside part times the whole secant, $w$: $$14^2 = 7w$$ $$w = 28$$`,
        'Subtract the outside part', raw`$$28 - 7 = 21$$`),
      review('wording', raw`"A secant segment to the circle from P is 7 units long."`, raw`"The part from $P$ to the circle is 7 units long."`, raw`A whole secant is always longer than the tangent, so it can't be 7 when the tangent is 14. The 7 is the outside part.`)),
      s('polynomials', cubic('largest'), '1', raw`\frac{X}{D + 1}`, raw`\frac{16}{2}`, '8', cubicSteps('largest', 1)),
      s('trig-identities', cosine(raw`180° \le \theta < 360°`), '240', raw`\frac EX`, raw`\frac{240}{8}`, '30', cosineSteps(raw`The cosine is 1 at 0° and 360°, and both are outside the range. It is $-\frac12$ at **240°**.`)),
    ],
  ],
  team: [
    [
      p('algebraic-fractions', raw`Find the fractional solution for $$\cfrac{2}{2 - \cfrac{1}{1 - x}} = 6$$ in simplest form.`, number('2/5'), steps(
        'Undo the outside fraction', raw`2 divided by 6 is $\frac13$: $$2 - \frac{1}{1 - x} = \frac13$$ $$\frac{1}{1 - x} = \frac53$$`,
        'Flip both sides', raw`$$1 - x = \tfrac35$$ $$x = \tfrac25$$`)),
      p('functions', raw`Find the range of the function $f$, if $f(x) = 3|x - 2| + 4$.`, interval('y ≥ 4', { help: 'Use y for the values of f(x), like y < 7. You can also type it like (2, 7].' }), steps(
        'Find the smallest value', raw`$|x - 2|$ is never negative. It is 0 at $x = 2$: $$3(0) + 4 = 4$$`,
        'Look for a largest value', raw`$|x - 2|$ can be as large as you like. So the range is every $y \ge 4$.`)),
      p('conics', raw`Find the vertex of the parabola $y = 2x^2 + \sqrt3x + 5$. Give the answer as an ordered pair $(x, y)$ in fraction form.`, pair('-√3/4', '37/8'), steps(
        'Find x', raw`$$-\frac{b}{2a} = -\frac{\sqrt3}{4}$$`,
        'Find y', raw`$$2\left(\tfrac{3}{16}\right) - \tfrac34 + 5 = \tfrac38 - \tfrac68 + 5$$ $$= 4\tfrac58 = \tfrac{37}{8}$$`)),
      p('polynomials', raw`Find the sum of the solutions of $$2x^2 + 2x\sqrt3 - 3 = 2x$$`, expression('1 - √3'), steps(
        'Put it in order', raw`$$2x^2 + (2\sqrt3 - 2)x - 3 = 0$$`,
        'Use the sum rule', raw`The sum of the roots is $-\frac ba$: $$-\frac{2\sqrt3 - 2}{2} = 1 - \sqrt3$$`)),
      p('trig-identities', raw`Find all the angles in radian measure for which $$2\sin^2x + \cos x - 1 = 0$$ and $0 \le x < 2\pi$.`, all('0', '2π/3', '4π/3'), steps(
        'Change to cosines', raw`$$2(1 - \cos^2x) + \cos x - 1 = 0$$ $$2\cos^2x - \cos x - 1 = 0$$`,
        'Factor', raw`$$(2\cos x + 1)(\cos x - 1) = 0$$`,
        'Find the angles', raw`$\cos x = 1$ at 0. $\cos x = -\frac12$ at $\frac{2\pi}{3}$ and $\frac{4\pi}{3}$.`)),
      p('number-theory', raw`For how many $n$ in $\{1, 2, 3, \ldots, 100\}$ is the tens digit of $n^2$ odd?`, number('20'), steps(
        'Split up n', raw`Let $n = 10t + u$, where $u$ is the last digit: $$n^2 = 100t^2 + 20tu + u^2$$ The first two parts add an even number of tens.`,
        'Look at the squares of the digits', raw`So only $u^2$ matters. Of 0, 1, 4, 9, 16, 25, 36, 49, 64, 81, only 16 and 36 have an odd tens digit.`,
        'Count them', raw`$n$ must end in 4 or 6. There are 10 of each: 20.`)),
      p('sequences', raw`In a geometric series of positive terms, the difference between the fifth and the fourth term is 576, and the difference between the second and the first term is 9. What is the sum of the first 5 terms of the series?`, number('1023'), steps(
        'Find the ratio', raw`The second difference is $r^3$ times the first one: $$r^3 = \frac{576}{9} = 64$$ $$r = 4$$`,
        'Find the first term', raw`$$4a - a = 9$$ $$a = 3$$`,
        'Add the terms', raw`$$3 + 12 + 48 + 192 + 768$$ $$= 1023$$`)),
      p('trig-mechanics', raw`In $\triangle ABC$, $m\angle A = 35°$, $AB = 18$, and $BC = 14$. Find the sum of all possible measures of $\overline{AC}$. Round your answer to the nearest thousandth.`, number('29.489'), steps(
        'Use the Law of Cosines', raw`Let $AC = x$: $$14^2 = 18^2 + x^2 - 2(18)x\cos 35°$$ $$x^2 - (36\cos 35°)x + 128 = 0$$`,
        'Check for two triangles', raw`The height from $B$ is $18\sin 35° \approx 10.3$. 14 is between that and 18, so both roots give a triangle.`,
        'Add the roots', raw`The sum of the roots of $x^2 - bx + c$ is $b$: $$36\cos 35° \approx 29.489$$`)),
    ],
    [
      p('matrices', raw`If $$A = \begin{bmatrix} 5 & -1 & 2 \\ -3 & 5 & 4 \end{bmatrix}$$ and $$B = \begin{bmatrix} 3 & 4 \\ 1 & 2 \\ 5 & 1 \end{bmatrix}$$ find $AB$.`, matrix('24, 20; 16, 2'), steps(
        'Use the first row of A', raw`$$15 - 1 + 10 = 24$$ $$20 - 2 + 2 = 20$$`,
        'Use the second row of A', raw`$$-9 + 5 + 20 = 16$$ $$-12 + 10 + 4 = 2$$`,
        'Write the answer', raw`$$AB = \begin{bmatrix} 24 & 20 \\ 16 & 2 \end{bmatrix}$$`)),
      p('angles', raw`The sum of all but one of the interior angles of a convex polygon is 2570°. Find the measure of that angle.`, number('130', { units: ['degrees', '°'] }), steps(
        'Use the angle sum', raw`The sum of all the angles is a multiple of 180°.`,
        'Divide', raw`$2570 \div 180$ is 14, with 50 left over.`,
        'Find the angle', raw`It is between 0° and 180°, so it fills up to the next multiple: $$180° - 50° = 130°$$`)),
      p('areas', raw`Find the area of the polygon formed by $2|x| + |y| = 4$.`, number('16'), steps(
        'Find the corners', raw`When $x = 0$, $y = \pm4$. When $y = 0$, $x = \pm2$. It is a rhombus.`,
        'Use the diagonals', raw`They are 8 and 4: $$\tfrac12(8)(4) = 16$$`)),
      p('functions', raw`If $f(x) = \dfrac{1}{1 - x^2}$ and $g(x) = \sqrt{3x - 1}$, find the domain of $g(f(x))$.`, interval('-1 < x < 1'), steps(
        'Write g(f(x))', raw`$$\sqrt{\frac{3}{1 - x^2} - 1} = \sqrt{\frac{2 + x^2}{1 - x^2}}$$`,
        'Look at the signs', raw`$2 + x^2$ is always positive. So the bottom must be positive too: $$1 - x^2 > 0$$ $$-1 < x < 1$$`)),
      p('inequalities', raw`Find all values of $x$ that would make the following true: $$\big||x - 4| - 2x\big| < 7$$`, interval('-1 < x < 11/3'), steps(
        'Say x is less than 4', raw`$|x - 4| = 4 - x$: $$|4 - 3x| < 7$$ $$-7 < 3x - 4 < 7$$ $$-1 < x < 3\tfrac23$$`,
        'Say x is 4 or more', raw`$|x - 4| = x - 4$: $$|-x - 4| < 7$$ $$x + 4 < 7$$ $$x < 3$$ No number is both 4 or more and less than 3.`,
        'Write the answer', raw`$$-1 < x < 3\tfrac23$$`)),
      p('logs', raw`If $\log_83 = p$ and $\log_35 = q$, then in terms of $p$ and $q$ find $\log_{10}5$ with no logs.`, expression('3pq/(1 + 3pq)'), steps(
        'Multiply them', raw`$$pq = \frac{\log 3}{\log 8} \cdot \frac{\log 5}{\log 3} = \frac{\log 5}{\log 8}$$`,
        'Write log 8 with log 5', raw`$\log 8 = 3\log 2$ and $\log 2 = \log\frac{10}{5} = 1 - \log 5$: $$\log 5 = 3pq(1 - \log 5)$$`,
        'Solve for log 5', raw`$$\log 5(1 + 3pq) = 3pq$$ $$\log 5 = \frac{3pq}{1 + 3pq}$$`)),
      p('areas', raw`8 right cylindrical holes with a diameter of one inch are drilled down through a cube's top face. If the cube is 8 inches high, and the cube is then dipped in paint, what is the area of the surface covered with paint?`, expression('384 + 60π', { units: ['square inches', 'in^2'] }), steps(
        'Find the area of the cube', raw`$$6(8^2) = 384$$`,
        'Take away the circles', raw`Each hole takes a circle with radius $\frac12$ from the top and from the bottom: $$16 \cdot \tfrac14\pi = 4\pi$$`,
        'Add the insides of the holes', raw`Each one is $\pi(1)(8) = 8\pi$: $$8(8\pi) = 64\pi$$`,
        'Put them together', raw`$$384 - 4\pi + 64\pi = 384 + 60\pi$$`)),
      p('coordinate', raw`$(a, 2a)$, $(2a, a)$ and $(3, 3)$ form the vertices of a triangle which has a perimeter of $4\sqrt2$. Find all possible values of $a$.`, number('10/9'), steps(
        'Find the sides', raw`The first two points are $|a|\sqrt2$ apart. Each is the same distance from $(3, 3)$: $$\sqrt{(a - 3)^2 + (2a - 3)^2}$$ $$= \sqrt{5a^2 - 18a + 18}$$`,
        'Write an equation', raw`For positive $a$: $$2\sqrt{5a^2 - 18a + 18} = (4 - a)\sqrt2$$`,
        'Square both sides', raw`$$4(5a^2 - 18a + 18) = 2(4 - a)^2$$ $$9a^2 - 28a + 20 = 0$$ $$(9a - 10)(a - 2) = 0$$ Negative values of $a$ give no more answers.`,
        'Check', raw`$a = 2$ gives $(2, 4)$, $(4, 2)$ and $(3, 3)$. They are on one line, so they don't make a triangle. Only $a = \frac{10}{9}$ works.`),
      review('answer', raw`The answers are 2 and $\frac{10}{9}$.`, raw`The only answer is $\frac{10}{9}$.`, raw`With $a = 2$ the points are $(2, 4)$, $(4, 2)$ and $(3, 3)$. The third is the midpoint of the other two, so there is no triangle.`)),
    ],
  ],
});
