// October 2000, Meet 1. See `older` in helpers.js.
import { raw, number, interval, all, steps, q, older } from './helpers.js';

export default older('2000-10', 'October 2000', {
  'star-operations': [
    q(raw`If $a$, $b$, and $c$ are digits for which $$\begin{array}{r} 7\,a\,2 \\ -\ 4\,8\,b \\ \hline c\,7\,3 \end{array}$$ find $a + b + c$.`, number('17'), steps(
      'Look at the ones', raw`$2 - b$ ends in 3, so borrow a ten: $$12 - b = 3$$ $$b = 9$$`,
      'Look at the tens', raw`One ten was borrowed, so there are $a - 1$. Taking 8 from that ends in 7, so borrow again: $$10 + a - 1 - 8 = 7$$ $$a = 6$$`,
      'Look at the hundreds', raw`One hundred was borrowed: $$c = 7 - 1 - 4 = 2$$`,
      'Add and check', raw`$6 + 9 + 2 = 17$, and $762 - 489 = 273$.`)),
    q(raw`If $X * Y = \sqrt{XY}$, find $(3 * 48) * 75$.`, number('30'), steps(
      'Do the parentheses', raw`$$3 * 48 = \sqrt{144} = 12$$`,
      'Use the rule again', raw`$$12 * 75 = \sqrt{900} = 30$$`)),
    q(raw`Given $a * b = a/b - b/a$ and $a \,\#\, b = a/b + a$, find the value of $t$ so that $(t \,\#\, 6) \,\#\, (4 * 2) = 21$.`, number('10.8'), steps(
      'Work out 4 * 2', raw`$$4 * 2 = \tfrac42 - \tfrac24 = 2 - \tfrac12 = \tfrac32$$`,
      'Work out t # 6', raw`$$t \,\#\, 6 = \tfrac t6 + t = \tfrac{7t}{6}$$`,
      'Put them together', raw`Dividing by $\frac32$ is multiplying by $\frac23$: $$\tfrac{7t}{6} \cdot \tfrac23 + \tfrac{7t}{6} = \tfrac{7t}{6} \cdot \tfrac53 = \tfrac{35t}{18}$$`,
      'Solve', raw`$$\tfrac{35t}{18} = 21$$ $$t = \tfrac{21 \cdot 18}{35} = \tfrac{54}{5} = 10.8$$`,
      'Check', raw`$t \,\#\, 6 = 1.8 + 10.8 = 12.6$. Then $12.6 \div 1.5 = 8.4$, and $8.4 + 12.6 = 21$.`)),
  ],
  inequalities: [
    q(raw`Find the sum of the least value and the greatest value of $y$ that satisfies the following inequality: $|5 + y| \le 100$.`, number('-10'), steps(
      'Open the absolute value', raw`$$-100 \le 5 + y \le 100$$`,
      'Subtract 5', raw`$$-105 \le y \le 95$$`,
      'Add the ends', raw`$$-105 + 95 = -10$$`)),
    q(raw`For what value(s) of $x$ is $|3x - 7| > 5$ and $|7 - x| \le 5$?`, interval('4 < x ≤ 12'), steps(
      'Solve the first', raw`$$3x - 7 > 5 \ \to\ x > 4$$ $$3x - 7 < -5 \ \to\ x < \tfrac23$$`,
      'Solve the second', raw`$7 - x$ is between $-5$ and 5, so $x$ is within 5 of 7: $$2 \le x \le 12$$`,
      'Keep what fits both', raw`Nothing from 2 to 12 is less than $\frac23$. So only $x > 4$ counts: $$4 < x \le 12$$`,
      'Check', raw`At $x = 5$: $8 > 5$ and $2 \le 5$. At $x = 3$: $2 > 5$ is false.`)),
    q(raw`Given that $f(x) = -|x - 4|$ and $g(x) = \frac12 x^2 - 8$, for which integral values of $x$ is $g(x)$ less than $f(x)$?`, all('-1', '0', '1', '2', '3'), steps(
      'Case 1: x is at most 4', raw`Here $-|x - 4| = x - 4$: $$\tfrac12 x^2 - 8 < x - 4$$ $$x^2 - 2x - 8 < 0$$ $$(x - 4)(x + 2) < 0$$ So $-2 < x < 4$.`,
      'Case 2: x is more than 4', raw`Here $f(x)$ is negative, but $g(x)$ is positive, since $\frac12(16) - 8 = 0$ and it grows from there. So nothing works.`,
      'List the integers', raw`Between $-2$ and 4, not counting the ends: $-1$, 0, 1, 2 and 3.`,
      'Check the ends', raw`At $x = -2$ both are $-6$, and at $x = 4$ both are 0. Neither is less.`)),
  ],
  matrices: [
    q(raw`Simplify the following expression: $$\begin{vmatrix} \frac37 & \frac57 \\[1ex] \frac45 & \frac23 \end{vmatrix} - \begin{vmatrix} \frac35 & \frac45 \\[1ex] \frac57 & \frac23 \end{vmatrix}$$`, number('-4/35'), steps(
      'Find the first determinant', raw`$$\tfrac37 \cdot \tfrac23 - \tfrac57 \cdot \tfrac45 = \tfrac27 - \tfrac47$$`,
      'Find the second determinant', raw`$$\tfrac35 \cdot \tfrac23 - \tfrac45 \cdot \tfrac57 = \tfrac25 - \tfrac47$$`,
      'Subtract', raw`Both have $-\frac47$, so it cancels: $$\tfrac27 - \tfrac25 = \tfrac{10}{35} - \tfrac{14}{35} = -\tfrac{4}{35}$$`)),
    q(raw`Find the sum of $a + b + c + d$, if $$\begin{aligned} & \begin{bmatrix} 3 & -2 & 1 \\ 1 & 2 & -3 \end{bmatrix} \begin{bmatrix} 2 & 3 \\ 1 & 1 \\ 3 & -2 \end{bmatrix} \\[1ex] & - \begin{bmatrix} 4 & 3 \\ 2 & 6 \end{bmatrix} = \begin{bmatrix} a & b \\ c & d \end{bmatrix} \end{aligned}$$`, number('3'), steps(
      'Multiply', raw`$$3(2) - 2(1) + 1(3) = 7$$ $$3(3) - 2(1) + 1(-2) = 5$$ $$1(2) + 2(1) - 3(3) = -5$$ $$1(3) + 2(1) - 3(-2) = 11$$`,
      'Subtract', raw`$$a = 7 - 4 = 3$$ $$b = 5 - 3 = 2$$ $$c = -5 - 2 = -7$$ $$d = 11 - 6 = 5$$`,
      'Add', raw`$$3 + 2 - 7 + 5 = 3$$`)),
    q(raw`An escalator moves up at a rate of so many steps per second. A commuter walks up the escalator at a rate of one step per second and reaches the top in twenty (20) seconds. The next day the commuter's rate was two steps per second, and he reaches the top in sixteen (16) seconds. How many steps does the escalator have?`, number('80', { units: ['steps'] }), steps(
      'Write the two trips', raw`Let $r$ be the escalator's speed in steps per second. The commuter's speed adds to it: $$20(r + 1) = n$$ $$16(r + 2) = n$$`,
      'Set them equal', raw`$$20r + 20 = 16r + 32$$ $$4r = 12$$ $$r = 3$$`,
      'Find n and check', raw`$20(3 + 1) = 80$, and $16(3 + 2) = 80$.`)),
  ],
  'number-theory': [
    q(raw`When Rebecca divides her favorite number by seven, she gets a remainder of 5. What will the remainder be if she multiplies her favorite number by five and divides by seven?`, number('4'), steps(
      'Multiply the remainder', raw`The sevens in her number are still sevens after multiplying. Only the remainder matters: $$5 \cdot 5 = 25$$`,
      'Divide by 7', raw`$25 = 3(7) + 4$, so the remainder is 4.`,
      'Check with a number', raw`12 has a remainder of 5. $12 \cdot 5 = 60 = 8(7) + 4$.`)),
    q(raw`The product of a set of distinct positive integers is 84. What is the least possible sum of these integers?`, number('14'), steps(
      'Factor 84', raw`$$84 = 2 \cdot 2 \cdot 3 \cdot 7$$`,
      'Use small factors', raw`The integers have to be different, so the two 2's can't stand alone. The choices with small numbers are: $$3 \cdot 4 \cdot 7, \text{ sum } 14$$ $$2 \cdot 6 \cdot 7, \text{ sum } 15$$`,
      'Rule out the rest', raw`One number has to be a multiple of 7. If it is 14 or more, the sum is over 14. Putting in a 1 only adds to the sum. So the least is **14**.`)),
    q(raw`A five-digit positive integer is a “mountain number” if the first three digits are in ascending order and the last three digits are in descending order. For example, 35761 is a “mountain number”, but 32323 and 35655 are not. How many five-digit numbers greater than 70,000 are “mountain numbers”?`, number('36'), steps(
      'Find the first three digits', raw`The first digit is at least 7, and the digits go up. The only way is 7, 8, 9.`,
      'Pick the last two', raw`They come down from 9, so they are two different digits from 0 to 8, with the bigger one first.`,
      'Count the pairs', raw`There are 9 digits to pick 2 from, and only one order works: $$\tfrac{9 \cdot 8}{2} = 36$$`)),
  ],
  similarity: [
    q(raw`Right triangles $ABC$ and $DEF$ are similar, with $m\angle A = m\angle D = 90°$. If $BC = 25$, $AC = 10$, and $EF = 60$, find the number of units in the length of $DF$.`, number('24'), steps(
      'Match the sides', raw`$BC$ and $EF$ are across from the right angles. $AC$ matches $DF$.`,
      'Set up a proportion', raw`$$\frac{DF}{10} = \frac{60}{25}$$`,
      'Solve', raw`$$DF = \tfrac{600}{25} = 24$$`)),
    q(raw`The sides of a right triangle have lengths $x - y$, $x$, $x + y$, where $x > y > 0$. Find the ratio of $x : y$.`, { type: 'ratio', value: '4:1' }, steps(
      'Use the Pythagorean theorem', raw`$x + y$ is the longest, so it is the hypotenuse: $$(x - y)^2 + x^2 = (x + y)^2$$`,
      'Multiply out', raw`$$2x^2 - 2xy + y^2 = x^2 + 2xy + y^2$$ $$x^2 = 4xy$$`,
      'Divide by x', raw`$x$ is not 0, so $x = 4y$. The ratio is $4:1$.`,
      'Check', raw`With $x = 4$ and $y = 1$ the sides are 3, 4 and 5.`)),
    q(raw`$\triangle ABC$ is such that $AC = 5$, $BC = 9$, and $AB = 7$. $\overline{AB}$ is extended through $B$ to $D$ so that $BD = 8$. $\overline{AC}$ is extended through $C$ to $E$ so that $CE = 16$. Find the length of $\overline{DE}$.`, number('27'), steps(
      'Find the long sides', raw`$$AD = 7 + 8 = 15$$ $$AE = 5 + 16 = 21$$`,
      'Look for similar triangles', raw`Both triangles have angle $A$. Compare the sides next to it, short with short and long with long: $$\frac{AC}{AD} = \frac{5}{15} = \frac13$$ $$\frac{AB}{AE} = \frac{7}{21} = \frac13$$ The ratios match, so triangle $ABC$ is similar to triangle $AED$.`,
      'Find DE', raw`$DE$ matches $BC$ and is 3 times as long: $$3(9) = 27$$`)),
  ],
});
