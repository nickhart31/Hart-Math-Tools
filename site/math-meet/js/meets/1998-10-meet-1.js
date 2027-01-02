// October 1998, Meet 1. See `older` in helpers.js.
import { raw, number, interval, expression, values, all, steps, q, older } from './helpers.js';

export default older('1998-10', 'October 1998', {
  'star-operations': [
    q(raw`If $a * b$ is defined to equal $a\sqrt{7 + b}$, find $(2 * 2) * (3 * 2)$.`, number('24'), steps(
      'Work out each parentheses', raw`$$2 * 2 = 2\sqrt9 = 6$$ $$3 * 2 = 3\sqrt9 = 9$$`,
      'Use the rule again', raw`$$6 * 9 = 6\sqrt{16} = 6(4) = 24$$`)),
    q(raw`Let $\langle x \rangle$ equal the sum of all the positive odd integers less than or equal to $x$, for positive, even integer $x$. Example: $\langle 8 \rangle = 1 + 3 + 5 + 7 = 16$. Find $\langle \langle 12 \rangle + \langle 16 \rangle \rangle$.`, number('2500'), steps(
      'Find the pattern', raw`Up to $x$ there are $\frac x2$ odd numbers. The sum of the first $n$ odd numbers is $n^2$. In the example, $4^2 = 16$.`,
      'Work out the inside', raw`$$\langle 12 \rangle = 6^2 = 36$$ $$\langle 16 \rangle = 8^2 = 64$$ $$36 + 64 = 100$$`,
      'Work out the outside', raw`$$\langle 100 \rangle = 50^2 = 2500$$`)),
    q(raw`Define the process of “averaging” $a$ and $b$ to be calculating $\dfrac{a + b}{2}$. Suppose 1 and 2 are averaged, then the result is averaged with 3, then that result is averaged with 4, and so on until the number 10 is included. What is the final “average”? Express your answer as an improper common fraction in the form $\frac ab$ where $a$ and $b$ are relatively prime.`, number('4609/512'), steps(
      'Do the first few', raw`$$\tfrac{1 + 2}{2} = \tfrac32$$ $$\left(\tfrac32 + 3\right) \div 2 = \tfrac94$$ $$\left(\tfrac94 + 4\right) \div 2 = \tfrac{25}{8}$$`,
      'Look for a pattern', raw`After 2 it is $1 + \frac12$. After 3 it is $2 + \frac14$. After 4 it is $3 + \frac18$. After $n$ it is $$(n - 1) + \tfrac{1}{2^{n-1}}$$`,
      'See why it goes on', raw`Averaging $(n - 1) + \frac{1}{2^{n-1}}$ with $n + 1$ gives half of $2n$, which is $n$, plus half of the fraction. That is the next one in the pattern.`,
      'Use n = 10', raw`$$9 + \tfrac{1}{2^9} = 9 + \tfrac{1}{512} = \tfrac{4609}{512}$$`)),
  ],
  inequalities: [
    q(raw`Solve: $2 - x < x - 2$.`, interval('x > 2'), steps(
      'Get x on one side', raw`Add $x$ and 2 to both sides: $$4 < 2x$$`,
      'Divide by 2', raw`$$2 < x$$ That is $x > 2$.`,
      'Check', raw`At $x = 3$: $-1 < 1$ is true. At $x = 2$ both sides are 0, so 2 is left out.`)),
    q(raw`How many integers satisfy the inequality $|x + 3| > |5 - 2x|$?`, number('7'), steps(
      'Square both sides', raw`Neither side can be negative, so squaring keeps the order: $$(x + 3)^2 > (5 - 2x)^2$$`,
      'Factor the difference of squares', raw`$$(5 - 2x)^2 - (x + 3)^2 < 0$$ $$(2 - 3x)(8 - x) < 0$$`,
      'Solve', raw`The zeros are $\frac23$ and 8, and the signs differ between them: $$\tfrac23 < x < 8$$`,
      'Count the integers', raw`1, 2, 3, 4, 5, 6 and 7. There are **7**.`,
      'Check the ends', raw`At $x = 8$: $11 > 11$ is false. At $x = 0$: $3 > 5$ is false.`)),
    q(raw`Find all the values of $x$ which satisfy the equation $$\Big|1 - \big|1 - |1 - |1 - x||\big|\Big| = 0$$`, all('-2', '0', '2', '4'), steps(
      'Start from the outside', raw`An absolute value is 0 only when the inside is 0. So $$\big|1 - |1 - |1 - x||\big| = 1$$`,
      'Go in one level', raw`The inside is 1 or $-1$: $$|1 - |1 - x|| = 0 \text{ or } 2$$`,
      'Go in again', raw`If it is 0, then $|1 - x| = 1$. If it is 2, then $|1 - x|$ is 3 or $-1$, and $-1$ can't happen. So $|1 - x|$ is 1 or 3.`,
      'Solve for x', raw`$|1 - x| = 1$ gives $x = 0$ or $x = 2$. $|1 - x| = 3$ gives $x = -2$ or $x = 4$.`,
      'Check one', raw`For $x = 4$: $|1 - 4| = 3$, then $|1 - 3| = 2$, then $|1 - 2| = 1$, then $|1 - 1| = 0$.`)),
  ],
  matrices: [
    q(raw`If $$\begin{bmatrix} 1 & 2 & 3 & 4 \\ 0 & 1 & x & 3 \\ 0 & 0 & 1 & 2 \\ 0 & 0 & 0 & 1 \end{bmatrix} \cdot \begin{bmatrix} 0 \\ 1 \\ 2 \\ 3 \end{bmatrix} = \begin{bmatrix} 20 \\ 20 \\ 8 \\ 3 \end{bmatrix}$$ find $x$.`, number('5'), steps(
      'Use the row with x', raw`Row 2 times the column makes the second answer, 20: $$0(0) + 1(1) + x(2) + 3(3) = 20$$`,
      'Solve', raw`$$1 + 2x + 9 = 20$$ $$2x = 10$$ $$x = 5$$`,
      'Check another row', raw`Row 3: $1(2) + 2(3) = 8$, which matches.`)),
    q(raw`Two apples and a banana cost 75 cents. Five bananas and one apple cost \$1.14. Angus purchases some apples and some bananas. He pays the clerk two dollars and receives four cents change. There is no sales tax. How many total pieces of fruit did Angus buy?`, number('8'), steps(
      'Find the prices', raw`In cents: $$2a + b = 75$$ $$a + 5b = 114$$ The first gives $b = 75 - 2a$. Put it in the second: $$a + 375 - 10a = 114$$ $$9a = 261$$ So $a = 29$ and $b = 17$.`,
      'Write what Angus paid', raw`He paid $200 - 4 = 196$ cents for $m$ apples and $n$ bananas: $$29m + 17n = 196$$`,
      'Try each number of apples', raw`Take 29 cents away at a time: 167, 138, 109, 80, 51, 22. Only 51 is a multiple of 17. That is 5 apples and $51 \div 17 = 3$ bananas.`,
      'Add and check', raw`$5 + 3 = 8$ pieces. $5(29) + 3(17) = 145 + 51 = 196$.`)),
    q(raw`Determine all real values for $q$ for which $$\begin{vmatrix} q & 1 & q \\ 1 & q & 1 \\ 1 & 1 & q \end{vmatrix} = 0$$`, values('1', '-1'), steps(
      'Expand along the first row', raw`$$q(q^2 - 1)$$ $$-1(q - 1)$$ $$+q(1 - q)$$`,
      'Take out q − 1', raw`$q^2 - 1 = (q - 1)(q + 1)$, and $q(1 - q) = -q(q - 1)$: $$(q - 1)\left[q(q + 1) - 1 - q\right]$$ $$= (q - 1)(q^2 - 1)$$`,
      'Solve', raw`$$(q - 1)^2(q + 1) = 0$$ So $q = 1$ or $q = -1$.`,
      'Check', raw`With $q = 1$ all the rows are the same, and with $q = -1$ row 2 is $-1$ times row 1. Both make the determinant 0.`)),
  ],
  'number-theory': [
    q(raw`Three primes $p$, $q$, and $r$ satisfy $p + q = r$ and $1 < p < q$. Find the value of $p$.`, number('2'), steps(
      'Think about odd and even', raw`Every prime but 2 is odd. If $p$ and $q$ were both odd, $r$ would be even and bigger than 2, so it would not be prime.`,
      'Find the even one', raw`So one of $p$ and $q$ is 2. $p$ is the smaller one, so $p = 2$.`,
      'Check', raw`$2 + 3 = 5$ works, and so does $2 + 5 = 7$.`)),
    q(raw`In this addition problem in base 17, $t$ and $y$ are the only unknowns. Find the value of $2t + 3y$ in base 17. $$\begin{array}{r} 34B \\ 7t5 \\ 35A \\ 2yt \\ \hline Gt0 \end{array}$$`, number('20', { units: ['(base 17)', 'base 17', 'base seventeen', '_17'] }), steps(
      'Know the digits', raw`Base 17 needs digits past 9: $A = 10$, $B = 11$, and so on to $G = 16$.`,
      'Add the ones column', raw`$$11 + 5 + 10 + t = 26 + t$$ It ends in 0, so it is a multiple of 17. The digit $t$ is at most 16, so $26 + t = 34$ and $t = 8$. Carry 2.`,
      'Add the next column', raw`$$2 + 4 + 8 + 5 + y = 19 + y$$ It ends in $t = 8$, so it is $17 + 8 = 25$. That makes $y = 6$. Carry 1.`,
      'Check the last column', raw`$1 + 3 + 7 + 3 + 2 = 16$, which is $G$.`,
      'Find the value in base 17', raw`$$2(8) + 3(6) = 34$$ 34 is 2 seventeens and 0 ones, so it is $20_{17}$.`)),
    q(raw`Find the value of $$\sqrt{12 + \sqrt{12 + \sqrt{12 + \sqrt{12 + \cdots}}}}$$`, number('4'), steps(
      'Give it a name', raw`Call the whole thing $x$. Under the first root there is $12 +$ the same thing again: $$x = \sqrt{12 + x}$$`,
      'Square both sides', raw`$$x^2 = 12 + x$$ $$x^2 - x - 12 = 0$$ $$(x - 4)(x + 3) = 0$$`,
      'Pick the answer', raw`A square root is never negative, so $x = 4$.`,
      'Check', raw`$\sqrt{12 + 4} = 4$.`)),
  ],
  similarity: [
    q(raw`Points $D$ and $E$ trisect side $\overline{AB}$ in $\triangle ABC$. Lengths are as marked. Find the length of segment $\overline{EG}$.`, number('6'), steps(
      'Find similar triangles', raw`Triangles $AEG$ and $ABC$ share angle $A$, and both have a right angle. So they are similar.`,
      'Find the scale', raw`$D$ and $E$ cut $AB$ into three equal parts, so $AE$ is $\frac23$ of $AB$.`,
      'Find EG', raw`$EG$ matches $BC = 9$: $$EG = \tfrac23(9) = 6$$`,
      'Check', raw`$AE = 8$ and $EG = 6$, so $AG = 10$. That fits $FG = 5$, because $F$ is halfway from $A$ to $G$.`), { figure: 'o-1998-3' }),
    q(raw`Point $X$ on $\overline{AB}$ is 48 units from segment $\overline{CD}$. Find the length of $\overline{AX}$.`, number('40'), steps(
      'Find AB', raw`Drop a line straight down from $B$ to $AD$. It makes a right triangle with legs 30 and $80 - 40 = 40$. Its hypotenuse is $AB = 50$.`,
      'Measure sideways', raw`$A$ is 80 from $CD$, $B$ is 40, and $X$ is 48. Going from $A$ to $X$ moves $80 - 48 = 32$ sideways, out of 40.`,
      'Use similar triangles', raw`$$\frac{AX}{50} = \frac{32}{40}$$ $$AX = 40$$`,
      'Check', raw`$X$ is $\frac45$ of the way from $A$ to $B$, and $80 - \frac45(40) = 48$.`), { figure: 'o-1998-4' }),
    q(raw`There are three segments that can be drawn inside a 3-4-5 triangle parallel to one of the sides such that each will divide the area of the triangle in half. Find the exact length of the shortest of these segments. Express the answer in exact and correct form.`, expression('3√2/2', { form: 'simplest' }), steps(
      'Find the scale', raw`Each segment cuts off a small triangle that is similar to the big one, with half the area. Sides go by the square root of the area, so the scale is $$\sqrt{\tfrac12} = \tfrac{1}{\sqrt2}$$`,
      'Pick the shortest', raw`Each segment is the side it is parallel to, times the scale. The shortest side is 3: $$\frac{3}{\sqrt2}$$`,
      'Clear the root from the bottom', raw`Multiply the top and bottom by $\sqrt2$: $$\frac{3\sqrt2}{2}$$ That is about 2.12.`)),
  ],
});
