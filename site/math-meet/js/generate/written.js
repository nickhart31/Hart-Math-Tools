// Pre-made problems: written by hand, for kinds of question that can't be made from a pattern with new numbers.
// They are mixed in with the ones the app makes. Each has
//   its category, and a code of its own, such as 3w1 (3 points, pre-made number 1). The code is in the problem's address,
//   so never change it or use it again. To take a problem out, put off(...) around it: it is no longer picked, but old
//   links to it still work
//   its type (see ../recipes/), and the paper of the real question it is like (same category and points).
import { raw, number, interval, pair, expression, steps } from '../meets/helpers.js';

const w = (topic, code, type, like, text, answer, solution) => ({ topic, code, points: Number(code[0]), type, real: [`${like}/${code[0]}`], text, answer, steps: solution });
const off = (problem) => ({ ...problem, off: true });

export default [
  w('star-operations', '3w1', 'puzzles', '2000-10', raw`If $a$, $b$, and $c$ are digits for which $$\begin{array}{r} 8\,a\,3 \\ -\ 3\,7\,b \\ \hline c\,5\,6 \end{array}$$ find $a + b + c$.`, number('14'), steps(
    'Look at the ones', raw`3 minus a digit can't end in 6 without borrowing, so borrow 1 ten: $$13 - b = 6$$ $$b = 7$$`,
    'Look at the tens', raw`One ten was borrowed, so the top has $a - 1$ tens. Taking 7 from that leaves 5. That needs another borrow: $$(a - 1) + 10 - 7 = 5$$ $$a = 3$$`,
    'Look at the hundreds', raw`One hundred was borrowed: $$c = 8 - 1 - 3 = 4$$`,
    'Add and check', raw`$833 - 377 = 456$ ✓, and $$3 + 7 + 4 = 14$$`)),
  w('star-operations', '3w2', 'puzzles', '2001-10', raw`A librarian asks a helper to dust the 6th and 9th shelves. The helper asks, “Counting from the top or from the bottom?” The librarian says, “It's the same two shelves either way.” How many shelves are there?`, number('14', { units: ['shelves'] }), steps(
    'Match the shelves', raw`Counting from the other end, the 6th shelf becomes the 9th and the 9th becomes the 6th.`,
    'Count', raw`There are 5 shelves above the 6th one. From the 6th shelf down to the other end it counts as the 9th, so there are 9 shelves from there on: $$5 + 9 = 14$$`,
    'Check', raw`With 14 shelves, the 6th from the top is the $14 - 6 + 1 = 9$th from the bottom. ✓`)),
  w('star-operations', '4w1', 'puzzles', '2022-10', raw`Three different whole numbers have a product of 120 and a sum of 16. What is the sum of the squares of the three numbers?`, number('98'), steps(
    'Think about the factors', raw`$120 = 2^3 \cdot 3 \cdot 5$. One of the numbers must be a multiple of 5: it is 5 or 10, because 15 would leave a sum of only 1.`,
    'Try 10', raw`The other two multiply to 12 and add to 6. The pairs for 12 are 1 and 12, 2 and 6, and 3 and 4. Their sums are 13, 8 and 7, so none of them works.`,
    'Try 5', raw`The other two multiply to 24 and add to 11. That is 3 and 8.`,
    'Add the squares', raw`$$3^2 + 5^2 + 8^2 = 9 + 25 + 64 = 98$$`)),
  w('star-operations', '4w2', 'puzzles', '1995-10', raw`Coach Rivera spent exactly \$20 on pens and notebooks and received no change back. Notebooks were on sale at 4 for \$7, and pens at 3 for \$2, and they were sold only in those groups. The coach bought some of each. Find the ordered pair (number of notebooks, number of pens).`, pair('8', '9'), steps(
    'Write an equation', raw`Let $n$ be the groups of notebooks and $p$ the groups of pens. $$7n + 2p = 20$$`,
    'Find whole numbers that work', raw`$2p$ and 20 are even, so $7n$ is even and $n$ is even. $n = 0$ means no notebooks, and $n = 4$ costs too much. So $n = 2$: $$14 + 2p = 20$$ $$p = 3$$`,
    'Count the pieces', raw`Notebooks: $2 \cdot 4 = 8$. Pens: $3 \cdot 3 = 9$. The ordered pair is $(8, 9)$.`)),
  w('star-operations', '5w1', 'puzzles', '1996-10', raw`32% of all zibs are glimmers, and all glimmers are zibs. 24% of all zibs are snorps, and all snorps are zibs. 52% of all zibs are neither glimmers nor snorps. What percentage of all glimmers are also snorps?`, number('25', { units: ['%', 'percent'] }), steps(
    'Pick an easy number of zibs', raw`Say there are 100 zibs. Then 32 are glimmers, 24 are snorps, and 52 are neither.`,
    'Find how many are both', raw`$100 - 52 = 48$ zibs are in at least one group. But $32 + 24 = 56$, because the zibs in both groups were counted twice: $$56 - 48 = 8$$`,
    'Compare with the glimmers', raw`The question asks about glimmers, so divide by 32: $$\tfrac{8}{32} = 25\%$$`)),
  w('star-operations', '5w2', 'rule-solve', '2008-09', raw`For some numbers $m$ and $n$, $a * b = ma + nb$ for every $a$ and $b$. Given $2 * 1 = 5$, $4 * 5 = 19$ and $6 * 2 = 12$, find the value of $9 * 10$.`, number('39'), steps(
    'Write two equations', raw`$$\begin{aligned} 2m + n &= 5 \\ 4m + 5n &= 19 \end{aligned}$$`,
    'Solve', raw`Double the first one and subtract it from the second: $$3n = 9$$ $$n = 3, \quad m = 1$$`,
    'Check with the third one', raw`$6(1) + 2(3) = 12$ ✓`,
    'Use the rule', raw`$$9 * 10 = 1(9) + 3(10) = 39$$`)),

  w('inequalities', '3w1', 'bounds', '1999-10', raw`If $1 < x < 4$ and $3 < y < 6$, then express $y^2 + 2x$ as an inequality.`, interval('11 < x < 44', { of: 'y^2+2x', show: '11 < y² + 2x < 44', help: 'Type it like 1 < y^2 + 2x < 5. For ≤, type <=.' }), steps(
    'Find the range of y²', raw`$y$ is positive, so squaring keeps the order: $$9 < y^2 < 36$$`,
    'Find the range of 2x', raw`$$2 < 2x < 8$$`,
    'Add them', raw`Add the small ends, and add the big ends: $$11 < y^2 + 2x < 44$$`)),
  w('inequalities', '3w2', 'bounds', '2022-10', raw`If $|a| = 15$, $|b| = 9$ and $|c| = 4$, then what is the largest possible value of $a - b - c$?`, number('28'), steps(
    'List the choices', raw`$a$ is 15 or $-15$, $b$ is 9 or $-9$, and $c$ is 4 or $-4$.`,
    'Make each part as large as it can be', raw`Use the positive $a$. Subtracting a negative adds, so use the negative $b$ and $c$: $$15 - (-9) - (-4)$$ $$= 15 + 9 + 4 = 28$$`)),
  w('inequalities', '4w1', 'words', '1988-10', raw`A photo shop has two plans. Plan A costs \$12 a month, with no charge for the first 40 prints and 15 cents for each additional print. Plan B costs \$21 a month for unlimited prints. Find the least number of prints in a month for which Plan B is cheaper than Plan A.`, number('101', { units: ['prints'] }), steps(
    'Write an inequality', raw`Let $n$ be the number of prints, more than 40. Plan A charges for $n - 40$ of them: $$12 + 0.15(n - 40) > 21$$`,
    'Solve', raw`$$0.15(n - 40) > 9$$ $$n - 40 > 60$$ $$n > 100$$`,
    'Find the least whole number', raw`At 100 prints both plans cost \$21. The first number that makes Plan B cheaper is **101**.`)),
  w('inequalities', '4w2', 'words', '2023-10', raw`Mia, Ned and Olive are siblings of different ages, and each age is a whole number between 10 and 20. Mia is older than 13, Ned is younger than 18 and Olive is less than 14. The sum of Mia's and Ned's ages is 32. The sum of Ned's and Olive's ages is 28. What is the largest sum of all their ages?`, number('45'), steps(
    'Write everything with Ned', raw`Let $n$ be Ned's age. Then Mia is $32 - n$ and Olive is $28 - n$.`,
    'Find what Ned can be', raw`Olive is less than 14, so $28 - n < 14$ and $n > 14$. Ned is younger than 18. So $n$ is 15, 16 or 17.`,
    'Try each one', raw`$$\begin{array}{c|c|c|c} \text{Ned} & \text{Mia} & \text{Olive} & \text{sum} \\ \hline 15 & 17 & 13 & 45 \\ 16 & 16 & 12 & \text{same ages} \\ 17 & 15 & 11 & 43 \end{array}$$`,
    'Pick the largest', raw`The ages must be different, so 16 is out. The largest sum is **45**.`)),
  w('inequalities', '5w1', 'words', '2002-10', raw`Let $N$ and $D$ be relatively prime positive integers. Suppose the fraction $\dfrac ND < \dfrac34$. Suppose also that $3 + D < 6 + N$. Find the number of ordered pairs, $(N, D)$, that meet these requirements.`, number('5'), steps(
    'Use the second rule', raw`$3 + D < 6 + N$ means $D < N + 3$. The fraction is less than 1, so $D > N$. That leaves $D = N + 1$ or $D = N + 2$.`,
    'Try D = N + 1', raw`$$\frac{N}{N + 1} < \frac34$$ $$4N < 3N + 3$$ $$N < 3$$ This gives $\frac12$ and $\frac23$.`,
    'Try D = N + 2', raw`$$4N < 3N + 6$$ $$N < 6$$ This gives $\frac13$, $\frac24$, $\frac35$, $\frac46$ and $\frac57$. Cross out $\frac24$ and $\frac46$, because those numbers share a factor.`,
    'Count', raw`$\frac12$, $\frac23$, $\frac13$, $\frac35$ and $\frac57$ make **5** pairs.`)),
  w('inequalities', '5w2', 'bounds', '1989-10', raw`If $|x^2 - 9| < N$ for all $x$ such that $|x - 3| < 0.1$, find the smallest value possible for $N$.`, number('0.61'), steps(
    'Find where x can be', raw`$|x - 3| < 0.1$ means $2.9 < x < 3.1$.`,
    'Check both ends', raw`$$\begin{aligned} |3.1^2 - 9| &= |9.61 - 9| = 0.61 \\ |2.9^2 - 9| &= |8.41 - 9| = 0.59 \end{aligned}$$`,
    'Take the larger one', raw`$|x^2 - 9|$ gets as close to 0.61 as you like but never reaches it, because $x$ is never 3.1. So $N$ can be **0.61**, and nothing smaller works.`)),

  w('matrices', '3w1', 'more-unknowns', '2002-10', raw`Find $a + b + c + d$ if $$\begin{aligned} a - b &= 3 \\ b - c &= -5 \\ c - d &= 8 \\ d + a &= 10 \end{aligned}$$`, number('25'), steps(
    'Add the first three', raw`$b$ and $c$ cancel: $$a - d = 3 - 5 + 8 = 6$$`,
    'Use the last one', raw`Add $a - d = 6$ and $a + d = 10$: $$2a = 16$$ $$a = 8, \quad d = 2$$`,
    'Find b and c', raw`$b = a - 3 = 5$ and $c = d + 8 = 10$.`,
    'Add, after a check', raw`$b - c = 5 - 10 = -5$ ✓. So $$8 + 5 + 10 + 2 = 25$$`)),
  w('matrices', '3w2', 'words', '2008-09', raw`A bike shop has only bicycles and tricycles in its window. The number of wheels is seventeen more than twice the number of seats, and each one has one seat. How many tricycles are there?`, number('17', { units: ['tricycles'] }), steps(
    'Write an equation', raw`Let $b$ be the number of bicycles and $t$ the number of tricycles. There are $2b + 3t$ wheels and $b + t$ seats. $$2b + 3t = 2(b + t) + 17$$`,
    'Solve', raw`$$2b + 3t = 2b + 2t + 17$$ $$t = 17$$ The bicycles cancel, so it doesn't matter how many there are.`)),
  w('matrices', '4w1', 'words', '1999-10', raw`Ms. Lopez drove to visit her sister. The trip took 6 hours. On the return trip she took a scenic route which was 30 miles longer. She drove 5 mph slower and it took her 8 hours. How many miles did Ms. Lopez drive in all?`, number('450', { units: ['miles', 'mi'] }), steps(
    'Write two equations', raw`Let $r$ be her speed on the way there and $d$ the distance. $$\begin{aligned} d &= 6r \\ d + 30 &= 8(r - 5) \end{aligned}$$`,
    'Solve', raw`$$6r + 30 = 8r - 40$$ $$2r = 70$$ $$r = 35$$`,
    'Find both distances', raw`There: $6 \cdot 35 = 210$ miles. Back: $210 + 30 = 240$ miles, and $8 \cdot 30 = 240$ ✓.`,
    'Add', raw`$$210 + 240 = 450 \text{ miles}$$`)),
  w('matrices', '4w2', 'words', '2006-10', raw`Raj is 6 inches taller than Ella. Ella is 3 inches taller than Kim. Devon's height is the average of Raj's and Ella's. Kim is $\frac{10}{11}$ times as tall as Devon. How tall is Raj in inches?`, number('69', { units: ['inches', 'in'] }), steps(
    'Write every height with k', raw`Let $k$ be Kim's height. Ella is $k + 3$ and Raj is $k + 9$. Devon is the average: $$\frac{(k + 9) + (k + 3)}{2} = k + 6$$`,
    'Solve', raw`$$k = \tfrac{10}{11}(k + 6)$$ $$11k = 10k + 60$$ $$k = 60$$`,
    'Answer the question', raw`Raj is $60 + 9 = 69$ inches tall. To check, Devon is 66 inches, and $\frac{10}{11}$ of 66 is 60 ✓.`)),
  w('matrices', '5w1', 'words', '2000-10', raw`An escalator moves up at a rate of so many steps per second. A shopper walks up the escalator at a rate of one step per second and reaches the top in thirty (30) seconds. The next day the shopper's rate was two steps per second, and the shopper reaches the top in twenty (20) seconds. How many steps does the escalator have?`, number('60', { units: ['steps'] }), steps(
    'Write two equations', raw`Let $e$ be the escalator's own steps per second and $n$ the number of steps. The shopper's speed adds to the escalator's: $$\begin{aligned} n &= 30(1 + e) \\ n &= 20(2 + e) \end{aligned}$$`,
    'Solve for e', raw`$$30 + 30e = 40 + 20e$$ $$e = 1$$`,
    'Find n', raw`$$n = 30(1 + 1) = 60$$ The other one agrees: $20(2 + 1) = 60$ ✓.`)),
  w('matrices', '5w2', 'det-value', '2008-09', raw`Evaluate: $$\begin{vmatrix} 2 & 0 & 0 & 1 \\ 3 & 1 & 0 & 2 \\ 0 & 4 & 3 & 0 \\ 1 & 0 & 2 & 5 \end{vmatrix}$$`, number('35'), steps(
    'Use the row with the most zeros', raw`Expand along the top row. Only the 2 and the 1 matter. Their signs are plus and minus: $$2\begin{vmatrix} 1 & 0 & 2 \\ 4 & 3 & 0 \\ 0 & 2 & 5 \end{vmatrix} - 1\begin{vmatrix} 3 & 1 & 0 \\ 0 & 4 & 3 \\ 1 & 0 & 2 \end{vmatrix}$$`,
    'Find the first small one', raw`$$1(3 \cdot 5 - 0 \cdot 2) - 0 + 2(4 \cdot 2 - 3 \cdot 0)$$ $$= 15 + 16 = 31$$`,
    'Find the second small one', raw`$$3(4 \cdot 2 - 3 \cdot 0) - 1(0 \cdot 2 - 3 \cdot 1) + 0$$ $$= 24 + 3 = 27$$`,
    'Put them together', raw`$$2(31) - 1(27) = 35$$`)),

  w('number-theory', '3w1', 'remainders', '2000-10', raw`When Tara divides her favorite number by nine, she gets a remainder of 4. What will the remainder be if she multiplies her favorite number by five and divides by nine?`, number('2'), steps(
    'Write her number', raw`It is $9k + 4$ for some whole number $k$.`,
    'Multiply by 5', raw`$$5(9k + 4) = 45k + 20$$`,
    'Divide by 9', raw`9 goes into $45k$ evenly. And $20 = 9 \cdot 2 + 2$, so the remainder is **2**.`,
    'Check with a number', raw`Try 13, which leaves 4. $5 \cdot 13 = 65 = 9 \cdot 7 + 2$ ✓`)),
  w('number-theory', '3w2', 'gcf-lcm', '1992-10', raw`A red light flashes every 18 minutes and a blue light flashes every 24 minutes. If both lights flash together for the first time at 3:25 p.m., when is the fourth time that they will flash together?`, { type: 'time', value: '7:01 PM' }, steps(
    'Find how often they match', raw`$18 = 2 \cdot 3^2$ and $24 = 2^3 \cdot 3$, so the LCM is $2^3 \cdot 3^2 = 72$. They flash together every 72 minutes.`,
    'Count the waits', raw`The first time is 3:25. The fourth time is 3 waits later, not 4: $3 \cdot 72 = 216$ minutes, which is 3 hours 36 minutes.`,
    'Add to the time', raw`3 hours after 3:25 is 6:25, and 36 minutes more is **7:01 p.m.**`)),
  w('number-theory', '4w1', 'gcf-lcm', '2002-10', raw`A scout leader has 12 scouts. The leader wants to bring a number of beads so that if any number up to 3 of the scouts is absent, all the beads can still be divided evenly among the scouts present with no beads left over. What is the least positive number of beads the leader should bring?`, number('1980', { units: ['beads'] }), steps(
    'See how many scouts there could be', raw`There could be 12, 11, 10 or 9 scouts. The number of beads must be a multiple of all four.`,
    'Find the LCM', raw`$12 = 2^2 \cdot 3$, 11 is prime, $10 = 2 \cdot 5$ and $9 = 3^2$. Take the highest power of each prime: $$2^2 \cdot 3^2 \cdot 5 \cdot 11 = 1980$$`)),
  w('number-theory', '4w2', 'gcf-lcm', '1996-10', raw`If Zorbs have 40 legs and Blips have 24 legs, what is the smallest flock of Zorbs and Blips which has the same number of Zorb legs as Blip legs? Assume that the flock has at least one of each and give the total number of creatures in the flock.`, number('8'), steps(
    'Find the smallest matching number of legs', raw`It is a multiple of 40 and of 24. $40 = 2^3 \cdot 5$ and $24 = 2^3 \cdot 3$, so the LCM is $2^3 \cdot 3 \cdot 5 = 120$.`,
    'Count the creatures', raw`$120 \div 40 = 3$ Zorbs and $120 \div 24 = 5$ Blips: $$3 + 5 = 8$$`)),
  w('number-theory', '5w1', 'divisors', '1992-10', raw`Find the smallest positive integer $n$ such that $6n$ is a perfect square and $10n$ is a perfect cube.`, number('21600'), steps(
    'See which primes n needs', raw`$6 = 2 \cdot 3$ and $10 = 2 \cdot 5$, so write $n = 2^a \cdot 3^b \cdot 5^c$. A square has even exponents, and a cube has exponents that are multiples of 3.`,
    'Find a', raw`$a + 1$ must be even and also a multiple of 3, so $a + 1 = 6$ and $a = 5$.`,
    'Find b', raw`$b + 1$ must be even and $b$ a multiple of 3, so $b = 3$.`,
    'Find c', raw`$c$ must be even and $c + 1$ a multiple of 3, so $c = 2$.`,
    'Multiply', raw`$$n = 2^5 \cdot 3^3 \cdot 5^2 = 32 \cdot 27 \cdot 25 = 21600$$ To check, $6n = 129600 = 360^2$ and $10n = 216000 = 60^3$ ✓.`)),
  w('number-theory', '5w2', 'puzzles', '2000-10', raw`A five-digit positive integer is a “valley number” if the first three digits are in descending order and the last three digits are in ascending order. For example, 75269 is a “valley number”, but 52121 and 86455 are not. How many five-digit numbers less than 40,000 are “valley numbers”?`, number('136'), steps(
    'Pick the first digit', raw`The first digit is 1, 2 or 3. It can't be 1, because two smaller digits have to come after it and only 0 is smaller.`,
    'Count the endings', raw`The last two digits are bigger than the middle digit and in ascending order. So choose any 2 of the digits bigger than the middle one. For a middle digit of 0 there are 9 to choose from, which gives $\frac{9 \cdot 8}{2} = 36$. For a middle digit of 1 there are 8, which gives $\frac{8 \cdot 7}{2} = 28$.`,
    'List the beginnings', raw`$$\begin{array}{c|c} \text{first three digits} & \text{endings} \\ \hline 210 & 36 \\ 310 & 36 \\ 320 & 36 \\ 321 & 28 \end{array}$$`,
    'Add', raw`$$36 + 36 + 36 + 28 = 136$$`)),

  w('similarity', '3w1', 'maps', '2003-10', raw`A person 5 ft 6 in tall has a shadow 11 ft long. How tall is a person who casts a shadow 12 ft 4 in long at the same time of day? Assume both are on level ground. Express your answer in feet and inches.`, { type: 'length', value: '6 ft 2 in' }, steps(
    'Change to inches', raw`The first person is $5 \cdot 12 + 6 = 66$ inches tall, with a shadow of $11 \cdot 12 = 132$ inches. The second shadow is $12 \cdot 12 + 4 = 148$ inches.`,
    'Write a proportion', raw`The sun is at the same angle, so the triangles are similar: $$\frac{h}{148} = \frac{66}{132} = \frac12$$ $$h = 74$$`,
    'Change back', raw`$74 = 6 \cdot 12 + 2$, so the person is **6 ft 2 in** tall.`)),
  w('similarity', '3w2', 'sides', '2008-09', raw`The lengths of the sides of triangle $ABC$ are 5 cm, 7 cm, and 10 cm. Triangle $DEF$ is similar and the length of one of its sides is 35 cm. What is the greatest possible perimeter of triangle $DEF$?`, number('154', { units: ['cm'] }), steps(
    'Think about which side is 35', raw`The 35 cm side could match any side of triangle $ABC$. The scale is largest when it matches the shortest side: $$35 \div 5 = 7$$`,
    'Scale the perimeter', raw`The perimeter of $ABC$ is $5 + 7 + 10 = 22$. $$22 \cdot 7 = 154 \text{ cm}$$`)),
  w('similarity', '4w1', 'area', '1996-10', raw`Triangles $RED$, $SUN$, and $ICE$ are all similar. $$\frac{RE}{SU} = \frac34, \quad \frac{SU}{IC} = \frac25$$ If the area of $RED$ is 81, what is the area of $ICE$?`, number('900'), steps(
    'Link the first and last triangle', raw`Multiply the ratios, and $SU$ cancels: $$\frac{RE}{IC} = \frac34 \cdot \frac25 = \frac{3}{10}$$`,
    'Square it for areas', raw`$$\frac{\text{area of } RED}{\text{area of } ICE} = \frac{9}{100}$$`,
    'Solve', raw`$$81 \cdot \frac{100}{9} = 900$$`)),
  w('similarity', '4w2', 'right', '2000-10', raw`The lengths of the sides of a right triangle form an arithmetic sequence, and the perimeter of the triangle is 60. Find the length of the shortest side.`, number('15'), steps(
    'Name the sides', raw`Call them $x - y$, $x$ and $x + y$. They add to $3x$, so $$3x = 60$$ $$x = 20$$`,
    'Use the Pythagorean Theorem', raw`$$(20 - y)^2 + 20^2 = (20 + y)^2$$ $$400 - 40y + y^2 + 400 = 400 + 40y + y^2$$ $$80y = 400$$ $$y = 5$$`,
    'Find the shortest side', raw`$$20 - 5 = 15$$ The sides are 15, 20 and 25, which is a 3-4-5 triangle times 5 ✓.`)),
  w('similarity', '5w1', 'area', '1998-10', raw`There are three segments that can be drawn inside a 5-12-13 triangle parallel to one of the sides such that each will divide the area of the triangle in half. Find the exact length of the shortest of these segments.`, expression('5√2/2'), steps(
    'See the similar triangle', raw`A segment parallel to a side cuts off a smaller triangle that is similar to the whole one. Here its area is half of the whole area.`,
    'Find the scale for lengths', raw`Areas go with the square of the lengths, so each length is multiplied by $$\sqrt{\tfrac12} = \tfrac{\sqrt2}{2}$$`,
    'Use the shortest side', raw`The shortest segment is parallel to the shortest side, which is 5: $$5 \cdot \tfrac{\sqrt2}{2} = \tfrac{5\sqrt2}{2}$$`)),
  w('similarity', '5w2', 'volume', '2006-10', raw`Two soup cans are similar. The area of the label around the smaller can is 18 square inches, and the area of the label around the larger can is 50 square inches. The volume of the smaller can is 27 cubic inches. Find the volume of the larger can, in cubic inches.`, number('125', { units: ['cubic inches'] }), steps(
    'Find the ratio of the lengths', raw`Areas compare like the squares of the lengths: $$\frac{18}{50} = \frac{9}{25} = \left(\frac35\right)^2$$ The lengths are in the ratio $3 : 5$.`,
    'Cube it for volumes', raw`$$\left(\frac53\right)^3 = \frac{125}{27}$$`,
    'Find the volume', raw`$$27 \cdot \frac{125}{27} = 125$$`)),
];
