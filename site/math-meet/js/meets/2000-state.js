// State Meet 2000. See `state`, `p` and `s` in helpers.js. The PDF has no problem pages for the relays.
import { raw, number, expression, pair, points, values, matrix, steps, review, p, state } from './helpers.js';

export default state(2000, {
  individual: [
    [
      p('areas', raw`A square piece of paper is folded in half vertically. If the resulting figure has a perimeter of 12 cm, what was the area of the original square?`, number('16', { units: ['square cm', 'cm^2', 'sq cm'] }), steps(
        'Write an equation', raw`The folded paper is $x$ by $\frac x2$: $$2\left(x + \tfrac x2\right) = 12$$`,
        'Solve', raw`$$3x = 12$$ $$x = 4$$`,
        'Find the area', raw`$$4^2 = 16$$`)),
      p('complex', raw`Find the value $x + y$ for which $x + yi = (1 + i)^{12}$, where $i = \sqrt{-1}$.`, number('-64'), steps(
        'Square first', raw`$$(1 + i)^2 = 1 + 2i - 1 = 2i$$`,
        'Use the power of 6', raw`$$(2i)^6 = 64i^6 = -64$$`,
        'Add', raw`$x = -64$ and $y = 0$, so $x + y = -64$.`)),
      p('exponents', raw`What is the value of $\sqrt{2\sqrt{2\sqrt{2\sqrt{2\cdots}}}}$?`, number('2'), steps(
        'Call it x', raw`What is under the first root is 2 times the same number: $$x = \sqrt{2x}$$`,
        'Solve', raw`$$x^2 = 2x$$ $x$ isn't 0, so $x = 2$.`)),
    ],
    [
      p('logs', raw`Find the value of $$\log_2 8 - \log_3 9 - \log_9 3 + \log_8 2$$`, number('5/6'), steps(
        'Find each log', raw`$$2^3 = 8, \quad 3^2 = 9$$ $$9^{1/2} = 3, \quad 8^{1/3} = 2$$`,
        'Put them together', raw`$$3 - 2 - \tfrac12 + \tfrac13 = \tfrac56$$`)),
      p('literal', raw`What is the only positive integral solution to $$n^2 + (n + 1)^2 + (n + 2)^2$$ $$= (n + 3)^2 + (n + 4)^2$$`, number('10'), steps(
        'Multiply it out', raw`$$3n^2 + 6n + 5 = 2n^2 + 14n + 25$$`,
        'Factor', raw`$$n^2 - 8n - 20 = 0$$ $$(n - 10)(n + 2) = 0$$`,
        'Pick the positive one', raw`$n = 10$`,
        'Check', raw`$$100 + 121 + 144 = 365$$ $$169 + 196 = 365$$`)),
      p('functions', raw`Let $f$ be a function defined by $$f(n) = 2f(n - 1) + 3f(n - 2)$$ where $f(1) = 1$ and $f(2) = 2$. Find $f(5)$.`, number('61'), steps(
        'Go one at a time', raw`$$f(3) = 2(2) + 3(1) = 7$$ $$f(4) = 2(7) + 3(2) = 20$$ $$f(5) = 2(20) + 3(7) = 61$$`)),
    ],
    [
      p('matrices', raw`Find the product: $$\begin{bmatrix} 3 & 2 & -1 \\ 5 & 1 & -3 \end{bmatrix} \cdot \begin{bmatrix} 2 & -1 \\ 3 & 4 \\ -5 & 2 \end{bmatrix}$$`, matrix('17, 3; 28, -7'), steps(
        'Use the top row', raw`$$3(2) + 2(3) - 1(-5) = 17$$ $$3(-1) + 2(4) - 1(2) = 3$$`,
        'Use the bottom row', raw`$$5(2) + 1(3) - 3(-5) = 28$$ $$5(-1) + 1(4) - 3(2) = -7$$`,
        'Write the matrix', raw`$$\begin{bmatrix} 17 & 3 \\ 28 & -7 \end{bmatrix}$$`)),
      p('circles', raw`What is the radius of the circle inscribed in a 3-4-5 triangle?`, number('1'), steps(
        'Find the area', raw`$$\tfrac12(3)(4) = 6$$`,
        'Use the perimeter', raw`The area is also half the perimeter times the radius: $$\tfrac12(12)r = 6$$ $$r = 1$$`)),
      p('inequalities', raw`Find the sum of the solutions for $x$, if $$\Bigl|\bigl||x - 2| - 4\bigr| - 5\Bigr| = 1$$`, number('10'), steps(
        'Take off the outside bars', raw`$$\bigl||x - 2| - 4\bigr| = 6 \text{ or } 4$$`,
        'Take off the next ones', raw`6 gives $|x - 2| = 10$ or $-2$, and $-2$ can't happen. 4 gives $|x - 2| = 8$ or 0.`,
        'Solve', raw`$x$ is 12 or $-8$, 10 or $-6$, or 2.`,
        'Add', raw`$$12 - 8 + 10 - 6 + 2 = 10$$`)),
    ],
    [
      p('number-theory', raw`How many proper fractions in lowest terms have a denominator that is a single digit?`, number('27'), steps(
        'Count for each denominator', raw`Count the tops from 1 up that share no factor with the bottom. For 2 to 9 they are 1, 2, 2, 4, 2, 6, 4 and 6.`,
        'Add', raw`$$1 + 2 + 2 + 4 + 2 + 6 + 4 + 6 = 27$$`)),
      p('counting', raw`In how many ways can the digits from 1 through 5 be arranged to form a five-digit number in which the digits alternately rise and fall? One example would be 13254, where a rise occurs from 1 to 3, a fall from 3 to 2, a rise from 2 to 5, and a fall from 5 to 4. The rise must happen first.`, number('16'), steps(
        'Find where 5 can go', raw`5 must be a high spot, so it is the 2nd or the 4th digit.`,
        'Put 5 second', raw`Pick any of the other 4 digits to go first. The last three must go low, high, low. So the largest goes in the middle, and the other two can go 2 ways: $4(2) = 8$`,
        'Put 5 fourth', raw`It is the same backwards: 8 more.`,
        'Add', raw`$$8 + 8 = 16$$`)),
      p('algebraic-fractions', raw`The sum of two numbers is 45. The sum of their quotient and its reciprocal is 2.05. Find the product of the two numbers.`, number('500'), steps(
        'Write the second sentence', raw`$$\frac xy + \frac yx = \frac{x^2 + y^2}{xy} = 2.05$$`,
        'Square the first sentence', raw`$$x^2 + y^2 + 2xy = 2025$$`,
        'Put them together', raw`$$2.05xy + 2xy = 2025$$ $$4.05xy = 2025$$ $$xy = 500$$`)),
    ],
    [
      p('probability', raw`Each single-digit prime is written on a separate slip of paper, and all the papers are placed in a hat. If two slips are drawn at random, what is the probability that the sum of the numbers drawn will also be a prime?`, number('1/3'), steps(
        'List the pairs', raw`The primes are 2, 3, 5 and 7. They make 6 pairs, with sums 5, 7, 9, 8, 10 and 12.`,
        'Count the primes', raw`Only 5 and 7 are prime: $\frac26 = \frac13$`)),
      p('circles', raw`A ball was floating in a lake when the lake froze. The ball was removed without breaking the ice, leaving a hole 40 cm across at the top and 8 cm deep. What is the radius of the ball in cm?`, number('29', { units: ['cm'] }), steps(
        'Draw a right triangle', raw`From the center of the ball to the middle of the hole is $r - 8$. Half the hole is 20. The edge of the hole is $r$ from the center.`,
        'Use the Pythagorean theorem', raw`$$(r - 8)^2 + 20^2 = r^2$$ $$464 = 16r$$ $$r = 29$$`)),
      p('areas', raw`A triangle has sides of 13, 14, and 15. The altitude to one of the sides is integral. How long is that altitude?`, number('12'), steps(
        'Find the area', raw`Half the perimeter is 21: $$\sqrt{21(8)(7)(6)} = 84$$`,
        'Find each altitude', raw`Divide 168 by each side. $168 \div 13$ and $168 \div 15$ are not whole. $$168 \div 14 = 12$$`)),
    ],
    [
      p('statistics', raw`A set of five distinct positive integers has a median of 20 and a mean of 17. How large could the largest of these five numbers be?`, number('41'), steps(
        'Find the sum', raw`$$5(17) = 85$$`,
        'Make the others small', raw`The two below 20 can be 1 and 2. The one just above 20 can be 21.`,
        'Subtract', raw`$$85 - (1 + 2 + 20 + 21) = 41$$`)),
      p('sequences', raw`A girl was offered a bonus if she sold a total of 100 subscriptions to a magazine. Each day she sold three subscriptions more than she had sold on the previous day, and on the eighth day she reached a total of exactly 100 subscriptions. How many subscriptions did she sell on day four?`, number('11', { units: ['subscriptions'] }), steps(
        'Write an equation', raw`She sold $d$ on day one and $d + 21$ on day eight: $$\tfrac82(d + d + 21) = 100$$`,
        'Solve', raw`$$2d + 21 = 25$$ $$d = 2$$`,
        'Find day four', raw`$$2 + 3(3) = 11$$`)),
      p('areas', raw`A hollow piece of cylindrical pipe has an outside radius of 1.7 inches and an inside radius of 1.5 inches. The pipe is 3 feet long. How many square inches are in the total surface area of the pipe? Express your answer to the nearest 10th.`, number('727.8', { units: ['square inches', 'sq in', 'in^2'] }), steps(
        'Find the two sides', raw`The pipe is 36 inches long. Outside: $2\pi(1.7)(36) = 122.4\pi$. Inside: $2\pi(1.5)(36) = 108\pi$.`,
        'Find the two ends', raw`Each is a ring: $$2\pi(1.7^2 - 1.5^2) = 1.28\pi$$`,
        'Add', raw`$$231.68\pi \approx 727.8$$`)),
    ],
  ],
  team: [
    [
      p('star-operations', raw`For positive $x$ and $y$, define a binary operation $\diamond$ by $x \diamond y = x^2 - 2xy + y^2$. Find the values of $x$ and $y$, if $x \diamond y = 100$ when $y = 3x$.`, pair('5', '15'), steps(
        'See the square', raw`$$x^2 - 2xy + y^2 = (x - y)^2$$`,
        'Put in y = 3x', raw`$$(-2x)^2 = 100$$ $$4x^2 = 100$$`,
        'Solve', raw`$x$ is positive, so $x = 5$ and $y = 15$.`)),
      p('number-theory', raw`How many integers between 700 and 2700 have an odd number of divisors?`, number('25'), steps(
        'Think about pairs', raw`Divisors come in pairs, except in a perfect square, where the root pairs with itself. So count the squares.`,
        'Find the first and last', raw`$26^2 = 676$ and $27^2 = 729$. $51^2 = 2601$ and $52^2 = 2704$. So use 27 to 51.`,
        'Count', raw`$$51 - 27 + 1 = 25$$`)),
      p('number-theory', raw`What is the smallest nonpalindromic number whose square is a palindrome?`, number('26'), steps(
        'Skip the small ones', raw`One-digit numbers are palindromes, so start at 10 and leave out 11 and 22.`,
        'Square them', raw`None of 10 to 25 works: 100, 144, 169, 196, 225, 256, 289, 324, 361, 400, 441, 529, 576, 625. Then $26^2 = 676$.`)),
      p('trig-identities', raw`If the two curves $y = \cos x$ and $y = \sin 2x$ are graphed on the same coordinate system, how many times will the two curves intersect for $0 \le x \le 100\pi$?`, number('200'), steps(
        'Set them equal', raw`$$\cos x = 2\sin x\cos x$$ $$\cos x(1 - 2\sin x) = 0$$`,
        'Count in one turn', raw`$\cos x = 0$ at $\frac\pi2$ and $\frac{3\pi}{2}$. $\sin x = \frac12$ at $\frac\pi6$ and $\frac{5\pi}{6}$. That is 4.`,
        'Multiply', raw`$100\pi$ is 50 turns: $50(4) = 200$`)),
      p('areas', raw`Medians $BD$ and $CE$ of triangle $ABC$ are perpendicular. $BD = 8$ and $CE = 12$. Find the area of triangle $ABC$.`, number('64'), steps(
        'Use the centroid', raw`The medians meet at $G$, which is $\frac23$ of the way from each corner. So $CG = 8$.`,
        'Find the area of BDC', raw`$CG$ is perpendicular to $BD$: $$\tfrac12(8)(8) = 32$$`,
        'Double it', raw`$D$ is the midpoint of $AC$, so $\triangle BDC$ is half of $\triangle ABC$: $2(32) = 64$`), { figure: 's-2000-medians' }),
      p('literal', raw`Solve the system, where $x > y$. Give your answer in exact form. $$x + y + xy = 19$$ $$xy(x + y) = 84$$`, points([['4', '3'], ['6 + √29', '6 - √29']]), steps(
        'Use the sum and the product', raw`$x + y$ and $xy$ add to 19 and multiply to 84. They are 7 and 12, one way or the other.`,
        'Sum 7, product 12', raw`The numbers are 4 and 3, so $(4, 3)$.`,
        'Sum 12, product 7', raw`$$x^2 - 12x + 7 = 0$$ $$x = 6 \pm \sqrt{29}$$ The larger is $x$: $(6 + \sqrt{29},\ 6 - \sqrt{29})$`)),
      p('angles', raw`Suppose that $\overline{AB} \parallel \overline{CD}$, $m\angle C = 90°$, $AC = BC$, and $AB = BD$. Find $m\angle DBC$.`, number('15', { units: ['degrees', '°'] }), steps(
        'Find the height', raw`$\triangle ABC$ is a 45-45-90 triangle, so $C$ is half of $AB$ above the line.`,
        'Use D', raw`$D$ is just as high, and $BD = AB$. So the height is half of $BD$. In a right triangle that makes a 30° angle: $\angle DBA = 30°$`,
        'Subtract', raw`$$\angle CBA - \angle DBA = 45 - 30 = 15$$`), { figure: 's-2000-parallel' }),
      p('sequences', raw`The $n$th term, $a_n$, of a sequence is defined recursively by $a_n = a_{n-1} + \left[\frac n2\right]$, where $a_1 = 1$ and $[x]$ denotes the greatest integer less than or equal to $x$. Find $a_{1001}$.`, number('250501'), steps(
        'See what is added', raw`For $n = 2, 3, 4, 5, \ldots$ it adds 1, 1, 2, 2, 3, 3 and so on.`,
        'Go up to 1001', raw`The last two are $n = 1000$ and 1001, which both add 500. So every number from 1 to 500 is added twice.`,
        'Add', raw`$$1 + 2 \cdot \frac{500(501)}{2} = 250501$$`)),
    ],
    [
      p('inequalities', raw`On a number line, a certain integer is 24 units away from the double of its opposite. What is the integer? There may be more than one.`, values('8', '-8'), steps(
        'Write an equation', raw`The double of the opposite is $-2x$: $$|x - (-2x)| = 24$$`,
        'Solve', raw`$$|3x| = 24$$ $$x = 8 \text{ or } -8$$`)),
      p('counting', raw`Each of four students hands in a homework paper. Later the teacher hands back the papers randomly, one to each of the students. In how many ways can every student receive someone else's paper?`, number('9'), steps(
        'Look at the first student', raw`There are 3 papers A can get. Say A gets B's paper.`,
        'Count the rest', raw`If B gets A's, then C and D must trade: 1 way. If B gets C's or D's, the rest are forced: 2 ways. That is 3.`,
        'Multiply', raw`$$3(3) = 9$$`)),
      p('probability', raw`A bag contains small straws of the following lengths: 2 cm, 3 cm, 5 cm, 7 cm, 11 cm, and 13 cm. Three straws are drawn at random. What is the probability that a triangle can be formed with the lengths of the straws that are drawn?`, number('1/4'), steps(
        'Count all the ways', raw`$$\binom63 = 20$$`,
        'Count the triangles', raw`The two shorter ones must add to more than the longest: 3-5-7, 3-11-13, 5-7-11, 5-11-13 and 7-11-13. That is 5.`,
        'Divide', raw`$$\tfrac{5}{20} = \tfrac14$$`),
      review('wording', raw`The straws are “2 cm, 3 cm, 5 cm, 11 cm, and 13 cm.” The answer is $\frac14$.`, raw`There is a 7 cm straw too, and the answer is $\frac14$.`, raw`The worked solution uses six straws, with a 7. With only the five that are printed, the answer would be $\frac{2}{10} = \frac15$.`)),
      p('logs', raw`If $\log_b(xy) = 11$ and $\log_b\left(\frac xy\right) = 5$, find $\log_b y$.`, number('3'), steps(
        'Split the logs', raw`$$\log_b x + \log_b y = 11$$ $$\log_b x - \log_b y = 5$$`,
        'Subtract', raw`$$2\log_b y = 6$$ $$\log_b y = 3$$`)),
      p('angles', raw`$\overline{CE}$ bisects $\angle ACB$, $\overline{BE}$ bisects $\angle ABD$, and $m\angle A = 80°$. Find $m\angle E$.`, number('40', { units: ['degrees', '°'] }), steps(
        'Name the half angles', raw`Call each half of $\angle ACB$ $w$ and each half of $\angle ABD$ $y$.`,
        'Use outside angles', raw`$\angle ABD$ is outside $\triangle ABC$, so $2y = 2w + 80$ and $y = w + 40$. $\angle EBD$ is outside $\triangle EBC$, so $y = w + \angle E$.`,
        'Compare', raw`$$\angle E = 40°$$`), { figure: 's-2000-bisectors' }),
      p('polynomials', raw`If the sum of two numbers is 8 and the sum of their cubes is 20, what is the sum of their squares?`, number('23'), steps(
        'Cube the sum', raw`$$(x + y)^3 = x^3 + y^3 + 3xy(x + y)$$ $$512 = 20 + 24xy$$ $$xy = 20.5$$`,
        'Square the sum', raw`$$x^2 + y^2 = 64 - 2(20.5) = 23$$`)),
      p('number-theory', raw`What is the smallest natural number $n$ greater than 1 whose divisors have a product of $n^4$?`, number('24'), steps(
        'Pair the divisors', raw`Each pair of divisors multiplies to $n$. So $n^4$ means 4 pairs, which is 8 divisors.`,
        'Find the smallest', raw`8 divisors come from $a^7$, $a^3b$ or $abc$, where the letters are primes. The smallest of each are 128, $2^3 \cdot 3 = 24$ and $2 \cdot 3 \cdot 5 = 30$.`,
        'Pick one', raw`The smallest is **24**: $(1 \cdot 24)(2 \cdot 12)(3 \cdot 8)(4 \cdot 6)$`),
      review('wording', raw`“What is the smallest natural number $n$ whose divisors have a product of $n^4$?” The answer is 24.`, raw`It asks for the smallest one greater than 1.`, raw`1 works too. Its only divisor is 1, and $1^4 = 1$.`)),
      p('logs', raw`If $\log_{15} 5 = a$, express $\log_{15} 9$ in terms of $a$.`, expression('2 - 2a'), steps(
        'Find the log of 3', raw`$$\log_{15} 3 + \log_{15} 5 = \log_{15} 15 = 1$$ so $\log_{15} 3 = 1 - a$.`,
        'Use 9 = 3²', raw`$$\log_{15} 9 = 2(1 - a) = 2 - 2a$$`)),
    ],
  ],
});
