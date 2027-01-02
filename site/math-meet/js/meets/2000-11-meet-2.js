// November 2000, Meet 2. See `older` in helpers.js.
import { raw, number, expression, values, steps, q, p, older2 } from './helpers.js';

export default older2('2000-11', 'November 2000', {
  ratio: [
    q(raw`Points $A$ through $F$ are evenly spaced on a number line. What common fraction, in simplest form, corresponds to point $E$?`, number('2/3'), steps(
      'Find the spacing', raw`There are 5 equal gaps from $\frac13$ to $\frac34$: $$\left(\tfrac34 - \tfrac13\right) \div 5 = \tfrac{5}{12} \div 5 = \tfrac{1}{12}$$`,
      'Go to E', raw`$E$ is one gap before $F$: $$\tfrac{9}{12} - \tfrac{1}{12} = \tfrac{8}{12} = \tfrac23$$`), { figure: 'o2-2000-3' }),
    q(raw`The ratio of females to males in a school band is 7 to 4. If three females and twelve males are absent from practice on a certain day, the ratio of females to males on that day becomes 5 to 2. How many members of the band attended practice on that day?`, number('84', { units: ['members'] }), steps(
      'Write an equation', raw`Let there be $7k$ females and $4k$ males: $$\frac{7k - 3}{4k - 12} = \frac52$$`,
      'Solve', raw`$$14k - 6 = 20k - 60$$ $$k = 9$$`,
      'Count who came', raw`$63 - 3 = 60$ females and $36 - 12 = 24$ males. That is 84.`)),
    q(raw`On my 11th birthday I planted a tree that was 3 feet tall and was estimated to grow steadily to 9 feet tall in 4 years. If I was $4\frac12$ feet tall when I planted the tree and I grew steadily to be $5\frac12$ feet tall by my 15th birthday, how old was I (to the nearest tenth) when I and my tree were the same height?`, number('12.2', { units: ['years old', 'years'] }), steps(
      'Find how fast each grows', raw`The tree grows $6 \div 4 = 1.5$ feet a year. I grow $1 \div 4 = 0.25$ feet a year.`,
      'Set the heights equal', raw`$$3 + 1.5t = 4.5 + 0.25t$$ $$1.25t = 1.5$$ $$t = 1.2$$`,
      'Find the age', raw`$$11 + 1.2 = 12.2$$`)),
  ],
  sequences: [
    q(raw`Which term of the series 7, 20, 33, … is 241?`, number('19', { units: ['th'] }), steps(
      'Count the steps of 13', raw`$$\frac{241 - 7}{13} = 18$$`,
      'Add the first term', raw`$18 + 1 = 19$, so it is the 19th term.`)),
    q(raw`By adding the same positive number to each of 30, 60, and 100, a geometric progression results. What is the constant that must be added?`, number('60'), steps(
      'Write an equation', raw`The middle number squared is the product of the ends: $$(60 + c)^2 = (30 + c)(100 + c)$$`,
      'Solve', raw`$$3600 + 120c = 3000 + 130c$$ $$c = 60$$`,
      'Check', raw`90, 120, 160 has a ratio of $\frac43$.`)),
    q(raw`The sum of an infinite geometric series with a common ratio $r$, where $r^2 < 1$, is 2. The sum of the cubes of the terms of the series is 24. Find the first term of the original series.`, number('3'), steps(
      'Write both sums', raw`The cubes have a ratio of $r^3$: $$\frac{a}{1 - r} = 2, \quad \frac{a^3}{1 - r^3} = 24$$`,
      'Put a = 2(1 - r) in the second', raw`$$8(1 - r)^3 = 24(1 - r)(1 + r + r^2)$$ $$(1 - r)^2 = 3(1 + r + r^2)$$`,
      'Solve', raw`$$2r^2 + 5r + 2 = 0$$ $$(2r + 1)(r + 2) = 0$$ $r^2 < 1$, so $r = -\frac12$.`,
      'Find a', raw`$$a = 2\left(1 + \tfrac12\right) = 3$$`)),
  ],
  counting: [
    q(raw`Assume that every seven-digit whole number is a possible telephone number, except those that begin with 0 or 1. What is the fraction of telephone numbers that begin with 9 and end with 0?`, number('1/80'), steps(
      'Look at the first digit', raw`It can be 2 to 9. That is 8 choices, and 1 of them is 9.`,
      'Look at the last digit', raw`1 of the 10 choices is 0.`,
      'Multiply', raw`$$\tfrac18 \cdot \tfrac{1}{10} = \tfrac{1}{80}$$`)),
    q(raw`In the expansion of $\left(a + a^{-1/2}\right)^7$, what is the coefficient of the term containing $a^{-1/2}$?`, number('21'), steps(
      'Write the power of a', raw`With $k$ of the second part, the power is $$(7 - k) - \tfrac k2$$`,
      'Set it equal', raw`$$7 - \tfrac{3k}{2} = -\tfrac12$$ $$k = 5$$`,
      'Find the coefficient', raw`$$\binom75 = 21$$`)),
    q(raw`A company with four senior partners and three junior partners wanted to form its management committees so that each committee had at least two senior partners and at most one junior partner. How many different committees could they form?`, number('44', { units: ['committees'] }), steps(
      'Choose the senior partners', raw`$$\binom42 + \binom43 + \binom44 = 6 + 4 + 1 = 11$$`,
      'Choose the junior partner', raw`None or one of 3: $1 + 3 = 4$ ways`,
      'Multiply', raw`$$11(4) = 44$$`)),
  ],
  polynomials: [
    q(raw`Find the remainder when $$6x^5 - x^4 - 35x^3 + 40x^2 - 17x + 33$$ is divided by $3x^3 - 5x^2 + 2x - 3$.`, expression('8x + 9'), steps(
      'Take away 2x² times the bottom', raw`That leaves $$9x^4 - 39x^3 + 46x^2 - 17x + 33$$`,
      'Take away 3x times the bottom', raw`That leaves $$-24x^3 + 40x^2 - 8x + 33$$`,
      'Take away -8 times the bottom', raw`$-8$ times the bottom is $-24x^3 + 40x^2 - 16x + 24$. That leaves $$8x + 9$$`)),
    q(raw`Find the zeroes of the polynomial $p(x)$ if $p(x) = 2x^3 - 5x^2 - 9x + 18$.`, values('3', '-2', '3/2'), steps(
      'Find a zero', raw`3 works: $54 - 45 - 27 + 18 = 0$`,
      'Divide by x - 3', raw`$$(x - 3)(2x^2 + x - 6)$$`,
      'Factor', raw`$$(x - 3)(2x - 3)(x + 2)$$ The zeroes are 3, $\frac32$ and $-2$.`)),
    q(raw`If $f(x) = x^3 - 3x^2 + kx - 5$ and $f(2) = f(-1) + 12$, find $f(3)$.`, number('7'), steps(
      'Find both values', raw`$$f(2) = 8 - 12 + 2k - 5 = 2k - 9$$ $$f(-1) = -1 - 3 - k - 5 = -k - 9$$`,
      'Solve for k', raw`$$2k - 9 = -k - 9 + 12$$ $$k = 4$$`,
      'Find f(3)', raw`$$27 - 27 + 12 - 5 = 7$$`)),
  ],
  areas: [
    q(raw`What is the ratio of the area of the shaded square to the area of the large square? (The figure is drawn to scale.)`, { type: 'ratio', value: '1:8' }, steps(
      'Cut out the bottom triangle', raw`The two diagonals cut the large square into 4 equal triangles. The bottom one is $\frac14$ of it.`,
      'Look inside it', raw`The shaded square touches the middle of each slanted side and the middle of the bottom. Cut the shaded square along its upright diagonal. The bottom triangle is then 4 equal small triangles, and 2 are shaded.`,
      'Multiply', raw`$$\tfrac12 \cdot \tfrac14 = \tfrac18$$`), { figure: 'o2-2000-3b' }),
    q(raw`A regular square pyramid has an altitude of 9 inches and a base perimeter of 8 feet. Find its lateral area in square inches.`, number('720'), steps(
      'Find the base edge', raw`8 feet is 96 inches, so each edge is 24 inches.`,
      'Find the slant height', raw`From the middle of the base to an edge is 12: $$\sqrt{9^2 + 12^2} = 15$$`,
      'Find the four triangles', raw`$$4 \cdot \tfrac12(24)(15) = 720$$`)),
    q(raw`A right circular cone is inscribed in a cube so that its base is tangent to the sides of the base of the cube and its vertex is at the center of the opposite face. Find the exact ratio of the volume of the cone to that of the cube.`, expression('π/12', { help: 'Type it as a fraction.' }), steps(
      'Give the cube a side of 2', raw`Its volume is 8. The cone has a radius of 1 and a height of 2.`,
      'Find the cone', raw`$$\tfrac13\pi(1)^2(2) = \tfrac{2\pi}{3}$$`,
      'Divide', raw`$$\tfrac{2\pi}{3} \div 8 = \tfrac{\pi}{12}$$`)),
  ],
});
