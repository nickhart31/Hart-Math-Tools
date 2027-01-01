// February 2022, Meet 4. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
import { raw, number, decimal, expression, pair } from './helpers.js';

export default {
  id: '2022-02',
  meet: 4,
  date: 'February 2022',
  rounds: {
    literal: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`The perimeter of a rectangle is given by $p = 2L + 2W$. The perimeter of a regular polygon is given by $p = Ln$. If the perimeters ($p$) and the lengths ($L$) are the same measure, find $L$ in terms of $n$ and $W$.`,
          answer: expression('2W/(n - 2)'),
          steps: [
            { title: 'Set the perimeters equal', body: raw`$$2L + 2W = Ln$$` },
            { title: 'Move the L terms together', body: raw`$$2W = Ln - 2L$$ $$2W = L(n - 2)$$` },
            { title: 'Divide', body: raw`$$L = \frac{2W}{n - 2}$$` },
          ],
        },
        {
          points: 4,
          text: raw`Assuming that all variables are positive, find the value of $r$ in terms of the other variables in the expression $$p + \frac{ar}{t} = \frac{cr - m}{a}$$`,
          answer: expression('(apt + mt)/(ct - a²)'),
          steps: [
            { title: 'Clear the fractions', body: raw`Multiply both sides by $at$: $$apt + a^2r = crt - mt$$` },
            { title: 'Move the r terms together', body: raw`$$apt + mt = crt - a^2r$$ $$apt + mt = r(ct - a^2)$$` },
            { title: 'Divide', body: raw`$$r = \frac{apt + mt}{ct - a^2}$$` },
          ],
        },
        {
          points: 5,
          text: raw`A man drives to work at 44 mph and arrives 1 minute early. When he drives 4 mph slower, he arrives 1 minute late. How many miles does he drive to work? The answer written as a simplified improper fraction is $\frac ab$. Find the value of $a + b$.`,
          answer: number('47'),
          steps: [
            { title: 'Write the distance two ways', body: raw`Let $t$ be the hours for arriving on time. One minute is $\frac{1}{60}$ hour: $$44\left(t - \tfrac{1}{60}\right) = 40\left(t + \tfrac{1}{60}\right)$$` },
            { title: 'Solve for t', body: raw`$$44t - 40t = \tfrac{44}{60} + \tfrac{40}{60}$$ $$4t = \tfrac{84}{60} = \tfrac75$$ $$t = \tfrac{7}{20}$$` },
            { title: 'Find the distance', body: raw`$$40\left(\tfrac{21}{60} + \tfrac{1}{60}\right) = 40 \cdot \tfrac{22}{60} = \tfrac{44}{3}$$` },
            { title: 'Add', body: raw`$$44 + 3 = 47$$` },
          ],
        },
      ],
    },
    logs: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Given that the three quantities below are equal to zero, find the value of $\frac ab + c$. $$\log_2(\log_3(\log_4 a)) = 0$$ $$\log_3(\log_4(\log_2 b)) = 0$$ $$\log_4(\log_2(\log_3 c)) = 0$$`,
          answer: number('13'),
          steps: [
            { title: 'Work from the outside in', body: raw`A log is 0 when it is the log of 1. A log is 1 when it is the log of its own base.` },
            { title: 'Find a', body: raw`$\log_3(\log_4 a) = 1$, so $\log_4 a = 3$: $$a = 4^3 = 64$$` },
            { title: 'Find b', body: raw`$\log_4(\log_2 b) = 1$, so $\log_2 b = 4$: $$b = 2^4 = 16$$` },
            { title: 'Find c', body: raw`$\log_2(\log_3 c) = 1$, so $\log_3 c = 2$: $$c = 3^2 = 9$$` },
            { title: 'Put them together', body: raw`$$\tfrac{64}{16} + 9 = 13$$` },
          ],
        },
        {
          points: 4,
          text: raw`Solve for $a$: $$\frac{1}{\log_{1024} a} + \frac{1}{\log_{729} a} - \frac{1}{\log_{36} a} = 4$$`,
          answer: number('12'),
          steps: [
            { title: 'Flip each log', body: raw`$\frac{1}{\log_b a} = \log_a b$, so $$\log_a 1024 + \log_a 729 - \log_a 36 = 4$$` },
            { title: 'Combine the logs', body: raw`$$\log_a \frac{1024 \cdot 729}{36} = 4$$ $$a^4 = 256 \cdot 81 = 4^4 \cdot 3^4$$` },
            { title: 'Take the fourth root', body: raw`A base is positive: $$a = 4 \cdot 3 = 12$$` },
          ],
        },
        {
          points: 5,
          text: raw`Evaluate the product $xy$, given that $$\frac{\log_2\left(\dfrac{x^3}{8}\right)}{\log_7\left(\dfrac{343}{y^2}\right)} = 3$$ and $$\log_7\left(\frac{49}{y}\right) = \log_2\left(\frac x4\right)$$`,
          answer: number('16'),
          steps: [
            { title: 'Use shortcut letters', body: raw`Let $u = \log_2 x$ and $v = \log_7 y$. Split each log with the quotient and power rules.` },
            { title: 'Rewrite the first equation', body: raw`$$3u - 3 = 3(3 - 2v)$$ $$u = 4 - 2v$$` },
            { title: 'Rewrite the second equation', body: raw`$$2 - v = u - 2$$ $$u = 4 - v$$` },
            { title: 'Solve', body: raw`$4 - 2v = 4 - v$, so $v = 0$ and $u = 4$. Then $y = 7^0 = 1$ and $x = 2^4 = 16$. $$xy = 16$$` },
          ],
        },
      ],
    },
    coordinate: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Line $m$ contains point $(5, 7)$ and is parallel to the line $y = \frac35 x - 2$. Find the $y$-intercept of line $m$ in the form $(x, y)$.`,
          answer: pair('0', '4'),
          steps: [
            { title: 'Use the same slope', body: raw`Parallel lines have equal slopes, so line $m$ is $y = \frac35 x + b$.` },
            { title: 'Put in the point', body: raw`$$7 = \tfrac35(5) + b$$ $$b = 4$$ The $y$-intercept is $(0, 4)$.` },
          ],
        },
        {
          points: 4,
          text: raw`If $(2, 5)$ is the midpoint of the line segment whose endpoints are $(5, y)$ and $(x, 7)$, find the value of $x + y$.`,
          answer: number('2'),
          steps: [
            { title: 'Average the x’s', body: raw`$$\frac{5 + x}{2} = 2$$ $$x = -1$$` },
            { title: 'Average the y’s', body: raw`$$\frac{y + 7}{2} = 5$$ $$y = 3$$` },
            { title: 'Add', body: raw`$$-1 + 3 = 2$$` },
          ],
        },
        {
          points: 5,
          text: raw`Line $t$ contains the points $(2, 3)$, $(8, 5)$ and $(x, y)$. Line $p$ contains the points $(-2, 9)$ and $(x, y)$. Find the value of $10(x + y)$, if line $t$ is perpendicular to line $p$.`,
          answer: number('26'),
          steps: [
            { title: 'Write line t', body: raw`Its slope is $\frac{5 - 3}{8 - 2} = \frac13$: $$y - 3 = \tfrac13(x - 2)$$ $$3y - x = 7$$` },
            { title: 'Write line p', body: raw`Its slope is $-3$: $$y - 9 = -3(x + 2)$$ $$y = 3 - 3x$$` },
            { title: 'Find where they meet', body: raw`$$3(3 - 3x) - x = 7$$ $$9 - 10x = 7$$ $$x = 0.2, \quad y = 2.4$$` },
            { title: 'Find the value', body: raw`$$10(0.2 + 2.4) = 26$$` },
          ],
        },
      ],
    },
    functions: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $f(x) = 2x^4 - 3x^2 - 4x + 9$ and $g(x) = -3$, find $g(f(-4))$.`,
          answer: number('-3'),
          steps: [
            { title: 'Look at g first', body: raw`$g$ is a constant function. It gives $-3$ for every input, so you don’t need $f(-4)$.` },
          ],
        },
        {
          points: 4,
          text: raw`If $$f(3x - 1) = x^3 + x^2 - x - 1$$ find the value of $f(5)$.`,
          answer: number('9'),
          steps: [
            { title: 'Find the x that gives 5', body: raw`$$3x - 1 = 5$$ $$x = 2$$` },
            { title: 'Put it in', body: raw`$$8 + 4 - 2 - 1 = 9$$` },
          ],
        },
        {
          points: 5,
          text: raw`$f(2x + 5) = 8x^2 + 34x + 37$ and $f(x) = ax^2 + bx + c$. Find the numerical value of $abc$.`,
          answer: number('-12'),
          steps: [
            { title: 'Use a new letter', body: raw`Let $u = 2x + 5$. Then $x = \frac{u - 5}{2}$.` },
            { title: 'Substitute', body: raw`$$8x^2 = 2(u - 5)^2 = 2u^2 - 20u + 50$$ $$34x = 17(u - 5) = 17u - 85$$` },
            { title: 'Add', body: raw`$$f(u) = 2u^2 - 3u + (50 - 85 + 37)$$ $$f(u) = 2u^2 - 3u + 2$$` },
            { title: 'Multiply', body: raw`$$abc = (2)(-3)(2) = -12$$` },
          ],
        },
      ],
    },
    'trig-mechanics': {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`From the top edge of a building with a flat roof, 24 feet above the ground, the angle of depression to the end of the building’s shadow is 17°40′. If the ground is level at the base of the building, how long is the shadow to the nearest foot?`,
          answer: number('75', { also: ['75.3532661199'], units: ['feet', 'ft'] }),
          steps: [
            { title: 'Draw the triangle', body: raw`The angle of depression equals the angle of elevation from the end of the shadow.`, figure: 'shadow' },
            { title: 'Use tangent', body: raw`40 minutes is $\frac{40}{60}$ of a degree. $$\tan 17°40' = \frac{24}{x}$$ $$x = \frac{24}{\tan 17°40'} \approx 75.35$$ To the nearest foot, that is **75**.` },
          ],
        },
        {
          points: 4,
          text: raw`A flagpole is attached to the edge of a building. Five feet of the pole was placed down the side of the building to attach it. From a point $P$ on level ground 50 feet from the building, the angle of elevation subtended by the building is 40°12′. The part of the flagpole, above the top of the building, subtends an angle of 12°23′ from $P$. How long is the flagpole to the nearest 10th of a foot?`,
          answer: number('28.1', { also: ['28.1045983870'], units: ['feet', 'ft'] }),
          steps: [
            { title: 'Draw it', body: raw`The angle up to the top of the pole is $40°12' + 12°23' = 52°35'$.`, figure: 'flagpole' },
            { title: 'Find the two heights', body: raw`$$50 \tan 52°35' \approx 65.358$$ $$50 \tan 40°12' \approx 42.253$$` },
            { title: 'Find the whole pole', body: raw`The part above the building is about 23.105 feet. Add the 5 feet that go down the side: $$23.105 + 5 = 28.105$$ To the nearest tenth, that is **28.1** feet.` },
          ],
        },
        {
          points: 5,
          text: raw`Planes $A$ and $B$ are flying at right angles toward each other at different altitudes. Plane $A$ is at an altitude of 6000 feet, flying at 150 mph and is 15 miles from the line where their paths would cross, one above the other. Plane $B$ is at an altitude of 3000 feet, flying at 120 mph and is 12 miles from the line where their paths would cross. In 10 minutes, how far apart are the two planes? Find the answer in miles correct to 4 decimal places.`,
          answer: decimal('12.8188466946', 4, { units: ['miles', 'mi'] }),
          steps: [
            { title: 'See how far each flies', body: raw`10 minutes is $\frac16$ of an hour. Plane $A$ flies 25 miles, so it is 10 miles past the crossing. Plane $B$ flies 20 miles, so it is 8 miles past.` },
            { title: 'Find the height between them', body: raw`$$6000 - 3000 = 3000 \text{ feet} = \tfrac{3000}{5280} \text{ miles}$$` },
            { title: 'Use the Pythagorean Theorem in 3 directions', body: raw`$$\sqrt{10^2 + 8^2 + \left(\tfrac{3000}{5280}\right)^2} \approx 12.8188$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'logs',
          text: raw`Find the positive integer $N$ so that $N < \log_2 700 < N + 1$.`,
          answer: number('9'),
          steps: [
            { title: 'Find the powers of 2 around 700', body: raw`$$2^9 = 512 \qquad 2^{10} = 1024$$ 700 is between them, so $\log_2 700$ is between 9 and 10. $N = 9$.` },
          ],
        },
        {
          points: 3,
          category: 'coordinate',
          text: raw`If the points $(7, 6)$, $(9, 1)$ and $(1, 2)$ are three vertices of a parallelogram which is contained entirely in the first quadrant, what is the fourth vertex?`,
          answer: pair('15', '5'),
          steps: [
            { title: 'Find the three possible points', body: raw`Add two of the points and subtract the third: $$(7 + 9 - 1, \ 6 + 1 - 2) = (15, 5)$$ $$(7 + 1 - 9, \ 6 + 2 - 1) = (-1, 7)$$ $$(9 + 1 - 7, \ 1 + 2 - 6) = (3, -3)$$` },
            { title: 'Pick the one in the first quadrant', body: raw`Only $(15, 5)$ has both numbers positive.` },
          ],
        },
        {
          points: 3,
          category: 'logs',
          text: raw`Given that $f(x) = \log_x(x + 2)$, find all values of $x$ that satisfy $f(x) = f(4 - f(2))$.`,
          answer: number('2'),
          steps: [
            { title: 'Find the right side', body: raw`$$f(2) = \log_2 4 = 2$$ $$f(4 - 2) = f(2) = 2$$` },
            { title: 'Solve f(x) = 2', body: raw`$$\log_x(x + 2) = 2$$ $$x^2 = x + 2$$ $$(x - 2)(x + 1) = 0$$` },
            { title: 'Check', body: raw`A base can’t be negative, so $-1$ is out. Only $x = 2$ works.` },
          ],
        },
        {
          points: 4,
          category: 'literal',
          text: raw`A bicycle store owner asks one of his employees to count the number of bicycles and tricycles in his store. The employee knows his employer likes puzzles, so he tells his employer there are a total of 169 wheels, but only 152 pedals. How many more bikes than trikes are in his store?`,
          answer: number('42'),
          steps: [
            { title: 'Write two equations', body: raw`Let there be $b$ bikes and $t$ trikes. Each has 2 pedals. $$2b + 3t = 169$$ $$2b + 2t = 152$$` },
            { title: 'Solve', body: raw`Subtract: $t = 17$. Then $2b = 152 - 34 = 118$, so $b = 59$.` },
            { title: 'Compare', body: raw`$$59 - 17 = 42$$` },
          ],
        },
        {
          points: 4,
          category: 'trig-mechanics',
          text: raw`Two externally tangent circles have radii of 8 and 3. Two external tangents to both circles are drawn and meet at a point $P$. Find the measure of angle $P$ to the nearest 10th of a degree, if $m\angle P < 90°$.`,
          answer: number('54.1', { also: ['54.0713835788'], units: ['degrees', '°'] }),
          steps: [
            { title: 'Draw the centers and radii', body: raw`The centers are $8 + 3 = 11$ apart. A radius meets a tangent line at a right angle. Draw a segment from $W$ parallel to the top tangent. It cuts the big radius into 3 and 5.`, figure: 'tangent-circles' },
            { title: 'Find half of angle P', body: raw`The right triangle with sides 5 and 11 has the same angle at $W$ as half of angle $P$: $$\sin\left(\tfrac12 P\right) = \tfrac{5}{11}$$` },
            { title: 'Double it', body: raw`$$P = 2\sin^{-1}\left(\tfrac{5}{11}\right) \approx 54.07°$$ To the nearest tenth, that is 54.1°.` },
          ],
        },
        {
          points: 4,
          category: 'percent',
          text: raw`Grant plays several rounds of a game in which he begins with $n$ dollars. When he wins, he gains half of what he has. When he loses, he loses half of what he has. He wins on all odd rounds and loses on all even rounds. After the tenth round he has \$121.50. Find $n$.`,
          answer: number('512', { units: ['dollars'] }),
          steps: [
            { title: 'See what two rounds do', body: raw`A win multiplies by $\frac32$ and a loss by $\frac12$. Together they multiply by $\frac34$.` },
            { title: 'Write an equation', body: raw`Ten rounds are 5 wins and 5 losses: $$n\left(\tfrac34\right)^5 = 121.5$$` },
            { title: 'Solve', body: raw`$$n = 121.5 \cdot \frac{1024}{243} = 512$$` },
          ],
        },
        {
          points: 5,
          category: 'coordinate',
          text: raw`The graph of $y = \frac{13}{7}x - \frac67$ passes through how many lattice points (points where both the $x$ and the $y$ coordinates are integers) for $0 < y < 100$?`,
          answer: number('8'),
          steps: [
            { title: 'Find the first point', body: raw`$x = 1$ gives $y = \frac{13 - 6}{7} = 1$. So $(1, 1)$ is a lattice point.` },
            { title: 'Use the slope', body: raw`The slope is $\frac{13}{7}$, so the next lattice point is 7 to the right and 13 up.` },
            { title: 'List the y’s', body: raw`$$1, 14, 27, 40, 53, 66, 79, 92$$ The next is 105, which is too big. There are **8**.` },
          ],
        },
        {
          points: 5,
          category: 'logs',
          text: raw`$$\log_4\sqrt[3]{128} - \log_9\sqrt[4]{2187}$$ $$+ \log_8\sqrt[5]{256} - \log_{27}\sqrt[6]{243} = \frac xy$$ where $x$ and $y$ are relatively prime. Find the value of $x - y$.`,
          answer: number('-163'),
          steps: [
            { title: 'Write each log with one base', body: raw`$$\log_4 2^{7/3} = \tfrac73 \div 2 = \tfrac76$$ $$\log_9 3^{7/4} = \tfrac74 \div 2 = \tfrac78$$ $$\log_8 2^{8/5} = \tfrac85 \div 3 = \tfrac{8}{15}$$ $$\log_{27} 3^{5/6} = \tfrac56 \div 3 = \tfrac{5}{18}$$` },
            { title: 'Combine with the denominator 360', body: raw`$$\frac{420 - 315 + 192 - 100}{360} = \frac{197}{360}$$` },
            { title: 'Subtract', body: raw`$$197 - 360 = -163$$` },
          ],
        },
        {
          points: 5,
          category: 'coordinate',
          text: raw`3 of the vertices of a parallelogram are $(-2, 5)$, $(8, 7)$ and $(-7, -4)$. Find the perimeter of the triangle made by the possibilities of the fourth vertex. Find the answer correct to 4 decimal places.`,
          answer: expression('2√106 + 4√26 + 2√346', { show: '78.1895' }),
          steps: [
            { title: 'Find the three possible points', body: raw`Add two of the points and subtract the third: $$(3, -2) \qquad (13, 16) \qquad (-17, -6)$$` },
            { title: 'Find the distances between them', body: raw`$$\sqrt{10^2 + 18^2} = \sqrt{424}$$ $$\sqrt{20^2 + 4^2} = \sqrt{416}$$ $$\sqrt{30^2 + 22^2} = \sqrt{1384}$$` },
            { title: 'Add', body: raw`$$20.5913 + 20.3961 + 37.2022 \approx 78.1895$$` },
          ],
        },
      ],
    },
  },
};
