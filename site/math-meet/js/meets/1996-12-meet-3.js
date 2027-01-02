// December 1996, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, steps, q, review, older3 } from './helpers.js';

export default older3('1996-12', 'December 1996', {
  probability: [
    q(raw`Rob has a nickel, 2 dimes and 2 quarters in his pocket. If he selects 3 coins at random, what is the probability that he gets 40 cents? Express the answer in simplest fractional form.`, number('2/5'), steps(
      'Find what makes 40 cents', raw`Only a nickel, a dime and a quarter: $1 \cdot 2 \cdot 2 = 4$ ways.`,
      'Divide', raw`There are $\binom53 = 10$ ways to pick 3 coins: $$\tfrac{4}{10} = \tfrac25$$`)),
    q(raw`The data below is a sample of weights of girls at Bronton High School, which has 240 girls enrolled. Determine the sample standard deviation for the data. Round to the nearest hundredth. $$\begin{array}{ccccc} 128 & 130 & 108 & 116 & 141 \\ 133 & 112 & 129 & 119 & 102 \\ 142 & 125 & 130 & 128 & 113 \\ 106 & 156 & 141 & 145 & 125 \\ 121 & 124 & 123 & 109 & 116 \end{array}$$`, number('13.35'), steps(
      'Find the mean', raw`The 25 weights add to 3122: $$3122 \div 25 = 124.88$$`,
      'Add the squares of the gaps', raw`Subtract the mean from each weight, square it, and add: $$4276.64$$`,
      'Divide by 24', raw`It is a sample, so divide by 1 less than 25: $$4276.64 \div 24 \approx 178.19$$`,
      'Take the root', raw`$$\sqrt{178.19} \approx 13.35$$ A calculator does all of this in one step.`)),
    q(raw`Tickets are numbered from 100 to 400. If a ticket is chosen at random, what is the probability that the number is a multiple of 3 or 5 but not both? Give the exact answer.`, number('121/301'), steps(
      'Count the tickets', raw`$$400 - 100 + 1 = 301$$`,
      'Count the multiples', raw`Of 3: $133 - 33 = 100$. Of 5: $80 - 19 = 61$. Of 15: $26 - 6 = 20$.`,
      'Take out the ones in both', raw`The 20 are in both lists, so take them out of each: $$80 + 41 = 121$$`,
      'Divide', raw`$$\tfrac{121}{301}$$`)),
  ],
  exponents: [
    q(raw`If $a^ba^c(a^2)^b(a^{3c})^2 = a^p$, find $p$ in terms of $b$ and $c$ in simplest form.`, expression('3b + 7c'), steps(
      'Multiply powers of powers', raw`$$a^b \cdot a^c \cdot a^{2b} \cdot a^{6c}$$`,
      'Add the exponents', raw`$$b + c + 2b + 6c = 3b + 7c$$`)),
    q(raw`$a^3 \cdot 2^b \cdot c^2 = 21{,}600$ where $a$, $b$ and $c$ are prime integers. Determine the value of $$(a - b)^3(c - a)^3$$`, number('-64'), steps(
      'Factor 21,600', raw`$$21600 = 3^3 \cdot 2^5 \cdot 5^2$$ So $a = 3$, $b = 5$ and $c = 5$.`,
      'Put them in', raw`$$(-2)^3(2)^3 = -64$$`)),
    q(raw`Express in simplest form: $$\sqrt[n]{\frac{54 \cdot 5^{n + 2}}{25 \cdot 3^{2n + 3} \cdot 2^{3n + 1}}}$$`, number('5/72'), steps(
      'Break up the numbers', raw`$54 = 2 \cdot 3^3$ and $25 = 5^2$: $$\frac{2 \cdot 3^3 \cdot 5^{n + 2}}{5^2 \cdot 3^{2n + 3} \cdot 2^{3n + 1}}$$`,
      'Subtract exponents', raw`$$\frac{5^n}{3^{2n} \cdot 2^{3n}}$$`,
      'Take the nth root', raw`$$\frac{5}{3^2 \cdot 2^3} = \frac{5}{72}$$`)),
  ],
  angles: [
    q(raw`What is the maximum number of segments that can be drawn to connect 6 different points?`, number('15', { units: ['segments'] }), steps(
      'Count the pairs', raw`$$\frac{6 \cdot 5}{2} = 15$$`)),
    q(raw`$QRSTV$ is a regular pentagon, and the rest of the figure is as drawn. $TS = 20$, and $\overline{QL}$ is the altitude to $\overline{MN}$. If $ML = p$ and the perimeter of pentagon $ABCDE$ is $x$, find $x$ as a power of $p$.`, expression('p^2'), steps(
      'Find how the pentagons shrink', raw`The diagonals of a regular pentagon make a smaller one inside. Its side is the big side times $$k = \frac{3 - \sqrt5}{2}$$`,
      'Find p', raw`$MN$ is a side of the first small pentagon, so $MN = 20k$. $L$ is its middle: $$p = 10k$$`,
      'Find x', raw`A side of $ABCDE$ is $20k^2$: $$x = 5(20k^2) = 100k^2$$`,
      'Compare', raw`$$100k^2 = (10k)^2 = p^2$$ It is $10pk$ too, which is $5p(3 - \sqrt5)$.`),
    { figure: 'o3-1996-4', ...review('wording', raw`It asks for $x$ “in terms of $p$.”`, raw`It asks for $x$ as a power of $p$.`, raw`The key's $p^2$ is right only because $TS = 20$. Another right answer in terms of $p$ is $5p(3 - \sqrt5)$, so the question now says which one it wants.`) }),
    q(raw`In triangle $ABC$, $AC = CD = AE$ and $m\angle B = 45°$. If $m$ is the measure of angle $ACD$, and $n$ is the measure of angle $CAE$, find the value of $m + n$, in degrees.`, degrees('90'), steps(
      'Write m and n', raw`$AC = CD$, so $\angle CDA = \angle A$ and $m = 180 - 2A$. $AC = AE$, so $\angle AEC = \angle C$ and $n = 180 - 2C$.`,
      'Add', raw`$A + C = 180 - 45 = 135$, so $$m + n = 360 - 2(135) = 90$$`), { figure: 'o3-1996-5' }),
  ],
  complex: [
    q(raw`If $A = 3 + 5i$, $B = 7 - 2i$, $C = 8 + 4i$, then determine in $a + bi$ form the value of $A - BC$.`, complex('-61 - 7i'), steps(
      'Multiply B and C', raw`$$56 + 28i - 16i + 8 = 64 + 12i$$`,
      'Subtract', raw`$$3 + 5i - 64 - 12i = -61 - 7i$$`)),
    q(raw`Evaluate $$(-1 - \sqrt3i)^7$$`, complex('-64 - 64√3i'), steps(
      'Cube it', raw`$$(-1 - \sqrt3i)^2 = -2 + 2\sqrt3i$$ $$(-2 + 2\sqrt3i)(-1 - \sqrt3i) = 2 + 6 = 8$$`,
      'Use it twice', raw`The 6th power is $8^2 = 64$, and there is one more factor: $$64(-1 - \sqrt3i) = -64 - 64\sqrt3i$$`)),
    q(raw`Find the two square roots of $5 + 12i$.`, complex('3 + 2i', '-3 - 2i'), steps(
      'Write two equations', raw`Let $(a + bi)^2 = 5 + 12i$: $$a^2 - b^2 = 5$$ $$2ab = 12$$`,
      'Solve', raw`$ab = 6$, and $a = 3$, $b = 2$ gives $9 - 4 = 5$. Both can be negative too.`,
      'Write the roots', raw`$$3 + 2i \text{ and } -3 - 2i$$`)),
  ],
  percent: [
    q(raw`Find the sum of these two decimals as a fraction in lowest terms. $$0.09\overline6 + 0.8\overline{53}$$`, number('9407/9900'), steps(
      'Write the first as a fraction', raw`$$0.09\overline6 = \frac{96 - 9}{900} = \frac{29}{300}$$`,
      'Write the second', raw`$$0.8\overline{53} = \frac{853 - 8}{990} = \frac{169}{198}$$`,
      'Add', raw`$$\frac{957 + 8450}{9900} = \frac{9407}{9900}$$`)),
    q(raw`A used-car dealer reduced the price on one of his cars by 25%. He then took off \$500, but the customer still did not buy it. He offered the next customer another 25% below this, and it still remained on the lot. He finally dropped the now very low tag by 20% and sold the car to his nephew for \$960. What was the original ticket price on the car?`, number('2800', { units: ['dollars'], show: '$2,800' }), steps(
      'Work backward', raw`Before the 20% cut: $960 \div 0.8 = 1200$. Before the 25% cut: $1200 \div 0.75 = 1600$.`,
      'Add back the $500', raw`$$1600 + 500 = 2100$$`,
      'Undo the first 25%', raw`$$2100 \div 0.75 = 2800$$`)),
    q(raw`Find the only whole number from 0 to 1000 which, when divided by 7 gives a remainder of 2, when divided by 8 gives a remainder of 3, and when divided by 9 gives a remainder of 4.`, number('499'), steps(
      'Add 5', raw`Each remainder is 5 less than the divisor. So 5 more than the number is a multiple of 7, 8 and 9.`,
      'Find it', raw`$$7 \cdot 8 \cdot 9 = 504$$ $$504 - 5 = 499$$`)),
  ],
});
