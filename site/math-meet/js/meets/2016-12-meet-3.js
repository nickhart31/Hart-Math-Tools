// December 2016, Meet 3. The PDF has no answers or solutions, so these are all worked out here. See `older` in helpers.js.
import { raw, number, degrees, expression, steps, q, review, older3 } from './helpers.js';

export default older3('2016-12', 'December 2016', {
  probability: [
    q(raw`If you draw a card at random from a regular deck of 52 playing cards, what is the probability that it is a jack, queen or king?`, number('3/13'), steps(
      'Count', raw`There are $3 \cdot 4 = 12$ of them: $$\tfrac{12}{52} = \tfrac{3}{13}$$`)),
    q(raw`A student council of a certain school has 4 students from each class. The senior class has 2 boys and 2 girls. The junior class also has 2 boys and 2 girls. If two seniors and two juniors are chosen at random to represent the school at a student council event, what is the probability that 2 boys and 2 girls are chosen?`, number('1/2'), steps(
      'Count all the picks', raw`$\binom42 = 6$ pairs from each class: $6 \cdot 6 = 36$.`,
      'Count the ones that work', raw`A boy and a girl from each: $4 \cdot 4 = 16$. Two boys from one and two girls from the other: 2.`,
      'Divide', raw`$$\tfrac{18}{36} = \tfrac12$$`)),
    q(raw`It has been determined that at a certain intersection, cars arriving from the west go straight ahead 10% of the time, turn left 70% of the time and turn right 20% of the time. It is also known that 80% of the drivers use their signals properly: they signal when they turn, and they don't when they go straight. The other 20% do the opposite. You, who are heading into the intersection from the west, are in a car behind a driver who does not have a signal on. What is the probability that the driver will turn left?`, number('7/13'), steps(
      'Find each way to have no signal', raw`Left, not done properly: $0.7(0.2) = 0.14$. Right, not done properly: $0.2(0.2) = 0.04$. Straight, done properly: $0.1(0.8) = 0.08$.`,
      'Divide', raw`$$\frac{0.14}{0.14 + 0.04 + 0.08} = \frac{14}{26} = \frac{7}{13}$$`),
    review('wording', raw`It says only that “80% of the drivers use their signals properly,” and the PDF has no answers.`, raw`It says what the other 20% do: no signal for a turn, and a signal when going straight. The answer is $\frac{7}{13}$.`, raw`The PDF doesn't say if a driver who goes straight can have a signal on. If they never do, the answer is $\frac12$ instead: $\frac{0.14}{0.14 + 0.04 + 0.1}$. Please check this against the real key if you have it.`)),
  ],
  exponents: [
    q(raw`Find $a + b$, if $m$ is greater than 1, given that $(m^3)^{2a} = m^{54}$ and $$m^b \cdot m^{2b} \cdot m^{4b} = m^{28}$$`, number('13'), steps(
      'Find a', raw`$$6a = 54$$ $$a = 9$$`,
      'Find b', raw`$$b + 2b + 4b = 28$$ $$b = 4$$`,
      'Add', raw`$$9 + 4 = 13$$`)),
    q(raw`Solve for $x$: $$\left(\frac{81}{625}\right)^{x - 2} = \left(\frac{125}{27}\right)^{5 - 2x}$$`, number('7/2'), steps(
      'Use base 3/5', raw`$\frac{81}{625} = \left(\frac35\right)^4$ and $\frac{125}{27} = \left(\frac35\right)^{-3}$: $$4(x - 2) = -3(5 - 2x)$$`,
      'Solve', raw`$$4x - 8 = 6x - 15$$ $$x = \tfrac72$$`)),
    q(raw`Find the greatest real solution to the equation $3x^8 + 5x^4 = 2$.`, expression('(1/3)^(1/4)', { show: '(1/3)^(1/4)', help: 'Type a fourth root as a power, like (1/7)^(1/4).' }), steps(
      'Use u for x⁴', raw`$$3u^2 + 5u - 2 = 0$$ $$(3u - 1)(u + 2) = 0$$`,
      'Go back to x', raw`$x^4$ can't be $-2$, so $x^4 = \frac13$. The greatest solution is the positive one: $$x = \sqrt[4]{\tfrac13} = \frac{\sqrt[4]{27}}{3}$$`)),
  ],
  angles: [
    q(raw`Consider the parallelogram $ABCD$, where $m\angle A = 54 + x$ and $m\angle B = 84 + 2x$, both measured in degrees. Find the measure of angle $D$ in degrees.`, degrees('112'), steps(
      'Use two neighbors', raw`Angles $A$ and $B$ add to 180: $$138 + 3x = 180$$ $$x = 14$$`,
      'Find angle D', raw`It is across from $B$, so they are equal: $$84 + 28 = 112$$`)),
    q(raw`The complement of the supplement of angle $A$ is equal to twice the complement of half of angle $A$. Give the degree measure of angle $A$.`, degrees('135'), steps(
      'Write each side', raw`The complement of the supplement: $$90 - (180 - A) = A - 90$$ Twice the complement of half: $$2\left(90 - \tfrac A2\right) = 180 - A$$`,
      'Solve', raw`$$A - 90 = 180 - A$$ $$A = 135$$`)),
    q(raw`Suppose that a sheet of paper with dimensions 8 inches by 8 inches has the four corners folded toward the center in such a way that it forms a regular octagon. What is the exact length of each side of the octagon, in inches?`, expression('8√2 - 8', { form: 'simplest', units: ['inches', 'in'] }), steps(
      'Write a side of the square', raw`If a side of the octagon is $s$, each folded corner has legs of $\frac{s}{\sqrt2}$: $$s + 2 \cdot \frac{s}{\sqrt2} = 8$$ $$s(1 + \sqrt2) = 8$$`,
      'Solve', raw`$$s = \frac{8}{1 + \sqrt2} = 8(\sqrt2 - 1)$$ $$= 8\sqrt2 - 8$$`)),
  ],
  complex: [
    q(raw`Find the value of the expression $T - B$, for real numbers $T$ and $B$, given that $$T + Bi = (8 + 2i)(4 - 3i)$$`, number('54'), steps(
      'Multiply', raw`$$32 - 24i + 8i + 6 = 38 - 16i$$`,
      'Subtract', raw`$$38 - (-16) = 54$$`)),
    q(raw`Evaluate $$\left|\frac{i + 3i^2 - 2i^3 + 4i^4 - 6i^5}{2i + 1}\right|$$`, expression('√2', { form: 'simplest' }), steps(
      'Simplify the top', raw`$$i - 3 + 2i + 4 - 6i = 1 - 3i$$`,
      'Divide the sizes', raw`$$\frac{\sqrt{1 + 9}}{\sqrt{1 + 4}} = \frac{\sqrt{10}}{\sqrt5} = \sqrt2$$`)),
    q(raw`Find the value of $f(2)$, if a zero of $f(x) = x^3 + ax^2 + bx + 4$ is $2i$, where $a$ and $b$ are real numbers.`, number('24'), steps(
      'Use the conjugate', raw`$-2i$ is a zero too, so $x^2 + 4$ is a factor.`,
      'Find the other factor', raw`The last term is 4, so it is $x + 1$: $$f(x) = (x^2 + 4)(x + 1)$$`,
      'Put in 2', raw`$$8 \cdot 3 = 24$$`)),
  ],
  percent: [
    q(raw`Evaluate: 10% of 10 plus 20% of 20 plus 30% of 30 plus … plus 120% of 120.`, number('650'), steps(
      'See the pattern', raw`10% of 10 is 1, 20% of 20 is 4, 30% of 30 is 9. They are the squares from $1^2$ to $12^2$.`,
      'Add the squares', raw`$$\frac{12(13)(25)}{6} = 650$$`)),
    q(raw`Pete, a financial planner, invested \$8,000, some in stocks earning 15% annually and the rest in bonds earning 6% annually. The end-of-year investment returns were \$930. Determine the amount he invested at 6%.`, number('3000', { units: ['dollars'], show: '$3,000' }), steps(
      'Write an equation', raw`With $b$ in bonds: $$0.15(8000 - b) + 0.06b = 930$$`,
      'Solve', raw`$$1200 - 0.09b = 930$$ $$b = 3000$$`)),
    q(raw`The product of two natural numbers is 28 more than their sum. Find the value of the larger of the two numbers.`, number('30'), steps(
      'Write an equation', raw`$$xy = x + y + 28$$ $$xy - x - y + 1 = 29$$ $$(x - 1)(y - 1) = 29$$`,
      'Use that 29 is prime', raw`The factors are 1 and 29, so the numbers are 2 and 30.`)),
  ],
});
