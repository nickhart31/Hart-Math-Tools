// State Meet 2026. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, interval, equation, matrix, all, steps, p, s, state } from './helpers.js';

const harold = (young, old) => raw`Harold has three children. The sum of the ages of the two youngest children is ${young} more than that of the oldest child. The sum of the two oldest children's ages is ${old} more than the age of the youngest child. How old is the middle child?`;
const haroldSteps = (young, old, twice, age) => steps(
  'Write two equations', raw`Call the ages $y$, $m$ and $e$, from youngest to oldest: $$y + m - e = ${young}$$ $$m + e - y = ${old}$$`,
  'Add them', raw`$y$ and $e$ cancel: $$2m = ${twice}$$ $$m = ${age}$$`);
const tangent = (arc) => raw`$\overleftrightarrow{OL}$ is tangent to the circle at point $M$. $\overline{MI}$ is a chord of the circle with $m\overset{\frown}{MI} = ${arc}°$. Find $m\angle IMO$.`;
const tangentSteps = (arc, half, rest) => steps(
  'Find angle IML', raw`An angle between a tangent and a chord is half of the arc inside it: $$\tfrac12(${arc}°) = ${half}°$$`,
  'Use the straight line', raw`$\angle IMO$ and $\angle IML$ make a straight line: $$180° - ${half}° = ${rest}°$$`);
const bisector = (to) => raw`The perpendicular bisector of the segment with endpoints $(3, 6)$ and $${to}$ is written in the form $Ax + By = C$. $A$, $B$ and $C$ are relatively prime and $A > 0$. Find the value of $A + B + C$.`;
const squares = (sum, difference) => raw`The sum of the squares of two positive integers is ${sum} and the difference of their squares is ${difference}. Find the product of these two integers.`;
const cube = (volume) => raw`Find the surface area of a cube in square inches if its volume is ${volume} cubic inches.`;
const letters = (word) => raw`How many 5-letter sequences can be formed using the letters of the word ${word}, if each arrangement has 2 vowels and 3 consonants?`;
const letterSteps = (vowels, consonants) => steps(
  'Pick the letters', raw`The vowels are ${vowels} and the consonants are ${consonants}. All the letters are different. Pick 2 of 3 vowels and 3 of 5 consonants: $$3 \cdot 10 = 30$$`,
  'Put them in order', raw`5 letters have $5! = 120$ orders: $$30(120) = 3600$$`);
const primes = (digits) => raw`If you use the eight digits ${digits} each once and only once to form four two-digit prime numbers, what will be the largest sum of the four prime numbers?`;

export default state(2026, {
  individual: [
    [
      p('similarity', raw`Triangle $ABC$ is similar to triangle $DEF$. $AB = 8$ cm, $BC = 12$ cm, $AC = 16$ cm and $DE = 12$ cm. Find the perimeter of triangle $DEF$ in cm.`, number('54', { units: ['cm'] }), steps(
        'Find the scale', raw`$DE$ matches $AB$, so $DEF$ is $\frac{12}{8} = \frac32$ times as big.`,
        'Scale the perimeter', raw`The perimeter of $ABC$ is $8 + 12 + 16 = 36$: $$\tfrac32(36) = 54$$`)),
      p('sequences', raw`What is the units digit of the sum $1 + 2 + 3 + \cdots + 2027$?`, number('8'), steps(
        'Use the sum formula', raw`$$\frac{2027(2028)}{2} = 2027(1014)$$`,
        'Multiply only the last digits', raw`$7(4) = 28$, so the units digit is **8**.`)),
      p('polynomials', raw`Compute the following: $$\begin{aligned} & 9778894 \cdot 9778896 \\ & + 9778896 \cdot 9778899 \\ & - 9778895 \cdot 9778898 \\ & - 9778898 \cdot 9778894 \end{aligned}$$`, number('6'), steps(
        'Use a letter', raw`Let $A = 9778895$. Every number is close to it: $$\begin{aligned} & (A - 1)(A + 1) + (A + 1)(A + 4) \\ & - A(A + 3) - (A + 3)(A - 1) \end{aligned}$$`,
        'Multiply out', raw`$$A^2 - 1$$ $$+ A^2 + 5A + 4$$ $$- A^2 - 3A$$ $$- A^2 - 2A + 3$$`,
        'Add', raw`All of the $A^2$ and $A$ terms cancel: $$-1 + 4 + 3 = 6$$`)),
    ],
    [
      p('percent', raw`Suppose 15% of $x$ equals 20% of $y$, and $x$ and $y$ are greater than 0. $y$ is what percent of $x$?`, number('75', { units: ['%', 'percent'] }), steps(
        'Write an equation', raw`$$0.15x = 0.20y$$`,
        'Solve for y', raw`$$y = \frac{0.15}{0.20}x = 0.75x$$ $y$ is **75%** of $x$.`)),
      p('matrices', raw`Solve for the matrix $X$, if $$\begin{aligned} & X + 2\begin{bmatrix} 1 & 0 \\ -3 & 2 \end{bmatrix} \\ & = -\tfrac13\begin{bmatrix} -6 & 0 \\ 9 & -3 \end{bmatrix} \end{aligned}$$`, matrix('0, 0; 3, -3'), steps(
        'Multiply each matrix', raw`$$X + \begin{bmatrix} 2 & 0 \\ -6 & 4 \end{bmatrix} = \begin{bmatrix} 2 & 0 \\ -3 & 1 \end{bmatrix}$$`,
        'Subtract', raw`$$\begin{aligned} X & = \begin{bmatrix} 2 - 2 & 0 - 0 \\ -3 + 6 & 1 - 4 \end{bmatrix} \\ & = \begin{bmatrix} 0 & 0 \\ 3 & -3 \end{bmatrix} \end{aligned}$$`)),
      p('complex', raw`If two of the roots of the equation $x^3 + bx^2 + cx + d = 0$ are $-1$ and $-3i$, where $b$, $c$ and $d$ are integers, find the value of $b + c + d$.`, number('19'), steps(
        'Find the third root', raw`When the coefficients are real, roots with $i$ come in pairs. So $3i$ is a root too.`,
        'Multiply the factors', raw`$$(x - 3i)(x + 3i) = x^2 + 9$$ $$(x + 1)(x^2 + 9)$$ $$= x^3 + x^2 + 9x + 9$$`,
        'Add', raw`$$1 + 9 + 9 = 19$$`)),
    ],
    [
      p('functions', raw`Given that $f(x) = 4.8 + 0.8x$ and $g(x) = 0.56x - 2.4$, what is the solution for $f(x) = g(x)$?`, number('-30'), steps(
        'Set them equal', raw`$$4.8 + 0.8x = 0.56x - 2.4$$`,
        'Solve', raw`$$0.24x = -7.2$$ $$x = -30$$`,
        'Check', raw`$4.8 - 24 = -19.2$, and $-16.8 - 2.4 = -19.2$.`)),
      p('polynomials', raw`Find the remainder when $2x^5 - 36$ is divided by $x - 2$.`, number('28'), steps(
        'Use the remainder theorem', raw`The remainder is the value at $x = 2$: $$2(2)^5 - 36$$ $$= 64 - 36 = 28$$`)),
      p('areas', raw`A rhombus has diagonals with lengths of $2x$ and $2x + 2$. If its perimeter is $4x + 36$, find $x$.`, number('20'), steps(
        'Find a right triangle', raw`The diagonals cut each other in half at right angles. So there is a right triangle with legs $x$ and $x + 1$. Its hypotenuse is one side: $\frac{4x + 36}{4} = x + 9$.`,
        'Use the Pythagorean Theorem', raw`$$x^2 + (x + 1)^2 = (x + 9)^2$$ $$x^2 - 16x - 80 = 0$$ $$(x - 20)(x + 4) = 0$$`,
        'Pick the one that works', raw`A length can't be negative, so $x = 20$.`,
        'Check', raw`The triangle has sides 20, 21 and 29: $400 + 441 = 841$.`)),
    ],
    [
      p('probability', raw`A game spinner is divided into 24 equal sectors. Some sectors are blue, some are purple, some are orange, some are red and some are green. Each of the sectors has equal area, so when someone spins, the arrow has an equal likelihood of stopping on any sector. If the probability of landing on a blue sector, represented by $P(\text{blue})$, is $\frac18$, and if $P(\text{purple})$ is $\frac1{24}$, $P(\text{orange})$ is $\frac12$ and $P(\text{red})$ is $\frac14$, what is the probability that the arrow will land on green?`, number('1/12'), steps(
        'Count the sectors', raw`Out of 24: blue has 3, purple has 1, orange has 12 and red has 6. That is 22.`,
        'Find green', raw`Two sectors are left: $$\tfrac{2}{24} = \tfrac{1}{12}$$`)),
      p('coordinate', raw`Find the value $k$ so that the line $(2 + k)x + (2 - k)y = 15$ has a slope of $\frac32$.`, number('10'), steps(
        'Find the slope', raw`The slope of $Ax + By = C$ is $-\frac AB$: $$-\frac{2 + k}{2 - k} = \frac32$$`,
        'Cross multiply', raw`$$-4 - 2k = 6 - 3k$$ $$k = 10$$`,
        'Check', raw`$12x - 8y = 15$ has slope $\frac{12}{8} = \frac32$.`)),
      p('exponents', raw`Find the real solution(s) for the equation $$\sqrt{14 + \sqrt{27 - \sqrt{x - 1}}} = 4$$`, number('530'), steps(
        'Square both sides', raw`$$14 + \sqrt{27 - \sqrt{x - 1}} = 16$$ $$\sqrt{27 - \sqrt{x - 1}} = 2$$`,
        'Square again', raw`$$27 - \sqrt{x - 1} = 4$$ $$\sqrt{x - 1} = 23$$`,
        'Square once more', raw`$$x - 1 = 529$$ $$x = 530$$`,
        'Check', raw`$27 - 23 = 4$, $14 + 2 = 16$, and $\sqrt{16} = 4$.`)),
    ],
    [
      p('literal', raw`Solve for $x$: $\dfrac12x + \dfrac23 = \dfrac34x + \dfrac45$`, number('-8/15'), steps(
        'Clear the fractions', raw`Multiply everything by 60: $$30x + 40 = 45x + 48$$`,
        'Solve', raw`$$-8 = 15x$$ $$x = -\tfrac{8}{15}$$`)),
      p('inequalities', raw`How many integral values of $x$ are there such that $|x^3 - 3| < 51$?`, number('7'), steps(
        'Take off the bars', raw`$$-51 < x^3 - 3 < 51$$ $$-48 < x^3 < 54$$`,
        'Try the cubes', raw`$3^3 = 27$ works but $4^3 = 64$ is too big. $(-3)^3 = -27$ works but $(-4)^3 = -64$ is too small.`,
        'Count', raw`From $-3$ to 3 there are **7** integers.`)),
      p('trig-identities', raw`Find all $\theta$, where $0 < \theta < 2\pi$, and $\cos(-\theta) = \sin(-\theta)$. State the answer only in radians.`, { type: 'values', values: ['3π/4', '7π/4'], show: '3π/4 and 7π/4' }, steps(
        'Take out the minus signs', raw`$\cos(-\theta) = \cos\theta$ and $\sin(-\theta) = -\sin\theta$: $$\cos\theta = -\sin\theta$$`,
        'Divide by the cosine', raw`$$\tan\theta = -1$$`,
        'Find the angles', raw`The tangent is $-1$ in Quadrants II and IV: $\frac{3\pi}{4}$ and $\frac{7\pi}{4}$.`)),
    ],
    [
      p('areas', raw`The base of a right prism is a regular octagon. The area enclosed by the octagon is 26. The altitude of the prism is 15. Find the volume of the prism.`, number('390'), steps(
        'Multiply', raw`The volume is the area of the base times the height: $$26(15) = 390$$`)),
      p('matrices', raw`Find $x + y + z$, if $$\begin{aligned} 2x - 6y + 7z & = 16 \\ x - 2y + 4z & = 10 \\ 3x - 5y + 8z & = 23 \end{aligned}$$`, number('7'), steps(
        'Look for a shortcut', raw`Subtract the first equation from the third: $$x + y + z = 23 - 16 = 7$$`,
        'Check', raw`The solution is $x = 4$, $y = 1$ and $z = 2$, and $4 + 1 + 2 = 7$.`)),
      p('conics', raw`An ellipse has a center at $(7, 7)$, a vertex at $(17, 7)$ and a focus at $(15, 7)$. Find the equation of the ellipse in the form $$\frac{(x - h)^2}{a^2} + \frac{(y - k)^2}{b^2} = 1$$`, equation('(x - 7)²/100 + (y - 7)²/36 = 1', 'equals 1'), steps(
        'Find a and c', raw`From the center to the vertex is $a = 10$. From the center to the focus is $c = 8$.`,
        'Find b', raw`$$b^2 = a^2 - c^2 = 100 - 64 = 36$$`,
        'Write the equation', raw`$$\frac{(x - 7)^2}{100} + \frac{(y - 7)^2}{36} = 1$$`)),
    ],
  ],
  relays: [
    [
      s('polynomials', raw`$$\begin{aligned} & 21x^2 + 22x - 24 \\ & = (ax + b)(cx + d) \end{aligned}$$ $a > c > 0$, and $a$, $b$, $c$ and $d$ are integers. Find the value of $a + b + c + d$.`, '20', 'A - 6', '20 - 6', '14', steps(
        'Split the middle', raw`We need two numbers that multiply to $21(-24) = -504$ and add to 22. They are 36 and $-14$.`,
        'Factor', raw`$$21x^2 - 14x + 36x - 24$$ $$= 7x(3x - 2) + 12(3x - 2)$$ $$= (7x + 12)(3x - 2)$$`,
        'Add', raw`$$7 + 12 + 3 - 2 = 20$$`)),
      s('literal', harold('nine', '13'), '11', 'B^{X - B}', '11^{14 - 11}', '1331', haroldSteps(9, 13, 22, 11)),
      s('circles', tangent(78), '141', '10C - X', '1410 - 1331', '79', tangentSteps(78, 39, 141), { figure: 's-2026-tangent-78' }),
      s('coordinate', bisector('(5, 8)'), '13', 'X + D + 3', '79 + 13 + 3', '95', steps(
        'Find the midpoint and the slope', raw`The midpoint is $(4, 7)$. The slope is $\frac{8 - 6}{5 - 3} = 1$, so the bisector has slope $-1$.`,
        'Write the line', raw`$$y - 7 = -1(x - 4)$$ $$x + y = 11$$`,
        'Add', raw`$$1 + 1 + 11 = 13$$`)),
      s('star-operations', raw`If $a \mathbin{\#} b = aba^b + bab^a$, find the value of $(3 \mathbin{\#} 2)$.`, '102', '3X - 2E', '3(95) - 2(102)', '81', steps(
        'Put in 3 and 2', raw`$$3 \cdot 2 \cdot 3^2 + 2 \cdot 3 \cdot 2^3$$`,
        'Work it out', raw`$$54 + 48 = 102$$`)),
    ],
    [
      s('polynomials', raw`$$\begin{aligned} & 32x^2 - 52x + 15 \\ & = (fx + g)(hx + j), \end{aligned}$$ for $f > h > 0$, and $f$, $g$, $h$ and $j$ are integers. Find the value of $f + g + h + j$.`, '4', 'A^A', '4^4', '256', steps(
        'Split the middle', raw`We need two numbers that multiply to $32(15) = 480$ and add to $-52$. They are $-40$ and $-12$.`,
        'Factor', raw`$$32x^2 - 40x - 12x + 15$$ $$= 8x(4x - 5) - 3(4x - 5)$$ $$= (8x - 3)(4x - 5)$$`,
        'Add', raw`$$8 - 3 + 4 - 5 = 4$$`)),
      s('literal', harold('10', '14'), '12', raw`\frac{3X}{B + 4} + 5`, raw`\frac{3(256)}{16} + 5`, '53', haroldSteps(10, 14, 24, 12)),
      s('circles', tangent(64), '148', '3X - C', '3(53) - 148', '11', tangentSteps(64, 32, 148), { figure: 's-2026-tangent-64' }),
      s('coordinate', bisector('(7, 4)'), '6', 'D^3 - X - 7', '216 - 11 - 7', '198', steps(
        'Find the midpoint and the slope', raw`The midpoint is $(5, 5)$. The slope is $\frac{4 - 6}{7 - 3} = -\frac12$, so the bisector has slope 2.`,
        'Write the line', raw`$$y - 5 = 2(x - 5)$$ $$2x - y = 5$$`,
        'Add', raw`$$2 - 1 + 5 = 6$$`)),
      s('star-operations', raw`If $a \mathbin{\#} b = aba^b - bab^a$, find the value of $(3 \mathbin{\#} 2)$.`, '6', 'E^3 - X', '216 - 198', '18', steps(
        'Put in 3 and 2', raw`$$3 \cdot 2 \cdot 3^2 - 2 \cdot 3 \cdot 2^3$$`,
        'Work it out', raw`$$54 - 48 = 6$$`)),
    ],
    [
      s('matrices', raw`Find the value of $y^{-x}$ given $$0.5x - 0.2y = -1.9$$ $$0.2x + 0.3y = 0$$`, '8', raw`\frac{32}{A}`, raw`\frac{32}{8}`, '4', steps(
        'Clear the decimals', raw`$$5x - 2y = -19$$ $$2x + 3y = 0$$`,
        'Make the y terms cancel', raw`Multiply the first by 3 and the second by 2, then add: $$19x = -57$$ $$x = -3$$ Then $3y = 6$ and $y = 2$.`,
        'Find the power', raw`$$2^{-(-3)} = 2^3 = 8$$`)),
      s('polynomials', squares(1753, 295), '864', raw`\frac{B}{2X}`, raw`\frac{864}{2(4)}`, '108', steps(
        'Add the two equations', raw`$$x^2 + y^2 = 1753$$ $$x^2 - y^2 = 295$$ $$2x^2 = 2048$$ $$x = 32$$`,
        'Find y', raw`$$y^2 = 1753 - 1024 = 729$$ $$y = 27$$`,
        'Multiply', raw`$$32(27) = 864$$`)),
      s('areas', cube(1331), '726', 'X + C', '108 + 726', '834', steps(
        'Find the edge', raw`$11^3 = 1331$, so the edge is 11.`,
        'Add six faces', raw`$$6(11^2) = 6(121) = 726$$`)),
      s('counting', letters('TRIANGLE'), '3600', raw`\sqrt D + 2\sqrt{X + 66} + 6`, raw`60 + 2(30) + 6`, '126', letterSteps('I, A and E', 'T, R, N, G and L')),
      s('number-theory', primes('1, 3, 4, 5, 6, 7, 8, 9'), '250', raw`\frac{E}{X - 1}`, raw`\frac{250}{126 - 1}`, '2', steps(
        'See which digits can be last', raw`A two-digit prime can't end in 4, 5, 6 or 8. So those are the tens digits, and 1, 3, 7 and 9 are last.`,
        'Add', raw`The sum is the same however they are matched: $$10(4 + 5 + 6 + 8) = 230$$ $$1 + 3 + 7 + 9 = 20$$ $$230 + 20 = 250$$`,
        'Check that it can be done', raw`41, 53, 67 and 89 are all prime.`)),
    ],
    [
      s('matrices', raw`Find the value of $x^{-y}$ given $$0.4x + 0.5y = 0.3$$ $$0.3x - 0.2y = 0.8$$`, '2', 'A^2', '2^2', '4', steps(
        'Clear the decimals', raw`$$4x + 5y = 3$$ $$3x - 2y = 8$$`,
        'Make the y terms cancel', raw`Multiply the first by 2 and the second by 5, then add: $$23x = 46$$ $$x = 2$$ Then $5y = -5$ and $y = -1$.`,
        'Find the power', raw`$$2^{-(-1)} = 2^1 = 2$$`)),
      s('polynomials', squares(1649, 399), '800', raw`\frac BX`, raw`\frac{800}{4}`, '200', steps(
        'Add the two equations', raw`$$x^2 + y^2 = 1649$$ $$x^2 - y^2 = 399$$ $$2x^2 = 2048$$ $$x = 32$$`,
        'Find y', raw`$$y^2 = 1649 - 1024 = 625$$ $$y = 25$$`,
        'Multiply', raw`$$32(25) = 800$$`)),
      s('areas', cube(1728), '864', 'C - 4X', '864 - 4(200)', '64', steps(
        'Find the edge', raw`$12^3 = 1728$, so the edge is 12.`,
        'Add six faces', raw`$$6(12^2) = 6(144) = 864$$`)),
      s('counting', letters('MATRICES'), '3600', raw`\frac{D}{2\sqrt X}`, raw`\frac{3600}{2(8)}`, '225', letterSteps('A, I and E', 'M, T, R, C and S')),
      s('number-theory', primes('1, 2, 3, 4, 5, 6, 7, 9'), '190', 'X - E', '225 - 190', '35', steps(
        'See which digits can be last', raw`A two-digit prime can't end in 2, 4, 5 or 6. So those are the tens digits, and 1, 3, 7 and 9 are last.`,
        'Add', raw`The sum is the same however they are matched: $$10(2 + 4 + 5 + 6) = 170$$ $$1 + 3 + 7 + 9 = 20$$ $$170 + 20 = 190$$`,
        'Check that it can be done', raw`23, 41, 59 and 67 are all prime.`)),
    ],
  ],
  team: [
    [
      p('logs', raw`Solve the following for $a$: $\log(a^2 - 15a) = 2$.`, all('20', '-5'), steps(
        'Undo the log', raw`A log with no base shown has base 10: $$a^2 - 15a = 10^2 = 100$$`,
        'Factor', raw`$$a^2 - 15a - 100 = 0$$ $$(a - 20)(a + 5) = 0$$ $a = 20$ or $a = -5$.`,
        'Check', raw`$400 - 300 = 100$ and $25 + 75 = 100$, so both work.`)),
      p('statistics', raw`The median of a set of 15 consecutive integers is 42. What is the greatest of these 15 integers?`, number('49'), steps(
        'Use the middle', raw`The median is the 8th integer, so 7 come after it: $$42 + 7 = 49$$`)),
      p('areas', cube(1728), number('864', { units: ['square inches', 'in^2'] }), steps(
        'Find the edge', raw`$12^3 = 1728$, so the edge is 12 inches.`,
        'Add six faces', raw`$$6(12^2) = 6(144) = 864$$`)),
      p('trig-mechanics', raw`In triangle $RST$, with right angle at $S$, $\sin T = \dfrac{x}{x + 8}$ and $\cos T = \dfrac{x + 7}{x + 8}$. Find the value of $\tan T$.`, number('5/12'), steps(
        'Find the sides', raw`The legs are $x$ and $x + 7$, and the hypotenuse is $x + 8$: $$x^2 + (x + 7)^2 = (x + 8)^2$$ $$x^2 - 2x - 15 = 0$$ $$(x - 5)(x + 3) = 0$$`,
        'Pick the one that works', raw`A length can't be negative, so $x = 5$. The triangle is 5-12-13.`,
        'Find the tangent', raw`$$\tan T = \frac{x}{x + 7} = \frac{5}{12}$$`)),
      p('counting', raw`In the expansion of $\left(4x^3 - \dfrac{2}{x^2}\right)^5$ one of the terms is a constant. Find the value of that constant term.`, number('-1280'), steps(
        'Find which term has no x', raw`With $k$ of the second part, the power of $x$ is $3(5 - k) - 2k = 15 - 5k$. That is 0 when $k = 3$.`,
        'Write the term', raw`$$10(4x^3)^2\left(-\frac{2}{x^2}\right)^3$$ $$= 10(16x^6)\left(-\frac{8}{x^6}\right)$$`,
        'Multiply', raw`$$160(-8) = -1280$$`)),
      p('ratio', raw`A collection of recycled glass bottles consists of clear, brown and green bottles. The ratio of clear to brown to green is given by $\frac12 : \frac25 : \frac89$. There are 483 bottles in total. What is the total number of the clear and green glass bottles combined?`, number('375', { units: ['bottles'] }), steps(
        'Use whole numbers', raw`Multiply each part by 90: $45 : 36 : 80$.`,
        'Find the size of a part', raw`There are $45 + 36 + 80 = 161$ parts, and $483 \div 161 = 3$.`,
        'Add clear and green', raw`$$3(45 + 80) = 3(125) = 375$$`)),
      p('sequences', raw`524,288 is which term in the following sequence? $$2, 8, 32, 128, \ldots$$`, number('10'), steps(
        'Write a rule', raw`Each term is 4 times the one before: $2 \cdot 4^{n - 1}$.`,
        'Solve', raw`$$2 \cdot 4^{n - 1} = 524288$$ $$4^{n - 1} = 262144 = 4^9$$ $$n = 10$$`)),
      p('probability', raw`Each of the basic six trig functions ($\sin x$, $\cos x$, $\tan x$, $\cot x$, $\sec x$ and $\csc x$) is written on its own slip of paper. These slips of paper are placed in a hat, from which two slips are drawn at random. What is the probability that when the two slips are drawn, and the function on each slip is squared and added, the result will be equal to 1?`, number('1/15'), steps(
        'Count the pairs', raw`There are $\frac{6 \cdot 5}{2} = 15$ pairs of slips.`,
        'Find the pairs that work', raw`Only $\sin^2 x + \cos^2 x = 1$ is an identity. The others, such as $1 + \tan^2 x = \sec^2 x$, don't add two squares to get 1.`,
        'Write the probability', raw`$$\tfrac{1}{15}$$`)),
    ],
    [
      p('literal', raw`The volume of a cone with non-zero height is given by $V = \frac13\pi r^2h$. Find the radius $r$ in terms of $V$ and $h$.`, expression('√(3V/(πh))'), steps(
        'Get the square alone', raw`Multiply by 3 and divide by $\pi h$: $$r^2 = \frac{3V}{\pi h}$$`,
        'Take the square root', raw`A radius is positive: $$r = \sqrt{\frac{3V}{\pi h}} = \frac{\sqrt{3V\pi h}}{\pi h}$$`)),
      p('angles', raw`$\overrightarrow{BC} \perp \overline{AD}$ and $\overrightarrow{BC}$ bisects $\angle EBF$. If $m\angle EBC = 5x - 36$, $m\angle CBF = 4x - 7y$ and $m\angle FBD = 3x + 2y$, find the value of $x + y$.`, number('18'), steps(
        'Use the bisector', raw`$$5x - 36 = 4x - 7y$$ $$x = 36 - 7y$$`,
        'Use the right angle', raw`$\angle CBF$ and $\angle FBD$ make 90°: $$7x - 5y = 90$$`,
        'Solve', raw`$$7(36 - 7y) - 5y = 90$$ $$252 - 54y = 90$$ $y = 3$ and $x = 15$, so $x + y = 18$.`,
        'Check', raw`The angles are 39°, 39° and 51°, and $39 + 51 = 90$.`), { figure: 's-2026-bisector' }),
      p('matrices', raw`Solve for $x$, if $$\begin{vmatrix} 1 & x & 3 \\ 4 & 5 & 6 \\ -1 & -x & 0 \end{vmatrix} = -9$$`, number('2'), steps(
        'Expand along the bottom row', raw`$$-1(6x - 15) + x(6 - 12) + 0$$ $$= -12x + 15$$`,
        'Solve', raw`$$-12x + 15 = -9$$ $$x = 2$$`)),
      p('inequalities', raw`Solve for $y$: $-\frac{20}{3} \le -\frac23 - 2y \le \frac{10}{3}$. Give the answer in the form $a \le y \le b$.`, interval('-2 ≤ y ≤ 3'), steps(
        'Multiply by 3', raw`$$-20 \le -2 - 6y \le 10$$`,
        'Add 2', raw`$$-18 \le -6y \le 12$$`,
        'Divide by -6', raw`Dividing by a negative turns the signs around: $$3 \ge y \ge -2$$ $$-2 \le y \le 3$$`)),
      p('trig-identities', raw`Find the value of $\cos(x + y)$, if $\tan x = \frac34$, where $0 \le x < \frac\pi2$, and $\sin y = -\frac{5}{13}$, where $\pi \le y < \frac{3\pi}{2}$.`, number('-33/65'), steps(
        'Find the other values', raw`$x$ is in a 3-4-5 triangle: $\sin x = \frac35$ and $\cos x = \frac45$. $y$ is in Quadrant III, where cosine is negative: $\cos y = -\frac{12}{13}$.`,
        'Use the sum formula', raw`$$\cos x\cos y - \sin x\sin y$$ $$= \tfrac45\left(-\tfrac{12}{13}\right) - \tfrac35\left(-\tfrac{5}{13}\right)$$ $$= \frac{-48 + 15}{65} = -\frac{33}{65}$$`)),
      p('circles', raw`A circle is inscribed in a right triangle with legs of 7 and 24. Find the area of the circle.`, expression('9π'), steps(
        'Find the triangle', raw`It is a 7-24-25 triangle. Its area is $\frac12(7)(24) = 84$.`,
        'Find the radius', raw`The area is also half of the radius times the perimeter: $$\tfrac12r(7 + 24 + 25) = 84$$ $$28r = 84$$ $$r = 3$$`,
        'Find the circle', raw`$$\pi(3)^2 = 9\pi$$`)),
      p('literal', raw`Solve the following for $x$: $$\begin{aligned} & 0.05(x + 3) - 0.25(x + 4) \\ & = 0.125(x - 5) - 0.625(x - 6) \end{aligned}$$`, number('53/4'), steps(
        'Clear the decimals', raw`Multiply everything by 40: $$\begin{aligned} & 2(x + 3) - 10(x + 4) \\ & = 5(x - 5) - 25(x - 6) \end{aligned}$$`,
        'Simplify', raw`$$-8x - 34 = -20x + 125$$`,
        'Solve', raw`$$12x = 159$$ $$x = \tfrac{53}{4} = 13.25$$`)),
      p('angles', raw`If the sum of all the interior angles except one of a convex polygon is 2026 degrees, what must the number of sides of the polygon be?`, number('14'), steps(
        'Use what the whole sum has to be', raw`All the angles add to $180(n - 2)$, a multiple of 180. The missing angle is between 0° and 180°, so it is the next multiple of 180 after 2026.`,
        'Find it', raw`$180(11) = 1980$ is too small, so the sum is $180(12) = 2160$.`,
        'Solve', raw`$$n - 2 = 12$$ $$n = 14$$ The missing angle is 134°.`)),
    ],
  ],
});
