// September 2008, Meet 1. See `older` in helpers.js.
import { raw, number, expression, interval, points, pair, steps, q, review, older } from './helpers.js';

export default older('2008-09', 'September 2008', {
  'star-operations': [
    q(raw`If $a * b = a^2 - ab + b^2$, find $4 * (3 * 2)$.`, number('37'), steps(
      'Do the parentheses', raw`$$3 * 2 = 9 - 6 + 4 = 7$$`,
      'Use the rule again', raw`$$4 * 7 = 16 - 28 + 49 = 37$$`)),
    q(raw`A five-digit number exists such that putting a 1 after it to make it a six-digit number will make it three times as large as if the 1 were placed in front to make a six-digit number. What is the number?`, number('42857'), steps(
      'Write both new numbers', raw`Call the number $n$. A 1 after it makes $10n + 1$. A 1 in front makes $100000 + n$.`,
      'Write an equation', raw`$$10n + 1 = 3(100000 + n)$$`,
      'Solve', raw`$$7n = 299{,}999$$ $$n = 42{,}857$$`,
      'Check', raw`$3(142857) = 428571$.`)),
    q(raw`Given $1 * 3 = 5$, $6 * 9 = 21$, $8 * 2 = 18$ and $3 * 1 = 7$, find the value of $11 * 20$.`, number('42'), steps(
      'Look for a rule', raw`Compare $1 * 3 = 5$ with $3 * 1 = 7$. The first number counts more. Try two of the first plus one of the second.`,
      'Test the rule', raw`$$2(1) + 3 = 5$$ $$2(6) + 9 = 21$$ $$2(8) + 2 = 18$$ $$2(3) + 1 = 7$$ All four work, so $a * b = 2a + b$.`,
      'Use it', raw`$$11 * 20 = 22 + 20 = 42$$`)),
  ],
  inequalities: [
    q(raw`Solve for $x$: $x^2 - 6x - 7 > 0$.`, interval('x < -1 or x > 7'), steps(
      'Factor', raw`$$(x - 7)(x + 1) > 0$$`,
      'Use the signs', raw`The product is positive outside the zeros: $x < -1$ or $x > 7$.`,
      'Check', raw`At $x = 0$: $-7 > 0$ is false. At $x = 8$: $9 > 0$ is true.`)),
    q(raw`Find all $x$, such that $2 < |3x - 1| < 8$.`, interval('-7/3 < x < -1/3 or 1 < x < 3'), steps(
      'Case 1: the inside is positive', raw`$$2 < 3x - 1 < 8$$ $$3 < 3x < 9$$ $$1 < x < 3$$`,
      'Case 2: the inside is negative', raw`$$-8 < 3x - 1 < -2$$ $$-7 < 3x < -1$$ $$-\tfrac73 < x < -\tfrac13$$`,
      'Check', raw`At $x = 2$: $|5| = 5$ works. At $x = -1$: $|-4| = 4$ works. At $x = 0$: $|-1| = 1$ is too small.`)),
    q(raw`Find all values of $x$, such that $|x| + |x - 2| > 5$.`, interval('x < -3/2 or x > 7/2'), steps(
      'Say what it means', raw`The left side is the distance from $x$ to 0 plus the distance from $x$ to 2.`,
      'When x is between 0 and 2', raw`The two distances add to 2, which is not more than 5.`,
      'When x is bigger than 2', raw`$$x + x - 2 > 5$$ $$x > \tfrac72$$`,
      'When x is less than 0', raw`$$-x + 2 - x > 5$$ $$x < -\tfrac32$$`,
      'Check', raw`At $x = 4$: $4 + 2 = 6$. At $x = -2$: $2 + 4 = 6$.`)),
  ],
  matrices: [
    q(raw`In a group of pigs and chickens, the number of legs is eighty-four more than twice the number of heads. How many pigs are there?`, number('42', { units: ['pigs'] }), steps(
      'Count legs and heads', raw`With $p$ pigs and $c$ chickens, there are $4p + 2c$ legs and $p + c$ heads.`,
      'Write an equation', raw`$$4p + 2c = 2(p + c) + 84$$ The $2c$ cancels: $$2p = 84$$ $$p = 42$$`,
      'Check', raw`Each pig has 2 legs more than twice its head. 42 pigs make $42 \cdot 2 = 84$ extra.`)),
    q(raw`Find all ordered pairs $(x, y)$ for which the following matrix equation is true: $$\begin{bmatrix} x^2 \\ y^2 \end{bmatrix} - \begin{bmatrix} x \\ 4y \end{bmatrix} - 6\begin{bmatrix} 1 \\ 2 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \end{bmatrix}$$`, points([['3', '6'], ['3', '-2'], ['-2', '6'], ['-2', '-2']]), steps(
      'Use the top row', raw`$$x^2 - x - 6 = 0$$ $$(x - 3)(x + 2) = 0$$ So $x$ is 3 or $-2$.`,
      'Use the bottom row', raw`$$y^2 - 4y - 12 = 0$$ $$(y - 6)(y + 2) = 0$$ So $y$ is 6 or $-2$.`,
      'Put them together', raw`Any $x$ can go with any $y$, so there are four pairs: $(3, 6)$, $(3, -2)$, $(-2, 6)$ and $(-2, -2)$.`)),
    q(raw`Evaluate: $$\begin{vmatrix} 2 & -4 & 7 & 3 \\ 0 & 5 & 1 & -2 \\ -2 & 1 & 0 & -3 \\ 0 & -6 & 4 & 2 \end{vmatrix}$$`, number('32'), steps(
      'Make a zero', raw`Adding one row to another does not change a determinant. Add row 1 to row 3, and it becomes $0, -3, 7, 0$.`,
      'Expand down the first column', raw`Only the 2 is left there: $$2 \begin{vmatrix} 5 & 1 & -2 \\ -3 & 7 & 0 \\ -6 & 4 & 2 \end{vmatrix}$$`,
      'Expand along the first row', raw`$$5(14 - 0) = 70$$ $$-1(-6 - 0) = 6$$ $$-2(-12 + 42) = -60$$ They add to 16.`,
      'Multiply by 2', raw`$$2(16) = 32$$`)),
  ],
  'number-theory': [
    q(raw`Which is greater, $2^{100}$ or $3^{75}$?`, expression('3^75', { help: 'Type the one that is greater, like 2^100.' }), steps(
      'Use the same exponent', raw`$100 = 4 \cdot 25$ and $75 = 3 \cdot 25$: $$2^{100} = (2^4)^{25} = 16^{25}$$ $$3^{75} = (3^3)^{25} = 27^{25}$$`,
      'Compare', raw`27 is greater than 16, so $3^{75}$ is greater.`)),
    q(raw`I am the product of four prime numbers (each prime number is not necessarily unique). My three digits are each prime and unique. The sum of my prime factors is 30. Who am I?`, number('532'), steps(
      'Think about odd and even', raw`The four primes add to 30, which is even. So two of them are 2, or none of them are. Four 2s only add to 8.`,
      'Try two 2s', raw`The other two primes add to 26: 3 and 23, 7 and 19, or 13 and 13. $$4 \cdot 3 \cdot 23 = 276$$ $$4 \cdot 7 \cdot 19 = 532$$ $$4 \cdot 13 \cdot 13 = 676$$ The prime digits are 2, 3, 5 and 7, so only 532 works.`,
      'Try no 2s', raw`The smallest product is $3 \cdot 3 \cdot 5 \cdot 19 = 855$, and 8 is not prime. The next is $3 \cdot 3 \cdot 7 \cdot 17 = 1071$, which has four digits.`,
      'Check', raw`$2 + 2 + 7 + 19 = 30$, and the digits 5, 3 and 2 are different primes.`)),
    q(raw`$(231_4)(120_4) = b_4$. Find the number of different prime factors of the base ten equivalent of $b_4$.`, number('3'), steps(
      'Change to base 10', raw`The places in base 4 are 16, 4 and 1: $$231_4 = 32 + 12 + 1 = 45$$ $$120_4 = 16 + 8 = 24$$`,
      'Factor the product', raw`$$45 \cdot 24 = 1080$$ $$= 2^3 \cdot 3^3 \cdot 5$$`,
      'Count the primes', raw`They are 2, 3 and 5, so there are **3**.`),
    review('wording', raw`It asks for “the number of prime factors”. The key says 3.`, raw`It asks for “the number of different prime factors”.`, raw`$1080 = 2^3 \cdot 3^3 \cdot 5$ has 7 prime factors if you count repeats, and 3 different ones.`)),
  ],
  similarity: [
    q(raw`The lengths of the sides of triangle $ABC$ are 6 cm, 4 cm, and 9 cm. Triangle $DEF$ is similar and the length of one of its sides is 36 cm. What is the greatest possible perimeter of triangle $DEF$?`, number('171', { units: ['cm'] }), steps(
      'Pick the match', raw`The perimeter is greatest when the scale is greatest. So 36 should match the shortest side, 4. The scale is $36 \div 4 = 9$.`,
      'Find the perimeter', raw`The perimeter of $ABC$ is $6 + 4 + 9 = 19$: $$9(19) = 171$$`)),
    q(raw`Two bottles are similar in shape and have the same type of contents. The larger bottle is three times as high as the smaller. If the contents of the smaller bottle are valued at \$0.60, what is the value of the contents of the larger bottle?`, number('16.20', { show: '$16.20' }), steps(
      'Cube the scale', raw`The contents fill the volume, which goes by the cube of the scale: $$3^3 = 27$$`,
      'Multiply', raw`$$27(0.60) = 16.20$$ The value is **\$16.20**.`)),
    q(raw`Find $x$ and $y$.`, { ...pair('21', '15'), show: 'x = 21, y = 15' }, steps(
      'Use the marks', raw`The marks show that the short segment joins the midpoints of two sides. So it is half as long as the third side.`,
      'Find x', raw`$$\tfrac53 x + 11 = 2(x + 2)$$ $$7 = \tfrac13 x$$ $$x = 21$$`,
      'Find y', raw`The two halves of the right side are equal: $$3y - 9 = 2y + 6$$ $$y = 15$$`,
      'Check', raw`$\frac53(21) + 11 = 46$, and $2(23) = 46$. Both halves are 36.`), { figure: 'o-2008-5' }),
  ],
});
