// February 2024, Meet 4. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
import { raw, number, decimal, expression, pair } from './helpers.js';

export default {
  id: '2024-02',
  meet: 4,
  date: 'February 2024',
  rounds: {
    literal: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Assuming that $A \ne C$, solve the following for $t$: $$At - B = Ct + D$$`,
          answer: expression('(B + D)/(A - C)'),
          steps: [
            { title: 'Move the t terms together', body: raw`$$At - Ct = B + D$$` },
            { title: 'Factor and divide', body: raw`$$t(A - C) = B + D$$ $$t = \frac{B + D}{A - C}$$` },
          ],
        },
        {
          points: 4,
          text: raw`What is the positive difference between the second largest and the second smallest of the following five decimals? 0.97, 0.979, 0.9709, 0.907, 0.9089`,
          answer: number('0.062'),
          steps: [
            { title: 'Give each 4 decimal places', body: raw`0.9700, 0.9790, 0.9709, 0.9070, 0.9089` },
            { title: 'Put them in order', body: raw`0.9070, **0.9089**, 0.9700, **0.9709**, 0.9790` },
            { title: 'Subtract', body: raw`$$0.9709 - 0.9089 = 0.0620$$` },
          ],
        },
        {
          points: 5,
          text: raw`Solve for $x - 1$, in simplest terms of some or all of the variables $a$, $b$, $c$, and $d$, if $$(a - b)x + c - d$$ $$= a + d - (b - c)x$$ Assume no denominators equal 0.`,
          answer: expression('2d/(a - c)'),
          steps: [
            { title: 'Move the x terms together', body: raw`$$(a - b)x + (b - c)x = a + d - c + d$$ $$(a - c)x = a - c + 2d$$` },
            { title: 'Divide', body: raw`$$x = \frac{a - c + 2d}{a - c} = 1 + \frac{2d}{a - c}$$` },
            { title: 'Subtract 1', body: raw`$$x - 1 = \frac{2d}{a - c}$$` },
          ],
        },
      ],
    },
    logs: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Evaluate the expression $\log_7 \dfrac{1}{49}$.`,
          answer: number('-2'),
          steps: [
            { title: 'Write it as a power of 7', body: raw`$$\tfrac{1}{49} = 7^{-2}$$ The log is the exponent, so it is $-2$.` },
          ],
        },
        {
          points: 4,
          text: raw`The real solutions to the equation $$\log 2 + 2\log x = \log(9x - 4)$$ are $P$ and $Q$. Find the value of $\log_2 P + \log_2 Q$.`,
          answer: number('1'),
          steps: [
            { title: 'Combine the logs', body: raw`$$\log(2x^2) = \log(9x - 4)$$ $$2x^2 - 9x + 4 = 0$$` },
            { title: 'Solve', body: raw`$$(2x - 1)(x - 4) = 0$$ $$x = \tfrac12 \text{ or } x = 4$$ Both make $9x - 4$ positive, so both work.` },
            { title: 'Add their logs', body: raw`$$\log_2\tfrac12 + \log_2 4 = -1 + 2 = 1$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the value of $x + y + z$, given that $$\log_2(\log_3(\log_4 x)) = 0$$ $$\log_3(\log_2(\log_4 y)) = 0$$ $$\log_4(\log_3(\log 2z)) = 0$$`,
          answer: number('580'),
          steps: [
            { title: 'Find x', body: raw`$\log_3(\log_4 x) = 1$, so $\log_4 x = 3$: $$x = 4^3 = 64$$` },
            { title: 'Find y', body: raw`$\log_2(\log_4 y) = 1$, so $\log_4 y = 2$: $$y = 4^2 = 16$$` },
            { title: 'Find z', body: raw`$\log_3(\log 2z) = 1$, so $\log 2z = 3$. This log has base 10: $$2z = 1000$$ $$z = 500$$` },
            { title: 'Add', body: raw`$$64 + 16 + 500 = 580$$` },
          ],
        },
      ],
    },
    coordinate: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the slope of the line perpendicular to the line $3y - 4x = 11$.`,
          answer: number('-3/4'),
          steps: [
            { title: 'Find the line’s slope', body: raw`$$3y = 4x + 11$$ $$y = \tfrac43 x + \tfrac{11}{3}$$ The slope is $\frac43$.` },
            { title: 'Take the negative reciprocal', body: raw`$$-\tfrac34$$` },
          ],
        },
        {
          points: 4,
          text: raw`Line $L$ passes through $(0, 0)$ and $(4, 8)$. Line $M$, parallel to $L$, has a negative value for its $x$-intercept, and is 1 unit from line $L$. Find the $y$-intercept of line $M$. Express the answer as $(0, a)$, where $a$ is the $y$-intercept.`,
          answer: { ...pair('0', '√5'), help: 'Type an ordered pair like (3, 5). Type a square root like sqrt(7).' },
          steps: [
            { title: 'Write both lines', body: raw`The slope is $\frac84 = 2$. Line $L$ is $2x - y = 0$, and line $M$ is $2x - y + a = 0$.` },
            { title: 'Use the distance', body: raw`The distance between them is $$\frac{|a|}{\sqrt{2^2 + 1^2}} = 1$$ $$|a| = \sqrt5$$` },
            { title: 'Pick the sign', body: raw`The $x$-intercept is $-\frac a2$. It is negative, so $a$ is positive. The $y$-intercept is $(0, \sqrt5)$.` },
          ],
        },
        {
          points: 5,
          text: raw`The six points listed below are all plotted on the same Cartesian plane. Find the three points that lie on a single line. Answer with the letters of these three points (such as “ABC”) in alphabetical order. $$A: (-8, -5) \qquad B: (-4, -3)$$ $$C: (0, 0) \qquad D: (2, 1)$$ $$E: (5, 4) \qquad F: (11, 7)$$`,
          answer: { type: 'order', value: 'BDF', show: 'BDF', help: 'Type three letters, like ABC.' },
          steps: [
            { title: 'Find slopes from A', body: raw`To $B$, $C$, $D$, $E$ and $F$: $$\tfrac12, \ \tfrac58, \ \tfrac35, \ \tfrac{9}{13}, \ \tfrac{12}{19}$$ No two match, so $A$ is out.` },
            { title: 'Find slopes from B', body: raw`To $C$, $D$, $E$ and $F$: $$\tfrac34, \ \tfrac46, \ \tfrac79, \ \tfrac{10}{15}$$ $\frac46$ and $\frac{10}{15}$ are both $\frac23$. So $B$, $D$ and $F$ are on one line.` },
          ],
        },
      ],
    },
    functions: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $f(x) = 7x - 6$ and $g(x) = |16 - x|$, find $g(f(5))$.`,
          answer: number('13'),
          steps: [
            { title: 'Find f(5)', body: raw`$$7(5) - 6 = 29$$` },
            { title: 'Find g(29)', body: raw`$$|16 - 29| = |-13| = 13$$` },
          ],
        },
        {
          points: 4,
          text: raw`Suppose $f(x)$ is a quadratic function on the domain $x \ge \frac32$, $f^{-1}(x)$ is its inverse, $f^{-1}(9) = 4$, $f^{-1}(15) = 5$ and $f^{-1}(45) = 8$. Find $f(10)$.`,
          answer: number('75'),
          steps: [
            { title: 'Turn the inverse around', body: raw`$f(4) = 9$, $f(5) = 15$ and $f(8) = 45$.` },
            { title: 'Write equations', body: raw`For $f(x) = ax^2 + bx + c$: $$16a + 4b + c = 9$$ $$25a + 5b + c = 15$$ $$64a + 8b + c = 45$$` },
            { title: 'Subtract to remove c', body: raw`Second minus first: $9a + b = 6$. Third minus first, divided by 4: $12a + b = 9$. So $3a = 3$, $a = 1$, $b = -3$ and $c = 5$.` },
            { title: 'Find f(10)', body: raw`$$100 - 30 + 5 = 75$$` },
          ],
        },
        {
          points: 5,
          text: raw`Given $f(x) = 2x - 1$ and $g(1 - f(x)) = 6x + 5$, find $g^{-1}(10)$.`,
          answer: number('1/3'),
          steps: [
            { title: 'Simplify the input', body: raw`$$1 - (2x - 1) = 2 - 2x$$ So $g(2 - 2x) = 6x + 5$.` },
            { title: 'Make the output 10', body: raw`$$6x + 5 = 10$$ $$x = \tfrac56$$` },
            { title: 'Find the input', body: raw`$g^{-1}(10)$ is the input that gives 10: $$2 - 2 \cdot \tfrac56 = \tfrac13$$` },
          ],
        },
      ],
    },
    'trig-mechanics': {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`Find the measure of the acute angle, to the nearest degree, formed at the origin between the line $5x - 13y = 0$ and the $x$-axis.`,
          answer: number('21', { also: ['21.0375110254'], units: ['degrees', '°'] }),
          steps: [
            { title: 'Find the slope', body: raw`$$y = \tfrac{5}{13}x$$ The slope is the tangent of the angle with the $x$-axis.` },
            { title: 'Use inverse tangent', body: raw`$$\tan^{-1}\left(\tfrac{5}{13}\right) \approx 21.04°$$ To the nearest degree, that is 21°.` },
          ],
        },
        {
          points: 4,
          text: raw`From point $P$ on the ground, the top of a 51 foot flagpole is 30° up from the horizontal. From point $Q$ on the ground, the top is 60° up from the horizontal. Assuming the ground is level around the flagpole and that line $PQ$ passes through the base of the flagpole, find the minimum distance from $P$ to $Q$ in feet.`,
          answer: expression('34√3', { units: ['feet', 'ft'] }),
          steps: [
            { title: 'Put both on the same side', body: raw`The distance is smallest when $P$ and $Q$ are on the same side of the pole.`, figure: 'pole-sights' },
            { title: 'Find each distance to the pole', body: raw`$$P: \ \frac{51}{\tan 30°} = 51\sqrt3$$ $$Q: \ \frac{51}{\tan 60°} = 17\sqrt3$$` },
            { title: 'Subtract', body: raw`$$51\sqrt3 - 17\sqrt3 = 34\sqrt3 \approx 58.8897$$` },
          ],
        },
        {
          points: 5,
          text: raw`On a treasure map laid out on an $xy$ grid, Point $P$ is 23° south of due east from point $(1, 5)$ and 13° north of due east from point $(0, 0)$. Find the $(x, y)$ coordinates of point $P$. Round each coordinate to 4 decimal places.`,
          answer: { ...pair('8.27730631974', '1.91096673743'), show: '(8.2773, 1.9110)' },
          steps: [
            { title: 'Write two equations', body: raw`Let $P$ be $(x, y)$. From $(0, 0)$ it goes up, and from $(1, 5)$ it goes down: $$y = x\tan 13°$$ $$y = 5 - (x - 1)\tan 23°$$`, figure: 'treasure' },
            { title: 'Solve for x', body: raw`$$x(\tan 13° + \tan 23°) = 5 + \tan 23°$$ $$x = \frac{5 + \tan 23°}{\tan 13° + \tan 23°} \approx 8.2773$$` },
            { title: 'Find y', body: raw`$$y = x\tan 13° \approx 1.9110$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'literal',
          text: raw`Solve for $k$, assume no variables equal 0: $$T = 2\pi\sqrt{\frac mk}$$`,
          answer: expression('4π²m/T²'),
          steps: [
            { title: 'Square both sides', body: raw`$$T^2 = \frac{4\pi^2m}{k}$$` },
            { title: 'Solve for k', body: raw`$$k = \frac{4\pi^2m}{T^2}$$` },
          ],
        },
        {
          points: 3,
          category: 'functions',
          text: raw`$$f(x) = g(x) + p(x) - q(f(x))$$ where $f(x) = x^2 - 1$, $g(x) = x + 1$ and $q(x) = x + 2$. Find $p(4)$.`,
          answer: number('27'),
          steps: [
            { title: 'Find the values at 4', body: raw`$$f(4) = 15$$ $$g(4) = 5$$ $$q(f(4)) = q(15) = 17$$` },
            { title: 'Solve', body: raw`$$15 = 5 + p(4) - 17$$ $$p(4) = 27$$` },
          ],
        },
        {
          points: 3,
          category: 'coordinate',
          text: raw`Line $L$ has equation $y = 2x - 1$. Line $M$ is parallel to $L$. The $x$-intercept of $L$ is $(a, 0)$ and the $x$-intercept of $M$ is $(a + 1, 0)$. Find the $y$-intercept of the line $M$. Express as an ordered pair.`,
          answer: pair('0', '-3'),
          steps: [
            { title: 'Find the x-intercepts', body: raw`$2x - 1 = 0$ gives $a = \frac12$. Line $M$ crosses at $\frac32$.` },
            { title: 'Write line M', body: raw`It has slope 2: $$y = 2\left(x - \tfrac32\right) = 2x - 3$$ The $y$-intercept is $(0, -3)$.` },
          ],
        },
        {
          points: 4,
          category: 'trig-mechanics',
          text: raw`Find the measure in degrees of the smallest angle in a 4-5-6 triangle. Express the answer rounded to 4 decimal places or rounded to the nearest minute.`,
          answer: { type: 'angle', value: '41.4096221093', show: '41.4096' },
          steps: [
            { title: 'Pick the angle', body: raw`The smallest angle is across from the shortest side, 4.` },
            { title: 'Use the Law of Cosines', body: raw`$$4^2 = 5^2 + 6^2 - 2(5)(6)\cos\theta$$ $$\cos\theta = \frac{45}{60} = \frac34$$` },
            { title: 'Use inverse cosine', body: raw`$$\theta = \cos^{-1}\left(\tfrac34\right) \approx 41.4096°$$ The minutes are $0.4096 \cdot 60 \approx 25$, so it is also 41°25′.` },
          ],
        },
        {
          points: 4,
          category: 'logs',
          text: raw`Find $x$, if $\log_5 3 + \log_{25} 4 = \log_{125} x$.`,
          answer: number('216'),
          steps: [
            { title: 'Write the logs with base 5', body: raw`$25 = 5^2$ and $4 = 2^2$, so $\log_{25} 4 = \log_5 2$. $$\log_5 3 + \log_5 2 = \log_5 6$$` },
            { title: 'Write it with base 125', body: raw`Cube the base and the number: $$\log_5 6 = \log_{125} 6^3$$ $$x = 216$$` },
          ],
        },
        {
          points: 4,
          category: 'coordinate',
          text: raw`The reflection of the graph $5x - 8y - 14 = 0$ over the $x$-axis has equation $y = mx + b$. Give the value of $m + b$.`,
          answer: number('9/8'),
          steps: [
            { title: 'Reflect', body: raw`Reflecting over the $x$-axis changes $y$ to $-y$: $$5x + 8y - 14 = 0$$` },
            { title: 'Solve for y', body: raw`$$y = -\tfrac58 x + \tfrac74$$` },
            { title: 'Add', body: raw`$$-\tfrac58 + \tfrac{14}{8} = \tfrac98$$` },
          ],
        },
        {
          points: 5,
          category: 'logs',
          text: raw`Find the unique number $x$ such that $$\log_{(x - 1)}(2 - x) + \log_{(2 - x)}(x - 1) = 2$$`,
          answer: number('3/2'),
          steps: [
            { title: 'Use a shortcut letter', body: raw`The two logs are reciprocals. Let the first be $t$: $$t + \frac1t = 2$$` },
            { title: 'Solve for t', body: raw`$$t^2 - 2t + 1 = 0$$ $$(t - 1)^2 = 0$$ $$t = 1$$` },
            { title: 'Solve for x', body: raw`A log is 1 when the number equals the base: $$2 - x = x - 1$$ $$x = \tfrac32$$` },
          ],
        },
        {
          points: 5,
          category: 'trig-mechanics',
          text: raw`In the 3-dimensional figure, $\overline{PT} \perp \overline{AP}$, $\overline{PT} \perp \overline{BP}$, $\overline{AP} \perp \overline{BP}$ and $PT = 24$. Point $C$ is $\frac23$ of the distance from $A$ to $B$. $m\angle PAT$ is 38°27′ and $m\angle PBT$ is 45°18′. Find $m\angle PCT$ in degrees.`,
          figure: 'corner-pyramid',
          answer: { type: 'angle', value: '51.9757710274', show: '51.9758' },
          steps: [
            { title: 'Find AP and BP', body: raw`$$AP = \frac{24}{\tan 38°27'} \approx 30.2262$$ $$BP = \frac{24}{\tan 45°18'} \approx 23.7500$$` },
            { title: 'Find CP', body: raw`Put $P$ at $(0, 0)$ with $A$ on one axis and $B$ on the other. $C$ is $\frac23$ of the way to $B$, so it is $\frac13$ of $AP$ along one axis and $\frac23$ of $BP$ along the other: $$CP \approx \sqrt{10.0754^2 + 15.8333^2} \approx 18.7672$$` },
            { title: 'Find the angle', body: raw`Triangle $PCT$ has a right angle at $P$: $$\tan^{-1}\left(\frac{24}{18.7672}\right) \approx 51.9758°$$` },
          ],
        },
        {
          points: 5,
          category: 'functions',
          text: raw`Given that, on the domain $x \ge 0$, $f(x) = x^2 - 3$ and, on the domain $4 \le x \le 10.5$, $f(g(7)) = 22$, $f(g(8)) = 33$ and $f(g(10)) = 46$, find the sum of the coefficients and constant of the polynomial equation $g(x)$ of the least possible degree.`,
          answer: number('-8'),
          steps: [
            { title: 'Find the values of g', body: raw`$x^2 - 3 = 22$ gives 5, $x^2 - 3 = 33$ gives 6, and $x^2 - 3 = 46$ gives 7. So $g(7) = 5$, $g(8) = 6$ and $g(10) = 7$.` },
            { title: 'Pick the degree', body: raw`From 7 to 8 the slope is 1. From 8 to 10 it is $\frac12$. The points aren’t on a line, so $g$ is quadratic.` },
            { title: 'Write g', body: raw`Start with the line through the first two points, and add a part that is 0 at 7 and 8: $$g(x) = x - 2 + a(x - 7)(x - 8)$$ At 10: $8 + 6a = 7$, so $a = -\frac16$.` },
            { title: 'Add the coefficients', body: raw`The sum of the coefficients and constant is $g(1)$: $$1 - 2 - \tfrac16(-6)(-7) = -1 - 7 = -8$$` },
          ],
        },
      ],
    },
  },
};
