// February 1994, Meet 4. See `older` in helpers.js.
import { raw, number, expression, equation, points, values, all, steps, q, review, older4 } from './helpers.js';

export default older4('1994-02', 'February 1994', {
  literal: [
    q(raw`Jan bought several items, more than two, all at the same price. If the cost of each was at least \$12, and the total for all the items was exactly \$209, excluding tax, how much did each item cost? Give all possible answers, in dollars.`, { ...all('19', '20.90', '41.80', '52.25'), show: '$19.00, $20.90, $41.80, $52.25' }, steps(
      'Count in cents', raw`The total is 20,900 cents: $$20900 = 2^2 \cdot 5^2 \cdot 11 \cdot 19$$ The number of items must divide this evenly.`,
      'See how many she can buy', raw`$209 \div 12 \approx 17.4$, so at most 17. The factors from 3 to 17 are 4, 5, 10 and 11.`,
      'Divide', raw`$$209 \div 4 = 52.25$$ $$209 \div 5 = 41.80$$ $$209 \div 10 = 20.90$$ $$209 \div 11 = 19.00$$`),
    review('wording', raw`It says only that Jan bought “several items.”`, raw`It says “several items, more than two.”`, raw`2 items at 104.50 dollars each also fit. The key leaves that one out, so it takes “several” to mean more than two.`)),
    q(raw`A gallon of gas costs \$1.13. Part of this cost is from the oil company, and the rest is for taxes. The price of crude oil drops from the current price of \$20 per barrel to \$17 per barrel. The oil company passes this savings directly to the consumer, which lowers the price to \$1.04 per gallon. How much tax is there on each gallon of gas?`, number('0.53', { units: ['dollars'], show: '$0.53' }), steps(
      'Find the percent drop', raw`$$\tfrac{3}{20} = 15\%$$`,
      'Find the oil company part', raw`The price fell 9 cents, and that is 15% of its part: $$0.09 \div 0.15 = 0.60$$`,
      'Subtract', raw`$$1.13 - 0.60 = 0.53$$`),
    review('answer', raw`The key says 0.55.`, raw`The answer is 53 cents.`, raw`The oil part is 60 cents, and $1.13 - 0.60 = 0.53$. To check: 15% off 60 cents is 51 cents, and $0.51 + 0.53 = 1.04$.`)),
    q(raw`A tank can be emptied by a drain in $4\frac12$ hours and filled by its fill pipe in 3 hours. With a full tank at 11:00 AM, the drain is opened and left open. At 2:00 PM the fill pipe is turned on with the drain still open. At exactly what time will the tank be filled up again?`, { type: 'time', value: '8:00 PM' }, steps(
      'Find what has drained', raw`The drain empties $\frac29$ of the tank each hour. In 3 hours, $\frac69 = \frac23$ is gone.`,
      'Use both pipes', raw`Each hour the tank gains $$\tfrac13 - \tfrac29 = \tfrac19$$`,
      'Find the time', raw`$$\tfrac23 \div \tfrac19 = 6 \text{ hours}$$ 6 hours after 2:00 PM is 8:00 PM.`)),
  ],
  logs: [
    q(raw`Express this as the log of a single number: $$\log_3 8 + \log_3 6 - \log_3 4 + \log_3 10$$ If it is $\log_3 N$, what is $N$?`, number('120'), steps(
      'Multiply and divide', raw`Adding logs multiplies the numbers, and subtracting divides: $$N = \frac{8 \cdot 6 \cdot 10}{4} = 120$$ It is $\log_3 120$.`)),
    q(raw`Find the value of $\frac{1992^{1991}}{1993^{1990}}$ to the nearest hundredth. You need a calculator for this one.`, number('733.74'), steps(
      'Split off one 1992', raw`$$1992 \cdot \left(\frac{1992}{1993}\right)^{1990}$$`,
      'Use a calculator', raw`$$1992(0.368341) \approx 733.74$$`)),
    q(raw`Evaluate $4^{2\log_8 7}$. Express the answer in simplest, exact form.`, expression('7*7^(1/3)', { show: '7∛7', help: 'Type a cube root as ∛2 or cbrt(2).' }), steps(
      'Use powers of 2', raw`$4 = 2^2$ and $\log_8 7 = \frac13\log_2 7$: $$4^{2\log_8 7} = 2^{\frac43\log_2 7}$$`,
      'Undo the log', raw`$$2^{\log_2 7} = 7$$ So it is $$7^{\frac43} = 7\sqrt[3]7$$`)),
  ],
  coordinate: [
    q(raw`Line $P$ has an $x$-intercept of 5 and a $y$-intercept of 2. Find the equation of the line perpendicular to $P$ which passes through the origin. Express the answer in slope-intercept form.`, equation('y = 5/2 x'), steps(
      'Find the slope of P', raw`It goes from $(0, 2)$ to $(5, 0)$: $-\frac25$.`,
      'Flip it and switch the sign', raw`The new slope is $\frac52$, and it goes through $(0, 0)$: $$y = \tfrac52x$$`)),
    q(raw`A circle is tangent to the lines $y = 2x - 37$ and $4x - 2y = -26$. How long is the radius of the circle? Give the answer in exact form.`, expression('5√5', { form: 'simplest' }), steps(
      'See that they are parallel', raw`The second line is $y = 2x + 13$. Both slopes are 2, so the distance between the lines is the diameter.`,
      'Find the distance', raw`Write them as $2x - y = 37$ and $2x - y = -13$: $$\frac{37 + 13}{\sqrt{2^2 + 1^2}} = \frac{50}{\sqrt5} = 10\sqrt5$$`,
      'Take half', raw`$$5\sqrt5$$`)),
    q(raw`Three of the vertices of a parallelogram are $(-6, 4)$, $(9, -3)$ and $(-7, -6)$. Find all possibilities for the fourth vertex.`, points([['-22', '1'], ['8', '-13'], ['10', '7']]), steps(
      'See the rule', raw`The fourth vertex is across from one of the three. Add the other two points and subtract that one.`,
      'Across from (−7, −6)', raw`$$(-6 + 9 + 7, 4 - 3 + 6) = (10, 7)$$`,
      'Across from (9, −3)', raw`$$(-6 - 7 - 9, 4 - 6 + 3) = (-22, 1)$$`,
      'Across from (−6, 4)', raw`$$(9 - 7 + 6, -3 - 6 - 4) = (8, -13)$$`)),
  ],
  functions: [
    q(raw`Farmer MacDonald has 180 feet of wire, all of which he intends to use to make a rectangular enclosure for his horse in one of his fields. He intends to use a stone wall as one of the sides. He sets a corner stake $x$ feet from the stone wall. Define the area function $A$ in terms of $x$. Assume the stone wall is straight.`, expression('180x - 2x^2'), steps(
      'Find the other side', raw`Two sides of the enclosure are $x$ feet each. The wire left for the third side is $180 - 2x$.`,
      'Multiply', raw`$$A(x) = x(180 - 2x) = 180x - 2x^2$$`)),
    q(raw`If $f(x) = ax + 3$ and $g(x) = 4x + a$, find all values of $a$ such that $f \circ g(x) = g \circ f(x)$. Give the answer in exact form.`, values('(1 + √37)/2', '(1 - √37)/2'), steps(
      'Write each side', raw`$$f(g(x)) = a(4x + a) + 3$$ $$g(f(x)) = 4(ax + 3) + a$$`,
      'Compare', raw`Both have $4ax$: $$a^2 + 3 = 12 + a$$ $$a^2 - a - 9 = 0$$`,
      'Use the quadratic formula', raw`$$a = \frac{1 \pm \sqrt{37}}{2}$$`)),
    q(raw`If the graph of the function $Q$, where $Q(x) = \log_{10} x$, is rotated 90 degrees counterclockwise about the origin, what will the new function $R(x)$ be?`, expression('10^(-x)'), steps(
      'See what the turn does', raw`A 90° counterclockwise turn moves $(x, y)$ to $(-y, x)$.`,
      'Use it on the graph', raw`A point $(u, \log u)$ moves to $(-\log u, u)$. Call the new one $(x, y)$: $x = -\log u$ and $y = u$.`,
      'Solve for y', raw`$$\log y = -x$$ $$y = 10^{-x}$$`)),
  ],
  'trig-mechanics': [
    q(raw`If $A$ and $B$ are acute angles such that $\sin A = \frac35$ and $\cos B = \frac{7}{25}$, find the value of $\sin(A - B)$. Write your answer as a fraction in simplest form.`, number('-3/5'), steps(
      'Find the other values', raw`From 3-4-5 and 7-24-25 triangles, $\cos A = \frac45$ and $\sin B = \frac{24}{25}$.`,
      'Use the difference formula', raw`$$\sin A\cos B - \cos A\sin B$$ $$= \tfrac35 \cdot \tfrac{7}{25} - \tfrac45 \cdot \tfrac{24}{25}$$`,
      'Simplify', raw`$$\frac{21 - 96}{125} = -\frac{75}{125} = -\frac35$$`)),
    q(raw`Given: $m\angle ADB = 15°$, $m\angle DBC = 45°$, $AB = 400$, and $\overline{DC} \perp \overline{AC}$. Find the length of $\overline{DC}$ in exact form.`, expression('200 + 200√3', { form: 'simplest' }), steps(
      'Find angle A', raw`$\angle DBC$ is outside triangle $ABD$: $$45 - 15 = 30$$`,
      'Use both right triangles', raw`Let $DC = h$. Then $BC = h$ and $AC = h\sqrt3$.`,
      'Subtract', raw`$$h\sqrt3 - h = 400$$ $$h = \frac{400}{\sqrt3 - 1}$$`,
      'Clear the root below', raw`$$\frac{400(\sqrt3 + 1)}{2} = 200 + 200\sqrt3$$`), { figure: 'o4-1994-4' }),
    q(raw`Ship $A$ leaves port $C$ at 2:00 PM traveling 30 mph on a course of 48°. Ship $B$ leaves port $C$ at 3:00 PM at 15 mph traveling on a course somewhere between north and west. At 6:00 PM they are 109 miles apart. What is the bearing of ship $B$ from ship $A$ at this point? Give your answer to the nearest minute.`, { type: 'angle', value: '249.99491069587', show: '250°0′' }, steps(
      'Find the sides', raw`$CA = 4(30) = 120$, $CB = 3(15) = 45$ and $AB = 109$.`,
      'Find the angle at A', raw`$$\cos A = \frac{120^2 + 109^2 - 45^2}{2(120)(109)}$$ $$A \approx 21.995°$$`,
      'Find the bearing', raw`From $A$, the way back to $C$ is $48 + 180 = 228°$. $B$ is farther north, so add the angle: $$228 + 21.995 = 249.995$$ To the nearest minute, that is 250°0′.`)),
  ],
});
