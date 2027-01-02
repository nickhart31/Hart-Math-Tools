// October 1995, Meet 1. See `older` in helpers.js.
import { raw, number, interval, pair, matrix, steps, q, review, older } from './helpers.js';

export default older('1995-10', 'October 1995', {
  'star-operations': [
    q(raw`If $A * B = \dfrac{A - B}{A + B}$ and $C \mathbin{\Delta} D = \dfrac{2D - C}{C - D}$, find the value of $4 * (3 \mathbin{\Delta} 2)$.`, number('3/5'), steps(
      'Start inside the parentheses', raw`Here $C = 3$ and $D = 2$: $$3 \mathbin{\Delta} 2 = \frac{2(2) - 3}{3 - 2} = \frac11 = 1$$`,
      'Use the star', raw`$$4 * 1 = \frac{4 - 1}{4 + 1} = \frac35$$`)),
    q(raw`In New Hampshire there is no sales tax. Mrs. Parks used a 20 dollar bill to buy some pens and notebooks for her high school children and received no change back. Notebooks were on sale at 3 for \$5, and pens at 5 for \$3. How many pens and notebooks did she buy?`,
      { ...pair('3', '25'), show: '3 notebooks, 25 pens', help: 'Type the number of notebooks, then pens, like 6, 10.' }, steps(
        'Write an equation', raw`Let $n$ be the groups of 3 notebooks and $p$ the groups of 5 pens: $$5n + 3p = 20$$`,
        'Try whole numbers', raw`$n$ can be 1, 2 or 3. For $n = 1$: $3p = 15$, so $p = 5$. For $n = 2$: $3p = 10$, which doesn't work. For $n = 3$: $3p = 5$, which doesn't work. With $n = 4$ there would be no pens.`,
        'Count the items', raw`One group of notebooks is **3 notebooks**. Five groups of pens is **25 pens**.`,
        'Check', raw`$5 + 15 = 20$ dollars.`)),
    q(raw`In 1994 the population of Hannaford, MO increased by 20%. In 1995 it increased 16% from 1994. The population is now 22,272. Was there a larger increase in people in 1994 or 1995, and by how much?`,
      { ...pair('1994', '128'), show: '1994, 128 people', help: 'Type the year, then how many more people, like 1995, 200.' }, steps(
        'Go back one year', raw`22,272 is 116% of the population at the end of 1994: $$22{,}272 \div 1.16 = 19{,}200$$`,
        'Go back another year', raw`19,200 is 120% of the one before: $$19{,}200 \div 1.20 = 16{,}000$$`,
        'Compare the increases', raw`$$1994: \ 19{,}200 - 16{,}000 = 3200$$ $$1995: \ 22{,}272 - 19{,}200 = 3072$$`,
        'Subtract', raw`$3200 - 3072 = 128$. The larger increase was in **1994, by 128 people**.`)),
  ],
  inequalities: [
    q(raw`Find the smallest integer which does not satisfy the inequality $-37x - 32 \ge -3x + 95$.`, number('-3'), steps(
      'Solve the inequality', raw`Add $3x$ and 32 to both sides: $$-34x \ge 127$$ Dividing by $-34$ turns the sign around: $$x \le -3.74 \text{ (rounded)}$$`,
      'Find the first one that fails', raw`The integers that work are $-4$, $-5$, $-6$ and so on. The smallest one that does not work is $-3$.`,
      'Check', raw`For $x = -3$: $79 \ge 104$ is false. For $x = -4$: $116 \ge 107$ is true.`)),
    q(raw`$A$, $B$, $C$, $D$ and $E$ are the numbers 1, 2, 3, 4 and 5, but not necessarily in this order. $AB$ means $A$ times $B$. If $B < E$, $D > E$, $A > C$, and $AC = 3$, find the value of $AB + BD + DC$.`, number('21'), steps(
      'Use the product', raw`$AC = 3$, so the two numbers are 1 and 3. $A > C$, so $A = 3$ and $C = 1$.`,
      'Put the others in order', raw`The numbers 2, 4 and 5 are left. $B < E$ and $E < D$, so $B = 2$, $E = 4$ and $D = 5$.`,
      'Find the value', raw`$$3(2) + 2(5) + 5(1)$$ $$= 6 + 10 + 5 = 21$$`),
    review('wording', raw`It says that the letters are points with coordinates 1 to 5 on a number line. The answer key says 21.`, raw`The question says that the letters are the numbers 1 to 5, and that $AB$ means $A$ times $B$.`, raw`On a number line, $AC = 3$ and $AB + BD + DC$ read as distances, and then the answer is 9. The key's 21 comes only from multiplying, so the new wording fits it. To keep the number line and use 9, deny this and say so in the note.`)),
    q(raw`Find the values of $x$, such that $|x + 5| \ge 3x - 2$ and $\dfrac{2}{x + 3} < 1$.`, interval('x < -3 or -1 < x ≤ 7/2'), steps(
      'Solve the first', raw`If $3x - 2$ is negative, it is always true. If not, $x$ is positive and $|x + 5|$ is $x + 5$: $$x + 5 \ge 3x - 2$$ $$7 \ge 2x$$ So $x \le 3\frac12$.`,
      'Solve the second', raw`Subtract 1 from both sides, and use the common denominator: $$\frac{2 - (x + 3)}{x + 3} < 0$$ $$\frac{-x - 1}{x + 3} < 0$$ This is negative when $x < -3$ or $x > -1$.`,
      'Keep what fits both', raw`$x < -3$ or $-1 < x \le 3\frac12$.`,
      'Check', raw`At $x = 3.5$: $8.5 \ge 8.5$. At $x = -2$: $\frac21 = 2$, which is not less than 1, so the gap is right.`)),
  ],
  matrices: [
    q(raw`Determine the product $$\begin{bmatrix} 6 & 3 & 2 \\ 5 & -1 & 4 \end{bmatrix} \cdot \begin{bmatrix} 4 & -3 \\ 2 & 5 \\ 1 & 2 \end{bmatrix}$$`, matrix('32, 1; 22, -12'), steps(
      'Find the size', raw`2 by 3 times 3 by 2 gives a 2 by 2 matrix. Each entry is a row of the first times a column of the second.`,
      'Row 1', raw`$$6(4) + 3(2) + 2(1) = 32$$ $$6(-3) + 3(5) + 2(2) = 1$$`,
      'Row 2', raw`$$5(4) - 1(2) + 4(1) = 22$$ $$5(-3) - 1(5) + 4(2) = -12$$`,
      'Write the product', raw`$$\begin{bmatrix} 32 & 1 \\ 22 & -12 \end{bmatrix}$$`)),
    q(raw`Farmer Smith sent 2 (two) animals to two different slaughter houses which paid different prices per pound. The animals weighed 2400 and 2800 pounds. When he received his money of \$3308, he found that he was \$40 short. After some computations he realized that the animals got sent to the wrong places. What price was he paid per pound for his larger animal?`, number('0.59', { units: ['dollars'], show: '$0.59', help: 'Type the price in dollars, like 0.75.' }), steps(
      'Write two equations', raw`Let $a$ be the price paid for the 2400 pound animal, and $b$ for the 2800 pound one. If they had been switched, he would have \$40 more: $$2400a + 2800b = 3308$$ $$2800a + 2400b = 3348$$`,
      'Add them', raw`$$5200a + 5200b = 6656$$ $$a + b = 1.28$$`,
      'Subtract them', raw`Take the first from the second: $$400a - 400b = 40$$ $$a - b = 0.10$$`,
      'Solve', raw`$a = 0.69$ and $b = 0.59$. The larger animal brought **59 cents** a pound.`,
      'Check', raw`$$2400(0.69) + 2800(0.59)$$ $$= 1656 + 1652 = 3308$$`)),
    q(raw`Determine all real values of $x$ such that $$\begin{vmatrix} x & 5 & -1 \\ 2 & -2 & x \\ -1 & x + 3 & -x \end{vmatrix} = -31$$`, number('3'), steps(
      'Expand along the first row', raw`The signs go $+$, $-$, $+$: $$x(2x - x^2 - 3x)$$ $$-5(-2x + x)$$ $$-1(2x + 6 - 2)$$`,
      'Combine', raw`$$-x^3 - x^2 + 5x - 2x - 4 = -31$$ $$x^3 + x^2 - 3x - 27 = 0$$`,
      'Find a root', raw`Try factors of 27. For $x = 3$: $27 + 9 - 9 - 27 = 0$. So $x - 3$ is a factor: $$(x - 3)(x^2 + 4x + 9) = 0$$`,
      'Look for more', raw`For $x^2 + 4x + 9$, the discriminant is $16 - 36 = -20$. It is negative, so there are no more real roots. The only answer is **3**.`)),
  ],
  'number-theory': [
    q(raw`Two positive integers differ by 6 and their squares differ by 72. By how much do their cubes differ?`, number('702'), steps(
      'Use the difference of squares', raw`Call them $a$ and $b$, with $a$ larger: $$a^2 - b^2 = (a - b)(a + b)$$ $$72 = 6(a + b)$$ $$a + b = 12$$`,
      'Find the numbers', raw`They add to 12 and differ by 6, so they are 9 and 3.`,
      'Cube them', raw`$$9^3 - 3^3 = 729 - 27 = 702$$`,
      'Check', raw`$81 - 9 = 72$.`)),
    q(raw`An orchard owner has 7 rows of trees with the same number of trees in each row. He averages 7.40 bushels of apples per tree and \$8.40 per bushel. If he received a profit of 40%, which amounted to \$2610.72, how many trees are there in each row?`, number('15', { units: ['trees'] }), steps(
      'Find the total sales', raw`The profit is 40% of the sales: $$2610.72 \div 0.40 = 6526.80$$`,
      'Find the sales for one tree', raw`$$7.40(8.40) = 62.16$$`,
      'Find the number of trees', raw`$$6526.80 \div 62.16 = 105$$ They are in 7 rows, so each row has $105 \div 7 = 15$.`,
      'Check', raw`$105 \cdot 62.16 = 6526.80$, and 40% of that is 2610.72.`)),
    q(raw`For three natural numbers $A$, $B$ and $C$, each greater than 1, add up all the factors of $A$, all the factors of $B$ and all the factors of $C$. The total is 14. Determine the smallest value of $A + B + C$.`, number('9'), steps(
      'Find the factor sums', raw`The sum counts 1 and the number itself. For 2 it is $1 + 2 = 3$. For 3 it is 4, for 4 it is $1 + 2 + 4 = 7$, for 5 it is 6, for 7 it is 8, and for 6 and 11 it is 12. The others are too big.`,
      'Make 14 from three of them', raw`$$3 + 4 + 7 = 14 \ \to\ 2,\ 3,\ 4$$ $$4 + 4 + 6 = 14 \ \to\ 3,\ 3,\ 5$$ $$3 + 3 + 8 = 14 \ \to\ 2,\ 2,\ 7$$`,
      'Pick the smallest total', raw`$$2 + 3 + 4 = 9$$ $$3 + 3 + 5 = 11$$ $$2 + 2 + 7 = 11$$ The smallest is **9**.`),
    review('answer', raw`It says “The sum of the factors of 3 natural numbers $A$, $B$ and $C$ is 14, where $A$, $B$ and $C$ are each greater than 1.” The answer key says 26.`, raw`The answer is 9, from 2, 3 and 4. The question is also reworded, so it is clear which factors to add.`, raw`I tried a few ways to read the question, and none of them gives 26. If you know what was meant, please say so in the note.`)),
  ],
  similarity: [
    q(raw`If the area of the pentagon $PQRST$ is 84, what is the area of the region bounded by the two similar polygons?`, number('672'), steps(
      'Find the scale', raw`$QR = 6$ matches $BC = 18$, so the larger pentagon is 3 times as long. The dotted lines agree: $LB = 5 + 10 = 15$ is 3 times $LQ$.`,
      'Square it for area', raw`$$84 \cdot 3^2 = 756$$`,
      'Subtract', raw`The region between them is the larger area without the smaller: $$756 - 84 = 672$$`), { figure: 'o-1995-3' }),
    q(raw`Given: $AF = 20$, $GH = 4$, $CG = 6$, $BC = 12$, $\overline{BF} \parallel \overline{EI} \parallel \overline{CD}$, and $\overline{AD} \parallel \overline{BC}$. Find the length of $\overline{AC}$. Give the exact answer or round to the hundredths place.`, number('80/3', { show: '26 2/3' }), steps(
      'Find similar triangles', raw`$AD$ is parallel to $BC$, so triangles $AFH$ and $CBH$ have equal angles at $A$ and $C$, and at $F$ and $B$. They are similar.`,
      'Find CH', raw`$$CH = CG + GH = 6 + 4 = 10$$`,
      'Set up a proportion', raw`$AF$ matches $CB$, and $AH$ matches $CH$: $$\frac{AH}{10} = \frac{20}{12}$$ $$AH = \tfrac{200}{12} = 16\tfrac23$$`,
      'Add', raw`$$AC = 16\tfrac23 + 10 = 26\tfrac23$$`), { figure: 'o-1995-4' }),
    q(raw`In the figure, the measure of angle $B$ is 84°, of angle $C$ is 42° and of angle $DAC$ is 12°. $BD$ is 9 and $AB$ is 12. Find $DC$.`, number('7'), steps(
      'Find the missing angles', raw`The angles of triangle $ABC$ add to 180°, so $\angle BAC = 180 - 84 - 42 = 54$ degrees. Then $\angle BAD = 54 - 12 = 42$ degrees.`,
      'Name the similar triangles', raw`Triangles $ABD$ and $CBA$ share angle $B$, and $\angle BAD = \angle C = 42°$. So they are similar.`,
      'Set up a proportion', raw`$$\frac{AB}{CB} = \frac{BD}{BA}$$ $$\frac{12}{CB} = \frac{9}{12}$$ $$CB = 16$$`,
      'Subtract', raw`$$DC = 16 - 9 = 7$$`), { figure: 'o-1995-5' }),
  ],
});
