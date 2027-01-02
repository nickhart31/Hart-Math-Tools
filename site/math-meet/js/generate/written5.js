// The pre-made problems for Meet 5. written.js says what each part means.
import { raw, number, degrees, pair, expression, equation, equations, values, all, steps } from '../meets/helpers.js';
import { w } from './written-kit.js';

const CM = ['cm', 'centimeters'];
const INCHES = ['inches', 'in'];
const FEET = ['feet', 'ft'];

export default [
  w('algebraic-fractions', '3w1', 'word', '2011-03', raw`Three times the reciprocal of a number, increased by the reciprocal of twice the number, is $\frac12$. Find the number.`, number('7'), steps(
    'Write an equation', raw`Let the number be $n$. Its reciprocal is $\frac{1}{n}$, and the reciprocal of twice the number is $\frac{1}{2n}$: $$\frac{3}{n} + \frac{1}{2n} = \frac12$$`,
    'Add the fractions', raw`The common bottom is $2n$: $$\frac{6}{2n} + \frac{1}{2n} = \frac{7}{2n}$$`,
    'Solve', raw`$$\frac{7}{2n} = \frac12$$ $$14 = 2n$$ $$n = 7$$`,
    'Check', raw`$$\tfrac37 + \tfrac{1}{14} = \tfrac{6}{14} + \tfrac{1}{14} = \tfrac12$$`)),
  w('algebraic-fractions', '3w2', 'other', '2012-03', raw`Find the lowest common denominator for the following expressions: $$\frac{x + 5y}{10x^2y^5} - \frac{3x - y}{15x^6y^3z^2} + \frac{2y}{4x^3yz^8}$$`, expression('60x^6y^5z^8'), steps(
    'Use the numbers', raw`Find the smallest number that 10, 15 and 4 all go into: $$10 = 2 \cdot 5$$ $$15 = 3 \cdot 5$$ $$4 = 2 \cdot 2$$ It needs two 2s, a 3 and a 5: $$2 \cdot 2 \cdot 3 \cdot 5 = 60$$`,
    'Use the letters', raw`Take the highest power of each letter in the bottoms: $x^6$, $y^5$ and $z^8$.`,
    'Multiply', raw`$$60x^6y^5z^8$$`)),
  w('algebraic-fractions', '4w1', 'word', '1999-03', raw`The denominator of a fraction is one more than twice the numerator. If 7 is added to both the numerator and the denominator, the resulting fraction has a value of $\frac58$. Find the original fraction.`, number('8/17'), steps(
    'Write an equation', raw`Let the numerator be $n$. The denominator is $2n + 1$. Add 7 to both: $$\frac{n + 7}{2n + 8} = \frac58$$`,
    'Cross multiply', raw`$$8(n + 7) = 5(2n + 8)$$ $$8n + 56 = 10n + 40$$ $$16 = 2n$$ $$n = 8$$`,
    'Write the fraction', raw`The denominator is $2(8) + 1 = 17$: $$\tfrac{8}{17}$$`,
    'Check', raw`$$\frac{8 + 7}{17 + 7} = \tfrac{15}{24} = \tfrac58$$`)),
  w('algebraic-fractions', '4w2', 'complex', '1994-03', raw`Simplify completely: $$2 + \cfrac{1}{2 + \cfrac{1}{2 + \cfrac{1}{2 + \cfrac13}}}$$`, number('99/41'), steps(
    'Start at the bottom', raw`$$2 + \tfrac13 = \tfrac73$$`,
    'Flip and add 2, again and again', raw`1 over a fraction is the fraction turned over: $$2 + \tfrac37 = \tfrac{17}{7}$$ $$2 + \tfrac{7}{17} = \tfrac{41}{17}$$ $$2 + \tfrac{17}{41} = \tfrac{99}{41}$$`)),
  w('algebraic-fractions', '5w1', 'other', '2023-03', raw`Simplify completely, with no square roots on the bottom: $$\frac{12}{\sqrt2 + \sqrt3 + \sqrt5}$$`, expression('3√2 + 2√3 - √30', { form: 'simplest' }), steps(
    'Group two of the roots', raw`Multiply the top and the bottom by $(\sqrt2 + \sqrt3) - \sqrt5$. The bottom is a sum times a difference, so it is a difference of squares: $$(\sqrt2 + \sqrt3)^2 - (\sqrt5)^2$$ $$= 2 + 2\sqrt6 + 3 - 5 = 2\sqrt6$$`,
    'Divide the numbers in front', raw`$$\frac{12(\sqrt2 + \sqrt3 - \sqrt5)}{2\sqrt6} = \frac{6(\sqrt2 + \sqrt3 - \sqrt5)}{\sqrt6}$$`,
    'Clear the last root', raw`Multiply the top and the bottom by $\sqrt6$. The 6 on the bottom cancels the 6 on top: $$\sqrt6(\sqrt2 + \sqrt3 - \sqrt5)$$ $$= \sqrt{12} + \sqrt{18} - \sqrt{30}$$`,
    'Simplify the roots', raw`$$2\sqrt3 + 3\sqrt2 - \sqrt{30}$$`,
    'Check with decimals', raw`The problem is about $12 \div 5.382 \approx 2.23$. The answer is about $3.464 + 4.243 - 5.477 = 2.23$.`)),
  w('algebraic-fractions', '5w2', 'hidden', '2003-03', raw`Find all values of $x$ that satisfy the equation: $$\begin{aligned} \frac{5}{\sqrt{x - 5} - 2} &+ \frac{6}{\sqrt{x - 5} - 5} \\ + \frac{15}{\sqrt{x - 5} + 2} &+ \frac{9}{\sqrt{x - 5} + 5} = 0 \end{aligned}$$`, values('6', '21'), steps(
    'Use one letter', raw`The same root is in every bottom. Let $u = \sqrt{x - 5}$.`,
    'Pair the fractions', raw`Put the 2s together and the 5s together, so the bottoms are differences of squares: $$\frac{5(u + 2) + 15(u - 2)}{u^2 - 4} = \frac{20u - 20}{u^2 - 4}$$ $$\frac{6(u + 5) + 9(u - 5)}{u^2 - 25} = \frac{15u - 15}{u^2 - 25}$$`,
    'Take out u − 1', raw`Both tops have $u - 1$ in them: $$(u - 1)\left(\frac{20}{u^2 - 4} + \frac{15}{u^2 - 25}\right) = 0$$`,
    'Set each part to 0', raw`The first part gives $u = 1$. For the second part, clear the bottoms: $$20(u^2 - 25) + 15(u^2 - 4) = 0$$ $$35u^2 = 560$$ $$u^2 = 16$$ A square root can't be $-4$, so $u = 4$.`,
    'Find x', raw`$u^2 = x - 5$, so $x = u^2 + 5$: $$1 + 5 = 6$$ $$16 + 5 = 21$$`,
    'Check x = 6', raw`Here $u = 1$: $$\tfrac{5}{-1} + \tfrac{6}{-4} + \tfrac{15}{3} + \tfrac96$$ $$= -5 - 1.5 + 5 + 1.5 = 0$$`)),

  w('trig-identities', '3w1', 'angle', '1992-03', raw`A support wire for a radio tower is 50 feet long. It should not make an angle greater than 45° with the ground. What is the exact greatest height where the wire can be attached to the tower, in feet?`, expression('25√2', { form: 'simplest', units: FEET }), steps(
    'Draw a right triangle', raw`The tower goes straight up. The wire is the hypotenuse, 50, and the height $h$ is across from the angle. The height is greatest when the angle is 45°.`,
    'Use sine', raw`Sine is opposite over hypotenuse: $$\sin 45° = \frac{h}{50}$$`,
    'Solve', raw`$$h = 50 \cdot \tfrac{\sqrt2}{2} = 25\sqrt2$$`)),
  w('trig-identities', '3w2', 'basic', '1996-03', raw`Find all values of $x$, where $0° \le x < 360°$, for which $\cos 25° = \sin x$.`, all('65', '115'), steps(
    'Use the other acute angle', raw`The cosine of an angle is the sine of 90° minus the angle: $$\cos 25° = \sin(90° - 25°) = \sin 65°$$`,
    'Find the other angle', raw`Sine is positive in quadrant II too: $$180° - 65° = 115°$$ So $x$ is 65° or 115°.`)),
  w('trig-identities', '4w1', 'other', '2025-03', raw`Evaluate: $$\sin^2 10° + \sin^2 20° + \sin^2 30°$$ $$+ \cdots + \sin^2 80° + \sin^2 90°$$ The angles go up by 10° each time.`, number('5'), steps(
    'Pair the angles that add to 90°', raw`$\sin 80°$ is $\cos 10°$, so the first and the eighth make $$\sin^2 10° + \cos^2 10° = 1$$`,
    'Count the pairs', raw`The pairs are 10° and 80°, 20° and 70°, 30° and 60°, and 40° and 50°. Each pair makes 1, so the four pairs make 4.`,
    'Add the one that is left', raw`$$\sin^2 90° = 1$$ $$4 + 1 = 5$$`)),
  w('trig-identities', '4w2', 'other', '1993-03', raw`In triangle $PQR$, $QR = 12$, $PQ = 12\sqrt2$ and $m\angle P = 30°$. If $\angle R$ is obtuse, find the degree measure of $\angle Q$.`, degrees('15'), steps(
    'Use the Law of Sines', raw`Each side goes with the angle across from it. $QR$ is across from $P$, and $PQ$ is across from $R$: $$\frac{\sin R}{12\sqrt2} = \frac{\sin 30°}{12}$$`,
    'Solve', raw`$$\sin R = \sqrt2 \cdot \tfrac12 = \tfrac{\sqrt2}{2}$$`,
    'Use the word obtuse', raw`The sine is $\frac{\sqrt2}{2}$ at 45° and at 135°. $R$ is obtuse, so it is 135°.`,
    'Find Q', raw`$$180 - 30 - 135 = 15$$`)),
  w('trig-identities', '5w1', 'other', '2015-03', raw`What is the exact value of the sum $$\sin\tfrac\pi6 + \sin\tfrac\pi3 + \sin\tfrac\pi2 + \cdots + \sin\tfrac{1995\pi}{6}?$$ The angles go up by $\frac\pi6$ each time.`, expression('(3 + √3)/2'), steps(
    'Find the pattern', raw`$\frac\pi6$ is 30°, so 12 terms make a full turn. Angles that are half a turn apart have opposite sines. They cancel, so each full turn adds up to 0.`,
    'See what is left', raw`$$1995 = 12(166) + 3$$ After 166 full turns there are 3 terms, and they are the same as the first 3.`,
    'Add them', raw`$$\sin\tfrac\pi6 + \sin\tfrac\pi3 + \sin\tfrac\pi2$$ $$= \tfrac12 + \tfrac{\sqrt3}{2} + 1 = \tfrac{3 + \sqrt3}{2}$$`)),
  w('trig-identities', '5w2', 'factor', '2022-03', raw`Find the sum of the solutions, in degrees, for the following, where $0° \le x < 360°$. $$\cot x\cos x + \cot x - \cos x - 1 = 0$$`, degrees('270'), steps(
    'Factor by grouping', raw`Take $\cot x$ out of the first two terms: $$\cot x(\cos x + 1) - (\cos x + 1) = 0$$ $$(\cos x + 1)(\cot x - 1) = 0$$`,
    'Set each part to 0', raw`$\cos x = -1$ at 180°. $\cot x = 1$ where $\tan x = 1$, at 45° and 225°.`,
    'Look for a false answer', raw`$\cot x$ is $\frac{\cos x}{\sin x}$, and $\sin 180° = 0$. So $\cot 180°$ has no value, and 180° isn't a solution.`,
    'Add', raw`$$45 + 225 = 270$$`)),

  w('circles', '3w1', 'length', '2005-03', raw`A rope lies along the edge of a round pond with a radius of 30 feet. A fence goes around the pond, 3 feet away from the edge all the way around. How many feet longer is the fence than the rope? Express your answer in terms of $\pi$.`, expression('6π', { units: FEET }), steps(
    'Write both distances', raw`The distance around is $2\pi r$. The fence has a radius of $30 + 3 = 33$: $$\text{fence: } 2\pi(33) = 66\pi$$ $$\text{rope: } 2\pi(30) = 60\pi$$`,
    'Subtract', raw`$$66\pi - 60\pi = 6\pi$$ This is $2\pi \cdot 3$. The size of the pond doesn't matter.`)),
  w('circles', '3w2', 'triangle', '2007-03', raw`A circle is circumscribed about an equilateral triangle with side length 12. Another circle is inscribed in the triangle. Find the distance between the two circles. Express your answer in simplest form.`, expression('2√3', { form: 'simplest' }), steps(
    'Find the height of the triangle', raw`The height cuts the triangle into two 30-60-90 triangles: $$6\sqrt3$$`,
    'Find both radii', raw`Both circles have the same center. It is $\frac23$ of the way down the height. The large radius goes up to the corner, and the small one goes down to the side: $$\tfrac23 \cdot 6\sqrt3 = 4\sqrt3$$ $$\tfrac13 \cdot 6\sqrt3 = 2\sqrt3$$`,
    'Subtract', raw`$$4\sqrt3 - 2\sqrt3 = 2\sqrt3$$`)),
  w('circles', '4w1', 'sphere', '1989-03', raw`A ball 24 cm in diameter rests in a round hole in a table. The hole is 16 cm in diameter. How many centimeters below the surface of the table does the ball extend? Give your answer in simplest radical form.`, expression('12 - 4√5', { form: 'simplest', units: CM }), steps(
    'Draw a right triangle', raw`The ball touches the edge of the hole. The radius of the ball, 12, is the hypotenuse. The radius of the hole, 8, is one leg. The other leg goes from the center of the ball straight down to the table.`,
    'Find the other leg', raw`$$\sqrt{12^2 - 8^2} = \sqrt{80} = 4\sqrt5$$`,
    'Subtract from the radius', raw`The bottom of the ball is 12 below its center, and the table is $4\sqrt5$ below it: $$12 - 4\sqrt5$$`)),
  w('circles', '4w2', 'length', '2013-03', raw`Two wheels are rolled the length of a 15 foot hallway. The larger wheel makes 12 revolutions and the smaller wheel makes 20 revolutions. How many inches greater is the radius of the larger wheel than the radius of the smaller wheel? Give an exact answer.`, expression('3/π', { units: INCHES }), steps(
    'Change to inches', raw`$$15 \cdot 12 = 180$$`,
    'Find the distance around each wheel', raw`One turn rolls the distance around the wheel: $$180 \div 12 = 15$$ $$180 \div 20 = 9$$`,
    'Find each radius', raw`Divide by $2\pi$: $$\frac{15}{2\pi} \text{ and } \frac{9}{2\pi}$$`,
    'Subtract', raw`$$\frac{15}{2\pi} - \frac{9}{2\pi} = \frac{6}{2\pi} = \frac{3}{\pi}$$`)),
  w('circles', '5w1', 'sphere', '2009-03', raw`Four tangent segments are drawn to a sphere from point $P$. The points of tangency form the vertices of a square. The measure of the angle between two opposite tangents from $P$ is 60°. If each tangent segment is 12 units long, how far is $P$ from the sphere? Give an exact answer.`, expression('4√3', { form: 'simplest', units: ['units'] }), steps(
    'Cut the sphere through two opposite tangents', raw`Let $O$ be the center of the sphere and $T$ a point of tangency. By symmetry, $\overline{PO}$ cuts the 60° angle in half, so $m\angle OPT = 30°$.`,
    'Use the right triangle', raw`The radius $\overline{OT}$ is perpendicular to the tangent. So $OTP$ is a 30-60-90 triangle, and $PT = 12$ is the long leg: $$OT = \tfrac{12}{\sqrt3} = 4\sqrt3$$ $$PO = 2 \cdot 4\sqrt3 = 8\sqrt3$$`,
    'Subtract the radius', raw`The closest point of the sphere is on $\overline{PO}$: $$8\sqrt3 - 4\sqrt3 = 4\sqrt3$$`)),
  w('circles', '5w2', 'two', '2007-03', raw`Four round pipes, each with a diameter of 3 inches, are stacked so that their centers are the corners of a square and each pipe touches two others. A circular hoop goes tightly around all four. What is the distance around the hoop, in inches? Round your answer to the nearest tenth.`, number('22.8', { units: INCHES }), steps(
    'Join the centers', raw`The centers of pipes that touch are 3 apart, so they make a square with sides of 3. From the middle of the square to a corner is half of its diagonal: $$\tfrac12 \cdot 3\sqrt2 \approx 2.1213$$`,
    'Find the radius of the hoop', raw`The hoop touches the far side of each pipe, one radius (1.5) past the center: $$2.1213 + 1.5 = 3.6213$$`,
    'Find the distance around', raw`$$2\pi(3.6213) \approx 22.75$$ To the nearest tenth, that is 22.8.`)),

  w('conics', '3w1', 'circle', '2014-03', raw`Each of three different circles, centered at the origin, contains one of the following points: $(3, 8)$, $(-7, 5)$ and $(6, -6)$. What is the equation of the largest circle?`, equation('x^2+y^2=74'), steps(
    'Find each radius squared', raw`A circle centered at the origin is $x^2 + y^2 = r^2$. Put in each point: $$3^2 + 8^2 = 73$$ $$(-7)^2 + 5^2 = 74$$ $$6^2 + (-6)^2 = 72$$`,
    'Use the largest', raw`$$x^2 + y^2 = 74$$`)),
  w('conics', '3w2', 'circle', '2024-03', raw`If the circle $$x^2 + y^2 + 4x - 10y = -20$$ is moved three units to the left and two units down on the same coordinate plane, its new equation will be $$x^2 + y^2 + ax + by = -25$$ Find $a + b$.`, number('4'), steps(
    'Complete the squares', raw`Add 4 and 25 to both sides: $$(x + 2)^2 + (y - 5)^2 = 9$$ The center is $(-2, 5)$.`,
    'Move the center', raw`Three to the left and two down is $(-5, 3)$. The radius stays the same: $$(x + 5)^2 + (y - 3)^2 = 9$$`,
    'Multiply out', raw`$$x^2 + 10x + 25 + y^2 - 6y + 9 = 9$$ $$x^2 + y^2 + 10x - 6y = -25$$`,
    'Add', raw`$$a + b = 10 + (-6) = 4$$`)),
  w('conics', '4w1', 'tangent', '2007-03', raw`Tangent segments are drawn from the point $(50, 0)$ to circles centered at the origin. The lengths of the tangent segments and the radii are natural numbers. If the circle equations are written in the form $x^2 + y^2 = r^2$, find the sum of all $r$ that fit.`, number('132'), steps(
    'Draw the right triangle', raw`A radius is perpendicular to a tangent. The radius and the tangent are the legs, and the 50 from the origin to the point is the hypotenuse: $$r^2 + t^2 = 2500$$`,
    'Find the whole number legs', raw`Two kinds of right triangles have a hypotenuse of 50: $$10 \cdot (3, 4, 5) = (30, 40, 50)$$ $$2 \cdot (7, 24, 25) = (14, 48, 50)$$`,
    'Add', raw`Either leg can be the radius: $$30 + 40 + 14 + 48 = 132$$`)),
  w('conics', '4w2', 'oval', '2024-03', raw`An ellipse is internally tangent to the circle $$x^2 + y^2 - 8x + 2y - 64 = 0$$ at the endpoints of a diameter, and has an area exactly one third the area of the circle. Find the length of the minor axis of the ellipse. Hint: the area of an ellipse is $\pi ab$, where $a$ is half of the major axis and $b$ is half of the minor axis.`, number('6', { units: ['units'] }), steps(
    'Find the radius', raw`Add 16 and 1 to both sides to complete the squares: $$(x - 4)^2 + (y + 1)^2$$ $$= 64 + 16 + 1 = 81$$ The radius is 9, and the area is $81\pi$.`,
    'Find b', raw`The ellipse touches the circle at both ends of a diameter, so $a = 9$. Its area is a third of $81\pi$: $$9\pi b = 27\pi$$ $$b = 3$$`,
    'Double it', raw`The minor axis is $2b = 6$.`)),
  w('conics', '5w1', 'parabola', '1997-03', raw`The latus rectum of the parabola $P$ is the vertical diameter of the circle $$x^2 + y^2 + 4x - 10y - 7 = 0$$ Find all possible equations for $P$.`, equations('(y-5)^2=12(x+5)', '(y-5)^2=-12(x-1)'), steps(
    'Find the circle', raw`Add 4 and 25 to both sides: $$(x + 2)^2 + (y - 5)^2$$ $$= 7 + 4 + 25 = 36$$ The center is $(-2, 5)$ and the radius is 6.`,
    'Find p', raw`The latus rectum is a chord through the focus, and it is $4p$ long. Here it is a diameter, 12: $$4p = 12$$ $$p = 3$$ Its middle, $(-2, 5)$, is the focus.`,
    'Find the vertices', raw`The latus rectum is vertical, so the parabola opens sideways. The vertex is 3 to the left of the focus, $(-5, 5)$, or 3 to the right of it, $(1, 5)$.`,
    'Write the equations', raw`From $(-5, 5)$ it opens right, and from $(1, 5)$ it opens left: $$(y - 5)^2 = 12(x + 5)$$ $$(y - 5)^2 = -12(x - 1)$$`,
    'Check', raw`The top of the diameter is $(-2, 11)$. In both equations the left side is $6^2 = 36$. The right sides are $12 \cdot 3$ and $-12(-3)$, both 36.`)),
  w('conics', '5w2', 'branches', '1995-03', raw`The endpoints of the conjugate axis of a hyperbola are the vertices of the parabolas $y = x^2$ and $y = 18 - x^2$. The endpoints of the transverse axis are the points of intersection of the parabolas. Find the equation of the hyperbola.`, equation('x^2/9-(y-9)^2/81=1'), steps(
    'Find the vertices of the parabolas', raw`They are $(0, 0)$ and $(0, 18)$. The center of the hyperbola is halfway between, $(0, 9)$, and $b = 9$.`,
    'Find where the parabolas meet', raw`$$x^2 = 18 - x^2$$ $$x^2 = 9$$ They meet at $(3, 9)$ and $(-3, 9)$, so $a = 3$.`,
    'Write the equation', raw`The transverse axis goes sideways, so the $x$ part is the positive one: $$\frac{x^2}{9} - \frac{(y - 9)^2}{81} = 1$$`,
    'Check', raw`At $(3, 9)$: $$\tfrac99 - \tfrac{0}{81} = 1$$`)),

  w('statistics', '3w1', 'numbers', '2000-03', raw`Find the product $324_5 \times 23_5$ in base five.`, number('14112'), steps(
    'Change to base 10', raw`In base five the places are 25, 5 and 1: $$324_5 = 3(25) + 2(5) + 4 = 89$$ $$23_5 = 2(5) + 3 = 13$$`,
    'Multiply', raw`$$89 \cdot 13 = 1157$$`,
    'Change to base five', raw`The places are 625, 125, 25, 5 and 1. Take out as many of each as you can: $$1157 - 1(625) = 532$$ $$532 - 4(125) = 32$$ $$32 - 1(25) = 7$$ $$7 - 1(5) = 2$$ The product is $14112_5$.`)),
  w('statistics', '3w2', 'numbers', '2025-03', raw`$a$, $b$, $c$ are positive integers such that $a < b < c$ and $abc = 36$. There are four such groups. Find the sum of the mean, median and mode of these 12 numbers. Give an exact answer.`, number('55/6'), steps(
    'List the groups', raw`$(1, 2, 18)$, $(1, 3, 12)$, $(1, 4, 9)$ and $(2, 3, 6)$`,
    'Put the numbers in order', raw`1, 1, 1, 2, 2, 3, 3, 4, 6, 9, 12, 18`,
    'Find the three values', raw`They add up to 62, so the mean is $62 \div 12 = \frac{31}{6}$. The 6th and 7th numbers are both 3, so the median is 3. The mode is 1.`,
    'Add', raw`$$\tfrac{31}{6} + 3 + 1 = \tfrac{55}{6}$$`)),
  w('statistics', '4w1', 'numbers', '1997-03', raw`188 is expressed as the sum of two primes $a$ and $b$. Find $a$ and $b$ so that $b - a$ is positive and as small as possible. Write your answer as $(a, b)$.`, pair('79', '109'), steps(
    'Start near the middle', raw`Half of 188 is 94. The two numbers are the same distance from 94, one below and one above. Both have to be odd.`,
    'Test the pairs', raw`$93 + 95$: 95 is $5 \cdot 19$. $91 + 97$: 91 is $7 \cdot 13$. $89 + 99$: 99 is $9 \cdot 11$. $87 + 101$: 87 is $3 \cdot 29$. $85 + 103$: 85 is $5 \cdot 17$. $83 + 105$: 105 is $5 \cdot 21$. $81 + 107$: 81 is $9 \cdot 9$. $79 + 109$: both are prime.`)),
  w('statistics', '4w2', 'numbers', '2022-03', raw`Consider all the decimal numbers 0.01, 0.02, 0.03, . . . , 0.97, 0.98, 0.99. How many of them have a denominator of 20 when they are written as a fraction in simplest form?`, number('8'), steps(
    'Find which ones can work', raw`$\frac{1}{20} = 0.05$, so they have to be multiples of 0.05. That is $\frac{1}{20}$, $\frac{2}{20}$, and so on up to $\frac{19}{20}$.`,
    'Keep the ones that don’t reduce', raw`The top can't have a factor of 2 or 5, or the fraction would reduce. The tops that are left are 1, 3, 7, 9, 11, 13, 17 and 19.`,
    'Count them', raw`There are 8.`)),
  w('statistics', '5w1', 'numbers', '2001-03', raw`How many 3-digit numbers in base 6 are also 3-digit numbers in base 9?`, number('135'), steps(
    'Find the base 6 numbers', raw`Three digits in base 6 go from $6^2 = 36$ to $6^3 - 1 = 215$.`,
    'Find the base 9 numbers', raw`Three digits in base 9 go from $9^2 = 81$ to $9^3 - 1 = 728$.`,
    'Count the ones in both', raw`Both are true from 81 to 215. Count both ends: $$215 - 81 + 1 = 135$$`)),
  w('statistics', '5w2', 'groups', '2007-03', raw`A set of $n$ numbers has a mean of $2n$. Some of the numbers, $m$ of them $(m < n)$, have a mean of $2m$. What is the mean of the remaining $n - m$ numbers? Be sure your answer is in simplest form.`, expression('2n+2m', { form: 'polynomial' }), steps(
    'Find the sums', raw`The sum is the mean times how many there are. The whole set adds up to $n \cdot 2n = 2n^2$, and the $m$ numbers add up to $2m^2$.`,
    'Divide what is left', raw`The rest add up to $2n^2 - 2m^2$, and there are $n - m$ of them: $$\frac{2n^2 - 2m^2}{n - m} = \frac{2(n - m)(n + m)}{n - m}$$`,
    'Cancel', raw`$$2(n + m) = 2n + 2m$$`,
    'Check with numbers', raw`Try $n = 3$ and $m = 1$. The set has a mean of 6, so its sum is 18. One number is 2. The other two add up to 16, and their mean is 8. The answer gives $2(3) + 2(1) = 8$ too.`)),
];
