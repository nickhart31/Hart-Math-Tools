// March 2016, Meet 5. See `older` in helpers.js.
import { raw, number, expression, pair, trig, equation, values, steps, q, p, review, older5 } from './helpers.js';

export default older5('2016-03', 'March 2016', {
  'algebraic-fractions': [
    q(raw`Simplify: $$\frac{1}{x - 1} - \frac{1}{x + 1} + \frac{2x}{x^2 - 1}$$`, expression('2/(x-1)', { form: 'fraction' }), steps(
      'Use one denominator', raw`$$\frac{(x + 1) - (x - 1) + 2x}{(x + 1)(x - 1)}$$`,
      'Simplify', raw`$$\frac{2(x + 1)}{(x + 1)(x - 1)} = \frac{2}{x - 1}$$`)),
    q(raw`Factor completely: $$\begin{aligned} &abc - abz + acy - ayz \\ &- bcx + bxz - cxy + xyz \end{aligned}$$`, expression('(c-z)(b+y)(a-x)', { form: 'factored completely' }), steps(
      'Group by a and x', raw`$$a(bc - bz + cy - yz)$$ $$- x(bc - bz + cy - yz)$$`,
      'Factor the part they share', raw`$$b(c - z) + y(c - z) = (c - z)(b + y)$$`,
      'Write the answer', raw`$$(c - z)(b + y)(a - x)$$`)),
    q(raw`Solve the following equation where $x \ne 0$: $$\frac{x + 1}{x^2} - \frac{1}{x^3} = \frac{x + 3}{4x}$$`, values('1', '2', '-2'), steps(
      'Multiply by 4x³', raw`$$4x(x + 1) - 4 = x^2(x + 3)$$ $$x^3 - x^2 - 4x + 4 = 0$$`,
      'Factor by grouping', raw`$$x^2(x - 1) - 4(x - 1) = 0$$ $$(x - 1)(x - 2)(x + 2) = 0$$`,
      'Solve', raw`$x$ is 1, 2 or $-2$.`)),
  ],
  'trig-identities': [
    q(raw`Find all values of $x$ where $0° \le x < 360°$ and $\tan x = 1$.`, values('45', '225'), steps(
      'Find the first angle', raw`$\tan 45° = 1$`,
      'Add 180°', raw`Tangent repeats every 180°: 225° works too.`)),
    q(raw`Express in simplest form: $$\frac{\sin x - 1}{\cos x} - \frac{\cos x}{\sin x + 1}$$`, trig('-2cos(x)/(sin(x)+1)', 'fraction', { help: 'Write one fraction, like (sin x + 2)/cos x.' }), steps(
      'Use one denominator', raw`$$\frac{\sin^2 x - 1 - \cos^2 x}{\cos x(\sin x + 1)}$$`,
      'Simplify the top', raw`$\sin^2 x - 1 = -\cos^2 x$, so the top is $-2\cos^2 x$.`,
      'Cancel', raw`$$\frac{-2\cos x}{\sin x + 1}$$ This is also equal to $\frac{2\sin x - 2}{\cos x}$.`)),
    q(raw`Find all values of $\theta$, where $0° \le \theta < 360°$, if $$\sqrt3\sec^2\theta + 2\tan\theta = 2\sqrt3$$`, values('30', '120', '210', '300'), steps(
      'Use one function', raw`Let $t = \tan\theta$: $$\sqrt3(1 + t^2) + 2t - 2\sqrt3 = 0$$ $$\sqrt3t^2 + 2t - \sqrt3 = 0$$`,
      'Factor', raw`$$(\sqrt3t - 1)(t + \sqrt3) = 0$$`,
      'Find the angles', raw`$\tan\theta = \frac{1}{\sqrt3}$ at 30° and 210°. $\tan\theta = -\sqrt3$ at 120° and 300°.`)),
  ],
  circles: [
    q(raw`Find the length of the arc of a circle which is subtended by a central angle of 150° if the radius of the circle is 42 cm.`, expression('35π', { units: ['cm'] }), steps(
      'Find the circumference', raw`$$2\pi(42) = 84\pi$$`,
      'Take the part', raw`$$\tfrac{150}{360}(84\pi) = 35\pi$$`)),
    q(raw`Two parallel planes each intersect the same sphere. One passes through the center of the sphere and the other bisects a radius perpendicularly. Find the ratio of the area of the larger circle of intersection to that of the smaller circle of intersection of the planes and the sphere.`, number('4/3', { also: ['1.3333333333'] }), steps(
      'Find the small radius', raw`Let the sphere's radius be 2. The second plane is 1 from the center: $$\sqrt{2^2 - 1^2} = \sqrt3$$`,
      'Compare the areas', raw`$$\frac{\pi(2)^2}{\pi(\sqrt3)^2} = \frac43$$`)),
    q(raw`In the figure, $P$ is the point of tangency of segment $AP$. $AT = 3x - 6$, $MR = 5x - 12$, $MQ = 4x - 4$, $PM = 2x + 1$ and $MT = x + 2$. Find $AP$.`, number('12'), steps(
      'Use the two chords', raw`$$PM \cdot MR = MQ \cdot MT$$ $$(2x + 1)(5x - 12) = (4x - 4)(x + 2)$$`,
      'Solve', raw`$$10x^2 - 19x - 12 = 4x^2 + 4x - 8$$ $$6x^2 - 23x - 4 = 0$$ $$(6x + 1)(x - 4) = 0$$ Lengths are positive, so $x = 4$.`,
      'Use the tangent and the secant', raw`$AT = 6$ and $AQ = 6 + 6 + 12 = 24$: $$AP^2 = 6 \cdot 24 = 144$$ $$AP = 12$$`), { figure: 'o5-2016-5' }),
  ],
  conics: [
    q(raw`Find the center and the radius of the circle whose equation is $x^2 + y^2 + 6x - 6y + 14 = 0$. If the center is $(h, k)$ and the radius is $r$, write your answer as $(h, k, r)$.`, pair('-3', '3', '2'), steps(
      'Complete the squares', raw`$$(x + 3)^2 + (y - 3)^2 = -14 + 9 + 9 = 4$$`,
      'Read the parts', raw`The center is $(-3, 3)$ and the radius is 2.`)),
    q(raw`Find the equation of the parabola whose directrix is $y = -4$ and focus is $(-2, 2)$. Write the equation in the form $y = ax^2 + bx + c$ or $x = ay^2 + by + c$.`, equation('y=x^2/12+x/3-2/3'), steps(
      'Find the vertex and p', raw`The vertex is halfway between the focus and the directrix, $(-2, -1)$, and $p = 3$: $$(x + 2)^2 = 12(y + 1)$$`,
      'Solve for y', raw`$$y = \tfrac{1}{12}(x^2 + 4x + 4) - 1$$ $$y = \tfrac{1}{12}x^2 + \tfrac13x - \tfrac23$$`)),
    q(raw`The endpoints of the major axis of an ellipse are $(-7, 5)$ and $(1, 5)$. The eccentricity is $\frac{\sqrt3}{2}$. What is the equation of the ellipse in the form $$\frac{(x - h)^2}{a^2} + \frac{(y - k)^2}{b^2} = 1?$$`, equation('(x+3)^2/16+(y-5)^2/4=1'), steps(
      'Find the center and a', raw`The center is $(-3, 5)$ and $a = 4$.`,
      'Find c and b', raw`$$c = 4 \cdot \tfrac{\sqrt3}{2} = 2\sqrt3$$ $$b^2 = 16 - 12 = 4$$`,
      'Write the equation', raw`$$\frac{(x + 3)^2}{16} + \frac{(y - 5)^2}{4} = 1$$`)),
  ],
  statistics: [
    q(raw`Find the absolute value of the difference between the median and the mean of the following data set: $\{4, 0, -1, 7, 6, 3\}$.`, number('1/3'), steps(
      'Find the median', raw`In order, they are $-1$, 0, 3, 4, 6, 7. The median is $3\frac12$.`,
      'Find the mean', raw`$$19 \div 6 = 3\tfrac16$$`,
      'Subtract', raw`$$3\tfrac12 - 3\tfrac16 = \tfrac13$$`)),
    q(raw`Find the sum of the mean, median, mode, and range of the following data. $$\begin{array}{l|ccccc} \text{size} & 1 & 2 & 3 & 4 & 5 \\ \hline \text{frequency} & 5 & 15 & 5 & 10 & 5 \end{array}$$`, number('11.375'), steps(
      'Find the mean', raw`There are 40 numbers: $$5 + 30 + 15 + 40 + 25 = 115$$ $$115 \div 40 = 2.875$$`,
      'Find the median', raw`The 20th number is 2 and the 21st is 3, so the median is 2.5.`,
      'Find the mode and range', raw`The mode is 2, and the range is $5 - 1 = 4$.`,
      'Add', raw`$$2.875 + 2.5 + 2 + 4 = 11.375$$`)),
    q(raw`Seven data points are each one-digit numbers. The range of the data points is 5. There are two modes which have a difference of 2 and each mode occurs twice. The median is one of the modes. Six of the seven data points are prime numbers. There is more than one set like this. Add up every number in every such set.`, number('99'), steps(
      'List the primes', raw`The one-digit primes are 2, 3, 5 and 7. Two of them are there twice and the other two once. That makes the six primes, and the range is $7 - 2 = 5$.`,
      'Use the seventh number', raw`It isn't prime, and it is between 2 and 7, so it is 4 or 6.`,
      'Try modes 3 and 5', raw`2, 3, 3, 4, 5, 5, 7 has a median of 4, which isn't a mode. 2, 3, 3, 5, 5, 6, 7 has a median of 5, so it works. It adds up to 31.`,
      'Try modes 5 and 7', raw`2, 3, 4, 5, 5, 7, 7 works and adds up to 33. 2, 3, 5, 5, 6, 7, 7 works and adds up to 35.`,
      'Add the sets', raw`$$31 + 33 + 35 = 99$$`),
    review('wording', raw`“Find the sum of all possible data points that satisfy these conditions.”`, raw`It says there is more than one set, and to add up every number in every set.`, raw`The PDF could also mean each different number once, which is $2 + 3 + 4 + 5 + 6 + 7 = 27$. The key's 99 is the sum of all three sets.`)),
  ],
  team: [
    p('statistics', raw`The launch angles of a water-propelled rocket were 45°, 60°, 60°, 30°, 45° and 60°. Find the exact value of (the mean minus the median) of the sines of the angles.`, expression('(1-√2)/12', { form: 'simplest' }), steps(
      'Find the mean of the sines', raw`$$\frac{\frac12 + 2 \cdot \frac{\sqrt2}{2} + 3 \cdot \frac{\sqrt3}{2}}{6} = \tfrac{1}{12} + \tfrac{\sqrt2}{6} + \tfrac{\sqrt3}{4}$$`,
      'Find the median', raw`In order, the middle two are $\sin 45°$ and $\sin 60°$: $$\tfrac12\left(\tfrac{\sqrt2}{2} + \tfrac{\sqrt3}{2}\right) = \tfrac{\sqrt2}{4} + \tfrac{\sqrt3}{4}$$`,
      'Subtract', raw`$$\tfrac{1}{12} + \tfrac{2\sqrt2}{12} - \tfrac{3\sqrt2}{12} = \tfrac{1 - \sqrt2}{12}$$`)),
    p('algebraic-fractions', raw`Simplify, where $x \ne y$ and neither is equal to 0: $$(-x^{-1})^{-1} + (x^{-1} - y^{-1})^{-1}$$`, expression('x^2/(y-x)', { form: 'fraction' }), steps(
      'Simplify each part', raw`$$(-x^{-1})^{-1} = -x$$ $$\left(\frac1x - \frac1y\right)^{-1} = \left(\frac{y - x}{xy}\right)^{-1} = \frac{xy}{y - x}$$`,
      'Add', raw`$$\frac{-x(y - x) + xy}{y - x} = \frac{x^2}{y - x}$$`)),
    p('trig-identities', raw`Given right triangle $ABC$. Find the largest possible value of $\sin A + \sin B + \sin C$.`, expression('√2+1', { form: 'simplest' }), steps(
      'Use the right angle', raw`Let $C$ be the right angle. Then $\sin C = 1$ and $\sin B = \cos A$.`,
      'Make the rest as large as you can', raw`$$\sin A + \cos A = \sqrt2\sin(A + 45°)$$ The largest value is $\sqrt2$, when $A = 45°$.`,
      'Add', raw`$$\sqrt2 + 1 \approx 2.4142$$`)),
    p('conics', raw`Circle $O$ has equation $x^2 + y^2 - 8x - 6y + 9 = 0$. Circle $P$ has equation $x^2 + y^2 - 8x - 6y + \frac{75}{4} = 0$. Circle $Q$ is tangent to both circles. Find the radii of all possible circles $Q$.`, values('3/4', '13/4'), steps(
      'Find the two circles', raw`Both have the center $(4, 3)$: $$r^2 = 25 - 9 = 16$$ $$r^2 = 25 - \tfrac{75}{4} = \tfrac{25}{4}$$ The radii are 4 and $\frac52$.`,
      'Put Q between them', raw`If $Q$ doesn't go around the small circle, its diameter is $4 - \frac52 = \frac32$. Its radius is $\frac34$.`,
      'Put Q around the small one', raw`If it does, its diameter is $4 + \frac52 = \frac{13}{2}$. Its radius is $\frac{13}{4}$.`)),
    p('circles', raw`The distance between the centers $A$ and $C$ of these two circles is 25. $AP = 9$ and $CQ = 6$. Find the length of internal tangent segment $BD$.`, number('20'), steps(
      'Draw a right triangle', raw`The radii $AB$ and $CD$ are both perpendicular to $BD$, on opposite sides of it. Slide $CD$ along to make one leg of $9 + 6 = 15$.`,
      'Solve', raw`$$BD = \sqrt{25^2 - 15^2} = 20$$`), { figure: 'o5-2016-team' }),
    p('circles', raw`A sphere has a radius of 25. The plane of a Cartesian coordinate system intersects the sphere in a circle whose equation is $$x^2 + y^2 - 40x + 20y + 100 = 0$$ How far from the center of the circle is the closest point of the sphere?`, number('10'), steps(
      'Find the circle', raw`$$(x - 20)^2 + (y + 10)^2 = 400$$ Its radius is 20.`,
      'Find the sphere’s center', raw`$$\sqrt{25^2 - 20^2} = 15$$ It is 15 from the circle's center.`,
      'Go the other way', raw`The closest point is straight out from the sphere's center: $$25 - 15 = 10$$`)),
    p('conics', raw`Find the $x$-coordinate of the vertex of the parabola passing through the points $(1, 1)$, $(4, -1)$ and $(8, 3)$ which opens upwards.`, number('3.9'), steps(
      'Use y = ax² + bx + c', raw`$$a + b + c = 1$$ $$16a + 4b + c = -1$$ $$64a + 8b + c = 3$$`,
      'Subtract to lose c', raw`$$15a + 3b = -2$$ $$48a + 4b = 4$$`,
      'Solve', raw`The second gives $b = 1 - 12a$: $$15a + 3 - 36a = -2$$ $$a = \tfrac{5}{21} \qquad b = -\tfrac{39}{21}$$`,
      'Find the vertex', raw`$$-\frac{b}{2a} = \frac{39}{10} = 3.9$$`)),
    p('trig-identities', raw`Simplify completely in terms of $\csc x$: $$\frac{\dfrac{\sin 2x}{\sin x\cos x} + \dfrac{1 - \sin^2 x}{(1 + \tan^2 x)^{-1}}}{\dfrac{\sec^2 x - \tan^2 x}{\csc x}}$$`, trig('3csc(x)', 'trig without fractions'), steps(
      'Simplify the top', raw`$$\frac{2\sin x\cos x}{\sin x\cos x} = 2$$ $(1 + \tan^2 x)^{-1} = \cos^2 x$, so the second part is $\frac{\cos^2 x}{\cos^2 x} = 1$.`,
      'Simplify the bottom', raw`$$\sec^2 x - \tan^2 x = 1$$ The bottom is $\frac{1}{\csc x}$.`,
      'Divide', raw`$$3 \div \frac{1}{\csc x} = 3\csc x$$`)),
    p('conics', raw`The vertices of a hyperbola are the endpoints of the minor axis of the ellipse $$16x^2 + 25y^2 - 64x - 250y + 289 = 0$$ The eccentricity of the hyperbola is 1.25. Exactly how far apart are the 2 points on the hyperbola which have an $x$-coordinate of 4?`, expression('8√13/3', { form: 'simplest' }), steps(
      'Find the ellipse', raw`$$16(x - 2)^2 + 25(y - 5)^2 = 400$$ $$\frac{(x - 2)^2}{25} + \frac{(y - 5)^2}{16} = 1$$ The minor axis is vertical, with $b = 4$.`,
      'Find the hyperbola', raw`The center is $(2, 5)$ and $a = 4$. $c = 1.25(4) = 5$, so $b = 3$: $$\frac{(y - 5)^2}{16} - \frac{(x - 2)^2}{9} = 1$$`,
      'Use x = 4', raw`$$(y - 5)^2 = 16\left(1 + \tfrac49\right) = \tfrac{208}{9}$$ $$y - 5 = \pm\tfrac{4\sqrt{13}}{3}$$`,
      'Find the distance', raw`$$2 \cdot \tfrac{4\sqrt{13}}{3} = \tfrac{8\sqrt{13}}{3}$$`)),
  ],
});
