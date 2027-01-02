// December 1988, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, pair, complex, all, steps, q, review, older3 } from './helpers.js';

export default older3('1988-12', 'December 1988', {
  exponents: [
    q(raw`Find the value of $$\frac{6}{3^{-1} + 2^{-1}} + (1 - \sqrt2)^2 - 25^{-\frac12} + \sqrt[4]{64}$$`, number('10'), steps(
      'Work out the fraction', raw`$\frac13 + \frac12 = \frac56$, so $$6 \div \tfrac56 = \tfrac{36}{5}$$`,
      'Work out the other parts', raw`$$(1 - \sqrt2)^2 = 3 - 2\sqrt2$$ $$25^{-\frac12} = \tfrac15$$ $$\sqrt[4]{64} = \sqrt8 = 2\sqrt2$$`,
      'Add', raw`The roots cancel: $$\tfrac{36}{5} + 3 - \tfrac15 = 7 + 3 = 10$$`)),
    q(raw`Order these numbers from the smallest to the largest: $$3^{22}, \quad 4^{14}, \quad 9^{10}, \quad 8^{10}$$`, pair('4^14', '8^10', '9^10', '3^22'), steps(
      'Use small bases', raw`$$4^{14} = 2^{28}$$ $$8^{10} = 2^{30}$$ $$9^{10} = 3^{20}$$`,
      'Compare', raw`$2^{28} < 2^{30}$. Next, $2^{30} = 8^{10}$ is less than $9^{10} = 3^{20}$. Last, $3^{20} < 3^{22}$. $$4^{14} < 8^{10} < 9^{10} < 3^{22}$$`)),
    q(raw`Find the values of $x$ and $y$ so that $$25 \cdot 2^{x + 1} = 16y$$ $$2 \cdot 5^{x - 1} = 5y$$ Give your answer as $(x, y)$.`, pair('4', '50'), steps(
      'Get y from each equation', raw`$$y = \frac{25 \cdot 2^{x + 1}}{16} \qquad y = \frac{2 \cdot 5^{x - 1}}{5}$$`,
      'Put the powers together', raw`These are $25 \cdot 2^{x - 3}$ and $2 \cdot 5^{x - 2}$. Set them equal and divide both sides by 50: $$2^{x - 4} = 5^{x - 4}$$`,
      'Solve', raw`Powers of 2 and 5 match only when the exponent is 0, so $x = 4$. Then $$y = 25 \cdot 2 = 50$$`)),
  ],
  angles: [
    q(raw`Three lines meet at a point forming six angles, three of which have measures of $(3x + 6)°$, $(7x - 10)°$, and $(9x - 6)°$. If none of these angles have equal measure, find the numerical ratio of the smallest measure to the largest measure. Express your ratio in lowest terms.`, { type: 'ratio', value: '3:7' }, steps(
      'See how the angles fit', raw`The six angles come in three vertical pairs. Three different ones side by side make a straight line, which is 180°.`,
      'Solve', raw`$$19x - 10 = 180$$ $$x = 10$$`,
      'Compare', raw`The angles are 36°, 60° and 84°: $$36 : 84 = 3 : 7$$`)),
    q(raw`In triangle $ABC$, $\overline{AB} \cong \overline{AC}$, $m\angle A = 40°$, and point $O$ is within the triangle so that $\angle OBC \cong \angle OCA$. Find $m\angle BOC$ in degrees.`, degrees('110'), steps(
      'Find the base angles', raw`$$(180 - 40) \div 2 = 70$$ So $m\angle ACB = 70°$.`,
      'Look at triangle BOC', raw`$\angle OBC$ equals $\angle OCA$, so $$\begin{aligned} &m\angle OBC + m\angle OCB \\ &= m\angle OCA + m\angle OCB = 70 \end{aligned}$$`,
      'Subtract', raw`$$180 - 70 = 110$$`)),
    q(raw`$\overline{MN} \parallel \overrightarrow{PO}$, and $\overrightarrow{PO}$ bisects $\angle NPR$. $$\begin{aligned} MN &= x + 5 \\ MP &= \tfrac{4x}{5} + 12 \\ NP &= 2x - 12 \end{aligned}$$ Find the perimeter of $\triangle MNP$.`, number('81'), steps(
      'Use the parallel lines', raw`$\angle M$ and $\angle OPR$ are corresponding angles, and $\angle N$ and $\angle NPO$ are alternate interior angles. The bisector makes $\angle NPO = \angle OPR$, so $\angle M = \angle N$.`,
      'Use the equal sides', raw`The sides across from equal angles are equal, so $NP = MP$: $$2x - 12 = \tfrac45x + 12$$ $$\tfrac65x = 24$$ $$x = 20$$`,
      'Add the sides', raw`$$25 + 28 + 28 = 81$$`),
    { figure: 'o3-1988-5', ...review('wording', raw`It says that $PO$ bisects $\angle NOR$, and calls the third side “np.”`, raw`It says that $PO$ bisects $\angle NPR$, and calls the side $NP$.`, raw`In the figure the ray starts at $P$ and goes between $PN$ and $PR$. There is no angle $NOR$ for it to cut in half. The key's 81 fits $\angle NPR$.`) }),
  ],
  complex: [
    q(raw`Divide $6 + 3i$ by $2 + 4i$. Give your answer in $a + bi$ form.`, complex('6/5 - 9i/10'), steps(
      'Multiply by the conjugate', raw`$$\frac{(6 + 3i)(2 - 4i)}{(2 + 4i)(2 - 4i)} = \frac{12 - 24i + 6i + 12}{20}$$`,
      'Simplify', raw`$$\frac{24 - 18i}{20} = \frac65 - \frac{9}{10}i$$`)),
    q(raw`For what real values of $k$ will $(k + i)^4$ be a real number?`, all('0', '1', '-1'), steps(
      'Expand', raw`$$k^4 + 4k^3i - 6k^2 - 4ki + 1$$`,
      'Make the i part 0', raw`$$4k^3 - 4k = 0$$ $$4k(k - 1)(k + 1) = 0$$ So $k$ is 0, 1 or $-1$.`),
    review('wording', raw`It asks for values of $k$ with $k \ne -i$.`, raw`It asks for real values of $k$.`, raw`If $k$ can be a complex number, there are endlessly many answers, such as $k = 1 - i$. The key's 0, 1 and $-1$ are the real ones.`)),
    q(raw`Find a polynomial $f(x)$ of degree five with real number coefficients that has zeros of 1, $5i$, and $1 - i$. Make its leading coefficient 1, and multiply it out.`, expression('x^5 - 3x^4 + 29x^3 - 77x^2 + 100x - 50', { form: 'expanded' }), steps(
      'Find all five zeros', raw`With real coefficients, the conjugates $-5i$ and $1 + i$ are zeros too.`,
      'Multiply each pair', raw`$$(x - 5i)(x + 5i) = x^2 + 25$$ The other pair adds to 2 and multiplies to 2, so it gives $x^2 - 2x + 2$.`,
      'Multiply by x − 1', raw`$$\begin{aligned} &(x - 1)(x^2 - 2x + 2) \\ &= x^3 - 3x^2 + 4x - 2 \end{aligned}$$`,
      'Multiply by x² + 25', raw`$$\begin{aligned} &x^5 - 3x^4 + 29x^3 \\ &- 77x^2 + 100x - 50 \end{aligned}$$`)),
  ],
});
