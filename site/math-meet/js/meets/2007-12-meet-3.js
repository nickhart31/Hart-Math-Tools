// December 2007, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, steps, q, review, older3 } from './helpers.js';

export default older3('2007-12', 'December 2007', {
  probability: [
    q(raw`Byron has 2 nickels, 3 dimes and a quarter in his pocket. He draws out two coins. What is the probability that he has at least 20 cents in his hand?`, number('8/15'), steps(
      'Count the pairs that work', raw`Two dimes: 3 pairs. The quarter with any other coin: 5 pairs. That is 8.`,
      'Divide', raw`$\binom62 = 15$: $$\tfrac{8}{15}$$`)),
    q(raw`In an ultimate game, the first to score 15 goals wins. If one team leads another team 13 to 11, and if each team has an equal likelihood of scoring each goal, find the probability the team with 13 goals will win the game. Express the answer in simplest form.`, number('13/16'), steps(
      'Pretend 5 more goals are scored', raw`The team with 13 needs 2 and the other needs 4. In 5 goals, exactly one of them gets there.`,
      'Find the chance that the leader loses', raw`It scores 0 or 1 of the 5: $$\frac{1 + 5}{32} = \frac{3}{16}$$`,
      'Subtract from 1', raw`$$1 - \tfrac{3}{16} = \tfrac{13}{16}$$`)),
    q(raw`A basket contains $N$ marbles, including $R$ red marbles and $B$ blue marbles, so that $R + B = N$. There are more red marbles than blue. The probability that two marbles randomly selected without replacement from the basket will be the same color is exactly $\frac12$. Find $R - B$ in terms of $N$.`, expression('√n'), steps(
      'Write the chance that they differ', raw`It is $\frac12$ too: $$\frac{2RB}{N(N - 1)} = \frac12$$ $$4RB = N^2 - N$$`,
      'Use (R − B)²', raw`$$(R - B)^2 = (R + B)^2 - 4RB$$ $$= N^2 - (N^2 - N) = N$$`,
      'Take the root', raw`$$R - B = \sqrt N$$`),
    review('wording', raw`It doesn't say which color has more.`, raw`It says there are more red marbles than blue.`, raw`Without that, $R - B$ could be $-\sqrt N$ too. The key has only $\sqrt N$.`)),
  ],
  exponents: [
    q(raw`Find $\left(\frac{144}{225}\right)^{-\frac12}$. Express it in simplest form.`, number('5/4'), steps(
      'Flip it', raw`$$\left(\tfrac{225}{144}\right)^{\frac12} = \tfrac{15}{12} = \tfrac54$$`)),
    q(raw`Find the value of $\sqrt{5 - 2\sqrt6}$ in the form $\sqrt A - \sqrt B$, where $A$ and $B$ are both integers.`, expression('√3 - √2', { form: 'simplest' }), steps(
      'Square the form', raw`$$(\sqrt A - \sqrt B)^2 = A + B - 2\sqrt{AB}$$ So $A + B = 5$ and $AB = 6$.`,
      'Find A and B', raw`They are 3 and 2. The bigger one goes first: $$\sqrt3 - \sqrt2$$`)),
    q(raw`Solve for $x$ if $$\sqrt{3x + \sqrt{2 - 2x}} = \sqrt{1 - x}$$`, number('-1/8'), steps(
      'Square both sides', raw`$$3x + \sqrt{2 - 2x} = 1 - x$$ $$\sqrt{2 - 2x} = 1 - 4x$$`,
      'Square again', raw`$$2 - 2x = 1 - 8x + 16x^2$$ $$16x^2 - 6x - 1 = 0$$ $$(8x + 1)(2x - 1) = 0$$`,
      'Check', raw`At $\frac12$, $1 - 4x = -1$, so it fails. At $-\frac18$: $\sqrt{2.25} = 1.5$ and $1 + 0.5 = 1.5$.`)),
  ],
  angles: [
    q(raw`A solid figure has 8 faces. Two of the faces are congruent regular hexagons in horizontal planes, and the other six are congruent rectangles in vertical planes. How many diagonals can be drawn between the vertices of the solid that pass through the interior of it?`, number('18', { units: ['diagonals'] }), steps(
      'Look at one top corner', raw`A diagonal through the inside goes from the top to the bottom. From a top corner, skip the corner right below it and the two next to that one, because those lines are on a face. 3 are left.`,
      'Multiply', raw`$$6 \cdot 3 = 18$$`)),
    q(raw`$A$, $B$, and $C$ are vertices of a regular polygon with $N$ sides, part of which is shown in the drawing. $O$ is its center, and $\alpha = m\angle ABC$. Find the sum of angles $\theta$, $\varphi$, $\alpha$, $\beta$, and $\gamma$.`, degrees('360'), steps(
      'Put α and γ together', raw`They make a straight line: 180°.`,
      'Put the others together', raw`Triangles $AOB$ and $BOC$ match, so $\beta = \angle OBA$. Then $\theta$, $\varphi$ and $\beta$ are the three angles of triangle $AOB$: 180°.`,
      'Add', raw`$$180 + 180 = 360$$`), { figure: 'o3-2007-4' }),
    q(raw`Quadrilateral $ABCD$ has the property that all four vertices are equidistant from a point in the plane containing $ABCD$. If the measure of angle $A$ is 70°, find the measure of angle $C$.`, degrees('110'), steps(
      'See the circle', raw`The four corners are on a circle around that point. Opposite angles of a quadrilateral in a circle add to 180°: $$180 - 70 = 110$$`)),
  ],
  complex: [
    q(raw`Express in simplest form: $(2i - 4i^2)(i^3 - 1)$`, complex('-2 - 6i'), steps(
      'Shrink the powers', raw`$$(2i + 4)(-i - 1)$$`,
      'Multiply', raw`$$2 - 2i - 4i - 4 = -2 - 6i$$`)),
    q(raw`Find the value of $y - x$ for real numbers $x$ and $y$, if $$(8 + 9i)x + (12i - 11)y = 96i - 23$$`, number('1'), steps(
      'Split it', raw`$$8x - 11y = -23$$ $$9x + 12y = 96$$`,
      'Solve', raw`The second is $3x + 4y = 32$. $x = 4$ and $y = 5$ fit both: $32 - 55 = -23$ and $12 + 20 = 32$.`,
      'Subtract', raw`$$5 - 4 = 1$$`)),
    q(raw`Find the polynomial $P(x)$ with the least degree so that $P(x) = 0$ has both $1 - i$ and $-1 + i$ as roots. It has real coefficients and a leading coefficient of 1.`, expression('x^4 + 4', { form: 'expanded' }), steps(
      'Find all the roots', raw`With real coefficients, the conjugates $1 + i$ and $-1 - i$ are roots too.`,
      'Multiply each pair', raw`$$(x^2 - 2x + 2)(x^2 + 2x + 2)$$`,
      'Multiply', raw`$$(x^2 + 2)^2 - (2x)^2 = x^4 + 4$$`)),
  ],
  percent: [
    q(raw`$X$ is 75% of $Y$ and 50% of $(Y + 10)$. What percent is $(Y - 5)$ of $(X + 10)$?`, number('60', { units: ['%', 'percent'], show: '60%' }), steps(
      'Find Y and X', raw`$$0.75Y = 0.5Y + 5$$ $$Y = 20 \qquad X = 15$$`,
      'Divide', raw`$$\tfrac{15}{25} = 0.6$$ That is 60%.`)),
    q(raw`Anca buys shares on the commodities market at 20% margin, meaning she foots 20% of the purchase price and borrows the other 80%. The shares increase 40% in value and Anca sells, using part of the proceeds to satisfy her interest-free loan. By what percent does Anca profit on her investment?`, number('200', { units: ['%', 'percent'], show: '200%' }), steps(
      'Use a price of $100', raw`She puts in \$20 and borrows \$80. She sells for \$140 and pays back \$80, so she has \$60.`,
      'Compare', raw`Her profit is \$40 on \$20: $$40 \div 20 = 2$$ That is 200%.`)),
    q(raw`It takes Sam 3 hours and 18 minutes to mow the lawn, moving at an average speed of $\frac34$ miles per hour and cutting a swath of grass on average 20 inches wide. How many acres are in the lawn? Hint: there are 640 acres in a square mile.`, number('1/2', { units: ['acres', 'acre'] }), steps(
      'Find how far he walks', raw`$$3.3(0.75) = 2.475 \text{ miles}$$`,
      'Change the width to miles', raw`A mile is 63,360 inches: $$\tfrac{20}{63360} = \tfrac{1}{3168}$$`,
      'Find the acres', raw`$$2.475 \cdot \tfrac{1}{3168} \cdot 640 = 0.5$$`)),
  ],
});
