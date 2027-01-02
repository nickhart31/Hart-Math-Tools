// November 2002, Meet 2. See `older` in helpers.js.
import { raw, number, expression, values, steps, q, older2 } from './helpers.js';

export default older2('2002-11', 'November 2002', {
  ratio: [
    q(raw`$x$ varies inversely with $y$. When $x$ is 40, $y$ is 50. What is $y$ when $x$ is 25?`, number('80'), steps(
      'Use the product', raw`In an inverse variation $xy$ stays the same: $$40(50) = 2000$$`,
      'Solve', raw`$$25y = 2000$$ $$y = 80$$`)),
    q(raw`If $w = 2x$, $x = 2y$, and $y = 2z$, then $w + x + y = kz$, where $k$ is a number. Find $k$.`, number('14'), steps(
      'Write each with z', raw`$y = 2z$, $x = 4z$ and $w = 8z$`,
      'Add', raw`$$8z + 4z + 2z = 14z$$`)),
    q(raw`Find all value(s) of $\frac ab$, in simplest and correct form, if $$\frac{a^2 + 3b^2}{b^2 - 3a^2} = 21$$`, values('3√2/8', '-3√2/8'), steps(
      'Clear the fraction', raw`$$a^2 + 3b^2 = 21b^2 - 63a^2$$ $$64a^2 = 18b^2$$`,
      'Solve for the ratio', raw`$$\frac{a^2}{b^2} = \frac{18}{64}$$ $$\frac ab = \pm\frac{3\sqrt2}{8}$$`)),
  ],
  sequences: [
    q(raw`The first two terms of a four term sequence $S$ are 1 and 3. If $S$ is an arithmetic sequence, the fourth term is $x$. If $S$ is a geometric sequence, the fourth term is $y$. Find the numerical average of $x$ and $y$.`, number('17'), steps(
      'Find x and y', raw`1, 3, 5, 7 gives $x = 7$. 1, 3, 9, 27 gives $y = 27$.`,
      'Average', raw`$$\frac{7 + 27}{2} = 17$$`)),
    q(raw`The 9th term of an arithmetic sequence is 20. The 28th term is 153. Find the first term.`, number('-36'), steps(
      'Find the step', raw`$$\frac{153 - 20}{19} = 7$$`,
      'Go back 8 terms', raw`$$20 - 8(7) = -36$$`)),
    q(raw`By adding the same constant to each of 60, 80, and 104, a geometric progression results. If the order of the resulting three elements is reversed, and an infinite decreasing geometric series is formed, starting with these three, what would be the sum of the series?`, number('864'), steps(
      'Find the constant', raw`$$(80 + c)^2 = (60 + c)(104 + c)$$ $$6400 + 160c = 6240 + 164c$$ $$c = 40$$`,
      'Write the terms', raw`100, 120, 144. Reversed, they are 144, 120, 100, with a ratio of $\frac56$.`,
      'Add the series', raw`$$\frac{144}{1 - \frac56} = 864$$`)),
  ],
  counting: [
    q(raw`How many arrangements can be made of the five letters in MAINE, if the 2nd and 4th letters must be consonants?`, number('12', { units: ['arrangements'] }), steps(
      'Place the consonants', raw`M and N go 2nd and 4th, in $2! = 2$ ways.`,
      'Place the vowels', raw`A, I and E fill the other 3 places, in $3! = 6$ ways.`,
      'Multiply', raw`$$2(6) = 12$$`)),
    q(raw`Find the numerical coefficient of the term that contains $x^3$ when expanding the following. Express your answer in simplest form. $$\left(2x^2 - \frac{1}{4x^3}\right)^9$$`, number('-84'), steps(
      'Find which term', raw`With $k$ of the second part, the power of $x$ is $2(9 - k) - 3k = 18 - 5k$. It is 3 when $k = 3$.`,
      'Find the coefficient', raw`$$\binom93(2)^6\left(-\tfrac14\right)^3$$ $$= 84(64)\left(-\tfrac{1}{64}\right) = -84$$`)),
    q(raw`6 boys and 4 girls line up to have their picture taken. Peter, Paul, and Mary are among these, and they always want to be together with Mary in the middle of the two boys. How many different line-ups can be made for the picture?`, number('80640'), steps(
      'Make them one block', raw`The block and the other 7 people make 8 things to arrange: $8! = 40320$`,
      'Arrange the block', raw`Mary stays in the middle, and Peter and Paul can trade places: 2 ways`,
      'Multiply', raw`$$2(40320) = 80640$$`)),
  ],
  polynomials: [
    q(raw`Find the sum of the coefficients and the constant of the product $$(x^3 + 3x - 1)(2x^4 - 5x^2 + 3x + 2)$$`, number('6'), steps(
      'Put in x = 1', raw`That leaves only the coefficients and the constant, added up.`,
      'Find it', raw`$$(1 + 3 - 1)(2 - 5 + 3 + 2)$$ $$= 3(2) = 6$$`)),
    q(raw`Find $n$ so that the following has no remainder. $$\frac{x^3 + nx^2 + 21x - 18}{x - 3}$$`, number('-8'), steps(
      'Use the factor theorem', raw`The top must be 0 at 3: $$27 + 9n + 63 - 18 = 0$$`,
      'Solve', raw`$$9n = -72$$ $$n = -8$$`)),
    q(raw`Factor completely: $$x^5 - 7x^4 + 19x^3 - 25x^2 + 16x - 4$$`, expression('(x - 2)²(x - 1)³', { form: 'factored completely' }), steps(
      'Try 1', raw`The coefficients add to 0, so $x - 1$ is a factor: $$x^4 - 6x^3 + 13x^2 - 12x + 4$$`,
      'Look for a square', raw`$$(x^2 - 3x + 2)^2$$ $$= x^4 - 6x^3 + 13x^2 - 12x + 4$$`,
      'Factor it', raw`$x^2 - 3x + 2 = (x - 1)(x - 2)$, so all together it is $$(x - 2)^2(x - 1)^3$$`)),
  ],
  areas: [
    q(raw`In the trapezoid $AEFH$, a triangle is to be formed with vertices at $F$ and $G$. The third vertex is to be selected from one of the points $A$, $B$, $C$, $D$, $E$. Which point will produce the triangle with the least area?`, { type: 'letter', value: 'A' }, steps(
      'See what stays the same', raw`Every triangle has the base $GF$. So the one with the least height has the least area.`,
      'Find the least height', raw`The points go up from $A$, which is 6 above the base, to $E$, which is 11 above it. $A$ is the lowest.`), { figure: 'o2-2002-3' }),
    q(raw`A cubical water tank has a volume of 1728 cu. in. of water when completely filled. A cone is forced point down into the tank, spilling water out, until the cone touches the bottom and the base of the cone touches all four sides at the top of the tank. The cone is then removed. What is the height in inches of the water now left in the tank? Round your answer to the nearest 100th of an inch.`, expression('12 - π', { units: ['inches', 'in'] }), steps(
      'Find the edge', raw`$$\sqrt[3]{1728} = 12$$`,
      'Find the cone', raw`Its radius is 6 and its height is 12: $$\tfrac13\pi(36)(12) = 144\pi$$`,
      'Find the height left', raw`The bottom of the tank is 144: $$\frac{1728 - 144\pi}{144} = 12 - \pi \approx 8.86$$`)),
    q(raw`Find the length in feet rounded to the nearest tenth, of a side of a perfectly square plot of land containing 100 acres. Note: there are 640 acres in a square mile.`, number('2087.1', { units: ['feet', 'ft'] }), steps(
      'Change to square miles', raw`$$\tfrac{100}{640} = \tfrac{5}{32}$$`,
      'Change to square feet', raw`$$\tfrac{5}{32}(5280)^2 = 4{,}356{,}000$$`,
      'Take the square root', raw`$$\sqrt{4356000} \approx 2087.1$$`)),
  ],
});
