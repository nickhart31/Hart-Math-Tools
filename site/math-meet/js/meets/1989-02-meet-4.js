// February 1989, Meet 4. See `older` in helpers.js.
import { raw, number, all, steps, q, older4 } from './helpers.js';

export default older4('1989-02', 'February 1989', {
  logs: [
    q(raw`Find $x$ if $$27^{\log_{27} 9} = 8x + 5$$`, number('1/2'), steps(
      'Simplify the left side', raw`A power and a log with the same base undo each other, so the left side is 9.`,
      'Solve', raw`$$9 = 8x + 5$$ $$x = \tfrac12$$`)),
    q(raw`Solve for $x$: $$\log(x^2 + 3x) + \log 5x = 1 + \log 2x$$ Each log is base 10.`, number('1'), steps(
      'Write each side as one log', raw`1 is $\log 10$: $$\log 5x(x^2 + 3x) = \log 20x$$`,
      'Solve', raw`$x$ is positive, so divide both sides by $5x$: $$x^2 + 3x = 4$$ $$(x + 4)(x - 1) = 0$$`,
      'Check', raw`$x = -4$ makes $5x$ negative, so it fails. At 1: $\log 4 + \log 5 = \log 20$.`)),
    q(raw`For what real value of $x$ is $$\log_9 16 \cdot \log_8 3 + \log_8 x = \log_8 3$$`, number('3/4'), steps(
      'Use smaller numbers', raw`$9 = 3^2$ and $16 = 4^2$, so $\log_9 16 = \log_3 4$.`,
      'Multiply', raw`The 3s cancel in a chain: $$\log_3 4 \cdot \log_8 3 = \log_8 4$$`,
      'Solve', raw`$$\log_8 x = \log_8 3 - \log_8 4$$ $$x = \tfrac34$$`)),
  ],
  coordinate: [
    q(raw`Find $k$ so that the point $(-9, k)$ lies on the line $AB$, where $A = (1, 4)$ and $B = (-3, -8)$.`, number('-26'), steps(
      'Find the slope', raw`$$\frac{4 - (-8)}{1 - (-3)} = \frac{12}{4} = 3$$`,
      'Go from A', raw`From 1 to $-9$ is 10 to the left, so go down $3(10) = 30$: $$k = 4 - 30 = -26$$`)),
    q(raw`If $L_1$ is $3x + ky - 7 = 0$ and $L_2$ is $27kx - 16k^2y = -1$, find $k$ so $L_1$ is perpendicular to $L_2$.`, all('9/4', '-9/4'), steps(
      'Use the numbers on x and y', raw`Two lines are perpendicular when the product of the $x$ numbers plus the product of the $y$ numbers is 0: $$3(27k) + k(-16k^2) = 0$$`,
      'Solve', raw`$$81k = 16k^3$$ $k$ can't be 0, because then $L_2$ would say $0 = -1$. Divide by $k$: $$k^2 = \tfrac{81}{16}$$ $$k = \pm\tfrac94$$`)),
    q(raw`If the distance from point $A(1, t)$ to the line through the points $(-1, -2)$ and $(3, 1)$ is 2 units, find the values of $t$.`, all('2', '-3'), steps(
      'Write the line', raw`The slope is $\frac34$, so the line is $$3x - 4y - 5 = 0$$`,
      'Use the distance formula', raw`$$\frac{|3(1) - 4t - 5|}{\sqrt{3^2 + 4^2}} = 2$$ $$|-4t - 2| = 10$$`,
      'Solve', raw`$-4t - 2 = 10$ gives $t = -3$. $-4t - 2 = -10$ gives $t = 2$.`)),
  ],
  functions: [
    q(raw`Find $f(-5)$ if $$f(3x^2) = 9x^4 + 6x^2 - 2$$`, number('13'), steps(
      'Use u for 3x²', raw`$9x^4 = u^2$ and $6x^2 = 2u$: $$f(u) = u^2 + 2u - 2$$`,
      'Put in −5', raw`$$25 - 10 - 2 = 13$$`)),
    q(raw`If $f(x) = 3x - 1$ and $g(t) = \frac{2t - 5}{4}$, find the value of $a$ so that $$f^{-1}(g(a)) = g^{-1}(f(a))$$`, number('-1/10'), steps(
      'Find the inverses', raw`$$f^{-1}(x) = \frac{x + 1}{3}$$ $$g^{-1}(x) = \frac{4x + 5}{2}$$`,
      'Write each side', raw`$$f^{-1}(g(a)) = \frac{2a - 1}{12}$$ $$g^{-1}(f(a)) = \frac{12a + 1}{2}$$`,
      'Solve', raw`$$2a - 1 = 6(12a + 1)$$ $$-7 = 70a$$ $$a = -\tfrac{1}{10}$$`)),
    q(raw`If $$f(n + 1) = \frac{2f(n) + 1}{2}$$ and $f(1) = 2$, find $f(101)$.`, number('52'), steps(
      'See the pattern', raw`$$f(n + 1) = f(n) + \tfrac12$$ Each step adds $\frac12$.`,
      'Take 100 steps', raw`$$2 + 100\left(\tfrac12\right) = 52$$`)),
  ],
});
