// December 2015, Meet 3. It follows the PDF for this year, which has solutions. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, steps, q, p, review, older3 } from './helpers.js';

export default older3('2015-12', 'December 2015', {
  probability: [
    q(raw`Assuming that half the students at a high school are girls, find the probability the first student entering the cafeteria for lunch tomorrow at that school will be a girl, born on Friday, and stepping into the cafeteria with her left foot.`, number('1/28'), steps(
      'Multiply', raw`$$\tfrac12 \cdot \tfrac17 \cdot \tfrac12 = \tfrac{1}{28}$$`)),
    q(raw`Each of the letters in the word PROBABILITY is written on a separate card, the cards are randomly mixed, and three cards are drawn and placed on a table. Find the probability that two of the drawn cards on the table have the same letter written on them.`, number('6/55'), steps(
      'Count all the picks', raw`There are 11 letters: $\binom{11}{3} = 165$.`,
      'Count the ones that work', raw`B and I are there twice. Take both B's or both I's, and any of the other 9 cards: $$2 \cdot 9 = 18$$`,
      'Divide', raw`$$\tfrac{18}{165} = \tfrac{6}{55}$$`)),
    q(raw`There are 24 students in a class, where colors of clothing are noted as follows: 11 are wearing blue, 14 are wearing green, 1 is wearing red and green only, 3 are wearing blue and red only, 5 are wearing blue and green only, and 2 are wearing red, green, and blue. Each student wears at least one of these colors. If a person is chosen at random from the class, what is the probability that they have red clothing on?`, number('1/2'), steps(
      'Count who has blue or green', raw`Blue and green together: $5 + 2 = 7$ were counted twice. $$11 + 14 - 7 = 18$$`,
      'Find who has only red', raw`$$24 - 18 = 6$$`,
      'Add everyone in red', raw`$$6 + 1 + 3 + 2 = 12$$ $$\tfrac{12}{24} = \tfrac12$$`)),
  ],
  exponents: [
    q(raw`Find the positive value of $N$, so that $$(\sqrt2)^{N^2} = 256$$`, number('4'), steps(
      'Use base 2', raw`$$2^{\frac12N^2} = 2^8$$ $$N^2 = 16$$ $$N = 4$$`)),
    q(raw`If $729^{\frac{23}{6}} = x^{\frac{13}{10}}$ and $x = 27^A$, find $A$.`, number('230/39'), steps(
      'Use base 3', raw`$$729^{\frac{23}{6}} = 3^{23}$$ $$x^{\frac{13}{10}} = 3^{3A \cdot \frac{13}{10}}$$`,
      'Solve', raw`$$23 = \tfrac{39}{10}A$$ $$A = \tfrac{230}{39}$$`)),
    q(raw`Find the value of $k$ such that $100^{200} = k(200)^{100}$. Write it as a power.`, expression('50^100'), steps(
      'Make the exponents match', raw`$$100^{200} = (100^2)^{100} = 10000^{100}$$`,
      'Divide', raw`$$k = \left(\tfrac{10000}{200}\right)^{100} = 50^{100}$$`)),
  ],
  angles: [
    q(raw`Seven of the interior angles in an octagon measure 100°, 110°, 120°, 130°, 140°, 150°, and 160°. Find the degree measure of one of the two exterior angles at the vertex of the missing angle.`, degrees('10'), steps(
      'Find the missing angle', raw`The angles add to $6(180) = 1080$, and these seven add to 910: $$1080 - 910 = 170$$`,
      'Find the exterior angle', raw`$$180 - 170 = 10$$`)),
    q(raw`Transversals $h$ and $m$ cross the two parallel lines $j$ and $k$. One angle formed at the $h$-$j$ intersection measures 100 degrees and one angle formed at the $m$-$k$ intersection measures 60 degrees. Find the greatest possible measure of the acute angle formed at the $h$-$m$ intersection.`, degrees('40'), steps(
      'See how they lean', raw`$h$ makes an 80° angle with the parallel lines, and $m$ makes a 60° angle.`,
      'If they lean the same way', raw`$$80 - 60 = 20$$`,
      'If they lean different ways', raw`They make a triangle with one of the parallel lines: $$180 - 80 - 60 = 40$$ The greatest is 40°.`)),
    q(raw`Regular hexagon $ABCDEF$, where the vertices are labeled clockwise in alphabetical order, is mounted off-center with the hour and minute hands of a clock so that the hands turn on an axis through vertex $A$. At 12:00, the hour hand and minute hand point exactly from $A$ to $B$. If the minute hand is observed when the hour hand points from $A$ to $C$, from $A$ to $D$, from $A$ to $E$, and from $A$ to $F$, at how many of these four will the minute hand point from $A$ to $B$?`, number('4'), steps(
      'Find the angles at A', raw`The angle of the hexagon is 120°, and the lines to the other corners cut it into 4 equal parts of 30°.`,
      'Read the clock', raw`The hour hand moves 30° each hour. So it points to $C$ at 1:00, $D$ at 2:00, $E$ at 3:00 and $F$ at 4:00. The minute hand is at 12, toward $B$, every time: 4.`)),
  ],
  complex: [
    q(raw`Find the cube of $2 - \sqrt3i$.`, complex('-10 - 9√3i'), steps(
      'Square it', raw`$$4 - 4\sqrt3i - 3 = 1 - 4\sqrt3i$$`,
      'Multiply once more', raw`$$(1 - 4\sqrt3i)(2 - \sqrt3i)$$ $$= 2 - \sqrt3i - 8\sqrt3i - 12$$ $$= -10 - 9\sqrt3i$$`)),
    q(raw`Find $z$, in simplest form, for all $a$, $b$ except for $a = b = 0$, if $$\frac{a + bi}{z} = b - ai$$`, complex('i'), steps(
      'Get z alone', raw`$$z = \frac{a + bi}{b - ai}$$`,
      'Look at the top', raw`$i(b - ai) = bi + a$, which is the top: $$z = i$$`)),
    q(raw`Find all three roots of $$y = 2x^3 + 3ix^2 - 4x^2 + 9x - 6ix - 18$$`, { ...complex('2', '-3i', '3i/2'), show: '2, -3i and 3i/2' }, steps(
      'Group', raw`$$2x^2(x - 2) + 3ix(x - 2) + 9(x - 2)$$ $$(x - 2)(2x^2 + 3ix + 9) = 0$$`,
      'Use the quadratic formula', raw`$$x = \frac{-3i \pm \sqrt{-9 - 72}}{4} = \frac{-3i \pm 9i}{4}$$`,
      'List them', raw`$2$, $\frac32i$ and $-3i$`)),
  ],
  percent: [
    q(raw`Find 0.78125% of 64.`, number('1/2'), steps(
      'Multiply', raw`$$0.0078125(64) = 0.5$$`)),
    q(raw`How many liters of water that measure 1.7 ppb (parts per billion) of mercury must be added to 130 liters of water that measures 2.5 ppb of mercury in order to obtain a mixture of water that measures 2 ppb of mercury, the maximum EPA standard for drinking water?`, number('650/3', { units: ['liters', 'l'] }), steps(
      'Write an equation', raw`$$1.7x + 2.5(130) = 2(x + 130)$$`,
      'Solve', raw`$$65 = 0.3x$$ $$x = \tfrac{650}{3} \approx 216.67$$`)),
    q(raw`The market price of a stock decreases $A$% one year. The next year it increases $Q$% as it rebounds to 90% of its original price. Find $Q$ in terms of $A$. Express your answer as a single-term fraction.`, expression('(100a - 1000)/(100 - a)', { form: 'fraction' }), steps(
      'Write the two changes', raw`$$\left(1 - \tfrac{A}{100}\right)\left(1 + \tfrac{Q}{100}\right) = \tfrac{9}{10}$$`,
      'Multiply by 10,000', raw`$$(100 - A)(100 + Q) = 9000$$ $$100 + Q = \frac{9000}{100 - A}$$`,
      'Subtract 100', raw`$$Q = \frac{9000 - 10000 + 100A}{100 - A}$$ $$= \frac{100A - 1000}{100 - A}$$`)),
  ],
  team: [
    p('number-theory', raw`When complete and correct, what is the sum of all numbers entered and provided in a regular 9 by 9 Sudoku game?`, number('405'), steps(
      'Add one row', raw`Each row has the digits 1 to 9: $$\frac{9 \cdot 10}{2} = 45$$`,
      'Multiply by 9 rows', raw`$$9(45) = 405$$`)),
    p('complex', raw`The complex solutions of $x^2 = -x - 3$ can be expressed in $a \pm bi$ form. Find the positive value of $b$.`, expression('√11/2', { form: 'simplest' }), steps(
      'Use the quadratic formula', raw`$$x^2 + x + 3 = 0$$ $$x = \frac{-1 \pm \sqrt{1 - 12}}{2}$$`,
      'Read b', raw`$$-\tfrac12 \pm \tfrac{\sqrt{11}}{2}i$$ So $b = \frac{\sqrt{11}}{2}$.`)),
    p('percent', raw`Company B is going out of business. Each week Company B reduces the price of its goods by 10% from the previous week. If week 1 was the full price, by which week number will the price of the goods be less than half of the full price?`, number('8'), steps(
      'Multiply by 0.9 each week', raw`$0.9^6 \approx 0.531$ is more than half. $0.9^7 \approx 0.478$ is less than half.`,
      'Find the week', raw`Week 1 has no cuts, so 7 cuts is week 8.`)),
    p('complex', raw`Among the real and complex numbers, every non-zero real number has 4 distinct 4th roots. Find the four 4th roots of 4.`, { ...complex('√2', '-√2', '√2i', '-√2i'), show: '±√2 and ±√2i' }, steps(
      'Take one square root', raw`$$x^4 = 4$$ $$x^2 = \pm2$$`,
      'Take another', raw`$x^2 = 2$ gives $\pm\sqrt2$. $x^2 = -2$ gives $\pm\sqrt2i$.`)),
    p('angles', raw`How many regular polygons have both interior and exterior angle measures that are an integral number of degrees?`, number('22', { units: ['polygons'] }), steps(
      'See which numbers of sides work', raw`The exterior angle is $360 \div n$, so $n$ must be a factor of 360.`,
      'Count the factors', raw`$$360 = 2^3 \cdot 3^2 \cdot 5$$ $$4 \cdot 3 \cdot 2 = 24$$`,
      'Leave out 1 and 2', raw`A polygon needs 3 or more sides: $24 - 2 = 22$.`),
    review('answer', raw`The key says 20. It says that 180 and 360 sides don't work.`, raw`The answer is 22.`, raw`They do work. With 180 sides the angles are 178° and 2°, and with 360 sides they are 179° and 1°.`)),
    p('complex', raw`The three third roots of $8i$ are $ai$, $b + ci$, and $-b + ci$. Give the value of $a^2 + c^2$.`, number('5'), steps(
      'Find a', raw`$(ai)^3 = -a^3i = 8i$, so $a = -2$.`,
      'Use the sum', raw`The roots of $x^3 = 8i$ add to 0, because there is no $x^2$ term: $$-2i + 2ci = 0$$ $$c = 1$$`,
      'Add', raw`$$4 + 1 = 5$$`),
    review('wording', raw`It calls the roots $ai$, $b + ci$ and $b - ci$.`, raw`It calls them $ai$, $b + ci$ and $-b + ci$.`, raw`The roots are $-2i$, $\sqrt3 + i$ and $-\sqrt3 + i$. The last two have the same $i$ part and opposite real parts.`)),
    p('probability', raw`10 of the 26 letters in the alphabet are selected at random. Find the probability that Q is selected and Z is not selected. Express your answer as a single fraction in simplest form.`, number('16/65'), steps(
      'Look at Q', raw`It is 1 of the 10 picked: $\frac{10}{26}$.`,
      'Look at Z', raw`Of the other 25 letters, 16 are not picked: $\frac{16}{25}$.`,
      'Multiply', raw`$$\tfrac{10}{26} \cdot \tfrac{16}{25} = \tfrac{16}{65}$$`)),
    p('exponents', raw`Solve the following equation. Express the answer as a single fraction in simplest form. $$\frac{2^{14x + 4}}{\sqrt[4]8} \cdot \frac{4^{21x - 1}}{\sqrt2} = \frac{8^{7x + 10}}{\sqrt[3]4}$$`, number('49/60'), steps(
      'Find the exponent of 2 on the left', raw`$$14x + 4 - \tfrac34 + 42x - 2 - \tfrac12 = 56x + \tfrac34$$`,
      'Find it on the right', raw`$$21x + 30 - \tfrac23 = 21x + \tfrac{88}{3}$$`,
      'Solve', raw`$$35x = \tfrac{88}{3} - \tfrac34 = \tfrac{343}{12}$$ $$x = \tfrac{49}{60}$$`)),
    p('probability', raw`From the numerals 1, 2, 4, 5, 7, 8, 0 all 4-digit numbers of distinct digits are formed. If one of these 4-digit numbers is chosen at random, what is the probability that it is an even number? Express the answer as a single fraction in simplest form.`, number('7/12'), steps(
      'Count all the numbers', raw`The first digit can't be 0: $$6 \cdot 6 \cdot 5 \cdot 4 = 720$$`,
      'Count the even ones', raw`Ending in 0: $6 \cdot 5 \cdot 4 = 120$. Ending in 2, 4 or 8: $3 \cdot 5 \cdot 5 \cdot 4 = 300$.`,
      'Divide', raw`$$\tfrac{420}{720} = \tfrac{7}{12}$$`)),
  ],
});
