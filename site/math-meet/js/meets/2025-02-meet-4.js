// February 2025, Meet 4. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// Three places differ from the PDF:
//   Literal 4 points: it says m > n > p > 0, but no such numbers fit the equation. Here they are just positive,
//   so only the + root counts.
//   Coordinate 4 points: it says which equation of each line to use, since any multiple of it also works.
//   Team question 6: A, B and P are all positive, so only the + root counts. The answer sheet has ±.
import { raw, number, decimal, expression, interval, pair } from './helpers.js';

export default {
  id: '2025-02',
  meet: 4,
  date: 'February 2025',
  rounds: {
    literal: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`In the equation $$a(b + d) - b(a + c)$$ $$= d(a - b) - c(b - d)$$ none of the variables equal zero. Solve for $b$.`,
          answer: expression('c'),
          steps: [
            { title: 'Distribute', body: raw`$$ab + ad - ab - bc$$ $$= ad - bd - bc + cd$$` },
            { title: 'Cancel what matches', body: raw`$ab - ab = 0$. Take $ad$ and $-bc$ from both sides: $$0 = -bd + cd$$` },
            { title: 'Solve', body: raw`$$bd = cd$$ $$b = c$$` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'answer',
            pdf: raw`It says $m > n > p > 0$. The answer sheet has $\pm$ in front of the root.`,
            app: raw`The question says that $m$, $n$ and $p$ are positive. Only the $+$ answer counts.`,
            why: raw`If $m$ is bigger than $p$, one side of the equation is positive and the other is negative, so no numbers fit. With positive numbers, the $-$ answer would make $m$ negative.`,
          },
          text: raw`If $m$, $n$ and $p$ are positive and $$\frac nm = \frac{pm + n}{p - m}$$ find $m$ in terms of $n$ and $p$.`,
          answer: expression('(-n + √(n² + np²))/p'),
          steps: [
            { title: 'Cross multiply', body: raw`$$n(p - m) = m(pm + n)$$ $$np - mn = pm^2 + mn$$` },
            { title: 'Write a quadratic in m', body: raw`$$pm^2 + 2mn - np = 0$$` },
            { title: 'Use the quadratic formula', body: raw`$$m = \frac{-2n \pm \sqrt{4n^2 + 4np^2}}{2p}$$ $$m = \frac{-n \pm \sqrt{n^2 + np^2}}{p}$$` },
            { title: 'Pick the sign', body: raw`$m$ is positive, so use the plus sign: $$m = \frac{-n + \sqrt{n^2 + np^2}}{p}$$` },
          ],
        },
        {
          points: 5,
          text: raw`Esra weighs 80 lbs and his father weighs 200 lbs. They sit on the ends of a 14 ft teeter board, which is movable on its fulcrum (balancing point). How far from Esra should the fulcrum be placed so that he and his father balance?`,
          answer: number('10', { units: ['feet', 'ft'] }),
          steps: [
            { title: 'Write an equation', body: raw`They balance when weight times distance is the same on both sides. Let Esra be $x$ feet away: $$80x = 200(14 - x)$$` },
            { title: 'Solve', body: raw`$$280x = 2800$$ $$x = 10$$ The fulcrum is 10 feet from Esra.` },
          ],
        },
      ],
    },
    logs: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $\log$ represents the common logarithmic function, find the value of $5\log 100^{10}$.`,
          answer: number('100'),
          steps: [
            { title: 'Bring the exponent down', body: raw`$$5 \cdot 10 \cdot \log 100 = 50\log 100$$` },
            { title: 'Find the log', body: raw`The common log has base 10, and $100 = 10^2$: $$50 \cdot 2 = 100$$` },
          ],
        },
        {
          points: 4,
          text: raw`If $$\frac{\log_a b^2}{\log_b a} + \frac{\log_{\frac1a} b^2}{\log_{\frac1b} a^2}$$ is expressed as $m(\log_a b)^n$, find the value of $m^2 + n^2$.`,
          answer: number('13'),
          steps: [
            { title: 'Use a shortcut letter', body: raw`Let $L = \log_a b$. Then $\log_b a = \frac1L$.` },
            { title: 'Simplify the first fraction', body: raw`$$\frac{2L}{1/L} = 2L^2$$` },
            { title: 'Simplify the second fraction', body: raw`Using $\frac1a$ or $\frac1b$ as the base changes the sign: $$\frac{-2L}{-2/L} = L^2$$` },
            { title: 'Add', body: raw`$2L^2 + L^2 = 3L^2$, so $m = 3$ and $n = 2$. $$3^2 + 2^2 = 13$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the sum, as an improper fraction, of all possible values of $x$ such that $$\log_2 x^2 + 15 = (\log_2 x)^2$$`,
          answer: number('257/8'),
          steps: [
            { title: 'Use a shortcut letter', body: raw`Let $u = \log_2 x$. Then $\log_2 x^2 = 2u$: $$2u + 15 = u^2$$` },
            { title: 'Solve for u', body: raw`$$u^2 - 2u - 15 = 0$$ $$(u - 5)(u + 3) = 0$$ $$u = 5 \text{ or } u = -3$$` },
            { title: 'Go back to x', body: raw`$$x = 2^5 = 32 \ \text{ or } \ x = 2^{-3} = \tfrac18$$` },
            { title: 'Add', body: raw`$$32 + \tfrac18 = \tfrac{257}{8}$$` },
          ],
        },
      ],
    },
    coordinate: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the value of $y$, such that the slope of the line passing through $(7, 12)$ and $(-5, y)$ is $\frac52$.`,
          answer: number('-18'),
          steps: [
            { title: 'Write the slope', body: raw`$$\frac{12 - y}{7 - (-5)} = \frac52$$` },
            { title: 'Solve', body: raw`$$12 - y = \tfrac52 \cdot 12 = 30$$ $$y = -18$$` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'wording',
            pdf: raw`It does not say which form of each equation to use.`,
            app: raw`The question says that the three numbers in each equation are integers with no common factor.`,
            why: raw`Doubling an equation gives the same line but a different sum. The answer, 28, is the same as the sheet.`,
          },
          text: raw`The line $ax + by = c$, through $(3, 2)$, is parallel to $5x + 7y = 10$. The line $mx + ny = p$, through $(3, 2)$, is perpendicular to $5x + 7y = 10$. In each equation the three numbers are integers with no common factor. If $c$ and $p$ are both positive, find the numerical value of $(a + b + c) - (m + n + p)$.`,
          answer: number('28'),
          steps: [
            { title: 'Write the parallel line', body: raw`It has the same left side. Put in $(3, 2)$: $5(3) + 7(2) = 29$. $$5x + 7y = 29$$` },
            { title: 'Write the perpendicular line', body: raw`Switch the coefficients and change one sign. Put in $(3, 2)$: $7(3) - 5(2) = 11$. $$7x - 5y = 11$$` },
            { title: 'Subtract', body: raw`$$(5 + 7 + 29) - (7 - 5 + 11)$$ $$= 41 - 13 = 28$$` },
          ],
        },
        {
          points: 5,
          text: raw`Line $n$, passing through the point $(a, a + 6)$, has a slope of $-2$ and an $x$-intercept of $\frac12 a$. Find the $x$-intercept, as an ordered pair, of the line passing through $(6, 5)$ and the $y$-intercept of line $n$.`,
          answer: pair('9/4', '0'),
          steps: [
            { title: 'Find a', body: raw`Use the points $(a, a + 6)$ and $\left(\frac12 a, 0\right)$: $$\frac{a + 6}{a - \frac12 a} = -2$$ $$a + 6 = -a$$ $$a = -3$$` },
            { title: 'Find line n’s y-intercept', body: raw`It goes through $(-3, 3)$: $$3 = -2(-3) + b$$ $$b = -3$$` },
            { title: 'Write the other line', body: raw`Through $(6, 5)$ and $(0, -3)$, the slope is $\frac86 = \frac43$: $$y = \tfrac43 x - 3$$` },
            { title: 'Find its x-intercept', body: raw`$$0 = \tfrac43 x - 3$$ $$x = \tfrac94$$ The point is $\left(\frac94, 0\right)$.` },
          ],
        },
      ],
    },
    functions: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $g(x) = 3x + 4$ and $f(x) = g(x) + 10$, find the value of $f(3)$.`,
          answer: number('23'),
          steps: [
            { title: 'Find g(3)', body: raw`$$3(3) + 4 = 13$$` },
            { title: 'Add 10', body: raw`$$13 + 10 = 23$$` },
          ],
        },
        {
          points: 4,
          text: raw`Consider the function, according to its domain $$f(x) = \begin{cases} ax^2 - 2x, & x \le 2 \\ 4 - ax, & x > 2 \end{cases}$$ Find the value of $a$, if $f(-1) = f(3)$.`,
          answer: number('1/2'),
          steps: [
            { title: 'Find f(−1)', body: raw`$-1 \le 2$, so use the first rule: $$a(-1)^2 - 2(-1) = a + 2$$` },
            { title: 'Find f(3)', body: raw`$3 > 2$, so use the second rule: $$4 - 3a$$` },
            { title: 'Set them equal', body: raw`$$a + 2 = 4 - 3a$$ $$4a = 2$$ $$a = \tfrac12$$` },
          ],
        },
        {
          points: 5,
          review: {
            kind: 'answer',
            pdf: raw`It asks for the fraction and every restriction on $x$.`,
            app: raw`The app checks only the fraction. The restrictions are in the solution.`,
            why: raw`One answer box works best with one answer. Deny this if you want students to type the restrictions too.`,
          },
          text: raw`If $f(x) = \dfrac{1}{x - 3}$, where $x \ne 3$, find $f(f(f(x)))$ as a single fraction. (The meet also asked for all the restrictions on $x$. They are in the solution.)`,
          answer: expression('(10 - 3x)/(10x - 33)'),
          steps: [
            { title: 'Find f(f(x))', body: raw`$$\frac{1}{\frac{1}{x - 3} - 3} = \frac{x - 3}{1 - 3(x - 3)} = \frac{x - 3}{10 - 3x}$$` },
            { title: 'Find f(f(f(x)))', body: raw`$$\frac{1}{\frac{x - 3}{10 - 3x} - 3} = \frac{10 - 3x}{x - 3 - 3(10 - 3x)}$$ $$= \frac{10 - 3x}{10x - 33}$$` },
            { title: 'Write the restrictions', body: raw`No denominator along the way can be 0: $$x \ne 3, \quad x \ne \tfrac{10}{3}, \quad x \ne \tfrac{33}{10}$$` },
          ],
        },
      ],
    },
    'trig-mechanics': {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`From the bottom step of the front steps of their home the angle of elevation to the top of the flagpole in front of the Flagg’s house is 22°. The distance from the bottom of the flagpole to the bottom of the front step is 60 feet. How tall is the flagpole, to the nearest foot, if the ground is level?`,
          answer: number('24', { also: ['24.2415735501'], units: ['feet', 'ft'] }),
          steps: [
            { title: 'Use tangent', body: raw`The height $h$ is opposite the angle, and 60 is next to it: $$\tan 22° = \frac{h}{60}$$` },
            { title: 'Solve', body: raw`$$h = 60\tan 22° \approx 24.24$$ To the nearest foot, that is **24**.` },
          ],
        },
        {
          points: 4,
          text: raw`Two radar stations $P$ and $Q$ are 6000 yards apart on level ground. An object in the sky, between $P$ and $Q$, is at an angle of elevation of 20 degrees from point $Q$ and at an angle of elevation of 50 degrees from $P$. How far above the ground is the object, in yards?`,
          answer: decimal('1672.90425252', 4, { units: ['yards', 'yds', 'yd'] }),
          steps: [
            { title: 'Split the ground distance', body: raw`The height $h$ makes two right triangles. The part near $P$ is $\frac{h}{\tan 50°}$ and the part near $Q$ is $\frac{h}{\tan 20°}$.`, figure: 'radar' },
            { title: 'Write an equation', body: raw`$$\frac{h}{\tan 50°} + \frac{h}{\tan 20°} = 6000$$` },
            { title: 'Solve', body: raw`$$h = \frac{6000\tan 50°\tan 20°}{\tan 20° + \tan 50°}$$ $$\approx 1672.9043 \text{ yards}$$` },
          ],
        },
        {
          points: 5,
          text: raw`A belt is wrapped around the two pulleys as shown. The pulleys have 6 inch and 3 inch radii. The distance between the centers is 15 inches. Find the length of the belt in inches.`,
          figure: 'belt',
          answer: decimal('58.8763583204', 4, { units: ['inches', 'in'] }),
          steps: [
            { title: 'Find the straight parts', body: raw`Draw a segment from the small center parallel to the belt. It makes a right triangle with a short side of $6 - 3 = 3$ and a hypotenuse of 15: $$\sqrt{15^2 - 3^2} = \sqrt{216} = 6\sqrt6$$ There are two, so $12\sqrt6 \approx 29.3939$.`, figure: 'belt-solved' },
            { title: 'Find the angle θ', body: raw`$$\theta = \cos^{-1}\left(\tfrac{3}{15}\right) \approx 78.4630°$$` },
            { title: 'Find the curved parts', body: raw`The belt touches $360° - 2\theta \approx 203.0739°$ of the big pulley and $2\theta \approx 156.9261°$ of the small one: $$\tfrac{203.0739}{360} \cdot 12\pi + \tfrac{156.9261}{360} \cdot 6\pi$$ $$\approx 29.4825$$` },
            { title: 'Add', body: raw`$$29.3939 + 29.4825 \approx 58.8764$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'functions',
          text: raw`Given $f(x) = \log(x - 2)$ and $g(x) = \sqrt{x - 3}$. Find the domain of $f(g(x))$.`,
          answer: interval('x > 7'),
          steps: [
            { title: 'Write f(g(x))', body: raw`$$\log\left(\sqrt{x - 3} - 2\right)$$` },
            { title: 'Keep the inside positive', body: raw`$$\sqrt{x - 3} > 2$$ $$x - 3 > 4$$ $$x > 7$$` },
          ],
        },
        {
          points: 3,
          category: 'functions',
          text: raw`$f(x) = 6x - 8$. Find $f^{-1}(10)$.`,
          answer: number('3'),
          steps: [
            { title: 'Find the input that gives 10', body: raw`$$6x - 8 = 10$$ $$6x = 18$$ $$x = 3$$` },
          ],
        },
        {
          points: 3,
          category: 'trig-mechanics',
          text: raw`Two sides of a triangle are 6 inches and 10 inches. If the angle between them is 76°, find the length of the third side.`,
          answer: decimal('10.3425998921', 4, { units: ['inches', 'in'] }),
          steps: [
            { title: 'Use the Law of Cosines', body: raw`$$c^2 = 6^2 + 10^2 - 2(6)(10)\cos 76°$$ $$c^2 \approx 106.9694$$` },
            { title: 'Take the square root', body: raw`$$c \approx 10.3426 \text{ inches}$$` },
          ],
        },
        {
          points: 4,
          category: 'coordinate',
          text: raw`The perpendicular bisector of segment $MN$ has a $y$-intercept of $b$. If $M = (-37, 17)$ and $N = (15, 27)$, find $b$.`,
          answer: number('-176/5'),
          steps: [
            { title: 'Find the midpoint', body: raw`$$\left(\tfrac{-37 + 15}{2}, \tfrac{17 + 27}{2}\right) = (-11, 22)$$` },
            { title: 'Find the slope', body: raw`$MN$ has slope $\frac{10}{52} = \frac{5}{26}$. The perpendicular slope is $-\frac{26}{5}$.` },
            { title: 'Find b', body: raw`$$22 = -\tfrac{26}{5}(-11) + b$$ $$b = 22 - \tfrac{286}{5} = -\tfrac{176}{5}$$` },
          ],
        },
        {
          points: 4,
          category: 'functions',
          text: raw`Given $f(x) + f(x + 7) = 6x - 5$ and $f(5) + f(19) = 34$. Find $f(12)$.`,
          answer: number('29'),
          steps: [
            { title: 'Use x = 5 and x = 12', body: raw`$$f(5) + f(12) = 25$$ $$f(12) + f(19) = 67$$` },
            { title: 'Add them', body: raw`$$f(5) + 2f(12) + f(19) = 92$$` },
            { title: 'Use the last fact', body: raw`$$2f(12) + 34 = 92$$ $$f(12) = 29$$` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'answer',
            pdf: raw`It says only that $A > 0$. The answer sheet has $\pm$ in front of the root.`,
            app: raw`The question says that $A$, $B$ and $P$ are all positive. Only the $+$ answer counts.`,
            why: raw`When $B$ and $P$ are positive, the root is bigger than $mB$. The $-$ answer would then make $A$ negative.`,
          },
          category: 'literal',
          text: raw`If $A - \dfrac{PB}{A} = mB$ and $A$, $B$ and $P$ are all positive, solve for $A$ in terms of $m$, $P$ and $B$.`,
          answer: expression('(mB + √(m²B² + 4PB))/2'),
          steps: [
            { title: 'Clear the fraction', body: raw`Multiply by $A$: $$A^2 - PB = mBA$$ $$A^2 - mBA - PB = 0$$` },
            { title: 'Use the quadratic formula', body: raw`$$A = \frac{mB \pm \sqrt{m^2B^2 + 4PB}}{2}$$` },
            { title: 'Pick the sign', body: raw`The root is bigger than $mB$, so the minus sign would make $A$ negative. Use the plus sign: $$A = \frac{mB + \sqrt{m^2B^2 + 4PB}}{2}$$` },
            { title: 'Check with numbers', body: raw`Try $m = 1$, $B = 2$ and $P = 4$. The formula gives $\frac{2 + \sqrt{36}}{2} = 4$, and $4 - \frac84 = 2 = mB$.` },
          ],
        },
        {
          points: 5,
          category: 'coordinate',
          text: raw`The lines $3x - 5y = -21$, $5x + 3y = -1$ and $9x + 19y = 243$ are graphed on the same system. They intersect to form a triangle. Find the perimeter of the triangle.`,
          answer: expression('5√34 + √442'),
          steps: [
            { title: 'Find the corners', body: raw`Solve each pair of equations: $$(-2, 3) \qquad (8, 9) \qquad (-11, 18)$$` },
            { title: 'Find the sides', body: raw`$$\sqrt{10^2 + 6^2} = \sqrt{136} = 2\sqrt{34}$$ $$\sqrt{9^2 + 15^2} = \sqrt{306} = 3\sqrt{34}$$ $$\sqrt{19^2 + 9^2} = \sqrt{442}$$` },
            { title: 'Add', body: raw`$$5\sqrt{34} + \sqrt{442} \approx 50.1786$$` },
          ],
        },
        {
          points: 5,
          category: 'functions',
          text: raw`A quadratic function $f(x)$ has the following: $f(-3) = 11$, $f(2) = 26$ and $f(-1) = 5$. Find $f(7)$.`,
          answer: number('141'),
          steps: [
            { title: 'Write equations', body: raw`For $f(x) = ax^2 + bx + c$: $$9a - 3b + c = 11$$ $$4a + 2b + c = 26$$ $$a - b + c = 5$$` },
            { title: 'Subtract the third from the others', body: raw`$$8a - 2b = 6$$ $$3a + 3b = 21$$ So $4a - b = 3$ and $a + b = 7$. Add: $5a = 10$.` },
            { title: 'Find f', body: raw`$a = 2$, $b = 5$ and $c = 8$: $$f(x) = 2x^2 + 5x + 8$$` },
            { title: 'Find f(7)', body: raw`$$98 + 35 + 8 = 141$$` },
          ],
        },
        {
          points: 5,
          category: 'logs',
          text: raw`Find the value of the expression, where $x$ is in degrees: $$\log_{23}(\tan^2 x) + \log_{23}(\tan^2(90 - x)) + 25$$`,
          answer: number('25'),
          steps: [
            { title: 'Combine the logs', body: raw`$$\log_{23}\left((\tan x \cdot \tan(90 - x))^2\right) + 25$$` },
            { title: 'Use complements', body: raw`$x$ and $90 - x$ add to 90, so their tangents multiply to 1: $$\log_{23} 1 + 25 = 25$$` },
          ],
        },
      ],
    },
  },
};
