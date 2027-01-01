// February 2026, Meet 4. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
import { raw, number, decimal, expression, interval, pair, values } from './helpers.js';

export default {
  id: '2026-02',
  meet: 4,
  date: 'February 2026',
  rounds: {
    literal: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Solve the following for $a$, as a single fraction in simplest form. No variables equal 0, and no variables equal each other. $$apr - rcp = tap$$`,
          answer: expression('rc/(r - t)'),
          steps: [
            { title: 'Divide by p', body: raw`Every term has a $p$: $$ar - rc = ta$$` },
            { title: 'Move the a terms together', body: raw`$$ar - ta = rc$$ $$a(r - t) = rc$$` },
            { title: 'Divide', body: raw`$$a = \frac{rc}{r - t}$$` },
          ],
        },
        {
          points: 4,
          text: raw`A trapezoid is placed on top of a rectangle to form a hexagon. The area of the hexagon is given by $A = \frac12 h(B + b) + Bh$. The heights of the rectangle and the trapezoid are the same. Find $h$ in terms of $A$, $B$ and $b$ as a single fraction in simplest form.`,
          answer: expression('2A/(3B + b)', { cased: true, help: 'Capital and small letters are different here. Type a fraction like 5B/(b + 2).' }),
          steps: [
            { title: 'Clear the fraction', body: raw`Multiply by 2: $$2A = h(B + b) + 2Bh$$` },
            { title: 'Factor out h', body: raw`$$2A = h(B + b + 2B) = h(3B + b)$$` },
            { title: 'Divide', body: raw`$$h = \frac{2A}{3B + b}$$` },
          ],
        },
        {
          points: 5,
          text: raw`A farmer wants to buy a hundred head of cattle, consisting of bulls, cows and calves for \$20,000. For each bull he would pay \$2000, for each cow he would pay \$1000 and he would pay \$200 for each pair of calves. How many bulls, how many cows and how many calves must he buy of each, for him to pay \$20,000 for the 100 head of cattle?`,
          answer: { ...pair('1', '9', '90'), show: '1 bull, 9 cows, 90 calves', help: 'Type bulls, cows and calves in that order, like 2, 3, 4.' },
          steps: [
            { title: 'Write two equations', body: raw`Let there be $b$ bulls, $c$ cows and $a$ calves. A calf costs 100 dollars. $$b + c + a = 100$$ $$2000b + 1000c + 100a = 20{,}000$$` },
            { title: 'Remove a', body: raw`Divide the second equation by 100, and subtract the first: $$19b + 9c = 100$$` },
            { title: 'Try whole numbers', body: raw`$b$ is 5 or less. Then $100 - 19b$ is 81, 62, 43, 24 or 5. Only 81 is a multiple of 9. So $b = 1$ and $c = 9$.` },
            { title: 'Find the calves', body: raw`$$100 - 1 - 9 = 90$$ He buys 1 bull, 9 cows and 90 calves.` },
          ],
        },
      ],
    },
    logs: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $\log_b M = \log_c N = 9$, find the value of $\log_{bc} MN$.`,
          answer: number('9'),
          steps: [
            { title: 'Write M and N as powers', body: raw`$$M = b^9 \qquad N = c^9$$` },
            { title: 'Multiply', body: raw`$$MN = b^9c^9 = (bc)^9$$ So $\log_{bc} MN = 9$.` },
          ],
        },
        {
          points: 4,
          text: raw`Solve for $x$ over the real numbers: $$\log_8(x + 6) + \log_8(x - 6) = 2$$`,
          answer: number('10'),
          steps: [
            { title: 'Combine the logs', body: raw`$$\log_8(x^2 - 36) = 2$$ $$x^2 - 36 = 64$$` },
            { title: 'Solve', body: raw`$$x^2 = 100$$ $$x = \pm10$$` },
            { title: 'Check', body: raw`$x = -10$ would need the log of a negative number, so it is out. $x = 10$ works.` },
          ],
        },
        {
          points: 5,
          text: raw`Solve for $x$: $$\log x = \tfrac12\left(\tfrac12\log 16 + \log 12\right)$$ $$- \tfrac13(\log 25 + \log 40)$$`,
          answer: expression('2√3/5'),
          steps: [
            { title: 'Simplify the first part', body: raw`$\frac12\log 16 = \log 4$: $$\tfrac12(\log 4 + \log 12) = \tfrac12\log 48 = \log\sqrt{48}$$` },
            { title: 'Simplify the second part', body: raw`$$\tfrac13\log 1000 = \tfrac13 \cdot 3 = 1 = \log 10$$` },
            { title: 'Subtract the logs', body: raw`$$x = \frac{\sqrt{48}}{10} = \frac{4\sqrt3}{10} = \frac{2\sqrt3}{5}$$` },
          ],
        },
      ],
    },
    coordinate: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`The line through $(5, -2)$, that is perpendicular to $y = \frac12 x - 3$, has an $x$-intercept in the form $(a, 0)$. Find $a$.`,
          answer: number('4'),
          steps: [
            { title: 'Write the line', body: raw`The perpendicular slope is $-2$: $$y + 2 = -2(x - 5)$$` },
            { title: 'Make y 0', body: raw`$$2 = -2(a - 5)$$ $$-1 = a - 5$$ $$a = 4$$` },
          ],
        },
        {
          points: 4,
          text: raw`Quadrilateral $EFGH$ has vertices $E(-2, -8)$, $F(-5, 15)$, $G(4, 10)$ and $H(2, -6)$. The diagonals $\overline{EG}$ and $\overline{FH}$ intersect at point $(a, b)$. Find the value of $a + b$.`,
          answer: number('-2/3'),
          steps: [
            { title: 'Write line EG', body: raw`The slope is $\frac{10 + 8}{4 + 2} = 3$: $$y = 3x - 2$$` },
            { title: 'Write line FH', body: raw`The slope is $\frac{-6 - 15}{2 + 5} = -3$: $$y = -3x$$` },
            { title: 'Find where they meet', body: raw`$$3x - 2 = -3x$$ $$x = \tfrac13, \quad y = -1$$` },
            { title: 'Add', body: raw`$$\tfrac13 - 1 = -\tfrac23$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find all the values of $k$, such that the point $(3, 10)$ is exactly 14 units from the line $k - 3x = 4y$.`,
          answer: values('-21', '119'),
          steps: [
            { title: 'Write the line with 0 on one side', body: raw`$$3x + 4y - k = 0$$` },
            { title: 'Use the distance formula', body: raw`$$\frac{|3(3) + 4(10) - k|}{\sqrt{3^2 + 4^2}} = 14$$ $$|49 - k| = 70$$` },
            { title: 'Solve both cases', body: raw`$49 - k = 70$ gives $k = -21$. $49 - k = -70$ gives $k = 119$.` },
          ],
        },
      ],
    },
    functions: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $f(x) = 3 + 7x$ and $g(x) = 2 - x$, find the value of $$f(-2) + g(-2) + f(g(-2)) + g(f(-2))$$`,
          answer: number('37'),
          steps: [
            { title: 'Find the first two', body: raw`$$f(-2) = 3 - 14 = -11$$ $$g(-2) = 2 + 2 = 4$$` },
            { title: 'Use them inside', body: raw`$$f(4) = 3 + 28 = 31$$ $$g(-11) = 2 + 11 = 13$$` },
            { title: 'Add', body: raw`$$-11 + 4 + 31 + 13 = 37$$` },
          ],
        },
        {
          points: 4,
          text: raw`$g(x)$ is defined by $(-2, 4)$, $(-1, 3)$, $(0, 1)$, $(5, 12)$ and $h(x)$ is defined by $(5, -2)$, $(4, 5)$, $(12, 1)$, $(16, 12)$. Compute $$\frac{h(g(h(g(-2))))}{h^{-1}(g^{-1}(h^{-1}(g^{-1}(12))))}$$`,
          answer: number('1/5'),
          steps: [
            { title: 'Work the top from the inside', body: raw`$$g(-2) = 4$$ $$h(4) = 5$$ $$g(5) = 12$$ $$h(12) = 1$$` },
            { title: 'Work the bottom from the inside', body: raw`An inverse goes from the output back to the input: $$g^{-1}(12) = 5$$ $$h^{-1}(5) = 4$$ $$g^{-1}(4) = -2$$ $$h^{-1}(-2) = 5$$` },
            { title: 'Divide', body: raw`$$\tfrac15$$` },
          ],
        },
        {
          points: 5,
          text: raw`Let $f(3 - 2x) = \dfrac{7 - 10x}{22x + 3}$, where $x \ne -\frac{3}{22}$. Find $x$ such that $f(5 - 2x) = 2$.`,
          answer: number('55/54'),
          steps: [
            { title: 'Match the inputs', body: raw`$5 - 2x = 3 - 2(x - 1)$. So to get $f(5 - 2x)$, put $x - 1$ in place of $x$.` },
            { title: 'Substitute', body: raw`$$f(5 - 2x) = \frac{7 - 10(x - 1)}{22(x - 1) + 3} = \frac{17 - 10x}{22x - 19}$$` },
            { title: 'Solve', body: raw`$$17 - 10x = 2(22x - 19)$$ $$17 - 10x = 44x - 38$$ $$55 = 54x$$ $$x = \tfrac{55}{54}$$` },
          ],
        },
      ],
    },
    'trig-mechanics': {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`In triangle $ABC$, $m\angle A = 90°$ and $m\angle B = 36°$. If $BC = 7$, find $AC$.`,
          figure: 'small-right',
          answer: decimal('4.11449676605', 4),
          steps: [
            { title: 'Use sine', body: raw`$AC$ is opposite $B$, and $BC$ is the hypotenuse: $$\sin 36° = \frac{AC}{7}$$` },
            { title: 'Solve', body: raw`$$AC = 7\sin 36° \approx 4.1145$$` },
          ],
        },
        {
          points: 4,
          text: raw`In triangle $EFG$, $EG = 19.2$ ft, $GF = 12$ ft and $m\angle EFG$ = 100°18′. Find the measure of the smallest angle of the triangle. Write your answer to the nearest minute.`,
          answer: { type: 'angle', value: '37.9466996323', minutes: true, show: '37°57′', help: 'Type degrees and minutes like 12°34\'. You can type deg for °.' },
          steps: [
            { title: 'Find the angle across from 12', body: raw`100°18′ is 100.3°, and it is across from $EG = 19.2$. Use the Law of Sines: $$\frac{\sin E}{12} = \frac{\sin 100.3°}{19.2}$$ $$\sin E \approx 0.61493$$ $$E \approx 37.947°$$` },
            { title: 'Check the third angle', body: raw`$$180 - 100.3 - 37.947 \approx 41.753°$$ So $E$ is the smallest.` },
            { title: 'Change to minutes', body: raw`$$0.947 \cdot 60 \approx 57$$ The angle is 37°57′.` },
          ],
        },
        {
          points: 5,
          text: raw`The side lengths of triangle $CAR$ are $AC = 3$, $CR = 4$ and $AR = 6$. Point $D$ is chosen on $\overline{AR}$ such that $AD = 5$ and $DR = 1$. Compute the length of segment $CD$.`,
          figure: 'split-triangle',
          answer: expression('√354/6'),
          steps: [
            { title: 'Find cos R in the big triangle', body: raw`$$3^2 = 4^2 + 6^2 - 2(4)(6)\cos R$$ $$\cos R = \tfrac{43}{48}$$` },
            { title: 'Use it in triangle CDR', body: raw`$$CD^2 = 4^2 + 1^2 - 2(4)(1) \cdot \tfrac{43}{48}$$ $$CD^2 = 17 - \tfrac{43}{6} = \tfrac{59}{6}$$` },
            { title: 'Take the square root', body: raw`$$CD = \sqrt{\tfrac{59}{6}} = \frac{\sqrt{354}}{6} \approx 3.1358$$` },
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
          text: raw`Solve the equation $$8ab - 2axy = 10ay - 14xy$$ for $x$. No variables equal 0. If the answer is a fraction, the denominator does not equal 0.`,
          answer: expression('(4ab - 5ay)/(ay - 7y)'),
          steps: [
            { title: 'Move the x terms together', body: raw`$$8ab - 10ay = 2axy - 14xy$$` },
            { title: 'Factor and divide', body: raw`$$8ab - 10ay = x(2ay - 14y)$$ $$x = \frac{8ab - 10ay}{2ay - 14y}$$` },
            { title: 'Divide the top and bottom by 2', body: raw`$$x = \frac{4ab - 5ay}{ay - 7y}$$` },
          ],
        },
        {
          points: 3,
          category: 'coordinate',
          text: raw`$A(5, -3)$ and $B(-3, 5)$ form segment $AB$. A bug starts at $A$ and crawls along $\overline{AB}$ until it is $\frac34$ of the way to $B$ at $W$. Find the ordered pair for $W$.`,
          answer: pair('-1', '3'),
          steps: [
            { title: 'Find the whole trip', body: raw`From $A$ to $B$, $x$ changes by $-8$ and $y$ changes by $8$.` },
            { title: 'Take ¾ of it', body: raw`$$(5 - 6, \ -3 + 6) = (-1, 3)$$` },
          ],
        },
        {
          points: 3,
          category: 'functions',
          text: raw`Given that $$f(x) = 6x^4 + 17x^3 - 75x^2 - 26x + 120$$ find the value of $\dfrac{f(4)}{f(0)} + f(3) \cdot f(-5)$.`,
          answer: number('12'),
          steps: [
            { title: 'Find f(−5) first', body: raw`$$3750 - 2125 - 1875 + 130 + 120 = 0$$ So $f(3) \cdot f(-5) = 0$, and you don’t need $f(3)$.` },
            { title: 'Find f(4) and f(0)', body: raw`$$1536 + 1088 - 1200 - 104 + 120$$ $$= 1440$$ $$f(0) = 120$$` },
            { title: 'Put it together', body: raw`$$\tfrac{1440}{120} + 0 = 12$$` },
          ],
        },
        {
          points: 4,
          category: 'functions',
          text: raw`Let $g(x) = \dfrac{x + 4}{4 - 3x}$. Find the value of $x$ such that $g^{-1}(x)$ does not exist.`,
          answer: number('-1/3'),
          steps: [
            { title: 'Find the inverse', body: raw`Switch $x$ and $y$: $$x(4 - 3y) = y + 4$$ $$4x - 4 = y + 3xy$$ $$y = \frac{4x - 4}{1 + 3x}$$` },
            { title: 'Make the denominator 0', body: raw`$$1 + 3x = 0$$ $$x = -\tfrac13$$` },
          ],
        },
        {
          points: 4,
          category: 'coordinate',
          text: raw`The coordinates of triangle $ABC$ are $A(0, 0)$, $B(5, 0)$ and $C(0, 10)$. Point $A$ is reflected over side $BC$ and is labeled $A'$. Find the coordinates of $A'$.`,
          answer: pair('8', '4'),
          steps: [
            { title: 'Write the two lines', body: raw`Line $BC$ is $y = -2x + 10$. The line from $A$ that is perpendicular to it is $y = \frac12 x$.` },
            { title: 'Find where they meet', body: raw`$$\tfrac12 x = -2x + 10$$ $$x = 4, \quad y = 2$$` },
            { title: 'Go the same distance again', body: raw`$(4, 2)$ is the midpoint of $AA'$, so $A'$ is $(8, 4)$.` },
          ],
        },
        {
          points: 4,
          category: 'trig-mechanics',
          text: raw`The angle of elevation from point $P$ on level ground to the top of tower $C$ is 42°. From point $Q$, 75 meters beyond $P$ along the same line as $P$ to the tower, the angle of elevation to $C$ is 27°. Find the height of the tower.`,
          answer: decimal('88.0283766168', 4, { units: ['meters', 'm'] }),
          steps: [
            { title: 'Write two equations', body: raw`Let $x$ be the distance from $P$ to the tower: $$h = x\tan 42°$$ $$h = (x + 75)\tan 27°$$`, figure: 'tower-sights' },
            { title: 'Solve for x', body: raw`$$x = \frac{75\tan 27°}{\tan 42° - \tan 27°} \approx 97.7654$$` },
            { title: 'Find the height', body: raw`$$h = x\tan 42° \approx 88.0284 \text{ meters}$$` },
          ],
        },
        {
          points: 5,
          category: 'functions',
          text: raw`The graph of the function $f(x) = x^2 - 2x - 15$ is translated 20 units down and 19 units to the right. What is the sum of the $x$-intercepts of the translated graph?`,
          answer: number('40'),
          steps: [
            { title: 'Find the line of symmetry', body: raw`For $x^2 - 2x - 15$ it is $x = 1$. Moving down doesn’t change it. Moving 19 to the right makes it $x = 20$.` },
            { title: 'Use the symmetry', body: raw`The $x$-intercepts are the same distance from $x = 20$ on each side, so they add to $2 \cdot 20 = 40$.` },
            { title: 'Check', body: raw`The new function is $$x^2 - 40x + 364$$ $$= (x - 14)(x - 26)$$ and $14 + 26 = 40$.` },
          ],
        },
        {
          points: 5,
          category: 'logs',
          text: raw`Let $\lfloor A \rfloor$ denote the greatest integer less than or equal to the real number $A$. Find all values of $x$ such that $\lfloor \log_2 x \rfloor + \lfloor \log_3 x \rfloor = 7$.`,
          answer: interval('27 ≤ x < 32'),
          steps: [
            { title: 'See when each part changes', body: raw`$\lfloor \log_2 x \rfloor$ goes up at 2, 4, 8, 16, 32, and so on. $\lfloor \log_3 x \rfloor$ goes up at 3, 9, 27, 81, and so on.` },
            { title: 'Make a table', body: raw`$$\begin{array}{c|c|c|c} x & \log_2 & \log_3 & \text{sum} \\ \hline 16 \text{ to } 27 & 4 & 2 & 6 \\ 27 \text{ to } 32 & 4 & 3 & 7 \\ 32 \text{ to } 64 & 5 & 3 & 8 \end{array}$$` },
            { title: 'Write the answer', body: raw`The sum never goes down as $x$ grows, so it is 7 only when $27 \le x < 32$.` },
          ],
        },
        {
          points: 5,
          category: 'coordinate',
          text: raw`Find the distance between the vertices of $f(x)$ and $g(x)$, if $f(x) = -x^2 - 7x - 7.25$ and $g(x) = 2x^2 - 10x + 9.5$.`,
          answer: number('10'),
          steps: [
            { title: 'Find the vertex of f', body: raw`$x = -\frac{b}{2a} = -3.5$: $$f(-3.5) = -12.25 + 24.5 - 7.25 = 5$$` },
            { title: 'Find the vertex of g', body: raw`$x = \frac{10}{4} = 2.5$: $$g(2.5) = 12.5 - 25 + 9.5 = -3$$` },
            { title: 'Find the distance', body: raw`From $(-3.5, 5)$ to $(2.5, -3)$: $$\sqrt{6^2 + 8^2} = 10$$` },
          ],
        },
      ],
    },
  },
};
