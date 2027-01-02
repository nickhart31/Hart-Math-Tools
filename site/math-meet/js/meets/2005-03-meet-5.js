// March 2005, Meet 5. See `older` in helpers.js.
import { raw, number, degrees, expression, trig, equation, values, steps, q, review, older5 } from './helpers.js';

export default older5('2005-03', 'March 2005', {
  'algebraic-fractions': [
    q(raw`Simplify: $$\begin{aligned} \frac{(x + 2)(2x + 1)}{(x - 1)(2x + 1)} &+ \frac{(x + 3)(x - 1)}{(2x + 1)(x - 1)} \\ &- \frac{x^2 + 4x + 4}{(2x + 1)(x - 1)} \end{aligned}$$`, expression('(2x+5)/(2x+1)', { form: 'fraction' }), steps(
      'Add the tops', raw`The bottoms are the same: $$(2x^2 + 5x + 2) + (x^2 + 2x - 3)$$ $$- (x^2 + 4x + 4) = 2x^2 + 3x - 5$$`,
      'Factor and cancel', raw`$$\frac{(2x + 5)(x - 1)}{(2x + 1)(x - 1)} = \frac{2x + 5}{2x + 1}$$`),
    review('answer', raw`The key says $(2x + 5)(2x + 1)$.`, raw`The answer is $\frac{2x + 5}{2x + 1}$.`, raw`The key has the right two parts, but its fraction line is missing. At $x = 2$ the problem is worth $\frac95$, not 45.`)),
    q(raw`Simplify: $$\frac{x^2 - 9}{x^2 + 5x + 6} \cdot \frac{x^2 - 4}{x^2 - 5x + 6}$$`, number('1'), steps(
      'Factor', raw`$$\frac{(x + 3)(x - 3)}{(x + 2)(x + 3)} \cdot \frac{(x + 2)(x - 2)}{(x - 2)(x - 3)}$$`,
      'Cancel', raw`Every part of the top is in the bottom too, so 1 is left.`),
    review('wording', raw`“Simplify (there was no problem here …).” The key's answer is 1.`, raw`It has a new problem with an answer of 1.`, raw`The PDF lost this problem. A round needs three questions to be scored, so a new one takes its place. If you find the real one, send it and it can go here.`)),
    q(raw`Solve for $x$: $$\begin{aligned} \frac{x - 1}{(2x - 3)(x - 2)} &- \frac{2x - 6}{(2x - 3)(x - 1)} \\ &= \frac{3x - 11}{(x - 2)(x - 1)} \end{aligned}$$`, values('4', '11/7'), steps(
      'Clear the fractions', raw`Multiply by $(2x - 3)(x - 2)(x - 1)$: $$(x - 1)^2 - (2x - 6)(x - 2)$$ $$= (3x - 11)(2x - 3)$$`,
      'Put it in order', raw`$$-x^2 + 8x - 11 = 6x^2 - 31x + 33$$ $$7x^2 - 39x + 44 = 0$$`,
      'Factor', raw`$$(7x - 11)(x - 4) = 0$$ $x = 4$ or $x = \frac{11}{7}$. Neither makes a bottom 0.`),
    review('wording', raw`The first bottom is $(2x + 3)(x - 2)$.`, raw`The first bottom is $(2x - 3)(x - 2)$.`, raw`The key's 4 and $\frac{11}{7}$ don't fit the PDF's equation. They fit when the first bottom has a minus sign, like the second one.`)),
  ],
  'trig-identities': [
    q(raw`Find $\theta$ if $0° \le \theta \le 360°$ and $\sec\theta = \csc\theta$.`, values('45', '225'), steps(
      'Flip both sides', raw`$$\cos\theta = \sin\theta$$ $$\tan\theta = 1$$`,
      'Find the angles', raw`45° and $180° + 45° = 225°$`)),
    q(raw`How many solutions to the equation $2\cos^2\phi + 3\cos\phi + 1 = 0$ exist in the interval $-360° \le \phi \le 360°$?`, number('6'), steps(
      'Factor', raw`$$(2\cos\phi + 1)(\cos\phi + 1) = 0$$`,
      'Count the angles', raw`$\cos\phi = -\frac12$ at $\pm120°$ and $\pm240°$. $\cos\phi = -1$ at $\pm180°$. That makes 6.`)),
    q(raw`Express in terms of only $\sin x$ in simplest form: $$\frac{(\cos 2x)(\tan^2 x + 1)(\sin 2x) + 2\tan x}{\cos x}$$`, trig('4sin(x)', 'trig without fractions'), steps(
      'Simplify the first part', raw`$\tan^2 x + 1 = \frac{1}{\cos^2 x}$ and $\sin 2x = 2\sin x\cos x$: $$\cos 2x \cdot \frac{2\sin x\cos x}{\cos^2 x} = 2\tan x\cos 2x$$`,
      'Take out 2 tan x', raw`$$\frac{2\tan x(\cos 2x + 1)}{\cos x}$$`,
      'Use the double angle', raw`$\cos 2x + 1 = 2\cos^2 x$: $$\frac{2\tan x \cdot 2\cos^2 x}{\cos x} = 4\tan x\cos x = 4\sin x$$`)),
  ],
  circles: [
    q(raw`If the radius of the earth is 4000 miles at the equator, how many more miles does it take to circle the earth at the equator at an altitude of 1 mile than it does at the surface? Express your answer in terms of $\pi$.`, expression('2π', { units: ['miles', 'mi'] }), steps(
      'Write both trips', raw`$$2\pi(4001) - 2\pi(4000)$$`,
      'Subtract', raw`$$2\pi(1) = 2\pi$$ The size of the earth doesn't matter.`)),
    q(raw`Two secants are drawn to the circle shown from point $A$ and two from point $F$. Points $B$, $C$, $D$, $E$ and $G$ are on the circle, and are also on the secants. Six distances between points are shown. Find the perimeter of quadrilateral $ACFE$.`, number('27'), steps(
      'Use the secants from A', raw`$$AG \cdot AE = AB \cdot AC$$ $$4 \cdot AE = 5 \cdot 8$$ $$AE = 10$$`,
      'Use the secants from F', raw`$$FD \cdot FC = FE \cdot FB$$ $$4.2 \cdot FC = 3 \cdot 8.4$$ $$FC = 6$$`,
      'Add the sides', raw`$$8 + 6 + 3 + 10 = 27$$`),
    { figure: 'o5-2005-4', ...review('wording', raw`The figure has $BE = 5$ and $FD = 4$.`, raw`The figure has $BE = 5.4$ and $FD = 4.2$.`, raw`The PDF's figure can't be drawn. $AB = 5$, $BE = 5$ and $AE = 10$ would put $A$, $B$ and $E$ on one line. The new numbers fit a real circle to the nearest tenth, and the answer is still 27.`) }),
    q(raw`In circle $O$, segment $AB$ is a diameter, segment $CE$ passes through $B$, segment $DE$ is tangent to the circle at $D$, $m\angle AOC = 30°$, and $m\angle CED = 50°$. Find $m\angle AFD$.`, degrees('137.5'), steps(
      'Name the arcs', raw`Arc $AC$ is 30°, so arc $BC$ is 150°. Let arc $AD$ be $x$. Then arc $DB$ is $180° - x$.`,
      'Use angle E', raw`It is half the difference of arcs $DAC$ and $DB$: $$\tfrac12[(x + 30°) - (180° - x)] = 50°$$ $$2x - 150° = 100°$$ $$x = 125°$$`,
      'Find angle AFD', raw`It is half the sum of arcs $AD$ and $BC$: $$\tfrac12(125° + 150°) = 137.5°$$`), { figure: 'o5-2005-5' }),
  ],
  conics: [
    q(raw`Find the value of $k$ so that the equation $x^2 + y^2 - 6x - 8y + k = 0$ is the equation of a circle of radius 8.`, number('-39'), steps(
      'Complete the squares', raw`$$(x - 3)^2 + (y - 4)^2 = 25 - k$$`,
      'Use the radius', raw`$$25 - k = 64$$ $$k = -39$$`)),
    q(raw`The drawing, entitled “MAML Happy Face”, is shown on the grid $|x| \le 3$ and $|y| \le 3$. It consists of the hyperbola $\frac{x^2}{4} - \frac{y^2}{9} = 1$ and its 90° rotation about the origin, a circle tangent to both the hyperbolas at 2 points, and a parabola with its vertex at the center of the circle that intersects the hyperbola at the bottom of the graph, as shown. Find the equation of the parabola.`, equation('x^2=-8y/3'), steps(
      'Find the bottom points', raw`At the bottom of the graph, $y = -3$. Put that in the hyperbola: $$\frac{x^2}{4} - 1 = 1$$ $$x^2 = 8$$`,
      'Write the parabola', raw`The vertex is $(0, 0)$, so $x^2 = ky$: $$8 = -3k$$ $$k = -\tfrac83$$`,
      'Write the equation', raw`$$x^2 = -\tfrac83y$$`), { figure: 'o5-2005-face' }),
    q(raw`Ellipse 1 has a semi-major axis of 2 that is parallel to the $y$-axis and a semi-minor axis of 1 that is parallel to the $x$-axis. Ellipse 1 is in the first quadrant and is tangent to both axes. Ellipse 2 has the same center and eccentricity as ellipse 1 and is internally tangent to it. The major axis of ellipse 2 is perpendicular to the major axis of ellipse 1. If the equation of ellipse 2 is written in the form $$\frac{(x - h)^2}{a^2} + \frac{(y - k)^2}{b^2} = 1$$ find $h + k + a + b$ as a number in simplest form.`, number('9/2'), steps(
      'Find the center', raw`Ellipse 1 touches both axes, so its center is 1 from the $y$-axis and 2 from the $x$-axis: $(1, 2)$.`,
      'Find a', raw`Ellipse 2 is wide. It touches the sides of ellipse 1, so $a = 1$.`,
      'Find b', raw`The same eccentricity means the same shape. Its short axis is half of its long one, so $b = \frac12$.`,
      'Add', raw`$$1 + 2 + 1 + \tfrac12 = \tfrac92$$`)),
  ],
  statistics: [
    q(raw`You have a mean of 100 after your first ten Latin quizzes. For how many quizzes in a row beyond these ten can you get a zero for each and still maintain a mean of at least 60?`, number('6', { units: ['quizzes'] }), steps(
      'Write an inequality', raw`You have 1000 points. After $n$ zeros: $$\frac{1000}{10 + n} \ge 60$$`,
      'Solve', raw`$$1000 \ge 600 + 60n$$ $$n \le 6\tfrac23$$ The most is 6.`)),
    q(raw`Alice and Bert take a self-paced summer economics course lasting 2 months. They make a complicated bet: whoever has the higher test mean in each of the months wins an ice cream cone for the month, and whoever has the higher test mean for the whole course wins 3 more, for a total of 5 ice cream cones. If the results are as shown, how many ice cream cones does Alice win? $$\begin{array}{ll} \text{Alice, July:} & 78, 85, 80 \\ \text{Bert, July:} & 83, 81, 82, 74 \\ \text{Alice, August:} & 80, 62, 75, 72, 76 \\ \text{Bert, August:} & 66, 73, 70, 80 \end{array}$$`, number('2'), steps(
      'Compare July', raw`Alice has $243 \div 3 = 81$. Bert has $320 \div 4 = 80$. Alice wins a cone.`,
      'Compare August', raw`Alice has $365 \div 5 = 73$. Bert has $289 \div 4 = 72.25$. Alice wins a cone.`,
      'Compare the whole course', raw`Alice has $608 \div 8 = 76$. Bert has $609 \div 8 = 76.125$. Bert wins the other 3, so Alice has 2.`)),
    q(raw`$M$ is the data set $50, 81, 75, 63, 65, 48, 72, X$, where $X$ is an integer. The mean of $M$ is an integer, and is greater than or equal to the smallest data value of $M$ and less than or equal to the largest data value of $M$, neither of which is $X$. List all possible values of $X$ that would cause set $M$ to have a unique mode.`, number('50'), steps(
      'Use the mode', raw`The seven numbers are all different. For a mode, $X$ must match one of them. It isn't 48 or 81, the smallest and largest.`,
      'Use the mean', raw`The seven numbers add up to 454, and $454 + X$ must be a multiple of 8. So $X$ is 2 more than a multiple of 8.`,
      'Test each number', raw`Of 50, 63, 65, 72 and 75, only 50 is 2 more than a multiple of 8. The mean is then $504 \div 8 = 63$.`)),
  ],
});
