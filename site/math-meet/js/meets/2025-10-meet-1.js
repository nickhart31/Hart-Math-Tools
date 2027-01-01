// October 2025, Meet 1. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// For the 4 point similarity question, the answer sheet also accepts 22, the distance from the lamppost.
const raw = String.raw;
const number = (value, extra) => ({ type: 'number', value, ...extra });
const interval = (value) => ({ type: 'interval', value });

export default {
  id: '2025-10',
  meet: 1,
  date: 'October 2025',
  rounds: {
    'star-operations': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $x * y = 4x^y - 3xy - 2y^x$, find $(3 * 2) * 3$.`,
          answer: number('-4'),
          steps: [
            { title: 'Work inside the parentheses', body: raw`$$3 * 2 = 4(3)^2 - 3(3)(2) - 2(2)^3$$ $$= 36 - 18 - 16 = 2$$` },
            { title: 'Do the last star', body: raw`$$2 * 3 = 4(2)^3 - 3(2)(3) - 2(3)^2$$ $$= 32 - 18 - 18 = -4$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the value in simplest form of $$\left[\left(\tfrac32\right)^{-3} + \left(\tfrac94\right)^{-1}\right]^{-1} + 2^{-3}$$`,
          answer: number('59/40'),
          steps: [
            { title: 'Flip the fractions', body: raw`A negative exponent means the reciprocal: $$\left(\tfrac32\right)^{-3} = \left(\tfrac23\right)^3 = \tfrac{8}{27} \qquad \left(\tfrac94\right)^{-1} = \tfrac49$$` },
            { title: 'Add inside the brackets', body: raw`$$\tfrac{8}{27} + \tfrac{12}{27} = \tfrac{20}{27}$$` },
            { title: 'Flip again and add 2⁻³', body: raw`$$\tfrac{27}{20} + \tfrac18 = \tfrac{54}{40} + \tfrac{5}{40} = \tfrac{59}{40}$$` },
          ],
        },
        {
          points: 5,
          text: raw`In the equation $$\left(-\tfrac23\right)\left(\tfrac3x\right)^{-2} = \left(\tfrac y2\right)^{-3},$$ when $x = 2$, $y = m$. If $x \mathbin{\nabla} y = x^3y - y^2x^2 + 5xy^3$, find $2 \mathbin{\nabla} m$.`,
          answer: number('-330'),
          steps: [
            { title: 'Put in x = 2', body: raw`$$\left(-\tfrac23\right)\left(\tfrac32\right)^{-2} = \left(-\tfrac23\right)\left(\tfrac49\right) = -\tfrac{8}{27}$$` },
            { title: 'Find m', body: raw`$\left(\frac y2\right)^{-3} = \frac{8}{y^3}$, so $$\frac{8}{y^3} = -\frac{8}{27}$$ $$y^3 = -27$$ $$m = -3$$` },
            { title: 'Do the ∇ operation', body: raw`$$2 \mathbin{\nabla} (-3) = 2^3(-3) - (-3)^2(2)^2 + 5(2)(-3)^3$$ $$= -24 - 36 - 270 = -330$$` },
          ],
        },
      ],
    },
    inequalities: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the product of the largest and the smallest integer solutions to $$|2x - 7| < 10$$`,
          answer: number('-8'),
          steps: [
            { title: 'Solve', body: raw`$$-10 < 2x - 7 < 10$$ $$-3 < 2x < 17$$ $$-1.5 < x < 8.5$$` },
            { title: 'Find the integers', body: raw`The smallest integer is $-1$ and the largest is 8: $$(-1)(8) = -8$$` },
          ],
        },
        {
          points: 4,
          text: raw`Solve for $n$: $$(n - 1)^4 > \frac{16}{81}$$`,
          answer: interval('n < 1/3 or n > 5/3'),
          steps: [
            { title: 'Take the fourth root', body: raw`$\left(\frac23\right)^4 = \frac{16}{81}$, and a fourth power is the same for a number and its opposite. So $$|n - 1| > \tfrac23$$` },
            { title: 'Split it', body: raw`$$n - 1 < -\tfrac23 \quad\text{or}\quad n - 1 > \tfrac23$$ $$n < \tfrac13 \quad\text{or}\quad n > \tfrac53$$` },
          ],
        },
        {
          points: 5,
          text: raw`Solve the following for $x$: $$\frac{5}{2x - 1} \ge \frac{x}{x + 4}$$`,
          answer: interval('-4 < x ≤ -2 or 1/2 < x ≤ 5'),
          steps: [
            { title: 'Move everything to one side', body: raw`$$\frac{5(x + 4) - x(2x - 1)}{(2x - 1)(x + 4)} \ge 0$$ $$\frac{-2(x^2 - 3x - 10)}{(2x - 1)(x + 4)} \ge 0$$ $$\frac{(x - 5)(x + 2)}{(2x - 1)(x + 4)} \le 0$$` },
            { title: 'Find the critical points', body: raw`They are $-4$, $-2$, $\frac12$ and $5$. The fraction changes sign at each one.` },
            { title: 'Test a number in each part', body: raw`$$\begin{array}{c|c|c} x & \text{first and second side} & \text{true?} \\ \hline -5 & -\frac{5}{11} \ge 5 & \text{no} \\ -3 & -\frac57 \ge -3 & \text{yes} \\ 0 & -5 \ge 0 & \text{no} \\ 1 & 5 \ge \frac15 & \text{yes} \\ 6 & \frac{5}{11} \ge \frac35 & \text{no} \end{array}$$` },
            { title: 'Check the ends', body: raw`$-2$ and 5 make the two sides equal, so they count. $-4$ and $\frac12$ make a denominator 0, so they don't. $$-4 < x \le -2 \;\text{ or }\; \tfrac12 < x \le 5$$` },
          ],
        },
      ],
    },
    matrices: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Solve the following system. Give your answer in ordered pair $(x, y)$ form. $$\begin{aligned} 2x - 5y &= -33 \\ 3x + 4y &= 8 \end{aligned}$$`,
          answer: { type: 'pair', value: ['-4', '5'] },
          steps: [
            { title: 'Eliminate x', body: raw`Multiply the first by $-3$ and the second by 2, then add: $$\begin{aligned} -6x + 15y &= 99 \\ 6x + 8y &= 16 \\ \hline 23y &= 115 \end{aligned}$$ $$y = 5$$` },
            { title: 'Find x', body: raw`$$3x + 20 = 8$$ $$x = -4$$ The ordered pair is $(-4, 5)$.` },
          ],
        },
        {
          points: 4,
          text: raw`If $2x + y = 3$ and $5y + z = 67$ and $7x - 3z = -18$, find the value of $z - y - x$.`,
          answer: number('-17'),
          steps: [
            { title: 'Write y and z using x', body: raw`$y = 3 - 2x$. Put that in the second equation: $$5(3 - 2x) + z = 67$$ $$z = 52 + 10x$$` },
            { title: 'Find x', body: raw`$$7x - 3(52 + 10x) = -18$$ $$-23x = 138$$ $$x = -6$$` },
            { title: 'Find y and z', body: raw`$$y = 3 - 2(-6) = 15$$ $$z = 52 + 10(-6) = -8$$` },
            { title: 'Put them together', body: raw`$$-8 - 15 - (-6) = -17$$` },
          ],
        },
        {
          points: 5,
          text: raw`Solve for $x$: $$\begin{vmatrix} x & -2 & 3 \\ 1 & 4 & x \\ -5 & -3 & x \end{vmatrix} = \begin{vmatrix} 13x & 9 \\ -8 & 2 \end{vmatrix}$$`,
          answer: { type: 'values', values: ['3', '-1'] },
          steps: [
            { title: 'Expand the left side along the top row', body: raw`$$x(4x + 3x) + 2(x + 5x) + 3(-3 + 20)$$ $$7x^2 + 12x + 51$$` },
            { title: 'Find the right side', body: raw`$$13x(2) - 9(-8) = 26x + 72$$` },
            { title: 'Solve', body: raw`$$7x^2 - 14x - 21 = 0$$ $$x^2 - 2x - 3 = 0$$ $$(x - 3)(x + 1) = 0$$ $$x = 3 \quad\text{or}\quad x = -1$$` },
          ],
        },
      ],
    },
    'number-theory': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the sum of all prime numbers less than 100 that end in 9.`,
          answer: number('275'),
          steps: [
            { title: 'Check the numbers that end in 9', body: raw`9, 39, 69 and 99 divide by 3, and $49 = 7 \cdot 7$. That leaves the primes 19, 29, 59, 79 and 89.` },
            { title: 'Add', body: raw`Each is 1 less than a multiple of 10: $$(20 + 30 + 60 + 80 + 90) - 5 = 275$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the remainder in base 10 for $$(2344_5 + 1432_5) \div 1001_2$$`,
          answer: number('6'),
          steps: [
            { title: 'Change each number to base 10', body: raw`$$\begin{aligned} 2344_5 &= 250 + 75 + 20 + 4 = 349 \\ 1432_5 &= 125 + 100 + 15 + 2 = 242 \\ 1001_2 &= 8 + 1 = 9 \end{aligned}$$` },
            { title: 'Divide', body: raw`$$349 + 242 = 591$$ $$591 = 9 \cdot 65 + 6$$ The remainder is **6**.` },
          ],
        },
        {
          points: 5,
          text: raw`Find the remainder when $87^{39} + 83^{78}$ is divided by 10.`,
          answer: number('2'),
          steps: [
            { title: 'Look only at units digits', body: raw`Dividing by 10 leaves the units digit. The powers of 7 end in 7, 9, 3, 1 and repeat. The powers of 3 end in 3, 9, 7, 1 and repeat.` },
            { title: 'Divide each exponent by 4', body: raw`$39 \div 4$ leaves 3, so $87^{39}$ ends in 3. $78 \div 4$ leaves 2, so $83^{78}$ ends in 9.` },
            { title: 'Add', body: raw`$3 + 9 = 12$, which ends in **2**.` },
          ],
        },
      ],
    },
    similarity: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`A triangle with side lengths of 5, 11 and 15 is similar to another triangle whose longest side is 24. Find the sum of the other two sides of the other triangle.`,
          answer: number('25.6'),
          steps: [
            { title: 'Find the scale', body: raw`The longest sides match: $$\frac{24}{15} = \frac85$$` },
            { title: 'Scale the sum of the other two', body: raw`$$\tfrac85(5 + 11) = \tfrac{128}{5} = 25.6$$` },
          ],
        },
        {
          points: 4,
          text: raw`A 6-foot man, standing 18 feet from a lamppost, casts a 9-foot shadow. How far must he walk away from the lamppost, towards his shadow, in order to cast an 11-foot shadow?`,
          answer: number('4', { also: ['22'], units: ['feet', 'foot', 'ft'] }),
          steps: [
            { title: 'Find the height of the lamppost', body: raw`The man and the lamppost make similar triangles with the tip of the shadow. Let the lamppost be $L$ feet tall: $$\frac{L}{18 + 9} = \frac69$$ $$L = 18$$`, figure: 'lamppost' },
            { title: 'Find his new spot', body: raw`Let him walk $x$ feet. The tip of his shadow is now $18 + x + 11$ feet from the lamppost: $$\frac{6}{11} = \frac{18}{29 + x}$$ $$6(29 + x) = 198$$ $$29 + x = 33$$ $$x = 4 \text{ feet}$$` },
            { title: 'Check', body: raw`He is now 22 feet from the lamppost. The answer sheet also accepts **22** for this question.` },
          ],
        },
        {
          points: 5,
          text: raw`A 10 cm radius metal sphere weighs 10 kg. How much will a 12 cm radius metal sphere weigh, of the same material?`,
          answer: number('17.28', { units: ['kg', 'kilograms'] }),
          steps: [
            { title: 'Compare the volumes', body: raw`The weight goes with the volume, and a volume scales with the cube of the length: $$\left(\tfrac{12}{10}\right)^3 = 1.2^3 = 1.728$$` },
            { title: 'Multiply', body: raw`$$1.728 \cdot 10 = 17.28 \text{ kg}$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'star-operations',
          text: raw`$a * b = \dfrac{3a^2 - b^3}{b^2 - a^3}$, find $(-1 * 2) * (-3)$.`,
          answer: number('3'),
          steps: [
            { title: 'Work inside the parentheses', body: raw`$$-1 * 2 = \frac{3(-1)^2 - 2^3}{2^2 - (-1)^3} = \frac{-5}{5} = -1$$` },
            { title: 'Do the last star', body: raw`$$-1 * (-3) = \frac{3(-1)^2 - (-3)^3}{(-3)^2 - (-1)^3} = \frac{30}{10} = 3$$` },
          ],
        },
        {
          points: 3,
          category: 'similarity',
          text: raw`$\triangle ABC \sim$ $\triangle BCD \sim$ $\triangle EBD$. $AB = 18$, $BC = 24$ and $AC = 30$. Find the perimeter of $\triangle EBD$.`,
          figure: 'triangle-fan',
          answer: number('120'),
          steps: [
            { title: 'Find BD', body: raw`In $\triangle ABC$ and $\triangle BCD$, $AB$ matches $BC$ and $AC$ matches $BD$: $$\frac{18}{24} = \frac{30}{BD}$$ $$BD = 40$$` },
            { title: 'Find the scale for triangle EBD', body: raw`$BD$ in $\triangle EBD$ matches $BC$ in $\triangle ABC$: $$\frac{40}{24} = \frac53$$` },
            { title: 'Scale the perimeter', body: raw`$$\tfrac53(18 + 24 + 30) = \tfrac53 \cdot 72 = 120$$ Its sides are 30, 40 and 50.` },
          ],
        },
        {
          points: 3,
          category: 'number-theory',
          text: raw`If $h$, $t$ and $u$ are unique positive integers, find the least value for $n$ such that $n = 49h + 7t + u$ and $h + t + u = 7$.`,
          answer: number('67'),
          steps: [
            { title: 'Find the three numbers', body: raw`Three different positive integers that add to 7 must be 1, 2 and 4.` },
            { title: 'Make n as small as possible', body: raw`Put the smallest number with 49 and the largest alone: $$49(1) + 7(2) + 4 = 67$$` },
          ],
        },
        {
          points: 4,
          category: 'matrices',
          text: raw`Solve for $x$: $$\begin{vmatrix} 3x & 4 & -2x \\ -2 & x & -4 \\ 1 & 2 & -1 \end{vmatrix} = 63$$`,
          answer: { type: 'values', values: ['29', '3'] },
          steps: [
            { title: 'Expand along the top row', body: raw`$$3x(-x + 8) - 4(2 + 4) - 2x(-4 - x)$$ $$-3x^2 + 24x - 24 + 8x + 2x^2$$ $$-x^2 + 32x - 24$$` },
            { title: 'Set it equal to 63', body: raw`$$-x^2 + 32x - 24 = 63$$ $$x^2 - 32x + 87 = 0$$` },
            { title: 'Factor', body: raw`$$(x - 29)(x - 3) = 0$$ $$x = 29 \quad\text{or}\quad x = 3$$` },
          ],
        },
        {
          points: 4,
          category: 'inequalities',
          text: raw`Find all the values of $x$ that will satisfy $|3x + 5| \le |4x - 8|$.`,
          answer: interval('x ≤ 3/7 or x ≥ 13'),
          steps: [
            { title: 'Find where the two sides are equal', body: raw`The insides are equal or opposite: $$3x + 5 = 4x - 8 \quad\text{gives}\quad x = 13$$ $$3x + 5 = 8 - 4x \quad\text{gives}\quad x = \tfrac37$$` },
            { title: 'Test a number in each part', body: raw`$$\begin{array}{c|c|c} x & & \text{true?} \\ \hline 0 & 5 \le 8 & \text{yes} \\ 1 & 8 \le 4 & \text{no} \\ 16 & 53 \le 56 & \text{yes} \end{array}$$` },
            { title: 'Write the answer', body: raw`The sign is $\le$, so the ends count: $$x \le \tfrac37 \;\text{ or }\; x \ge 13$$` },
          ],
        },
        {
          points: 4,
          category: 'similarity',
          text: raw`In parallelogram $ABCD$, $m\angle DAB = 60^\circ$, $AB = 12$. $A'$ is the reflection of $A$ over line $BC$. If the area of $\triangle ABA'$ is equal to the area of parallelogram $ABCD$, find $AD$.`,
          figure: 'reflected-parallelogram',
          answer: number('6'),
          steps: [
            { title: 'Draw line BC down to AA′', body: raw`A reflection's line crosses $\overline{AA'}$ in the middle, at a right angle. Call that point $E$.`, figure: 'reflected-parallelogram-solved' },
            { title: 'Find the triangle’s area', body: raw`$AD \parallel BC$, so $\angle ABE = 60^\circ$. Triangle $ABE$ is 30°-60°-90° with $AB = 12$, so $BE = 6$ and $AE = 6\sqrt3$. $$\text{area of } ABA' = \tfrac12 (12\sqrt3)(6) = 36\sqrt3$$` },
            { title: 'Find the parallelogram’s area', body: raw`Its height from line $BC$ to line $AD$ is $AE$: $$AD \cdot 6\sqrt3$$` },
            { title: 'Set them equal', body: raw`$$6\sqrt3 \cdot AD = 36\sqrt3$$ $$AD = 6$$` },
          ],
        },
        {
          points: 5,
          category: 'matrices',
          text: raw`Find the product of $x$ and $y$, if $$\begin{vmatrix} x & 2 & 1 \\ -2 & 4 & -1 \\ y & 2 & 4 \end{vmatrix} = \begin{vmatrix} -1 & y \\ 15 & x \end{vmatrix} \text{ and}$$ $$\begin{vmatrix} -8 & -4 \\ x & y \end{vmatrix} - \tfrac52 \begin{vmatrix} y & x \\ 6 & -2 \end{vmatrix} = -72$$`,
          answer: number('-15'),
          steps: [
            { title: 'Work out the first equation', body: raw`$$x(16 + 2) - 2(-8 + y) + (-4 - 4y)$$ $$= 18x - 6y + 12$$ The right side is $-x - 15y$, so $$19x + 9y = -12$$` },
            { title: 'Work out the second equation', body: raw`$$-8y + 4x - \tfrac52(-2y - 6x) = -72$$ $$-8y + 4x + 5y + 15x = -72$$ $$19x - 3y = -72$$` },
            { title: 'Subtract them', body: raw`$$12y = 60$$ $$y = 5$$ $$19x + 45 = -12$$ $$x = -3$$` },
            { title: 'Multiply', body: raw`$$xy = (-3)(5) = -15$$` },
          ],
        },
        {
          points: 5,
          category: 'number-theory',
          text: raw`Find the sum of the integers from 1 to 100 which are not divisible by any of the integers from 2 through 10.`,
          answer: number('1044'),
          steps: [
            { title: 'See what is left', body: raw`1 is left. So are the primes bigger than 10, because a composite number up to 100 has a factor from 2 to 10.` },
            { title: 'Add the primes by tens', body: raw`$$\begin{aligned} 11 + 13 + 17 + 19 &= 60 \\ 23 + 29 &= 52 \\ 31 + 37 &= 68 \\ 41 + 43 + 47 &= 131 \\ 53 + 59 &= 112 \\ 61 + 67 &= 128 \\ 71 + 73 + 79 &= 223 \\ 83 + 89 &= 172 \\ 97 &= 97 \end{aligned}$$` },
            { title: 'Add them all, with the 1', body: raw`$$1043 + 1 = 1044$$` },
          ],
        },
        {
          points: 5,
          category: 'inequalities',
          text: raw`For what values of $x$ will $$\frac{3}{2x - 5} \le \left|\frac{5}{3x + 7}\right|\,?$$`,
          answer: interval('x < 5/2 or x ≥ 46, x ≠ -7/3'),
          steps: [
            { title: 'Find where the left side is negative', body: raw`When $x < \frac52$, the left side is negative and the right side is positive, so it is always true. But $x$ can't be $-\frac73$, which makes a denominator 0.` },
            { title: 'Clear the fractions when x > 5/2', body: raw`Now $2x - 5$ and $3x + 7$ are both positive: $$3(3x + 7) \le 5(2x - 5)$$ $$9x + 21 \le 10x - 25$$ $$46 \le x$$` },
            { title: 'Put the pieces together', body: raw`$$x < \tfrac52 \;\text{ or }\; x \ge 46$$ but $x \ne -\frac73$. At $x = \frac52$ the left side has a denominator of 0, so it doesn't count.` },
          ],
        },
      ],
    },
  },
};
