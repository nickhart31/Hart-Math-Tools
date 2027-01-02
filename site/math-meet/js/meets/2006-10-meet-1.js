// October 2006, Meet 1. See `older` in helpers.js.
import { raw, number, expression, pair, steps, q, review, older } from './helpers.js';

export default older('2006-10', 'October 2006', {
  'star-operations': [
    q(raw`If $x \circ y = x + y + 1$, find $$[(1 \circ 2) \circ 3] \circ [(4 \circ 5) \circ 6]$$`, number('26'), steps(
      'Do the first brackets', raw`$$1 \circ 2 = 4$$ $$4 \circ 3 = 8$$`,
      'Do the second brackets', raw`$$4 \circ 5 = 10$$ $$10 \circ 6 = 17$$`,
      'Put them together', raw`$$8 \circ 17 = 8 + 17 + 1 = 26$$`)),
    q(raw`For positive real numbers $a$ and $b$, define $a \mathbin{\Delta} b$ to equal $ab + \dfrac ab$. If $a \mathbin{\Delta} b = b \mathbin{\Delta} a$, solve for $a$ in terms of $b$.`, expression('b'), steps(
      'Write both sides', raw`$$ab + \tfrac ab = ba + \tfrac ba$$ $ab$ and $ba$ are the same, so they cancel: $$\tfrac ab = \tfrac ba$$`,
      'Cross multiply', raw`$$a^2 = b^2$$`,
      'Take the square root', raw`$a$ and $b$ are both positive, so $a = b$.`),
    review('answer', raw`The answer key says $a = \pm b$.`, raw`The answer is $a = b$.`, raw`The question says that $a$ and $b$ are positive, so $a = -b$ can't happen.`)),
    q(raw`Let $x^* = 1 - 2x$. For how many integer values of $x$ will $(x^*)^*$ be a negative integer greater than or equal to $-100$?`, number('25'), steps(
      'Use the rule twice', raw`$$1 - 2(1 - 2x) = 4x - 1$$`,
      'Write the inequality', raw`$$-100 \le 4x - 1 < 0$$ $$-99 \le 4x < 1$$ $$-24.75 \le x < 0.25$$`,
      'Count the integers', raw`$x$ goes from $-24$ to 0, which is **25** integers.`,
      'Check the ends', raw`$4(-24) - 1 = -97$ and $4(0) - 1 = -1$.`)),
  ],
  inequalities: [
    q(raw`For what positive value of $k$ will $x = -5$ be a solution of $|7 - kx| = |3x - 2|$?`, number('2'), steps(
      'Put in −5', raw`$$|7 + 5k| = |-17| = 17$$`,
      'Solve both cases', raw`$7 + 5k = 17$ gives $k = 2$. $7 + 5k = -17$ gives $k = -\frac{24}{5}$.`,
      'Keep the positive one', raw`$k = 2$.`,
      'Check', raw`$|7 + 10| = 17$.`)),
    q(raw`Find the average of all values of $x$ satisfying $$\Big|2 - \big|2 - |2 - x|\big|\Big| = 0$$`, number('2'), steps(
      'Start from the outside', raw`The inside has to be 0, so $\big|2 - |2 - x|\big| = 2$.`,
      'Go in one level', raw`$2 - |2 - x|$ is 2 or $-2$, so $|2 - x|$ is 0 or 4.`,
      'Solve for x', raw`0 gives $x = 2$. 4 gives $x = -2$ or $x = 6$.`,
      'Find the average', raw`$$\tfrac{2 - 2 + 6}{3} = \tfrac63 = 2$$`)),
    q(raw`The shaded region shown includes the boundary, which is a square with vertices $(1, 0)$, $(2, -1)$, $(3, 0)$ and $(2, 1)$. The region can be written as $|x - h| + |y| \le r$. Find the ordered pair $(h, r)$.`, pair('2', '1'), steps(
      'Find the center', raw`The middle of the square is $(2, 0)$. $|x - 2|$ is how far a point is to the side of it, so $h = 2$.`,
      'Find r', raw`At a corner such as $(3, 0)$, the distances add to $1 + 0 = 1$. So $r = 1$.`,
      'Write the region', raw`$$|x - 2| + |y| \le 1$$`,
      'Check', raw`The edge from $(2, 1)$ to $(3, 0)$ has the point $(2.5, 0.5)$, and $0.5 + 0.5 = 1$. The center gives 0, so the inside counts.`), {
      figure: 'o-2006-square',
      ...review('wording', raw`It asks for an “equality” in $x$ and $y$ that uses one of $\ge$, $>$, $\le$, $<$. The key says $|x - 2| + |y| \le 1$.`, raw`The question gives the form $|x - h| + |y| \le r$ and asks for $(h, r)$. The answer is $(2, 1)$.`, raw`The same region can be written in many ways, and the app can't check them all. The PDF means “inequality”.`),
    }),
  ],
  matrices: [
    q(raw`Each entry of this determinant is a determinant. Find its value. $$\begin{vmatrix} \begin{vmatrix} 1 & 2 \\ 3 & 4 \end{vmatrix} & \begin{vmatrix} 5 & 6 \\ 7 & 8 \end{vmatrix} \\[3ex] \begin{vmatrix} 9 & 10 \\ 11 & 12 \end{vmatrix} & \begin{vmatrix} 13 & 14 \\ 15 & 16 \end{vmatrix} \end{vmatrix}$$`, number('0'), steps(
      'Find the small ones', raw`$$1(4) - 2(3) = -2$$ $$5(8) - 6(7) = -2$$ $$9(12) - 10(11) = -2$$ $$13(16) - 14(15) = -2$$`,
      'Find the big one', raw`$$\begin{vmatrix} -2 & -2 \\ -2 & -2 \end{vmatrix} = 4 - 4 = 0$$`)),
    q(raw`Jim is 4 inches taller than Mary. Mary is 2 inches taller than Sue. Amanda's height is the average of Jim's and Mary's. Sue is $\frac{16}{17}$ times as tall as Amanda. How tall is Jim in inches?`, number('70', { units: ['in', 'in.', 'inches'] }), steps(
      'Use one letter', raw`Let Sue be $s$ inches tall. Mary is $s + 2$ and Jim is $s + 6$. Amanda is halfway between them: $s + 4$.`,
      'Write an equation', raw`$$s = \tfrac{16}{17}(s + 4)$$ $$17s = 16s + 64$$ $$s = 64$$`,
      'Find Jim and check', raw`Jim is $64 + 6 = 70$ inches. Amanda is 68, and $\frac{16}{17}(68) = 64$.`)),
    q(raw`If $$\begin{bmatrix} 1 & x & y \\ 3 & 1 & x + 1 \\ z & 1 & y \end{bmatrix} \begin{bmatrix} y & z \\ 1 & x \\ 3 & 1 \end{bmatrix} = \begin{bmatrix} 8 & 6 \\ 10 & 13 \\ 15 & 18 \end{bmatrix}$$ find the value of $x + y + z$.`, number('6'), steps(
      'Use the first column', raw`Row 1: $y + x + 3y = 8$, so $x + 4y = 8$. Row 2: $3y + 1 + 3(x + 1) = 10$, so $x + y = 2$.`,
      'Find x and y', raw`Subtract: $3y = 6$, so $y = 2$ and $x = 0$.`,
      'Find z', raw`Row 1 times column 2: $$z + x^2 + y = 6$$ $$z = 4$$`,
      'Add and check', raw`$0 + 2 + 4 = 6$. The bottom left is $4(2) + 1 + 6 = 15$, which matches.`)),
  ],
  'number-theory': [
    q(raw`How many integers divide 48 with a remainder of 0?`, number('20'), steps(
      'Count the positive divisors', raw`$48 = 2^4 \cdot 3$, so there are $5 \cdot 2 = 10$.`,
      'Count the negative ones', raw`The question says integers, and $-6$ divides 48 just like 6 does. So there are 10 more.`,
      'Add', raw`$$10 + 10 = 20$$`)),
    q(raw`Sam's social security number contains each of the nonzero digits exactly once. By examining the digits from left to right, he also found that 1 divides the first digit, 2 divides the first two digits, 3 divides the first three digits, and so on. If the number begins with 3816, what is his complete social security number?`, number('381654729', { show: '381654729' }), steps(
      'Find the 5th digit', raw`The first five digits are a multiple of 5, so the 5th digit is 5. The digits left are 2, 4, 7 and 9.`,
      'Find the 6th digit', raw`The first six are a multiple of 6, so the digit is even. 38165 has the digit sum 23. Adding 4 makes 27, a multiple of 3, but adding 2 makes 25. So it is 4.`,
      'Find the 7th digit', raw`2, 7 and 9 are left. Only $3816547 = 7 \cdot 545221$ is a multiple of 7.`,
      'Find the last two', raw`The 8th digit is even, so it is 2, and $472 = 8 \cdot 59$ works. The last digit is 9. All the digits add to 45, so 9 divides the whole number.`,
      'Write it', raw`381654729, or 381-65-4729.`)),
    q(raw`Find the greatest positive prime factor of $2^{20} - 1$.`, number('41'), steps(
      'Factor as a difference of squares', raw`$$(2^{10} + 1)(2^{10} - 1)$$ $$= (2^{10} + 1)(2^5 + 1)(2^5 - 1)$$`,
      'Work out each part', raw`$$2^{10} + 1 = 1025 = 5^2 \cdot 41$$ $$2^5 + 1 = 33 = 3 \cdot 11$$ $$2^5 - 1 = 31$$`,
      'Pick the greatest prime', raw`The primes are 3, 5, 11, 31 and **41**.`)),
  ],
  similarity: [
    q(raw`Triangles $ABC$, $DEF$ and $GHI$ are all similar and have side lengths as marked. Find the sum of the perimeters of all three triangles.`, number('33'), steps(
      'Find the perimeter of ABC', raw`$$2 + 1.5 + 2.5 = 6$$`,
      'Find the perimeter of DEF', raw`$DF = 5$ matches $AC = 2.5$, so the scale is 2. The perimeter is $2(6) = 12$.`,
      'Find the perimeter of GHI', raw`$GH = 5$ matches $AB = 2$, so the scale is 2.5. The perimeter is $2.5(6) = 15$.`,
      'Add', raw`$$6 + 12 + 15 = 33$$`), { figure: 'o-2006-3' }),
    q(raw`In the 16 by 30 rectangle $ABCD$, $\overline{BD}$ is a diagonal of length 34 and $\overline{EF}$ is parallel to $\overline{BD}$. If $EF = 28$, find the perimeter of quadrilateral $BDEF$. Express your answer as a mixed number.`, number('1192/17', { show: '70 2/17' }), steps(
      'Find the scale', raw`Triangle $AFE$ is similar to triangle $ABD$, with scale $$\tfrac{28}{34} = \tfrac{14}{17}$$`,
      'Find what is left of each side', raw`$AE$ and $AF$ are $\frac{14}{17}$ of the sides, so $ED$ and $FB$ are $\frac{3}{17}$ of them: $$ED + FB = \tfrac{3}{17}(30 + 16) = \tfrac{138}{17}$$`,
      'Add the four sides', raw`$\frac{138}{17} = 8\frac{2}{17}$: $$34 + 28 + 8\tfrac{2}{17} = 70\tfrac{2}{17}$$`), { figure: 'o-2006-4' }),
    q(raw`Tetrahedron $ABCD$ has four equilateral triangles for faces. Each of the six side lengths is 6, each of the four faces has area $9\sqrt3$, and the volume is $18\sqrt2$. Tetrahedron $EFGH$ is similar to tetrahedron $ABCD$. The surface area of each of the faces of $EFGH$ is $16\sqrt3$. Find the volume of $EFGH$.`, expression('128√2/3'), steps(
      'Find the scale', raw`Area goes by the square of the scale: $$\frac{16\sqrt3}{9\sqrt3} = \frac{16}{9}$$ So the scale is $\frac43$.`,
      'Cube it for volume', raw`$$\left(\tfrac43\right)^3 = \tfrac{64}{27}$$`,
      'Multiply', raw`$$\tfrac{64}{27} \cdot 18\sqrt2 = \tfrac{64 \cdot 2\sqrt2}{3} = \tfrac{128\sqrt2}{3}$$`,
      'Check', raw`The side is $6 \cdot \frac43 = 8$. A tetrahedron with side $s$ has volume $\frac{s^3\sqrt2}{12}$, and $\frac{512\sqrt2}{12} = \frac{128\sqrt2}{3}$.`),
    review('answer', raw`The answer key says $\dfrac{128\sqrt3}{2}$.`, raw`The answer is $\dfrac{128\sqrt2}{3}$.`, raw`The volume $18\sqrt2$ times $\frac{64}{27}$ is $\frac{128\sqrt2}{3}$, which is about 60.3. The key has the 2 and the 3 switched, and its value is about 110.9.`)),
  ],
});
