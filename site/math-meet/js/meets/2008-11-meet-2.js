// November 2008, Meet 2. See `older` in helpers.js.
import { raw, number, expression, all, steps, q, review, older2 } from './helpers.js';

export default older2('2008-11', 'November 2008', {
  ratio: [
    q(raw`The ratio of two integers is 5:2. If 10 is added to each integer, the ratio will be 5:3. What are the two original integers?`, all('20', '8'), steps(
      'Write an equation', raw`Let them be $5k$ and $2k$: $$\frac{5k + 10}{2k + 10} = \frac53$$`,
      'Solve', raw`$$15k + 30 = 10k + 50$$ $$k = 4$$ They are 20 and 8.`)),
    q(raw`Exactly one of the following six numbers is a perfect square. Which one is it? $$\begin{aligned} &\text{a. } 64{,}844{,}231{,}098{,}378 \\ &\text{b. } 75{,}406{,}651{,}906{,}592 \\ &\text{c. } 55{,}432{,}988{,}756{,}477 \\ &\text{d. } 23{,}784{,}855{,}888{,}784 \\ &\text{e. } 19{,}830{,}005{,}200{,}433 \\ &\text{f. } 66{,}971{,}114{,}742{,}058 \end{aligned}$$`, { type: 'letter', value: 'D' }, steps(
      'Look at the last digits', raw`The square of a whole number can only end in 0, 1, 4, 5, 6 or 9.`,
      'Cross off the others', raw`These end in 8, 2, 7, 4, 3 and 8. Only d, which ends in 4, can be a square.`),
    review('wording', raw`Choice a is printed “64,844,231,0986,378,” and the last two choices are both lettered out of order: d, e, d.`, raw`Choice a is 64,844,231,098,378, and the last choice is f.`, raw`Choice a has a group of four digits, and two choices share the letter d. The answer doesn't change, because both of the fixed choices end in 8.`)),
    q(raw`Five robots produce a total of five automotive parts in five minutes. How many automotive parts can be produced by ten robots in ten hours?`, number('1200', { units: ['parts'] }), steps(
      'Look at one robot', raw`It makes one part in 5 minutes, so it makes 12 in an hour.`,
      'Multiply', raw`$$12(10)(10) = 1200$$`)),
  ],
  sequences: [
    q(raw`The first three terms of a sequence are 23, 28, and 33. Which term in this sequence is 243?`, number('45', { units: ['th'] }), steps(
      'Count the steps of 5', raw`$$\frac{243 - 23}{5} = 44$$`,
      'Add the first term', raw`$44 + 1 = 45$, so it is the 45th term.`)),
    q(raw`Find three integers in an arithmetic progression whose product is prime.`, all('-3', '-1', '1'), steps(
      'Think about the factors', raw`A prime's only factors are 1 and itself. So two of the integers must be 1 or $-1$, and the other is a prime or its opposite.`,
      'Make them evenly spaced', raw`1 and $-1$ are 2 apart. The next one could be 3 or $-3$.`,
      'Check the sign', raw`$(-1)(1)(3) = -3$ isn't prime. $(-3)(-1)(1) = 3$ is prime.`)),
    q(raw`Consider an infinite geometric series of positive terms that start at $a$, have a common ratio of $r$, where $r < 1$, and converge to a sum of $S$. What fractional part of $S$ is the sum of the even-numbered terms? Give your answer in terms of $r$.`, expression('r/(1 + r)'), steps(
      'Compare the two kinds of terms', raw`Each even-numbered term is $r$ times the odd-numbered term just before it. So if the odd ones add to $T$, the even ones add to $rT$.`,
      'Divide', raw`$$\frac{rT}{T + rT} = \frac{r}{1 + r}$$`)),
  ],
  counting: [
    q(raw`Five contestants enter an athletic competition. Assuming no ties, in how many ways can the three top medal positions be awarded?`, number('60', { units: ['ways'] }), steps(
      'Give out the medals in turn', raw`$$5 \cdot 4 \cdot 3 = 60$$`)),
    q(raw`In the expansion of $\left(x^2 + \frac2x\right)^{12}$, find the value of the term that contains no $x$.`, number('126720'), steps(
      'Find which term', raw`With $k$ of the second part, the power of $x$ is $2(12 - k) - k = 24 - 3k$. It is 0 when $k = 8$.`,
      'Find it', raw`$$\binom{12}{8}2^8 = 495(256) = 126720$$`)),
    q(raw`A box contains 6 red, 5 white, and 4 blue marbles, and the marbles of one color can be told apart. Alex, Bryce, and Chuck will each be given 5 of the marbles to take home with them. Alex chooses first. He chooses 2 red, 2 white and 1 blue marble. Bryce chooses second. He chooses 2 red, 1 white and 2 blue marbles. Then Chuck gets what is left. How many possible choices are there if each boy takes home 5 marbles?`, number('32400'), steps(
      'Count Alex’s choices', raw`$$\binom62\binom52\binom41 = 15(10)(4) = 600$$`,
      'Count Bryce’s choices', raw`4 red, 3 white and 3 blue are left: $$\binom42\binom31\binom32 = 6(3)(3) = 54$$`,
      'Multiply', raw`Chuck has no choice: $$600(54) = 32400$$`),
    review('wording', raw`It doesn't say whether marbles of the same color can be told apart.`, raw`It says they can be told apart.`, raw`If marbles of one color were all alike, there would be only 1 way. The key's 32,400 counts them as different.`)),
  ],
  polynomials: [
    q(raw`Denise wants to solve the polynomial equation $3x^3 - 4x^2 - 5x + 2 = 0$. She writes down all the possible rational roots which she is able to try by using synthetic division. What does she write down?`, all('1', '-1', '2', '-2', '1/3', '-1/3', '2/3', '-2/3'), steps(
      'Find the factors', raw`The last number, 2, has the factors 1 and 2. The first, 3, has the factors 1 and 3.`,
      'Divide them', raw`A rational root is a factor of 2 over a factor of 3: $$\pm1, \; \pm2, \; \pm\tfrac13, \; \pm\tfrac23$$`)),
    q(raw`Factor completely over the set of polynomials with integral coefficients. $$x^4 - 4x^3 + 14x^2 - 4x + 13$$`, expression('(x² + 1)(x² - 4x + 13)', { form: 'factored completely' }), steps(
      'Split the middle term', raw`$14x^2 = x^2 + 13x^2$: $$x^4 + x^2 - 4x^3 - 4x + 13x^2 + 13$$`,
      'Group', raw`$$x^2(x^2 + 1) - 4x(x^2 + 1) + 13(x^2 + 1)$$ $$= (x^2 + 1)(x^2 - 4x + 13)$$`,
      'See that it is done', raw`Neither part has real zeroes, so neither factors more.`)),
    q(raw`If a ball is thrown vertically upward at 30 meters/sec, its approximate height in meters $t$ seconds later is given by the function $f(t) = 30t - 5t^2$. How high does the ball go?`, number('45', { units: ['meters', 'm'] }), steps(
      'Find when it is highest', raw`It is at 0 when $t = 0$ and $t = 6$. Half way between is $t = 3$.`,
      'Find the height', raw`$$30(3) - 5(9) = 45$$`)),
  ],
  areas: [
    q(raw`The length of a rectangular garden is 10 feet longer than twice the width. What is its area in square feet, if its perimeter is 110 feet?`, number('600', { units: ['square feet', 'sq ft', 'ft^2'] }), steps(
      'Find the width', raw`$$w + (2w + 10) = 55$$ $$w = 15$$`,
      'Find the area', raw`The length is 40: $$15(40) = 600$$`)),
    q(raw`The diameter of the base of a sand pile which is in the shape of a right circular cone is 14 meters. The distance from the outer edge of the base to the peak of the sand pile is 25 meters. What is the volume of the sand pile in cubic meters? Give an exact answer or round to the nearest 100th.`, expression('392π', { units: ['cubic meters', 'm^3'] }), steps(
      'Find the height', raw`The radius is 7: $$\sqrt{25^2 - 7^2} = 24$$`,
      'Find the volume', raw`$$\tfrac13\pi(49)(24) = 392\pi \approx 1231.50$$`)),
    q(raw`The right rectangular pyramid shown has base edges of 12 and 30 and a height of 8. Find its total surface area.`, number('864'), steps(
      'Find the slant heights', raw`To the 30 edges: $\sqrt{8^2 + 6^2} = 10$. To the 12 edges: $\sqrt{8^2 + 15^2} = 17$.`,
      'Find the sides', raw`Two of each: $$30(10) + 12(17) = 504$$`,
      'Add the base', raw`$$504 + 12(30) = 864$$`), { figure: 'o2-2008-5' }),
  ],
});
