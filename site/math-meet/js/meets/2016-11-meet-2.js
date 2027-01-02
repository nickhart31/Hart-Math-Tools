// November 2016, Meet 2. See `older` in helpers.js.
import { raw, number, expression, values, steps, q, older2 } from './helpers.js';

export default older2('2016-11', 'November 2016', {
  ratio: [
    q(raw`Kathy is negotiating to buy a used car. The listed price is \$8,000. Kathy offers to pay $\frac{9}{10}$ of the listed price. The owner counters with a price that is $\frac{11}{10}$ of Kathy's offer. What is the owner's counter offer amount?`, number('7920', { units: ['dollars'], show: '$7,920' }), steps(
      'Find the offer', raw`$$\tfrac{9}{10}(8000) = 7200$$`,
      'Find the counter offer', raw`$$\tfrac{11}{10}(7200) = 7920$$`)),
    q(raw`The average age of a group consisting of doctors and lawyers is forty years exactly. If the average of the doctors' ages is 35 years exactly and that of the lawyers is 50 years exactly, find the ratio of the number of doctors to the number of lawyers.`, { type: 'ratio', value: '2:1' }, steps(
      'Write an equation', raw`With $d$ doctors and $w$ lawyers: $$35d + 50w = 40(d + w)$$`,
      'Solve', raw`$$10w = 5d$$ $$\frac dw = \frac21$$`)),
    q(raw`Solve for $N$, if $6! \, 7! = N!$`, number('10'), steps(
      'Factor 6!', raw`$$6! = 720 = 8 \cdot 9 \cdot 10$$`,
      'Put it after 7!', raw`$$7! \cdot 8 \cdot 9 \cdot 10 = 10!$$ So $N = 10$.`)),
  ],
  sequences: [
    q(raw`What is the sum of the first 100 positive odd integers?`, number('10000'), steps(
      'Use the pattern', raw`The first $n$ odd numbers add to $n^2$: 1, 4, 9, 16, …`,
      'Use 100', raw`$$100^2 = 10000$$`)),
    q(raw`Find $k$ given that $$17 + 19 + 21 + 23 + \cdots + k = 1700 + k$$`, number('85'), steps(
      'Take k off both sides', raw`The odd numbers from 17 up to the one before $k$ add to 1700.`,
      'Add the odd numbers below 17', raw`1 to 15 is 8 numbers, and they add to $8^2 = 64$: $$1700 + 64 = 1764 = 42^2$$`,
      'Find k', raw`So there are 42 odd numbers before $k$. $k$ is the 43rd: $$2(43) - 1 = 85$$`)),
    q(raw`If you continued the triangular array of numbers shown, what number would be directly below 122? $$\begin{array}{ccccc} & & 1 & & \\ & 2 & 3 & 4 & \\ 5 & 6 & 7 & 8 & 9 \end{array}$$`, number('146'), steps(
      'Look at the ends of the rows', raw`The rows end in 1, 4, 9, and so on. Row $n$ ends in $n^2$.`,
      'Find 122', raw`Row 11 ends in 121, so 122 starts row 12. Row 12 ends in 144, so row 13 starts with 145.`,
      'Go down', raw`Each row starts one place farther left. The number below the first one in a row is the second one in the next row: 146.`,
      'Check', raw`2 is the first in its row, and 6, the second in the next row, is below it.`)),
  ],
  counting: [
    q(raw`From a group of 12 boys a basketball team of 5 boys is to be made. How many different teams are possible?`, number('792', { units: ['teams'] }), steps(
      'Choose 5 of 12', raw`$$\binom{12}{5} = \frac{12 \cdot 11 \cdot 10 \cdot 9 \cdot 8}{120} = 792$$`)),
    q(raw`On a musical instrument there are four valves, which are either open or shut to vary the sounds. How many different valve arrangements are possible?`, number('16', { units: ['arrangements'] }), steps(
      'Multiply the choices', raw`Each valve has 2: $$2^4 = 16$$`)),
    q(raw`What is the quotient, in simplest form, of the fifth term divided by the eighth term of $(x + y)^{13}$?`, expression('5x^3/(12y^3)', { form: 'fraction' }), steps(
      'Write both terms', raw`$$\binom{13}{4}x^9y^4 = 715x^9y^4$$ $$\binom{13}{7}x^6y^7 = 1716x^6y^7$$`,
      'Divide', raw`$$\frac{715x^9y^4}{1716x^6y^7} = \frac{5x^3}{12y^3}$$`)),
  ],
  polynomials: [
    q(raw`Find all values of $a$ such that $$2(a^2 - 7a) - 5(a - 8) + 2 = 0$$`, values('6', '7/2'), steps(
      'Simplify', raw`$$2a^2 - 14a - 5a + 40 + 2 = 0$$ $$2a^2 - 19a + 42 = 0$$`,
      'Factor', raw`$$(2a - 7)(a - 6) = 0$$ $a = \frac72$ or 6`)),
    q(raw`Find $k$ so that $a^2 + 5a - 8$ is a factor of $a^4 + 7a^3 - 5a^2 + ka + 56$.`, number('-51'), steps(
      'Find the other factor', raw`It starts with $a^2$ and ends with $56 \div (-8) = -7$. The $a^3$ part is 7, so it has $+2a$: $$a^2 + 2a - 7$$`,
      'Find the a term', raw`$$5a(-7) + (-8)(2a) = -51a$$ So $k = -51$.`,
      'Check the a² term', raw`$-7 + 10 - 8 = -5$`)),
    q(raw`Find $p$ so that the roots of $x^3 + 3px^2 + 2px + 24 = 0$ are integers and are in arithmetic progression.`, number('-2'), steps(
      'Find the middle root', raw`The roots add to $-3p$. They are evenly spaced, so the middle one is $-p$.`,
      'Put it in the equation', raw`$$-p^3 + 3p^3 - 2p^2 + 24 = 0$$ $$p^3 - p^2 + 12 = 0$$`,
      'Solve', raw`$-2$ works: $-8 - 4 + 12 = 0$. The rest, $p^2 - 3p + 6$, has no real roots.`,
      'Check', raw`$x^3 - 6x^2 - 4x + 24 = 0$ has roots $-2$, 2 and 6.`)),
  ],
  areas: [
    q(raw`Find the positive difference between the area of a circle with radius 1 and the area of a square with side length 2. Give an exact answer or an answer rounded to four decimal places.`, expression('4 - π'), steps(
      'Find both', raw`The circle is $\pi$ and the square is 4.`,
      'Subtract', raw`$$4 - \pi \approx 0.8584$$`)),
    q(raw`The volume of a right hexagonal pyramid with a regular base is $48\sqrt3$. The side length of the base is 4. Find the height of the pyramid.`, number('6'), steps(
      'Find the base', raw`It is 6 equilateral triangles: $$6 \cdot \frac{4^2\sqrt3}{4} = 24\sqrt3$$`,
      'Use the volume rule', raw`$$\tfrac13(24\sqrt3)h = 48\sqrt3$$ $$h = 6$$`)),
    q(raw`Find the volume of the largest cube that can fit inside a sphere of radius 6. State your answer as exact or rounded to four decimal places.`, expression('192√3'), steps(
      'Use the diagonal', raw`The cube's longest diagonal is the diameter: $$e\sqrt3 = 12$$ $$e = 4\sqrt3$$`,
      'Cube it', raw`$$(4\sqrt3)^3 = 64(3\sqrt3) = 192\sqrt3 \approx 332.5538$$`)),
  ],
});
