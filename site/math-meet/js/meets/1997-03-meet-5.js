// March 1997, Meet 5. See `older` in helpers.js.
import { raw, number, degrees, expression, pair, trig, equations, complex, values, steps, q, review, older5 } from './helpers.js';

export default older5('1997-03', 'March 1997', {
  'algebraic-fractions': [
    q(raw`If $$(x - 2a)(x + 4) = x^2 - 7x + 3b$$ is an identity, solve for $b$.`, number('-44/3'), steps(
      'Multiply it out', raw`$$x^2 + (4 - 2a)x - 8a$$`,
      'Match the x terms', raw`$$4 - 2a = -7$$ $$a = \tfrac{11}{2}$$`,
      'Match the numbers', raw`$$3b = -8a = -44$$ $$b = -\tfrac{44}{3}$$`)),
    q(raw`Solve for $y$: $$\frac{2y - 1}{y + 3} + \frac{1}{y^2 + y - 6} = \frac{y - 4}{2 - y}$$`, values('3', '-1'), steps(
      'Factor and turn one around', raw`$y^2 + y - 6 = (y + 3)(y - 2)$, and the right side is $-\frac{y - 4}{y - 2}$.`,
      'Clear the fractions', raw`$$(2y - 1)(y - 2) + 1 = -(y - 4)(y + 3)$$ $$2y^2 - 5y + 3 = -y^2 + y + 12$$`,
      'Solve', raw`$$3y^2 - 6y - 9 = 0$$ $$3(y - 3)(y + 1) = 0$$ $y = 3$ or $y = -1$. Neither makes a bottom 0.`)),
    q(raw`Sudden Sam drove his sports car around a 12-km race track for his speed trials. His average speed for the second trial was 2 km/min less than for his first trial. The total time for his two trials was $3\frac12$ minutes. What was his time for the first trial?`, number('3/2', { units: ['min', 'minutes'] }), steps(
      'Write an equation', raw`Let $s$ be his first speed: $$\frac{12}{s} + \frac{12}{s - 2} = \frac72$$`,
      'Solve', raw`$$24(s - 2) + 24s = 7s(s - 2)$$ $$7s^2 - 62s + 48 = 0$$ $$(7s - 6)(s - 8) = 0$$`,
      'Pick the one that fits', raw`$s = \frac67$ would make the second speed negative. So $s = 8$, and the time is $\frac{12}{8} = \frac32$ minutes.`)),
  ],
  'trig-identities': [
    q(raw`Simplify completely to an expression involving exactly one trigonometric function: $$\frac{\csc x + \sec x}{1 + \cot x}$$`, trig('sec(x)', 'one trig function'), steps(
      'Use sine and cosine', raw`Multiply the top and the bottom by $\sin x\cos x$: $$\frac{\cos x + \sin x}{\cos x(\sin x + \cos x)}$$`,
      'Cancel', raw`$$\frac{1}{\cos x} = \sec x$$`)),
    q(raw`What is the sum of the solutions, in degrees, of $2\tan x - 4\sin x\cos x = 0$, if $0° \le x < 360°$?`, degrees('900'), steps(
      'Factor', raw`$$2\tan x(1 - 2\cos^2 x) = 0$$`,
      'Solve each part', raw`$\tan x = 0$ at 0° and 180°. $\cos^2 x = \frac12$ at 45°, 135°, 225° and 315°.`,
      'Add', raw`$$180 + 45 + 135 + 225 + 315 = 900$$`)),
    q(raw`Find all solutions over the set of complex numbers, in simplest form: $$x^3 + 27i = 0$$`, complex('3i', '3√3/2 - 3i/2', '-3√3/2 - 3i/2'), steps(
      'Find one answer', raw`$(3i)^3 = 27i^3 = -27i$, so $3i$ works.`,
      'Divide it out', raw`$$x^3 + 27i = (x - 3i)(x^2 + 3ix - 9)$$`,
      'Use the quadratic formula', raw`$$x = \frac{-3i \pm \sqrt{-9 + 36}}{2}$$ $$x = \pm\frac{3\sqrt3}{2} - \frac32i$$`),
    review('answer', raw`The key is printed as $3i \pm \frac32$, $\sqrt3 - \frac32i$.`, raw`The answers are $3i$ and $\pm\frac{3\sqrt3}{2} - \frac32i$.`, raw`The key looks like $3i$, $\pm\frac32\sqrt3 - \frac32i$ with its comma in the wrong place. Each of the three answers here has a cube of $-27i$.`)),
  ],
  circles: [
    q(raw`A secant line and a tangent line intersect at an angle of 51° in the exterior of a circle. If the measures of the arcs intercepted by these lines are in a ratio of $5 : 2$, find the measure of the third arc.`, degrees('122'), steps(
      'Write the two arcs', raw`Call them $5k$ and $2k$. The angle is half their difference: $$\tfrac12(5k - 2k) = 51°$$ $$k = 34°$$`,
      'Find the third arc', raw`The arcs are 170° and 68°: $$360° - 170° - 68° = 122°$$`)),
    q(raw`Find the area between the concentric arcs in the figure. Lengths are in inches. Give an exact answer.`, expression('400π/3', { units: ['square inches', 'sq in', 'in²'] }), steps(
      'Find the radii', raw`The outer radius is 25, and the inner radius is $25 - 10 = 15$.`,
      'Subtract the sectors', raw`120° is a third of a circle: $$\tfrac13\pi(25^2 - 15^2) = \tfrac{400\pi}{3}$$`), { figure: 'o5-1997-4' }),
    q(raw`The common external tangents to two circular pulleys of radii 6 inches and 18 inches respectively intersect at an angle of 60°. What is the exact length of the belt required to fit and operate the pulleys?`, expression('24√3+28π', { units: ['inches', 'in'] }), steps(
      'Find each straight part', raw`The line of centers cuts the 60° in half. From where the tangents meet, they reach the circles at $18\sqrt3$ and $6\sqrt3$. Each straight part is $12\sqrt3$.`,
      'Find the arcs', raw`The belt touches 240° of the large pulley and 120° of the small one: $$\tfrac23(36\pi) + \tfrac13(12\pi) = 28\pi$$`,
      'Add', raw`$$2(12\sqrt3) + 28\pi = 24\sqrt3 + 28\pi$$`), { figure: 'o5-1997-5' }),
  ],
  conics: [
    q(raw`Find the distance between the vertices of the conic section whose equation is $$16y^2 - 64y - 9x^2 - 54x = 161$$`, number('6'), steps(
      'Complete the squares', raw`$$16(y - 2)^2 - 9(x + 3)^2$$ $$= 161 + 64 - 81 = 144$$`,
      'Divide by 144', raw`$$\frac{(y - 2)^2}{9} - \frac{(x + 3)^2}{16} = 1$$ $a = 3$, so the vertices are 6 apart.`)),
    q(raw`The ellipse $4x^2 + 9y^2 = 36$ and the circle $x^2 + (y - 1)^2 = 9$ intersect at three points. Find the coordinates of the intersection with the smallest $y$-coordinate.`, pair('0', '-2'), steps(
      'Solve the circle for x²', raw`$$x^2 = 9 - (y - 1)^2 = 8 + 2y - y^2$$`,
      'Put it in the ellipse', raw`$$32 + 8y - 4y^2 + 9y^2 = 36$$ $$5y^2 + 8y - 4 = 0$$ $$(5y - 2)(y + 2) = 0$$`,
      'Use the smaller y', raw`$y = -2$ gives $x^2 = 0$. The point is $(0, -2)$.`)),
    q(raw`The latus rectum of the parabola $P$ is the horizontal axis of the circle $$x^2 + y^2 - 6x + 2y - 6 = 0$$ Find all possible equations for $P$.`, equations('(x-3)^2=-8(y-1)', '(x-3)^2=8(y+3)'), steps(
      'Find the circle', raw`$$(x - 3)^2 + (y + 1)^2 = 16$$ The center is $(3, -1)$ and the radius is 4, so the latus rectum is 8 long.`,
      'Find p', raw`The latus rectum is $4p = 8$, so $p = 2$. Its middle, $(3, -1)$, is the focus.`,
      'Find the vertices', raw`The vertex is 2 above the focus, $(3, 1)$, or 2 below it, $(3, -3)$.`,
      'Write the equations', raw`$$(x - 3)^2 = -8(y - 1)$$ $$(x - 3)^2 = 8(y + 3)$$`)),
  ],
  statistics: [
    q(raw`The ratio of the number of games won to the number of games lost by a certain team is 275%. To the nearest whole percent, what percent of its games did the team lose?`, number('27', { units: ['%', 'percent'], show: '27%' }), steps(
      'Count the parts', raw`For every 1 game lost, the team won 2.75. That is 3.75 games in all.`,
      'Find the percent', raw`$$1 \div 3.75 \approx .2667$$ That is about 27%.`)),
    q(raw`160 is expressed as the sum of two primes $a$ and $b$. Find $a$ and $b$ so that $b - a$ is positive and as small as possible. Write your answer as $(a, b)$.`, pair('71', '89'), steps(
      'Start near 80', raw`The two numbers are the same distance from 80. Try pairs that get farther apart, and skip multiples of 3 and 5.`,
      'Test the pairs', raw`$79 + 81$: 81 isn't prime. $77 + 83$: 77 isn't prime. $73 + 87$: 87 isn't prime. $71 + 89$: both are prime.`),
    review('wording', raw`“So that $b - a$ is as small as possible.” The key gives $a = 157$, $b = 3$ and also $a = 71$, $b = 89$.`, raw`It says that $b - a$ is positive, and the answer is $(71, 89)$.`, raw`Without that word, the smallest $b - a$ is $3 - 157 = -154$. The key gives both, and $(71, 89)$ is its “smallest positive” one.`)),
    q(raw`A communications channel can transmit 150 chunks per second. If each block consists of 512 chunks, how much time, in seconds, will it take to send 60 blocks of data? Give an exact answer.`, number('204.8', { units: ['seconds', 'sec', 's'] }), steps(
      'Count the chunks', raw`$$60 \cdot 512 = 30{,}720$$`,
      'Divide by the speed', raw`$$30{,}720 \div 150 = 204.8$$`)),
  ],
});
