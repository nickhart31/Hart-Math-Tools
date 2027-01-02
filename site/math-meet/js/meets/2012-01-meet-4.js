// January 2012, Meet 4. See `older` in helpers.js.
import { raw, number, expression, equations, all, steps, q, older4 } from './helpers.js';

export default older4('2012-01', 'January 2012', {
  literal: [
    q(raw`Solve for $a$, assuming $b \ne -\frac12$: $$2x = 2a + 4ab - 2$$`, expression('(x + 1)/(2b + 1)'), steps(
      'Divide by 2', raw`$$x = a + 2ab - 1$$`,
      'Solve', raw`$$x + 1 = a(1 + 2b)$$ $$a = \frac{x + 1}{2b + 1}$$`)),
    q(raw`Given that $D = rt$ and $r = 2x^2 - 1$, find $x$ if $D = 7$ and $t = 18$. Express your answer as a fraction.`, all('5/6', '-5/6'), steps(
      'Find r', raw`$$r = \tfrac{7}{18}$$`,
      'Solve for x', raw`$$2x^2 = \tfrac{25}{18}$$ $$x^2 = \tfrac{25}{36}$$ $$x = \pm\tfrac56$$`)),
    q(raw`Solve $$a = \frac1a - ep^D$$ for $D$.`, expression('log((1 - a^2)/(ae))/log(p)', { show: 'log_p((1 - a²)/(ae))', help: 'Type a log with base 7 as log_7(x), or as log(x)/log(7).' }), steps(
      'Get the power alone', raw`$$ep^D = \frac1a - a = \frac{1 - a^2}{a}$$ $$p^D = \frac{1 - a^2}{ae}$$`,
      'Use a log', raw`$$D = \log_p\frac{1 - a^2}{ae}$$`)),
  ],
  logs: [
    q(raw`Find the value of $k$, if $\log_2 8 = k\log_8 2$.`, number('9'), steps(
      'Find each log', raw`$$3 = \tfrac13k$$ $$k = 9$$`)),
    q(raw`Find the value of $$(\log_7 8)(\log_6 7)(\log_5 6)(\log_4 5)$$`, number('3/2'), steps(
      'Cancel in a chain', raw`$$\log_4 5 \cdot \log_5 6 = \log_4 6$$ The 7s go the same way, and it leaves $\log_4 8$.`,
      'Find it', raw`$$4^{\frac32} = 8$$`)),
    q(raw`Solve for $x$ if $$8(\log_4 x)^2 + 5 = 7\log_4 x^2$$`, all('2', '4√2'), steps(
      'Use u for log₄x', raw`$$8u^2 - 14u + 5 = 0$$ $$(2u - 1)(4u - 5) = 0$$`,
      'Go back to x', raw`$u = \frac12$ gives 2. $u = \frac54$ gives $4^{\frac54} = 4\sqrt2$.`)),
  ],
  coordinate: [
    q(raw`Find the value of the slope of the line $$2x - y = 3y - x + 2$$`, number('3/4'), steps(
      'Get y alone', raw`$$4y = 3x - 2$$ $$y = \tfrac34x - \tfrac12$$`)),
    q(raw`$\frac23x + \frac14y = \frac12$ is reflected across the main diagonal $x = y$ to form a line with equation $Ax + By = C$, where $A$, $B$, and $C$ are relatively prime integers and $A > 0$. Find the sum $A + B + C$.`, number('17'), steps(
      'Clear the fractions', raw`Multiply by 12: $$8x + 3y = 6$$`,
      'Reflect it', raw`Swap $x$ and $y$: $$3x + 8y = 6$$`,
      'Add', raw`$$3 + 8 + 6 = 17$$`)),
    q(raw`Find the equations of the lines $A$ and $B$ in slope-intercept form such that the sum of the values of their slopes is 4, the $y$-intercept of line $A$ subtracted from the $y$-intercept of line $B$ equals 2, and line $A$ intersects line $B$ at $(-1, 3)$.`, equations('y = x + 4', 'y = 3x + 6'), steps(
      'Use the point', raw`A line through $(-1, 3)$ with a slope of $m$ has a $y$-intercept of $3 + m$.`,
      'Compare the intercepts', raw`The intercepts differ by 2, so the slopes do too. They add up to 4, so $A$ has a slope of 1 and $B$ has a slope of 3.`,
      'Write the lines', raw`$A$ is $y = x + 4$, and $B$ is $y = 3x + 6$.`)),
  ],
  functions: [
    q(raw`If $f(x) = x^2 - 6x + 2$, find $f(x + 2)$.`, expression('x^2 - 2x - 6'), steps(
      'Put in x + 2', raw`$$(x + 2)^2 - 6(x + 2) + 2$$`,
      'Multiply it out', raw`$$x^2 + 4x + 4 - 6x - 12 + 2$$ $$= x^2 - 2x - 6$$`)),
    q(raw`If $f(2x - 3) = 6x - 14$, find $f(3x + 2)$.`, expression('9x + 1'), steps(
      'Use u for 2x − 3', raw`$6x = 3(u + 3)$: $$f(u) = 3u + 9 - 14 = 3u - 5$$`,
      'Put in 3x + 2', raw`$$3(3x + 2) - 5 = 9x + 1$$`)),
    q(raw`Function $f(t)$ is defined recursively as follows: $$4^{f(t)} = f(t - 1)$$ $$f(0) = 4^{\left(2^{512}\right)}$$ If the range of $f(t)$ is limited to real numbers, how many whole numbers are in the domain of $f(t)$?`, number('6'), steps(
      'See what each step does', raw`$$f(t) = \log_4 f(t - 1)$$`,
      'Go up one at a time', raw`$f(1) = 2^{512} = 4^{256}$, $f(2) = 256$, $f(3) = 4$, $f(4) = 1$ and $f(5) = 0$.`,
      'Stop', raw`$\log_4 0$ has no value, so the domain is 0, 1, 2, 3, 4 and 5. That is 6 numbers.`)),
  ],
  'trig-mechanics': [
    q(raw`In right triangle $ABC$, $\sin A = \frac{7}{20}$. Find the cosine of angle $A$ in simplest radical form.`, expression('3√39/20', { form: 'simplest' }), steps(
      'Find the other leg', raw`$$\sqrt{20^2 - 7^2} = \sqrt{351} = 3\sqrt{39}$$`,
      'Write cosine', raw`$$\frac{3\sqrt{39}}{20}$$`)),
    q(raw`The sides of a triangle are 9, 13, and 19. What is the sum of the two smallest angles? Give the answer to the nearest minute.`, { type: 'angle', value: '61.682378882992' }, steps(
      'Find the largest angle', raw`It is across from 19: $$\cos\theta = \frac{9^2 + 13^2 - 19^2}{2(9)(13)} = -\frac{111}{234}$$ $$\theta \approx 118.318°$$`,
      'Subtract from 180', raw`$$180 - 118.318 = 61.682$$ $0.682(60) \approx 41$, so it is 61°41′.`)),
    q(raw`In triangle $ABC$, $AC = 20$, $AB = 17$, and $m\angle C = 30°$. There are two possible triangles which exist under these conditions. Find the difference between the area of the larger triangle and the area of the smaller triangle. Round the answer to the nearest 100th.`, number('137.48'), steps(
      'Find the height from A', raw`It goes to line $CB$: $$20\sin 30° = 10$$`,
      'Find the two places for B', raw`$B$ is on either side of the foot of the height, and each is $\sqrt{17^2 - 10^2} = \sqrt{189}$ from it.`,
      'Find the difference', raw`The two triangles differ by an isosceles triangle with a base of $2\sqrt{189}$ and a height of 10: $$10\sqrt{189} \approx 137.48$$`)),
  ],
});
