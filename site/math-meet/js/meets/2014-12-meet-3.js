// December 2014, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, all, steps, q, older3 } from './helpers.js';

export default older3('2014-12', 'December 2014', {
  probability: [
    q(raw`On the toss of a pair of dice, what is the probability of getting a pair of numbers whose product is 12?`, number('1/9'), steps(
      'Count', raw`2 and 6, 6 and 2, 3 and 4, 4 and 3: $$\tfrac{4}{36} = \tfrac19$$`)),
    q(raw`Grandma Dote has 12 presents for her 4 grandsons, all in boxes. Three of the presents are games and the rest are clothes and a variety of other things. She doesn't put names on the boxes and each grandson gets three presents. What is the probability that one of the grandsons gets all three of the games?`, number('1/55'), steps(
      'Follow the first game', raw`Some grandson gets it. He has 2 more of the 11 presents left: $$\tfrac{2}{11} \cdot \tfrac{1}{10} = \tfrac{1}{55}$$`)),
    q(raw`Each of the letters $A$, $B$, $C$, $D$, and $E$ is placed on a separate card. The cards are then drawn randomly one at a time and placed side by side from left to right. What is the probability that no vowels are placed consecutively?`, number('3/5'), steps(
      'Find the chance that they touch', raw`The vowels, $A$ and $E$, take 2 of the 5 places: 10 pairs. 4 pairs are side by side: $$\tfrac{4}{10} = \tfrac25$$`,
      'Subtract from 1', raw`$$1 - \tfrac25 = \tfrac35$$`)),
  ],
  exponents: [
    q(raw`Express $\sqrt[4]{16^6}$ in simplest form.`, number('64'), steps(
      'Take the root first', raw`$$(\sqrt[4]{16})^6 = 2^6 = 64$$`)),
    q(raw`Find the smallest possible sum $N + X + Y + Z$, if each is a natural number and $$a^{\frac23} \cdot b^{\frac14} \cdot c^{\frac75} = \sqrt[N]{a^Xb^Yc^Z}$$`, number('199'), steps(
      'Use one bottom number', raw`The smallest one for 3, 4 and 5 is 60: $$\tfrac{40}{60}, \quad \tfrac{15}{60}, \quad \tfrac{84}{60}$$`,
      'Add', raw`$$60 + 40 + 15 + 84 = 199$$`)),
    q(raw`Find all real values of $x$ such that $$\sqrt{5x + 4} - 2 = \sqrt{3x - 2}$$`, all('1', '9'), steps(
      'Square both sides', raw`$$5x + 4 - 4\sqrt{5x + 4} + 4 = 3x - 2$$ $$x + 5 = 2\sqrt{5x + 4}$$`,
      'Square again', raw`$$x^2 + 10x + 25 = 20x + 16$$ $$(x - 1)(x - 9) = 0$$`,
      'Check', raw`At 1: $3 - 2 = 1$. At 9: $7 - 2 = 5$. Both work.`)),
  ],
  angles: [
    q(raw`Find the measure of an angle if the supplement of the angle is 40° larger than twice its complement.`, degrees('40'), steps(
      'Write an equation', raw`$$180 - x = 2(90 - x) + 40$$`,
      'Solve', raw`$$180 - x = 220 - 2x$$ $$x = 40$$`)),
    q(raw`The measure of each angle of a regular polygon is $162\frac67$ degrees. How many diagonals does the polygon have?`, number('189', { units: ['diagonals'] }), steps(
      'Find the sides', raw`The exterior angle is $180 - 162\frac67 = \frac{120}{7}$: $$360 \div \tfrac{120}{7} = 21$$`,
      'Count the diagonals', raw`$$\frac{21 \cdot 18}{2} = 189$$`)),
    q(raw`In the figure, $\overline{AC} \perp \overline{BD}$ at $T$. $P$, $Q$, $R$, and $S$ are midpoints. $AT = 5$, $BT = 10$, $CT = 16$, and $DT = 12$. Find the perimeter of pentagon $TRSPQ$.`, expression('42 + √89', { form: 'simplest' }), steps(
      'Join the midpoints', raw`$PQ$ and $RS$ are half of $AC$: $21 \div 2 = 10.5$ each. $SP$ is half of $BD$: $22 \div 2 = 11$.`,
      'Find TQ and TR', raw`The midpoint of a hypotenuse is half of it from the right angle. $CD = \sqrt{256 + 144} = 20$, so $TQ = 10$. $BC = \sqrt{256 + 100} = 2\sqrt{89}$, so $TR = \sqrt{89}$.`,
      'Add', raw`$$10.5 + 10.5 + 11 + 10 + \sqrt{89}$$ $$= 42 + \sqrt{89}$$`), { figure: 'o3-2014-5' }),
  ],
  complex: [
    q(raw`If $M = 1 + 3i$ and $N = 2 - i$, find $M(M + N)$.`, complex('-3 + 11i'), steps(
      'Add', raw`$$M + N = 3 + 2i$$`,
      'Multiply', raw`$$(1 + 3i)(3 + 2i) = 3 + 2i + 9i - 6 = -3 + 11i$$`)),
    q(raw`Let $P = 1 + 3i$. Let $Q = 2 - i$. Find $\frac{P - Q}{Q^4}$.`, complex('-89/625 - 52i/625'), steps(
      'Find the top', raw`$$P - Q = -1 + 4i$$`,
      'Find the bottom', raw`$$Q^2 = 3 - 4i$$ $$Q^4 = (3 - 4i)^2 = -7 - 24i$$`,
      'Multiply by the conjugate', raw`$$\frac{(-1 + 4i)(-7 + 24i)}{49 + 576} = \frac{-89 - 52i}{625}$$`)),
    q(raw`Find all values of $a$ such that $$([a - i][a + i])^2 = 36$$`, { ...complex('√5', '-√5', '√7i', '-√7i'), show: '±√5 and ±√7i' }, steps(
      'Multiply', raw`$$(a^2 + 1)^2 = 36$$ $$a^2 + 1 = \pm6$$`,
      'Solve both', raw`$a^2 = 5$ gives $\pm\sqrt5$. $a^2 = -7$ gives $\pm\sqrt7i$.`)),
  ],
  percent: [
    q(raw`A certain article has a price tag of \$24, and with that a state sales tax of 7% of the price tag is attached before the selling price is reached. In another state the article sold at the same selling price but this state's sales tax rate was $5\frac12$%. What was the price tag on the article in the second state?`, number('24.34', { units: ['dollars'], show: '$24.34' }), steps(
      'Find the selling price', raw`$$24(1.07) = 25.68$$`,
      'Divide', raw`$$25.68 \div 1.055 \approx 24.34$$`)),
    q(raw`Find the base 5 value of the expression $$243_5 + 314_5 - 323_5$$`, number('234'), steps(
      'Change to base 10', raw`$$73 + 84 - 88 = 69$$`,
      'Change back to base 5', raw`$$69 = 2(25) + 3(5) + 4$$ So it is $234_5$.`)),
    q(raw`The budget for a trip includes the following components: Plane Fare 31.25%, Hotel 25%, Food 12.50%, Car Rental 9.375%, Other 21.875%, for a total of 100.00%. If a way is found to save 25% of the Hotel component and $\frac27$ of the budgeted Other component, by what fraction of the total is the budget reduced?`, number('1/8', { also: ['12.5'], units: ['%', 'percent'] }), steps(
      'Find each saving', raw`$$0.25(25) = 6.25$$ $$\tfrac27(21.875) = 6.25$$`,
      'Add', raw`$$6.25 + 6.25 = 12.5$$ That is 12.5%, or $\frac18$.`)),
  ],
});
