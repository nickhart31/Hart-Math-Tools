// December 1992, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, complex, all, steps, q, review, older3 } from './helpers.js';

export default older3('1992-12', 'December 1992', {
  probability: [
    q(raw`The sum of the first three terms in the expansion of $\left(\frac34 + \frac14\right)^6$ is $\frac{3^A7^B}{2^C}$. Find the sum of $A$, $B$ and $C$.`, number('17'), steps(
      'Write the three terms', raw`Each has $4^6$ on the bottom: $$\frac{3^6 + 6 \cdot 3^5 + 15 \cdot 3^4}{4^6}$$`,
      'Factor the top', raw`$$3^4(9 + 18 + 15) = 3^4 \cdot 42 = 3^5 \cdot 7 \cdot 2$$`,
      'Simplify', raw`$$\frac{3^5 \cdot 7 \cdot 2}{2^{12}} = \frac{3^5 \cdot 7}{2^{11}}$$`,
      'Add', raw`$$5 + 1 + 11 = 17$$`),
    review('wording', raw`The expansion is of $\left(\frac34 + \frac16\right)^6$.`, raw`The expansion is of $\left(\frac34 + \frac14\right)^6$.`, raw`With $\frac16$ the sum is $\frac{2241}{4096}$, and $2241 = 3^3 \cdot 83$ has no 7 in it. With $\frac14$ it has the right form and gives the key's 17.`)),
    q(raw`Urn I contains 5 red and 4 black balls. Urn II contains 4 red and 5 black balls. 2 balls are selected at random from the 18 balls. If both are red, what is the probability that both came from the same urn?`, number('4/9'), steps(
      'Count the red pairs', raw`There are 9 red balls: $$\tbinom92 = 36$$`,
      'Count pairs from one urn', raw`$$\tbinom52 + \tbinom42 = 10 + 6 = 16$$`,
      'Divide', raw`$$\tfrac{16}{36} = \tfrac49$$`)),
    q(raw`In how many ways can four envelopes be placed in three mailboxes, if each mailbox can obtain any number of envelopes? (All envelopes are the same.)`, number('15', { units: ['ways'] }), steps(
      'Use dividers', raw`Put 4 envelopes in a row and use 2 dividers to split them into 3 mailboxes. That is 6 places, and 2 are dividers.`,
      'Count', raw`$$\tbinom62 = 15$$`)),
  ],
  exponents: [
    q(raw`Determine the positive value of $A$ if $$15^6 \cdot 30^6 \cdot 18^6 = A^{12}$$`, number('90'), steps(
      'Take the 6th root', raw`$$15 \cdot 30 \cdot 18 = A^2$$ $$8100 = A^2$$`,
      'Take the square root', raw`$$A = 90$$`),
    review('wording', raw`It asks for “the value of $A$.”`, raw`It asks for the positive value of $A$.`, raw`$-90$ works too, because 12 is even. The key has only 90.`)),
    q(raw`If $$\sqrt[5]{64} \cdot \sqrt[4]{32} \cdot \sqrt[3]{16} = 2^{\frac AB}$$ where $A$ and $B$ are relatively prime, find $\frac AB$.`, number('227/60'), steps(
      'Write powers of 2', raw`$$2^{\frac65} \cdot 2^{\frac54} \cdot 2^{\frac43}$$`,
      'Add the exponents', raw`$$\frac{72 + 75 + 80}{60} = \frac{227}{60}$$`)),
    q(raw`Find all values of $x$ so that $$9^{x - 1} - 12 \cdot 3^{x - 2} + 3 = 0$$`, all('1', '2'), steps(
      'Use one power', raw`Let $u = 3^{x - 1}$. Then $9^{x - 1} = u^2$ and $12 \cdot 3^{x - 2} = 4u$.`,
      'Solve for u', raw`$$u^2 - 4u + 3 = 0$$ $$(u - 1)(u - 3) = 0$$`,
      'Go back to x', raw`$3^{x - 1} = 1$ gives $x = 1$. $3^{x - 1} = 3$ gives $x = 2$.`)),
  ],
  angles: [
    q(raw`In the figure, $DE = EF$ and $AD = AF$. $m\angle C = 37°$, $m\angle A = 34°$, and $m\angle G = 47°$. Find $m\angle ABH$.`, degrees('78'), steps(
      'Use triangle CEG', raw`$$m\angle E = 180 - 37 - 47 = 96$$`,
      'Find the two parts at D', raw`$DE = EF$, so $\angle EDF = (180 - 96) \div 2 = 42$. $AD = AF$, so $\angle ADF = (180 - 34) \div 2 = 73$.`,
      'Find angle CDB', raw`$$180 - (42 + 73) = 65$$`,
      'Use triangle CDB', raw`$$m\angle CBD = 180 - 37 - 65 = 78$$ $\angle ABH$ is vertical to it, so it is 78° too.`), { figure: 'o3-1992-3' }),
    q(raw`Quadrilateral $ABCD$ has right angles at $A$ and $C$. $\overline{BF}$ and $\overline{DE}$ are perpendicular to $\overline{AC}$. $AF = 3$, $BF = 5$, $FC = 7$. Find the length of $\overline{DE}$.`, number('21/5'), steps(
      'Find similar triangles', raw`At $A$, angles $BAF$ and $DAE$ make 90°, so triangles $ABF$ and $DAE$ are similar: $$\frac{AE}{DE} = \frac{BF}{AF} = \frac53$$`,
      'Do the same at C', raw`$$\frac{CE}{DE} = \frac{BF}{FC} = \frac57$$`,
      'Add along AC', raw`$AE + CE = 10$: $$DE\left(\tfrac53 + \tfrac57\right) = 10$$ $$\tfrac{50}{21}DE = 10$$ $$DE = \tfrac{21}{5}$$`), { figure: 'o3-1992-4' }),
    q(raw`In the figure, $BC = 15$, $CF : FE = 5 : 3$, $AE = 26$, and $BE = CD$. $\overline{BD}$ bisects $\angle ABC$. Find the length of $\overline{AD}$.`, number('21'), steps(
      'Use triangle BCE', raw`The bisector cuts the far side in the ratio of the other two: $$\frac{BC}{BE} = \frac{CF}{FE} = \frac53$$ $BC = 15$, so $BE = 9$ and $CD = 9$.`,
      'Use triangle ABC', raw`$AB = 26 + 9 = 35$: $$\frac{AD}{CD} = \frac{AB}{BC}$$ $$\frac{AD}{9} = \frac{35}{15}$$ $$AD = 21$$`),
    { figure: 'o3-1992-5', ...review('wording', raw`It gives the lengths $CF = 10$ and $FE = 6$.`, raw`It gives only the ratio $CF : FE = 5 : 3$.`, raw`No triangle has all of the PDF's lengths. With $BE = CD = 9$, $CE$ comes out as about 12.8, not 16. The ratio is all that the solution needs, and the answer is still the key's 21.`) }),
  ],
  complex: [
    q(raw`Find the complex conjugate of $$\frac{1}{4 + 3i}$$ Express your answer in simplest $a + bi$ form.`, complex('4/25 + 3i/25'), steps(
      'Write it in a + bi form', raw`$$\frac{1}{4 + 3i} \cdot \frac{4 - 3i}{4 - 3i} = \frac{4 - 3i}{25}$$`,
      'Switch the sign of the i part', raw`$$\frac{4}{25} + \frac{3}{25}i$$`)),
    q(raw`Find all values of $x$ for which $$2x^2 - ix + 1 = x^2 + 2ix + 3$$`, complex('i', '2i'), steps(
      'Bring it to one side', raw`$$x^2 - 3ix - 2 = 0$$`,
      'Factor', raw`$i + 2i = 3i$ and $i(2i) = -2$: $$(x - i)(x - 2i) = 0$$ So $x$ is $i$ or $2i$.`)),
    q(raw`If $x = -\frac12 + \frac{\sqrt3}{2}i$ and $y = -\frac12 - \frac{\sqrt3}{2}i$, then what does $x^7 + y^7$ equal, in simplest $a + bi$ form?`, complex('-1'), steps(
      'Cube them', raw`$x$ and $y$ both have size 1, at angles of 120° and 240°. Three times each angle is a whole number of turns, so $x^3 = 1$ and $y^3 = 1$.`,
      'Shrink the powers', raw`$$x^7 = (x^3)^2 \cdot x = x$$ $$y^7 = y$$`,
      'Add', raw`$$x + y = -\tfrac12 - \tfrac12 = -1$$`),
    review('answer', raw`The key says $\frac{59}{64} - \frac{70\sqrt3}{16}$.`, raw`The answer is $-1$.`, raw`$x$ and $y$ are the cube roots of 1, so $x^7 = x$ and $y^7 = y$. They add to $-1$.`)),
  ],
});
