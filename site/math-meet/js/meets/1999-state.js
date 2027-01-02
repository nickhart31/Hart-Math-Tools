// State Meet 1999. See `state`, `p` and `s` in helpers.js. The PDF has no pages for the relays.
import { raw, number, expression, interval, pair, equation, values, complex, steps, p, state } from './helpers.js';

export default state(1999, {
  individual: [
    [
      p('literal', raw`Solve $(m - a)(3b + c) = a(3b + c)$ for $a$. Express the answer in simplest form. Assume $3b + c \ne 0$.`, expression('m/2'), steps(
        'Divide both sides', raw`$3b + c$ isn't 0, so divide by it: $$m - a = a$$`,
        'Solve', raw`$$2a = m$$ $$a = \frac m2$$`)),
      p('complex', raw`Find the complex number $k$ in simplest $a + bi$ form, where $a$ and $b$ are real and $$6 + 3i + k(5 - 2i) = 8$$`, complex('16/29 - 11i/29'), steps(
        'Get k alone', raw`$$k(5 - 2i) = 2 - 3i$$ $$k = \frac{2 - 3i}{5 - 2i}$$`,
        'Multiply by the conjugate', raw`$$\frac{(2 - 3i)(5 + 2i)}{25 + 4} = \frac{10 + 4i - 15i + 6}{29}$$`,
        'Simplify', raw`$$\frac{16}{29} - \frac{11}{29}i$$`)),
      p('areas', raw`The diameter of the base of a right circular cone is 18 cm and its altitude is 12 cm. Find its total surface area. Give the exact answer.`, expression('216π', { units: ['cm^2', 'square cm', 'sq cm'] }), steps(
        'Find the slant height', raw`The radius is 9: $$\sqrt{9^2 + 12^2} = 15$$`,
        'Find each part', raw`The base is $\pi(9)^2 = 81\pi$. The side is $\pi(9)(15) = 135\pi$.`,
        'Add', raw`$$81\pi + 135\pi = 216\pi$$`)),
    ],
    [
      p('exponents', raw`Find $x$ so that $27^2 \cdot 6^6 = 18^x$.`, number('6'), steps(
        'Use powers of 3', raw`$$27^2 = (3^3)^2 = 3^6$$`,
        'Put them together', raw`$$3^6 \cdot 6^6 = 18^6$$ So $x = 6$.`)),
      p('conics', raw`Find the distance between the foci of the ellipse $$25x^2 + 9y^2 + 100x - 90y + 100 = 0$$`, number('8'), steps(
        'Complete the squares', raw`$$25(x + 2)^2 + 9(y - 5)^2$$ $$= -100 + 100 + 225 = 225$$`,
        'Divide by 225', raw`$$\frac{(x + 2)^2}{9} + \frac{(y - 5)^2}{25} = 1$$`,
        'Find the foci', raw`Each is $\sqrt{25 - 9} = 4$ from the center, so they are $2(4) = 8$ apart.`)),
      p('number-theory', raw`Find the sum of the two smallest whole numbers each of which is a perfect square and a perfect cube and each is greater than 1.`, number('793'), steps(
        'Use sixth powers', raw`A number that is both a square and a cube is a 6th power.`,
        'Find them', raw`$$2^6 = 64$$ $$3^6 = 729$$`,
        'Add', raw`$$64 + 729 = 793$$`)),
    ],
    [
      p('logs', raw`Evaluate $$\frac{\log_x x^5 - \log_3 27}{\log_5 0.2 + \log_4 8}$$`, number('4'), steps(
        'Do the top', raw`$$5 - 3 = 2$$`,
        'Do the bottom', raw`$0.2 = 5^{-1}$ and $8 = 4^{3/2}$: $$-1 + \tfrac32 = \tfrac12$$`,
        'Divide', raw`$$2 \div \tfrac12 = 4$$`)),
      p('complex', raw`Express $(12 \text{ cis } 80°)\left(\frac13 \text{ cis } 40°\right)$ as a complex number in simplest $a + bi$ form, where $a$ and $b$ are real numbers.`, complex('-2 + 2i√3'), steps(
        'Multiply and add', raw`Multiply the sizes and add the angles: $$12 \cdot \tfrac13 \text{ cis } (80° + 40°) = 4 \text{ cis } 120°$$`,
        'Use cosine and sine', raw`cis means $\cos\theta + i\sin\theta$: $$4\left(-\tfrac12 + \tfrac{\sqrt3}{2}i\right) = -2 + 2i\sqrt3$$`)),
      p('circles', raw`The internal tangent $AB$ is 16. The radii of the two circles are 3 and 9. Find the length of the external tangent $CD$.`, expression('2√91', { form: 'simplest' }), steps(
        'Find the distance between the centers', raw`Slide $AB$ so that it starts at one center. It makes a right triangle with legs 16 and $3 + 9 = 12$: $$\sqrt{16^2 + 12^2} = 20$$`,
        'Use the external tangent', raw`Slide $CD$ the same way. Now the other leg is $9 - 3 = 6$: $$\sqrt{20^2 - 6^2} = \sqrt{364} = 2\sqrt{91}$$`), { figure: 's-1999-tangents' }),
    ],
    [
      p('polynomials', raw`Determine $a$, $b$, $c$, and $d$ so that $$ax^3 + (b - 3)x^2 - cx + d = 4x^3 + 7x - 3$$ Write your answer as $(a, b, c, d)$.`, pair('4', '3', '-7', '-3'), steps(
        'Match each part', raw`$$a = 4$$ $$b - 3 = 0, \quad b = 3$$ $$-c = 7, \quad c = -7$$ $$d = -3$$`)),
      p('functions', raw`If $f(2x + 3) = 4x^2 + 10x + 9$, find $f(-3)$.`, number('15'), steps(
        'Find x', raw`$$2x + 3 = -3$$ $$x = -3$$`,
        'Put it in', raw`$$4(9) + 10(-3) + 9 = 15$$`)),
      p('coordinate', raw`Find the coordinates of the point on the line $3x + 5y = 46$ which is equidistant from the points $(3, 5)$ and $(-1, 7)$.`, pair('2', '8'), steps(
        'Find the perpendicular bisector', raw`The midpoint is $(1, 6)$. The slope between the points is $-\frac12$, so the other slope is 2: $$y = 2x + 4$$`,
        'Put it in the line', raw`$$3x + 5(2x + 4) = 46$$ $$13x = 26$$ $$x = 2$$`,
        'Find y', raw`$$y = 2(2) + 4 = 8$$`)),
    ],
    [
      p('inequalities', raw`Solve $$\frac{1}{x - 2} \ge \frac{1}{x + 2}$$`, interval('x < -2 or x > 2'), steps(
        'Move everything to one side', raw`$$\frac{(x + 2) - (x - 2)}{(x - 2)(x + 2)} \ge 0$$ $$\frac{4}{x^2 - 4} \ge 0$$`,
        'Look at the bottom', raw`The top is positive, so the bottom must be too: $$x^2 > 4$$ $x < -2$ or $x > 2$`)),
      p('counting', raw`If $A = \{5, 7, 3, 10, 1\}$ and $B = \{2n - 5 \mid n \in A\}$, how many proper subsets does set $C$ have if $C = A \cup B$?`, number('255'), steps(
        'Find B', raw`$$B = \{5, 9, 1, 15, -3\}$$`,
        'Put them together', raw`$C$ has 1, 3, 5, 7, 9, 10, 15 and $-3$. That is 8 elements.`,
        'Count the subsets', raw`There are $2^8 = 256$. A proper subset is not the whole set: $256 - 1 = 255$`)),
      p('coordinate', raw`A circle is tangent to the lines $3x + 2y = 5$ and $3x + 2y = 11$. Its center is on the line $5x - 2y = 24$. Find the coordinates of the center of the circle.`, pair('4', '-2'), steps(
        'Find the line in the middle', raw`The two lines are parallel, so the center is halfway between: $$3x + 2y = 8$$`,
        'Add the other line', raw`$$8x = 32$$ $$x = 4$$`,
        'Find y', raw`$$12 + 2y = 8$$ $$y = -2$$`)),
    ],
    [
      p('probability', raw`A boy has a marble bag which contains 3 blue and 7 red marbles. If the boy reaches into the bag and takes out 2 marbles, what is the probability that the 2 marbles in his hand are not the same color?`, number('7/15'), steps(
        'Count all the pairs', raw`$$\binom{10}{2} = 45$$`,
        'Count one of each', raw`$$3(7) = 21$$`,
        'Divide', raw`$$\tfrac{21}{45} = \tfrac{7}{15}$$`)),
      p('ratio', raw`Mark can complete a certain job in 6 hrs. Bill can do the same job in 8 hrs. and Frank can do it in 4 hrs. They work together, but Bill starts an hour earlier than Mark and Frank starts an hour later than Mark. How long does Mark work until the job is done? Find the answer to the nearest minute.`, { type: 'phrase', value: '2 hours 5 minutes', also: ['2 hours and 5 minutes', '2 hr 5 min', '2 hrs 5 min', '2 hrs 5 mins', '2h 5m', '2 h 5 m', '2h 5min', '2hr 5min', '2 hours 5 min', '2:05', '125 minutes', '125 min', '125'], help: 'Type it like 1 hour 7 minutes.' }, steps(
        'Write an equation', raw`Mark works $t$ hours, Bill $t + 1$ and Frank $t - 1$: $$\frac{t + 1}{8} + \frac t6 + \frac{t - 1}{4} = 1$$`,
        'Multiply by 24', raw`$$3t + 3 + 4t + 6t - 6 = 24$$ $$13t = 27$$ $$t = 2\tfrac{1}{13}$$`,
        'Change to minutes', raw`$\frac{1}{13}(60) \approx 4.6$, so it is 2 hours 5 minutes.`)),
      p('trig-identities', raw`Find all $\theta$ in terms of radians from $\frac\pi2$ to $\frac{3\pi}{2}$ for which $$\tan^4\theta - 4\tan^2\theta + 3 = 0$$`, values('2π/3', '3π/4', '5π/4', '4π/3'), steps(
        'Factor', raw`$$(\tan^2\theta - 1)(\tan^2\theta - 3) = 0$$ $$\tan\theta = \pm1 \text{ or } \pm\sqrt3$$`,
        'Find the angles', raw`Between $\frac\pi2$ and $\frac{3\pi}{2}$, $\pm1$ gives $\frac{3\pi}{4}$ and $\frac{5\pi}{4}$. $\pm\sqrt3$ gives $\frac{2\pi}{3}$ and $\frac{4\pi}{3}$.`)),
    ],
  ],
  team: [
    [
      p('number-theory', raw`Find the sum $120_3 + 231_4 + 342_5$ in base 6.`, number('421', { units: ['base 6'] }), steps(
        'Change to base ten', raw`$$120_3 = 9 + 6 = 15$$ $$231_4 = 32 + 12 + 1 = 45$$ $$342_5 = 75 + 20 + 2 = 97$$`,
        'Add', raw`$$15 + 45 + 97 = 157$$`,
        'Change to base six', raw`$$157 = 4(36) + 2(6) + 1 = 421_6$$`)),
      p('similarity', raw`Find the exact value of $x$.`, number('600/7'), steps(
        'Find the height', raw`$$\sqrt{25^2 - 7^2} = 24$$`,
        'Use similar triangles', raw`The height makes a small triangle that is similar to the whole one. In it, the leg of 24 goes with $x$, and the leg of 7 goes with 25: $$\frac{24}{7} = \frac{x}{25}$$`,
        'Solve', raw`$$x = \frac{600}{7}$$`), { figure: 's-1999-altitude' }),
      p('number-theory', raw`Find the units digit of the number $N$, given that $53^{100} + 67^{100} + 78^{100} = N$.`, number('8'), steps(
        'Find each pattern', raw`Powers of 3 end in 3, 9, 7, 1. Powers of 7 end in 7, 9, 3, 1. Powers of 8 end in 8, 4, 2, 6. Each repeats every 4.`,
        'Use 100', raw`100 is a multiple of 4, so use the last one of each: 1, 1 and 6.`,
        'Add', raw`$$1 + 1 + 6 = 8$$`)),
      p('complex', raw`For what positive values of $k$ will $(2 + ki)^3$ be a real number?`, expression('2√3', { form: 'simplest' }), steps(
        'Find the imaginary part', raw`From the cube, the parts with $i$ are $3(2)^2(ki)$ and $(ki)^3$: $$12k - k^3$$`,
        'Set it equal to 0', raw`$$k(12 - k^2) = 0$$ $$k = \sqrt{12} = 2\sqrt3$$`)),
      p('probability', raw`From the group of Abe, Bill, Carl, Don, Ed, and Fred, three are to be chosen to go on blind dates. What is the probability that Abe and Bill will be chosen, but Carl won't?`, number('3/20'), steps(
        'Count all the ways', raw`$$\binom63 = 20$$`,
        'Count the ways that work', raw`The third person is Don, Ed or Fred: 3 ways.`,
        'Divide', raw`$\frac{3}{20}$`)),
      p('coordinate', raw`Find the equation of the circle which is tangent to the two lines $8x - 15y = 37$ and $8x - 15y = -31$, if its center is on the line $5x - 4y = 18$.`, equation('(x - 6)² + (y - 3)² = 4'), steps(
        'Find the line in the middle', raw`37 and $-31$ average to 3: $$8x - 15y = 3$$`,
        'Find the center', raw`Solve it with $5x - 4y = 18$. Multiply by 5 and 8 and subtract: $$-43y = -129$$ $y = 3$ and $x = 6$.`,
        'Find the radius', raw`The lines are this far apart: $$\frac{37 - (-31)}{\sqrt{8^2 + 15^2}} = \frac{68}{17} = 4$$ The radius is half of that, 2.`,
        'Write the equation', raw`$$(x - 6)^2 + (y - 3)^2 = 4$$`)),
      p('matrices', raw`Find the ordered pair $(x, y)$ so that $$\frac{1}{x - y} - \frac{3}{x + y} = -\frac{2}{21}$$ and $$\frac{1}{x - y} - \frac{2}{x + y} = \frac{1}{21}$$`, pair('5', '2'), steps(
        'Subtract the equations', raw`$$\frac{1}{x + y} = \frac{3}{21} = \frac17$$ $$x + y = 7$$`,
        'Put it back', raw`$$\frac{1}{x - y} = \frac{1}{21} + \frac27 = \frac13$$ $$x - y = 3$$`,
        'Solve', raw`Add them: $2x = 10$. So $x = 5$ and $y = 2$.`)),
      p('ratio', raw`Given that $$\frac{5x - 4y + 7z}{3x - 2y + z} = 3$$ and $$\frac{4x - 2y + 3z}{2x + y - 5z} = \frac75$$ find the ratio $x : y : z$. Express in simplest form.`, { type: 'phrase', value: '3:4:1', also: ['3 to 4 to 1'], help: 'Type it like 2:5:3.' }, steps(
        'Clear the fractions', raw`$$5x - 4y + 7z = 9x - 6y + 3z$$ $$y = 2x - 2z$$ $$20x - 10y + 15z = 14x + 7y - 35z$$ $$6x - 17y + 50z = 0$$`,
        'Put the first in the second', raw`$$6x - 34x + 34z + 50z = 0$$ $$28x = 84z$$ $$x = 3z$$`,
        'Find y', raw`$$y = 6z - 2z = 4z$$ So the ratio is $3 : 4 : 1$.`)),
    ],
    [
      p('ratio', raw`During the spring of the year, when the water levels are high, a certain river flows at 25 mph. A speedboat can go 4 hours upstream and cover 120 miles less distance than if it goes downstream for 3 hours. How fast does the speedboat travel in still water?`, number('55', { units: ['mph', 'miles per hour'] }), steps(
        'Write an equation', raw`$$4(r - 25) = 3(r + 25) - 120$$`,
        'Solve', raw`$$4r - 100 = 3r - 45$$ $$r = 55$$`)),
      p('matrices', raw`For what value(s) of $w$ is the following statement true? $$\begin{vmatrix} \frac w5 & \frac{3w}{10} & \frac{-w}{10} \\ 21 & 35 & -7 \\ 0.1 & 0.2 & 0 \end{vmatrix} = 0$$`, interval('-∞ < x < ∞', { show: 'all real numbers', help: 'Type a number, a list like 2 or 5, or all reals.' }), steps(
        'Make the rows simpler', raw`Take $\frac{w}{10}$ out of the first row, 7 out of the second and 0.1 out of the third: $$\begin{vmatrix} 2 & 3 & -1 \\ 3 & 5 & -1 \\ 1 & 2 & 0 \end{vmatrix}$$`,
        'Find it', raw`$$2(0 + 2) - 3(0 + 1) - 1(6 - 5)$$ $$= 4 - 3 - 1 = 0$$`,
        'See what that means', raw`It is 0 whatever $w$ is, so $w$ can be any real number.`)),
      p('polynomials', raw`Given $F(x) = 4x^3 + 2k^2 + k^2x + 7$. When $F(x)$ is divided by $(x - 1)$ the remainder is 14. For what value(s) of $k$ is this true?`, values('1', '-1'), steps(
        'Use the remainder theorem', raw`The remainder is $F(1)$: $$4 + 2k^2 + k^2 + 7 = 14$$`,
        'Solve', raw`$$3k^2 = 3$$ $$k = \pm1$$`)),
      p('areas', raw`In the regular octagon $ABCDEFGH$, $AB = 8$. Find the length of diagonal $AF$.`, expression('8 + 8√2', { form: 'simplest' }), steps(
        'Drop two heights', raw`From $H$ and $G$ go straight down to $AF$. The middle part is as long as $HG$, which is 8.`,
        'Find the ends', raw`Each end is a leg of a 45-45-90 triangle with hypotenuse 8: $$\frac{8}{\sqrt2} = 4\sqrt2$$`,
        'Add', raw`$$4\sqrt2 + 8 + 4\sqrt2 = 8 + 8\sqrt2$$`), { figure: 's-1999-octagon' }),
      p('exponents', raw`For what value(s) of $n$ does $$\sqrt{n^2 + 5n + 13} - \sqrt{n^2 + 5n} - 1 = 0$$`, values('4', '-9'), steps(
        'Square both sides', raw`Move the second root and the 1 over, then square: $$n^2 + 5n + 13$$ $$= n^2 + 5n + 2\sqrt{n^2 + 5n} + 1$$`,
        'Square again', raw`$$\sqrt{n^2 + 5n} = 6$$ $$n^2 + 5n - 36 = 0$$ $$(n - 4)(n + 9) = 0$$`,
        'Check', raw`For both, $n^2 + 5n = 36$: $$\sqrt{49} - \sqrt{36} - 1 = 0$$ Both work.`)),
      p('logs', raw`For what value(s) of $x$ is the following statement true? $$(\log_8 5)(\log_{25} 4) + \log_x 4 = \log_2 \sqrt[3]x$$`, values('8', '1/4'), steps(
        'Simplify the first part', raw`$$\frac{\log 5}{3\log 2} \cdot \frac{2\log 2}{2\log 5} = \frac13$$`,
        'Use one log', raw`Let $u = \log_2 x$. Then $\log_x 4 = \frac2u$ and $\log_2 \sqrt[3]x = \frac u3$: $$\frac13 + \frac2u = \frac u3$$`,
        'Solve', raw`$$u^2 - u - 6 = 0$$ $$(u - 3)(u + 2) = 0$$`,
        'Find x', raw`$$2^3 = 8$$ $$2^{-2} = \tfrac14$$`)),
      p('statistics', raw`A list of five positive integers has mean 12 and range 18. The mode and median are both 8. How many different values are possible for the second largest element of the list?`, number('6'), steps(
        'Use the facts', raw`The sum is 60, the middle number is 8, and 8 shows up at least twice. Call the smallest $a$, so the largest is $a + 18$.`,
        'Put an 8 below the middle', raw`The list is $a, 8, 8, d, a + 18$: $$2a + d + 34 = 60$$ $$d = 26 - 2a$$`,
        'Try each a', raw`$a$ is at most 8, and $d$ is at most $a + 18$, so $a$ is at least 3. $a = 3, 4, 5, 6, 7, 8$ gives $d = 20, 18, 16, 14, 12, 10$.`,
        'Check the other way', raw`With an 8 only above the middle, the sum can't get to 60. So there are 6 values.`)),
      p('polynomials', raw`Factor completely: $$x^7 + x^5 - x^4 + x^3 - x^2 - 1$$`, expression('(x - 1)(x² + x + 1)²(x² - x + 1)', { form: 'factored completely' }), steps(
        'Factor in groups', raw`$$x^3(x^4 + x^2 + 1) - (x^4 + x^2 + 1)$$ $$= (x^3 - 1)(x^4 + x^2 + 1)$$`,
        'Factor the cubes', raw`$$x^3 - 1 = (x - 1)(x^2 + x + 1)$$`,
        'Factor the other part', raw`$$x^4 + x^2 + 1 = (x^2 + 1)^2 - x^2$$ $$= (x^2 + x + 1)(x^2 - x + 1)$$`,
        'Put them together', raw`$$(x - 1)(x^2 + x + 1)^2(x^2 - x + 1)$$`)),
    ],
  ],
});
