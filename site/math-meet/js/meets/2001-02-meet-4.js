// February 2001, Meet 4. The PDF dates its first round March 2001. See `older` in helpers.js.
import { raw, number, expression, pair, all, steps, q, review, older4 } from './helpers.js';

export default older4('2001-02', 'February 2001', {
  literal: [
    q(raw`The area of a trapezoid with a height of $h$ and bases $b$ and $c$ is $$A = \tfrac12h(b + c)$$ Solve for $b$. Express it in simplest form.`, expression('2a/h - c', { show: '2A/h - c' }), steps(
      'Undo the half and the h', raw`$$2A = h(b + c)$$ $$\frac{2A}{h} = b + c$$`,
      'Subtract c', raw`$$b = \frac{2A}{h} - c$$`)),
    q(raw`Solve $c^2m - m^2b = m^2c + b^2m$ for $m$, where $m \ne 0$. Express it in simplest form.`, expression('c - b'), steps(
      'Divide by m', raw`$$c^2 - mb = mc + b^2$$`,
      'Get the m terms together', raw`$$c^2 - b^2 = m(b + c)$$`,
      'Factor and divide', raw`$$m = \frac{(c - b)(c + b)}{b + c} = c - b$$`),
    review('wording', raw`It does not say that $m$ isn't 0.`, raw`It says $m \ne 0$.`, raw`Every term has an $m$, so $m = 0$ works too. The key has only $c - b$.`)),
    q(raw`A merchant bought a love seat at a 20% discount sale. He tried to sell it for 40% above the cost he paid for it. He had to settle for putting a sale ticket of 30% off on the seat, and sold it for \$627.20. At what price was the seat tagged before it went on sale for the merchant to buy it?`, number('800', { units: ['dollars'], show: '$800' }), steps(
      'Undo the 30% off', raw`$$627.20 \div 0.7 = 896$$`,
      'Undo the 40% markup', raw`$$896 \div 1.4 = 640$$`,
      'Undo the 20% discount', raw`$$640 \div 0.8 = 800$$`)),
  ],
  logs: [
    q(raw`Find the value of $P$, if $$P = \log_2 8 - \log_8 2 - \log_3 9 + \log_9 3$$`, number('7/6'), steps(
      'Find each log', raw`They are 3, $\frac13$, 2 and $\frac12$.`,
      'Put them together', raw`$$3 - \tfrac13 - 2 + \tfrac12 = \tfrac76$$`)),
    q(raw`Let $A = \log_7 10$. In terms of $A$, find $\log_{10} 49$.`, expression('2/a', { show: '2/A' }), steps(
      'Move the power out', raw`$$\log_{10} 7^2 = 2\log_{10} 7$$`,
      'Swap the base and the number', raw`That flips the log: $$\log_{10} 7 = \frac1A$$ So it is $\frac2A$.`)),
    q(raw`Solve for $x$, if $x^{\log x} = 100x$.`, all('100', '1/10'), steps(
      'Take the log of both sides', raw`$$(\log x)^2 = 2 + \log x$$`,
      'Solve', raw`$$(\log x - 2)(\log x + 1) = 0$$`,
      'Go back to x', raw`$\log x = 2$ gives 100. $\log x = -1$ gives $\frac{1}{10}$.`)),
  ],
  coordinate: [
    q(raw`Find the slope of the line passing through the point $(-1, 6)$ and the midpoint of the segment with endpoints $(-1, 0)$ and $(5, 10)$.`, number('-1/3'), steps(
      'Find the midpoint', raw`$$(2, 5)$$`,
      'Find the slope', raw`$$\frac{5 - 6}{2 - (-1)} = -\frac13$$`)),
    q(raw`Line $A$ has an $x$-intercept of 5 and a $y$-intercept of 6. Line $B$ has an $x$-intercept of $-9$ and a $y$-intercept of $-8$. Find the $y$-coordinate of the intersection of $A$ and $B$.`, number('-48'), steps(
      'Write the lines', raw`$$6x + 5y = 30$$ $$8x + 9y = -72$$`,
      'Match the x terms', raw`Multiply the first by 4 and the second by 3: $$24x + 20y = 120$$ $$24x + 27y = -216$$`,
      'Subtract', raw`$$7y = -336$$ $$y = -48$$`)),
    q(raw`The line segment directed from $A(-7, -3)$ to $B(5, 2)$ is extended through $B$ 65 units to $C$. Find the coordinates of point $C$.`, pair('65', '27'), steps(
      'Find AB', raw`It goes 12 over and 5 up: $$\sqrt{144 + 25} = 13$$`,
      'Go 65 more', raw`65 is 5 times as far: 60 over and 25 up from $B$. $$(5 + 60, 2 + 25) = (65, 27)$$`)),
  ],
  functions: [
    q(raw`If $f(x) = \frac{2x^3 - x^2 + x}{1 - 3x^3}$, find $f\left(\frac13\right)$.`, number('1/3'), steps(
      'Find the top', raw`$$\tfrac{2}{27} - \tfrac{3}{27} + \tfrac{9}{27} = \tfrac{8}{27}$$`,
      'Find the bottom', raw`$$1 - \tfrac{3}{27} = \tfrac89$$`,
      'Divide', raw`$$\tfrac{8}{27} \cdot \tfrac98 = \tfrac13$$`)),
    q(raw`Let $f(x) = \frac{1}{2x}$, $g(x) = 2x - 4$, and $h(x) = 4 - 2x$. Find $$f^{-1}(g^{-1}(h^{-1}(-4)))$$`, number('1/8'), steps(
      'Undo h', raw`$$4 - 2x = -4$$ $$x = 4$$`,
      'Undo g', raw`$$2x - 4 = 4$$ $$x = 4$$`,
      'Undo f', raw`$$\frac{1}{2x} = 4$$ $$x = \tfrac18$$`)),
    q(raw`$P(x)$ is the only quadratic function satisfying the following ordered pairs: $(1, -7)$, $(2, -13)$, $(5, -91)$. Find $P(-1)$.`, number('-25'), steps(
      'Write the equations', raw`With $P(x) = ax^2 + bx + c$: $$a + b + c = -7$$ $$4a + 2b + c = -13$$ $$25a + 5b + c = -91$$`,
      'Subtract to lose c', raw`$$3a + b = -6$$ $$7a + b = -26$$`,
      'Solve', raw`$a = -5$, $b = 9$ and $c = -11$.`,
      'Put in −1', raw`$$-5 - 9 - 11 = -25$$`)),
  ],
  'trig-mechanics': [
    q(raw`Two buildings on level ground are 60 feet apart. The angle of elevation from the bottom of one to the top of the second is 34°. The angle of elevation from the bottom of the second to the top of the first is 68°. How much higher is the taller building than the shorter? Give the answer to the nearest foot.`, number('108', { units: ['feet', 'ft'] }), steps(
      'Find each height', raw`$$60\tan 34° \approx 40.5$$ $$60\tan 68° \approx 148.5$$`,
      'Subtract', raw`$$148.5 - 40.5 = 108$$`)),
    q(raw`A ship passed through the Strait of Gibraltar. At its closest point to a radar station there, the ship was 2400 meters away. Later the ship was 2650 meters away from the radar station. If the ship stayed on course, by what bearing did the ship's angle from the radar station change? Give the answer to the nearest minute.`, { type: 'angle', value: '25.087627841512' }, steps(
      'See the right angle', raw`At its closest point, the ship's path is perpendicular to the line from the station. So 2650 is a hypotenuse.`,
      'Use cosine', raw`$$\cos\theta = \frac{2400}{2650}$$ $$\theta \approx 25.088° \approx 25°5'$$`)),
    q(raw`A helicopter is 6400 m above the ocean. Directly ahead at an angle of depression of 8° is a ship. Directly out of the pilot's left-side window at an angle of depression of 16° is another ship. To the nearest meter, how far apart are the two ships?`, number('50714', { units: ['m', 'meters'] }), steps(
      'Find each distance along the water', raw`$$\frac{6400}{\tan 8°} \approx 45538$$ $$\frac{6400}{\tan 16°} \approx 22319$$`,
      'Use the right angle', raw`Ahead and left are 90° apart: $$\sqrt{45538^2 + 22319^2} \approx 50714$$`)),
  ],
});
