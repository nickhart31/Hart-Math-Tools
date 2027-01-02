// December 1993, Meet 3. Its complex numbers round is dated March 1994, in the same school year. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, all, steps, q, review, older3 } from './helpers.js';

export default older3('1993-12-lines', 'December 1993', {
  probability: [
    q(raw`When students get sodas from a machine at a certain school, 3 out of every 5 students choose a Pepsi. What is the probability that, of the next 5 students who get a soda, 3 get a Pepsi and 2 do not? Express your answer as a fraction in simplest form.`, number('216/625'), steps(
      'Count the orders', raw`3 of the 5 get a Pepsi: $\binom53 = 10$ orders.`,
      'Multiply', raw`$$10\left(\tfrac35\right)^3\left(\tfrac25\right)^2 = 10 \cdot \tfrac{108}{3125} = \tfrac{216}{625}$$`)),
    q(raw`The Acme Electronics Company ordered 1000 computer chips. Of those, 600 were purchased from supplier A, 300 from supplier B, and 100 from supplier C. It is known that 10% of supplier A's chips, 20% of supplier B's chips, and 25% of supplier C's chips are defective. If a chip selected at random is good, what is the probability that it came from supplier B? Give your answer as a fraction in simplest form.`, number('16/57'), steps(
      'Count the good chips', raw`From A: $0.9(600) = 540$. From B: $0.8(300) = 240$. From C: $0.75(100) = 75$.`,
      'Divide', raw`$$\frac{240}{540 + 240 + 75} = \frac{240}{855} = \frac{16}{57}$$`)),
    q(raw`The digits 0, 1, 2, 3, 5, 7 are used to make all possible 3-digit numbers with distinct digits. If a number is selected at random from this set, what is the probability that it is even and greater than 300?`, number('6/25'), steps(
      'Count all the numbers', raw`The first digit can't be 0: $$5 \cdot 5 \cdot 4 = 100$$`,
      'Count the ones that work', raw`The first digit is 3, 5 or 7. The last is 0 or 2. Then 4 digits are left for the middle: $$3 \cdot 2 \cdot 4 = 24$$`,
      'Divide', raw`$$\tfrac{24}{100} = \tfrac{6}{25}$$`)),
  ],
  exponents: [
    q(raw`Simplify: $$\sqrt{8 - \cfrac{7}{6 - \cfrac{5}{4 - \frac32}}}$$`, number('5/2'), steps(
      'Start at the bottom', raw`$$4 - \tfrac32 = \tfrac52$$ $$5 \div \tfrac52 = 2$$`,
      'Work up', raw`$$6 - 2 = 4$$ $$8 - \tfrac74 = \tfrac{25}{4}$$`,
      'Take the root', raw`$$\sqrt{\tfrac{25}{4}} = \tfrac52$$`)),
    q(raw`For what value of $x$ does $$54^{n - 1} \cdot 10^{n + 1} = 15^{n + 1} \cdot 6^{2n - 1} \cdot x$$`, number('2/27'), steps(
      'Break up the left side', raw`$54 = 2 \cdot 3^3$ and $10 = 2 \cdot 5$: $$2^{2n} \cdot 3^{3n - 3} \cdot 5^{n + 1}$$`,
      'Break up the right side', raw`$$2^{2n - 1} \cdot 3^{3n} \cdot 5^{n + 1} \cdot x$$`,
      'Divide', raw`$$x = 2^1 \cdot 3^{-3} = \tfrac{2}{27}$$`)),
    q(raw`Find all values of $w$ such that $$9^w - 28 \cdot 3^{w - 1} = -3$$`, all('-1', '2'), steps(
      'Use one power', raw`Let $u = 3^w$: $$u^2 - \tfrac{28}{3}u + 3 = 0$$ $$3u^2 - 28u + 9 = 0$$`,
      'Factor', raw`$$(3u - 1)(u - 9) = 0$$`,
      'Go back to w', raw`$3^w = \frac13$ gives $w = -1$. $3^w = 9$ gives $w = 2$.`)),
  ],
  angles: [
    q(raw`Let $ABCDEFGHIJ$ be a regular decagon. Its sides are extended to make a star. Find the sum of the angles at the 10 points of the star, $K$ through $T$.`, degrees('1080'), steps(
      'Find the exterior angle', raw`$$360 \div 10 = 36$$`,
      'Find one point', raw`Each point is the top of a triangle on a side of the decagon. Its two base angles are exterior angles: $$180 - 36 - 36 = 108$$`,
      'Multiply', raw`$$10(108) = 1080$$`), { figure: 'o3-1993-3' }),
    q(raw`A regular convex polygon has 20 diagonals. If the length of the longest diagonal is $x$ units, find the length of the shortest diagonal in terms of $x$.`, expression('x√2/2'), steps(
      'Find the polygon', raw`$$\frac{n(n - 3)}{2} = 20$$ $$n = 8$$`,
      'Use the circle around it', raw`The longest diagonal is a diameter, so the radius is $\frac x2$.`,
      'Find the shortest', raw`It skips one corner, so the radii to its ends make a 90° angle: $$\tfrac x2 \cdot \sqrt2 = \frac{x\sqrt2}{2}$$`)),
    q(raw`In the figure, $CD = DE = AE$, $AC = AB$, and $CE = CB$. Find the measure of $\angle ECB$.`, degrees('45'), steps(
      'Use the equal sides', raw`Let $\angle A = a$. $AE = DE$, so $\angle ADE = a$. Then $\angle CDE = 180 - a$, and $CD = DE$ makes $\angle DCE = \frac a2$.`,
      'Find the angle at B', raw`$\angle CEB$ is outside triangle $ACE$: $a + \frac a2 = \frac{3a}{2}$. $CE = CB$, so $\angle B = \frac{3a}{2}$ too. $AC = AB$, so $\angle ACB = \frac{3a}{2}$.`,
      'Solve', raw`$$a + \tfrac{3a}{2} + \tfrac{3a}{2} = 180$$ $$a = 45$$`,
      'Subtract', raw`$$\angle ECB = \tfrac{3a}{2} - \tfrac a2 = a = 45$$`), { figure: 'o3-1993-5' }),
  ],
  complex: [
    q(raw`If $z_1 = 2 - 3i$ and $z_2 = -4 - i$, find $\frac{3z_1}{2z_2}$. Express your answer in $a + bi$ form.`, complex('-15/34 + 21i/17'), steps(
      'Put the numbers in', raw`$$\frac{6 - 9i}{-8 - 2i}$$`,
      'Multiply by the conjugate', raw`$$\frac{(6 - 9i)(-8 + 2i)}{64 + 4} = \frac{-30 + 84i}{68}$$`,
      'Simplify', raw`$$-\frac{15}{34} + \frac{21}{17}i$$`)),
    q(raw`One of the roots of the equation below is $-i$. What are the others? $$z^3 + 3z^2 - iz^2 - 3iz + 2z + 6 = 0$$`, { ...complex('-3', '2i'), show: '-3 and 2i' }, steps(
      'Group', raw`$$z^2(z + 3) - iz(z + 3) + 2(z + 3) = 0$$ $$(z + 3)(z^2 - iz + 2) = 0$$`,
      'Factor the rest', raw`$i - 2i = -i$ and $i(-2i) = 2$: $$(z + 3)(z + i)(z - 2i) = 0$$`,
      'Read the others', raw`They are $-3$ and $2i$.`)),
    q(raw`Find the 6 roots of the equation $z^6 = -1$.`, { ...complex('i', '-i', '√3/2 + i/2', '√3/2 - i/2', '-√3/2 + i/2', '-√3/2 - i/2'), show: '±i, √3/2 ± i/2, -√3/2 ± i/2' }, steps(
      'Use angles', raw`$-1$ has size 1 at an angle of 180°. The roots have size 1, at $180 \div 6 = 30°$ and every 60° after that: 30°, 90°, 150°, 210°, 270°, 330°.`,
      'Write each one', raw`90° and 270° are $\pm i$. The others are $$\pm\frac{\sqrt3}{2} \pm \frac12i$$ with every mix of signs.`),
    review('wording', raw`The equation is $z^6 = -i$.`, raw`The equation is $z^6 = -1$.`, raw`The key's roots, such as $i$, solve $z^6 = -1$: $i^6 = -1$. For $-i$ the roots would be at 45°, 105°, 165° and so on.`)),
  ],
});
