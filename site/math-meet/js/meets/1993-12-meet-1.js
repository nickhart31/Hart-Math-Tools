// A second Matrices set for Meet 1, dated December 1993 in the PDF. It is not a whole paper, so it shows only
// under its topic. See `older` in helpers.js.
import { raw, number, pair, steps, q, older } from './helpers.js';

export default older('1993-12', 'December 1993', {
  matrices: [
    q(raw`If 3 small bags and 4 large bags contain 84 apples, while 5 small bags and 3 large bags contain 85 apples, and each small bag as well as each large bag contains the same number of apples, how many are in 2 small bags and 5 large bags?`, number('91', { units: ['apples'] }), steps(
      'Write two equations', raw`Let $s$ be the apples in a small bag, and $l$ in a large one: $$3s + 4l = 84$$ $$5s + 3l = 85$$`,
      'Get rid of s', raw`Multiply the first by 5 and the second by 3, then subtract: $$15s + 20l = 420$$ $$15s + 9l = 255$$ $$11l = 165$$ So $l = 15$.`,
      'Find s', raw`$$3s + 60 = 84$$ $$s = 8$$`,
      'Answer and check', raw`$$2(8) + 5(15) = 91$$ Check the second equation: $5(8) + 3(15) = 85$.`)),
    q(raw`An airplane flies at 560 mph in still air. With a certain wind speed, it can go 260 miles further in $6\frac12$ hours than it can go against the same wind in 7 hours. Determine the speed of the wind and the distance covered when flying with the wind.`,
      { ...pair('40', '3900'), show: '40 mph, 3900 miles', value: ['40', '3900'], help: 'Type the wind speed, then the distance, like 25, 1800.' }, steps(
        'Write the two speeds', raw`Let $w$ be the speed of the wind. With the wind the plane goes $560 + w$, and against it $560 - w$.`,
        'Write an equation', raw`Distance is speed times time: $$6.5(560 + w) = 7(560 - w) + 260$$`,
        'Solve', raw`$$3640 + 6.5w = 3920 - 7w + 260$$ $$13.5w = 540$$ $$w = 40$$`,
        'Find the distance and check', raw`With the wind: $6.5(600) = 3900$ miles. Against it: $7(520) = 3640$ miles, which is 260 less.`)),
    q(raw`If the graph of the quadratic function $f(x) = ax^2 + bx + c$ contains the points $(1, 2)$, $(2, -3)$ and $(-1, 0)$, find the ordered triple $(a, b, c)$ of the function.`, pair('-2', '1', '3'), steps(
      'Put in each point', raw`$$a + b + c = 2$$ $$4a + 2b + c = -3$$ $$a - b + c = 0$$`,
      'Find b', raw`Subtract the third from the first: $2b = 2$, so $b = 1$.`,
      'Find a and c', raw`The first two are now $$a + c = 1$$ $$4a + c = -5$$ Subtract: $3a = -6$, so $a = -2$ and $c = 3$.`,
      'Check', raw`$f(x) = -2x^2 + x + 3$. Then $f(1) = 2$, $f(2) = -8 + 2 + 3 = -3$ and $f(-1) = -2 - 1 + 3 = 0$.`)),
  ],
}, { topicOnly: true });
