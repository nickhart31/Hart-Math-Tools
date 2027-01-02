// March 2007, Meet 5. See `older` in helpers.js.
import { raw, number, expression, pair, trig, equation, values, steps, q, review, older5 } from './helpers.js';

export default older5('2007-03', 'March 2007', {
  'algebraic-fractions': [
    q(raw`Solve the following equation: $$\frac{3}{y - 3} = \frac{6}{y^2 - 9}$$`, number('-1'), steps(
      'Clear the fractions', raw`Multiply by $(y - 3)(y + 3)$: $$3(y + 3) = 6$$`,
      'Solve', raw`$$y + 3 = 2$$ $$y = -1$$ It doesn't make a bottom 0.`)),
    q(raw`Find the values of $C$ and $D$, if $$\frac{C}{x - 2} + \frac{D}{x + 1} = \frac{6x}{x^2 - x - 2}$$ is an identity. Write your answer as $(C, D)$.`, pair('4', '2'), steps(
      'Clear the fractions', raw`$$C(x + 1) + D(x - 2) = 6x$$`,
      'Use x = 2', raw`$$3C = 12$$ $$C = 4$$`,
      'Use x = −1', raw`$$-3D = -6$$ $$D = 2$$`)),
    q(raw`Simplify. Assume no denominator equals zero. $$\frac{x^3 + 5x^2 + 6x}{4 - y - 4x} \cdot \frac{16x^2 + 8y - y^2 - 16}{x^2(x + 2) - x(x + 2) - 12(x + 2)}$$`, expression('(-4x^2+xy-4x)/(x-4)', { form: 'fraction' }), steps(
      'Factor the first fraction', raw`$$\frac{x(x + 2)(x + 3)}{-(4x + y - 4)}$$`,
      'Factor the second top', raw`It is $16x^2 - (y - 4)^2$: $$(4x + y - 4)(4x - y + 4)$$`,
      'Factor the second bottom', raw`$$(x + 2)(x^2 - x - 12)$$ $$= (x + 2)(x - 4)(x + 3)$$`,
      'Cancel', raw`$$\frac{-x(4x - y + 4)}{x - 4} = \frac{-4x^2 + xy - 4x}{x - 4}$$`)),
  ],
  'trig-identities': [
    q(raw`Simplify, reducing the expression to a real number or to an expression involving exactly one of the six trig functions. $$\frac{1}{\sec x}(\tan x + \cot x)$$`, trig('csc(x)', 'one trig function'), steps(
      'Add inside the parentheses', raw`$$\frac{\sin x}{\cos x} + \frac{\cos x}{\sin x} = \frac{1}{\sin x\cos x}$$`,
      'Multiply', raw`$\frac{1}{\sec x} = \cos x$: $$\frac{\cos x}{\sin x\cos x} = \frac{1}{\sin x} = \csc x$$`)),
    q(raw`Solve for $\theta$, where $0° \le \theta < 360°$: $$\cos^4 2\theta - \sin^2 2\theta = 1$$`, values('0', '90', '180', '270'), steps(
      'Use one function', raw`Let $c = \cos^2 2\theta$. Then $\sin^2 2\theta = 1 - c$: $$c^2 - (1 - c) = 1$$ $$c^2 + c - 2 = 0$$ $$(c - 1)(c + 2) = 0$$`,
      'Solve', raw`A square can't be $-2$, so $\cos^2 2\theta = 1$. Then $2\theta$ is a multiple of 180°, and $\theta$ is a multiple of 90°.`,
      'List them', raw`0°, 90°, 180° and 270°`),
    review('wording', raw`It asks for all solutions. The key says $90°k$ or $\frac{\pi k}{2}$, where $k$ is an integer.`, raw`It asks only for $0° \le \theta < 360°$.`, raw`An endless list can be typed in many ways, so the app can't check it well. These four are the key's answer for one turn.`)),
    q(raw`Find $\tan 105°$. Give an exact answer in simplest form.`, expression('-2-√3', { form: 'simplest' }), steps(
      'Split the angle', raw`$105° = 60° + 45°$: $$\frac{\tan 60° + \tan 45°}{1 - \tan 60°\tan 45°} = \frac{\sqrt3 + 1}{1 - \sqrt3}$$`,
      'Clear the root', raw`Multiply the top and the bottom by $1 + \sqrt3$: $$\frac{4 + 2\sqrt3}{-2} = -2 - \sqrt3$$`)),
  ],
  circles: [
    q(raw`A circle is circumscribed about an equilateral triangle with side length 2. Another circle is inscribed in the triangle. Find the distance between the two circles. Express your answer in simplest form.`, expression('√3/3', { form: 'simplest' }), steps(
      'Find the height', raw`The height of the triangle is $\sqrt3$.`,
      'Find the radii', raw`The center is $\frac23$ of the way down. The large radius is $\frac23\sqrt3$ and the small one is $\frac13\sqrt3$.`,
      'Subtract', raw`$$\tfrac23\sqrt3 - \tfrac13\sqrt3 = \tfrac{\sqrt3}{3}$$`)),
    q(raw`Eight congruent spheres are packed into a cube of edge length $e$, so that each of the spheres is tangent to three faces of the cube and also tangent to three other spheres. What is the distance between the centers of two spheres which are in opposite corners, one on the top and one on the bottom? Express your answer in simplest and exact form.`, expression('e√3/2', { form: 'simplest' }), steps(
      'Find the radius', raw`Two spheres fit along an edge, so four radii make $e$: $$r = \tfrac e4$$`,
      'Find the small cube', raw`The eight centers make a cube with edges of $2r = \frac e2$.`,
      'Find its diagonal', raw`A cube's diagonal is $\sqrt3$ times its edge: $$\tfrac e2\sqrt3 = \tfrac{e\sqrt3}{2}$$`)),
    q(raw`To tightly bind together three cylindrical barrels, each with a diameter of 2 feet, a circular hoop is to be formed from metal strapping. What is the minimum length of strap required, in feet? Consider only the inside circumference of the strap. Round your answer to the nearest tenth.`, number('13.5', { units: ['feet', 'ft'] }), steps(
      'Join the centers', raw`The centers of the barrels make an equilateral triangle with sides of 2. Its middle is $\frac{2}{\sqrt3} \approx 1.1547$ from each corner.`,
      'Find the hoop’s radius', raw`Add the barrel's radius, 1: $$r \approx 2.1547$$`,
      'Find the circumference', raw`$$2\pi(2.1547) \approx 13.5$$`)),
  ],
  conics: [
    q(raw`Find the center and radius of the circle $x^2 - 4x + y^2 + 10y = 7$. If the center is $(h, k)$ and the radius is $r$, write your answer as $(h, k, r)$.`, pair('2', '-5', '6'), steps(
      'Complete the squares', raw`$$(x - 2)^2 + (y + 5)^2 = 7 + 4 + 25 = 36$$`,
      'Read the parts', raw`The center is $(2, -5)$ and the radius is 6.`)),
    q(raw`Tangent segments are drawn from the point $(25, 0)$ to circles centered at the origin. The lengths of the tangent segments and radii are natural numbers. If the circle equations are written in the form of $x^2 + y^2 = r^2$, find the sum of all $r$ that produce circles of these specifications.`, number('66'), steps(
      'Draw the right triangle', raw`The radius and the tangent are legs, and 25 is the hypotenuse: $$r^2 + t^2 = 625$$`,
      'Find the whole number legs', raw`They are 7 and 24, or 15 and 20. Either leg can be the radius.`,
      'Add', raw`$$7 + 24 + 15 + 20 = 66$$`)),
    q(raw`Find the equation, in $$\frac{(x - h)^2}{a^2} + \frac{(y - k)^2}{b^2} = 1$$ form, for the ellipse described as the set of all points $P$ whose distances from the points $(7, 2)$ and $(3, 2)$ add up to 12.`, equation('(x-5)^2/36+(y-2)^2/32=1'), steps(
      'Find the center and c', raw`The two points are the foci. The center is $(5, 2)$ and $c = 2$.`,
      'Find a and b', raw`$2a = 12$, so $a = 6$: $$b^2 = 36 - 4 = 32$$`,
      'Write the equation', raw`$$\frac{(x - 5)^2}{36} + \frac{(y - 2)^2}{32} = 1$$`)),
  ],
  statistics: [
    q(raw`The Spiranic High School's girls' basketball team finished 6 games with 37 points, 5 games with 42 points, 4 games with 53 points, and 3 games with 49 points. If the mean is rounded to the nearest whole number, what is the sum of the mean, median and mode of these game scores?`, number('123'), steps(
      'Find the mean', raw`There are 18 games: $$222 + 210 + 212 + 147 = 791$$ $$791 \div 18 \approx 43.9$$ That rounds to 44.`,
      'Find the median and mode', raw`The 9th and 10th scores are both 42, so the median is 42. The mode is 37.`,
      'Add', raw`$$44 + 42 + 37 = 123$$`)),
    q(raw`Find the set of six integers such that the mean is 19, the mode is 21, the median is 20, the range is 10 and the maximum is 24. List the numbers in increasing order.`, pair('14', '15', '19', '21', '21', '24'), steps(
      'Find the ends', raw`The maximum is 24 and the range is 10, so the minimum is 14.`,
      'Find the middle', raw`The mode is 21, so there are at least two 21s. The median is 20, so the 3rd and 4th numbers add up to 40. They are 19 and 21, and the 5th is 21.`,
      'Find the last one', raw`The sum is $6(19) = 114$: $$114 - (14 + 19 + 21 + 21 + 24) = 15$$`),
    review('wording', raw`The maximum is 25.`, raw`The maximum is 24.`, raw`With a maximum of 25, the smallest number is 15, and the one after it would have to be 13. The key's set has a maximum of 24, and it fits everything else.`)),
    q(raw`A set of $n$ numbers has a mean, or average, of $n$. A proper subset of this set has $m$ elements $(m < n)$ whose mean is $m$. What is the mean of the remaining $n - m$ numbers? Be sure your answer is in simplest form.`, expression('n+m', { form: 'polynomial' }), steps(
      'Find the sums', raw`The whole set adds up to $n^2$. The subset adds up to $m^2$.`,
      'Divide', raw`$$\frac{n^2 - m^2}{n - m} = \frac{(n - m)(n + m)}{n - m}$$ $$= n + m$$`)),
  ],
});
