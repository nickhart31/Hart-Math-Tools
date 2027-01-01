// November 2022, Meet 2. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// Team question 4 also accepts −2√55, because the common ratio could be negative.
import { raw, number, expression, interval, pair } from './helpers.js';

export default {
  id: '2022-11',
  meet: 2,
  date: 'November 2022',
  rounds: {
    ratio: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $\frac15$ is to $X$ as $\frac23$ is to $\frac54$, find $X$.`,
          answer: number('3/8'),
          steps: [
            { title: 'Write a proportion', body: raw`$$\frac{1/5}{X} = \frac{2/3}{5/4}$$` },
            { title: 'Cross multiply', body: raw`$$\tfrac23 X = \tfrac15 \cdot \tfrac54 = \tfrac14$$` },
            { title: 'Solve', body: raw`$$X = \tfrac14 \cdot \tfrac32 = \tfrac38$$` },
          ],
        },
        {
          points: 4,
          text: raw`The ratio of two positive integers is 5 to 3. Their difference is 56. Find the larger integer.`,
          answer: number('140'),
          steps: [
            { title: 'Name the integers', body: raw`Let them be $5x$ and $3x$: $$5x - 3x = 56$$ $$x = 28$$` },
            { title: 'Find the larger one', body: raw`$$5 \cdot 28 = 140$$` },
          ],
        },
        {
          points: 5,
          text: raw`$A$ varies directly with $B^3$ and inversely with $C^2$ and $D$. If $A = 2$ when $B = 2$, $C = 4$ and $D = 10$, what does $A$ equal when $B = 3$, $C = 3$ and $D = 6$?`,
          answer: number('20'),
          steps: [
            { title: 'Write the rule', body: raw`$$A = \frac{kB^3}{C^2 D}$$` },
            { title: 'Find k', body: raw`$$2 = \frac{k \cdot 8}{16 \cdot 10}$$ $$k = 40$$` },
            { title: 'Use it', body: raw`$$A = \frac{40 \cdot 27}{9 \cdot 6} = 20$$` },
          ],
        },
      ],
    },
    sequences: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the ordered pair $(a, b)$ so that $47$, $a$, $b$, and $-22$ form an arithmetic sequence.`,
          answer: pair('24', '1'),
          steps: [
            { title: 'Find the common difference', body: raw`There are 3 steps from 47 to $-22$: $$d = \frac{-22 - 47}{3} = -23$$` },
            { title: 'Take the steps', body: raw`$$a = 47 - 23 = 24$$ $$b = 24 - 23 = 1$$` },
          ],
        },
        {
          points: 4,
          text: raw`What is the sum of the first 1000 positive integers?`,
          answer: number('500500'),
          steps: [
            { title: 'Pair them up', body: raw`1 and 1000 make 1001. So do 2 and 999, and every pair after that. There are 500 pairs.` },
            { title: 'Multiply', body: raw`$$500 \cdot 1001 = 500{,}500$$` },
          ],
        },
        {
          points: 5,
          text: raw`The product of the first five terms of a geometric sequence is 1024. If the second term is 3, find the fifth term.`,
          answer: number('64/9'),
          steps: [
            { title: 'Find the third term', body: raw`The terms are $a$, $ar$, $ar^2$, $ar^3$ and $ar^4$. Their product is $a^5r^{10} = (ar^2)^5$, which is the third term to the 5th power. $$1024 = 4^5$$ so the third term is 4.` },
            { title: 'Find the common ratio', body: raw`$$r = \tfrac43$$` },
            { title: 'Multiply two more times', body: raw`$$4 \cdot \tfrac43 \cdot \tfrac43 = \tfrac{64}{9} = 7\tfrac19$$` },
          ],
        },
      ],
    },
    counting: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`From a group of 10 students an executive board is chosen. The board consists of a president, a vice president, a secretary and treasurer. If each person can fill only one position, how many different executive boards can be formed?`,
          answer: number('5040'),
          steps: [
            { title: 'Fill one position at a time', body: raw`There are 10 choices for president, then 9 students left, then 8, then 7.` },
            { title: 'Multiply', body: raw`$$10 \cdot 9 \cdot 8 \cdot 7 = 5040$$` },
          ],
        },
        {
          points: 4,
          text: raw`What is the coefficient of the term containing $x^6$ in the expansion of $\left(2x^2 - \dfrac1x\right)^6$?`,
          answer: number('240'),
          steps: [
            { title: 'Find which term has x⁶', body: raw`If $2x^2$ is used $n$ times, then $-\frac1x$ is used $6 - n$ times, and the power of $x$ is $2n - (6 - n) = 3n - 6$. $$3n - 6 = 6$$ $$n = 4$$` },
            { title: 'Find its coefficient', body: raw`$$\binom 64 (2)^4(-1)^2 = 15 \cdot 16 = 240$$` },
          ],
        },
        {
          points: 5,
          text: raw`Each dart which hits this score board scores 0, 3, 7, or 10 points. After Sam throws three darts, which all hit the score board, he adds his three scores. How many different scores are possible?`,
          figure: 'dartboard',
          answer: number('16'),
          steps: [
            { title: 'List the scores by the highest dart', body: raw`$$\begin{array}{c|l} \text{highest} & \text{totals} \\ \hline 10 & 30, 27, 24, 23, 20, 17, 16, 13, 10 \\ 7 & 21, 17, 14, 13, 10, 7 \\ 3 & 9, 6, 3 \\ 0 & 0 \end{array}$$` },
            { title: 'Count each total once', body: raw`17, 13 and 10 are in two rows. $$9 + 6 + 3 + 1 - 3 = 16$$` },
          ],
        },
      ],
    },
    polynomials: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`The sum of two polynomials is $7x^2 - x - 8$. If one of the polynomials is $3x^2 - 2x + 1$, what is the sum of the coefficients and constant of the other polynomial?`,
          answer: number('-4'),
          steps: [
            { title: 'Subtract to find the other one', body: raw`$$\begin{aligned} &7x^2 - x - 8 \\ -\,(&3x^2 - 2x + 1) \\ \hline &4x^2 + x - 9 \end{aligned}$$` },
            { title: 'Add its numbers', body: raw`$$4 + 1 - 9 = -4$$` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'wording',
            pdf: raw`It prints $3x^2 + 18x + c$ and calls it an equation, with no equals sign.`,
            app: raw`The question says $3x^2 + 18x + c = 0$.`,
            why: raw`Only an equation can have solutions. The answer is the same as the sheet.`,
          },
          text: raw`Determine all values of $c$ for which the equation $3x^2 + 18x + c = 0$ has no real solutions.`,
          answer: interval('c > 27'),
          steps: [
            { title: 'Use the discriminant', body: raw`There are no real solutions when $b^2 - 4ac$ is negative: $$18^2 - 4(3)c < 0$$` },
            { title: 'Solve', body: raw`$$324 < 12c$$ $$c > 27$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the remainder when the cube of $(4x - 1)$ is divided by the square of $(4x - 3)$.`,
          answer: expression('48x - 28'),
          steps: [
            { title: 'Use a shortcut letter', body: raw`Let $u = 4x - 3$. Then $4x - 1 = u + 2$, and we divide $(u + 2)^3$ by $u^2$.` },
            { title: 'Expand', body: raw`$$(u + 2)^3 = u^3 + 6u^2 + 12u + 8$$ $u^2$ divides the first two terms. The remainder is $12u + 8$.` },
            { title: 'Go back to x', body: raw`$$12(4x - 3) + 8 = 48x - 28$$` },
          ],
        },
      ],
    },
    areas: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`Find the volume of a beach ball that rolls 10 feet with each rotation. Give your answer in cubic feet.`,
          answer: expression('500/(3π²)', { units: ['cubic feet', 'cu ft', 'ft^3'] }),
          steps: [
            { title: 'Find the radius', body: raw`One rotation rolls the distance around the ball: $$2\pi r = 10$$ $$r = \frac5\pi$$` },
            { title: 'Find the volume', body: raw`$$\tfrac43 \pi r^3 = \tfrac43 \pi \cdot \frac{125}{\pi^3} = \frac{500}{3\pi^2}$$ That is about 16.8869 cubic feet.` },
          ],
        },
        {
          points: 4,
          text: raw`The right triangular prism, as shown, has a volume of $32\sqrt3$ and height of 8. If both the bases are equilateral triangles, find the surface area of the prism.`,
          figure: 'prism',
          answer: expression('96 + 8√3'),
          steps: [
            { title: 'Find the area of a base', body: raw`$$32\sqrt3 \div 8 = 4\sqrt3$$` },
            { title: 'Find the side of the triangle', body: raw`An equilateral triangle with side $s$ has area $\frac{\sqrt3}{4}s^2$: $$\tfrac{\sqrt3}{4}s^2 = 4\sqrt3$$ $$s = 4$$` },
            { title: 'Add the faces', body: raw`There are 3 rectangles, each 4 by 8, and 2 triangles: $$3(32) + 2(4\sqrt3) = 96 + 8\sqrt3$$ That is about 109.8564.` },
          ],
        },
        {
          points: 5,
          text: raw`The figure shown is constructed by drawing a square and then placing 4 semicircles centered at the midpoints of the sides of the square. If the area of the 4 petals is $32\pi - 64$, find the length of each side of the square.`,
          figure: 'petals',
          answer: number('8'),
          steps: [
            { title: 'Add up the semicircles', body: raw`Let each side be $s$. The 4 semicircles have radius $\frac s2$. Together they cover the whole square, and they cover each petal twice.` },
            { title: 'Write the petals’ area', body: raw`Take the square away from the 4 semicircles to leave each petal once: $$4 \cdot \tfrac12 \pi \left(\tfrac s2\right)^2 - s^2 = \tfrac{\pi}{2}s^2 - s^2$$` },
            { title: 'Solve', body: raw`$$\tfrac{\pi}{2}s^2 - s^2 = 32\pi - 64$$ The left side is $s^2\left(\frac\pi2 - 1\right)$ and the right is $64\left(\frac\pi2 - 1\right)$. So $s^2 = 64$ and $s = 8$.` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'sequences',
          text: raw`In the arithmetic sequence $12, w, x, y, z, 47$, what is the value of $y$?`,
          answer: number('33'),
          steps: [
            { title: 'Find the common difference', body: raw`There are 5 steps from 12 to 47: $$d = \frac{47 - 12}{5} = 7$$` },
            { title: 'Take 3 steps', body: raw`$$y = 12 + 3(7) = 33$$` },
          ],
        },
        {
          points: 3,
          category: 'areas',
          text: raw`The sum of the lengths of the diagonals of a rhombus is 10 and their positive difference in length is 4. Find the area of the rhombus.`,
          answer: number('10.5'),
          steps: [
            { title: 'Find the diagonals', body: raw`$a + b = 10$ and $a - b = 4$. Add them: $2a = 14$, so $a = 7$ and $b = 3$.` },
            { title: 'Use the area formula', body: raw`$$\tfrac12 \cdot 7 \cdot 3 = 10.5$$` },
          ],
        },
        {
          points: 3,
          category: 'counting',
          text: raw`What is the value of the constant term in the expansion of $\left(x^2 - \dfrac{2}{x^3}\right)^{10}$?`,
          answer: number('3360'),
          steps: [
            { title: 'Find which term is constant', body: raw`If $x^2$ is used $n$ times, the power of $x$ is $2n - 3(10 - n) = 5n - 30$. That is 0 when $n = 6$.` },
            { title: 'Find its value', body: raw`$$\binom{10}{6}(-2)^4 = 210 \cdot 16 = 3360$$` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'answer',
            pdf: raw`The answer sheet accepts only $2\sqrt{55}$.`,
            app: raw`The app accepts $2\sqrt{55}$ or $-2\sqrt{55}$.`,
            why: raw`The 7th and 13th terms are 6 apart, so the common ratio could be positive or negative. The 10th term can have either sign.`,
          },
          category: 'sequences',
          text: raw`The 7th term of a geometric sequence is 20 and the 13th term is 11. What is the 10th term?`,
          answer: expression('2√55', { also: ['-2√55'] }),
          steps: [
            { title: 'Find the steps', body: raw`It is 3 steps from the 7th to the 10th, and 3 more to the 13th. Let the 10th term be $t$: $$\frac{t}{20} = \frac{11}{t}$$` },
            { title: 'Solve', body: raw`$$t^2 = 220$$ $$t = \sqrt{220} = 2\sqrt{55} \approx 14.8324$$ If the common ratio is negative, the term is $-2\sqrt{55}$. The answer sheet gives the positive one, and both count here.` },
          ],
        },
        {
          points: 4,
          category: 'number-theory',
          text: raw`What is the greatest integer amount of cents that **cannot** be formed using a combination of 5-cent and 8-cent coins, if there were such a thing as an 8-cent coin?`,
          answer: number('27', { units: ['cents'] }),
          steps: [
            { title: 'Look at the last amounts', body: raw`$28 = 20 + 8$, $29 = 5 + 24$, $30 = 30$, $31 = 15 + 16$ and $32 = 32$. All five can be made. Add 5-cent coins to make every bigger amount.` },
            { title: 'Check 27', body: raw`With 0, 1, 2 or 3 of the 8-cent coins, 27, 19, 11 or 3 is left. None is a multiple of 5, so **27** can't be made.` },
            { title: 'Know the shortcut', body: raw`For two numbers with no common factor: $$5 \cdot 8 - 5 - 8 = 27$$` },
          ],
        },
        {
          points: 4,
          category: 'polynomials',
          text: raw`Find $k$ if the roots of the equation $x^3 - 26x^2 + kx - 216 = 0$ are in a geometric progression.`,
          answer: number('156'),
          steps: [
            { title: 'Find the middle root', body: raw`Call the roots $\frac mr$, $m$ and $mr$. They multiply to 216, and the $r$s cancel: $$m^3 = 216$$ $$m = 6$$` },
            { title: 'Put 6 in the equation', body: raw`$$216 - 26(36) + 6k - 216 = 0$$ $$6k = 936$$ $$k = 156$$` },
            { title: 'Check', body: raw`The roots are 2, 6 and 18. They add to 26 and multiply to 216.` },
          ],
        },
        {
          points: 5,
          category: 'sequences',
          text: raw`A sound barrier along a highway consists of 148 panels. Every 3rd panel beginning with the 5th panel has an oleander shrub planted in front of it. Every 5th panel beginning with the 4th panel is sand colored. How many of the panels are sand colored, but do not have an oleander shrub in front of them?`,
          answer: number('20'),
          steps: [
            { title: 'Count the sand colored panels', body: raw`They are 4, 9, 14 and so on, up to 144: $$\frac{144 - 4}{5} + 1 = 29$$` },
            { title: 'Count the ones with a shrub too', body: raw`Shrubs are at 5, 8, 11, 14 and so on. 14 is in both lists, and then every 15th panel, up to 134: $$\frac{134 - 14}{15} + 1 = 9$$` },
            { title: 'Subtract', body: raw`$$29 - 9 = 20$$` },
          ],
        },
        {
          points: 5,
          category: 'sequences',
          text: raw`On day 1 Suzie starts a rumor by telling it to 3 other people. On day 2, each of the people who knows the rumor, including Suzie, tells it to 3 others. If this pattern continues and assuming no one is told the rumor more than once, how many people know the rumor after day 6?`,
          answer: number('4096'),
          steps: [
            { title: 'See what one day does', body: raw`Each person who knows becomes 4 people who know: that person and 3 more. So the number is multiplied by 4 each day.` },
            { title: 'Start with Suzie', body: raw`1 person knows at the start. After 6 days: $$4^6 = 4096$$` },
          ],
        },
        {
          points: 5,
          category: 'counting',
          text: raw`On a state math meet team round, there are two 4-point questions, three 6-point questions and three 8-point questions. How many different total scores are possible for a team on this round?`,
          answer: number('24'),
          steps: [
            { title: 'List the scores that could work', body: raw`All the points are even, and the most is $8 + 18 + 24 = 50$. The even numbers from 0 to 50 are 26 scores.` },
            { title: 'Find the ones that can’t be made', body: raw`2 is too small to make. So 48 can't be made either, because it would mean missing just 2 points.` },
            { title: 'Check the rest', body: raw`4, 6, 8, $10 = 4 + 6$, $12 = 4 + 8$, $14 = 6 + 8$ and so on can all be made. $$26 - 2 = 24$$` },
          ],
        },
      ],
    },
  },
};
