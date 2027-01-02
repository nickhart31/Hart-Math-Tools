// The pre-made problems for Meet 4. written.js says what each part means.
import { raw, number, degrees, pair, expression, equation, steps } from '../meets/helpers.js';
import { w } from './written-kit.js';

export default [
  w('literal', '3w1', 'money', '1995-02', raw`A single elimination tennis tournament is to be played by 24 players. Two officials are to be hired for each match. The one at the net is to be paid \$25 per match, and the one on the line is to be paid \$18 per match. How much money is needed for the officials for all the matches, in dollars?`, number('989', { units: ['dollars'] }), steps(
    'Count the matches', raw`Every match sends one player home. Only the winner never loses, so 23 players have to lose one match each: $$24 - 1 = 23$$`,
    'Find the cost of one match', raw`$$25 + 18 = 43$$`,
    'Multiply', raw`$$23 \cdot 43 = 989$$`)),
  w('literal', '3w2', 'other', '1997-02', raw`A class was asked about music and sports. 14 students play an instrument and a sport. 18 play a sport but not an instrument. 6 play an instrument but not a sport. 7 do neither one. To the nearest tenth of a percent, what percent of the class plays an instrument?`, number('44.4', { units: ['%', 'percent'] }), steps(
    'Count the class', raw`The four groups don't overlap, so add them: $$14 + 18 + 6 + 7 = 45$$`,
    'Count the ones who play an instrument', raw`Two of the groups play one: $$14 + 6 = 20$$`,
    'Find the percent', raw`$$\tfrac{20}{45} = \tfrac49 \approx 0.4444$$ That is 44.4%.`)),
  w('literal', '4w1', 'bases', '2003-02', raw`Find $a + b$ in base 10, if $ab_9 = ba_7$. Here $a$ and $b$ are the digits in the two bases, and neither of them is 0.`, number('7'), steps(
    'Write both numbers in base 10', raw`In base 9 the first digit counts nines, and in base 7 it counts sevens: $$9a + b = 7b + a$$`,
    'Solve', raw`$$8a = 6b$$ $$4a = 3b$$`,
    'Find the digits', raw`$a$ has to be a multiple of 3 and $b$ a multiple of 4. Both are digits in base 7, so they are 6 or less. The only choice is $a = 3$ and $b = 4$.`,
    'Check and add', raw`$$9(3) + 4 = 31$$ $$7(4) + 3 = 31$$ $$3 + 4 = 7$$`)),
  w('literal', '4w2', 'chain', '2004-02', raw`There are 8 boxes in a crate, so $B = 8C$. There are $1\frac12$ dozen muffins in a box, so $D = \frac32B$. The muffins are sold in bags of 2, so $G = 6D$. Each bag gets 5 stickers, so $S = 5G$. How many stickers are needed for 3 crates of muffins (find $S$ if $C = 3$)?`, number('1080', { units: ['stickers'] }), steps(
    'Go one formula at a time', raw`The answer to each formula goes into the next one: $$B = 8(3) = 24$$ $$D = \tfrac32(24) = 36$$ $$G = 6(36) = 216$$ $$S = 5(216) = 1080$$`,
    'Check with one formula', raw`Put them together: $S = 5 \cdot 6 \cdot \tfrac32 \cdot 8C = 360C$. For 3 crates: $$360(3) = 1080$$`)),
  w('literal', '5w1', 'numbers', '2014-01', raw`Consider an interesting five-digit number $A$. If 2 is placed at the end of $A$ to make a six-digit number, it is 3 times the number made by placing 2 in front of $A$ to make a six-digit number. Find $A$.`, number('85714'), steps(
    'Write both numbers with A', raw`Placing a 2 at the end moves every digit of $A$ one place to the left: $$10A + 2$$ Placing a 2 in front adds 200,000: $$200000 + A$$`,
    'Write an equation', raw`$$10A + 2 = 3(200000 + A)$$`,
    'Solve', raw`$$10A + 2 = 600000 + 3A$$ $$7A = 599998$$ $$A = 85714$$`,
    'Check', raw`$$3 \cdot 285714 = 857142$$`)),
  w('literal', '5w2', 'money', '2026-02', raw`A shop owner wants to buy exactly one hundred toys, made up of trains, dolls and marbles, for exactly \$200. A train costs \$20, a doll costs \$6, and marbles cost \$1 for four. The owner must buy at least one of each. How many trains, how many dolls and how many marbles are bought? Give your answer as (trains, dolls, marbles).`, pair('1', '27', '72'), steps(
    'Write two equations', raw`Count the toys, and then the dollars: $$t + d + m = 100$$ $$20t + 6d + \tfrac14m = 200$$`,
    'Get rid of m', raw`Multiply the second equation by 4, and subtract the first one: $$80t + 24d + m = 800$$ $$79t + 23d = 700$$`,
    'Try whole numbers', raw`$t$ can be 8 at most, because $79(9) = 711$. For $t = 1$: $$23d = 700 - 79 = 621$$ $$d = 27$$ No other $t$ from 2 to 8 makes $700 - 79t$ a multiple of 23.`,
    'Find the marbles', raw`$$100 - 1 - 27 = 72$$`,
    'Check the cost', raw`$$20(1) + 6(27) + 72 \div 4 = 20 + 162 + 18 = 200$$`)),

  w('logs', '3w1', 'rules', '2004-02', raw`Let $P$ be the number of fish in a lake $t$ years from now, and let $S$ be the number of fish in the lake today. They follow the equation $$\log P = \log S + t \cdot \log(1.1)$$ In terms of $S$, find the number of fish 2 years from now.`, expression('1.21S'), steps(
    'Put in t = 2', raw`$$\log P = \log S + 2\log(1.1)$$`,
    'Write one log', raw`The 2 in front is a power, and adding logs multiplies: $$\log P = \log S + \log(1.1)^2$$ $$\log P = \log(1.21S)$$`,
    'Drop the logs', raw`The logs are equal, so the numbers inside are too: $$P = 1.21S$$`)),
  w('logs', '3w2', 'combine', '1993-02', raw`Find the exact value of $x$, if $\log x$ is the average of $\log 6$ and $\log 10$.`, expression('2√15', { form: 'simplest' }), steps(
    'Write the average', raw`$$\log x = \tfrac12(\log 6 + \log 10)$$`,
    'Write one log', raw`Adding logs multiplies, and the $\tfrac12$ in front is a square root: $$\log x = \tfrac12\log 60$$ $$\log x = \log\sqrt{60}$$`,
    'Simplify the root', raw`$$x = \sqrt{60} = 2\sqrt{15}$$`,
    'Check', raw`The average of the logs is the log of a number between 6 and 10, and $2\sqrt{15}$ is about 7.75.`)),
  w('logs', '4w1', 'rules', '2025-02', raw`If $$\frac{\log_a b^3}{\log_b a} + \frac{\log_{\frac{1}{a}} b}{\log_{\frac{1}{b}} a^2}$$ is expressed as $m(\log_a b)^n$, find the value of $m + n$.`, number('11/2'), steps(
    'Use one letter', raw`Let $L = \log_a b$. Trading the base and the number turns a log over, so $\log_b a = \frac{1}{L}$.`,
    'Find the first fraction', raw`The 3 comes out in front: $$3L \div \frac{1}{L} = 3L^2$$`,
    'Find the second fraction', raw`A base of $\frac{1}{a}$ changes the sign of the log: $$\log_{\frac{1}{a}} b = -L$$ $$\log_{\frac{1}{b}} a^2 = -\frac2L$$ $$-L \div \left(-\frac2L\right) = \frac{L^2}{2}$$`,
    'Add', raw`$$3L^2 + \tfrac12L^2 = \tfrac72L^2$$ So $m = \tfrac72$ and $n = 2$: $$\tfrac72 + 2 = \tfrac{11}{2}$$`)),
  w('logs', '4w2', 'given', '2011-02', raw`$\ln a = 4$ and $\ln b = 3$. Find $$\ln\left(\frac{a^3}{\sqrt{be}}\right)$$`, number('10'), steps(
    'Split the log', raw`The log of a fraction is a difference, and a square root is a power of $\tfrac12$: $$\ln a^3 - \ln\sqrt{be}$$ $$3\ln a - \tfrac12(\ln b + \ln e)$$`,
    'Put in the numbers', raw`$\ln e = 1$, because the base of $\ln$ is $e$: $$3(4) - \tfrac12(3 + 1) = 12 - 2 = 10$$`)),
  w('logs', '5w1', 'rules', '2003-02', raw`If $\log_a 3 = \log_b 27$, solve for $a$ in terms of $b$.`, expression('b^(1/3)'), steps(
    'Name the logs', raw`Both logs are the same number. Call it $n$: $$a^n = 3 \text{ and } b^n = 27$$`,
    'Connect them', raw`27 is $3^3$: $$b^n = (a^n)^3 = (a^3)^n$$ So $b = a^3$.`,
    'Solve for a', raw`$$a = \sqrt[3]{b}$$`,
    'Check with a number', raw`Try $b = 8$. Then $a = 2$. $$\log_8 27 = \frac{\log 3^3}{\log 2^3} = \frac{3\log 3}{3\log 2} = \log_2 3$$`)),
  w('logs', '5w2', 'rules', '2007-02', raw`Find all real values for $x$ if $$\log_x(x + 2) + \log_{x^2} 9 = 2$$`, expression('(3 + √33)/2'), steps(
    'Use the same base', raw`A square on the base and a square on the number cancel: $$\log_{x^2} 9 = \log_{x^2} 3^2 = \log_x 3$$`,
    'Write one log', raw`$$\log_x[3(x + 2)] = 2$$`,
    'Change it to a power', raw`$$3(x + 2) = x^2$$ $$x^2 - 3x - 6 = 0$$`,
    'Use the quadratic formula', raw`$$x = \frac{3 \pm \sqrt{9 + 24}}{2} = \frac{3 \pm \sqrt{33}}{2}$$`,
    'Check both answers', raw`$\sqrt{33}$ is about 5.74. The minus sign gives about $-1.37$, and the base of a log can't be negative. The plus sign gives about 4.37, which is fine: $$x = \frac{3 + \sqrt{33}}{2}$$`)),

  w('coordinate', '3w1', 'slope', '2013-01', raw`Two lines pass through the point $(-6, -5)$ in the $xy$-coordinate plane. One line has slope $m_1$ and a $y$-intercept at $(0, 7)$. The other line has slope $m_2$ and a $y$-intercept at $(0, 11)$. Find the value of $m_2 - m_1$.`, number('2/3'), steps(
    'Find the first slope', raw`Go from $(-6, -5)$ to $(0, 7)$: $$m_1 = \frac{7 - (-5)}{0 - (-6)} = \frac{12}{6} = 2$$`,
    'Find the second slope', raw`Go from $(-6, -5)$ to $(0, 11)$: $$m_2 = \frac{11 - (-5)}{0 - (-6)} = \frac{16}{6} = \tfrac83$$`,
    'Subtract', raw`$$\tfrac83 - 2 = \tfrac23$$`)),
  w('coordinate', '3w2', 'bisector', '2015-02', raw`If $(2, 7)$ and $(8, 3)$ are the coordinates of two opposite vertices of a square, what is the equation of the line that contains the other diagonal? State your answer in the form $y = mx + b$.`, equation('y = 3/2 x - 5/2'), steps(
    'See what you know about the diagonals', raw`The diagonals of a square cross in the middle, and they are perpendicular.`,
    'Find the middle', raw`$$\left(\frac{2 + 8}{2}, \frac{7 + 3}{2}\right)$$ The middle is $(5, 5)$.`,
    'Find the slope', raw`The first diagonal has a slope of $$\frac{3 - 7}{8 - 2} = -\tfrac23$$ Turn it over and change the sign: $\tfrac32$.`,
    'Write the equation', raw`$$5 = \tfrac32(5) + b$$ $$b = 5 - \tfrac{15}{2} = -\tfrac52$$ $$y = \tfrac32x - \tfrac52$$`)),
  w('coordinate', '4w1', 'along', '2014-01', raw`Find the next highest point $(x, y)$ on the line $7x - 9y = -4$ which is beyond the point $(2, 2)$ that also has integral values for both $x$ and $y$.`, pair('11', '9'), steps(
    'Find the slope', raw`$$9y = 7x + 4$$ The slope is $\tfrac79$.`,
    'Take one step', raw`7 and 9 have no common factor. So the smallest step with whole numbers is right 9 and up 7: $$(2 + 9, 2 + 7) = (11, 9)$$`,
    'Check', raw`$$7(11) - 9(9) = 77 - 81 = -4$$`)),
  w('coordinate', '4w2', 'distance', '2024-02', raw`Line $L$ passes through $(0, 0)$ and $(3, 6)$. Line $M$, parallel to $L$, has a negative value for its $x$-intercept, and is 2 units from line $L$. Find the $y$-intercept of line $M$. Express the answer as $(0, a)$, where $a$ is the $y$-intercept.`, pair('0', '2√5'), steps(
    'Write line L', raw`The slope is $6 \div 3 = 2$, so $L$ is $y = 2x$, or $2x - y = 0$.`,
    'Use the distance from a point to a line', raw`$M$ goes through $(0, a)$, and that point is 2 units from $L$: $$\frac{|2(0) - a|}{\sqrt{2^2 + (-1)^2}} = 2$$ $$|a| = 2\sqrt5$$`,
    'Pick the sign', raw`$M$ is $y = 2x + a$. Its $x$-intercept is $-\frac a2$, which is negative when $a$ is positive. So the point is $(0, 2\sqrt5)$.`)),
  w('coordinate', '5w1', 'collinear', '2024-02', raw`The six points listed below are all plotted on the same Cartesian plane. Find the three points that lie on a single line. Answer with the letters of these three points (such as “ABC”) in alphabetical order. $$A: (-6, 4) \qquad B: (-3, 2)$$ $$C: (0, 3) \qquad D: (2, 0)$$ $$E: (5, -2) \qquad F: (8, -3)$$`, { type: 'word', value: 'ADF' }, steps(
    'Find slopes from A', raw`Points on one line have the same slope between them. $$AB: \frac{2 - 4}{-3 - (-6)} = -\tfrac23$$ $$AC: \frac{3 - 4}{0 - (-6)} = -\tfrac16$$ $$AD: \frac{0 - 4}{2 - (-6)} = -\tfrac12$$ $$AE: \frac{-2 - 4}{5 - (-6)} = -\tfrac{6}{11}$$ $$AF: \frac{-3 - 4}{8 - (-6)} = -\tfrac12$$`,
    'Find the match', raw`$AD$ and $AF$ have the same slope, so $A$, $D$ and $F$ are on one line.`,
    'Check', raw`$$DF: \frac{-3 - 0}{8 - 2} = -\tfrac12$$`)),
  w('coordinate', '5w2', 'triangle', '2016-01', raw`$(7, 1)$ and $(3, -1)$ are the vertices of the base of an isosceles triangle. The third vertex of the triangle is 5 units from the base of the triangle and is in the first quadrant. Find the coordinates of the third vertex.`, pair('5 - √5', '2√5'), steps(
    'Find the middle of the base', raw`The third vertex is straight out from the middle of the base: $$\left(\frac{7 + 3}{2}, \frac{1 + (-1)}{2}\right)$$ The middle is $(5, 0)$.`,
    'Find the direction', raw`The slope of the base is $$\frac{-1 - 1}{3 - 7} = \tfrac12$$ The perpendicular slope is $-2$. So go left 1 for every 2 up.`,
    'Find how many steps', raw`One step is $\sqrt{1^2 + 2^2} = \sqrt5$ long. To go 5 units: $$\frac{5}{\sqrt5} = \sqrt5$$`,
    'Take the steps', raw`Go left $\sqrt5$ and up $2\sqrt5$: $$(5 - \sqrt5, 2\sqrt5)$$ Going the other way makes $y$ negative, and that isn't in the first quadrant.`)),

  w('functions', '3w1', 'model', '1994-02', raw`A farmer has 240 feet of wire, and uses all of it to make a rectangular pen for goats. A straight stone wall is one of the sides, so it needs no wire. A corner stake is set $x$ feet from the wall. Define the area function $A$ in terms of $x$.`, expression('240x - 2x^2'), steps(
    'Find the sides', raw`Two of the sides go out from the wall, and each is $x$ feet. The rest of the wire makes the side across from the wall: $$240 - 2x$$`,
    'Multiply', raw`$$A(x) = x(240 - 2x)$$ $$A(x) = 240x - 2x^2$$`,
    'Check with a number', raw`If $x = 20$, the sides are 20 and 200, and the area is $20 \cdot 200 = 4000$. $$240(20) - 2(20)^2 = 4800 - 800 = 4000$$`)),
  w('functions', '3w2', 'recursive', '2005-02', raw`If $f(1) = 3$ and $f(x + 2) = x \cdot f(x - 2)$, find $f(13)$.`, number('693'), steps(
    'See what the rule does', raw`The two insides are 4 apart. So the rule takes you from $f(1)$ to $f(5)$, then $f(9)$, then $f(13)$.`,
    'Put in x = 3', raw`$$f(5) = 3 \cdot f(1) = 3 \cdot 3 = 9$$`,
    'Put in x = 7', raw`$$f(9) = 7 \cdot f(5) = 7 \cdot 9 = 63$$`,
    'Put in x = 11', raw`$$f(13) = 11 \cdot f(9) = 11 \cdot 63 = 693$$`)),
  w('functions', '4w1', 'inverse', '2013-01', raw`When Ana gets a number, Ana triples it and tells the result to Ben. Ben subtracts 4 and tells the result to Cam. Cam subtracts what Ben says from 80 and tells the result to Dee. Dee adds 25 and says the result. Call these functions $A(x)$, $B(x)$, $C(x)$ and $D(x)$, and let $E(x) = D(C(B(A(x))))$. Find $E^{-1}(40)$.`, number('23'), steps(
    'See what it asks', raw`$E^{-1}(40)$ is the number Ana started with when Dee says 40. Go backward and undo each step.`,
    'Undo Dee', raw`$$40 - 25 = 15$$`,
    'Undo Cam', raw`$80$ minus the number was 15: $$80 - 15 = 65$$`,
    'Undo Ben and Ana', raw`$$65 + 4 = 69$$ $$69 \div 3 = 23$$`,
    'Check forward', raw`$$3(23) = 69$$ $$69 - 4 = 65$$ $$80 - 65 = 15$$ $$15 + 25 = 40$$`)),
  w('functions', '4w2', 'equation', '2011-02', raw`A function $f(n)$ defined for all positive integers has the property that $f(m) + f(n) = f(mn)$ for any two positive integers $m$ and $n$. If $f(2) = 5$ and $f(3) = 8$, then calculate $f(72)$.`, number('31'), steps(
    'Factor 72', raw`The function turns multiplying into adding. So break 72 into 2s and 3s: $$72 = 2 \cdot 2 \cdot 2 \cdot 3 \cdot 3$$`,
    'Add', raw`$$f(72) = 3f(2) + 2f(3)$$ $$3(5) + 2(8) = 15 + 16 = 31$$`)),
  w('functions', '5w1', 'unknown', '2010-02', raw`The number $r$ is said to be a fixed point of the function $f$, if $f(r) = r$. For which $b$, in terms of $a$, does the function $f(x) = x^2 + 2ax + b$ have exactly one fixed point?`, expression('(2a - 1)^2/4'), steps(
    'Write the equation for a fixed point', raw`$$x^2 + 2ax + b = x$$ $$x^2 + (2a - 1)x + b = 0$$`,
    'Use the discriminant', raw`A quadratic has exactly one answer when the number under the root in the quadratic formula is 0: $$(2a - 1)^2 - 4b = 0$$`,
    'Solve for b', raw`$$b = \frac{(2a - 1)^2}{4}$$`,
    'Check with a number', raw`Try $a = 1$. Then $b = \tfrac14$, and $f(x) = x$ is $x^2 + x + \tfrac14 = 0$. That is $\left(x + \tfrac12\right)^2 = 0$, which has one answer.`)),
  w('functions', '5w2', 'unknown', '1993-02', raw`If $f(x) = \sqrt{x - a} + b$, find the values of $a$ and $b$ so that $f(27) = 9$ and $f(11) = 7$. Give your answer as $(a, b)$.`, pair('2', '4'), steps(
    'Name the two roots', raw`Let $u = \sqrt{27 - a}$ and $v = \sqrt{11 - a}$. Then $u + b = 9$ and $v + b = 7$.`,
    'Subtract', raw`$$u - v = 2$$`,
    'Subtract the squares', raw`The $a$ cancels: $$u^2 - v^2 = 27 - 11 = 16$$ $$(u - v)(u + v) = 16$$ $$u + v = 16 \div 2 = 8$$`,
    'Find a and b', raw`$u + v = 8$ and $u - v = 2$ give $u = 5$ and $v = 3$: $$a = 27 - 5^2 = 2$$ $$b = 9 - 5 = 4$$`,
    'Check', raw`$$\sqrt{27 - 2} + 4 = 9$$ $$\sqrt{11 - 2} + 4 = 7$$`)),

  w('trig-mechanics', '3w1', 'exact', '2009-02', raw`Consider the six trig functions sin, cos, tan, cot, sec, and csc on the domain $0° \le \theta \le 180°$. How many of the six functions can have a value of $-0.6$?`, number('3'), steps(
    'Look at sine and cosecant', raw`From 0° to 180° the sine is never negative. Cosecant is 1 over sine, so it isn't either. Neither one can be $-0.6$.`,
    'Look at cosine and secant', raw`The cosine goes from 1 down to $-1$, so it is $-0.6$ somewhere. Secant is 1 over cosine. It is always 1 or more, or $-1$ or less, so it can't be $-0.6$.`,
    'Look at tangent and cotangent', raw`From 90° to 180° both of them take every negative value. So both can be $-0.6$.`,
    'Count', raw`Cosine, tangent and cotangent can. That is 3 functions.`)),
  w('trig-mechanics', '3w2', 'right', '2011-02', raw`A rhombus has sides 13 units long and its height is 12 units. Find the measure of its obtuse angle to the nearest hundredth of a degree.`, degrees('112.62'), steps(
    'Draw the height', raw`The height makes a right triangle inside the rhombus. A side is the hypotenuse, and the height is across from the acute angle: $$\sin A = \frac{12}{13}$$`,
    'Find the acute angle', raw`$$A \approx 67.3801°$$`,
    'Find the obtuse angle', raw`Two angles next to each other in a rhombus add to 180°: $$180 - 67.3801 = 112.6199$$ To the nearest hundredth, it is 112.62°.`)),
  w('trig-mechanics', '4w1', 'turning', '2003-02', raw`In one complete stroke, the tip of a bird's wing travels 0.9 m. The wing is 0.4 m long. Through what angle does the wing move in one complete stroke? Give the answer to the nearest tenth of a degree.`, degrees('128.9'), steps(
    'Use radians', raw`The tip moves along an arc. The angle in radians is the arc divided by the radius: $$0.9 \div 0.4 = 2.25$$`,
    'Change to degrees', raw`$\pi$ radians is 180°: $$2.25 \cdot \frac{180}{\pi} \approx 128.916$$ To the nearest tenth, it is 128.9°.`)),
  w('trig-mechanics', '4w2', 'elevation', '2015-02', raw`Two ladders, one three times as long as the other and each having one end resting on the floor, have their opposite ends reaching the same vertical height along a wall. The shorter ladder makes a 70 degree angle with the floor. What angle (to the nearest degree) does the longer ladder make with the floor?`, degrees('18'), steps(
    'Write the height two ways', raw`Let the shorter ladder be $x$, so the longer one is $3x$. The height is across from each angle: $$x\sin 70° = 3x\sin\theta$$`,
    'Solve', raw`The $x$ cancels: $$\sin\theta = \frac{\sin 70°}{3} \approx 0.31323$$ $$\theta \approx 18.25°$$ To the nearest degree, it is 18°.`)),
  w('trig-mechanics', '5w1', 'turning', '1997-02', raw`A bench saw rotates at 3000 RPM. If the blade is 10 inches in diameter, find its cutting speed in feet per second. Express the answer to the nearest tenth.`, number('130.9', { units: ['ft/s', 'feet per second', 'ft per second'] }), steps(
    'Find how far the edge goes in one turn', raw`That is the distance around the blade, $10\pi$ inches.`,
    'Find how far it goes in a minute', raw`$$3000 \cdot 10\pi = 30000\pi \text{ inches}$$`,
    'Change the units', raw`There are 12 inches in a foot and 60 seconds in a minute: $$\frac{30000\pi}{12 \cdot 60} \approx 130.900$$ To the nearest tenth, it is 130.9 feet per second.`)),
  w('trig-mechanics', '5w2', 'bearing', '2007-02', raw`At what bearing and speed should a pilot head, to fly due north at 480 mph, when the wind is blowing from the west at 35 mph? Round your answers to the nearest tenth. Due north is 0°, and bearings go clockwise. Give your answer as (bearing, speed).`, pair('355.8', '481.3'), steps(
    'See what the wind does', raw`A wind from the west pushes the plane to the east. So the pilot has to head a little to the west of north, to cancel 35 mph.`,
    'Draw a right triangle', raw`One leg is 480 (north) and the other is 35 (west). The plane's own path is the hypotenuse: $$\sqrt{480^2 + 35^2} \approx 481.274$$`,
    'Find the angle', raw`$$\tan\theta = \frac{35}{480}$$ $$\theta \approx 4.170°$$`,
    'Write the bearing', raw`It is 4.2° to the left of north, and bearings go clockwise: $$360 - 4.2 = 355.8$$ The bearing is 355.8° and the speed is 481.3 mph.`)),
];
