// December 2008, Meet 3. See `older` in helpers.js.
import { raw, number, expression, complex, all, steps, q, review, older3 } from './helpers.js';

export default older3('2008-12', 'December 2008', {
  probability: [
    q(raw`Matt has a penny, a nickel, a dime, and a quarter in his hand. He accidentally drops 2 of the coins. What is the probability that Matt still has a quarter left in his hand? Express your answer in simplest form.`, number('1/2'), steps(
      'Look at the quarter', raw`2 of the 4 coins stay in his hand, and each coin has the same chance: $$\tfrac24 = \tfrac12$$`)),
    q(raw`Dawna has 5 blue, 3 red and 2 lavender hair pieces. Shawna borrows 5 of them at random from Dawna. What is the probability that she gets 2 blue pieces, 2 red pieces and 1 lavender piece? Express your answer in simplest form.`, number('5/21'), steps(
      'Count the ones that work', raw`$$\tbinom52\tbinom32\tbinom21 = 10(3)(2) = 60$$`,
      'Divide', raw`$\binom{10}{5} = 252$: $$\tfrac{60}{252} = \tfrac{5}{21}$$`)),
    q(raw`All 52 cards of a standard card deck are dealt, 13 to each of four players. 10 of the hearts are in either the north or south hands. What is the probability all three of the remaining hearts are in just one of the other two hands? Express your answer in simplest form.`, number('11/50'), steps(
      'Count the places', raw`The east and west hands hold 26 cards. The 3 hearts can be in any 3 of those 26 places: $$\tbinom{26}{3} = 2600$$`,
      'Count the ones that work', raw`All 3 are in one hand of 13, and there are 2 hands: $$2\tbinom{13}{3} = 2(286) = 572$$`,
      'Divide', raw`$$\tfrac{572}{2600} = \tfrac{11}{50}$$`),
    review('answer', raw`The key says $\frac14$.`, raw`The answer is $\frac{11}{50}$.`, raw`The key treats each heart as a coin toss between two hands. But each hand has only 13 places. Once one heart is in a hand, 12 places are left there and 13 in the other: $\frac{12}{25} \cdot \frac{11}{24} = \frac{11}{50}$.`)),
  ],
  exponents: [
    q(raw`Simplify $\sqrt{39^2 + 52^2}$`, number('65'), steps(
      'Take out 13', raw`$39 = 13(3)$ and $52 = 13(4)$: $$13\sqrt{9 + 16} = 13(5) = 65$$`)),
    q(raw`Express the following in simplest form: $$64^{\frac56} \cdot 81^{\frac14} \cdot 125^{\frac23}$$`, number('2400'), steps(
      'Take each root first', raw`$$2^5 = 32 \qquad 3 \qquad 5^2 = 25$$`,
      'Multiply', raw`$$32(3)(25) = 2400$$`)),
    q(raw`Find all values of $x$ such that: $$3^{2x + 2} - 3^{x + 3} - 3^x + 3 = 0$$`, all('1', '-2'), steps(
      'Use u for 3ˣ', raw`$$9u^2 - 27u - u + 3 = 0$$ $$9u(u - 3) - (u - 3) = 0$$ $$(9u - 1)(u - 3) = 0$$`,
      'Go back to x', raw`$3^x = \frac19$ gives $x = -2$. $3^x = 3$ gives $x = 1$.`)),
  ],
  angles: [
    q(raw`Each of the angles of a regular $n$-gon is 12° less than 15 times its exterior angle. Find $n$.`, number('30'), steps(
      'Find the exterior angle', raw`$$180 - e = 15e - 12$$ $$16e = 192$$ $$e = 12$$`,
      'Divide', raw`$$360 \div 12 = 30$$`)),
    q(raw`The perimeter of the regular hexagon is 108. $P$, $Q$, and $R$ are midpoints of the sides shown. Find the perimeter of triangle $PQR$.`, expression('27 + 27√3', { form: 'simplest' }), steps(
      'Find a side', raw`$$108 \div 6 = 18$$`,
      'Find PR', raw`$P$ and $R$ are on opposite sides, so $PR$ is the distance across: $18\sqrt3$.`,
      'Find QR', raw`$Q$ and $R$ are on sides that meet at $E$, so $QR$ is half of diagonal $FD$: $9\sqrt3$.`,
      'Find PQ', raw`It is halfway between $FA$, which is 18, and the long diagonal $EB$, which is 36: 27.`,
      'Add', raw`$$27 + 27\sqrt3$$`), { figure: 'o3-2008-4' }),
    q(raw`The diagonals of square $PQRS$ are extended in both directions 5 units to points $B$, $D$, $F$, and $H$. If the perimeter of $PQRS$ is 40, and the octagon formed is regular, find the length of line segment $GR$. Express it in simplest form.`, expression('5√3', { form: 'simplest' }), steps(
      'Find the lengths from the center', raw`A side of the square is 10, so $R$ is $5\sqrt2$ from the center. $G$ is as far as $F$ is: $5\sqrt2 + 5$.`,
      'Put R on a grid', raw`With the center at $(0, 0)$, $R = (5, 5)$ and $G = (0, 5 + 5\sqrt2)$.`,
      'Find GR', raw`$$\sqrt{5^2 + (5\sqrt2)^2} = \sqrt{75} = 5\sqrt3$$`), { figure: 'o3-2008-5' }),
  ],
  complex: [
    q(raw`Express the following in simplest $a + bi$ form, where $i^2 = -1$: $$9i^2(i^2 + i) + (5i + 7)(2i + 3)$$`, complex('20 + 20i'), steps(
      'Work out the first part', raw`$$-9(-1 + i) = 9 - 9i$$`,
      'Work out the second part', raw`$$-10 + 15i + 14i + 21 = 11 + 29i$$`,
      'Add', raw`$$20 + 20i$$`),
    review('answer', raw`The key says $20 - 20i$.`, raw`The answer is $20 + 20i$.`, raw`The $i$ parts are $-9$ and $+29$, and they add to $+20$.`)),
    q(raw`Find the modulus of $$\frac{4 + 3i}{(2 + i)(1 + 2i)}$$`, number('1'), steps(
      'Use the size of each part', raw`$|4 + 3i| = 5$, and $|2 + i| = |1 + 2i| = \sqrt5$.`,
      'Divide', raw`$$\frac{5}{\sqrt5 \cdot \sqrt5} = 1$$`)),
    q(raw`One of the roots of the equation below is $3 + 2i$. Find the other roots. $$6x^4 - 31x^3 + 42x^2 + 101x - 78 = 0$$`, { ...complex('3 - 2i', '2/3', '-3/2'), show: '3 - 2i, 2/3 and -3/2' }, steps(
      'Use the conjugate', raw`$3 - 2i$ is a root too. The pair gives $x^2 - 6x + 13$.`,
      'Divide it out', raw`$$(x^2 - 6x + 13)(6x^2 + 5x - 6)$$`,
      'Factor the rest', raw`$$(3x - 2)(2x + 3) = 0$$ The last two are $\frac23$ and $-\frac32$.`)),
  ],
  percent: [
    q(raw`The population of Mamalia increases by 10% every 10 years. In 1960 the population was 10,000 people. What will the population be in 2010? Give a whole number.`, number('16105', { units: ['people'] }), steps(
      'Count the 10s', raw`There are 5 of them from 1960 to 2010: $$10000(1.1)^5 = 16105.1$$ That is 16,105 people.`)),
    q(raw`A merchant bought a complete bed set from a retail outlet store, when the store offered a 20% discount on all its stock. She then put the set on display at her own store, trying to make a 60% profit based on what she paid for it. However, she had to drop the ticketed price by 20% before she sold it for \$921.60. What was the outlet store's price on the set before the 20% sale?`, number('900', { units: ['dollars'], show: '$900' }), steps(
      'Multiply the changes', raw`$$0.8(1.6)(0.8) = 1.024$$`,
      'Divide', raw`$$921.60 \div 1.024 = 900$$`)),
    q(raw`Find the units digit of the following sum after each is multiplied out: $$27^{72} + 36^{63} + 59^{95} + 38^{83}$$`, number('8'), steps(
      'Find each units digit', raw`Powers of 7 end in 7, 9, 3, 1, and 72 is a multiple of 4: 1. Powers of 6 end in 6. Odd powers of 9 end in 9. Powers of 8 end in 8, 4, 2, 6, and 83 leaves 3 when divided by 4: 2.`,
      'Add', raw`$$1 + 6 + 9 + 2 = 18$$ It ends in 8.`)),
  ],
});
