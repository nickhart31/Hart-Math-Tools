// November 2023, Meet 2. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
import { raw, number, expression, values } from './helpers.js';

export default {
  id: '2023-11',
  meet: 2,
  date: 'November 2023',
  rounds: {
    ratio: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Mrs. Horrorwitts has set aside 105 candy bars for Halloween. The bars are in a ratio of $4 : 7 : 10$. There are 35 Hershey Bars and there are fewer Paydays than Milky Ways. How many Milky Ways does she have?`,
          answer: number('50'),
          steps: [
            { title: 'Find the size of one part', body: raw`There are $4 + 7 + 10 = 21$ parts, and $105 \div 21 = 5$ bars in each.` },
            { title: 'Find the three amounts', body: raw`$$20, \quad 35, \quad 50$$ The 35 are Hershey Bars.` },
            { title: 'Pick the Milky Ways', body: raw`There are more Milky Ways than Paydays, so there are **50**.` },
          ],
        },
        {
          points: 4,
          text: raw`Frank, Jack, and Ken are selling tickets to win a car. Frank has sold 42 tickets. Jack has sold 66 and Ken has sold 90. They have one more month left to sell. If Frank ends up selling 56 tickets and the other two sell tickets so that the end sales of all 3 are in the same ratio as they are now, how many tickets will all three sell?`,
          answer: number('264', { units: ['tickets'] }),
          steps: [
            { title: 'Find how much Frank’s sales grow', body: raw`$$\frac{56}{42} = \frac43$$` },
            { title: 'Grow the total the same way', body: raw`The ratio stays the same, so all three grow by $\frac43$: $$42 + 66 + 90 = 198$$ $$\tfrac43 \cdot 198 = 264$$` },
          ],
        },
        {
          points: 5,
          text: raw`Mr. Parks started the year 2020 with \$56,000 in stocks and bonds. Through the year his portfolio dropped 10%. Through the year 2021, the portfolio dropped 20%. Through the year 2022, the portfolio gained 8%. Beginning the 2023 year, how much was Mr. Parks' portfolio worth, if during this time Mr. Parks did not add to or take out anything from his portfolio?`,
          answer: number('43545.60', { units: ['dollars'], show: '$43,545.60' }),
          steps: [
            { title: 'Take off 10%', body: raw`$$56{,}000 - 5600 = 50{,}400$$` },
            { title: 'Take off 20%', body: raw`$$50{,}400 - 10{,}080 = 40{,}320$$` },
            { title: 'Add 8%', body: raw`$$40{,}320 + 3225.60 = 43{,}545.60$$ It was worth **\$43,545.60**.` },
          ],
        },
      ],
    },
    sequences: {
      calculators: false,
      problems: [
        {
          points: 3,
          review: {
            kind: 'wording',
            pdf: raw`It says sequence.`,
            app: raw`The question says arithmetic sequence.`,
            why: raw`Three terms can start many different sequences. The answer, 155, is the same as the sheet.`,
          },
          text: raw`Find the 8th term of the arithmetic sequence whose first three terms are 71, 83, and 95.`,
          answer: number('155'),
          steps: [
            { title: 'Find the common difference', body: raw`$$83 - 71 = 12$$` },
            { title: 'Take 7 steps', body: raw`$$71 + 7(12) = 155$$` },
          ],
        },
        {
          points: 4,
          text: raw`The 6th term of an arithmetic series is 201. The 16th term is 31. Find the 21st term.`,
          answer: number('-54'),
          steps: [
            { title: 'Find the common difference', body: raw`10 steps take you from 201 down to 31: $$d = \frac{31 - 201}{10} = -17$$` },
            { title: 'Take 5 more steps', body: raw`$$31 + 5(-17) = -54$$` },
          ],
        },
        {
          points: 5,
          text: raw`The fourth term of a geometric sequence is 108. The eighth term is 8748. If $S$ represents the sum of the first three terms of the sequence, solve for $S$.`,
          answer: values('52', '-28'),
          steps: [
            { title: 'Find the common ratio', body: raw`4 steps go from 108 to 8748: $$r^4 = \frac{8748}{108} = 81$$ $$r = 3 \quad\text{or}\quad r = -3$$` },
            { title: 'Work backwards with r = 3', body: raw`The terms before 108 are 36, 12 and 4: $$4 + 12 + 36 = 52$$` },
            { title: 'Work backwards with r = −3', body: raw`They are $-36$, 12 and $-4$: $$-4 + 12 - 36 = -28$$` },
          ],
        },
      ],
    },
    counting: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`How many different arrangements can be made 5 at a time of the letters b, l, u, s, h?`,
          answer: number('120'),
          steps: [
            { title: 'Fill one place at a time', body: raw`There are 5 letters for the first place, then 4, then 3, then 2, then 1: $$5! = 120$$` },
          ],
        },
        {
          points: 4,
          text: raw`How many different arrangements can be made from the letters of the word lollypop?`,
          answer: number('1680'),
          steps: [
            { title: 'Count the letters', body: raw`There are 8 letters: 3 l's, 2 o's, 2 p's and 1 y.` },
            { title: 'Divide out the repeats', body: raw`Switching two of the same letter makes no change: $$\frac{8!}{3! \cdot 2! \cdot 2!} = \frac{40{,}320}{24} = 1680$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the quotient of the third term of $(2x - 4y)^8$ divided by the sixth term.`,
          answer: expression('-x³/(16y³)'),
          steps: [
            { title: 'Write the third term', body: raw`It uses $-4y$ twice: $$\binom 82 (2x)^6(-4y)^2 = 28(2x)^6(-4y)^2$$` },
            { title: 'Write the sixth term', body: raw`It uses $-4y$ five times: $$\binom 85 (2x)^3(-4y)^5 = 56(2x)^3(-4y)^5$$` },
            { title: 'Divide', body: raw`$$\frac{28(2x)^3}{56(-4y)^3} = \frac{8x^3}{2(-64y^3)} = -\frac{x^3}{16y^3}$$` },
          ],
        },
      ],
    },
    polynomials: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Determine the coefficient of the term containing $x^3y^2$ in the product of $$2x^2 + 3xy - 5y^2$$ and $$2x^3 - 3x^2y - 4xy^2 + 4y^3$$`,
          answer: number('-27'),
          steps: [
            { title: 'Find the products that make x³y²', body: raw`$$\begin{aligned} (2x^2)(-4xy^2) &= -8x^3y^2 \\ (3xy)(-3x^2y) &= -9x^3y^2 \\ (-5y^2)(2x^3) &= -10x^3y^2 \end{aligned}$$` },
            { title: 'Add', body: raw`$$-8 - 9 - 10 = -27$$` },
          ],
        },
        {
          points: 4,
          text: raw`Determine the sum of the coefficients of $(x + y)^5$.`,
          answer: number('32'),
          steps: [
            { title: 'Put in x = 1 and y = 1', body: raw`Every term becomes just its coefficient, so the value is the sum: $$(1 + 1)^5 = 32$$` },
            { title: 'Check', body: raw`$$1 + 5 + 10 + 10 + 5 + 1 = 32$$` },
          ],
        },
        {
          points: 5,
          text: raw`The quadratic $y = ax^2 + bx + c$ intersects the cubic $y = 3x^3 - 3x^2 - 4x + 2$ at $x = 1$, $x = 2$ and $x = -1$. Determine the value of $2a + 3b + 4c$.`,
          answer: number('-13'),
          steps: [
            { title: 'Find the three points', body: raw`Put each $x$ in the cubic: $$(1, -2), \quad (2, 6), \quad (-1, 0)$$` },
            { title: 'Write three equations', body: raw`$$\begin{aligned} a + b + c &= -2 \\ 4a + 2b + c &= 6 \\ a - b + c &= 0 \end{aligned}$$` },
            { title: 'Solve', body: raw`Subtract the third from the first: $2b = -2$, so $b = -1$. Then $a + c = -1$ and $4a + c = 8$, so $3a = 9$. $$a = 3, \quad b = -1, \quad c = -4$$` },
            { title: 'Put them together', body: raw`$$2(3) + 3(-1) + 4(-4) = -13$$` },
          ],
        },
      ],
    },
    areas: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`What is the area of the triangle whose side lengths are 10, 13 and 13?`,
          answer: number('60'),
          steps: [
            { title: 'Find the height', body: raw`The triangle is isosceles, so its height cuts the side of 10 in half. That makes right triangles with sides 5, 12 and 13. The height is 12.` },
            { title: 'Find the area', body: raw`$$\tfrac12 \cdot 10 \cdot 12 = 60$$` },
          ],
        },
        {
          points: 4,
          text: raw`Trapezoid $RSWV$ has bases $\overline{RS}$ and $\overline{VW}$ with lengths of $2x - 10$ and $6x + 20$ respectively. $T$ and $U$ are midpoints of the trapezoid's legs as shown, and $TU = x + 152$. If the height of trapezoid $RSWV$ is 40, find the area of $RSWV$.`,
          figure: 'trapezoid-midline',
          answer: number('8040'),
          steps: [
            { title: 'Use the middle segment', body: raw`$TU$ is the average of the bases: $$x + 152 = \frac{(2x - 10) + (6x + 20)}{2}$$ $$x + 152 = 4x + 5$$ $$x = 49$$` },
            { title: 'Find TU', body: raw`$$49 + 152 = 201$$` },
            { title: 'Find the area', body: raw`The area is the average of the bases times the height: $$201 \cdot 40 = 8040$$` },
          ],
        },
        {
          points: 5,
          text: raw`A right circular cone has a base diameter of 20 mm and a volume of $75\pi$ mm³. Find the total surface area (including the base) of the cone.`,
          answer: expression('405π/2', { units: ['mm^2', 'square mm', 'square millimeters', 'sq mm'] }),
          steps: [
            { title: 'Find the height', body: raw`The radius is 10: $$\tfrac13 \pi (100) h = 75\pi$$ $$h = \tfrac94$$` },
            { title: 'Find the slant height', body: raw`$$\sqrt{10^2 + \left(\tfrac94\right)^2} = \sqrt{\tfrac{1681}{16}} = \tfrac{41}{4}$$` },
            { title: 'Add the side and the base', body: raw`$$\pi r s + \pi r^2 = \pi\left(10 \cdot \tfrac{41}{4} + 100\right)$$ $$= \tfrac{405}{2}\pi \approx 636.1725 \text{ mm}^2$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'sequences',
          text: raw`What is the 2023rd term of the arithmetic sequence whose first three terms are 7, 11, 15?`,
          answer: number('8095'),
          steps: [
            { title: 'Take 2022 steps of 4', body: raw`$$7 + 2022 \cdot 4 = 7 + 8088 = 8095$$` },
          ],
        },
        {
          points: 3,
          category: 'counting',
          text: raw`Morace and Judy are planning several get-togethers for their extended families, because they just got married. Two generations above them there are 4 sets of grandparents. One generation above them there are a total of 5 pairs of people, including their own parents plus aunt/uncle pairs. In their own generation there are 12 cousins. If they invite a set of grandparents, 2 sets of aunts and uncles or parents, and 5 cousins, how many get-togethers are possible?`,
          answer: number('31680'),
          steps: [
            { title: 'Count each choice', body: raw`$$\begin{aligned} \text{grandparents} &: \tbinom41 = 4 \\ \text{pairs} &: \tbinom52 = 10 \\ \text{cousins} &: \tbinom{12}{5} = 792 \end{aligned}$$` },
            { title: 'Multiply', body: raw`$$4 \cdot 10 \cdot 792 = 31{,}680$$` },
          ],
        },
        {
          points: 3,
          category: 'areas',
          text: raw`An isosceles trapezoid with area 18 has sides of 2, 5 and 10. Find the length of the 4th side.`,
          answer: number('5'),
          steps: [
            { title: 'Find which sides are equal', body: raw`The two legs match, so the 4th side is 2, 5 or 10. Legs of 2 with bases 5 and 10 can't reach, because $2 + 2 + 5 < 10$.` },
            { title: 'Try legs of 5', body: raw`The bases are 2 and 10. Each leg goes in $\frac{10 - 2}{2} = 4$, so the height is $\sqrt{5^2 - 4^2} = 3$. $$\frac{2 + 10}{2} \cdot 3 = 18$$ That matches, so the 4th side is **5**.` },
            { title: 'Check legs of 10', body: raw`The bases would be 2 and 5, and the height nearly 10. The area would be nearly 35, which is too big.` },
          ],
        },
        {
          points: 4,
          category: 'sequences',
          text: raw`Find the least possible integer value of $N$ such that $$1 + 2 + 3 + 4 + \cdots + N \ge 1{,}000{,}000$$`,
          answer: number('1414'),
          steps: [
            { title: 'Use the sum formula', body: raw`$$\frac{N(N + 1)}{2} \ge 1{,}000{,}000$$ $$N(N + 1) \ge 2{,}000{,}000$$` },
            { title: 'Take the square root', body: raw`$\sqrt{2{,}000{,}000} \approx 1414.2$, so try numbers near it: $$1413 \cdot 1414 = 1{,}997{,}982$$ $$1414 \cdot 1415 = 2{,}000{,}810$$ The least value is **1414**.` },
          ],
        },
        {
          points: 4,
          category: 'areas',
          text: raw`If the rectangle has an area of 2268 square cm, find the value of $x$.`,
          figure: 'rectangle-beside-triangle',
          answer: number('26', { units: ['cm'] }),
          steps: [
            { title: 'Find the rectangle’s height', body: raw`It is $60 - 18 = 42$ cm wide: $$2268 \div 42 = 54$$` },
            { title: 'Find the triangle’s height', body: raw`It is $x + 54$, with a base of 18 and a hypotenuse of 82: $$(x + 54)^2 + 18^2 = 82^2$$ $$(x + 54)^2 = 6400$$ $$x + 54 = 80$$` },
            { title: 'Solve', body: raw`$$x = 26 \text{ cm}$$` },
          ],
        },
        {
          points: 4,
          category: 'ratio',
          text: raw`The approximate ratio of men to women to children who attend the Fryeburg Fair in a single day is $6 : 5 : 20$. In bad weather, attendance decreases by 50% from a good weather day, and on Saturday it increases 50%. During a certain week the weather was good, good, bad, good, good, good Monday through Saturday, and there were 300 men attending on Monday. What was the approximate total attendance at the Fair that week?`,
          answer: number('9300'),
          steps: [
            { title: 'Find Monday’s attendance', body: raw`6 parts are 300, so each part is 50. There are $6 + 5 + 20 = 31$ parts: $$31 \cdot 50 = 1550$$` },
            { title: 'Count the week in Mondays', body: raw`Four normal days, half a day for the bad weather, and one and a half for Saturday: $$4 + 0.5 + 1.5 = 6$$` },
            { title: 'Multiply', body: raw`$$6 \cdot 1550 = 9300$$` },
          ],
        },
        {
          points: 5,
          category: 'polynomials',
          text: raw`The discriminant of $4x^2 - 3x - 1$ is 136 less than the discriminant of $2kx^2 - x - k + 1$. Find the greatest possible value of $k$.`,
          answer: number('5'),
          steps: [
            { title: 'Find the first discriminant', body: raw`$$(-3)^2 - 4(4)(-1) = 25$$` },
            { title: 'Find the second', body: raw`$$(-1)^2 - 4(2k)(1 - k) = 8k^2 - 8k + 1$$` },
            { title: 'Solve', body: raw`$$25 = 8k^2 - 8k + 1 - 136$$ $$8k^2 - 8k - 160 = 0$$ $$k^2 - k - 20 = 0$$ $$(k - 5)(k + 4) = 0$$ The greatest value is **5**.` },
          ],
        },
        {
          points: 5,
          category: 'polynomials',
          text: raw`The roots of a quintic equation with integral coefficients, which are relatively prime, are $-\frac32$, $4$, $\frac13$, $-2$, and $\frac12$. Find the sum of the coefficients and constant of the quintic.`,
          answer: number('-90'),
          steps: [
            { title: 'Write the factors', body: raw`$$(2x + 3)(x - 4)(3x - 1)(x + 2)(2x - 1)$$` },
            { title: 'Put in x = 1', body: raw`Every power of $x$ becomes 1, so the value is the sum of the coefficients and constant: $$(5)(-3)(2)(3)(1) = -90$$` },
          ],
        },
        {
          points: 5,
          category: 'counting',
          text: raw`Each morning in a certain elementary school class the teacher picks two students to bring notes to the office. The class has the minimum number of students so that a different team of two can be picked each day of the 190-day school year. If the teacher instead picked a 3-student team for the same number of students and the procedure was passed on, for how many years could a different team be picked?`,
          answer: number('6', { units: ['years'] }),
          steps: [
            { title: 'Find the number of students', body: raw`$$\frac{N(N - 1)}{2} \ge 190$$ $$N(N - 1) \ge 380$$ $20 \cdot 19 = 380$ exactly, so there are 20 students.` },
            { title: 'Count the teams of 3', body: raw`$$\binom{20}{3} = \frac{20 \cdot 19 \cdot 18}{6} = 1140$$` },
            { title: 'Divide by the days in a year', body: raw`$$1140 \div 190 = 6 \text{ years}$$` },
          ],
        },
      ],
    },
  },
};
