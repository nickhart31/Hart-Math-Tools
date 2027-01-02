// November 2006, Meet 2. See `older` in helpers.js.
import { raw, number, expression, values, steps, q, review, older2 } from './helpers.js';

export default older2('2006-11', 'November 2006', {
  ratio: [
    q(raw`In the multiplication below, $A$ is a place-holder for a single digit. Find $A$. $$\begin{array}{r} A\,5\,3 \\ \times \; 2\,3 \\ \hline 1\,A\,3\,1\,9 \end{array}$$`, number('7'), steps(
      'Write it as an equation', raw`$$23(100A + 53) = 10319 + 1000A$$`,
      'Solve', raw`$$2300A + 1219 = 10319 + 1000A$$ $$1300A = 9100$$ $$A = 7$$`,
      'Check', raw`$753(23) = 17319$`)),
    q(raw`If $\frac{3x + 2y}{11x - 4y} = \frac34$, find $\frac xy$ in simplest form.`, number('20/21'), steps(
      'Cross-multiply', raw`$$4(3x + 2y) = 3(11x - 4y)$$ $$12x + 8y = 33x - 12y$$`,
      'Solve for the ratio', raw`$$20y = 21x$$ $$\frac xy = \frac{20}{21}$$`)),
    q(raw`The safe load on a horizontal beam supported at both ends varies jointly as the breadth and the square of the depth and inversely as the length of the beam. If a 4 by 6 inch beam, 6 inch breadth, 8 feet long will support 1800 lbs safely, what is the safe load in lbs for a 3 by 8 inch beam, 3 inch breadth, 15 feet long? Both beams are of the same material.`, number('1920', { units: ['lbs', 'pounds'] }), steps(
      'Write the rule', raw`$$W = \frac{kbd^2}{L}$$`,
      'Find k', raw`The breadth is 6, so the depth is 4: $$1800 = \frac{k(6)(16)}{8}$$ $$k = 150$$`,
      'Use it', raw`$$\frac{150(3)(64)}{15} = 1920$$`)),
  ],
  sequences: [
    q(raw`Find the sum of the first 10 positive multiples of 7.`, number('385'), steps(
      'Take out the 7', raw`$$7(1 + 2 + \cdots + 10) = 7(55) = 385$$`)),
    q(raw`A person took a position in a firm with a starting salary of \$40,000 and yearly raises of \$600. If the person retires after 20 years with the firm, what will the person's total earnings be?`, number('914000', { units: ['dollars'], show: '$914,000' }), steps(
      'Find the last salary', raw`There are 19 raises: $$40000 + 19(600) = 51400$$`,
      'Add', raw`$$\tfrac{20}{2}(40000 + 51400) = 914000$$`)),
    q(raw`$x$, $x + 2$, and $x + 5$ are the first three terms of a geometric sequence. Which term of the sequence is $\frac{60x + 3}{x + 4}$?`, number('6', { units: ['th'] }), steps(
      'Find x', raw`$$(x + 2)^2 = x(x + 5)$$ $$x^2 + 4x + 4 = x^2 + 5x$$ $$x = 4$$`,
      'Find the sequence', raw`4, 6, 9 has a ratio of $\frac32$. The term to find is $\frac{243}{8}$.`,
      'Count the steps', raw`$$\tfrac{243}{8} \div 4 = \tfrac{243}{32} = \left(\tfrac32\right)^5$$ That is 5 steps after the 1st, so it is the 6th term.`)),
  ],
  counting: [
    q(raw`In how many ways can 5 students be placed in line, from first to last, if Ellen, one of the students, cannot be first?`, number('96', { units: ['ways'] }), steps(
      'Pick who is first', raw`4 choices`,
      'Place the others', raw`$4! = 24$ ways: $$4(24) = 96$$`)),
    q(raw`Every school day, Ms. Noether picks a two-student team to help with algebra class. Her class contains the minimum number of students to allow her to pick a unique two-student team each day of the 180 day school year. How many students are in Ms. Noether's class?`, number('20', { units: ['students'] }), steps(
      'Write what is needed', raw`$$\frac{n(n - 1)}{2} \ge 180$$ $$n(n - 1) \ge 360$$`,
      'Try numbers', raw`$19(18) = 342$ is too small. $20(19) = 380$ is enough, so $n = 20$.`)),
    q(raw`Find the sum of the numerical coefficients of all of the terms in the expansion of $(a + b + c)^5$ containing $c^2$ (and no higher power of $c$).`, number('80'), steps(
      'Choose where c comes from', raw`$c$ comes from 2 of the 5 factors: $\binom52 = 10$`,
      'Add the other coefficients', raw`The other 3 factors give $(a + b)^3$. With $a = b = 1$ its coefficients add to $2^3 = 8$.`,
      'Multiply', raw`$$10(8) = 80$$`),
    review('wording', raw`It asks for the terms “containing the factor $c^2$.”`, raw`It asks for $c^2$ and no higher power of $c$.`, raw`Terms with $c^3$, $c^4$ and $c^5$ have $c^2$ as a factor too. With them the sum would be 131. The key's 80 is for exactly $c^2$.`)),
  ],
  polynomials: [
    q(raw`What is the largest solution to the equation $x^3 - 48x^2 - x + 48 = 0$?`, number('48'), steps(
      'Group', raw`$$x^2(x - 48) - (x - 48) = 0$$`,
      'Factor', raw`$$(x - 48)(x - 1)(x + 1) = 0$$ The largest is 48.`)),
    q(raw`Solve for $x$: $$-144x^4 + 145x^2 - 36 = 0$$`, values('3/4', '-3/4', '2/3', '-2/3'), steps(
      'Use u for x²', raw`$$144u^2 - 145u + 36 = 0$$ $$(9u - 4)(16u - 9) = 0$$`,
      'Go back to x', raw`$x^2 = \frac49$ or $x^2 = \frac{9}{16}$, so $x$ is $\pm\frac23$ or $\pm\frac34$.`)),
    q(raw`$y = ax^2 + bx + c$ is the only quadratic equation that intersects with $$y = 2x^3 - \tfrac{11}{2}x^2 - x + \tfrac{13}{2}$$ at $x = -1$, 1 and 3. Find the product $abc$.`, number('1/4'), steps(
      'Find the three points', raw`At $-1$ the cubic is 0. At 1 it is 2. At 3 it is $54 - 49.5 - 3 + 6.5 = 8$.`,
      'Use the first two', raw`$$a - b + c = 0$$ $$a + b + c = 2$$ So $b = 1$ and $a + c = 1$.`,
      'Use the third', raw`$$9a + 3 + c = 8$$ $$9a + c = 5$$ Subtract: $8a = 4$, so $a = \frac12$ and $c = \frac12$.`,
      'Multiply', raw`$$\tfrac12(1)\left(\tfrac12\right) = \tfrac14$$`)),
  ],
  areas: [
    q(raw`The total surface area of a hemisphere including its base is $18.75\pi$. Find the measure of the length of the radius.`, number('2.5'), steps(
      'Write the area', raw`The round part is $2\pi r^2$ and the base is $\pi r^2$: $$3\pi r^2 = 18.75\pi$$`,
      'Solve', raw`$$r^2 = 6.25$$ $$r = 2.5$$`)),
    q(raw`An equilateral triangle is attached to the exterior of the lower base of a square, such that the side of the square and the side of the triangle coincide. Attached to the exterior of the upper base of the square is a semicircle, such that the diameter of the semicircle and the side of the square coincide. If a side of the square is 6 inches long, what is the area in square inches of the enclosed region made by the square, equilateral triangle and semicircle? Round your answer to the nearest 100th.`, expression('36 + 9√3 + 9π/2', { units: ['square inches', 'sq in', 'in^2'] }), steps(
      'Find each part', raw`The square is 36. The triangle is $\frac{36\sqrt3}{4} = 9\sqrt3$. The semicircle has a radius of 3, so it is $\frac92\pi$.`,
      'Add', raw`$$36 + 9\sqrt3 + 4.5\pi \approx 65.73$$`)),
    q(raw`The faces of a square pyramid are made of equilateral triangles and a square. Joining the midpoints of the lateral edges of this pyramid forms a square. If segments are drawn from the vertices of this smaller square to the center of the base, it will form another square pyramid. If the height of the larger pyramid is 6 units long, what is the volume of the smaller pyramid?`, number('18'), steps(
      'Find the big base', raw`All the edges are $s$. Half the base's diagonal is $\frac{s}{\sqrt2}$, so $h^2 = s^2 - \frac{s^2}{2}$ and $$36 = \frac{s^2}{2}$$ $$s^2 = 72$$`,
      'Find the small pyramid', raw`Its square has sides half as long, so its area is $72 \div 4 = 18$. It is half way up, so its height is 3.`,
      'Find the volume', raw`$$\tfrac13(18)(3) = 18$$`)),
  ],
});
