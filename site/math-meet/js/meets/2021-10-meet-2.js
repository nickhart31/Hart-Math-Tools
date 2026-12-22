// October 2021, Meet 2. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// Only the first round is here so far. All five rounds and the Team Round, with their diagrams, were
// drafted in commit ec6bfc9.
const raw = String.raw;
const number = (value, extra) => ({ type: 'number', value, ...extra });

export default {
  id: '2021-10',
  meet: 2,
  date: 'October 2021',
  rounds: {
    'star-operations': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $x * y = 4x^4 + 3x^3 - (2y^3 + y^4)$, find the value of $2 * 3$.`,
          answer: number('-47'),
          steps: [
            { title: 'Put in x = 2 and y = 3', body: raw`$$4(2)^4 + 3(2)^3 - \left(2(3)^3 + 3^4\right)$$` },
            { title: 'Work out the powers, then multiply', body: raw`$$4 \cdot 16 + 3 \cdot 8 - (2 \cdot 27 + 81)$$ $$64 + 24 - (54 + 81)$$` },
            { title: 'Subtract', body: raw`$$88 - 135 = -47$$` },
          ],
        },
        {
          points: 4,
          text: raw`Let $A * B = -3A + 2B$ and $A \,\#\, B = 13A - B$. Find $X$, if $(7 * X) * (X \,\#\, 2) = 19X$.`,
          answer: number('-59'),
          steps: [
            { title: 'Work out each set of parentheses', body: raw`$$7 * X = -3(7) + 2X = -21 + 2X$$ $$X \,\#\, 2 = 13X - 2$$` },
            { title: 'Star the two results', body: raw`The first result is $A$ and the second is $B$ in $-3A + 2B$: $$-3(-21 + 2X) + 2(13X - 2)$$ $$63 - 6X + 26X - 4 = 20X + 59$$` },
            { title: 'Set it equal to 19X and solve', body: raw`$$20X + 59 = 19X$$ $$X = -59$$` },
          ],
        },
        {
          points: 5,
          text: raw`Let $X * Y = X^2 + XY + Y^2$. Find the product $ab$ of positive integers $a$ and $b$, if $a * b = 37$.`,
          answer: number('12'),
          steps: [
            { title: 'Limit the choices', body: raw`We need $a^2 + ab + b^2 = 37$. Every term is positive, so $a^2$ is less than 37 and $a$ is at most 6.` },
            { title: 'Try each value of a', body: raw`$$\begin{array}{c|l} a & \text{what } b \text{ must satisfy} \\ \hline 1 & b(b+1) = 36 \quad \text{no} \\ 2 & b(b+2) = 33 \quad \text{no} \\ 3 & b(b+3) = 28 \quad b = 4 \\ 4 & b(b+4) = 21 \quad b = 3 \\ 5 & b(b+5) = 12 \quad \text{no} \\ 6 & b(b+6) = 1 \quad\ \ \text{no} \end{array}$$` },
            { title: 'Multiply', body: raw`The two integers are 3 and 4, in either order. Check: $9 + 12 + 16 = 37$. $$ab = 3 \cdot 4 = 12$$` },
          ],
        },
      ],
    },
  },
};
