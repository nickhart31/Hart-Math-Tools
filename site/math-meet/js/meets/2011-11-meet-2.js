// November 2011, Meet 2. See `older` in helpers.js.
import { raw, number, expression, pair, decimal, values, steps, q, older2 } from './helpers.js';

export default older2('2011-11', 'November 2011', {
  ratio: [
    q(raw`For doing chores around the house, Marge gets \$5.00 per week. Her little brother Mark gets \$3.00 per week. After so many weeks Mark has received a total of \$72. How much does Marge earn during the same period of time?`, number('120', { units: ['dollars'], show: '$120' }), steps(
      'Find the weeks', raw`$$72 \div 3 = 24$$`,
      'Multiply', raw`$$24(5) = 120$$`)),
    q(raw`Sarah has a collection of dimes and quarters totaling \$24.40. If she has 136 coins in all, what is the value of all the dimes? Give your answer in dollars and cents, such as \$3.50.`, number('6.40', { units: ['dollars'], show: '$6.40' }), steps(
      'Pretend they are all dimes', raw`136 dimes are worth \$13.60. That is $24.40 - 13.60 = 10.80$ too little.`,
      'Find the quarters', raw`Each quarter adds 15¢: $$10.80 \div 0.15 = 72$$`,
      'Find the dimes', raw`$136 - 72 = 64$ dimes are worth \$6.40.`)),
    q(raw`$p$ varies inversely with the cube of $q$ and directly with the square of $m$. When $p$ is 4 and $q$ is 16, then $m$ is 8. What is $m$ when $p$ is 16 and $q$ is 4? Assume $p$, $q$, and $m$ are each greater than zero.`, number('2'), steps(
      'Write the rule', raw`$$p = \frac{km^2}{q^3}$$`,
      'Find k', raw`$$4 = \frac{64k}{4096}$$ $$k = 256$$`,
      'Use it', raw`$$16 = \frac{256m^2}{64}$$ $$m^2 = 4$$ $$m = 2$$`)),
  ],
  sequences: [
    q(raw`Find the 11th term of the sequence which begins 13, 20, 27, …`, number('83'), steps(
      'Take 10 steps of 7', raw`$$13 + 10(7) = 83$$`)),
    q(raw`Alexa's father gave her a nickel after the first day she was good all day. The next day he gave her 2 nickels for being good all day. The third day he gave her 3 nickels. She put them all in the piggy bank. What would be the total amount of money in dollars and cents (such as \$5.20), that Alexa would have in her bank after 40 days of being good?`, number('41', { units: ['dollars'], show: '$41.00' }), steps(
      'Add the nickels', raw`$$1 + 2 + \cdots + 40 = \frac{40(41)}{2} = 820$$`,
      'Find the value', raw`$$820(0.05) = 41$$`)),
    q(raw`Find the sum of the multiples of 6 from 200 to 300 which are not divisible by 9.`, number('3024'), steps(
      'Add all the multiples of 6', raw`204 to 300 is 17 numbers with an average of 252: $$17(252) = 4284$$`,
      'Add the ones to leave out', raw`A multiple of 6 and 9 is a multiple of 18: $$216 + 234 + 252 + 270 + 288 = 1260$$`,
      'Subtract', raw`$$4284 - 1260 = 3024$$`)),
  ],
  counting: [
    q(raw`How many 4-letter distinguishable “words” can be made from the letters M, A, M, L? Words such as MAML do not have to make a real word.`, number('12', { units: ['words'] }), steps(
      'Arrange the letters', raw`There are $4! = 24$ ways, but the two M's look the same: $$\frac{24}{2} = 12$$`)),
    q(raw`An antique car dealer featured 10 cars from the 1940s. Three of the cars will be chosen at random to go to auction to be sold. How many different groups of cars can go to the auction?`, number('120', { units: ['groups'] }), steps(
      'Choose 3 of 10', raw`$$\binom{10}{3} = \frac{10 \cdot 9 \cdot 8}{6} = 120$$`)),
    q(raw`In the expansion of $(3x^2 - 5y^3)^5$, each term has an $x^py^q$. Find the sum of the coefficients of the two terms where $p + q$ has the largest values.`, number('6250'), steps(
      'Find the two terms', raw`With $k$ of the second part, $p + q = 2(5 - k) + 3k = 10 + k$. It is largest when $k = 5$ and $k = 4$.`,
      'Find the coefficients', raw`For $k = 5$: $(-5)^5 = -3125$. For $k = 4$: $5(3)(-5)^4 = 9375$.`,
      'Add', raw`$$9375 - 3125 = 6250$$`)),
  ],
  polynomials: [
    q(raw`Find the product: $(x + 2y)(2x - y)(x + y)$`, expression('2x^3 + 5x^2y + xy^2 - 2y^3', { form: 'expanded' }), steps(
      'Multiply the first two', raw`$$2x^2 + 3xy - 2y^2$$`,
      'Multiply by x + y', raw`$$2x^3 + 3x^2y - 2xy^2$$ $$+ 2x^2y + 3xy^2 - 2y^3$$`,
      'Add', raw`$$2x^3 + 5x^2y + xy^2 - 2y^3$$`)),
    q(raw`If $P(x) = 3x^3 + x^2 - 62x + 40$, find all values of $x$ such that $P(x) = 0$.`, values('-5', '4', '2/3'), steps(
      'Find a root', raw`4 works: $192 + 16 - 248 + 40 = 0$`,
      'Divide by x - 4', raw`$$(x - 4)(3x^2 + 13x - 10)$$`,
      'Factor', raw`$$(x - 4)(3x - 2)(x + 5) = 0$$ $x$ is 4, $\frac23$ or $-5$.`)),
    q(raw`If $$21x^5 - 50x^4 + 90x^3 - 43x^2 + kx + p$$ is divided by $7x^3 - 5x^2 + 3x + 4$, there is no remainder. Find the values of $k$ and $p$. Write your answer as $(k, p)$.`, pair('4', '32'), steps(
      'Divide', raw`$3x^2$ times the bottom leaves $-35x^4 + 81x^3 - 55x^2 + kx + p$. Then $-5x$ leaves $56x^3 - 40x^2 + (k + 20)x + p$.`,
      'Finish', raw`8 times the bottom is $56x^3 - 40x^2 + 24x + 32$. For nothing to be left, $$k + 20 = 24, \quad p = 32$$ So $k = 4$.`)),
  ],
  areas: [
    q(raw`How many little cubical blocks with side lengths of 2 units does it take to make a large solid cube with a side length of 8 units?`, number('64', { units: ['blocks'] }), steps(
      'Count along one side', raw`$$8 \div 2 = 4$$`,
      'Cube it', raw`$$4^3 = 64$$`)),
    q(raw`Assume that all bears have the same body structure. A bear weighing 648 lbs. stands 42 inches high from the bottom of his paws to the tip of his shoulders when on all fours. How tall does a bear weighing 375 lbs. stand?`, number('35', { units: ['inches', 'in'] }), steps(
      'Compare the weights', raw`The bears are the same shape, so weight goes by the cube of the height: $$\frac{375}{648} = \frac{125}{216}$$`,
      'Take the cube root', raw`$$\sqrt[3]{\tfrac{125}{216}} = \tfrac56$$`,
      'Multiply', raw`$$\tfrac56(42) = 35$$`)),
    q(raw`Given: $AB = CD = 13$, $BC = 8$, and arc $AD$ is an arc of the circle centered at the midpoint of side $BC$. Find the area of the figure in the drawing. Round your answer to 4 decimal places.`, decimal('107.222302343443'), steps(
      'Split the figure', raw`Call the midpoint $M$ and draw $MA$ and $MD$. That makes two right triangles and a sector.`,
      'Find the triangles', raw`$$2 \cdot \tfrac12(4)(13) = 52$$`,
      'Find the sector', raw`$$MA^2 = 4^2 + 13^2 = 185$$ Half of the angle at $M$ is $\tan^{-1}\frac{4}{13} \approx 17.1027°$. The whole angle is about 34.2054°: $$\frac{34.2054}{360} \cdot 185\pi \approx 55.2223$$`,
      'Add', raw`$$52 + 55.2223 = 107.2223$$`), { figure: 'o2-2011-5' }),
  ],
});
