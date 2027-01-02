// The problem makers for Meet 1's topics. See index.js for what a maker is.
import { raw, number, interval, pair, values, matrix, expression, steps } from '../meets/helpers.js';
import {
  q, add, sub, mul, div, pow, size, same, S, T, mixed, par, plus, times, terms, poly, factor, expand, root, range, sum, product, gcd, lcm,
  isPrime, listed, nth, usd, commas, NAMES, byNumber, safeToRound,
} from './kit.js';
import { sketch, measure, between } from '../draw.js';

/** Operations to put numbers in. Each has its rule, its value, and the numbers put in. */
const OPERATIONS = [
  ({ a, b, c }) => ({
    rule: `${a}x - ${b}y + ${c}`, at: (x, y) => a * x - b * y + c,
    put: (x, y) => `${a}(${x}) - ${b}(${y}) + ${c}`, work: (x, y) => `${a * x}${plus(-b * y)} + ${c}`,
  }),
  ({ a, b }) => ({
    rule: `${a}x^2 - ${b}y`, at: (x, y) => a * x * x - b * y,
    put: (x, y) => `${a}(${x})^2 - ${b}(${y})`, work: (x, y) => `${a * x * x}${plus(-b * y)}`,
  }),
  ({ a }) => ({
    rule: `x^2 - ${a}xy + y^2`, at: (x, y) => x * x - a * x * y + y * y,
    put: (x, y) => `(${x})^2 - ${a}(${x})(${y}) + (${y})^2`, work: (x, y) => `${x * x}${plus(-a * x * y)} + ${y * y}`,
  }),
  ({ a, b }) => ({
    rule: `xy + ${a}x - ${b}y`, at: (x, y) => x * y + a * x - b * y,
    put: (x, y) => `(${x})(${y}) + ${a}(${x}) - ${b}(${y})`, work: (x, y) => `${x * y}${plus(a * x)}${plus(-b * y)}`,
  }),
];

const baseUnits = (b) => [`(base ${b})`, `base ${b}`, `_${b}`];
/** "2 · 125 + 3 · 25 + ...", with each digit's place. */
const places = (digits, b) => [...digits].map((d, i) => `${d} \\cdot ${b ** (digits.length - 1 - i)}`).join(' + ');

/** Dividing by b again and again, for the remainders. */
const divisions = (n, b) => {
  const rows = [];
  for (let k = n; k; k = Math.floor(k / b)) rows.push(raw`${k} \div ${b} &= ${Math.floor(k / b)} \text{ remainder } ${k % b}`);
  return rows.join(raw` \\ `);
};

/**
 * A triangle with a line parallel to its base, to scale. `names` has the top, the left side's point, the base's two
 * ends and the right side's point, such as 'ABCDE'. `top` and `rest` are the parts of the left side. `marks` has the
 * lengths to write: { top, rest, base, right }.
 */
function splitTriangle(names, { top, rest, base, marks = {} }) {
  const [a, b, c, d, e] = names;
  const long = top + rest;
  const turn = Math.acos(Math.min(0.75, base / 2 / long)); // close to isosceles, and never flat
  const [A, C, D] = [[long * Math.cos(turn), long * Math.sin(turn)], [0, 0], [base, 0]];
  const [B, E] = [between(A, C, top / long), between(A, D, top / long)];
  const write = (text, from, to, dx, dy) => (text ? [measure(text, between(from, to, 0.5), dx, dy)] : []);
  return sketch({
    scale: 210 / Math.max(A[1], base), pad: 42,
    alt: `Triangle ${a}${c}${d} with ${b} on side ${a}${c} and ${e} on side ${a}${d}. ${b}${e} is parallel to ${c}${d}.`,
    points: { [a]: [...A, 0, -12], [b]: [...B, -16, 2], [c]: [...C, -12, 16], [d]: [...D, 12, 16], [e]: [...E, 16, 2] },
    draw: (at, to) => [
      ...to(a + c, a + d, c + d, b + e),
      ...write(marks.top, at(a), at(b), -18, 2), ...write(marks.rest, at(b), at(c), -18, 2),
      ...write(marks.base, at(c), at(d), 0, 22), ...write(marks.right, at(e), at(d), 20, 2),
    ],
  });
}

const show2 = ([a, b, c, d]) => raw`\begin{bmatrix} ${a} & ${b} \\ ${c} & ${d} \end{bmatrix}`;
const det2 = ([a, b, c, d]) => a * d - b * c;
const grid = (rows) => raw`\begin{bmatrix} ${rows.map((row) => row.join(' & ')).join(raw` \\ `)} \end{bmatrix}`;
/** An inequality sign in TeX. */
const TEX = { '<': '<', '>': '>', '≤': '\\le', '≥': '\\ge' };
const FLIP = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
/** Money that comes out to whole cents. */
const cents = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-7;
const money = (x) => Number(x.toFixed(2));

export default {
  'star-operations': {
    '3a'(nums, r) {
      const { kind } = nums;
      const g = nums;
      const op = OPERATIONS[kind](g);
      const inner = op.at(g.x, g.y);
      const answer = op.at(inner, g.z);
      if (g.x === g.y || !inner || Math.abs(inner) > 12 || Math.abs(answer) > 400) return null;
      return {
        given: g,
        text: raw`If $x * y = ${op.rule}$, find $(${g.x} * ${g.y}) * ${g.z}$.`,
        answer: number(S(answer)),
        steps: steps(
          'Work inside the parentheses', raw`Put ${g.x} in for $x$ and ${g.y} in for $y$. $$${g.x} * ${g.y} = ${op.put(g.x, g.y)}$$ $$= ${op.work(g.x, g.y)} = ${inner}$$`,
          'Do the last star', raw`Now $x$ is $${inner}$ and $y$ is ${g.z}. $$${par(inner)} * ${g.z} = ${op.put(inner, g.z)}$$ $$= ${op.work(inner, g.z)} = ${answer}$$`,
        ),
      };
    },
    '3b'(nums, r) {
      const g = nums;
      const star = (m, n) => g.a * m * m - g.b * n;
      const [one, two] = [star(g.p, g.s), star(g.t, g.u)];
      const answer = g.c * two - g.d * one;
      if (g.p === g.t || g.s === g.u || !one || !two || Math.abs(one) > 30 || Math.abs(two) > 30) return null;
      return {
        given: g,
        text: raw`Let $a * b = ${g.a}a^2 - ${g.b}b$ and $m \mathbin{@} n = ${g.c}n - ${g.d}m$. Find the value of $$(${g.p} * ${g.s}) \mathbin{@} (${g.t} * ${g.u})$$`,
        answer: number(S(answer)),
        steps: steps(
          'Do the two stars', raw`$$\begin{aligned} ${g.p} * ${g.s} &= ${g.a}(${g.p})^2 - ${g.b}(${g.s}) = ${one} \\ ${g.t} * ${g.u} &= ${g.a}(${g.t})^2 - ${g.b}(${g.u}) = ${two} \end{aligned}$$`,
          'Do the @ operation', raw`In this rule the second number comes first, so be careful: $m$ is $${one}$ and $n$ is $${two}$. $$${par(one)} \mathbin{@} ${par(two)} = ${g.c}(${two}) - ${g.d}(${one})$$ $$= ${g.c * two}${plus(-g.d * one)} = ${answer}$$`,
        ),
      };
    },
    '3c'(nums, r) {
      const g = nums;
      const [one, two] = [g.m.toString(g.b), g.n.toString(g.b)];
      const total = g.op === '+' ? g.m + g.n : g.m - g.n;
      if (g.n >= g.m || one.length < 3 || one.length > 4 || total < g.b * g.b) return null;
      const answer = total.toString(g.b);
      return {
        given: { b: g.b, one, two, op: g.op },
        text: raw`Express the answer to the following as a base ${g.b} number: $${one}_${g.b} ${g.op} ${two}_${g.b}$.`,
        answer: number(answer, { units: baseUnits(g.b) }),
        steps: steps(
          'Change to base 10', raw`$$\begin{aligned} ${one}_${g.b} &= ${places(one, g.b)} = ${g.m} \\ ${two}_${g.b} &= ${places(two, g.b)} = ${g.n} \end{aligned}$$`,
          g.op === '+' ? 'Add' : 'Subtract', raw`$$${g.m} ${g.op} ${g.n} = ${total}$$`,
          `Change back to base ${g.b}`, raw`Divide by ${g.b} again and again, and read the remainders from the bottom up. $$\begin{aligned} ${divisions(total, g.b)} \end{aligned}$$ $$${total} = ${answer}_${g.b}$$`,
        ),
      };
    },
    '3d'(nums, r) {
      const g = { ...nums, price: nums.dollars - nums.less };
      const [sale, tax] = [g.price * (1 - g.off / 100), (g.price * g.tax) / 100];
      const answer = sale + tax;
      if (!safeToRound(answer, 2) || !cents(sale) || !safeToRound(tax, 2)) return null;
      const { thing } = nums;
      return {
        given: g,
        text: raw`${thing} sells for ${usd(g.price)}. There is ${g.tax === 8 ? 'an' : 'a'} ${g.tax}% sales tax that will be added. It goes on sale for ${g.off}% off. In this state, however, the sales tax must be applied to the original price. What is the total cost, including tax, to the nearest cent?`,
        answer: number(String(money(answer)), { units: ['dollars'] }),
        steps: steps(
          'Find the sale price', raw`Taking off ${g.off}% leaves ${100 - g.off}%: $$${money(1 - g.off / 100)} \cdot ${g.price} = ${money(sale)}$$`,
          'Find the tax', raw`The tax is on the original price, not the sale price: $$${g.tax / 100} \cdot ${g.price} = ${Number(tax.toFixed(4))}$$`,
          'Add', raw`$$${money(sale)} + ${Number(tax.toFixed(4))} = ${Number(answer.toFixed(4))}$$ To the nearest cent, the total is ${usd(money(answer) + 1e-9)}.`,
        ),
      };
    },
    '4a'(nums, r) {
      const g = nums;
      const inner = g.a * g.x - g.b * g.p;
      const end = g.a * inner - g.b * g.s;
      if (g.p === g.s || Math.abs(end) > 150) return null;
      return {
        given: { ...g, end },
        text: raw`Let $a * b = ${g.a}a - ${g.b}b$. Find $x$, if $$(x * ${g.p}) * ${g.s} = ${end}$$`,
        answer: number(S(g.x)),
        steps: steps(
          'Do the star in the parentheses', raw`$$x * ${g.p} = ${g.a}x - ${g.b}(${g.p}) = ${g.a}x - ${g.b * g.p}$$`,
          'Do the last star', raw`$$${g.a}(${g.a}x - ${g.b * g.p}) - ${g.b}(${g.s})$$ $$= ${g.a * g.a}x - ${g.a * g.b * g.p} - ${g.b * g.s}$$ $$= ${g.a * g.a}x - ${g.a * g.b * g.p + g.b * g.s}$$`,
          'Solve', raw`$$${g.a * g.a}x - ${g.a * g.b * g.p + g.b * g.s} = ${end}$$ $$${g.a * g.a}x = ${g.a * g.a * g.x}$$ $$x = ${g.x}$$`,
          'Check', raw`$${par(g.x)} * ${g.p} = ${inner}$, and $${par(inner)} * ${g.s} = ${g.a * inner}${plus(-g.b * g.s)} = ${end}$.`,
        ),
      };
    },
    '4b'(nums, r) {
      const { a, b, s, t } = nums;
      const g = nums;
      const [one, two] = [pow(q(b, a), g.n), q(t, s)];
      const inside = add(one, two);
      const answer = add(div(1, inside), pow(2, -g.k));
      if (a === b || gcd(a, b) > 1 || s === t || gcd(s, t) > 1 || inside.d > 90 || inside.n > 90 || inside.n === 1 || answer.d > 400) return null;
      return {
        given: g,
        text: raw`Find the value in simplest form of $$\left[\left(${T(q(a, b))}\right)^{-${g.n}} + \left(${T(q(s, t))}\right)^{-1}\right]^{-1} + 2^{-${g.k}}$$`,
        answer: number(S(answer)),
        steps: steps(
          'Flip the fractions', raw`A negative exponent means the reciprocal: $$\left(${T(q(a, b))}\right)^{-${g.n}} = \left(${T(q(b, a))}\right)^${g.n} = ${T(one)} \qquad \left(${T(q(s, t))}\right)^{-1} = ${T(two)}$$`,
          'Add inside the brackets', raw`$$${T(one)} + ${T(two)} = ${T(inside)}$$`,
          'Flip again', raw`$$\left(${T(inside)}\right)^{-1} = ${T(div(1, inside))}$$`,
          raw`Add the last part`, raw`$$2^{-${g.k}} = ${T(pow(2, -g.k))}$$ $$${T(div(1, inside))} + ${T(pow(2, -g.k))} = ${T(answer)}$$`,
        ),
      };
    },
    '4c'(nums, r) {
      const n = nums.parts; // n0 + n1/(n2 + n3/(n4 + n5))
      const last = n[4] + n[5];
      const one = add(n[2], q(n[3], last));
      const two = add(n[0], div(n[1], one));
      if (n[3] >= last || two.d === 1 || one.d === 1) return null;
      return {
        given: { n },
        text: raw`Write the simplest form as a mixed number or improper fraction: $$${n[0]} + \cfrac{${n[1]}}{${n[2]} + \cfrac{${n[3]}}{${n[4]} + ${n[5]}}}$$`,
        answer: number(S(two)),
        steps: steps(
          'Start at the bottom', raw`$$${n[4]} + ${n[5]} = ${last}$$ $$${n[2]} + \tfrac{${n[3]}}{${last}} = ${T(one)}$$`,
          'Dividing by a fraction flips it', raw`$$\frac{${n[1]}}{${T(one)}} = ${n[1]} \cdot ${T(div(1, one))} = ${T(div(n[1], one))}$$`,
          'Add the first number', raw`$$${n[0]} + ${T(div(n[1], one))} = ${T(two)}$$`,
        ),
      };
    },
    '4d'(nums, r) {
      const g = nums;
      const [C, D] = r.pick([['C', 'D'], ['a', 'b'], ['m', 'n'], ['x', 'y']]);
      const answer = q(g.s, g.p); // pC² + sD = pD² + sC gives p(C + D) = s
      if (gcd(g.p, g.s) > 1) return null;
      const rule = (u, v) => terms([g.p, `${u}^2`], [g.s, v], [g.t, '']);
      return {
        given: g,
        text: raw`If $${C} * ${D} = ${rule(C, D)}$, find the sum of $${C}$ and $${D}$, if $${C} * ${D} = ${D} * ${C}$, where $${C}$ and $${D}$ are not equal.`,
        answer: number(S(answer)),
        steps: steps(
          'Write both sides', raw`$$${rule(C, D)} = ${rule(D, C)}$$`,
          'Put the squares together', raw`$$${terms([g.p, `${C}^2`], [-g.p, `${D}^2`])} = ${terms([g.s, C], [-g.s, D])}$$ $$${g.p}(${C} + ${D})(${C} - ${D}) = ${times(g.s, `(${C} - ${D})`)}$$`,
          `Divide by ${C} − ${D}`, raw`$${C}$ and $${D}$ are not equal, so $${C} - ${D}$ is not 0 and you can divide by it: $$${g.p}(${C} + ${D}) = ${g.s}$$ $$${C} + ${D} = ${T(answer)}$$`,
        ),
      };
    },
    '4e'(nums, r) {
      const g = nums;
      const gain = sub(q(g.sell, g.n), q(g.buy, g.m));
      const count = lcm(g.m, g.n) * g.count;
      const profit = mul(gain, count);
      if (g.m === g.n || gain.n <= 0 || profit.d > 1 || profit.n > 300 || count > 150 || size(gain) > 6) return null;
      const { thing } = nums;
      return {
        given: { m: g.m, buy: g.buy, n: g.n, sell: g.sell, profit: profit.n },
        text: raw`How many ${thing} purchased at ${g.m} for ${usd(g.buy)} and sold at ${g.n} for ${usd(g.sell)} are required to make a profit of ${usd(profit.n)}?`,
        answer: number(S(count), { units: [thing.toLowerCase()] }),
        steps: steps(
          'Find the profit on one', raw`One costs $${T(q(g.buy, g.m))}$ dollars and sells for $${T(q(g.sell, g.n))}$ dollars. $$${T(q(g.sell, g.n))} - ${T(q(g.buy, g.m))} = ${T(gain)}$$`,
          'Divide', raw`$$${profit.n} \div ${T(gain)} = ${count}$$`,
          'Check', raw`${count} of them cost $${count} \cdot ${T(q(g.buy, g.m))} = ${S(q(g.buy * count, g.m))}$ dollars and sell for $${S(q(g.sell * count, g.n))}$ dollars. The difference is ${usd(profit.n)}.`,
        ),
      };
    },
    '5a'(nums, r) {
      const g = nums;
      const cents = (g.start * (100 - g.a) * (100 - g.b) * (100 + g.c)) / 10000;
      if (!Number.isInteger(cents)) return null;
      const price = cents / 100;
      const left = [1 - g.a / 100, 1 - g.b / 100, 1 + g.c / 100].map((x) => Number(x.toFixed(2)));
      const { thing } = nums;
      const name = r.pick(NAMES);
      return {
        given: { ...g, price },
        text: raw`${name} saw ${thing} in a store, but it cost too much. Later the price was reduced by ${g.a}%. Then that price was reduced by ${g.b}%. Then that new price was increased by ${g.c}%. ${name} bought it at this time for ${usd(price)}. What was the price when ${name} saw it the first time?`,
        answer: number(S(g.start), { units: ['dollars'] }),
        steps: steps(
          'Write each change as a multiplication', raw`Taking off ${g.a}% leaves ${100 - g.a}%, or ${left[0]}. Taking off ${g.b}% leaves ${100 - g.b}%, or ${left[1]}. Adding ${g.c}% makes ${100 + g.c}%, or ${left[2]}.`,
          'Write an equation', raw`Let $p$ be the first price. $$p(${left[0]})(${left[1]})(${left[2]}) = ${price}$$ $$${Number((left[0] * left[1] * left[2]).toFixed(6))}p = ${price}$$`,
          'Solve', raw`$$p = ${price} \div ${Number((left[0] * left[1] * left[2]).toFixed(6))} = ${g.start}$$ The first price was ${usd(g.start)}.`,
          'Check', raw`Start at ${g.start} and do the three changes in order: $$${g.start} \to ${Number((g.start * left[0]).toFixed(4))} \to ${Number((g.start * left[0] * left[1]).toFixed(4))} \to ${price}$$`,
        ),
      };
    },
    '5b'(nums, r) {
      const { a, b, c, d } = nums;
      const star = (x, y) => { const gap = sub(x, y); return div(gap.n < 0 ? mul(-1, gap) : gap, add(x, y)); };
      const one = star(c, d);
      const two = star(b, one);
      const three = star(a, two);
      if (c === d || a === b || !one.n || !two.n || !three.n || three.d > 99) return null;
      const line = (x, y, out) => raw`$$\frac{|${T(x)} - ${T(y)}|}{${T(x)} + ${T(y)}} = \frac{${T(mul(star(x, y), add(x, y)))}}{${T(add(x, y))}} = ${T(out)}$$`;
      return {
        given: { a, b, c, d },
        text: raw`If $x * y$ is defined as $x * y = \dfrac{|x - y|}{x + y}$, what is the value of $${a} * (${b} * (${c} * ${d}))$?`,
        answer: number(S(three)),
        steps: steps(
          `Start with the inside: ${c} and ${d}`, line(c, d, one),
          `Use that with ${b}`, line(b, one, two),
          `Use that with ${a}`, line(a, two, three),
        ),
      };
    },
    '5c'(nums, r) {
      const g = nums;
      const list = range(0, g.count - 1).map((i) => g.first + i * g.step);
      const rows = [];
      let now = q(list[0]);
      for (const n of list.slice(1)) {
        const next = div(add(now, n), 2);
        rows.push(raw`${T(now)} \text{ and } ${n} & ${T(next)}`);
        now = next;
      }
      return {
        given: { list },
        text: raw`Define the process of “averaging” $a$ and $b$ to be calculating $\dfrac{a + b}{2}$. Suppose ${list[0]} and ${list[1]} are averaged, then the result is averaged with ${list[2]}, then that result is averaged with ${list[3]}${g.count > 4 ? `, and so on through the list ${listed(list)}` : ''}. What is the final “average”?`,
        answer: number(S(now)),
        steps: steps(
          'Know what to watch for', raw`This is not the average of the whole list. Each new number counts as much as everything before it. So go one step at a time.`,
          'Average in order', raw`Add the two numbers and take half. $$\begin{array}{c|c} \text{average} & \text{result} \\ \hline ${rows.join(raw` \\[0.5ex] `)} \end{array}$$`,
          'Read the last result', raw`$$${T(now)}$$`,
        ),
      };
    },
    '5d'(nums, r) {
      const g = nums;
      const k = ((100 + g.up) * (100 - g.off)) / 10000;
      const profit = g.cost * (k - 1);
      if (k < 1.04 || !cents(profit)) return null;
      const gain = Number((k - 1).toFixed(4));
      const { thing } = nums;
      return {
        given: { up: g.up, off: g.off, profit: money(profit) },
        text: raw`A merchant marked ${thing} to sell with a ${g.up}% profit over cost. The merchant then took ${g.off}% off the ticket price, and will now make ${usd(money(profit))} profit. What was the original cost of the item to the merchant?`,
        answer: number(S(g.cost), { units: ['dollars'] }),
        steps: steps(
          'Write the prices with c', raw`Let $c$ be the cost. The ticket price is $${money(1 + g.up / 100)}c$. After ${g.off}% off, ${100 - g.off}% is left: $$${money(1 - g.off / 100)}(${money(1 + g.up / 100)}c) = ${Number(k.toFixed(4))}c$$`,
          'Find the profit', raw`$$${Number(k.toFixed(4))}c - c = ${gain}c$$ The profit is ${Number((gain * 100).toFixed(2))}% of the cost, not ${g.up}% minus ${g.off}%.`,
          'Solve', raw`$$${gain}c = ${money(profit)}$$ $$c = ${g.cost}$$ The cost was ${usd(g.cost)}.`,
          'Check', raw`The ticket price is ${usd(money(g.cost * (1 + g.up / 100)))}, and the sale price is ${usd(money(g.cost * k))}. That is ${usd(money(profit))} more than ${usd(g.cost)}.`,
        ),
      };
    },
    '3e'(nums) {
      const { a, b, z } = nums;
      const lead = a * (a + b) + b;
      const end = lead * z;
      if (a === b || end > 200) return null;
      return {
        given: { a, b, end },
        text: raw`If $x \otimes y = ${times(a, 'x')} + ${times(b, 'y')}$, find the value of $z$ such that $(z \otimes z) \otimes z = ${end}$.`,
        answer: number(S(z)),
        steps: steps(
          'Do the part in the parentheses', raw`Put $z$ in for both letters: $$z \otimes z = ${times(a, 'z')} + ${times(b, 'z')} = ${a + b}z$$`,
          'Do the last one', raw`Now the first number is $${a + b}z$ and the second is $z$: $$${a + b}z \otimes z = ${a === 1 ? '' : `${a}(`}${a + b}z${a === 1 ? '' : ')'} + ${times(b, 'z')} = ${lead}z$$`,
          'Solve', raw`$$${lead}z = ${end}$$ $$z = ${z}$$`,
          'Check', raw`$${z} \otimes ${z} = ${(a + b) * z}$, and $${(a + b) * z} \otimes ${z} = ${a * (a + b) * z} + ${b * z} = ${end}$.`,
        ),
      };
    },
    '4f'(nums) {
      const { k, p, s, t, u } = nums;
      const one = s * s - t * t;
      const two = p * one - k;
      const answer = two * two - u * u;
      if (s === t || Math.abs(two) > 30 || !two || answer < 0) return null;
      return {
        given: nums,
        text: raw`If $a \mathbin{\Delta} b = ab - ${k}$ and $x \mathbin{\nabla} y = x^2 - y^2$, find $$[${p} \mathbin{\Delta} (${s} \mathbin{\nabla} ${t})] \mathbin{\nabla} ${u}$$`,
        answer: number(S(answer)),
        steps: steps(
          'Start with the inside', raw`This one is $\nabla$, so square both and subtract: $$${s} \mathbin{\nabla} ${t} = ${s}^2 - ${t}^2 = ${s * s} - ${t * t} = ${one}$$`,
          'Do the brackets', raw`This one is $\Delta$, so multiply and take away ${k}: $$${p} \mathbin{\Delta} ${par(one)} = ${p}(${one}) - ${k} = ${two}$$`,
          'Do the last one', raw`Back to $\nabla$: $$${par(two)} \mathbin{\nabla} ${u} = (${two})^2 - ${u}^2 = ${two * two} - ${u * u} = ${answer}$$`,
        ),
      };
    },
    '5e'(nums) {
      const { a, b } = nums;
      const total = a * a + a * b + b * b;
      const found = range(1, 40).flatMap((x) => range(x, 40).filter((y) => x * x + x * y + y * y === total).map((y) => [x, y]));
      if (a >= b || found.length > 1) return null;
      const squares = range(1, Math.floor(Math.sqrt(total / 3)));
      const rows = squares.map((x) => {
        const y = range(x, 40).findLast((v) => x * x + x * v + v * v <= total);
        const got = x * x + x * y + y * y;
        return got === total ? raw`${x} & ${y} \text{ gives } ${got}` : raw`${x} & ${y} \text{ gives } ${got}, \text{ and } ${y + 1} \text{ gives } ${x * x + x * (y + 1) + (y + 1) ** 2}`;
      });
      return {
        given: { total },
        text: raw`Let $x * y = x^2 + xy + y^2$. Find the product $ab$ of positive integers $a$ and $b$, if $a * b = ${total}$.`,
        answer: number(S(a * b)),
        steps: steps(
          'Write the equation', raw`$$a^2 + ab + b^2 = ${total}$$ It is the same if $a$ and $b$ trade places, so let $a$ be the smaller one.`,
          'See how big a can be', raw`If $a$ is the smaller one, all three parts are at least $a^2$. So $3a^2$ is at most ${total}, and $a$ is at most ${squares.at(-1)}.`,
          'Try each one', raw`For each $a$, find the $b$ that comes closest to ${total}. $$\begin{array}{c|l} a & b \\ \hline ${rows.join(raw` \\ `)} \end{array}$$`,
          'Multiply', raw`The numbers are ${a} and ${b}: $$ab = ${a} \cdot ${b} = ${a * b}$$`,
        ),
      };
    },
    '5f'(nums) {
      const { p, m, low } = nums;
      // (x*)* = p - m(p - mx) = m²x + p(1 - m)
      const [lead, rest] = [m * m, p * (1 - m)];
      const [first, last] = [Math.ceil((-low - rest) / lead), Math.ceil(-rest / lead) - 1];
      if (last - first < 3) return null;
      return {
        given: nums,
        text: raw`Let $x^* = ${p} - ${m}x$. For how many integer values of $x$ will $(x^*)^*$ be a negative integer greater than or equal to $-${low}$?`,
        answer: number(S(last - first + 1)),
        steps: steps(
          'Use the rule twice', raw`Put $${p} - ${m}x$ in for $x$: $$(x^*)^* = ${p} - ${m}(${p} - ${m}x)$$ $$= ${p} - ${p * m} + ${lead}x = ${poly([lead, rest])}$$`,
          'Write an inequality', raw`Negative means less than 0: $$-${low} \le ${poly([lead, rest])} < 0$$ $$${-low - rest} \le ${lead}x < ${-rest}$$ $$${T(q(-low - rest, lead))} \le x < ${T(q(-rest, lead))}$$`,
          'Count the integers', raw`The smallest is $${first}$ and the largest is $${last}$. Count both ends: $$${last} - ${par(first)} + 1 = ${last - first + 1}$$`,
          'Check the ends', raw`$x = ${first}$ gives $${lead * first + rest}$ and $x = ${last}$ gives $${lead * last + rest}$. Both are in range.`,
        ),
      };
    },
  },

  inequalities: {
    '3a'(nums, r) {
      const g = nums;
      const [low, high] = [q(-g.c - g.b, g.a), q(g.c - g.b, g.a)];
      if (gcd(g.a, g.b) > 1 || (g.ask < 3 && low.d === 1 && high.d === 1 && g.c < 8)) return null;
      const [first, last] = [Math.floor(size(low)) + 1, Math.ceil(size(high)) - 1];
      const inside = `|${terms([g.a, 'x'], [g.b, ''])}| < ${g.c}`;
      const solve = raw`$$${-g.c} < ${terms([g.a, 'x'], [g.b, ''])} < ${g.c}$$ $$${-g.c - g.b} < ${g.a}x < ${g.c - g.b}$$ $$${T(low)} < x < ${T(high)}$$`;
      const open = ['Undo the absolute value, then solve', raw`The inside is between $${-g.c}$ and ${g.c}. ${solve}`];
      if (g.ask === 3) {
        return {
          given: g, text: raw`Find all values of $x$ such that $${inside}$.`, answer: interval(`${S(low)} < x < ${S(high)}`),
          steps: steps(...open, 'Check an easy number', raw`Pick a number in between, such as ${first}: $|${g.a}(${first})${plus(g.b)}| = ${Math.abs(g.a * first + g.b)}$, and ${Math.abs(g.a * first + g.b)} is less than ${g.c}. ✓`),
        };
      }
      const answer = [first * last, first + last, last - first + 1][g.ask];
      return {
        given: g,
        text: [
          raw`Find the product of the largest and the smallest integer solutions to $$${inside}$$`,
          raw`Find the sum of the largest and the smallest integer solutions to $$${inside}$$`,
          raw`How many integers $x$ make this true? $$${inside}$$`,
        ][g.ask],
        answer: number(S(answer)),
        steps: steps(...open, 'Find the integers', raw`The smallest integer is $${first}$ and the largest is $${last}$. ${[
          raw`Multiply them: $$${par(first)}${last < 0 ? '' : ' \\cdot '}${par(last)} = ${answer}$$`,
          raw`Add them: $$${first}${plus(last)} = ${answer}$$`,
          raw`Count both ends: $$${last} - ${par(first)} + 1 = ${answer}$$`][g.ask]}`),
      };
    },
    '3b'(nums, r) {
      const g = nums;
      if (g.a >= g.c || g.a * g.d === g.b * g.c) return null;
      const [one, two] = [q(g.d - g.b, g.a - g.c), q(-g.d - g.b, g.a + g.c)];
      if (one.d > 7 || same(one, two)) return null;
      const [left, right] = [terms([g.a, 'x'], [g.b, '']), terms([g.c, 'x'], [g.d, ''])];
      const check = (x) => Math.abs(size(add(mul(g.a, x), g.b)));
      return {
        given: g,
        text: raw`Solve for $x$: $\;|${left}| = |${right}|$. Give both values.`,
        answer: values(S(one), S(two)),
        steps: steps(
          'Think about what the bars mean', raw`Two numbers with the same absolute value are equal or they are opposites. So there are two equations to solve.`,
          'The insides are equal', raw`$$${left} = ${right}$$ $$${terms([g.a - g.c, 'x'])} = ${g.d - g.b}$$ $$x = ${T(one)}$$`,
          'The insides are opposites', raw`$$${left} = ${terms([-g.c, 'x'], [-g.d, ''])}$$ $$${g.a + g.c}x = ${-g.d - g.b}$$ $$x = ${T(two)}$$`,
          'Check', raw`For $x = ${T(one)}$, both sides are ${q2(check(one))}. For $x = ${T(two)}$, both sides are ${q2(check(two))}.`,
        ),
      };
    },
    '3c'(nums, r) {
      const g = nums;
      const lead = g.a - g.c;
      if (Math.abs(lead) < 2) return null;
      const end = q(g.d - g.b, lead);
      const sign = lead < 0 ? FLIP[g.sign] : g.sign;
      const t = TEX[g.sign];
      return {
        given: g,
        text: raw`Solve for $x$: $${poly([g.a, g.b])} ${t} ${poly([g.c, g.d])}$.`,
        answer: interval(`x ${sign} ${S(end)}`),
        steps: steps(
          'Get x on one side', raw`${g.c < 0 ? 'Add' : 'Subtract'} $${times(Math.abs(g.c), 'x')}$ ${g.c < 0 ? 'to' : 'from'} both sides: $$${poly([lead, g.b])} ${t} ${g.d}$$`,
          'Get the number on the other side', raw`$$${lead}x ${t} ${g.d - g.b}$$`,
          `Divide by ${lead < 0 ? '−' : ''}${Math.abs(lead)}`, raw`${lead < 0 ? 'Dividing by a negative number flips the sign.' : 'Dividing by a positive number keeps the sign.'} $$x ${TEX[sign]} ${T(end)}$$`,
        ),
      };
    },
    '3d'(nums, r) {
      const g = nums;
      if (g.s >= g.t || g.s + g.t === 0) return null;
      const inside = g.sign === '<' || g.sign === '≤';
      const low = inside ? g.sign : FLIP[g.sign];
      const answer = inside ? `${g.s} ${low} x ${low} ${g.t}` : `x ${low} ${g.s} or x ${g.sign} ${g.t}`;
      const at = (x) => (x - g.s) * (x - g.t);
      const middle = Math.floor((g.s + g.t) / 2) > g.s ? Math.floor((g.s + g.t) / 2) : q(g.s + g.t, 2);
      return {
        given: { b: -(g.s + g.t), c: g.s * g.t, sign: g.sign },
        text: raw`Solve for $x$: $${poly([1, -(g.s + g.t), g.s * g.t])} ${TEX[g.sign]} 0$.`,
        answer: interval(answer),
        steps: steps(
          'Factor', raw`$$${factor(g.s)}${factor(g.t)} ${TEX[g.sign]} 0$$ The left side is 0 at $${g.s}$ and $${g.t}$.`,
          'Test a number in each part', raw`$$\begin{array}{c|c} x & ${factor(g.s)}${factor(g.t)} \\ \hline ${g.s - 1} & ${at(g.s - 1)} \\ ${T(middle)} & ${T(mul(sub(middle, g.s), sub(middle, g.t)))} \\ ${g.t + 1} & ${at(g.t + 1)} \end{array}$$ It is positive outside the two zeros and negative between them.`,
          'Write the answer', raw`$$${answer.replaceAll('≤', raw`\le`).replaceAll('≥', raw`\ge`).replace(' or ', raw` \quad\text{or}\quad `)}$$`,
        ),
      };
    },
    '4a'(nums, r) {
      const g = nums;
      const end = add(g.h, q(g.k, g.m));
      if (g.side === '<' && g.k === g.m) return null;
      const bottom = poly([1, -g.h]);
      const answer = g.side === '>' ? `${g.h} < x < ${S(end)}` : `x < ${g.h} or x > ${S(end)}`;
      return {
        given: g,
        text: raw`Solve for $x$: $$\frac{${g.k}}{${bottom}} ${g.side} ${g.m}$$`,
        answer: interval(answer),
        steps: steps(
          'See where the bottom changes sign', raw`The bottom is 0 at $x = ${g.h}$, so $${g.h}$ is never a solution. Multiplying by $${bottom}$ keeps the sign when it is positive and flips the sign when it is negative. Do the two cases apart.`,
          'When the bottom is positive', raw`Here $x > ${g.h}$. $$${g.k} ${g.side} ${g.m}(${bottom})$$ $$${bottom} ${g.side === '>' ? '<' : '>'} ${T(q(g.k, g.m))}$$ $$x ${g.side === '>' ? '<' : '>'} ${T(end)}$$`,
          'When the bottom is negative', g.side === '>'
            ? raw`Here $x < ${g.h}$. The fraction is negative, and a negative number is never greater than ${g.m}. There are no solutions here.`
            : raw`Here $x < ${g.h}$. The fraction is negative, and a negative number is always less than ${g.m}. All of these are solutions.`,
          'Put it together', raw`$$${answer.replace(' or ', raw` \quad\text{or}\quad `).replace(S(end), T(end))}$$`,
        ),
      };
    },
    '4b'(nums, r) {
      const g = nums;
      if (g.c >= g.a) return null;
      const [low, high] = [q(g.b - g.d, g.a + g.c), q(g.b + g.d, g.a - g.c)];
      if (size(low) >= size(high) || low.d > 7 || size(high) - size(low) > 15) return null;
      const inside = poly([g.a, -g.b]);
      const right = poly([g.c, g.d]);
      const tex = { '≥': '\\ge', '>': '>', '≤': '\\le' }[g.sign];
      const flip = { '≥': '\\le', '>': '<', '≤': '\\ge' }[g.sign];
      const between2 = g.sign === '≤';
      return {
        given: g,
        text: raw`Determine all values of $x$ so that $|${inside}| ${tex} ${right}$.`,
        answer: interval(between2 ? `${S(low)} ≤ x ≤ ${S(high)}` : `x ${g.sign === '>' ? '<' : '≤'} ${S(low)} or x ${g.sign} ${S(high)}`),
        steps: steps(
          'Split it in two', between2
            ? raw`An absolute value is at most $${right}$ when the inside is at most $${right}$ **and** at least its opposite.`
            : raw`An absolute value is this big when the inside is on the far side of $${right}$ **or** on the far side of its opposite.`,
          'Solve the first part', raw`$$${inside} ${tex} ${right}$$ $$${terms([g.a - g.c, 'x'])} ${tex} ${g.b + g.d}$$ $$x ${tex} ${T(high)}$$`,
          'Solve the second part', raw`$$${inside} ${flip} ${poly([-g.c, -g.d])}$$ $$${g.a + g.c}x ${flip} ${g.b - g.d}$$ $$x ${flip} ${T(low)}$$`,
          'Put them together', between2 ? raw`Both must be true: $$${T(low)} \le x \le ${T(high)}$$` : raw`Either one can be true: $$x ${flip} ${T(low)} \quad\text{or}\quad x ${tex} ${T(high)}$$`,
        ),
      };
    },
    '4c'(nums, r) {
      const g = nums;
      if (g.high <= g.low + 1 || gcd(g.a, g.b) > 1) return null;
      const [w, x, y, z] = [-g.high, -g.low, g.low, g.high].map((n) => q(n - g.b, g.a));
      const inside = poly([g.a, g.b]);
      return {
        given: g,
        text: raw`Find all $x$, such that $${g.low} < |${inside}| < ${g.high}$.`,
        answer: interval(`${S(w)} < x < ${S(x)} or ${S(y)} < x < ${S(z)}`),
        steps: steps(
          'Split it in two', raw`The inside can be positive, between ${g.low} and ${g.high}. Or it can be negative, between $-${g.high}$ and $-${g.low}$.`,
          'Solve the negative part', raw`$$-${g.high} < ${inside} < -${g.low}$$ $$${-g.high - g.b} < ${g.a}x < ${-g.low - g.b}$$ $$${T(w)} < x < ${T(x)}$$`,
          'Solve the positive part', raw`$$${g.low} < ${inside} < ${g.high}$$ $$${g.low - g.b} < ${g.a}x < ${g.high - g.b}$$ $$${T(y)} < x < ${T(z)}$$`,
          'Put them together', raw`$$${T(w)} < x < ${T(x)} \quad\text{or}\quad ${T(y)} < x < ${T(z)}$$`,
        ),
      };
    },
    '4d'(nums, r) {
      const g = nums;
      const zero = q(-g.b, g.a);
      if (gcd(g.a, g.b) > 1 || same(zero, g.p)) return null;
      const [low, high] = [zero, q(g.p)].sort((m, n) => size(m) - size(n));
      const inside = g.sign === '<' || g.sign === '≤';
      const closed = g.sign === '≤' || g.sign === '≥';
      const mark = (end) => (closed && same(end, zero) ? '≤' : '<');
      const answer = inside ? `${S(low)} ${mark(low)} x ${mark(high)} ${S(high)}` : `x ${mark(low)} ${S(low)} or x ${FLIP[mark(high)]} ${S(high)}`;
      const tex = inside ? raw`${T(low)} ${TEX[mark(low)]} x ${TEX[mark(high)]} ${T(high)}` : raw`x ${TEX[mark(low)]} ${T(low)} \quad\text{or}\quad x ${TEX[FLIP[mark(high)]]} ${T(high)}`;
      const bottom = poly([1, -g.p]);
      return {
        given: g,
        text: raw`Find all values for $x$, such that $\dfrac{${poly([g.a, g.b])}}{${bottom}} ${TEX[g.sign]} 0$.`,
        answer: interval(answer),
        steps: steps(
          'Find where the sign can change', raw`The top is 0 at $${T(zero)}$. The bottom is 0 at $${g.p}$.`,
          'Look at each part', raw`A fraction is positive when the top and bottom have the same sign. Here that happens when $x < ${T(low)}$ (both negative) and when $x > ${T(high)}$ (both positive). In between, the signs are different, so it is negative.`,
          'Check the ends', raw`$${g.p}$ makes the bottom 0, so it never counts. ${closed ? raw`$${T(zero)}$ makes the fraction equal to 0, so it counts.` : raw`$${T(zero)}$ makes the fraction equal to 0, and the sign is strict, so it doesn't count.`} $$${tex}$$`,
        ),
      };
    },
    '4e'(nums, r) {
      const g = nums;
      // |x + a| > |cx + b|
      const ends = [q(g.a - g.b, g.c - 1), q(-g.a - g.b, g.c + 1)].sort((m, n) => size(m) - size(n));
      if (same(...ends)) return null;
      const found = range(Math.floor(size(ends[0])) + 1, Math.ceil(size(ends[1])) - 1);
      if (found.length < 2) return null;
      const [left, right] = [poly([1, g.a]), poly([g.c, g.b])];
      const moved = expand([g.c - 1, g.b - g.a], [g.c + 1, g.b + g.a]);
      return {
        given: g,
        text: raw`How many integers satisfy the inequality $|${left}| > |${right}|$?`,
        answer: number(S(found.length)),
        steps: steps(
          'Square both sides', raw`Both sides are 0 or more, so squaring keeps the order: $$(${left})^2 > (${right})^2$$ $$0 > (${right})^2 - (${left})^2$$`,
          'Factor the difference of squares', raw`$$0 > (${poly([g.c - 1, g.b - g.a])})(${poly([g.c + 1, g.b + g.a])})$$ Multiplied out, the right side is $${poly(moved)}$.`,
          'Solve', raw`The product is negative between its zeros: $$${T(ends[0])} < x < ${T(ends[1])}$$`,
          'Count the integers', raw`They go from $${found[0]}$ to $${found.at(-1)}$: $$${found.at(-1)} - ${par(found[0])} + 1 = ${found.length}$$`,
        ),
      };
    },
    '5a'(nums, r) {
      const g = nums;
      // k/(x - p) ≥ x/(x - s)  →  (x² - (k + p)x + ks) / ((x - p)(x - s)) ≤ 0
      const [b, c] = [-(g.k + g.p), g.k * g.s];
      const under = b * b - 4 * c;
      const rootUnder = Math.sqrt(under);
      if (g.p === g.s || under <= 0 || !Number.isInteger(rootUnder)) return null;
      const roots = [(-b - rootUnder) / 2, (-b + rootUnder) / 2];
      const zeros = [...roots, g.p, g.s].sort(byNumber);
      if (new Set(zeros).size < 4) return null;
      const mark = (x) => (roots.includes(x) ? '≤' : '<');
      const part = (x, y) => `${x} ${mark(x)} x ${mark(y)} ${y}`;
      const answer = `${part(zeros[0], zeros[1])} or ${part(zeros[2], zeros[3])}`;
      const tests = [zeros[0] - 1, ...[0, 1, 2].map((i) => q(zeros[i] + zeros[i + 1], 2)), zeros[3] + 1];
      const [bp, bs] = [poly([1, -g.p]), poly([1, -g.s])];
      return {
        given: g,
        text: raw`Solve the following for $x$: $$\frac{${g.k}}{${bp}} \ge \frac{x}{${bs}}$$`,
        answer: interval(answer),
        steps: steps(
          'Move everything to one side', raw`Don't multiply by the bottoms, because they could be negative. Subtract and use one denominator: $$\frac{${g.k}(${bs}) - x(${bp})}{(${bp})(${bs})} \ge 0$$ $$\frac{${poly([-1, -b, -c])}}{(${bp})(${bs})} \ge 0$$`,
          'Make the front positive and factor', raw`Multiply by $-1$, which flips the sign: $$\frac{${poly([1, b, c])}}{(${bp})(${bs})} \le 0$$ $$\frac{${factor(roots[0])}${factor(roots[1])}}{(${bp})(${bs})} \le 0$$`,
          'Find where the sign can change', raw`At $${zeros.join('$, $').replace(/, (\$[^,]+)$/, ' and $1')}$.`,
          'Test a number in each part', raw`$$\begin{array}{c|c} x & \text{the fraction is} \\ \hline ${tests.map((x, i) => `${T(x)} & \\text{${i % 2 ? 'negative' : 'positive'}}`).join(raw` \\ `)} \end{array}$$ The negative parts work.`,
          'Check the ends', raw`$${roots[0]}$ and $${roots[1]}$ make the top 0, so they count. $${g.p}$ and $${g.s}$ make a bottom 0, so they don't. $$${answer.replaceAll('≤', raw`\le`).replace(' or ', raw` \;\text{ or }\; `)}$$`,
        ),
      };
    },
    '5b'(nums, r) {
      // x² - bx - c and x² - bx + c both factor for these.
      const { b0, c } = nums;
      if (![b0 * b0 + 4 * c, b0 * b0 - 4 * c].every((x) => x > 0 && Number.isInteger(Math.sqrt(x)))) return null;
      const { h } = nums;
      const g = { sign: nums.sign, b: -(2 * h + b0), m: h * h + b0 * h, c };
      const far = Math.sqrt(b0 * b0 + 4 * c);
      const near = Math.sqrt(b0 * b0 - 4 * c);
      const [z1, z2, z3, z4] = [(b0 - far) / 2, (b0 - near) / 2, (b0 + near) / 2, (b0 + far) / 2].map((x) => x + h);
      const inside = poly([1, g.b, g.m]);
      const s = g.sign;
      const t = s === '<' ? '<' : '\\le';
      const u = s === '<' ? '>' : '\\ge';
      const answer = `${z1} ${s} x ${s} ${z2} or ${z3} ${s} x ${s} ${z4}`;
      return {
        given: g,
        text: raw`Find the solution set for $x$, if $|${inside}| ${t} ${c}$.`,
        answer: interval(answer),
        steps: steps(
          'Split it in two', raw`The inside must be between $-${c}$ and ${c}, so both of these must be true: $$${inside} ${t} ${c} \qquad ${inside} ${u} -${c}$$`,
          'Solve the first one', raw`$$${poly([1, g.b, g.m - c])} ${t} 0$$ $$${factor(z1)}${factor(z4)} ${t} 0$$ A product is negative between its zeros: $${z1} ${t} x ${t} ${z4}$.`,
          'Solve the second one', raw`$$${poly([1, g.b, g.m + c])} ${u} 0$$ $$${factor(z2)}${factor(z3)} ${u} 0$$ A product is positive outside its zeros: $x ${t} ${z2}$ or $x ${u} ${z3}$.`,
          'Keep what is in both', raw`$$${z1} ${t} x ${t} ${z2} \quad\text{or}\quad ${z3} ${t} x ${t} ${z4}$$`,
        ),
      };
    },
    '5c'(nums, r) {
      const g = nums;
      const gap = g.b - g.a;
      if (gap < 1 || g.c <= gap) return null;
      const [low, high] = [q(g.a + g.b - g.c, 2), q(g.a + g.b + g.c, 2)];
      const out = g.sign === '>' || g.sign === '≥';
      const mark = out ? FLIP[g.sign] : g.sign;
      const bars = (n) => `|${poly([1, -n])}|`;
      const t = TEX[g.sign];
      return {
        given: g,
        text: raw`Find all values of $x$, such that $${bars(g.a)} + ${bars(g.b)} ${t} ${g.c}$.`,
        answer: interval(out ? `x ${mark} ${S(low)} or x ${g.sign} ${S(high)}` : `${S(low)} ${mark} x ${mark} ${S(high)}`),
        steps: steps(
          'Think of distances', raw`$${bars(g.a)}$ is the distance from $x$ to $${g.a}$, and $${bars(g.b)}$ is the distance from $x$ to $${g.b}$. Between $${g.a}$ and $${g.b}$ the two distances always add to ${gap}, which is less than ${g.c}.`,
          `When x is more than ${g.b < 0 ? '−' : ''}${Math.abs(g.b)}`, raw`Both insides are positive: $$(${poly([1, -g.a])}) + (${poly([1, -g.b])}) ${t} ${g.c}$$ $$${poly([2, -(g.a + g.b)])} ${t} ${g.c}$$ $$x ${t} ${T(high)}$$`,
          `When x is less than ${g.a < 0 ? '−' : ''}${Math.abs(g.a)}`, raw`Both insides are negative, so take their opposites: $$${poly([-2, g.a + g.b])} ${t} ${g.c}$$ $$x ${TEX[FLIP[g.sign]]} ${T(low)}$$`,
          'Put it together', out ? raw`$$x ${TEX[mark]} ${T(low)} \quad\text{or}\quad x ${t} ${T(high)}$$` : raw`Everything between $${g.a}$ and $${g.b}$ works too: $$${T(low)} ${TEX[mark]} x ${TEX[mark]} ${T(high)}$$`,
        ),
      };
    },
    '5d'(nums, r) {
      const g = nums;
      // (x - s)(x - t) ≤ 0 and |ax + b| ≥ c
      const [m, n] = [q(-g.c - g.b, g.a), q(g.c - g.b, g.a)];
      if (!g.s || g.t <= g.s + 2 || g.s + g.t === 0 || gcd(g.a, g.b) > 1) return null;
      const [left, right] = [size(m) > g.s, size(n) < g.t];
      if (!left || !right) return null;
      const inside = poly([g.a, g.b]);
      return {
        given: { b2: -(g.s + g.t), c2: g.s * g.t, a: g.a, b: g.b, c: g.c },
        text: raw`Find all solutions for $x$, if $${poly([1, -(g.s + g.t), g.s * g.t])} \le 0$ and $|${inside}| \ge ${g.c}$.`,
        answer: interval(`${g.s} ≤ x ≤ ${S(m)} or ${S(n)} ≤ x ≤ ${g.t}`),
        steps: steps(
          'Solve the first inequality', raw`$$${factor(g.s)}${factor(g.t)} \le 0$$ A product is negative between its zeros: $$${g.s} \le x \le ${g.t}$$`,
          'Solve the second inequality', raw`$$${inside} \ge ${g.c} \quad\text{or}\quad ${inside} \le -${g.c}$$ $$x \ge ${T(n)} \quad\text{or}\quad x \le ${T(m)}$$`,
          'Keep what is in both', raw`Start with the numbers from $${g.s}$ to $${g.t}$, and take out the ones between $${T(m)}$ and $${T(n)}$: $$${g.s} \le x \le ${T(m)} \quad\text{or}\quad ${T(n)} \le x \le ${g.t}$$`,
        ),
      };
    },
    '3e'(nums) {
      const { a, b, sign } = nums;
      if (a === b) return null;
      const middle = q(a + b, 2);
      // |a - x| > |b - x|: x is farther from a than from b
      const answer = (a > b) === (sign === '>') ? '<' : '>';
      const bars = (n) => `|${n} - x|`;
      const test = b;
      return {
        given: nums,
        text: raw`Solve: $${bars(a)} ${sign} ${bars(b)}$.`,
        answer: interval(`x ${answer} ${S(middle)}`),
        steps: steps(
          'Think of distances', raw`$${bars(a)}$ is the distance from $x$ to ${a}, and $${bars(b)}$ is the distance from $x$ to ${b}. So $x$ must be ${sign === '>' ? 'farther from' : 'closer to'} ${a} than ${sign === '>' ? 'from' : 'to'} ${b}.`,
          'Find the middle', raw`The two distances are the same halfway between: $$\frac{${a} + ${b}}{2} = ${T(middle)}$$`,
          'Pick the side', raw`$x$ is on the side of ${sign === '>' ? b : a}: $$x ${answer} ${T(middle)}$$`,
          'Check a number', raw`Try ${sign === '>' ? test : a}: the distances are ${sign === '>' ? Math.abs(a - b) : 0} and ${sign === '>' ? 0 : Math.abs(a - b)}, and $${sign === '>' ? `${Math.abs(a - b)} > 0` : `0 < ${Math.abs(a - b)}`}$ ✓.`,
        ),
      };
    },
    '4f'(nums) {
      const { s, t, sign } = nums;
      const [b, c] = [s + t, -s * t]; // x³ - cx - bx² = x(x - s)(x - t)
      if (!b) return null;
      const less = sign === '<';
      const left = terms([1, 'x^3'], [-c, 'x']);
      return {
        given: { b, c, sign },
        text: raw`Find all values of $x$, such that $${left} ${sign} ${times(b, 'x^2')}$.`,
        answer: interval(less ? `x < ${s} or 0 < x < ${t}` : `${s} < x < 0 or x > ${t}`),
        steps: steps(
          'Move everything to one side', raw`Don't divide by $x$, because it could be negative or 0. $$${terms([1, 'x^3'], [-b, 'x^2'], [-c, 'x'])} ${sign} 0$$`,
          'Factor', raw`Take out $x$, then factor the rest: $$x(${poly([1, -b, -c])}) ${sign} 0$$ $$x${factor(s)}${factor(t)} ${sign} 0$$`,
          'Make a sign chart', raw`The left side is 0 at $${s}$, 0 and ${t}. Test a number in each part: $$\begin{array}{c|c} x & \text{sign} \\ \hline x < ${s} & - \\ ${s} < x < 0 & + \\ 0 < x < ${t} & - \\ x > ${t} & + \end{array}$$`,
          `Keep the ${less ? 'negative' : 'positive'} parts`, less ? raw`$$x < ${s} \quad\text{or}\quad 0 < x < ${t}$$` : raw`$$${s} < x < 0 \quad\text{or}\quad x > ${t}$$`,
        ),
      };
    },
    '4g'(nums) {
      const { s, t } = nums;
      if (s >= t) return null;
      const [b, c] = [t - s, s * t];
      const right = times(b, 'x');
      return {
        given: { b, c },
        text: raw`Determine the solution set for $|x^2 - ${c}| = ${right}$.`,
        answer: values(S(s), S(t)),
        steps: steps(
          'See what x can be', raw`An absolute value is never negative, so $${right}$ can't be negative. That means $x \ge 0$.`,
          'The inside is positive', raw`$$x^2 - ${c} = ${right}$$ $$${poly([1, -b, -c])} = 0$$ $$${factor(t)}${factor(-s)} = 0$$ $x$ is ${t} or $-${s}$, but $-${s}$ is negative, so cross it out.`,
          'The inside is negative', raw`$$x^2 - ${c} = -${right}$$ $$${poly([1, b, -c])} = 0$$ $$${factor(s)}${factor(-t)} = 0$$ $x$ is ${s} or $-${t}$. Cross out $-${t}$.`,
          'Check', raw`$|${t * t} - ${c}| = ${t * t - c}${b === 1 ? '' : ` = ${b} \\cdot ${t}`}$ and $|${s * s} - ${c}| = ${c - s * s}${b === 1 ? '' : ` = ${b} \\cdot ${s}`}$ ✓. The solutions are ${s} and ${t}.`,
        ),
      };
    },
    '5e'(nums) {
      const { u, v, sign } = nums;
      const [a, b] = [u - v, u * v]; // (x + a)(x² - b) + ab = x(x + u)(x - v)
      if (a < 1) return null;
      const more = sign === '>';
      return {
        given: { a, b, sign },
        text: raw`Find all values of $x$ such that $$(x + ${a})(x^2 - ${b}) ${sign} -${a * b}$$`,
        answer: interval(more ? `-${u} < x < 0 or x > ${v}` : `x < -${u} or 0 < x < ${v}`),
        steps: steps(
          'Multiply it out', raw`You can't use the factors yet, because the right side is not 0. $$${poly([1, a, -b, -a * b])} ${sign} -${a * b}$$`,
          'Get 0 on the right', raw`Add ${a * b} to both sides: $$${terms([1, 'x^3'], [a, 'x^2'], [-b, 'x'])} ${sign} 0$$`,
          'Factor', raw`$$x(${poly([1, a, -b])}) ${sign} 0$$ $$x${factor(-u)}${factor(v)} ${sign} 0$$`,
          'Make a sign chart', raw`The left side is 0 at $-${u}$, 0 and ${v}. $$\begin{array}{c|c} x & \text{sign} \\ \hline x < -${u} & - \\ -${u} < x < 0 & + \\ 0 < x < ${v} & - \\ x > ${v} & + \end{array}$$`,
          `Keep the ${more ? 'positive' : 'negative'} parts`, more ? raw`$$-${u} < x < 0 \quad\text{or}\quad x > ${v}$$` : raw`$$x < -${u} \quad\text{or}\quad 0 < x < ${v}$$`,
        ),
      };
    },
  },

  matrices: {
    '3a'(nums, r) {
      const g = nums;
      const det = g.a * g.d - g.b * g.c;
      if (!det || Math.abs(g.b) < 2 || Math.abs(g.d) < 2 || gcd(g.a, g.b) > 1 || gcd(g.c, g.d) > 1) return null;
      const [e, f] = [g.a * g.x + g.b * g.y, g.c * g.x + g.d * g.y];
      const k = lcm(g.a, g.c);
      const [m, n] = [k / g.a, -k / g.c];
      const [one, two] = [[m * g.b, m * e], [n * g.d, n * f]];
      return {
        given: { a: g.a, b: g.b, c: g.c, d: g.d, e, f },
        text: raw`Solve the following system. Give your answer in ordered pair $(x, y)$ form. $$\begin{aligned} ${terms([g.a, 'x'], [g.b, 'y'])} &= ${e} \\ ${terms([g.c, 'x'], [g.d, 'y'])} &= ${f} \end{aligned}$$`,
        answer: pair(S(g.x), S(g.y)),
        steps: steps(
          'Eliminate x', raw`Multiply the first equation by ${m} and the second by $${n}$, then add: $$\begin{aligned} ${terms([k, 'x'], [one[0], 'y'])} &= ${one[1]} \\ ${terms([-k, 'x'], [two[0], 'y'])} &= ${two[1]} \\ \hline ${terms([one[0] + two[0], 'y'])} &= ${one[1] + two[1]} \end{aligned}$$ $$y = ${g.y}$$`,
          'Find x', raw`Put $y = ${g.y}$ in the first equation: $$${g.a}x${plus(g.b * g.y)} = ${e}$$ $$${g.a}x = ${g.a * g.x}$$ $$x = ${g.x}$$`,
          'Check in the other equation', raw`$$${g.c}(${g.x})${plus(g.d)}(${g.y}) = ${g.c * g.x}${plus(g.d * g.y)} = ${f}$$ The ordered pair is $(${g.x}, ${g.y})$.`,
        ),
      };
    },
    '3b'(nums, r) {
      const g = nums;
      // | a  bx + c |
      // | d  ex + f |
      const lead = g.a * g.e - g.d * g.b;
      const rest = g.a * g.f - g.d * g.c;
      const value = lead * g.x + rest;
      if (!lead || Math.abs(value) > 120) return null;
      const [top, low] = [terms([g.b, 'x'], [g.c, '']), terms([g.e, 'x'], [g.f, ''])];
      return {
        given: { ...g, value },
        text: raw`If $\begin{vmatrix} ${g.a} & ${top} \\ ${g.d} & ${low} \end{vmatrix} = ${value}$, find $x$.`,
        answer: number(S(g.x)),
        steps: steps(
          'Write out the determinant', raw`Multiply down to the right, then subtract the product going up: $$${g.a}(${low}) - ${par(g.d)}(${top}) = ${value}$$`,
          'Simplify', raw`$$${terms([g.a * g.e, 'x'], [g.a * g.f, ''])}${terms([1, 'z'], [-g.d * g.b, 'x'], [-g.d * g.c, '']).slice(1)} = ${value}$$ $$${terms([lead, 'x'], [rest, ''])} = ${value}$$`,
          'Solve', raw`$$${terms([lead, 'x'])} = ${value - rest}$$ $$x = ${g.x}$$`,
          'Check', raw`With $x = ${g.x}$ the right column is $${g.b * g.x + g.c}$ and $${g.e * g.x + g.f}$: $$${par(g.a)}(${g.e * g.x + g.f}) - ${par(g.d)}(${g.b * g.x + g.c}) = ${value}$$`,
        ),
      };
    },
    '3c'(nums, r) {
      const A = [0, 1].map((i) => nums.A.slice(3 * i, 3 * i + 3));
      const B = [0, 1, 2].map((i) => nums.B.slice(2 * i, 2 * i + 2));
      if ([...A, ...B].flat().filter((n) => !n).length > 1) return null;
      const C = A.map((row) => [0, 1].map((j) => sum(row.map((n, k) => n * B[k][j]))));
      const line = (i, j) => raw`${A[i].map((n, k) => `${par(n)}(${B[k][j]})`).join(' + ')} &= ${C[i][j]}`;
      return {
        given: { A, B },
        text: raw`Determine the product $$${grid(A)} \cdot ${grid(B)}$$`,
        answer: matrix(C.map((row) => row.join(', ')).join('; ')),
        steps: steps(
          'See the size of the answer', raw`The first matrix has 2 rows and the second has 2 columns, so the product has 2 rows and 2 columns. Each entry comes from a row of the first matrix and a column of the second.`,
          'Find the top row', raw`Use the first row, with each column: $$\begin{aligned} ${line(0, 0)} \\ ${line(0, 1)} \end{aligned}$$`,
          'Find the bottom row', raw`Use the second row, with each column: $$\begin{aligned} ${line(1, 0)} \\ ${line(1, 1)} \end{aligned}$$`,
          'Write the product', raw`$$${grid(C)}$$`,
        ),
      };
    },
    '3d'(nums, r) {
      const { a, b, c, d } = nums;
      const { s, l } = nums;
      const { e, f } = nums;
      if (a * d === b * c || l <= s || (a === c && b === d) || e * f < 2 || (e === a && f === b) || (e === c && f === d) || a === c || b === d) return null;
      const [one, two] = [a * s + b * l, c * s + d * l];
      const [thing, box] = r.pick([['apples', 'bags'], ['marbles', 'jars'], ['crayons', 'boxes'], ['cookies', 'trays']]);
      const single = { bags: 'bag', jars: 'jar', boxes: 'box', trays: 'tray' }[box];
      const counted = (n, kind) => `${n} ${kind} ${n === 1 ? single : box}`;
      const k = lcm(a, c);
      const [m, n] = [k / a, -k / c];
      return {
        given: { a, b, c, d, one, two, e, f },
        text: raw`${a} small ${box} and ${b} large ${box} contain ${one} ${thing}, while ${c} small ${box} and ${d} large ${box} contain ${two} ${thing}. All of the small ${box} hold the same number, and so do all of the large ${box}. How many ${thing} are in ${counted(e, 'small')} and ${counted(f, 'large')}?`,
        answer: number(S(e * s + f * l), { units: [thing] }),
        steps: steps(
          'Write two equations', raw`Let $s$ be the number in a small ${single} and $l$ the number in a large one. $$\begin{aligned} ${a}s + ${b}l &= ${one} \\ ${c}s + ${d}l &= ${two} \end{aligned}$$`,
          'Eliminate s', raw`Multiply the first equation by ${m} and the second by $${n}$, then add: $$${terms([m * b + n * d, 'l'])} = ${m * one + n * two}$$ $$l = ${l}$$`,
          'Find s', raw`$$${a}s + ${b * l} = ${one}$$ $$s = ${s}$$`,
          'Answer the question', raw`$$${e}(${s}) + ${f}(${l}) = ${e * s + f * l}$$`,
        ),
      };
    },
    '4a'(nums, r) {
      const g = nums;
      const [e, f, h] = [g.a * g.x + g.y, g.b * g.y + g.z, g.c * g.x - g.d * g.z];
      // y = e - ax, z = f - be + abx, so (c - abd)x = h + d(f - be)
      const lead = g.c - g.a * g.b * g.d;
      const back = f - g.b * e;
      const answer = g.z - g.y - g.x;
      if (!lead || !back) return null;
      return {
        given: { a: g.a, b: g.b, c: g.c, d: g.d, e, f, h },
        text: raw`If $${g.a}x + y = ${e}$ and $${g.b}y + z = ${f}$ and $${g.c}x - ${g.d}z = ${h}$, find the value of $z - y - x$.`,
        answer: number(S(answer)),
        steps: steps(
          'Write y and z using x', raw`$y = ${terms([e, ''], [-g.a, 'x'])}$. Put that in the second equation: $$${g.b}(${terms([e, ''], [-g.a, 'x'])}) + z = ${f}$$ $$z = ${terms([back, ''], [g.a * g.b, 'x'])}$$`,
          'Find x', raw`Put $z$ in the third equation: $$${g.c}x - ${g.d}(${terms([back, ''], [g.a * g.b, 'x'])}) = ${h}$$ $$${terms([lead, 'x'])} = ${lead * g.x}$$ $$x = ${g.x}$$`,
          'Find y and z', raw`$$y = ${e} - ${g.a}(${g.x}) = ${g.y}$$ $$z = ${back} + ${g.a * g.b}(${g.x}) = ${g.z}$$`,
          'Put them together', raw`$$${g.z} - ${par(g.y)} - ${par(g.x)} = ${answer}$$`,
        ),
      };
    },
    '4b'(nums, r) {
      const { A } = nums;
      const { B } = nums;
      const [da, db] = [det2(A), det2(B)];
      if (!da || !db || Math.abs(da * db) > 300 || Math.abs(da) === 1 || [...A, ...B].filter((n) => !n).length > 1) return null;
      const line = (name, [a, b, c, d], value) => raw`\det ${name} &= ${par(a)}(${d}) - ${par(b)}(${c}) = ${value}`;
      return {
        given: { A, B },
        text: raw`If $A = ${show2(A)}$ and $B = ${show2(B)}$, find the determinant of $B^{-1} \cdot A^{-1}$.`,
        answer: number(S(q(1, da * db))),
        steps: steps(
          'Use the rules for determinants', raw`The determinant of a product is the product of the determinants. The determinant of an inverse is the reciprocal. So you never have to find an inverse: $$\det(B^{-1} A^{-1}) = \frac{1}{\det B} \cdot \frac{1}{\det A}$$`,
          'Find the two determinants', raw`$$\begin{aligned} ${line('A', A, da)} \\ ${line('B', B, db)} \end{aligned}$$`,
          'Multiply the reciprocals', raw`$$\frac{1}{${db}} \cdot \frac{1}{${da}} = ${T(q(1, da * db))}$$`,
        ),
      };
    },
    '4c'(nums, r) {
      const P = [0, 1, 2].map((i) => nums.corners.slice(2 * i, 2 * i + 2));
      const [[a, b], [c, d], [e, f]] = P;
      const twice = (c - a) * (f - b) - (e - a) * (d - b);
      if (Math.abs(twice) < 9 || new Set(P.map(String)).size < 3) return null;
      const answer = q(Math.abs(twice), 2);
      const point = ([x, y]) => `(${x}, ${y})`;
      return {
        given: { P },
        text: raw`Find the area of the triangle whose vertices are $${point(P[0])}$, $${point(P[1])}$, and $${point(P[2])}$.`,
        answer: number(S(answer)),
        steps: steps(
          'Move one corner to the origin', raw`Subtract $${point(P[0])}$ from the other two points. This slides the triangle and doesn't change its area. $$\begin{aligned} (${c} - ${par(a)},\ ${d} - ${par(b)}) &= (${c - a}, ${d - b}) \\ (${e} - ${par(a)},\ ${f} - ${par(b)}) &= (${e - a}, ${f - b}) \end{aligned}$$`,
          'Use a determinant', raw`The area is half the absolute value of this determinant: $$\begin{vmatrix} ${c - a} & ${d - b} \\ ${e - a} & ${f - b} \end{vmatrix} = ${par(c - a)}(${f - b}) - ${par(d - b)}(${e - a}) = ${twice}$$`,
          'Take half', raw`$$\tfrac12 \cdot ${Math.abs(twice)} = ${T(answer)}$$`,
        ),
      };
    },
    '4d'(nums, r) {
      const { x, y } = nums;
      const [a, b, c, d, e, f] = nums.counts;
      if (x === y || a * d === b * c || a * f === b * e || c * f === d * e || a === c || b === d || e + f < 4 || a + b < 3 || c + d < 3) return null;
      const [one, two, answer] = [a * x + b * y, c * x + d * y, e * x + f * y];
      const [thing, other, one1, other1] = r.pick([['hot dogs', 'lemonades', 'hot dog', 'lemonade'], ['tacos', 'smoothies', 'taco', 'smoothie'], ['sandwiches', 'cookies', 'sandwich', 'cookie'], ['slices of pizza', 'sodas', 'slice of pizza', 'soda']]);
      const said = (n, m) => `${n} ${n === 1 ? one1 : thing} and ${m} ${m === 1 ? other1 : other}`;
      const name = r.pick(NAMES);
      const k = lcm(a, c);
      const [m, n] = [k / a, -k / c];
      return {
        given: { a, b, c, d, one, two, e, f },
        text: raw`At a ball game, ${name} bought ${said(a, b)} for ${usd(one)}. At the next game, at the same prices, ${name} bought ${said(c, d)} for ${usd(two)}. What would ${said(e, f)} cost?`,
        answer: number(String(answer), { units: ['dollars'] }),
        steps: steps(
          'Write two equations', raw`Let $x$ be the price of one ${one1} and $y$ the price of one ${other1}. $$\begin{aligned} ${terms([a, 'x'], [b, 'y'])} &= ${one} \\ ${terms([c, 'x'], [d, 'y'])} &= ${two} \end{aligned}$$`,
          'Eliminate x', raw`Multiply the first equation by ${m} and the second by $${n}$, then add: $$${terms([m * b + n * d, 'y'])} = ${m * one + n * two}$$ $$y = ${y}$$`,
          'Find x', raw`$$${times(a, 'x')} + ${b * y} = ${one}$$ $$x = ${x}$$`,
          'Answer the question', raw`$$${e}(${x}) + ${f}(${y}) = ${answer}$$ The cost is ${usd(answer)}.`,
        ),
      };
    },
    '5a'(nums, r) {
      const [a, b, c, d, e, f] = nums.parts;
      const { s, t } = nums;
      // | x a b ; c d x ; e f x | = (d - f)x² + a(e - c)x + b(cf - de)
      const lead = d - f;
      const mid = a * (e - c);
      const end = b * (c * f - d * e);
      const { l } = nums;
      const { k } = nums;
      const side = lead * (s + t) + mid; // gl
      const last = end - lead * s * t; // the right side is glx + last, and last is -hk
      if (lead < 1 || !mid || s === t || !side || side % l || !last || last % k || Math.abs(last / k) > 12 || Math.abs(side / l) > 20 || Math.abs(side / l) === 1) return null;
      const h = -last / k;
      const roots = [s, t];
      return {
        given: { a, b, c, d, e, f, g: side / l, h, k, l },
        text: raw`Solve for $x$. Give both values. $$\begin{vmatrix} x & ${a} & ${b} \\ ${c} & ${d} & x \\ ${e} & ${f} & x \end{vmatrix} = \begin{vmatrix} ${side / l}x & ${h} \\ ${k} & ${l} \end{vmatrix}$$`,
        answer: values(S(s), S(t)),
        steps: steps(
          'Expand the left side along the top row', raw`The signs go plus, minus, plus. $$x(${terms([d, 'x'], [-f, 'x'])}) - ${par(a)}(${terms([c, 'x'], [-e, 'x'])}) + ${par(b)}(${c * f}${plus(-d * e)})$$ $$= ${poly([lead, mid, end])}$$`,
          'Find the right side', raw`$$${side / l}x(${l}) - ${par(h)}(${k}) = ${poly([side, last])}$$`,
          'Solve', raw`Put everything on one side: $$${poly([lead, -lead * (s + t), lead * s * t])} = 0$$ ${lead > 1 ? raw`$$${poly([1, -(s + t), s * t])} = 0$$ ` : ''}$$${roots.map((x) => factor(x)).join('')} = 0$$ $$x = ${s} \quad\text{or}\quad x = ${t}$$`,
          'Check one of them', raw`At $x = ${s}$ the left side is $${lead * s * s + mid * s + end}$ and the right side is $${side * s + last}$.`,
        ),
      };
    },
    '5b'(nums, r) {
      const { A } = nums;
      const { X } = nums;
      const { C } = nums;
      const { k } = nums;
      const M = [A[0] * X[0] + A[1] * X[2], A[0] * X[1] + A[1] * X[3], A[2] * X[0] + A[3] * X[2], A[2] * X[1] + A[3] * X[3]];
      const B = M.map((m, i) => k * C[i] - m);
      if (Math.abs(det2(A)) < 2 || !det2(X) || Math.max(...B.map(Math.abs)) > 12 || C.filter((n) => !n).length > 1 || B.filter((n) => !n).length > 1) return null;
      return {
        given: { A, B, C, k },
        text: raw`Find the determinant of the matrix $X$, if $$${show2(A)} X + ${show2(B)} = ${k} ${show2(C)}$$`,
        answer: number(S(det2(X))),
        steps: steps(
          'Get X with its matrix on one side', raw`Multiply the right side by ${k}, then subtract the matrix that is added: $$${show2(A)} X = ${show2(C.map((n) => n * k))} - ${show2(B)}$$ $$= ${show2(M)}$$`,
          'Take determinants', raw`The determinant of a product is the product of the determinants, so you don't need $X$ itself. $$\begin{aligned} (${A[0]})(${A[3]}) - (${A[1]})(${A[2]}) &= ${det2(A)} \\ (${M[0]})(${M[3]}) - (${M[1]})(${M[2]}) &= ${det2(M)} \end{aligned}$$`,
          'Divide', raw`$$${par(det2(A))} \cdot \det X = ${det2(M)}$$ $$\det X = ${det2(X)}$$`,
        ),
      };
    },
    '5c'(nums, r) {
      const g = nums;
      const { xs } = nums;
      const f = (x) => g.a * x * x + g.b * x + g.c;
      const ys = xs.map(f);
      if (!g.b || Math.max(...ys.map(Math.abs)) > 40) return null;
      const row = (x, i) => raw`${terms([x * x, 'a'], [x, 'b'], [1, 'c'])} &= ${ys[i]}`;
      // Taking the first equation from the others leaves (x² - x₀²)a + (x - x₀)b.
      const two = [1, 2].map((i) => [xs[i] ** 2 - xs[0] ** 2, xs[i] - xs[0], ys[i] - ys[0]]);
      const k = two[0][1];
      const [u, v] = [two[1][1], -k];
      const lead = u * two[0][0] + v * two[1][0];
      return {
        given: { xs, ys },
        text: raw`If the graph of the quadratic function $f(x) = ax^2 + bx + c$ contains the points ${listed(xs.map((x, i) => `$(${x}, ${ys[i]})$`))}, find the ordered triple $(a, b, c)$ of the function.`,
        answer: pair(S(g.a), S(g.b), S(g.c)),
        steps: steps(
          'Put in each point', raw`$$\begin{aligned} ${xs.map(row).join(raw` \\ `)} \end{aligned}$$`,
          'Take away c', raw`Subtract the first equation from each of the others: $$\begin{aligned} ${two.map(([m, n, p]) => `${terms([m, 'a'], [n, 'b'])} &= ${p}`).join(raw` \\ `)} \end{aligned}$$`,
          'Find a', two[0][0] === 0 || two[1][0] === 0
            ? raw`One of these has only $b$ in it, so you can solve it right away: $b = ${g.b}$. Put that in the other one to get $a = ${g.a}$.`
            : raw`Multiply the first of these by $${u}$ and the second by $${v}$, then add. The $b$ parts cancel: $$${terms([lead, 'a'])} = ${u * two[0][2] + v * two[1][2]}$$ $$a = ${g.a}$$`,
          'Find b and c', raw`Now you know $a$, and $b = ${g.b}$ from either equation. Then use the first point to get $c = ${g.c}$. $$(a, b, c) = (${g.a}, ${g.b}, ${g.c})$$`,
          'Check the last point', raw`$$f(${xs[2]}) = ${g.a}(${xs[2]})^2${plus(g.b)}(${xs[2]})${plus(g.c)} = ${ys[2]}$$`,
        ),
      };
    },
    '5d'(nums, r) {
      const M = [0, 1, 2].map((i) => nums.parts.slice(3 * i, 3 * i + 3));
      const v = nums.answers;
      const i = M.findIndex((row) => Math.abs(row[1]) === 1); // this one gives y easily
      if (i < 0) return null;
      const right = M.map((row) => sum(row.map((n, k) => n * v[k])));
      const e = M[i][1];
      // y = e(right - ax - cz)
      const Y = [e * right[i], -e * M[i][0], -e * M[i][2]];
      const rest = [0, 1, 2].filter((n) => n !== i).map((n) => [M[n][0] + M[n][1] * Y[1], M[n][2] + M[n][1] * Y[2], right[n] - M[n][1] * Y[0]]);
      const [[a, b, m], [c, d, n]] = rest;
      const det = a * d - b * c;
      if (!det || !a || !c || !b || !d || M.filter((row) => row[0] < 0).length > 1 || Math.abs(det) > 300 || Math.max(...rest.flat().map(Math.abs)) > 60) return null;
      const line = (row, total) => `${terms([row[0], 'x'], [row[1], 'y'], [row[2], 'z'])} &= ${total}`;
      const which = ['first', 'second', 'third'][i];
      return {
        given: { M, right },
        text: raw`Find the ordered triple $(x, y, z)$ such that $$\begin{aligned} ${M.map((row, n2) => line(row, right[n2])).join(raw` \\ `)} \end{aligned}$$`,
        answer: pair(S(v[0]), S(v[1]), S(v[2])),
        steps: steps(
          'Solve one equation for y', raw`The ${which} equation is the easiest: $$y = ${terms([Y[0], ''], [Y[1], 'x'], [Y[2], 'z'])}$$`,
          'Put that in the other two', raw`Replace $y$ and combine like terms: $$\begin{aligned} ${terms([a, 'x'], [b, 'z'])} &= ${m} \\ ${terms([c, 'x'], [d, 'z'])} &= ${n} \end{aligned}$$`,
          'Find x and z', raw`Multiply the first of these by $${d}$ and the second by $${-b}$, then add. The $z$ parts cancel: $$${terms([det, 'x'])} = ${d * m - b * n}$$ $$x = ${v[0]}$$ Put $x$ back in to get $z = ${v[2]}$.`,
          'Find y', raw`$$y = ${v[1]}$$ The ordered triple is $(${v.join(', ')})$.`,
          'Check', raw`Put them in the first equation: $$${par(M[0][0])}(${v[0]})${plus(M[0][1])}(${v[1]})${plus(M[0][2])}(${v[2]}) = ${right[0]}$$`,
        ),
      };
    },
    '3e'(nums) {
      const { k, A, B } = nums;
      const rows = [0, 1, 2].map((i) => B.slice(3 * i, 3 * i + 3));
      const [[a, b, c], [d, e, f], [g, h, i]] = rows;
      const [x, y, z] = [e * i - f * h, d * i - f * g, d * h - e * g];
      const [one, two] = [det2(A), a * x - b * y + c * z];
      const answer = k * one - two;
      if (!one || !two || Math.abs(answer) > 150 || B.filter((n) => !n).length > 1 || B.filter((n) => n < 0).length > 3) return null;
      return {
        given: { k, A, rows },
        text: raw`Evaluate the following: $$${k}\begin{vmatrix} ${A[0]} & ${A[1]} \\ ${A[2]} & ${A[3]} \end{vmatrix} - \begin{vmatrix} ${rows.map((row) => row.join(' & ')).join(raw` \\ `)} \end{vmatrix}$$`,
        answer: number(S(answer)),
        steps: steps(
          'Find the small determinant', raw`$$${A[0]}(${A[3]}) - ${A[1]}(${A[2]}) = ${one}$$ Times ${k}, that is $${k * one}$.`,
          'Find the big determinant', raw`Expand along the top row. The signs go plus, minus, plus. $$${par(a)}(${x}) - ${par(b)}(${y}) + ${par(c)}(${z}) = ${two}$$ The numbers in parentheses are what is left when you cross out a row and a column: $${e}(${i}) - ${par(f)}(${h}) = ${x}$, $${d}(${i}) - ${par(f)}(${g}) = ${y}$ and $${d}(${h}) - ${par(e)}(${g}) = ${z}$.`,
          'Subtract', raw`$$${k * one} - ${par(two)} = ${answer}$$`,
        ),
      };
    },
    '3f'(nums) {
      const { a, b, x, y } = nums;
      const [m, n] = [a * x - y, x + b * y];
      if (x === y) return null;
      return {
        given: { a, b, m, n },
        text: raw`Find the ordered pair $(x, y)$ such that $$\begin{bmatrix} ${times(a, 'x')} - y & x + ${times(b, 'y')} \end{bmatrix} = \begin{bmatrix} ${m} & ${n} \end{bmatrix}$$`,
        answer: pair(S(x), S(y)),
        steps: steps(
          'Match the entries', raw`Two matrices are equal when each entry matches. That gives two equations: $$\begin{aligned} ${times(a, 'x')} - y &= ${m} \\ x + ${times(b, 'y')} &= ${n} \end{aligned}$$`,
          'Eliminate y', raw`${b === 1 ? 'Add the two equations' : `Multiply the first one by ${b}, then add the second`}: $$${times(a * b + 1, 'x')} = ${b * m + n}$$ $$x = ${x}$$`,
          'Find y', raw`$$${a === 1 ? '' : `${a}`}${a === 1 ? x : `(${x})`} - y = ${m}$$ $$y = ${y}$$`,
          'Check in the other equation', raw`$$${x} + ${b}(${y}) = ${n}$$ The ordered pair is $(${x}, ${y})$.`,
        ),
      };
    },
    '4e'(nums) {
      const { w, x, y, z } = nums;
      const [one, two, three] = [w + x, x + y, y + z];
      const answer = w + z;
      if (new Set([w, x, y, z]).size < 4 || new Set([one, two, three]).size < 3) return null;
      return {
        given: { one, two, three },
        text: raw`If $w + x = ${one}$, $x + y = ${two}$ and $y + z = ${three}$, find the value of $w + z$.`,
        answer: number(S(answer)),
        steps: steps(
          'Look at what is asked', raw`There are four letters and only three equations, so you can't find each letter. But you only need $w + z$.`,
          'Add two and subtract one', raw`Add the first and last equations, and subtract the middle one. Then $x$ and $y$ cancel: $$(w + x) + (y + z) - (x + y) = w + z$$`,
          'Use the numbers', raw`$$${one} + ${par(three)} - ${par(two)} = ${answer}$$`,
        ),
      };
    },
    '4f'(nums) {
      const { D, p, m, s, t, swap } = nums;
      const row = (i, k = 1) => ['a', 'b', 'c'].map((l) => [k, `${l}_${i}`]);
      const mix = (one, two) => one.map((part, j) => terms(part, ...(two ? [two[j]] : []))).join(' & ');
      const made = [mix(row(1), row(3, p)), mix(row(2, m)), mix(row(3, s), row(2, t))];
      if (swap) [made[0], made[1]] = [made[1], made[0]];
      const answer = D * m * s * (swap ? -1 : 1);
      const grid2 = (rows) => raw`\begin{vmatrix} ${rows.join(raw` \\ `)} \end{vmatrix}`;
      return {
        given: nums,
        text: raw`If $$${grid2([1, 2, 3].map((i) => mix(row(i))))} = ${D}$$ find $$${grid2(made)}$$`,
        answer: number(S(answer)),
        steps: steps(
          'Know the three rules', raw`Adding a multiple of one row to another changes nothing. Multiplying a row by a number multiplies the determinant by that number. Trading two rows changes the sign.`,
          'Look at the row with only 2s', raw`Every entry in it is ${m} times the old second row. So the determinant is multiplied by ${m}.`,
          'Look at the last row', raw`It is ${s} times the old third row${t ? ', plus a multiple of the second row, which changes nothing' : ''}. So multiply by ${s}.`,
          'Look at the row with the a₁', raw`It is the old first row plus a multiple of the third row. That changes nothing.${swap ? ' But the first two rows have traded places, so the sign changes.' : ''}`,
          'Multiply', raw`$$${swap ? '-' : ''}${m} \cdot ${s} \cdot ${D} = ${answer}$$`,
        ),
      };
    },
    '4g'(nums) {
      const A = [0, 1, 2].map((i) => nums.A.slice(3 * i, 3 * i + 3));
      const B = [0, 1, 2].map((i) => nums.B.slice(2 * i, 2 * i + 2));
      if ([...nums.A, ...nums.B].filter((n) => !n).length > 1) return null;
      const columns = [0, 1, 2].map((j) => sum(A.map((row) => row[j])));
      const rows = B.map(sum);
      const C = A.map((row) => [0, 1].map((j) => sum(row.map((n, k) => n * B[k][j]))));
      const answer = sum(C.flat());
      return {
        given: { A, B },
        text: raw`Find the sum of the entries in the product $AB$, if $$A = ${grid(A)}, \; B = ${grid(B)}$$`,
        answer: number(S(answer)),
        steps: steps(
          'Multiply the matrices', raw`Each entry is a row of $A$ times a column of $B$. For example, the top left one is $$${A[0].map((n, k) => `${par(n)}(${B[k][0]})`).join(' + ')} = ${C[0][0]}$$ All of them: $$AB = ${grid(C)}$$`,
          'Add the entries', raw`$$${C.flat().map((n, i) => (i ? plus(n) : `${n}`)).join('')} = ${answer}$$`,
          'Check with a shortcut', raw`Add each column of $A$ to get $${columns.join('$, $')}$. Add each row of $B$ to get $${rows.join('$, $')}$. Multiply in pairs and add: $$${columns.map((n, k) => `${par(n)}(${rows[k]})`).join(' + ')} = ${answer}$$ This is faster, and it always works.`,
        ),
      };
    },
    '5e'(nums) {
      const { top, rest } = nums;
      // The first row is p 0 0 s, so only two small determinants are needed.
      const [p, s] = top;
      const rows = [[p, 0, 0, s], ...[0, 1, 2].map((i) => rest.slice(4 * i, 4 * i + 4))];
      const below = rows.slice(1);
      const small = (skip) => below.map((row) => row.filter((_, j) => j !== skip));
      const det3 = ([[a, b, c], [d, e, f], [g, h, i]]) => a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
      const [m1, m2] = [small(0), small(3)];
      const [one, two] = [det3(m1), det3(m2)];
      const answer = p * one - s * two;
      const zeros = rest.filter((n) => !n).length;
      if (!one || !two || zeros < 3 || zeros > 5 || below.some((row) => row.filter((n) => !n).length > 2) || Math.abs(answer) > 200) return null;
      const bars = (m) => raw`\begin{vmatrix} ${m.map((row) => row.join(' & ')).join(raw` \\ `)} \end{vmatrix}`;
      const work = ([[a, b, c], [d, e, f], [g, h, i]], value) => raw`$$${par(a)}(${e * i - f * h}) - ${par(b)}(${d * i - f * g}) + ${par(c)}(${d * h - e * g}) = ${value}$$`;
      return {
        given: { rows },
        text: raw`Evaluate: $$${bars(rows)}$$`,
        answer: number(S(answer)),
        steps: steps(
          'Use the row with the most zeros', raw`Expand along the top row. The signs go plus, minus, plus, minus, and the two zeros drop out: $$${par(p)}${bars(m1)} - ${par(s)}${bars(m2)}$$`,
          'Find the first small one', raw`Expand along its top row: ${work(m1, one)}`,
          'Find the second small one', work(m2, two),
          'Put them together', raw`$$${par(p)}(${one}) - ${par(s)}(${two}) = ${answer}$$`,
        ),
      };
    },
  },

  'number-theory': {
    '3a'(nums, r) {
      const g = nums;
      const digits = g.n.toString(g.b);
      if (digits.length < 3 || digits.length > 7) return null;
      return {
        given: g,
        text: raw`Change ${g.n} into a base ${g.b} number.`,
        answer: number(digits, { units: baseUnits(g.b) }),
        steps: steps(
          `Divide by ${g.b} again and again`, raw`Write down each remainder. $$\begin{aligned} ${divisions(g.n, g.b)} \end{aligned}$$`,
          'Read the remainders from the bottom up', raw`$$${g.n} = ${digits}_${g.b}$$`,
          'Check', raw`$$${places(digits, g.b)} = ${g.n}$$`,
        ),
      };
    },
    '3b'(nums, r) {
      const g = nums;
      if (gcd(g.m, g.n) > 1 || g.k >= g.n || g.m === g.n) return null;
      const answer = range(1, g.n).map((i) => g.m * i).find((v) => v % g.n === g.k);
      if (answer / g.m < 3) return null;
      const list = range(1, answer / g.m).map((i) => g.m * i);
      const words = ['one', 'two', 'three', 'four'][g.k - 1];
      return {
        given: g,
        text: raw`What is the smallest positive integer that is a multiple of ${g.m} and ${words} more than a multiple of ${g.n}?`,
        answer: number(S(answer)),
        steps: steps(
          `List the multiples of ${g.m}`, raw`Divide each one by ${g.n} and watch for a remainder of ${g.k}. $$\begin{array}{c|c} \text{multiple} & \text{remainder} \\ \hline ${list.map((v) => `${v} & ${v % g.n}`).join(raw` \\ `)} \end{array}$$`,
          'Stop at the first one that works', raw`$$${answer} = ${g.m} \cdot ${answer / g.m} = ${g.n} \cdot ${Math.floor(answer / g.n)} + ${g.k}$$ The answer is **${answer}**.`,
        ),
      };
    },
    '3c'(nums, r) {
      const g = nums;
      const list = g.parts.slice(0, g.ask ? 3 : 2).map((n) => n * g.k).sort(byNumber);
      const common = list.reduce(gcd);
      const least = list.reduce(lcm);
      if (Math.min(...list) < 12 || (g.ask ? common < 6 || common === list[0] : least > 3000 || least === list[1] || common === 1)) return null;
      const power = (p, e) => (e > 1 ? `${p}^${e}` : `${p}`);
      const count = (n, p) => { let e = 0; while (n % p === 0) { n /= p; e += 1; } return e; };
      const primes = range(2, Math.max(...list)).filter((p) => isPrime(p) && list.some((n) => n % p === 0));
      const split = (n) => primes.filter((p) => n % p === 0).map((p) => power(p, count(n, p))).join(raw` \cdot `);
      const answer = g.ask ? common : least;
      return {
        given: { list, ask: g.ask },
        text: g.ask ? raw`Find the GCF of the following numbers: ${list.join(', ')}` : raw`Find the LCM of ${listed(list)}.`,
        answer: number(S(answer)),
        steps: steps(
          'Factor each number into primes', raw`$$\begin{aligned} ${list.map((n) => `${n} &= ${split(n)}`).join(raw` \\ `)} \end{aligned}$$`,
          g.ask ? 'Take the lowest power they all share' : 'Take the highest power of each prime', raw`$$${split(answer) === String(answer) ? answer : `${split(answer)} = ${answer}`}$$`,
          'Check', g.ask ? raw`Divide each number by ${answer}: ${listed(list.map((n) => n / answer))}. No number bigger than 1 goes into all of these.`
            : raw`$${least} = ${list[0]} \cdot ${least / list[0]}$ and $${least} = ${list[1]} \cdot ${least / list[1]}$.`,
        ),
      };
    },
    '3d'(nums, r) {
      const g = nums;
      const high = g.low + g.wide;
      const all = range(g.low + 1, high - 1);
      const primes = all.filter(isPrime);
      if (primes.length < 3 || primes.length > 6 || isPrime(g.low) || isPrime(high)) return null;
      const maybe = all.filter((n) => n % 2 && n % 3 && n % 5);
      const not = maybe.filter((n) => !isPrime(n));
      const small = (n) => range(2, n).find((d) => n % d === 0);
      return {
        given: { low: g.low, high },
        text: raw`Find the sum of all prime numbers between ${g.low} and ${high}.`,
        answer: number(S(sum(primes))),
        steps: steps(
          'Cross out the easy ones', raw`Skip the even numbers, the ones that end in 5, and the ones whose digits add to a multiple of 3. That leaves ${listed(maybe)}.`,
          'Check what is left', not.length ? raw`Try 7, 11 and 13. ${not.map((n) => raw`$${n} = ${small(n)} \cdot ${n / small(n)}$`).join(', ')}. The rest are prime.` : raw`Try 7, 11 and 13. None of them divide evenly, so all of these are prime.`,
          'Add the primes', raw`$$${primes.join(' + ')} = ${sum(primes)}$$`,
        ),
      };
    },
    '4a'(nums, r) {
      const { a, b } = nums;
      const g = nums;
      if (gcd(a, b) > 1) return null;
      const lowest = g.gcf * a * b;
      const total = g.gcf * lowest;
      const [known, wanted] = g.ask ? [lowest, g.gcf] : [g.gcf, lowest];
      const names = ['greatest common factor', 'least common multiple'];
      const [have, want] = g.ask ? [names[1], names[0]] : names;
      return {
        given: { total, known },
        text: raw`The product of two positive integers is ${commas(total)}. If the ${have} of the two integers is ${commas(known)}, what is the ${want} of the two integers?`,
        answer: number(S(wanted)),
        steps: steps(
          'Use the rule', raw`For any two positive integers, GCF times LCM equals the product of the two integers.`,
          'Divide', raw`$$${total} \div ${known} = ${wanted}$$ The ${want} is **${commas(wanted)}**.`,
          'Check with two integers that fit', raw`${commas(g.gcf * a)} and ${commas(g.gcf * b)} have a GCF of ${g.gcf}, an LCM of ${commas(lowest)}, and a product of ${commas(total)}.`,
        ),
      };
    },
    '4b'(nums, r) {
      const g = nums;
      const { x, y } = g;
      if (Math.min(x, y) <= g.b ** 2 || Math.max(x, y) >= g.b ** 4) return null;
      const [one, two, bits] = [x.toString(g.b), y.toString(g.b), g.m.toString(2)];
      const total = x + y;
      if (x === y || total % g.m === 0) return null;
      return {
        given: { one, two, bits, b: g.b },
        text: raw`Find the remainder in base 10 for $$(${one}_${g.b} + ${two}_${g.b}) \div ${bits}_2$$`,
        answer: number(S(total % g.m)),
        steps: steps(
          'Change each number to base 10', raw`$$\begin{aligned} ${one}_${g.b} &= ${places(one, g.b)} = ${x} \\ ${two}_${g.b} &= ${places(two, g.b)} = ${y} \\ ${bits}_2 &= ${places(bits, 2)} = ${g.m} \end{aligned}$$`,
          'Add, then divide', raw`$$${x} + ${y} = ${total}$$ $$${total} = ${g.m} \cdot ${Math.floor(total / g.m)} + ${total % g.m}$$ The remainder is **${total % g.m}**.`,
        ),
      };
    },
    '4c'(nums, r) {
      const g = nums;
      const [a, b] = [Math.floor(g.low / g.k), Math.floor(g.high / g.k)];
      if (g.low % g.k === 0 || g.high % g.k === 0) return null;
      return {
        given: g,
        text: raw`How many multiples of ${g.k} are there between ${commas(g.low)} and ${commas(g.high)}?`,
        answer: number(S(b - a)),
        steps: steps(
          `Count the multiples up to ${commas(g.high)}`, raw`$${g.high} \div ${g.k}$ is ${b} and some left over, so there are ${b} multiples.`,
          `Count the ones up to ${commas(g.low)}`, raw`$${g.low} \div ${g.k}$ is ${a} and some left over, so ${a} of them are too small.`,
          'Subtract', raw`$$${b} - ${a} = ${b - a}$$ The first one is $${g.k} \cdot ${a + 1} = ${g.k * (a + 1)}$ and the last one is $${g.k} \cdot ${b} = ${g.k * b}$.`,
        ),
      };
    },
    '4d'(nums, r) {
      const g = nums;
      const pairs = range(1, Math.floor(Math.sqrt(g.rest))).filter((d) => g.rest % d === 0 && gcd(d, g.rest / d) === 1).map((d) => [d, g.rest / d]);
      if (pairs.length < 2) return null;
      const sums = pairs.map(([a, b]) => g.gcf * (a + b));
      const best = Math.min(...sums);
      const [a, b] = pairs[sums.indexOf(best)];
      const answer = g.ask ? g.gcf * (b - a) : best;
      const low = g.gcf * g.rest;
      return {
        given: { gcf: g.gcf, low, ask: g.ask },
        text: raw`The GCF of $x$ and $y$ is ${g.gcf}. The LCM of $x$ and $y$ is ${commas(low)}. Find the smallest ${g.ask ? 'possible positive difference between' : 'value of the sum of'} $x$ and $y$.`,
        answer: number(S(answer)),
        steps: steps(
          'Take out the GCF', raw`Write $x = ${g.gcf}a$ and $y = ${g.gcf}b$, where $a$ and $b$ have no common factor. The LCM is $${g.gcf}ab$, so $$ab = ${low} \div ${g.gcf} = ${g.rest}$$`,
          'List the pairs', raw`These multiply to ${g.rest} and have no common factor: ${listed(pairs.map(([m, n]) => `${m} and ${n}`).map((t) => `(${t})`), 'and')}.`,
          'Pick the closest pair', raw`The ${g.ask ? 'difference' : 'sum'} is smallest when the two numbers are closest together: ${a} and ${b}. So the numbers are $${g.gcf} \cdot ${a} = ${g.gcf * a}$ and $${g.gcf} \cdot ${b} = ${g.gcf * b}$. $$${g.ask ? `${g.gcf * b} - ${g.gcf * a}` : `${g.gcf * a} + ${g.gcf * b}`} = ${answer}$$`,
        ),
      };
    },
    '5a'(nums, r) {
      const g = nums;
      const cycle = (x) => range(1, 4).map((k) => (x % 10) ** k % 10);
      const last = (x, k) => cycle(x)[(k - 1) % 4];
      const [u, v] = [last(g.a, g.m), last(g.b, g.n)];
      if (g.a % 10 === g.b % 10 || ![g.a, g.b].every((x) => new Set(cycle(x)).size === 4)) return null;
      const result = g.op === '+' ? u + v : u * v;
      const spot = (x, k) => raw`${k} \div 4 \text{ leaves } ${k % 4}`;
      const why = (k) => (k % 4 ? `the ${nth(k % 4)} number in its list` : 'the last number in its list');
      return {
        given: g,
        text: raw`Find the remainder when $${g.a}^{${g.m}} ${g.op} ${g.b}^{${g.n}}$ is divided by 10.`,
        answer: number(S(result % 10)),
        steps: steps(
          'Look only at units digits', raw`Dividing by 10 leaves the units digit. The powers of ${g.a % 10} end in ${listed(cycle(g.a))}, and repeat. The powers of ${g.b % 10} end in ${listed(cycle(g.b))}, and repeat.`,
          'Divide each exponent by 4', raw`$${spot(g.a, g.m)}$, so $${g.a}^{${g.m}}$ ends in ${u}, ${why(g.m)}. $${spot(g.b, g.n)}$, so $${g.b}^{${g.n}}$ ends in ${v}, ${why(g.n)}.`,
          g.op === '+' ? 'Add' : 'Multiply', raw`$${u} ${g.op} ${v} = ${result}$, which ends in **${result % 10}**.`,
        ),
      };
    },
    '5b'(nums, r) {
      const list = nums.divisors.toSorted(byNumber);
      const g = { ...nums, list };
      const all = list.reduce(lcm);
      if (list[0] <= g.short || all > 500 || all < 30 || list.some((n) => all === n)) return null;
      const found = range(1, g.count).map((k) => all * k - g.short);
      const less = ['', '1 less', '2 less', '3 less'][g.short];
      return {
        given: g,
        text: raw`Find the sum of the ${g.count} smallest positive integers such that when each is divided by ${list[0]} the remainder will be ${list[0] - g.short}, when each is divided by ${list[1]} the remainder will be ${list[1] - g.short}, and when each is divided by ${list[2]} the remainder will be ${list[2] - g.short}.`,
        answer: number(S(sum(found))),
        steps: steps(
          'Find the pattern', raw`Each remainder is ${less} than the number you divide by. So if you add ${g.short} to the integer, it divides evenly by ${listed(list)}.`,
          'Find the least common multiple', raw`The LCM of ${listed(list)} is ${all}. So each integer is ${less} than a multiple of ${all}.`,
          'Add the smallest ones', raw`$$${found.join(' + ')} = ${sum(found)}$$`,
        ),
      };
    },
    '5c'(nums, r) {
      const g = nums;
      const three = g.pages - 99;
      const digits = 9 + 180 + 3 * three;
      return {
        given: { digits },
        text: raw`A printer used ${commas(digits)} digits to number the pages of a book, starting with page 1. How many pages does the book have?`,
        answer: number(S(g.pages), { units: ['pages'] }),
        steps: steps(
          'Count the short page numbers', raw`Pages 1 to 9 use 9 digits. Pages 10 to 99 are 90 pages with 2 digits each, so they use 180 digits. $$9 + 180 = 189$$`,
          'See what is left', raw`$$${digits} - 189 = ${digits - 189}$$`,
          'Count the 3-digit pages', raw`$$${digits - 189} \div 3 = ${three}$$`,
          'Add the first 99 pages', raw`$$99 + ${three} = ${g.pages}$$`,
        ),
      };
    },
    '5d'(nums, r) {
      const list = nums.parts.map((n, i) => n * nums.tens[i]);
      const total = product(list);
      const count = (n, p) => { let e = 0; while (n % p === 0) { n /= p; e += 1; } return e; };
      const primes = range(2, 31).filter((p) => isPrime(p) && total % p === 0);
      const powers = primes.map((p) => count(total, p));
      if (Math.max(...list) > 180 || Math.min(...list) < 12 || new Set(list).size < 3 || primes.length > 4) return null;
      const write = (n) => primes.filter((p) => n % p === 0).map((p) => (count(n, p) > 1 ? `${p}^${count(n, p)}` : p)).join(raw` \cdot `);
      return {
        given: { list },
        text: raw`How many whole number divisors does the number $A$ have, if $A = ${list.map((n) => `(${n})`).join('')}$?`,
        answer: number(S(product(powers.map((e) => e + 1)))),
        steps: steps(
          'Factor each number into primes', raw`Don't multiply it out. $$\begin{aligned} ${list.map((n) => `${n} &= ${write(n)}`).join(raw` \\ `)} \end{aligned}$$`,
          'Put the primes together', raw`Add the exponents for each prime: $$A = ${primes.map((p, i) => (powers[i] > 1 ? `${p}^{${powers[i]}}` : p)).join(raw` \cdot `)}$$`,
          'Count the divisors', raw`A divisor can use each prime from 0 times up to its exponent, so each exponent gives one more choice than itself. Multiply the choices: $$${powers.map((e) => `(${e} + 1)`).join('')} = ${product(powers.map((e) => e + 1))}$$`,
        ),
      };
    },
    '3e'(nums) {
      const { a, b, hour, minute, count } = nums;
      const every = lcm(a, b);
      const wait = every * (count - 1);
      const end = hour * 60 + minute + wait;
      if (a >= b || b % a === 0 || gcd(a, b) < 2 || wait > 420 || end >= 24 * 60) return null;
      const clock = (m) => `${Math.floor(m / 60 - 1) % 12 + 1}:${String(m % 60).padStart(2, '0')}`;
      const half = (m) => (Math.floor(m / 60) % 24 < 12 ? 'a.m.' : 'p.m.');
      const [thing, one, two] = nums.thing === 'bells' ? ['bell', 'rings', 'ring'] : nums.thing === 'lights' ? ['light', 'flashes', 'flash'] : ['bus', 'leaves', 'leave'];
      const [hours, minutes] = [Math.floor(wait / 60), wait % 60];
      const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
      return {
        given: { a, b, start: hour * 60 + minute, count },
        text: raw`A red ${thing} ${one} every ${a} minutes and a blue ${thing} ${one} every ${b} minutes. If both ${two} together for the first time at ${clock(hour * 60 + minute)} ${half(hour * 60)}, when is the ${['', '', 'second', 'third', 'fourth', 'fifth'][count]} time that they will ${two} together?`,
        answer: { type: 'time', value: `${clock(end)} ${half(end) === 'a.m.' ? 'AM' : 'PM'}` },
        steps: steps(
          'Find how often they match', raw`They match every time the minutes are a multiple of both. The LCM of ${a} and ${b} is ${every}, so they match every ${every} minutes.`,
          'Count the waits', raw`The first time is already at ${clock(hour * 60 + minute)}. So there ${count === 2 ? 'is 1 wait' : `are ${count - 1} waits, not ${count}`}: $$${count - 1} \cdot ${every} = ${wait}$$ That is ${[hours && many(hours, 'hour'), minutes && many(minutes, 'minute')].filter(Boolean).join(' and ')}.`,
          'Add to the time', raw`${many(wait, 'minute')} after ${clock(hour * 60 + minute)} ${half(hour * 60)} is **${clock(end)} ${half(end)}**`,
        ),
      };
    },
    '3f'(nums) {
      const { N } = nums;
      const all = range(1, N).filter((d) => N % d === 0);
      const pairs = all.filter((d) => d * d <= N);
      if (all.length < 6 || all.length > 16) return null;
      const square = pairs.at(-1) ** 2 === N;
      return {
        given: nums,
        text: raw`How many positive integers divide ${N} with a remainder of 0?`,
        answer: number(S(all.length)),
        steps: steps(
          'List them in pairs', raw`Start at 1 and find what each one multiplies with. Stop when the pairs start to repeat. $$\begin{array}{r|l} ${pairs.map((d) => `${d} & ${N / d}`).join(raw` \\ `)} \end{array}$$`,
          'Count', square ? raw`There are ${pairs.length} rows. The last one is ${pairs.at(-1)} times itself, so it counts once: $$2 \cdot ${pairs.length} - 1 = ${all.length}$$` : raw`There are ${pairs.length} pairs: $$2 \cdot ${pairs.length} = ${all.length}$$`,
        ),
      };
    },
    '4e'(nums) {
      const { N } = nums;
      const yes = range(2, 9).filter((d) => N % d === 0);
      const digits = [...String(N)].map(Number);
      if (yes.length < 4 || yes.length > 7) return null;
      const last = (k) => N % 10 ** k;
      const why = {
        2: `The last digit is ${last(1)}.`, 3: `The digits add to ${sum(digits)}.`, 4: `The last two digits are ${String(last(2)).padStart(2, '0')}.`,
        5: `The last digit is ${last(1)}.`, 6: 'It needs to pass for 2 and for 3.', 7: `Divide: the remainder is ${N % 7}.`,
        8: `The last three digits are ${String(last(3)).padStart(3, '0')}, and the remainder is ${N % 8}.`, 9: `The digits add to ${sum(digits)}.`,
      };
      return {
        given: nums,
        text: raw`Find the sum of the integers from 2 to 9 inclusive which are factors of ${commas(N)}.`,
        answer: number(S(sum(yes))),
        steps: steps(
          'Test each number', raw`$$\begin{array}{c|l|c} ${range(2, 9).map((d) => raw`${d} & \text{${why[d]}} & \text{${N % d ? 'no' : 'yes'}}`).join(raw` \\ `)} \end{array}$$`,
          'Add the ones that work', raw`$$${yes.join(' + ')} = ${sum(yes)}$$`,
        ),
      };
    },
    '5e'(nums) {
      const { x, y, bases } = nums;
      const [b, c, end] = bases;
      const [one, two] = [x.toString(b), y.toString(c)];
      const total = x + y;
      const answer = total.toString(end);
      if (one.length < 3 || two.length < 3 || one.length > 4 || two.length > 4 || answer.length < 3) return null;
      return {
        given: { one, two, bases },
        text: raw`Find the following sum expressed in base ${end}. $$${one}_${b} + ${two}_${c}$$`,
        answer: number(answer, { units: baseUnits(end) }),
        steps: steps(
          'Change to base 10', raw`The bases are different, so you can't add the digits. $$\begin{aligned} ${one}_${b} &= ${places(one, b)} = ${x} \\ ${two}_${c} &= ${places(two, c)} = ${y} \end{aligned}$$`,
          'Add', raw`$$${x} + ${y} = ${total}$$`,
          `Change to base ${end}`, raw`Divide by ${end} again and again, and read the remainders from the bottom up. $$\begin{aligned} ${divisions(total, end)} \end{aligned}$$ $$${total} = ${answer}_${end}$$`,
        ),
      };
    },
    '5f'(nums) {
      const { N, top } = nums;
      const left = range(2, top).map((d) => N % d);
      if (left.filter((n) => !n).length > 4) return null;
      return {
        given: nums,
        text: raw`What is the sum of the remainders when ${commas(N)} is divided by each of the whole numbers 2 through ${top}?`,
        answer: number(S(sum(left))),
        steps: steps(
          'Find each remainder', raw`Use quick tests where you can: the last digit for 2, 5 and 10, the last two digits for 4, and the sum of the digits for 3 and 9. Divide for the rest. $$\begin{array}{c|c} \text{divide by} & \text{remainder} \\ \hline ${left.map((n, i) => `${i + 2} & ${n}`).join(raw` \\ `)} \end{array}$$`,
          'Add them', raw`$$${left.join(' + ')} = ${sum(left)}$$`,
        ),
      };
    },
  },

  similarity: {
    '3a'(nums, r) {
      const sides = nums.sides.toSorted(byNumber);
      const g = { ...nums, sides };
      const from = g.which === 'longest' ? sides[2] : sides[0];
      const k = q(g.other, from);
      const rest = sides.filter((s) => s !== from);
      if (sides[0] + sides[1] <= sides[2] || g.other === from || ![1, 2, 4, 5, 10].includes(k.d)) return null;
      const two = rest.map((s) => mul(s, k));
      const answer = add(...two);
      return {
        given: g,
        text: raw`A triangle with side lengths of ${listed(sides)} is similar to another triangle whose ${g.which} side is ${g.other}. Find the sum of the other two sides of the other triangle.`,
        answer: number(S(answer)),
        steps: steps(
          'Find the scale', raw`Match the ${g.which} sides: $$\frac{${g.other}}{${from}}${k.d === from ? '' : ` = ${T(k)}`}$$ Every side is multiplied by this number.`,
          'Find the other two sides', raw`$$${rest[0]} \cdot ${T(k)} = ${T(two[0])} \qquad ${rest[1]} \cdot ${T(k)} = ${T(two[1])}$$`,
          'Add', raw`$$${T(two[0])} + ${T(two[1])} = ${T(answer)}${answer.d > 1 ? ` = ${size(answer)}` : ''}$$`,
        ),
      };
    },
    '3b'(nums, r) {
      const g = nums;
      const long = g.ab + g.bc;
      const be = q(g.cd * g.ab, long);
      if (be.d > 2 || g.ab === g.bc || g.cd >= 1.6 * long || g.ab / long < 0.25 || g.ab / long > 0.8) return null;
      return {
        given: g,
        text: raw`In the diagram, segment $BE$ is parallel to segment $CD$. $AB = ${g.ab}$, $BC = ${g.bc}$ and $CD = ${g.cd}$. Find the length of segment $BE$.`,
        figure: splitTriangle('ABCDE', { top: g.ab, rest: g.bc, base: g.cd, marks: { top: g.ab, rest: g.bc, base: g.cd } }),
        answer: number(S(be)),
        steps: steps(
          'See the similar triangles', raw`$BE$ is parallel to $CD$, so the angles at $B$ and $C$ are equal, and so are the angles at $E$ and $D$. Triangle $ABE$ is similar to triangle $ACD$.`,
          'Use the whole side', raw`The side of the big triangle is all of $AC$, not just $BC$: $$AC = ${g.ab} + ${g.bc} = ${long}$$`,
          'Write a proportion', raw`$$\frac{BE}{CD} = \frac{AB}{AC}$$ $$\frac{BE}{${g.cd}} = \frac{${g.ab}}{${long}}$$ $$BE = \frac{${g.cd} \cdot ${g.ab}}{${long}} = ${T(be)}$$`,
        ),
      };
    },
    '3c'(nums, r) {
      const g = { miles: nums.miles, a: q(4 * nums.a, 4), b: q(4 * nums.b, 4) };
      const answer = mul(g.miles, div(g.b, g.a));
      if (g.a.d === 1 || g.b.d === 1 || answer.d > 1 || same(g.a, g.b) || answer.n > 2000) return null;
      const each = div(g.miles, g.a);
      return {
        given: { a: g.a, miles: g.miles, b: g.b },
        text: raw`$${mixed(g.a)}$ inches on a map represents ${g.miles} miles. On this map, how many miles does $${mixed(g.b)}$ inches represent?`,
        answer: number(S(answer), { units: ['miles', 'mi'] }),
        steps: steps(
          'Find the miles for 1 inch', raw`$$${g.miles} \div ${T(g.a)} = ${g.miles} \cdot ${T(div(1, g.a))} = ${T(each)}$$`,
          'Multiply', raw`$$${T(each)} \cdot ${T(g.b)} = ${T(answer)} \text{ miles}$$`,
        ),
      };
    },
    '3d'(nums, r) {
      const g = nums;
      const ae = q(g.ad * g.ce, g.bd);
      const ac = add(ae, g.ce);
      const t = g.ad / (g.ad + g.bd);
      if (ae.d > 4 || g.ad === g.bd || t < 0.25 || t > 0.75 || Math.abs(size(ac) / (g.ad + g.bd) - 1) > 0.3) return null;
      const size2 = g.ad + g.bd;
      return {
        given: g,
        text: raw`In triangle $ABC$, $D$ is on $\overline{AB}$ and $E$ is on $\overline{AC}$. If $\overline{DE} \parallel \overline{BC}$, $AD = ${g.ad}$, $BD = ${g.bd}$ and $CE = ${g.ce}$, find $AC$. (The diagram is not to scale.)`,
        figure: splitTriangle('ADBCE', { top: g.ad, rest: g.bd, base: size2, marks: { top: g.ad, rest: g.bd, right: g.ce } }),
        answer: number(S(ac)),
        steps: steps(
          'Use the parallel line', raw`A line parallel to one side cuts the other two sides in the same ratio: $$\frac{AE}{CE} = \frac{AD}{BD}$$ $$\frac{AE}{${g.ce}} = \frac{${g.ad}}{${g.bd}}$$`,
          'Find AE', raw`$$AE = \frac{${g.ce} \cdot ${g.ad}}{${g.bd}} = ${T(ae)}$$`,
          'Add to get AC', raw`$AC$ is the whole side: $$AC = ${T(ae)} + ${g.ce} = ${T(ac)}$$`,
        ),
      };
    },
    '4a'(nums, r) {
      const g = nums;
      const walk = q(g.away * (g.longer - g.shadow), g.shadow);
      const post = q(g.tall * (g.away + g.shadow), g.shadow);
      if (g.longer <= g.shadow || walk.d > 2 || post.d > 4 || size(post) > 32 || size(post) < g.tall + 4) return null;
      const far = add(g.away, walk);
      return {
        given: g,
        text: raw`A ${g.tall}-foot tall person, standing ${g.away} feet from a lamppost, casts a ${g.shadow}-foot shadow. How many feet farther must this person walk away from the lamppost in order to cast a shadow ${g.longer} feet long?`,
        answer: number(S(walk), { units: ['feet', 'foot', 'ft'] }),
        steps: steps(
          'Find two similar triangles', raw`The light goes from the top of the lamppost, past the top of the person's head, to the tip of the shadow. The lamppost makes a big right triangle and the person makes a small one, with the same angle at the tip.`,
          'Find the height of the lamppost', raw`From the post to the tip is $${g.away} + ${g.shadow} = ${g.away + g.shadow}$ feet. $$\frac{\text{post}}{${g.away + g.shadow}} = \frac{${g.tall}}{${g.shadow}}$$ $$\text{post} = ${T(post)}$$`,
          'Use the new shadow', raw`Let $d$ be the new distance from the lamppost. $$\frac{${T(post)}}{d + ${g.longer}} = \frac{${g.tall}}{${g.longer}}$$ $$d + ${g.longer} = ${T(add(far, g.longer))}$$ $$d = ${T(far)}$$`,
          'Subtract where the person was', raw`$$${T(far)} - ${g.away} = ${T(walk)} \text{ feet}$$`,
        ),
      };
    },
    '4b'(nums, r) {
      const [a0, b0, c0] = nums.triangle.split('-').map(Number);
      const { k } = nums;
      const [a, b] = r.shuffle([a0 * k, b0 * k]);
      const c = c0 * k;
      const names = r.pick([['M', 'A', 'T', 'H'], ['C', 'A', 'B', 'D'], ['P', 'Q', 'R', 'S'], ['D', 'O', 'G', 'K']]);
      const [m, t0, n, h] = names; // right angle at t0, sides m-t0 = a and t0-n = b, altitude to h
      const { ask } = nums;
      const answer = ask ? q(a * a, c) : q(a * b, c);
      const wanted = ask ? `${m}${h}` : `${t0}${h}`;
      return {
        given: { a, b, ask },
        text: raw`In triangle $${m}${t0}${n}$, $\overline{${m}${t0}} \perp \overline{${t0}${n}}$. Point $${h}$ is on $\overline{${m}${n}}$ such that $\overline{${t0}${h}} \perp \overline{${m}${n}}$. If $${m}${t0} = ${a}$ and $${t0}${n} = ${b}$, find $${wanted}$.`,
        answer: number(S(answer)),
        steps: steps(
          'Find the hypotenuse', raw`$$${m}${n} = \sqrt{${a}^2 + ${b}^2} = \sqrt{${a * a + b * b}} = ${c}$$`,
          ...(ask ? [
            'Use similar triangles', raw`Triangle $${m}${h}${t0}$ and triangle $${m}${t0}${n}$ both have a right angle, and they share the angle at $${m}$. So they are similar: $$\frac{${m}${h}}{${m}${t0}} = \frac{${m}${t0}}{${m}${n}}$$ $$\frac{${m}${h}}{${a}} = \frac{${a}}{${c}}$$`,
            'Solve', raw`$$${m}${h} = \frac{${a} \cdot ${a}}{${c}} = ${T(answer)}$$`,
          ] : [
            'Write the area two ways', raw`The area is half of leg times leg. It is also half of the hypotenuse times the altitude $${t0}${h}$: $$\tfrac12(${a})(${b}) = \tfrac12(${c})(${t0}${h})$$`,
            'Solve', raw`$$${t0}${h} = \frac{${a} \cdot ${b}}{${c}} = ${T(answer)}$$`,
          ]),
        ),
      };
    },
    '4c'(nums, r) {
      const [s, t] = nums.scale.toSorted(byNumber);
      const g = nums;
      if (gcd(s, t) > 1) return null;
      const k = g.up ? q(t, s) : q(s, t);
      const answer = mul(g.mass, pow(k, 3));
      if (answer.d > 2 && answer.d !== 5) return null;
      const [a, unit, big, small] = r.pick([['statue', 'pounds', 'A large statue', 'a small statue'], ['seashell', 'grams', 'A large seashell', 'a small seashell'], ['bronze bell', 'pounds', 'A large bronze bell', 'a small bronze bell']]);
      return {
        given: { mass: g.mass, s, t, up: g.up },
        text: raw`${big} has exactly the same shape and is made of the same material as ${small}. The small one is $${T(q(s, t))}$ as tall as the large one. If the ${g.up ? 'small' : 'large'} ${a} has a mass of ${g.mass} ${unit}, what is the mass of the ${g.up ? 'large' : 'small'} one, in ${unit}?`.replace(/mass/g, unit === 'pounds' ? 'weight' : 'mass'),
        answer: number(S(answer), { units: [unit] }),
        steps: steps(
          'Cube the scale', raw`Mass and weight go with volume. Volume goes with length times width times height, and each one is multiplied by $${T(k)}$: $$\left(${T(k)}\right)^3 = ${T(pow(k, 3))}$$`,
          'Multiply', raw`$$${g.mass} \cdot ${T(pow(k, 3))} = ${T(answer)}${answer.d > 1 ? ` = ${size(answer)}` : ''}$$`,
        ),
      };
    },
    '4d'(nums, r) {
      const g = nums;
      const [s, t] = [g.ab / gcd(g.ab, g.ac), g.ac / gcd(g.ab, g.ac)];
      if (g.ab >= g.ac - 1 || g.ab / g.ac < 0.3 || g.ab / g.ac > 0.8) return null;
      const small = g.area * s * s;
      const [whole, rest] = [g.area * t * t, g.area * (t * t - s * s)];
      if (whole > 900) return null;
      return {
        given: { ab: g.ab, ac: g.ac, area: g.ask ? whole : small, ask: g.ask },
        text: raw`In the diagram, $\overline{BE} \parallel \overline{CD}$, $AB = ${g.ab}$ and $AC = ${g.ac}$. If the area of ${g.ask ? raw`$\triangle ACD$ is ${whole}` : raw`$\triangle ABE$ is ${small}`} square units, find the area of quadrilateral $BCDE$.`,
        figure: splitTriangle('ABCDE', { top: g.ab, rest: g.ac - g.ab, base: g.ac }),
        answer: number(S(rest)),
        steps: steps(
          'Compare the two triangles', raw`$\triangle ABE$ and $\triangle ACD$ are similar, because $BE$ is parallel to $CD$. Their sides are in the ratio $${g.ab} : ${g.ac}${s === g.ab ? '' : ` = ${s} : ${t}`}$.`,
          'Square it for areas', raw`$$\frac{\text{area of } ABE}{\text{area of } ACD} = \frac{${s * s}}{${t * t}}$$`,
          ...(g.ask ? ['Find the small area', raw`$$${whole} \cdot \frac{${s * s}}{${t * t}} = ${small}$$`] : ['Find the big area', raw`$$${small} \cdot \frac{${t * t}}{${s * s}} = ${whole}$$`]),
          'Subtract', raw`The quadrilateral is the big triangle without the small one: $$${whole} - ${small} = ${rest}$$`,
        ),
      };
    },
    '5a'(nums, r) {
      const [s, t] = nums.scale.toSorted(byNumber);
      const g = nums;
      if (gcd(s, t) > 1) return null;
      const [v1, v2] = [g.vol * s ** 3, g.vol * t ** 3];
      const [a1, a2] = [g.base * s * s, g.base * t * t];
      const [known, wanted] = g.up ? [a1, a2] : [a2, a1];
      const [from, to] = g.up ? ['smaller', 'larger'] : ['larger', 'smaller'];
      const { solid } = nums;
      const one = solid.slice(0, -1).replace('square ', '');
      const [p1, p2] = g.up ? [s, t] : [t, s];
      return {
        given: { v1, v2, known, up: g.up },
        text: raw`The volumes of two similar ${solid} are ${commas(v1)} and ${commas(v2)}. The area of the base of the ${from} ${one} is ${commas(known)}. Find the area of the base of the ${to} ${one}.`,
        answer: number(S(wanted)),
        steps: steps(
          'Find the ratio of the lengths', raw`Volumes compare like the cubes of the lengths, so take the cube root: $$\frac{${v1}}{${v2}} = \frac{${s ** 3}}{${t ** 3}} = \left(\frac{${s}}{${t}}\right)^3$$ The lengths are in the ratio $${s} : ${t}$.`,
          'Square it for areas', raw`Areas compare like the squares of the lengths: $${s * s} : ${t * t}$.`,
          'Find the area', raw`$$${known} \cdot \frac{${p2 * p2}}{${p1 * p1}} = ${wanted}$$`,
        ),
      };
    },
    '5b'(nums, r) {
      const g = nums;
      const [x, y, z] = [g.ab, g.ac, g.bc];
      const [bd, ce] = [g.k * y - x, g.k * x - y];
      if (new Set([x, y, z]).size < 3 || x + y <= z || x + z <= y || y + z <= x || bd < 2 || ce < 2) return null;
      return {
        given: { ab: x, ac: y, bc: z, bd, ce },
        text: raw`$\triangle ABC$ is such that $AC = ${y}$, $BC = ${z}$, and $AB = ${x}$. $\overline{AB}$ is extended through $B$ to $D$ so that $BD = ${bd}$. $\overline{AC}$ is extended through $C$ to $E$ so that $CE = ${ce}$. Find the length of $\overline{DE}$.`,
        answer: number(S(g.k * z)),
        steps: steps(
          'Find the long sides', raw`$$AD = ${x} + ${bd} = ${x + bd} \qquad AE = ${y} + ${ce} = ${y + ce}$$`,
          'Look for matching ratios', raw`$${x + bd}$ is ${g.k} times $AC$, and $${y + ce}$ is ${g.k} times $AB$. The sides match up the other way around: $$\frac{AD}{AC} = \frac{AE}{AB} = ${g.k}$$`,
          'Name the similar triangles', raw`The triangles share angle $A$, and the sides around it are in the same ratio. So $\triangle ADE \sim \triangle ACB$, and every side of the big one is ${g.k} times as long.`,
          'Find DE', raw`$DE$ matches $CB$: $$DE = ${g.k} \cdot ${z} = ${g.k * z}$$`,
        ),
      };
    },
    '5c'(nums, r) {
      const g = nums;
      const answer = g.cans * g.times ** (2 / 3);
      if (!safeToRound(answer, 3)) return null;
      const words = ['', '', 'doubled', 'tripled'][g.times] ?? `multiplied by ${g.times}`;
      return {
        given: g,
        text: raw`A spherical balloon could be painted with exactly ${g.cans} cans of paint. The volume of the balloon is ${words}. How many cans of paint are needed to cover this larger inflated balloon? Express your answer as a decimal to the nearest 1000th.`,
        answer: number(answer.toFixed(3), { also: [answer.toPrecision(12)], units: ['cans'] }),
        steps: steps(
          'Find the scale for lengths', raw`Volume goes with the cube of the radius. The volume is ${g.times} times as big, so the radius is $\sqrt[3]{${g.times}}$ times as long.`,
          'Square it for the surface', raw`Paint covers surface area, which goes with the square of the radius: $$\left(\sqrt[3]{${g.times}}\right)^2 \approx ${(g.times ** (2 / 3)).toFixed(5)}$$`,
          'Multiply', raw`$$${g.cans} \cdot ${(g.times ** (2 / 3)).toFixed(5)} \approx ${answer.toFixed(3)}$$`,
        ),
      };
    },
    '5d'(nums, r) {
      const [s, t] = nums.scale.toSorted(byNumber);
      const g = nums;
      const [small, large] = [g.area * s * s, g.area * t * t];
      const sides = [q(g.gap * s, t - s), q(g.gap * t, t - s)];
      if (gcd(s, t) > 1 || large > 1500 || sides[0].d > 4) return null;
      return {
        given: { small, large, gap: g.gap, ask: g.ask },
        text: raw`Two similar triangles have areas of ${commas(small)} and ${commas(large)}. One pair of corresponding sides differ by ${g.gap}. Find the length of the ${g.ask ? 'larger' : 'smaller'} of these sides.`,
        answer: number(S(sides[g.ask])),
        steps: steps(
          'Find the ratio of the sides', raw`Areas compare like the squares of the sides, so take the square root: $$\frac{${small}}{${large}} = \frac{${s * s}}{${t * t}} = \left(\frac{${s}}{${t}}\right)^2$$ The sides are in the ratio $${s} : ${t}$.`,
          'Write an equation', raw`Call the sides $${times(s, 'k')}$ and $${t}k$. $$${t}k - ${times(s, 'k')} = ${g.gap}$$ $$k = ${T(q(g.gap, t - s))}$$`,
          'Find the side', raw`$$${g.ask ? t : s} \cdot ${T(q(g.gap, t - s))} = ${T(sides[g.ask])}$$`,
        ),
      };
    },
    '3e'(nums) {
      const { k } = nums;
      const scale = q(Math.round(k * 20), 20);
      const ratio = pow(scale, 2);
      if (scale.d === 1 || ratio.n + ratio.d > 1000) return null;
      return {
        given: nums,
        text: raw`Square $A$ measures $k$ units on a side. Square $B$ measures $${k}k$ units on a side. Let $a:b$ represent the smallest possible ratio of the areas of square $A$ to square $B$, such that $a$ and $b$ are integers. Find $a + b$.`,
        answer: number(S(ratio.n + ratio.d)),
        steps: steps(
          'Write the sides as whole numbers', raw`$$k : ${k}k = ${scale.d} : ${scale.n}$$`,
          'Square them for areas', raw`The areas compare like the squares of the sides: $$${scale.d}^2 : ${scale.n}^2 = ${ratio.d} : ${ratio.n}$$`,
          'Add', raw`$$${ratio.d} + ${ratio.n} = ${ratio.n + ratio.d}$$`,
        ),
      };
    },
    '4e'(nums) {
      const { AC, BC, AB } = nums;
      const answer = q(AB * AC, AC + BC);
      if (AC === BC || AB >= AC + BC || AB <= Math.abs(AC - BC) + 2 || answer.d > 2 || gcd(AC, BC) < 2) return null;
      const g = gcd(AC, BC);
      const [m, n] = [AC / g, BC / g];
      // Put AB on the bottom, to scale.
      const x = (AC * AC - BC * BC + AB * AB) / (2 * AB);
      const C = [x, Math.sqrt(AC * AC - x * x)];
      if (C[1] < AB * 0.45 || C[1] > AB * 1.3 || x < 0 || x > AB) return null;
      return {
        given: nums,
        text: raw`In triangle $ABC$, $\overline{DC}$ bisects angle $ACB$. $BC = ${BC}$, $AC = ${AC}$ and $AB = ${AB}$. Find the length of $\overline{AD}$.`,
        figure: sketch({
          scale: 230 / Math.max(AB, C[1]), pad: 42,
          alt: 'Triangle ABC with D on side AB. Segment CD cuts angle C in half.',
          points: { A: [0, 0, -12, 16], B: [AB, 0, 12, 16], C: [...C, 0, -12], D: [size(answer), 0, 0, 20] },
          draw: (at, to) => [
            ...to('AB', 'BC', 'AC', 'CD'),
            measure(AC, between(at('A'), at('C'), 0.5), -18, 0), measure(BC, between(at('B'), at('C'), 0.5), 18, 0),
          ],
        }),
        answer: number(S(answer)),
        steps: steps(
          'Use the angle bisector rule', raw`The line that cuts an angle in half splits the far side in the same ratio as the two near sides: $$\frac{AD}{DB} = \frac{AC}{BC} = \frac{${AC}}{${BC}} = \frac{${m}}{${n}}$$`,
          'Split the side', raw`So $AD$ is ${m} parts and $DB$ is ${n} parts. Together that is ${m + n} parts, and all of $AB$ is ${AB}: $$AD = \frac{${m}}{${m + n}} \cdot ${AB} = ${T(answer)}$$`,
          'Check', raw`$DB = ${AB} - ${T(answer)} = ${T(sub(AB, answer))}$, and $${T(answer)} : ${T(sub(AB, answer))}$ is the same as $${m} : ${n}$.`,
        ),
      };
    },
    '4f'(nums) {
      const r = q(Math.round(nums.radius * 2), 2);
      const [area, volume] = [mul(4, r, r), mul(q(4, 3), pow(r, 3))];
      const pi = (x, tex) => (tex ? `${x.d > 1 ? raw`\tfrac{${x.n === 1 ? '' : x.n}\pi}{${x.d}}` : `${x.n === 1 ? '' : x.n}\\pi`}` : `${x.n === 1 ? '' : x.n}π${x.d > 1 ? `/${x.d}` : ''}`);
      return {
        given: { area: area.n },
        text: raw`The surface area of a sphere is $${pi(area, true)}$. Find the volume of the sphere. Leave $\pi$ in your answer.`,
        answer: expression(pi(volume)),
        steps: steps(
          'Find the radius', raw`The surface area of a sphere is $4\pi r^2$: $$4\pi r^2 = ${pi(area, true)}$$ $$r^2 = ${T(mul(r, r))}$$ $$r = ${T(r)}$$`,
          'Find the volume', raw`The volume is $\frac43 \pi r^3$: $$\tfrac43 \pi \left(${T(r)}\right)^3 = \tfrac43 \cdot ${T(pow(r, 3))} \pi = ${pi(volume, true)}$$`,
        ),
      };
    },
    '5e'(nums) {
      const [x, y, z] = nums.triangle.split('-').map(Number);
      const [a, b, c] = [x, y, z].map((n) => n * nums.k);
      const foot = q(a * b, a + c); // from the right angle to where the bisector lands
      const square = add(a * a, mul(foot, foot));
      const length = root(square.n * square.d, q(1, square.d));
      if (length.inside > 200) return null;
      return {
        given: { a, c },
        text: raw`The shorter leg and the hypotenuse of a right triangle are ${a} and ${c}. Find the length of the angle bisector to the longer leg.`,
        answer: expression(length.text),
        steps: steps(
          'Find the longer leg', raw`$$\sqrt{${c}^2 - ${a}^2} = \sqrt{${c * c - a * a}} = ${b}$$`,
          'See where the bisector lands', raw`It starts at the corner between the sides ${a} and ${c}, and splits the longer leg in the ratio $${a} : ${c}$. The part next to the right angle is $$\frac{${a}}{${a} + ${c}} \cdot ${b} = ${T(foot)}$$`,
          'Use the small right triangle', raw`The bisector is the hypotenuse of a right triangle with legs ${a} and $${T(foot)}$: $$\sqrt{${a}^2 + ${foot.d > 1 ? raw`\left(${T(foot)}\right)` : T(foot)}^2} = \sqrt{${T(square)}} = ${length.tex}$$`,
        ),
      };
    },
    '5f'(nums) {
      const { s, t, mass } = nums;
      const k = q(t, s);
      const answer = mul(mass, pow(k, 3));
      const exact = size(answer);
      if (gcd(s, t) === s || s === t || Math.abs(exact * 100 - Math.round(exact * 100)) > 1e-9) return null;
      return {
        given: nums,
        text: raw`A ${s} cm radius metal sphere weighs ${mass} kg. How much will a ${t} cm radius metal sphere weigh, in kg, of the same material?`,
        answer: number(String(Number(exact.toFixed(2))), { units: ['kg', 'kilograms'] }),
        steps: steps(
          'Find the scale', raw`All spheres are similar. The radius is multiplied by $$\frac{${t}}{${s}} = ${T(k)}$$`,
          'Cube it for weight', raw`Weight goes with volume, and volume goes with the cube of the radius: $$\left(${T(k)}\right)^3 = ${T(pow(k, 3))}$$`,
          'Multiply', raw`$$${mass} \cdot ${T(pow(k, 3))} = ${Number(exact.toFixed(2))} \text{ kg}$$`,
        ),
      };
    },
  },

};

/** A number for a check, as a fraction when it isn't whole. */
function q2(x) {
  for (let d = 1; d < 100; d += 1) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return d === 1 ? Math.round(x) : `$${T(q(Math.round(x * d), d))}$`;
  return x;
}
