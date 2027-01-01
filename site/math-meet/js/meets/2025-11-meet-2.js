// November 2025, Meet 2. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// For the 4 point sequence question, either value alone counts, as the answer sheet says.
import { raw, number, expression, values } from './helpers.js';

export default {
  id: '2025-11',
  meet: 2,
  date: 'November 2025',
  rounds: {
    ratio: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`A certain school has a total of 405 teachers and students in a ratio of $1 : 3 : 5$, teachers to boy students to girl students, respectively. How many more girl students than boy students are there?`,
          answer: number('90'),
          steps: [
            { title: 'Find the size of one part', body: raw`There are $1 + 3 + 5 = 9$ parts: $$405 \div 9 = 45$$` },
            { title: 'Compare girls and boys', body: raw`There are $5 - 3 = 2$ more parts of girls: $$2 \cdot 45 = 90$$` },
          ],
        },
        {
          points: 4,
          text: raw`Two farmers, Angela and Bob, own 1000 acres of land in the ratio of 3 to 1, respectively. How many acres must Angela sell to Bob so that the resulting ratio will be 5 to 3, with Angela still having more?`,
          answer: number('125', { units: ['acres'] }),
          steps: [
            { title: 'Find Angela’s land now', body: raw`She has $\frac34$ of 1000, which is 750 acres.` },
            { title: 'Find her land after the sale', body: raw`She will have $\frac58$ of 1000, which is 625 acres.` },
            { title: 'Subtract', body: raw`$$750 - 625 = 125 \text{ acres}$$` },
          ],
        },
        {
          points: 5,
          text: raw`$n$ varies jointly with $x$ and the square of $y$, and inversely with the cube of $z$. When $x = 3$ and $y = 4$ and $z = 6$, $n = \frac{10}{3}$. Find the reciprocal of $x$, when $n = \frac{10}{9}$, $y = 15$ and $z = 3$.`,
          answer: number('225/2'),
          steps: [
            { title: 'Write the rule', body: raw`$$n = \frac{kxy^2}{z^3}$$` },
            { title: 'Find k', body: raw`$$\frac{10}{3} = \frac{k \cdot 3 \cdot 16}{216} = \frac{2k}{9}$$ $$k = 15$$` },
            { title: 'Find x', body: raw`$$\frac{10}{9} = \frac{15 \cdot x \cdot 225}{27} = 125x$$ $$x = \frac{10}{1125} = \frac{2}{225}$$` },
            { title: 'Flip it', body: raw`$$\frac1x = \frac{225}{2} = 112.5$$` },
          ],
        },
      ],
    },
    sequences: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`In the arithmetic sequence below, which begins with 3, which term is 267? $$3, 27, 51, \ldots$$`,
          answer: number('12', { units: ['th'] }),
          steps: [
            { title: 'Find the common difference', body: raw`$$27 - 3 = 24$$` },
            { title: 'Count the steps to 267', body: raw`$$\frac{267 - 3}{24} = 11$$ 11 steps after the 1st term is the **12th** term.` },
          ],
        },
        {
          points: 4,
          text: raw`Find the 6th term in the geometric sequence where 8 is the first term and $\frac{81}{2}$ is the 5th term.`,
          answer: { ...values('243/4', '-243/4'), some: true },
          steps: [
            { title: 'Find the common ratio', body: raw`$$8r^4 = \tfrac{81}{2}$$ $$r^4 = \tfrac{81}{16}$$ $$r = \tfrac32 \quad\text{or}\quad r = -\tfrac32$$` },
            { title: 'Multiply the 5th term by r', body: raw`$$\tfrac{81}{2} \cdot \left(\pm\tfrac32\right) = \pm\tfrac{243}{4}$$ Either value alone also counts, because the question asks for one term.` },
          ],
        },
        {
          points: 5,
          text: raw`Find the possible value(s) of the infinite geometric series, where $a_3 = 36$ and $a_5 = 20\frac14$.`,
          answer: values('256', '256/7'),
          steps: [
            { title: 'Find the common ratio', body: raw`$$36r^2 = \tfrac{81}{4}$$ $$r^2 = \tfrac{9}{16}$$ $$r = \tfrac34 \quad\text{or}\quad r = -\tfrac34$$` },
            { title: 'Find the first term', body: raw`$$a_1 = 36 \div \tfrac{9}{16} = 64$$` },
            { title: 'Use the infinite sum formula', body: raw`$$\frac{64}{1 - 3/4} = 256$$ $$\frac{64}{1 + 3/4} = \frac{256}{7}$$` },
          ],
        },
      ],
    },
    counting: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`A basketball team has 10 players. However, only 5 can play at a time. Assuming any player can play all positions (so position assignments are irrelevant), how many teams of 5 players are possible?`,
          answer: number('252'),
          steps: [
            { title: 'Write the combination', body: raw`The order doesn't matter: $$\binom{10}{5} = \frac{10 \cdot 9 \cdot 8 \cdot 7 \cdot 6}{5 \cdot 4 \cdot 3 \cdot 2 \cdot 1} = 252$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the sum of the coefficients of the terms containing $x^3$ and $x^4$ in the expansion of $(3x - 2y)^5$.`,
          answer: number('270'),
          steps: [
            { title: 'Find the x³ term', body: raw`$$\binom 53 (3x)^3(-2y)^2 = 10 \cdot 27 \cdot 4\,x^3y^2$$ Its coefficient is 1080.` },
            { title: 'Find the x⁴ term', body: raw`$$\binom 54 (3x)^4(-2y) = 5 \cdot 81 \cdot (-2)\,x^4y$$ Its coefficient is $-810$.` },
            { title: 'Add', body: raw`$$1080 - 810 = 270$$` },
          ],
        },
        {
          points: 5,
          text: raw`In how many distinguishable ways can the letters d, i, v, i, d, e, d be written?`,
          answer: number('420'),
          steps: [
            { title: 'Count the letters', body: raw`There are 7 letters: 3 d's, 2 i's, 1 v and 1 e.` },
            { title: 'Divide out the repeats', body: raw`$$\frac{7!}{3! \cdot 2!} = \frac{5040}{12} = 420$$` },
          ],
        },
      ],
    },
    polynomials: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find all real zeros of $f(x)$, if $f(x) = x^3 + 5x^2 - 6x$.`,
          answer: values('-6', '0', '1'),
          steps: [
            { title: 'Factor', body: raw`$$x(x^2 + 5x - 6)$$ $$x(x + 6)(x - 1)$$` },
            { title: 'Set each factor equal to 0', body: raw`$$x = 0, \quad x = -6, \quad x = 1$$` },
          ],
        },
        {
          points: 4,
          text: raw`$h(x) = x^3 - 5x^2 + kx + 8$. Find the value of $k$ so that $(x + 1)$ is a factor of $h(x)$.`,
          answer: number('2'),
          steps: [
            { title: 'Use the Factor Theorem', body: raw`$x + 1$ is a factor when $h(-1) = 0$.` },
            { title: 'Solve', body: raw`$$-1 - 5 - k + 8 = 0$$ $$k = 2$$` },
          ],
        },
        {
          points: 5,
          text: raw`If $$\begin{aligned} f(x) = {} & 8x^5 + 6x^4 - 37x^3 \\ & {} - 36x^2 + 29x + 30 \end{aligned}$$ and $g(x) = 8x^2 + 22x + 15$, find all zeros of $r(x)$, where $\dfrac{f(x)}{g(x)} = r(x)$.`,
          answer: values('-1', '1', '2'),
          steps: [
            { title: 'Divide', body: raw`Long division gives no remainder: $$r(x) = x^3 - 2x^2 - x + 2$$` },
            { title: 'Factor by grouping', body: raw`$$x^2(x - 2) - 1(x - 2)$$ $$(x^2 - 1)(x - 2)$$ $$(x + 1)(x - 1)(x - 2)$$` },
            { title: 'Find the zeros', body: raw`$$x = -1, \quad x = 1, \quad x = 2$$` },
          ],
        },
      ],
    },
    areas: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`The radius of a right cylinder is 2 inches and its height is 5 inches. A second cylinder has a radius of 5 inches and a height of 2 inches. What is the ratio of the volume of the smaller cylinder to that of the larger cylinder?`,
          answer: { type: 'ratio', value: '2:5' },
          steps: [
            { title: 'Find both volumes', body: raw`$$\pi (2)^2 (5) = 20\pi$$ $$\pi (5)^2 (2) = 50\pi$$` },
            { title: 'Write the ratio', body: raw`$$20\pi : 50\pi = 2 : 5$$` },
          ],
        },
        {
          points: 4,
          text: raw`A large cylindrically shaped water container has a 9-inch diameter and a height of 24 inches. Drinking cups are in the shape of a cone whose radius of base is 1.5 inches and are 3 inches high. The container is 75% full. How many full cups of drinking water will it take to consume 5/6 of the water in the container?`,
          answer: number('135', { units: ['cups'] }),
          steps: [
            { title: 'Find the water in the container', body: raw`The radius is 4.5: $$\pi (4.5)^2 (24)(0.75) = 364.5\pi$$` },
            { title: 'Find one cup', body: raw`$$\tfrac13 \pi (1.5)^2 (3) = 2.25\pi$$` },
            { title: 'Divide', body: raw`$$\tfrac56 \cdot 364.5\pi = 303.75\pi$$ $$303.75 \div 2.25 = 135 \text{ cups}$$` },
          ],
        },
        {
          points: 5,
          text: raw`A target is made up of 7 squares, all centered around the same point in the same plane with all sides either vertical or horizontal. The regions between the squares alternate white and blue, with the smallest square having a white interior. The sides of the regions are the same distance apart. The smallest square has an area of 4.41 dm² and the largest square has an area of 151.29 dm². Find the area of the third white region from the center of the target, where the smallest region is the first.`,
          answer: number('27.37', { units: ['dm^2', 'square dm'] }),
          steps: [
            { title: 'Find the sides of the squares', body: raw`$$\sqrt{4.41} = 2.1 \qquad \sqrt{151.29} = 12.3$$ There are 6 equal steps between them: $$\frac{12.3 - 2.1}{6} = 1.7$$ The sides are 2.1, 3.8, 5.5, 7.2, 8.9, 10.6 and 12.3.` },
            { title: 'Find the third white region', body: raw`The white regions are the 1st, 3rd and 5th. The 5th is between the 4th and 5th squares.`, figure: 'target' },
            { title: 'Subtract the areas', body: raw`$$8.9^2 - 7.2^2 = 79.21 - 51.84$$ $$= 27.37 \text{ dm}^2$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'areas',
          text: raw`A square and a circle have equal areas. Compute the perimeter of the square, if the circle has a circumference of $100\pi$.`,
          answer: expression('200√π'),
          steps: [
            { title: 'Find the circle’s area', body: raw`$2\pi r = 100\pi$, so $r = 50$ and the area is $2500\pi$.` },
            { title: 'Find the square’s side', body: raw`$$\sqrt{2500\pi} = 50\sqrt\pi$$` },
            { title: 'Find the perimeter', body: raw`$$4 \cdot 50\sqrt\pi = 200\sqrt\pi \approx 354.4908$$` },
          ],
        },
        {
          points: 3,
          category: 'polynomials',
          text: raw`Find the coefficient of the $x^2$ term in the polynomial that results from expanding $$(x - 2)(x + 3)(x + 2)(x - 3)$$ completely.`,
          answer: number('-13'),
          steps: [
            { title: 'Pair the factors', body: raw`$$(x - 2)(x + 2) = x^2 - 4$$ $$(x + 3)(x - 3) = x^2 - 9$$` },
            { title: 'Multiply', body: raw`$$(x^2 - 4)(x^2 - 9) = x^4 - 13x^2 + 36$$ The coefficient is $-13$.` },
          ],
        },
        {
          points: 3,
          category: 'sequences',
          text: raw`If the 13th term of an arithmetic sequence is 208 and the 17th term is 292, what is the 35th term?`,
          answer: number('670'),
          steps: [
            { title: 'Find the common difference', body: raw`$$\frac{292 - 208}{4} = 21$$` },
            { title: 'Take 18 more steps', body: raw`$$292 + 18(21) = 670$$` },
          ],
        },
        {
          points: 4,
          category: 'counting',
          text: raw`In the binomial expansion of $(x + 1)^n$, what is the positive difference between the sum of all the coefficients of the expansion when $n = 12$ and when $n = 8$?`,
          answer: number('3840'),
          steps: [
            { title: 'Find each sum', body: raw`Put in $x = 1$ to get the sum of the coefficients, $2^n$: $$2^{12} = 4096 \qquad 2^8 = 256$$` },
            { title: 'Subtract', body: raw`$$4096 - 256 = 3840$$` },
          ],
        },
        {
          points: 4,
          category: 'sequences',
          text: raw`The sum of 25 terms of an arithmetic sequence is 2025. The first term is 20. Find the sum of the middle term and the 25th term.`,
          answer: number('223'),
          steps: [
            { title: 'Find the middle term', body: raw`The middle term of an arithmetic sequence is the average: $$2025 \div 25 = 81$$` },
            { title: 'Find the 25th term', body: raw`The middle is halfway between the first and last: $$81 - 20 = 61$$ $$81 + 61 = 142$$` },
            { title: 'Add', body: raw`$$81 + 142 = 223$$` },
          ],
        },
        {
          points: 4,
          category: 'number-theory',
          text: raw`Rewrite the base 2 number 11,111,101,001 in the smallest base that requires exactly 6 digits.`,
          answer: number('133221', { units: ['(base 4)', 'base 4', 'base four', '_4'], show: '133,221 (base 4)' }),
          steps: [
            { title: 'Change it to base 10', body: raw`$$1024 + 512 + 256 + 128$$ $$+\, 64 + 32 + 8 + 1 = 2025$$` },
            { title: 'Find the base', body: raw`A number has 6 digits in base $b$ when it is at least $b^5$ and less than $b^6$. $3^6 = 729$ is too small. $4^5 = 1024$ and $4^6 = 4096$ work, so use base 4.` },
            { title: 'Change 2025 to base 4', body: raw`The places are 1024, 256, 64, 16, 4 and 1: $$1, 3, 3, 2, 2, 1$$ The answer is $133{,}221_4$.` },
          ],
        },
        {
          points: 5,
          category: 'sequences',
          text: raw`A ball is dropped from a height of 24 ft and rebounds 75% of its height. What total distance has the ball traveled when it hits the ground for the fourth time?`,
          answer: number('107.25', { units: ['feet', 'ft'] }),
          steps: [
            { title: 'Find the rebound heights', body: raw`Multiply by 0.75 each time: $$18, \quad 13.5, \quad 10.125$$` },
            { title: 'Add the trips', body: raw`The ball falls 24 ft, then goes up and down for each of 3 rebounds: $$24 + 2(18 + 13.5 + 10.125)$$ $$= 24 + 83.25 = 107.25 \text{ ft}$$` },
          ],
        },
        {
          points: 5,
          category: 'areas',
          text: raw`A right circular cone, height 12 in., and radius 5 in., is cut into 3 pieces by 2 planes parallel to the base. The plane closest to the base is $a$ inches from the base and the other plane is $b$ inches from the base. If the three pieces (1 cone and 2 frustums) each have the same volume, find the value of $b - a$.`,
          answer: expression('12((2/3)^(1/3) - (1/3)^(1/3))', { show: '2.1626', units: ['inches', 'in'] }),
          steps: [
            { title: 'Measure from the tip', body: raw`The top cone has $\frac13$ of the volume. The top two pieces together are a cone with $\frac23$ of it. All the cones are similar.` },
            { title: 'Find their heights', body: raw`Volumes go with the cube of the height: $$12 \cdot \sqrt[3]{\tfrac13} \approx 8.32034$$ $$12 \cdot \sqrt[3]{\tfrac23} \approx 10.48297$$` },
            { title: 'Subtract', body: raw`The distance between the two planes is $b - a$: $$10.48297 - 8.32034 \approx 2.1626$$` },
          ],
        },
        {
          points: 5,
          category: 'sequences',
          text: raw`Let $a_1, a_2, a_3, a_4, \ldots$ be a geometric sequence. Find $a_1 + a_2$, if given $a_4 - a_3 = 216$ and $a_7 - a_6 = 5832$.`,
          answer: number('48'),
          steps: [
            { title: 'Find the common ratio', body: raw`$a_7 - a_6$ is 3 steps after $a_4 - a_3$, so it is $r^3$ times as big: $$r^3 = \frac{5832}{216} = 27$$ $$r = 3$$` },
            { title: 'Find the first term', body: raw`$$27a_1 - 9a_1 = 216$$ $$a_1 = 12$$` },
            { title: 'Add', body: raw`$$12 + 36 = 48$$` },
          ],
        },
      ],
    },
  },
};
