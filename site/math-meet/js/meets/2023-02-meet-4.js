// February 2023, Meet 4. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// Two questions have a word added: Logs 4 points asks for integers, and the triangle in Team question 7 is
// acute (with an obtuse angle S, sin T would be 36/85).
import { raw, number, decimal, expression, values } from './helpers.js';

export default {
  id: '2023-02',
  meet: 4,
  date: 'February 2023',
  rounds: {
    literal: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Solve the following for $x$ in terms of $A$ and $B$: $$A = \frac{27A^3B^2}{Bx}$$`,
          answer: expression('27A²B'),
          steps: [
            { title: 'Multiply by Bx', body: raw`$$ABx = 27A^3B^2$$` },
            { title: 'Divide by AB', body: raw`$$x = \frac{27A^3B^2}{AB} = 27A^2B$$` },
          ],
        },
        {
          points: 4,
          text: raw`Solve for $R$ in terms of $P$ and $i$, if $V = iR$ and $P = iV$. Here $i$ is a variable, not $\sqrt{-1}$.`,
          answer: expression('P/i²'),
          steps: [
            { title: 'Put the first equation in the second', body: raw`$$P = i(iR) = i^2R$$` },
            { title: 'Divide', body: raw`$$R = \frac{P}{i^2}$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the sum of $$4^3 + 5^3 + 6^3 + 7^3 + 8^3 + 9^3 + 10^3$$`,
          answer: number('2989'),
          steps: [
            { title: 'Know the shortcut', body: raw`The sum of the first $n$ cubes is the square of the sum of the first $n$ numbers.` },
            { title: 'Add the cubes from 1 to 10', body: raw`$$(1 + 2 + \cdots + 10)^2 = 55^2 = 3025$$` },
            { title: 'Take away 1³, 2³ and 3³', body: raw`$$(1 + 2 + 3)^2 = 36$$ $$3025 - 36 = 2989$$` },
          ],
        },
      ],
    },
    logs: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the value of $$(\log_8 7)(\log_7 6)(\log_6 5)(\log_5 4)$$`,
          answer: number('2/3'),
          steps: [
            { title: 'Change the base', body: raw`$$\frac{\log 7}{\log 8} \cdot \frac{\log 6}{\log 7} \cdot \frac{\log 5}{\log 6} \cdot \frac{\log 4}{\log 5} = \frac{\log 4}{\log 8}$$` },
            { title: 'Use powers of 2', body: raw`That is $\log_8 4$. Since $4 = 2^2$ and $8 = 2^3$, it is $\frac23$.` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'wording',
            pdf: raw`It asks how many positive values of $x$ work.`,
            app: raw`The question asks how many positive integer values of $x$ work.`,
            why: raw`Between 64 and 512 there are endless decimals. The sheet counts only the integers, 447 of them.`,
          },
          text: raw`How many positive integer values of $x$ satisfy the inequality $2 < \log_8 x < 3$?`,
          answer: number('447'),
          steps: [
            { title: 'Write it without logs', body: raw`$$8^2 < x < 8^3$$ $$64 < x < 512$$` },
            { title: 'Count the integers', body: raw`They go from 65 to 511: $$511 - 65 + 1 = 447$$` },
          ],
        },
        {
          points: 5,
          text: raw`If $81^{\log_{27} 10} = \sqrt[3]{N}$, find $N$.`,
          answer: number('10000'),
          steps: [
            { title: 'Write the left side with base 3', body: raw`$81 = 3^4$ and $\log_{27} 10 = \frac13 \log_3 10$: $$3^{\frac43 \log_3 10} = 10^{\frac43}$$` },
            { title: 'Cube both sides', body: raw`$$N = \left(10^{\frac43}\right)^3 = 10^4 = 10{,}000$$` },
          ],
        },
      ],
    },
    coordinate: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the $y$-intercept of the line passing through the point $(9, 5)$ and perpendicular to the line whose equation is $y = \frac35 x + 7$.`,
          answer: number('20'),
          steps: [
            { title: 'Find the slope', body: raw`The slopes of perpendicular lines are negative reciprocals, so it is $-\frac53$.` },
            { title: 'Put in the point', body: raw`$$5 = -\tfrac53(9) + b$$ $$5 = -15 + b$$ $$b = 20$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the area of the region bounded by the lines $y = \frac12 x$, $y = 2x$ and $y = 2$.`,
          answer: number('3'),
          steps: [
            { title: 'Find the corners', body: raw`The two slanted lines meet at $(0, 0)$. They meet $y = 2$ at $(4, 2)$ and $(1, 2)$.`, figure: 'three-lines' },
            { title: 'Find the area', body: raw`The base is $4 - 1 = 3$ and the height is 2: $$\tfrac12 \cdot 3 \cdot 2 = 3$$` },
          ],
        },
        {
          points: 5,
          text: raw`Triangle $ABC$ has vertices $A(-9, 10)$, $B(1, 0)$ and $C(5, 4)$. Points $A$, $B$ and $P$ (also in the $xy$-plane and distinct from Point $C$) form a triangle that is congruent to triangle $ABC$. Find the sum of all possible $x$-coordinates of $P$.`,
          answer: number('-21'),
          steps: [
            { title: 'Find the right angle', body: raw`$AB$ has slope $-1$ and $BC$ has slope $1$, so the angle at $B$ is a right angle. To go from $B$ to $C$, move $(+4, +4)$.` },
            { title: 'Find the other points', body: raw`$P$ has to be that far from line $AB$, across from $A$ or from $B$, on either side: $$B - (4, 4) = (-3, -4)$$ $$A + (4, 4) = (-5, 14)$$ $$A - (4, 4) = (-13, 6)$$` },
            { title: 'Add the x’s', body: raw`$$-3 - 5 - 13 = -21$$` },
          ],
        },
      ],
    },
    functions: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`$f(x) = mx + b$ is a linear function with a positive slope. If $f(f(x)) = 25x + 9$, find the $y$-intercept of $f(x)$.`,
          answer: number('3/2'),
          steps: [
            { title: 'Put f inside f', body: raw`$$f(f(x)) = m(mx + b) + b = m^2x + mb + b$$` },
            { title: 'Match the slope', body: raw`$m^2 = 25$ and the slope is positive, so $m = 5$.` },
            { title: 'Match the constant', body: raw`$$5b + b = 9$$ $$b = \tfrac32$$` },
          ],
        },
        {
          points: 4,
          text: raw`Given $f(x) = \dfrac{1}{1 + x}$, determine all values of $x$ that are not in the domain of $f(f(f(x)))$.`,
          answer: values('-1', '-2', '-3/2'),
          steps: [
            { title: 'Look at f(x)', body: raw`$1 + x$ can’t be 0, so $x \ne -1$.` },
            { title: 'Look at f(f(x))', body: raw`$$\frac{1}{1 + \frac{1}{1 + x}} = \frac{1 + x}{2 + x}$$ So $x \ne -2$.` },
            { title: 'Look at f(f(f(x)))', body: raw`$$\frac{1}{1 + \frac{1 + x}{2 + x}} = \frac{2 + x}{3 + 2x}$$ So $x \ne -\frac32$. All three values are out.` },
          ],
        },
        {
          points: 5,
          text: raw`Using the recursive formula $f(n + 1) = 2 \cdot f(n) + 1$ and $f(1) = 3$, calculate the product of the digits in the number resulting from $f(17)$.`,
          answer: number('288'),
          steps: [
            { title: 'Find the pattern', body: raw`The values are 3, 7, 15, 31, and so on. Each is 1 less than a power of 2: $$f(n) = 2^{n + 1} - 1$$` },
            { title: 'Find f(17)', body: raw`$$2^{18} - 1 = 262{,}144 - 1 = 262{,}143$$` },
            { title: 'Multiply the digits', body: raw`$$2 \cdot 6 \cdot 2 \cdot 1 \cdot 4 \cdot 3 = 288$$` },
          ],
        },
      ],
    },
    'trig-mechanics': {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`$\sin A = \frac{5}{13}$ and $A$ is an acute angle. Find $\tan(90° - A)$.`,
          answer: number('12/5'),
          steps: [
            { title: 'Draw a right triangle', body: raw`The side opposite $A$ is 5 and the hypotenuse is 13, so the other side is 12.` },
            { title: 'Use the other acute angle', body: raw`$90° - A$ is the other acute angle. Its opposite side is 12 and its adjacent side is 5: $$\tan(90° - A) = \tfrac{12}{5}$$` },
          ],
        },
        {
          points: 4,
          text: raw`Right triangle $ABC$ has its right angle at $C$. $M$ is the midpoint of segment $AB$. If $BC = 7$ and $MC = 12.5$, find the value of $\sin \angle BMC$. State your answer as a common fraction in simplest form.`,
          answer: number('336/625'),
          steps: [
            { title: 'Find the sides', body: raw`The middle of the hypotenuse is the same distance from all three corners. So $AB = 2(12.5) = 25$, and $AC = \sqrt{25^2 - 7^2} = 24$.`, figure: 'hypotenuse-middle' },
            { title: 'Find sin B', body: raw`$$\sin B = \tfrac{24}{25}$$` },
            { title: 'Use the Law of Sines in triangle BMC', body: raw`$$\frac{\sin \angle BMC}{7} = \frac{\sin B}{12.5}$$ $$\sin \angle BMC = \frac{7}{12.5} \cdot \frac{24}{25} = \frac{336}{625}$$` },
          ],
        },
        {
          points: 5,
          text: raw`You are traveling in a car toward a certain mountain at a constant speed of 100 km/hr. The angle of elevation to the top of the mountain is $\frac12$ degree. An hour and 15 minutes later the angle of elevation to the same mountain is 1 degree. How tall is the mountain? Assume that the road traveled was level, the speed of the car remained constant and the car is always headed straight toward the mountain. Express the answer in km.`,
          answer: decimal('2.18155080466', 4, { units: ['km', 'kilometers'] }),
          steps: [
            { title: 'Find the distance driven', body: raw`An hour and 15 minutes is 1.25 hours: $100(1.25) = 125$ km.`, figure: 'mountain' },
            { title: 'Write two equations', body: raw`Let $h$ be the height, and let $x$ be the distance left at the second look. $$h = x\tan 1°$$ $$h = (x + 125)\tan 0.5°$$` },
            { title: 'Solve for x', body: raw`$$x\tan 1° = x\tan 0.5° + 125\tan 0.5°$$ $$x = \frac{125\tan 0.5°}{\tan 1° - \tan 0.5°} \approx 124.981$$` },
            { title: 'Find the height', body: raw`$$h = x\tan 1° \approx 2.1816 \text{ km}$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'literal',
          text: raw`Solve the equation $5xy + 4yz = 3xz$ for $x$.`,
          answer: expression('4yz/(3z - 5y)'),
          steps: [
            { title: 'Move the x terms together', body: raw`$$4yz = 3xz - 5xy$$` },
            { title: 'Factor and divide', body: raw`$$4yz = x(3z - 5y)$$ $$x = \frac{4yz}{3z - 5y}$$` },
          ],
        },
        {
          points: 3,
          category: 'polynomials',
          text: raw`If the function $f(x) = x^2 + kx + 40$ is factored into a product of two binomials with integer coefficients, how many different integral values are possible for $k$?`,
          answer: number('8'),
          steps: [
            { title: 'List the factor pairs of 40', body: raw`1 and 40, 2 and 20, 4 and 10, 5 and 8. Their sums are 41, 22, 14 and 13.` },
            { title: 'Count both signs', body: raw`Both factors can be positive or both negative, so $k$ can be $\pm41$, $\pm22$, $\pm14$ or $\pm13$. That is **8** values.` },
          ],
        },
        {
          points: 3,
          category: 'trig-mechanics',
          text: raw`In triangle $ABC$, $a = 24$, $b = 30$ and $m\angle C = 150°$. Find the area of triangle $ABC$.`,
          answer: number('180'),
          steps: [
            { title: 'Use the sine area formula', body: raw`The angle $C$ is between sides $a$ and $b$: $$\tfrac12 ab\sin C = \tfrac12(24)(30)\sin 150°$$` },
            { title: 'Work it out', body: raw`$\sin 150° = \frac12$: $$360 \cdot \tfrac12 = 180$$` },
          ],
        },
        {
          points: 4,
          category: 'logs',
          text: raw`Find the value of the expression $$\log_{23}(\tan^2 20°) + \log_{23}(\tan^2 70°) + 23$$`,
          answer: number('23'),
          steps: [
            { title: 'Combine the logs', body: raw`$$\log_{23}\left((\tan 20° \cdot \tan 70°)^2\right) + 23$$` },
            { title: 'Use complements', body: raw`20° and 70° add to 90°, so their tangents are reciprocals and multiply to 1. $$\log_{23} 1 + 23 = 0 + 23 = 23$$` },
          ],
        },
        {
          points: 4,
          category: 'logs',
          text: raw`Given that $\log 2 = a$ and $\log 3 = b$, express $\log 375$ in terms of $a$ and $b$.`,
          answer: expression('3 - 3a + b'),
          steps: [
            { title: 'Factor 375', body: raw`$$375 = 3 \cdot 125 = 3 \cdot 5^3$$` },
            { title: 'Write 5 with 10 and 2', body: raw`$$\log 5 = \log\tfrac{10}{2} = 1 - a$$` },
            { title: 'Put it together', body: raw`$$\log 375 = b + 3(1 - a) = 3 - 3a + b$$` },
          ],
        },
        {
          points: 4,
          category: 'sequences',
          text: raw`For the following triangular array of odd integers, find a function, $f(n)$, that returns the rightmost integer in the $n\text{th}$ row. $$\begin{array}{c} 1 \\ 3 \quad 5 \\ 7 \quad 9 \quad 11 \\ 13 \quad 15 \quad 17 \quad 19 \\ 21 \quad \ldots \end{array}$$`,
          answer: expression('n² + n - 1'),
          steps: [
            { title: 'Count the numbers so far', body: raw`After $n$ rows there are $1 + 2 + \cdots + n = \frac{n(n + 1)}{2}$ odd numbers.` },
            { title: 'Find the last one', body: raw`The $k\text{th}$ odd number is $2k - 1$: $$2 \cdot \frac{n(n + 1)}{2} - 1 = n^2 + n - 1$$` },
            { title: 'Check', body: raw`Row 4 gives $16 + 4 - 1 = 19$, which matches.` },
          ],
        },
        {
          points: 5,
          review: {
            kind: 'wording',
            pdf: raw`It says triangle $RST$.`,
            app: raw`The question says acute triangle $RST$.`,
            why: raw`Angle $S$ could also be obtuse. Then $\sin T$ would be $\frac{36}{85}$, not the $\frac{84}{85}$ on the sheet.`,
          },
          category: 'trig-mechanics',
          text: raw`In acute triangle $RST$, $\sin R = \frac35$ and $\sin S = \frac{15}{17}$. Find $\sin T$ as a common fraction.`,
          answer: number('84/85'),
          steps: [
            { title: 'Find the cosines', body: raw`The angles are acute, so both are positive: $\cos R = \frac45$ and $\cos S = \frac{8}{17}$.` },
            { title: 'Use the sum formula', body: raw`$T = 180° - (R + S)$, so $\sin T = \sin(R + S)$: $$\sin R\cos S + \cos R\sin S$$ $$= \tfrac35 \cdot \tfrac{8}{17} + \tfrac45 \cdot \tfrac{15}{17}$$` },
            { title: 'Add', body: raw`$$\tfrac{24}{85} + \tfrac{60}{85} = \tfrac{84}{85}$$` },
          ],
        },
        {
          points: 5,
          category: 'coordinate',
          text: raw`Square $MATH$ has vertices $M(3, 2)$, $A(3, 5)$, $T(6, 5)$ and $H(6, 2)$. Find an equation of the line through the origin that divides the square into two regions of equal area. State your answer in $y = mx + b$ form.`,
          answer: expression('7/9 x', { show: 'y = 7/9 x', help: 'Type an equation like y = 2/3 x + 1.' }),
          steps: [
            { title: 'Find the center of the square', body: raw`A line cuts a square into two equal areas when it goes through the center. $$\left(\tfrac{3 + 6}{2}, \tfrac{2 + 5}{2}\right) = (4.5, 3.5)$$`, figure: 'square-cut' },
            { title: 'Find the slope', body: raw`From the origin: $$\frac{3.5}{4.5} = \frac79$$` },
            { title: 'Write the line', body: raw`It goes through the origin, so $b = 0$: $$y = \tfrac79 x$$` },
          ],
        },
        {
          points: 5,
          category: 'areas',
          text: raw`Find the length(s) of the third side of a triangle with area of 10, if the other two sides both have a length of 8.`,
          answer: { ...values('2√(32 + 2√231)', '2√(32 - 2√231)'), show: '15.7984 or 2.5319', help: 'If there is more than one length, type them all, like 3.1416 or 2.7183.' },
          steps: [
            { title: 'Write the area', body: raw`Let the third side be $2s$. The triangle is isosceles, so its height is $\sqrt{64 - s^2}$: $$\tfrac12(2s)\sqrt{64 - s^2} = 10$$` },
            { title: 'Square both sides', body: raw`$$s^2(64 - s^2) = 100$$ $$s^4 - 64s^2 + 100 = 0$$` },
            { title: 'Solve for s', body: raw`$$s^2 = 32 \pm \sqrt{924}$$ $$s \approx 7.89920 \text{ or } 1.26595$$` },
            { title: 'Double', body: raw`The third side is about **15.7984** or **2.5319**.` },
          ],
        },
      ],
    },
  },
};
