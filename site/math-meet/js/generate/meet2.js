// The problem makers for Meet 2's topics. See index.js for what a maker is; its recipe is in ../recipes/.
import { raw, number, expression, interval, pair, values, complex, steps } from '../meets/helpers.js';
import {
  q, add, sub, mul, div, pow, size, same, S, T, par, plus, times, terms, poly, factor, expand, evaluate, root, range, sum, product, gcd, lcm,
  factorial, choose, listed, nth, usd, commas, NAMES, byNumber, TRIPLES,
} from './kit.js';
import { sketch, line, measure, round, shape } from '../draw.js';

/** What a maker returns: the numbers in the problem, its words, its answer, then a title and a body for each step. */
const made = (given, text, answer, ...solution) => ({ given, text, answer, steps: steps(...solution) });
const whole = (...list) => list.every(Number.isInteger);
const ratio = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; };
/** A rule's number or fraction, such as 3 or '-3/2'. */
const frac = (x) => (typeof x === 'number' ? q(x) : q(...x.split('/').map(Number)));
const cents = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-7;
const tidy = (x, places = 4) => Number(x.toFixed(places));

/** x^3, x or nothing. */
const up = (x, k) => (k === 0 ? '' : k === 1 ? x : `${x}^${String(k).length > 1 ? `{${k}}` : k}`);
/** One term as an answer to type: -20x^3y^3, or 35x^3/32. */
const mono = (c, letters) => {
  const { n, d } = mul(c, 1);
  const front = letters && Math.abs(n) === 1 ? (n < 0 ? '-' : '') : n;
  return `${front}${letters.replace(/[{}]/g, '')}${d > 1 ? `/${d}` : ''}`;
};
/** n(n - 1)..., k numbers multiplied. */
const falling = (n, k) => range(0, k - 1).map((i) => n - i);
const perm = (n, k) => product(falling(n, k));
const dots = (list) => list.join(raw` \cdot `);
/** The work for "n choose k", with the smaller k: \frac{10 \cdot 9}{2 \cdot 1} = 45. */
const chosen = (n, k) => {
  const less = Math.min(k, n - k);
  if (!less) return '1';
  if (less === 1) return `${n}`;
  return raw`\frac{${dots(falling(n, less))}}{${dots(falling(less, less))}} = ${choose(n, k)}`;
};
/** Says why the smaller k is used. */
const swap = (n, k) => (n - k < k ? raw` Choosing ${k} of ${n} is the same as choosing the ${n - k} to leave out.` : '');
/** A power of a number in parentheses when it needs them: 3^4, (-2)^3, (1/2)^5. */
const raised = (x, k) => {
  const base = size(x) < 0 || mul(x, 1).d > 1 ? raw`\left(${T(x)}\right)` : T(x);
  return k === 1 ? base : `${base}^${String(k).length > 1 ? `{${k}}` : k}`;
};
const tally = (word) => {
  const counts = {};
  for (const letter of word) counts[letter] = (counts[letter] ?? 0) + 1;
  return counts;
};
const repeats = (word) => Object.entries(tally(word)).filter(([, k]) => k > 1);
const sayRepeats = (word) => listed(repeats(word).map(([letter, k]) => `${['', '', 'two', 'three', 'four', 'five'][k]} ${letter}’s`));

/** Synthetic division: the rows, as TeX, and the numbers it ends with (the last one is the remainder). */
const synthetic = (list, root) => {
  const low = [];
  for (const c of list) low.push(add(c, low.length ? mul(low.at(-1), root) : 0));
  const middle = low.slice(0, -1).map((c) => mul(c, root));
  return {
    low,
    tex: raw`$$\begin{array}{r|${'r'.repeat(list.length)}} ${T(root)} & ${list.map(T).join(' & ')} \\ & & ${middle.map(T).join(' & ')} \\ \hline & ${low.map(T).join(' & ')} \end{array}$$`,
  };
};
/** Every step of dividing polynomials: each part of the answer, and what is left after it. */
const longDivision = (top, by) => {
  let left = [...top];
  const parts = [];
  while (left.length >= by.length) {
    const c = left[0] / by[0];
    const degree = left.length - by.length;
    const taken = by.map((b) => b * c);
    const next = left.map((x, i) => x - (taken[i] ?? 0)).slice(1);
    parts.push({ c, degree, taken: [...taken, ...Array(degree).fill(0)], next });
    left = next;
  }
  return { parts, left };
};
const divisionSteps = (top, by) => longDivision(top, by).parts.filter(({ c }) => c).map(({ c, degree, taken, next }) =>
  raw`Use $${poly([c, ...Array(degree).fill(0)])}$. Multiply it by $${poly(by)}$ and subtract: $$-(${poly(taken)})$$ $$\text{leaves } ${poly(next)}$$`).join('\n\n');
/** The quadratic formula's answers when they are whole numbers or fractions. */
const product2 = (...roots) => expand(...roots.map((r) => { const { n, d } = mul(r, 1); return [d, -n]; }));

export default {
  ratio: {
    '3a'({ a, b, c, k, thing }) {
      const total = k * (a + b + c);
      if (c <= b || gcd(gcd(a, b), c) > 1 || total < 40) return null;
      const [place, one, two, three] = {
        school: [`A school has a total of ${commas(total)} teachers, boys and girls`, 'teachers', 'boys', 'girls'],
        jar: [`A jar has ${commas(total)} red, blue and green marbles`, 'red', 'blue', 'green'],
        farm: [`A farm has ${commas(total)} goats, cows and sheep`, 'goats', 'cows', 'sheep'],
      }[thing];
      return made({ a, b, c, total },
        raw`${place} in the ratio $${a} : ${b} : ${c}$, in that order. How many more ${three}${thing === 'jar' ? ' marbles' : ''} than ${two}${thing === 'jar' ? ' marbles' : ''} are there?`,
        number(S(k * (c - b))),
        'Count the parts', raw`$$${a} + ${b} + ${c} = ${a + b + c}$$`,
        'Find one part', raw`$$${total} \div ${a + b + c} = ${k}$$`,
        'Compare', raw`The ${three} have ${c} parts and the ${two} have ${b}, so the difference is $${c - b}$ part${c - b === 1 ? '' : 's'}: $$${c - b} \cdot ${k} = ${k * (c - b)}$$`,
        'Check', raw`There are ${k * a} ${one}, ${k * b} ${two} and ${k * c} ${three}. $$${k * a} + ${k * b} + ${k * c} = ${total}$$`);
    },
    '3b'({ one, two, three }) {
      const [a, b, c] = [one, two, three].map(frac);
      const x = div(mul(a, c), b);
      if (x.d > 20 || x.d === 1 || x.n > 20 || same(a, b) || same(b, c)) return null;
      return made({ one, two, three },
        raw`If $${T(a)}$ is to $X$ as $${T(b)}$ is to $${T(c)}$, find $X$.`,
        number(S(x)),
        'Write a proportion', raw`“Is to” means a ratio, and “as” means the two ratios are equal: $$\frac{\;${T(a)}\;}{X} = \frac{\;${T(b)}\;}{${T(c)}}$$`,
        'Cross multiply', raw`$$${T(b)} \cdot X = ${T(a)} \cdot ${T(c)} = ${T(mul(a, c))}$$`,
        'Divide', raw`Dividing by a fraction is the same as multiplying by its reciprocal: $$X = ${T(mul(a, c))} \cdot ${T(div(1, b))} = ${T(x)}$$`);
    },
    '3c'({ price, tax, tip }, r) {
      const bill = price * (1 + (tax + tip) / 100);
      if (!cents(bill)) return null;
      const name = r.pick(NAMES);
      const all = tidy(1 + (tax + tip) / 100);
      return made({ bill: tidy(bill, 2), tax, tip },
        raw`${name} paid for a meal at a restaurant. The bill included a tax that was ${tax}% of the price of the meal, and a tip that was ${tip}% of the price of the meal. The total bill was ${usd(tidy(bill, 2))}. What was the price of the meal?`,
        number(price.toFixed(2), { units: ['dollars'] }),
        'Put the percents together', raw`Both are percents of the meal, so you can add them: $${tax}\% + ${tip}\% = ${tax + tip}\%$. With the meal itself, the bill is ${tidy(100 + tax + tip)}% of the price.`,
        'Write an equation', raw`Let $m$ be the price of the meal. $$${all}m = ${tidy(bill, 2)}$$`,
        'Divide', raw`$$m = ${tidy(bill, 2)} \div ${all} = ${price}$$ The meal was ${usd(price)}. Taking ${tax + tip}% off the bill is a mistake, because the percents are of the smaller number.`);
    },
    '3d'({ a, b, c, d, e, f, g }) {
      const [one, two] = [(d * e) / f, ((d * e) / f) * g];
      const inside = b + c * two;
      if (!whole(one) || f === 1 || d === f || e === f || a * inside > 1500 || one === 1) return null;
      return made({ a, b, c, d, e, f, g },
        raw`Simplify completely: $$${a}[${b} + ${c}(${d} \cdot ${e} \div ${f} \cdot ${g})]$$`,
        number(S(a * inside)),
        'Work inside the parentheses, left to right', raw`Multiplying and dividing have the same rank, so go from left to right. Don't do $${f} \cdot ${g}$ first. $$${d} \cdot ${e} = ${d * e}$$ $$${d * e} \div ${f} = ${one}$$ $$${one} \cdot ${g} = ${two}$$`,
        'Work inside the brackets', raw`Multiply before you add: $$${b} + ${c}(${two}) = ${b} + ${c * two} = ${inside}$$`,
        'Multiply', raw`$$${a} \cdot ${inside} = ${a * inside}$$`);
    },
    '3e'({ x, y, w, kind }) {
      const answer = kind === 'inversely' ? (x * y) / w : (y * w) / x;
      if (!whole(answer) || w === x || answer > 400) return null;
      const inverse = kind === 'inversely';
      return made({ x, y, w, kind },
        raw`$x$ varies ${kind} with $y$. When $x$ is ${x}, $y$ is ${y}. What is $y$ when $x$ is ${w}?`,
        number(S(answer)),
        'Know what stays the same', inverse ? raw`When two amounts vary inversely, their **product** stays the same.` : raw`When two amounts vary directly, their **ratio** stays the same.`,
        'Write an equation', inverse ? raw`$$${w}y = ${x} \cdot ${y}$$ $$${w}y = ${x * y}$$` : raw`$$\frac{y}{${w}} = \frac{${y}}{${x}}$$ $$y = ${w} \cdot \frac{${y}}{${x}}$$`,
        'Solve', raw`$$y = ${answer}$$ To check, $x$ went ${w > x ? 'up' : 'down'} and $y$ went ${answer > y ? 'up' : 'down'}, which is what “${kind}” should do.`);
    },
    '3f'({ p, s, t, u, place }) {
      // sneakers : dress = p : s and sandals : dress = t : u
      const [m, n] = ratio(t * s, u * p);
      if (gcd(p, s) > 1 || gcd(t, u) > 1 || s === u || m === n || p === s || t === u) return null;
      const [where, one, mid, two] = {
        shoes: ['At a party', 'sneakers', 'dress shoes', 'sandals'], pets: ['At a pet show', 'rabbits', 'dogs', 'cats'], cars: ['In a parking lot', 'vans', 'cars', 'trucks'],
      }[place];
      const most = lcm(s, u);
      const many = (k, kind) => `${k} ${k === 1 && kind !== 'dress shoes' ? kind.replace(/s$/, '') : kind}`;
      const wear = place === 'shoes' ? ['For every ', ' wearing '] : null;
      const text = wear
        ? raw`${where}, for every ${p} ${p === 1 ? 'person' : 'people'} wearing ${one}, there ${s === 1 ? 'was' : 'were'} ${s} wearing ${mid}. For every ${t} ${t === 1 ? 'person' : 'people'} wearing ${two}, there ${u === 1 ? 'was' : 'were'} ${u} wearing ${mid}.`
        : raw`${where}, there ${s === 1 ? 'was' : 'were'} ${many(s, mid)} for every ${many(p, one)}. There ${u === 1 ? 'was' : 'were'} ${many(u, mid)} for every ${many(t, two)}.`;
      return made({ p, s, t, u },
        raw`${text} What was the ratio of ${two} to ${one}?`,
        { type: 'ratio', value: `${m}:${n}` },
        'Find the link', raw`Both ratios have ${mid} in them: ${one} to ${mid} is $${p} : ${s}$, and ${two} to ${mid} is $${t} : ${u}$.`,
        'Make the link the same number', raw`The LCM of ${s} and ${u} is ${most}. With ${most} ${mid}: $$\begin{aligned} ${p} : ${s} &= ${(p * most) / s} : ${most} \\ ${t} : ${u} &= ${(t * most) / u} : ${most} \end{aligned}$$`,
        'Compare', raw`There are ${many((t * most) / u, two)} for ${many((p * most) / s, one)}: $$${(t * most) / u} : ${(p * most) / s}${(t * most) / u === m ? '' : ` = ${m} : ${n}`}$$`);
    },
    '4a'({ a, b, c, d, k }, r) {
      const total = lcm(a + b, c + d) * k;
      const [had, keeps] = [(total * a) / (a + b), (total * c) / (c + d)];
      if (gcd(a, b) > 1 || gcd(c, d) > 1 || had <= keeps || c < d || total < 60 || total > 2000) return null;
      const [one, two] = r.shuffle(NAMES);
      return made({ a, b, c, d, total },
        raw`Two farmers, ${one} and ${two}, own ${commas(total)} acres of land in the ratio of ${a} to ${b}, in that order. How many acres must ${one} sell to ${two} so that the new ratio is ${c} to ${d}?`,
        number(S(had - keeps), { units: ['acres'] }),
        'Find what the first farmer has now', raw`There are $${a} + ${b} = ${a + b}$ parts: $$\tfrac{${a}}{${a + b}} \cdot ${total} = ${had}$$`,
        'Find what the first farmer should have', raw`Selling to each other doesn't change the total. Now there are $${c} + ${d} = ${c + d}$ parts: $$\tfrac{${c}}{${c + d}} \cdot ${total} = ${keeps}$$`,
        'Subtract', raw`$$${had} - ${keeps} = ${had - keeps}$$`,
        'Check', raw`The other farmer goes from ${total - had} to ${total - keeps} acres, and $${keeps} : ${total - keeps} = ${c} : ${d}$.`);
    },
    '4b'({ a, b, k, p }) {
      const [x, y] = [a * k, b * k];
      const [c, d] = ratio(x + p, y + p);
      if (a <= b || gcd(a, b) > 1 || c > 15 || (c === a && d === b) || a * d === b * c) return null;
      return made({ a, b, c, d, p },
        raw`The ratio of two positive integers is ${a} to ${b}. If ${p} is added to each integer, the ratio becomes ${c} to ${d}. What is the sum of the two original integers?`,
        number(S(x + y)),
        'Name the integers', raw`Their ratio is ${a} to ${b}, so call them $${times(a, 'k')}$ and $${times(b, 'k')}$.`,
        'Write a proportion', raw`$$\frac{${times(a, 'k')} + ${p}}{${times(b, 'k')} + ${p}} = \frac{${c}}{${d}}$$`,
        'Cross multiply and solve', raw`$$${d}(${times(a, 'k')} + ${p}) = ${c}(${times(b, 'k')} + ${p})$$ $$${a * d}k + ${d * p} = ${b * c}k + ${c * p}$$ $$${times(a * d - b * c, 'k')} = ${(c - d) * p}$$ $$k = ${k}$$`,
        'Answer the question', raw`The integers are ${x} and ${y}, and $${x} + ${y} = ${x + y}$. To check, $${x + p} : ${y + p} = ${c} : ${d}$.`);
    },
    '4c'({ a, b, c, d, x, y }) {
      const [top, low] = [a * x + b * y, c * x - d * y];
      if (low <= 0 || gcd(x, y) > 1 || x === y || gcd(a, b) > 1 || gcd(c, d) > 1) return null;
      const [p, s] = ratio(top, low);
      const [m, n] = [s * a - p * c, -p * d - s * b];
      if (p > 12 || s > 12 || s === 1 || !m || p === s) return null;
      return made({ a, b, c, d, p, s },
        raw`If $\dfrac{${terms([a, 'x'], [b, 'y'])}}{${terms([c, 'x'], [-d, 'y'])}} = ${T(q(p, s))}$, find $\dfrac xy$ in simplest form.`,
        number(S(q(x, y))),
        'Cross multiply', raw`$$${s}(${terms([a, 'x'], [b, 'y'])}) = ${p}(${terms([c, 'x'], [-d, 'y'])})$$ $$${terms([s * a, 'x'], [s * b, 'y'])} = ${terms([p * c, 'x'], [-p * d, 'y'])}$$`,
        'Put the x terms on one side', raw`$$${terms([m, 'x'])} = ${terms([n, 'y'])}$$`,
        'Divide', raw`Divide both sides by $y$ and by $${m}$: $$\frac xy = \frac{${n}}{${m}}${same(q(x, y), 1) || (Math.abs(m) === y && m > 0) ? '' : ` = ${T(q(x, y))}`}$$`);
    },
    '4d'({ a, b, c, d }) {
      const answer = q((a + b) * c, b * d);
      if (gcd(a, b) > 1 || gcd(c, d) > 1 || a === b || c === d || answer.d === 1 || b === c) return null;
      const yz = lcm(b, c);
      const [x, y, z] = [(a * yz) / b, yz, (d * yz) / c];
      return made({ a, b, c, d },
        raw`Suppose that $\dfrac xy = ${T(q(a, b))}$ and that $\dfrac yz = ${T(q(c, d))}$. What is the value of $\dfrac{x + y}{z}$?`,
        number(S(answer)),
        'Pick a number for y', raw`Only the ratios matter, so pick a $y$ that works in both. The LCM of ${b} and ${c} is ${yz}, so let $y = ${y}$.`,
        'Find x and z', raw`$$x = ${T(q(a, b))} \cdot ${y} = ${x} \qquad z = ${y} \div ${T(q(c, d))} = ${z}$$`,
        'Put them in', raw`$$\frac{${x} + ${y}}{${z}} = \frac{${x + y}}{${z}}${gcd(x + y, z) > 1 ? ` = ${T(answer)}` : ''}$$`);
    },
    '4e'({ dimes, quarters, kind }, r) {
      const [low, high, p, h] = kind === 'dimes' ? ['dimes', 'quarters', 10, 25] : ['nickels', 'quarters', 5, 25];
      const [count, worth] = [dimes + quarters, dimes * p + quarters * h];
      if (dimes === quarters) return null;
      const name = r.pick(NAMES);
      return made({ count, worth, p, h },
        raw`${name} has a collection of ${low} and ${high} totaling ${usd(worth / 100)}. If there are ${count} coins in all, what is the value of all the ${low}, in dollars?`,
        number(((dimes * p) / 100).toFixed(2), { units: ['dollars'] }),
        'Pretend they are all the small coin', raw`${count} ${low} would be worth $${count} \cdot ${p / 100} = ${tidy((count * p) / 100)}$ dollars.`,
        'See how much is missing', raw`$$${worth / 100} - ${tidy((count * p) / 100)} = ${tidy((worth - count * p) / 100)}$$ Changing one of the ${low} to a quarter adds $${(h - p) / 100}$ dollars, so the number of quarters is $$${tidy((worth - count * p) / 100)} \div ${(h - p) / 100} = ${quarters}$$`,
        `Find the value of the ${low}`, raw`There are $${count} - ${quarters} = ${dimes}$ ${low}: $$${dimes} \cdot ${p / 100} = ${tidy((dimes * p) / 100)}$$ They are worth ${usd((dimes * p) / 100)}.`);
    },
    '4f'({ low, high, mean }) {
      const [m, n] = ratio(high - mean, mean - low);
      if (mean <= low + 1 || mean >= high - 1 || m === n || m > 12 || n > 12) return null;
      return made({ low, high, mean },
        raw`The average age of a group of doctors and lawyers is exactly ${mean} years. The average of the doctors' ages is exactly ${low} years, and the average of the lawyers' ages is exactly ${high} years. Find the ratio of the number of doctors to the number of lawyers.`,
        { type: 'ratio', value: `${m}:${n}` },
        'Write the total of the ages two ways', raw`Let $d$ be the number of doctors and $l$ the number of lawyers. An average times how many there are gives the total: $$${low}d + ${high}l = ${mean}(d + l)$$`,
        'Put d on one side and l on the other', raw`$$${high}l - ${mean}l = ${mean}d - ${low}d$$ $$${high - mean}l = ${mean - low}d$$`,
        'Write the ratio', raw`$$\frac dl = \frac{${high - mean}}{${mean - low}}${m === high - mean ? '' : ` = \\frac{${m}}{${n}}`}$$ The average is closer to ${mean - low < high - mean ? "the doctors', so there are more doctors" : "the lawyers', so there are more lawyers"}.`);
    },
    '4g'({ m, n, p, s }) {
      const answer = div(p ** m, s ** n);
      if (m === n || same(answer, 1)) return null;
      const by = ['', '', 'doubled', 'tripled', 'multiplied by 4'][p];
      const cut = ['', '', 'cut in half', 'divided by 3', 'divided by 4'][s];
      const power = (x, k) => (k === 1 ? x : `${x}^${k}`);
      return made({ m, n, p, s },
        raw`Given $y = a${power('x', m)}${power('z', n)}$, where no variable equals zero, what happens to $y$ when $x$ is ${by} and $z$ is ${cut}? Write the number that $y$ is multiplied by.`,
        number(S(answer)),
        'Put in the new letters', raw`$x$ becomes $${p}x$ and $z$ becomes $\frac{z}{${s}}$: $$a${m === 1 ? `(${p}x)` : `(${p}x)^${m}`}\left(\tfrac{z}{${s}}\right)${n === 1 ? '' : `^${n}`}$$`,
        'Pull out the numbers', raw`The exponent goes on the number too: $$${p ** m} \cdot \frac{1}{${s ** n}} \cdot a${power('x', m)}${power('z', n)}$$`,
        'Simplify', raw`$$\frac{${p ** m}}{${s ** n}}${gcd(p ** m, s ** n) > 1 ? ` = ${T(answer)}` : ''}$$ So $y$ is multiplied by $${T(answer)}$.`);
    },
    '5a'({ k, b1, c1, d1, b2, c2, d2, u }) {
      const v = 5 - u;
      const A = (b, c, d) => q(k * b ** u, c ** v * d);
      const [one, two] = [A(b1, c1, d1), A(b2, c2, d2)];
      if (one.d > 1 || two.d > 1 || one.n > 60 || two.n > 120 || b1 === b2 || c1 === c2 || d1 === d2 || b1 === c1) return null;
      return made({ b1, c1, d1, b2, c2, d2, one: one.n, u, v },
        raw`$A$ varies directly with $B^${u}$ and inversely with $C^${v}$ and $D$. If $A = ${one.n}$ when $B = ${b1}$, $C = ${c1}$ and $D = ${d1}$, what does $A$ equal when $B = ${b2}$, $C = ${c2}$ and $D = ${d2}$?`,
        number(S(two)),
        'Write the formula', raw`“Directly” goes on top and “inversely” goes on the bottom: $$A = \frac{kB^${u}}{C^${v}D}$$`,
        'Find k', raw`$$${one.n} = \frac{k \cdot ${b1 ** u}}{${c1 ** v} \cdot ${d1}}$$ $$k = \frac{${one.n} \cdot ${c1 ** v * d1}}{${b1 ** u}} = ${k}$$`,
        'Use the new numbers', raw`$$A = \frac{${k} \cdot ${b2 ** u}}{${c2 ** v} \cdot ${d2}} = ${two.n}$$`);
    },
    '5b'({ rate, men, hours, crew, time, ask }) {
      const [feet, more] = [rate * men * hours, rate * crew * time];
      if (men === crew || hours === time || feet > 3000 || more > 4000 || feet % 10 || more % 10) return null;
      const question = ask === 'feet'
        ? raw`Working at the same rate, how many feet of trench can be dug by ${crew} workers in ${time} hours?`
        : raw`Working at the same rate, how many workers are needed to dig ${commas(more)} feet of trench in ${time} hours?`;
      return made({ men, hours, feet, crew, time, more, ask },
        raw`It takes ${men} workers ${hours} hours to dig a trench ${commas(feet)} feet long. ${question}`,
        number(S(ask === 'feet' ? more : crew), { units: [ask === 'feet' ? 'feet' : 'workers'] }),
        'Find what one worker does in one hour', raw`$$${men} \cdot ${hours} = ${men * hours} \text{ worker-hours}$$ $$${feet} \div ${men * hours} = ${rate} \text{ feet for each worker-hour}$$`,
        ...(ask === 'feet' ? [
          'Count the new worker-hours', raw`$$${crew} \cdot ${time} = ${crew * time}$$`,
          'Multiply', raw`$$${crew * time} \cdot ${rate} = ${more} \text{ feet}$$`,
        ] : [
          'Find how many worker-hours are needed', raw`$$${more} \div ${rate} = ${crew * time}$$`,
          'Divide by the hours', raw`$$${crew * time} \div ${time} = ${crew} \text{ workers}$$`,
        ]));
    },
    '5c'({ up, less, items }) {
      const answer = mul(sub(div(100 + up, 100 + less), 1), 100);
      const [one, two, three] = items.split('/');
      if (up <= less || answer.d > 1) return null;
      return made({ up, less },
        raw`A ${one} costs ${up}% more than a ${two}. A ${three} costs ${less}% more than the same ${two}. By what percentage is the cost of the ${one} greater than the cost of the ${three}?`,
        number(S(answer), { units: ['%', 'percent'] }),
        `Pick an easy price for the ${two}`, raw`Say the ${two} costs \$100. Then the ${one} costs \$${100 + up} and the ${three} costs \$${100 + less}.`,
        'Compare the right two', raw`The question compares the ${one} to the **${three}**, so divide by the price of the ${three}: $$\frac{${100 + up} - ${100 + less}}{${100 + less}} = \frac{${up - less}}{${100 + less}} = ${answer.n}\%$$`,
        'Check', raw`${answer.n}% of ${100 + less} is ${tidy(((100 + less) * answer.n) / 100)}, and $${100 + less} + ${tidy(((100 + less) * answer.n) / 100)} = ${100 + up}$. The answer isn't $${up} - ${less}$, because that would be a percent of the ${two}.`);
    },
    '5d'({ a, b, c, d, k }) {
      const link = lcm(b, c);
      const [x, y, z] = [(a * link) / b, link, (d * link) / c];
      const total = k * (x + y + z);
      if (gcd(a, b) > 1 || gcd(c, d) > 1 || b === c || total > 400 || a === b || c === d) return null;
      return made({ a, b, c, d, total },
        raw`In a factory, ${a} goobers ${a === 1 ? 'is' : 'are'} made for every ${b} gibbles. For every ${c} gibbles, ${d} gimlings are made. If the factory makes ${total} of these objects in one day, how many of them are goobers?`,
        number(S(k * x), { units: ['goobers'] }),
        'Link the ratios', raw`Gibbles are in both ratios. The LCM of ${b} and ${c} is ${link}, so use ${link} gibbles in each: $$\begin{aligned} ${a} : ${b} &= ${x} : ${y} \\ ${c} : ${d} &= ${y} : ${z} \end{aligned}$$`,
        'Count the parts', raw`Goobers, gibbles and gimlings are in the ratio $${x} : ${y} : ${z}$. $$${x} + ${y} + ${z} = ${x + y + z}$$`,
        'Find the goobers', raw`$$${total} \div ${x + y + z} = ${k}$$ $$${k} \cdot ${x} = ${k * x}$$`);
    },
    '5e'({ out, back, time }, r) {
      const far = q(time * out * back, out + back);
      if (out === back || far.d > 1) return null;
      const name = r.pick(NAMES);
      return made({ out, back, time },
        raw`${name} drove to a friend's house at ${out} km/hr and came home on the same road at ${back} km/hr. If the total time on the road was ${time} hours, how many kilometers apart are the two houses?`,
        number(S(far), { units: ['km', 'kilometers'] }),
        'Write the time for each way', raw`Let $d$ be the distance. Time is distance divided by speed: $$\frac{d}{${out}} + \frac{d}{${back}} = ${time}$$`,
        'Clear the fractions', raw`Multiply by the LCM of ${out} and ${back}, which is ${lcm(out, back)}: $$${times(lcm(out, back) / out, 'd')} + ${times(lcm(out, back) / back, 'd')} = ${time * lcm(out, back)}$$`,
        'Solve', raw`$$${lcm(out, back) / out + lcm(out, back) / back}d = ${time * lcm(out, back)}$$ $$d = ${far.n}$$`,
        'Check', raw`$${far.n} \div ${out} = ${T(div(far, out))}$ and $${far.n} \div ${back} = ${T(div(far, back))}$ hours. Together that is ${time}. Using the average speed $${(out + back) / 2}$ doesn't work, because more time is spent at the slower speed.`);
    },
    '5f'({ tops, bottoms, share }) {
      const list = tops.map((t, i) => q(t * share, bottoms[i])).sort((a, b) => size(a) - size(b));
      const [down, up] = [list.map((f) => f.n).reduce(gcd), list.map((f) => f.d).reduce(lcm)];
      const k = q(up, down);
      if (down === 1 || k.d === 1 || up > 1000 || up < 30 || list.some((f) => f.d === 1 || f.d > 60) || new Set(list.map((f) => f.d)).size < 3) return null;
      return made({ list: list.map(S) },
        raw`Find the smallest positive number such that if each of the following fractions were multiplied by it, the products would each be a whole number: $$${list.map((f) => raw`\frac{${f.n}}{${f.d}}`).join(raw`, \quad `)}$$`,
        number(S(k)),
        'See what the number needs', raw`Call it $\frac nd$ in lowest terms. To cancel each bottom, $n$ must be a multiple of all three bottoms. To cancel $d$, it must divide all three tops.`,
        'Make the top as small as it can be', raw`The LCM of ${listed(list.map((f) => f.d))} is ${up}.`,
        'Make the bottom as big as it can be', raw`The GCF of ${listed(list.map((f) => f.n))} is ${down}.`,
        'Write the number', raw`$$${T(k)}$$ The products are ${listed(list.map((f) => `$${T(mul(f, k))}$`))}.`);
    },
    '5g'({ start, digit }) {
      const x = add(q(start, 100), q(digit, 900));
      if (x.d > 180 || digit === 9 || start % 11 === 0 && start / 11 === digit || start % 10 === digit) return null;
      const shown = raw`0.${String(start).padStart(2, '0')}\overline{${digit}}`;
      const top = start * 10 + digit - start;
      return made({ start, digit },
        raw`Find the fractional equivalent of $${shown}$ in simplest form.`,
        number(S(x)),
        'Name it', raw`Let $x = ${shown}$. Only the ${digit} repeats.`,
        'Line up the repeating parts', raw`Multiply by 1000 and by 100, so that the same digits come after the decimal point: $$\begin{aligned} 1000x &= ${start * 10 + digit}.\overline{${digit}} \\ 100x &= ${start}.\overline{${digit}} \end{aligned}$$`,
        'Subtract', raw`The repeating parts cancel: $$900x = ${start * 10 + digit} - ${start} = ${top}$$`,
        'Simplify', raw`$$x = \frac{${top}}{900} = ${T(x)}$$`);
    },
  },

  sequences: {
    '3a'({ a, d, count }) {
      const last = a + (count - 1) * d;
      if (Math.abs(last) > 1200) return null;
      const list = [0, 1, 2].map((i) => a + i * d);
      return made({ list, last },
        raw`In the arithmetic sequence that begins $${list.join(', ')}, \ldots$, which term is $${last}$?`,
        number(String(count)),
        'Find the common difference', raw`$$${list[1]} - ${par(list[0])} = ${d}$$`,
        'Count the steps', raw`From $${a}$ to $${last}$ is $$${last} - ${par(a)} = ${last - a}$$ $$${last - a} \div ${par(d)} = ${count - 1} \text{ steps}$$`,
        'Add 1 for the first term', raw`The first term comes before any steps, so $${last}$ is term number $$${count - 1} + 1 = ${count}$$`);
    },
    '3b'({ a, d, n, half }) {
      const step = q(d, half);
      const list = [0, 1, 2].map((i) => add(a, mul(step, i)));
      const answer = add(a, mul(step, n - 1));
      if (step.d !== half) return null;
      return made({ list: list.map(S), n },
        raw`Find the ${nth(n)} term of the arithmetic sequence whose first three terms are ${listed(list.map((x) => `$${T(x)}$`))}.`,
        number(S(answer)),
        'Find the common difference', raw`$$${T(list[1])} - ${par(list[0])} = ${T(step)}$$`,
        'Count the steps', raw`From the 1st term to the ${nth(n)} there are $${n} - 1 = ${n - 1}$ steps.`,
        'Add them on', raw`$$${T(list[0])} + ${n - 1}\left(${T(step)}\right) = ${T(list[0])}${plus(mul(step, n - 1))} = ${T(answer)}$$`);
    },
    '3c'({ a, d, half, means }) {
      const step = q(d, half);
      const end = add(a, mul(step, means + 1));
      if (step.d !== half || end.d > 1) return null;
      const list = range(1, means).map((i) => add(a, mul(step, i)));
      const letters = ['a', 'b', 'c', 'd'].slice(0, means).join(', ');
      return made({ a, end: end.n, means },
        raw`Insert ${means} arithmetic means between $${a}$ and $${end.n}$. Write your answer in order, as $(${letters})$.`,
        pair(...list.map(S)),
        'Know what it means', raw`The ${means} new numbers go in between, so that all ${means + 2} numbers make an arithmetic sequence.`,
        'Find the common difference', raw`From the first number to the last there are $${means} + 1 = ${means + 1}$ steps: $$\frac{${end.n} - ${par(a)}}{${means + 1}} = ${T(step)}$$`,
        'Add it again and again', raw`$$${[q(a), ...list, end].map(T).join(', \\;')}$$ The last one is $${end.n}$, which checks.`);
    },
    '3d'({ k, n }) {
      const total = (k * n * (n + 1)) / 2;
      return made({ k, n },
        raw`Find the sum of the first ${n} positive multiples of ${k}.`,
        number(S(total)),
        'Take out what they share', raw`$$${k} + ${2 * k} + ${3 * k} + \cdots + ${k * n}$$ $$= ${k}(1 + 2 + 3 + \cdots + ${n})$$`,
        'Add the whole numbers', raw`Pair the first with the last: $$1 + 2 + \cdots + ${n} = \frac{${n} \cdot ${n + 1}}{2} = ${(n * (n + 1)) / 2}$$`,
        'Multiply', raw`$$${k} \cdot ${(n * (n + 1)) / 2} = ${total}$$`);
    },
    '3e'({ a, m, c, n }) {
      const list = [a];
      while (list.length < n) list.push(m * list.at(-1) + c);
      if (Math.abs(list.at(-1)) > 1500 || list[1] === a) return null;
      const words = `${Math.abs(c)} ${c > 0 ? 'more' : 'less'} than ${m === 2 ? 'twice' : `${m} times`}`;
      return made({ a, m, c, n },
        raw`Each term of a sequence of numbers is ${words} the term before it. If the first term of the sequence is ${a}, find the value of the ${nth(n)} term.`,
        number(S(list.at(-1))),
        'Write the rule', raw`To get the next term, multiply by ${m}, then ${c > 0 ? 'add' : 'subtract'} ${Math.abs(c)}.`,
        'Use it one term at a time', raw`$$\begin{array}{c|l} \text{term} & \text{value} \\ \hline 1 & ${a} \\ ${list.slice(1).map((x, i) => `${i + 2} & ${m}(${list[i]})${plus(c)} = ${x}`).join(raw` \\ `)} \end{array}$$`,
        'Read the answer', raw`The ${nth(n)} term is $${list.at(-1)}$. This sequence isn't arithmetic or geometric, so there is no shortcut from those.`);
    },
    '4a'({ a, d, one, gap, ask }) {
      const two = one + gap;
      const at = (k) => a + (k - 1) * d;
      if ([one, two].includes(ask) || Math.abs(at(ask)) > 1500 || Math.abs(at(one)) > 500 || Math.abs(at(two)) > 800) return null;
      return made({ one, two, first: at(one), second: at(two), ask },
        raw`The ${nth(one)} term of an arithmetic sequence is $${at(one)}$. The ${nth(two)} term is $${at(two)}$. Find the ${nth(ask)} term.`,
        number(S(at(ask))),
        'Find the common difference', raw`From the ${nth(one)} term to the ${nth(two)} there are ${gap} steps: $$\frac{${at(two)} - ${par(at(one))}}{${gap}} = \frac{${at(two) - at(one)}}{${gap}} = ${d}$$`,
        `Go to the ${nth(ask)} term`, raw`From the ${nth(two)} term to the ${nth(ask)} is $${ask} - ${two} = ${ask - two}$ steps: $$${at(two)}${plus(ask - two)}(${d}) = ${at(two)}${plus((ask - two) * d)} = ${at(ask)}$$`,
        'Check with the other term', raw`$$${at(one)}${plus(ask - one)}(${d}) = ${at(one)}${plus((ask - one) * d)} = ${at(ask)}$$`);
    },
    '4b'({ first, top, low, n }) {
      const r = q(top, low);
      const total = div(first, sub(1, r));
      const answer = mul(first, pow(r, n - 1));
      if (top >= low || r.d !== low || total.d > 1 || answer.d > 300) return null;
      return made({ first, total: total.n, n },
        raw`An infinite geometric series has a sum of ${total.n} and a first term of ${first}. What is the ${nth(n)} term of the series?`,
        number(S(answer)),
        'Use the formula for the sum', raw`The sum is $\dfrac{a}{1 - r}$, where $a$ is the first term and $r$ is the ratio: $$\frac{${first}}{1 - r} = ${total.n}$$`,
        'Find r', raw`$$1 - r = \frac{${first}}{${total.n}} = ${T(q(first, total.n))}$$ $$r = ${T(r)}$$`,
        `Find the ${nth(n)} term`, raw`Multiply by $r$ a total of ${n - 1} times: $$${first}\left(${T(r)}\right)^${n - 1} = ${first} \cdot ${T(pow(r, n - 1))} = ${T(answer)}$$`);
    },
    '4c'({ a, d, one, gap, n }) {
      const two = one + gap;
      const at = (k) => a + (k - 1) * d;
      const total = (n * (at(1) + at(n))) / 2;
      if (n <= two || one === 1 || Math.abs(total) > 20000) return null;
      return made({ one, two, first: at(one), second: at(two), n },
        raw`The ${nth(one)} and ${nth(two)} terms of an arithmetic sequence are $${at(one)}$ and $${at(two)}$. Find the sum of the first ${n} terms.`,
        number(S(total)),
        'Find the common difference', raw`$$\frac{${at(two)} - ${par(at(one))}}{${two} - ${one}} = \frac{${at(two) - at(one)}}{${gap}} = ${d}$$`,
        'Find the first and last terms', raw`Go back ${one - 1} step${one === 2 ? '' : 's'} from the ${nth(one)} term: $$${at(one)} - ${one - 1}(${d}) = ${a}$$ Go ${n - 1} steps on from the first: $$${a} + ${n - 1}(${d}) = ${at(n)}$$`,
        'Add them all', raw`The sum is the average of the first and last, times how many there are: $$\frac{${a}${plus(at(n))}}{2} \cdot ${n} = ${total}$$`);
    },
    '4d'({ k, top, low, one, gap }) {
      const r = q(top, low);
      const first = k * low ** (one + gap - 1);
      const at = (n) => size(mul(first, pow(r, n - 1)));
      const two = one + gap;
      if (r.d !== low || top === low || first > 3000 || at(two) > 3000 || first < 8) return null;
      return made({ one, two, first: at(one), second: at(two) },
        raw`All the terms of a geometric sequence are positive. The ${nth(one)} term is ${at(one)} and the ${nth(two)} term is ${at(two)}. Find the first term.`,
        number(S(first)),
        'Find the ratio', raw`From the ${nth(one)} term to the ${nth(two)}, you multiply by $r$ a total of ${gap} times: $$r^${gap} = \frac{${at(two)}}{${at(one)}} = ${T(pow(r, gap))}$$ $$r = ${T(r)}$$`,
        'Go back to the first term', raw`Divide by $r$ ${one === 2 ? 'once' : `a total of ${one - 1} times`}: $$${at(one)} \cdot ${one === 2 ? T(div(1, r)) : raw`\left(${T(div(1, r))}\right)^${one - 1}`} = ${first}$$`);
    },
    '4e'({ g, x, y, c }) {
      const [u, v, w] = [g * x * x - c, g * x * y - c, g * y * y - c];
      if (x >= y || gcd(x, y) > 1 || u < 5 || w > 300) return null;
      return made({ u, v, w },
        raw`By adding the same number to each of ${listed([u, v, w])}, a geometric sequence results. What number must be added?`,
        number(S(c)),
        'Write what geometric means', raw`Let $c$ be the number. In a geometric sequence the middle term squared is the product of the other two: $$(${v} + c)^2 = (${u} + c)(${w} + c)$$`,
        'Multiply out', raw`$$c^2 + ${2 * v}c + ${v * v} = c^2 + ${u + w}c + ${u * w}$$`,
        'Solve', raw`The $c^2$ cancels: $$${v * v - u * w} = ${times(u + w - 2 * v, 'c')}$$ $$c = ${c}$$`,
        'Check', raw`The numbers become ${listed([u + c, v + c, w + c])}, and each one is $${T(q(y, x))}$ times the one before.`);
    },
    '4f'({ k, n, what }) {
      const left = pow(q(k - 1, k), n);
      if (left.d > 3000) return null;
      const part = ['', '', '', 'One-third', 'One-fourth', 'One-fifth', 'One-sixth', 'One-seventh', 'One-eighth'][k];
      const [text, each, thing] = {
        pump: [raw`A science lab has a vacuum pump. ${part} of the air in a tank is removed with each stroke of the pump. What fractional part of the original air remains in the tank after ${n} strokes?`, 'stroke', 'air'],
        light: [raw`Light shines through colored glass. ${part} of the light is lost in each sheet of glass. What fractional part of the original light gets through ${n} sheets?`, 'sheet', 'light'],
        paint: [raw`${part} of the paint in a can is used each day. What fractional part of the original paint is left after ${n} days?`, 'day', 'paint'],
      }[what];
      return made({ k, n }, text, number(S(left)),
        'Look at what stays', raw`If $\frac1{${k}}$ is taken away, $\frac{${k - 1}}{${k}}$ stays. The next ${each} takes $\frac1{${k}}$ of what is **left**, not of what was there at the start.`,
        'Multiply once for each time', raw`$$\left(\tfrac{${k - 1}}{${k}}\right)^${n} = ${T(left)}$$ of the ${thing} is left. Subtracting $\frac1{${k}}$ each time is the common mistake.`);
    },
    '5a'({ h, top, low }) {
      const r = q(top, low);
      const up = div(mul(h, r), sub(1, r));
      const total = add(h, mul(2, up));
      if (top >= low || r.d !== low || total.d > 1) return null;
      return made({ h, top, low },
        raw`A certain type of ball can rebound $${T(r)}$ of the distance that it falls. If it is dropped from ${h} feet above the ground, how many feet will it travel before it comes to rest?`,
        number(S(total), { units: ['feet', 'ft'] }),
        'Split the trip', raw`The ball falls ${h} feet once. After that, each bounce goes up and then down the same distance, so every bounce counts twice.`,
        'Add the bounces going up', raw`The first bounce is $${h} \cdot ${T(r)} = ${T(mul(h, r))}$ feet, and each one after is $${T(r)}$ of the one before. That is an infinite geometric series: $$\frac{${T(mul(h, r))}}{1 - ${T(r)}} = ${T(up)}$$`,
        'Put it together', raw`$$${h} + 2(${T(up)}) = ${total.n} \text{ feet}$$`);
    },
    '5b'({ a, r, one, gap }) {
      const two = one + gap;
      const at = (n) => a * r ** (n - 1);
      if (at(two) > 60000) return null;
      const second = one % 2 ? a : -a; // the first term when the ratio is -r
      const sums = [a + a * r + a * r * r, second - second * r + second * r * r];
      return made({ one, two, first: at(one), second: at(two) },
        raw`The ${nth(one)} term of a geometric sequence is ${commas(at(one))}. The ${nth(two)} term is ${commas(at(two))}. What are all possible sums of the first three terms?`,
        values(...sums.map(S)),
        'Find the ratio', raw`From the ${nth(one)} term to the ${nth(two)}, you multiply by $r$ a total of ${gap} times: $$r^${gap} = \frac{${at(two)}}{${at(one)}} = ${r ** gap}$$ The power is even, so $r$ can be $${r}$ **or** $-${r}$.`,
        `Use r = ${r}`, raw`Divide the ${nth(one)} term by $${r}^${one - 1}$: the first term is ${a}. $$${a} + ${a * r} + ${a * r * r} = ${sums[0]}$$`,
        `Use r = −${r}`, raw`Divide by $(-${r})^${one - 1}$: the first term is $${second}$. $$${second}${plus(-second * r)}${plus(second * r * r)} = ${sums[1]}$$`);
    },
    '5c'({ d, n, more }) {
      const m = n + more;
      // the sum of n terms is n(2a - (n - 1)d)/2, and it is the same for m when 2a = (n + m - 1)d
      const a = ((n + m - 1) * d) / 2;
      const total = (n * m * d) / 2;
      if (!whole(a, total) || a > 150) return null;
      return made({ a, d, total },
        raw`The first three terms of an arithmetic sequence are ${listed([a, a - d, a - 2 * d])}. There are two values of $n$ such that the sum of the first $n$ terms is ${total}. Find the sum of the two values of $n$.`,
        number(S(n + m)),
        'Write the sum of n terms', raw`The last of $n$ terms is $${a} - ${times(d, '(n - 1)')}$, so the sum is $$\frac{n\left[${a} + ${a} - ${times(d, '(n - 1)')}\right]}{2} = \frac{n(${2 * a + d} - ${times(d, 'n')})}{2}$$`,
        'Set it equal to the sum', raw`$$n(${2 * a + d} - ${times(d, 'n')}) = ${2 * total}$$ $$${times(d, 'n^2')} - ${2 * a + d}n + ${2 * total} = 0$$${d > 1 ? raw` $$n^2 - ${n + m}n + ${n * m} = 0$$` : ''}`,
        'Factor', raw`$$(n - ${n})(n - ${m}) = 0$$ $n$ is ${n} or ${m}. Both work because terms ${n + 1} to ${m} go from positive to negative and add to 0.`,
        'Add the two values', raw`$$${n} + ${m} = ${n + m}$$`);
    },
    '5d'({ k, top, low }) {
      const r = q(top, low);
      const first = k * low * low;
      const [three, five] = [mul(first, pow(r, 2)), mul(first, pow(r, 4))];
      const sums = [div(first, sub(1, r)), div(first, add(1, r))];
      if (top >= low || r.d !== low || five.d > 30 || sums.some((x) => x.d > 1)) return null;
      return made({ three: S(three), five: S(five) },
        raw`Find all possible values of the sum of an infinite geometric series whose 3rd term is $${T(three)}$ and whose 5th term is $${T(five)}$.`,
        values(...sums.map(S)),
        'Find the ratio', raw`From the 3rd term to the 5th, you multiply by $r$ twice: $$r^2 = ${T(five)} \div ${T(three)} = ${T(pow(r, 2))}$$ So $r$ is $${T(r)}$ **or** $-${T(r)}$.`,
        'Find the first term', raw`Divide the 3rd term by $r^2$. It is the same for both: $$${T(three)} \div ${T(pow(r, 2))} = ${first}$$`,
        'Use the formula for both', raw`The sum is $\dfrac{a}{1 - r}$: $$\frac{${first}}{1 - ${T(r)}} = ${T(sums[0])} \qquad \frac{${first}}{1 + ${T(r)}} = ${T(sums[1])}$$`);
    },
    '5e'({ m, p, low, wide }) {
      const high = low + wide;
      const both = lcm(m, p);
      const list = (k) => range(Math.ceil(low / k), Math.floor(high / k)).map((i) => i * k);
      const [all, out] = [list(m), list(both)];
      if (p % m === 0 || m % p === 0 || all.length < 9 || out.length < 3 || low % m === 0 && high % m === 0) return null;
      const add2 = (l) => raw`\frac{${l[0]} + ${l.at(-1)}}{2} \cdot ${l.length} = ${sum(l)}`;
      return made({ m, p, low, high },
        raw`Find the sum of the multiples of ${m} from ${low} to ${high} which are not divisible by ${p}.`,
        number(S(sum(all) - sum(out))),
        `Add all the multiples of ${m}`, raw`They go from ${all[0]} to ${all.at(-1)}. There are $\frac{${all.at(-1)} - ${all[0]}}{${m}} + 1 = ${all.length}$ of them: $$${add2(all)}$$`,
        'Find the ones to take out', raw`A number that is a multiple of ${m} and of ${p} is a multiple of their LCM, ${both}. Those are ${listed(out)}: $$${out.join(' + ')} = ${sum(out)}$$`,
        'Subtract', raw`$$${sum(all)} - ${sum(out)} = ${sum(all) - sum(out)}$$`);
    },
    '5f'({ a, more }) {
      const b = 2 * a + more;
      const x = q(a * a, more);
      const r = div(add(x, a), x);
      const answer = mul(x, pow(r, 3));
      if (answer.d > 8 || x.d > 4 || x.n > 60) return null;
      return made({ a, b },
        raw`$x$, $x + ${a}$, and $x + ${b}$ are the first three terms of a geometric sequence. Find the value of the fourth term.`,
        number(S(answer)),
        'Write what geometric means', raw`The ratios between neighbors are equal: $$\frac{x + ${a}}{x} = \frac{x + ${b}}{x + ${a}}$$`,
        'Cross multiply and solve', raw`$$(x + ${a})^2 = x(x + ${b})$$ $$x^2 + ${2 * a}x + ${a * a} = x^2 + ${b}x$$ $$${a * a} = ${times(more, 'x')}$$ $$x = ${T(x)}$$`,
        'Find the ratio', raw`The terms are ${listed([x, add(x, a), add(x, b)].map((t) => `$${T(t)}$`))}. Each one is $${T(r)}$ times the one before.`,
        'Find the fourth term', raw`$$${T(add(x, b))} \cdot ${T(r)} = ${T(answer)}$$`);
    },
  },

  counting: {
    '3a'({ n, jobs, group }) {
      const list = ['president', 'vice president', 'secretary', 'treasurer', 'historian'].slice(0, jobs);
      const answer = perm(n, jobs);
      return made({ n, jobs },
        raw`A ${group} has ${n} members. They will choose a ${listed(list)}. No one can have more than one of these jobs. How many different ways can the jobs be filled?`,
        number(S(answer)),
        'Decide if order matters', raw`It does. The same people in different jobs is a different choice.`,
        'Fill the jobs one at a time', raw`There are ${n} choices for ${list[0]}. That person is taken, so there are ${n - 1} for ${list[1]}, and so on: $$${dots(falling(n, jobs))} = ${answer}$$`);
    },
    '3b'({ n, k, group }) {
      const answer = choose(n, k);
      if (k > n - 3 || answer > 6000) return null;
      const [who, what] = { students: ['students', 'committee'], players: ['players', 'team'], singers: ['singers', 'group'] }[group];
      return made({ n, k },
        raw`From ${n} ${who}, a ${what} of ${k} will be chosen. How many different ${what}s are possible?`,
        number(S(answer)),
        'Decide if order matters', raw`It doesn't. The same ${k} ${who} in a different order are still the same ${what}, so this is a combination.`,
        'Count them in order first', raw`$$${dots(falling(n, k))} = ${perm(n, k)}$$`,
        'Divide out the orders', raw`Each ${what} was counted once for every order of its ${k} ${who}, which is $${k}! = ${factorial(k)}$ times: $$${perm(n, k)} \div ${factorial(k)} = ${answer}$$`);
    },
    '3c'({ word }) {
      const again = repeats(word);
      const answer = factorial(word.length) / product(again.map(([, k]) => factorial(k)));
      return made({ word },
        raw`In how many distinguishable ways can the letters of the word “${word}” be arranged?`,
        number(S(answer)),
        'Arrange them as if they were all different', raw`There are ${word.length} letters: $${word.length}! = ${factorial(word.length)}$.`,
        'Look for repeated letters', raw`There are ${sayRepeats(word)}. Trading places between letters that look the same doesn't make a new arrangement.`,
        'Divide out the copies', raw`$$\frac{${word.length}!}{${again.map(([, k]) => `${k}!`).join(raw` \cdot `)}} = \frac{${factorial(word.length)}}{${product(again.map(([, k]) => factorial(k)))}} = ${answer}$$`);
    },
    '3d'({ a, b, n, k }) {
      const less = k - 1;
      const c = mul(choose(n, less), pow(a, n - less), pow(b, less));
      const letters = `${up('x', n - less)}${up('y', less)}`;
      if (k > n || Math.abs(c.n) > 20000 || c.d > 1 || gcd(a, b) > 1) return null;
      return made({ a, b, n, k },
        raw`Find the ${nth(k)} term in the expansion of $(${terms([a, 'x'], [b, 'y'])})^${n}$. Express your answer in simplest form.`,
        expression(mono(c, letters)),
        'Find the powers', raw`The first term has $y$ to the 0 power, so the ${nth(k)} term has the second part to the power ${less}. The powers add to ${n}, so the first part has the power ${n - less}.`,
        'Find how many ways', raw`Choose which ${less} of the ${n} factors give the second part: $${chosen(n, less)}$.${swap(n, less)}`,
        'Put it together', raw`Each power goes on the number **and** the letter: $$${choose(n, less)}(${times(a, 'x')})^${n - less}(${times(b, 'y')})^${less}$$ $$= ${choose(n, less)} \cdot ${times(a ** (n - less), up('x', n - less))} \cdot ${b ** less < 0 ? `(${times(b ** less, up('y', less))})` : times(b ** less, up('y', less))}$$ $$= ${times(c, letters)}$$`);
    },
    '3e'({ n, rule }, r) {
      const name = r.pick(NAMES);
      const rest = factorial(n - 1);
      const [spots, words] = {
        first: [n - 1, 'cannot be first'], last: [n - 1, 'cannot be last'], ends: [2, 'must be at one of the ends'], inside: [n - 2, 'cannot be at either end'],
      }[rule];
      const answer = spots * rest;
      return made({ n, rule },
        raw`In how many ways can ${n} students be placed in a line, from first to last, if ${name}, one of the students, ${words}?`,
        number(S(answer)),
        'Place the one with the rule first', raw`There are ${n} places in line. ${name} ${words}, so there ${spots === 1 ? 'is' : 'are'} ${spots} place${spots === 1 ? '' : 's'} to stand.`,
        'Place everyone else', raw`The other ${n - 1} students can take the other ${n - 1} places in any order: $${n - 1}! = ${rest}$.`,
        'Multiply', raw`$$${spots} \cdot ${rest} = ${answer}$$`);
    },
    '3f'({ a, b, c }) {
      const answer = a * b + a * c + b * c;
      return made({ a, b, c },
        raw`Students from three schools meet: ${a} from Central High, ${b} from Washington High and ${c} from North High. Each student shakes hands once with each student from the **other** schools. How many handshakes take place?`,
        number(S(answer)),
        'Go one pair of schools at a time', raw`Each student of one school shakes hands with every student of the other, so multiply: $$\begin{aligned} \text{Central and Washington: } & ${a} \cdot ${b} = ${a * b} \\ \text{Central and North: } & ${a} \cdot ${c} = ${a * c} \\ \text{Washington and North: } & ${b} \cdot ${c} = ${b * c} \end{aligned}$$`,
        'Add', raw`$$${a * b} + ${a * c} + ${b * c} = ${answer}$$ Each handshake was counted once, so there is nothing to divide by.`);
    },
    '3g'({ girls, boys, g, b }) {
      const answer = choose(girls, g) * choose(boys, b);
      if (g > girls - 2 || b > boys - 1 || girls === boys || answer > 10000) return null;
      return made({ girls, boys, g, b },
        raw`A team of ${g} girls and ${b} boys is selected from ${girls} girls and ${boys} boys. How many different teams can be made?`,
        number(S(answer)),
        'Choose the girls', raw`Order doesn't matter: $$${chosen(girls, g)}$$`,
        'Choose the boys', raw`$$${chosen(boys, b)}$$`,
        'Multiply', raw`Any choice of girls can go with any choice of boys: $$${choose(girls, g)} \cdot ${choose(boys, b)} = ${answer}$$`);
    },
    '4a'({ a, u, b, v, n, k }) {
      const c = mul(choose(n, k), pow(a, n - k), pow(b, k));
      const power = u * (n - k) - v * k;
      if (k < 1 || k >= n || power < 1 || Math.abs(c.n) > 20000 || (u === 1 && v === 1 && Math.abs(a) === 1 && Math.abs(b) === 1)) return null;
      const X = up('x', power);
      return made({ a, u, b, v, n, power },
        raw`What is the coefficient of the term containing $${X}$ in the expansion of $\left(${times(a, up('x', u))} ${b < 0 ? '-' : '+'} \dfrac{${Math.abs(b)}}{${up('x', v)}}\right)^${n}$?`,
        number(S(c)),
        'Write the power of x in any term', raw`If the second part is used $k$ times, the first is used $${n} - k$ times. The second part has $x$ on the bottom, so its power is $-${v}$: $$${u === 1 ? `(${n} - k)` : `${u}(${n} - k)`} - ${times(v, 'k')} = ${n * u} - ${u + v}k$$`,
        'Find k', raw`$$${n * u} - ${u + v}k = ${power}$$ $$k = ${k}$$`,
        'Find the coefficient', raw`The number of ways is $${chosen(n, k)}$.${swap(n, k)} $$${choose(n, k)} \cdot ${raised(a, n - k)} \cdot ${raised(b, k)} = ${S(c)}$$`);
    },
    '4b'({ a, u, b, v, m, half }) {
      // the term without x uses the first part v' times and the second u' times
      const g = gcd(u, v);
      const [first, k] = [(v / g) * m, (u / g) * m];
      const n = first + k;
      const second = q(b, half);
      const c = mul(choose(n, k), pow(a, first), pow(second, k));
      if (n < 5 || n > 12 || Math.abs(c.n) > 130000 || c.d > 700 || second.d !== half) return null;
      const low = half > 1 ? `${half}${up('x', v)}` : up('x', v);
      return made({ a, u, b: S(second), v, n },
        raw`Find the value of the term containing no variables in the expansion of $$\left(${times(a, up('x', u))} ${b < 0 ? '-' : '+'} \frac{${Math.abs(b)}}{${low}}\right)^{${n}}$$`,
        number(S(c)),
        'Write the power of x in any term', raw`If the second part is used $k$ times, the first is used $${n} - k$ times. $$${u === 1 ? `(${n} - k)` : `${u}(${n} - k)`} - ${times(v, 'k')} = ${n * u} - ${u + v}k$$`,
        'Make the power 0', raw`A term with no $x$ has $x^0$: $$${n * u} - ${u + v}k = 0$$ $$k = ${k}$$`,
        'Find the term', raw`The number of ways is $${chosen(n, k)}$.${swap(n, k)} $$${choose(n, k)} \cdot ${raised(a, first)} \cdot ${raised(second, k)} = ${T(c)}$$`);
    },
    '4c'({ a, b, n, p }) {
      const c = (power) => choose(n, power) * a ** power * b ** (n - power);
      const answer = c(p) + c(p + 1);
      if (p + 1 > n || Math.abs(a) === 1 && Math.abs(b) === 1 || gcd(a, b) > 1 || Math.abs(answer) > 20000) return null;
      const line = (power) => raw`x^${power}: \quad & ${[choose(n, power) === 1 ? null : choose(n, power), raised(a, power), n - power ? raised(b, n - power) : null].filter(Boolean).join(raw` \cdot `)} = ${c(power)}`;
      return made({ a, b, n, p },
        raw`Find the sum of the coefficients of the terms containing $x^${p}$ and $x^${p + 1}$ in the expansion of $(${terms([a, 'x'], [b, 'y'])})^${n}$.`,
        number(S(answer)),
        'See how each term is made', raw`To get $x^${p}$, use $${times(a, 'x')}$ from ${p} of the ${n} factors, and $${times(b, 'y')}$ from the other ${n - p}.`,
        'Find both coefficients', raw`Multiply the number of ways by the powers of ${a} and $${b}$: $$\begin{aligned} ${line(p)} \\ ${line(p + 1)} \end{aligned}$$`,
        'Add', raw`$$${c(p)}${plus(c(p + 1))} = ${answer}$$`);
    },
    '4d'({ n, a }) {
      const c = ((n * (n - 1)) / 2) * a * a;
      return made({ a, c },
        raw`Find $n$ if the coefficient of the third term in the expansion of $(x + ${times(a, 'y')})^n$ is ${c}.`,
        number(String(n)),
        'Write the third term', raw`The third term has $${times(a, 'y')}$ to the power 2, and there are $\frac{n(n - 1)}{2}$ ways to choose it: $$\frac{n(n - 1)}{2} \cdot ${a}^2 = ${c}$$`,
        'Simplify', raw`$$n(n - 1) = \frac{2 \cdot ${c}}{${a * a}} = ${n * (n - 1)}$$`,
        'Find two whole numbers in a row', raw`$$${n} \cdot ${n - 1} = ${n * (n - 1)}$$ So $n = ${n}$.`);
    },
    '4e'({ a, b, c, what }) {
      const all = (a + 1) * (b + 1) * (c + 1);
      const [thing, one, x, y, z, item] = {
        fruit: ['A grocery makes fruit baskets', 'basket', 'apples', 'pears', 'oranges', 'piece of fruit'],
        flowers: ['A florist makes bouquets', 'bouquet', 'roses', 'lilies', 'daisies', 'flower'],
        snacks: ['A store makes snack bags', 'bag', 'cookies', 'pretzels', 'mints', 'snack'],
      }[what];
      return made({ a, b, c },
        raw`${thing} using as many as ${a} ${x}, ${b} ${y}, and ${c} ${z}. A ${one} must contain at least one ${item}. Two ${one}s are different if they don't have the same number of each. How many different ${one}s are possible?`,
        number(S(all - 1)),
        'Count the choices for each', raw`“As many as ${a}” includes 0, so there are ${a + 1} choices for the ${x}, ${b + 1} for the ${y} and ${c + 1} for the ${z}.`,
        'Multiply', raw`$$${a + 1} \cdot ${b + 1} \cdot ${c + 1} = ${all}$$`,
        'Take out the empty one', raw`One of those has 0 of everything, and that isn't allowed: $$${all} - 1 = ${all - 1}$$`);
    },
    '4f'({ groups, each, places }) {
      const n = groups * each;
      const left = range(0, groups - 1).map((i) => n - i * each);
      const ways = left.map((m) => choose(m, each));
      const answer = product(ways);
      if (n > 12 || answer > 100000 || n < 6) return null;
      const many = ['', '', 'two', 'three', 'four'][groups];
      return made({ groups, each },
        raw`${n} people split up into ${many} groups of ${each}. Each group goes to clean a different ${places}, out of ${many} ${places === 'beach' ? 'beaches' : `${places}s`}. In how many ways can the groups be made and sent out?`,
        number(S(answer)),
        `Choose the group for each ${places}`, raw`Order inside a group doesn't matter: $$\begin{aligned} ${left.map((m, i) => raw`\text{${nth(i + 1)} ${places}:} \quad & ${m === each ? `1 \\text{ way, the ${each} left}` : chosen(m, each)}`).join(raw` \\ `)} \end{aligned}$$`,
        'Multiply', raw`$$${dots(ways)} = ${answer}$$ The ${places === 'beach' ? 'beaches' : `${places}s`} are different, so don't divide by the orders of the groups.`);
    },
    '4g'({ days, who }, r) {
      const n = range(3, 60).find((k) => (k * (k - 1)) / 2 >= days);
      const name = r.pick(NAMES);
      const close = ((n - 1) * (n - 2)) / 2;
      return made({ days },
        raw`Every school day, Coach ${name} picks a two-student team to ${who}. The team must be a different pair of students on each of the ${days} days. What is the smallest number of students that the class can have?`,
        number(String(n)),
        'Count the pairs', raw`With $n$ students there are $n$ choices for one and $n - 1$ for the other. Each pair is counted twice, so there are $\frac{n(n - 1)}{2}$ pairs.`,
        'Write what you need', raw`$$\frac{n(n - 1)}{2} \ge ${days}$$ $$n(n - 1) \ge ${2 * days}$$`,
        'Try numbers', raw`$$\begin{aligned} ${n - 1} \cdot ${n - 2} \div 2 &= ${close} \quad \text{too few} \\ ${n} \cdot ${n - 1} \div 2 &= ${(n * (n - 1)) / 2} \quad \text{enough} \end{aligned}$$ The class needs ${n} students.`);
    },
    '4h'({ letters, size: long }) {
      const vowels = [...letters].filter((x) => 'AEIOU'.includes(x));
      const c = letters.length - vowels.length;
      const middle = long === 3 ? [vowels.length] : [vowels.length, vowels.length - 1];
      const answer = c * (c - 1) * product(middle);
      if (long === 4 && vowels.length < 2 || !answer) return null;
      return made({ letters, long },
        raw`From the letters ${[...letters].join(', ')}, how many ${long === 3 ? 'three' : 'four'}-letter “words” can be formed? The word must begin and end with a consonant. The ${long === 3 ? 'middle letter must be a vowel' : 'two middle letters must be vowels'}. No letter may be used twice.`,
        number(S(answer)),
        'Sort the letters', raw`The vowels are ${listed(vowels)}, and there are ${c} consonants.`,
        'Fill the places with consonants', raw`There are ${c} choices for the first letter. One is used, so there are ${c - 1} for the last.`,
        long === 3 ? 'Fill the middle' : 'Fill the two in the middle', long === 3 ? raw`There are ${vowels.length} vowels to choose from.` : raw`There are ${vowels.length} vowels for one and ${vowels.length - 1} for the next.`,
        'Multiply', raw`$$${dots([c, ...middle, c - 1])} = ${answer}$$`);
    },
    '5a'({ n, j, gap, a }) {
      const k = j + gap;
      const c = q(choose(n, j - 1), choose(n, k - 1) * a ** gap);
      if (k > n + 1 || c.d > 4000) return null;
      const X = up('x', gap);
      return made({ n, j, k, a },
        raw`Find the quotient of the ${nth(j)} term divided by the ${nth(k)} term in the expansion of $(x + ${a})^{${n}}$. Express your answer as a single fraction with positive exponents.`,
        expression(mono(c, X)),
        `Write the ${nth(j)} term`, raw`The second part has the power ${j - 1}: $$${choose(n, j - 1)} ${raw`\cdot ${up('x', n - j + 1)}`} \cdot ${a}^${j - 1}$$`,
        `Write the ${nth(k)} term`, raw`$$${choose(n, k - 1)} ${n - k + 1 ? raw`\cdot ${up('x', n - k + 1)}` : ''} \cdot ${a}^${k - 1}$$`,
        'Divide', raw`Subtract the exponents. ${gap === 1 ? 'One $x$ is' : `There are ${gap} extra $x$’s`} on top and ${gap === 1 ? `one extra ${a}` : `${gap} extra ${a}’s`} on the bottom: $$\frac{${choose(n, j - 1)}${X}}{${choose(n, k - 1)} \cdot ${a}^${gap}} = \frac{${c.n === 1 ? '' : c.n}${X}}{${c.d}}$$`);
    },
    '5b'({ w, who }) {
      const side = choose(2 * w - 1, w);
      const answer = who === 'either' ? 2 * side : side;
      const games = range(w, 2 * w - 1);
      const end = who === 'either' ? 'How many different sequences of winners are there?' : 'How many different sequences are there in which team A wins the match?';
      return made({ w, who },
        raw`Teams A and B play until one team wins ${w} games. There are no ties. The winners are written in order, so B${'A'.repeat(w)} means that team B won the first game and lost the next ${w}. ${end}`,
        number(S(answer)),
        'Know who wins the last game', raw`When team A wins the match, A wins the last game. Before it, A won ${w - 1} games, in any order.`,
        'Count each length', raw`The match can last from ${w} to ${2 * w - 1} games. Choose which of the games before the last one A won: $$\begin{array}{c|l} \text{games} & \text{ways} \\ \hline ${games.map((g) => `${g} & ${chosen(g - 1, w - 1)}`).join(raw` \\ `)} \end{array}$$`,
        'Add', raw`$$${games.map((g) => choose(g - 1, w - 1)).join(' + ')} = ${side}$$ ${who === 'either' ? raw`Team B can win in just as many ways: $$2 \cdot ${side} = ${answer}$$` : ''}`);
    },
    '5c'({ seats, people, drivers }) {
      const rest = perm(seats - 1, people - 1);
      if (people > seats || drivers >= people || drivers * rest > 50000) return null;
      return made({ seats, people, drivers },
        raw`A car has ${seats} separate seats, and one of them is the driver's seat. ${people} friends get in to take a ride, but only ${drivers} of them can drive. How many different ways can they be seated?`,
        number(S(drivers * rest)),
        'Fill the driver’s seat first', raw`It has the strictest rule. There are ${drivers} choices.`,
        'Seat everyone else', raw`The other ${people - 1} friends choose from the ${seats - 1} seats left, one at a time: $$${dots(falling(seats - 1, people - 1))} = ${rest}$$`,
        'Multiply', raw`$$${drivers} \cdot ${rest} = ${drivers * rest}$$`);
    },
    '5d'({ n, rule }, r) {
      const [a, b, c] = r.shuffle(NAMES);
      const inside = rule === 'middle' ? 2 : 6;
      const answer = inside * factorial(n - 2);
      return made({ n, rule },
        raw`${n} friends line up to have their picture taken. ${a}, ${b} and ${c} are among them, and they want to stand next to each other${rule === 'middle' ? `, with ${c} in the middle of the other two` : ', in any order'}. How many different line-ups can be made?`,
        number(S(answer)),
        'Make the three into one block', raw`They always stay together, so count them as one. Now there are $${n} - 2 = ${n - 2}$ things to line up: $$${n - 2}! = ${factorial(n - 2)}$$`,
        'Arrange inside the block', rule === 'middle' ? raw`${c} is in the middle, so the only choice is which of the other two is on the left. That is 2 ways.` : raw`The three of them can be in any order: $3! = 6$ ways.`,
        'Multiply', raw`$$${factorial(n - 2)} \cdot ${inside} = ${answer}$$`);
    },
    '5e'({ s, j, size: k, low }) {
      const cases = range(low, k).filter((i) => i <= s && k - i <= j);
      const parts = cases.map((i) => choose(s, i) * choose(j, k - i));
      if (cases.length < 2 || s + j < k + 3 || cases[0] !== low) return null;
      return made({ s, j, k, low },
        raw`A company has ${s} senior partners and ${j} junior partners. How many different committees of ${k} partners have at least ${low} senior partners?`,
        number(S(sum(parts))),
        'List the cases', raw`“At least ${low}” means ${listed(cases, 'or')} seniors. Juniors take the other places.`,
        'Count each case', raw`Choose the seniors, then the juniors, and multiply: $$\begin{array}{c|c|l} \text{seniors} & \text{juniors} & \text{ways} \\ \hline ${cases.map((i, at) => raw`${i} & ${k - i} & ${choose(s, i)} \cdot ${choose(j, k - i)} = ${parts[at]}`).join(raw` \\ `)} \end{array}$$`,
        'Add', raw`$$${parts.join(' + ')} = ${sum(parts)}$$`);
    },
    '5f'({ faces, total }) {
      const first = range(1, faces).map((a) => range(1, faces).filter((b) => total - a - b >= 1 && total - a - b <= faces).length);
      if (total > 3 * faces - 2 || total < faces) return null;
      return made({ faces, total },
        raw`Three fair dice of different colors are rolled. Each die has the numbers 1 to ${faces} on its faces. In how many ways can the dice show a sum of ${total}?`,
        number(S(sum(first))),
        'Go by the first die', raw`The dice have different colors, so the same numbers on different dice count as different ways. If the first die is a 1, the other two must add to ${total - 1}, and so on.`,
        'Count the ways for the other two', raw`Two of these dice can make ${faces + 1} in ${faces} ways, and the count goes down by 1 for each step away from ${faces + 1}. $$\begin{array}{c|c|c} \text{first} & \text{others add to} & \text{ways} \\ \hline ${first.map((k, i) => `${i + 1} & ${total - i - 1 < 2 ? raw`\text{too few}` : total - i - 1} & ${k}`).join(raw` \\ `)} \end{array}$$`,
        'Add', raw`$$${first.join(' + ')} = ${sum(first)}$$`);
    },
    '5g'({ word }) {
      const vowels = [...word].filter((x) => 'aeiou'.includes(x)).length;
      const copies = repeats(word);
      const [ends, middle, over] = [vowels * (vowels - 1), factorial(word.length - 2), product(copies.map(([, k]) => factorial(k)))];
      if (!copies.length || vowels < 2) return null;
      return made({ word },
        raw`How many different arrangements of the letters of the word ${word.toUpperCase()} begin and end with a vowel? Use all ${word.length} letters each time.`,
        number(S((ends * middle) / over)),
        'Pretend every letter is different', raw`There are ${vowels} vowels, so there are ${vowels} choices for the first letter and ${vowels - 1} for the last: $$${vowels} \cdot ${vowels - 1} = ${ends}$$`,
        'Fill the middle', raw`The other ${word.length - 2} letters can go in any order: $${word.length - 2}! = ${middle}$. $$${ends} \cdot ${middle} = ${ends * middle}$$`,
        'Divide out the copies', raw`There are ${sayRepeats(word.toUpperCase())}. Letters that look the same can trade places without making a new arrangement: $$\frac{${ends * middle}}{${copies.map(([, k]) => `${k}!`).join(raw` \cdot `)}} = ${(ends * middle) / over}$$`);
    },
    '5h'({ s, j, o, pairs }) {
      const [all, bad] = [s * j * o, pairs * o];
      if (pairs >= Math.min(s, j)) return null;
      return made({ s, j, o, pairs },
        raw`There are ${s} seniors, ${j} juniors and ${o} sophomores in a club. A leadership team will have one member from each class. No two siblings can be on the team. Each of ${pairs} of the seniors has one sibling, and these siblings are ${pairs} different juniors. How many different teams are possible?`,
        number(S(all - bad)),
        'Count all the teams', raw`Forget about siblings for now: $$${s} \cdot ${j} \cdot ${o} = ${all}$$`,
        'Count the teams that aren’t allowed', raw`A bad team has one of the ${pairs} sibling pairs, with any of the ${o} sophomores: $$${pairs} \cdot ${o} = ${bad}$$`,
        'Subtract', raw`$$${all} - ${bad} = ${all - bad}$$`);
    },
  },

  polynomials: {
    '3a'({ list, root }) {
      const [low] = [synthetic(list, root)];
      const answer = evaluate(list, root);
      if (!list[0] || Math.abs(answer) > 400 || list.filter((c) => !c).length > 1 || !list.at(-1)) return null;
      const powers = list.map((c, i) => [c, list.length - 1 - i]).filter(([c]) => c);
      return made({ list, root },
        raw`Find the numerical remainder when $${poly(list)}$ is divided by $${poly([1, -root])}$.`,
        number(S(answer)),
        'Use the Remainder Theorem', raw`When a polynomial is divided by $x - r$, the remainder is the value of the polynomial at $x = r$. Here $${poly([1, -root])} = 0$ when $x = ${root}$.`,
        `Put in ${root}`, raw`$$${powers.map(([c, k], i) => `${i ? (c < 0 ? '- ' : '+ ') : c < 0 ? '-' : ''}${k ? `${Math.abs(c) === 1 ? '' : Math.abs(c)}(${root})${k > 1 ? `^${k}` : ''}` : Math.abs(c)}`).join(' ')}$$ $$= ${powers.map(([c, k], i) => (i ? plus(c * root ** k) : c * root ** k)).join('')} = ${answer}$$`,
        'Check with synthetic division', raw`The last number is the remainder. ${low.tex}`);
    },
    '3b'({ a, b }) {
      const at = [evaluate(a, 1), evaluate(b, 1)];
      if (!a[0] || !b[0] || a.filter((c) => !c).length + b.filter((c) => !c).length > 3 || !a.at(-1) || !b.at(-1) || at.includes(0)) return null;
      const line = (list) => list.filter((c) => c).map((c, i) => (i ? plus(c) : c)).join('');
      return made({ a, b },
        raw`Find the sum of the coefficients and the constant of the product $$(${poly(a)})(${poly(b)})$$`,
        number(S(at[0] * at[1])),
        'Use x = 1', raw`When $x = 1$, every power of $x$ is 1. So the value of a polynomial at 1 is the sum of all its coefficients and its constant. You don't have to multiply it out.`,
        'Find each part at 1', raw`$$\begin{aligned} ${line(a)} &= ${at[0]} \\ ${line(b)} &= ${at[1]} \end{aligned}$$`,
        'Multiply', raw`$$${at[0]} \cdot ${par(at[1])} = ${at[0] * at[1]}$$`);
    },
    '3c'({ a, b, m, c }) {
      // ax^2 + bx + mk + c has one root when b^2 = 4a(mk + c)
      const k = div(sub(b * b, 4 * a * c), 4 * a * m);
      if (k.d > 16 || Math.abs(k.n) > 60 || !k.n || gcd(gcd(a, b), gcd(m, c)) > 1) return null;
      const right = 4 * a * m;
      return made({ a, b, m, c },
        raw`Find the value of $k$ so that $f(x)$ has only one real zero, given that $f(x) = ${terms([a, 'x^2'], [b, 'x'], [m, 'k'], [c, ''])}$.`,
        number(S(k)),
        'Use the discriminant', raw`A quadratic $ax^2 + bx + c$ has only one zero when $b^2 - 4ac = 0$.`,
        'Put in the numbers', raw`Here the constant part is all of $${terms([m, 'k'], [c, ''])}$: $$${par(b)}^2 - 4(${a})(${terms([m, 'k'], [c, ''])}) = 0$$`,
        'Solve', raw`$$${b * b}${plus(-right).replace(/\d+$/, `${Math.abs(right)}k`)}${c ? plus(-4 * a * c) : ''} = 0$$ $$${terms([-right, 'k'])} = ${-(b * b - 4 * a * c)}$$ $$k = ${T(k)}$$`);
    },
    '3d'({ p, n }) {
      if (p === -n || p === n || !p) return null;
      const [low, high] = [Math.min(p, n, 0), Math.max(p, n, 0)];
      const list = expand([1, 0], [1, -p], [1, -n]);
      const answer = low + high * high;
      if (low === 0 || high === 0) return null;
      return made({ list },
        raw`The equation $${poly(list)} = 0$ has three real roots. Find the sum of the smallest root and the square of the largest root of the equation.`,
        number(S(answer)),
        'Factor out x', raw`Every term has an $x$: $$x(${poly(list.slice(0, 3))}) = 0$$`,
        'Factor the quadratic', raw`Two numbers that multiply to $${p * n}$ and add to $${-(p + n)}$ are $${-p}$ and $${-n}$: $$x${factor(p)}${factor(n)} = 0$$`,
        'Find the roots', raw`Each factor can be 0. The roots are $${[p, n, 0].sort(byNumber).join(', ')}$. Don't forget 0.`,
        'Answer the question', raw`$$${low} + ${high}^2 = ${low} + ${high * high} = ${answer}$$`);
    },
    '3e'({ a, b, power }) {
      const all = expand(a, b);
      const at = (list, k) => list[list.length - 1 - k] ?? 0;
      const ways = range(0, power).filter((k) => at(a, k) && at(b, power - k)).reverse();
      const answer = at(all, power);
      if (!a[0] || !b[0] || ways.length < 2 || !answer || a.includes(0) || b.includes(0)) return null;
      const X = up('x', power);
      return made({ a, b, power },
        raw`In the product of $${poly(a)}$ and $${poly(b)}$, what is the coefficient of the term containing $${X}$?`,
        number(S(answer)),
        'Find the pairs that make the power', raw`You don't need the whole product. To get $${X}$, the powers of the two terms must add to ${power}.`,
        'Multiply those pairs', raw`$$\begin{aligned} ${ways.map((k) => raw`(${times(at(a, k), up('x', k)) || at(a, k)}${k ? '' : at(a, k) ** 2 === 1 ? '1' : ''})(${power - k ? times(at(b, power - k), up('x', power - k)) : at(b, power - k)}) &= ${times(at(a, k) * at(b, power - k), X)}`).join(raw` \\ `)} \end{aligned}$$`,
        'Add the coefficients', raw`$$${ways.map((k, i) => (i ? plus(at(a, k) * at(b, power - k)) : at(a, k) * at(b, power - k))).join('')} = ${answer}$$`);
    },
    '3f'({ by, quotient, rest }) {
      const list = expand(by, quotient);
      rest.forEach((c, i) => { list[list.length - rest.length + i] += c; });
      if (!by.at(-1) || !quotient[0] || !rest[0] || !quotient.at(-1) || list.some((c) => Math.abs(c) > 60)) return null;
      return made({ list, by },
        raw`Find the remainder when $${poly(list)}$ is divided by $${poly(by)}$.`,
        expression(poly(rest)),
        'Divide the first terms', raw`At each step, divide the first term of what is left by $${times(by[0], 'x^2')}$.`,
        'Do the long division', divisionSteps(list, by),
        'Know when to stop', raw`What is left has a smaller power than $${times(by[0], 'x^2')}$, so it is the remainder: $${poly(rest)}$.`);
    },
    '3g'({ a, p, c, u, v }) {
      const f = (x) => a * x * x + p * x + c;
      if (u === v || !p || !c || u === 0 || v === 0) return null;
      const [m, n] = [f(u) - a * u * u, f(v) - a * v * v];
      return made({ a, u, v, fu: f(u), fv: f(v) },
        raw`If $f(x) = ${times(a, 'x^2')} + Px + Q$, $f(${u}) = ${f(u)}$ and $f(${v}) = ${f(v)}$, find $f(x)$ with integer coefficients.`,
        expression(poly([a, p, c])),
        'Put in both values', raw`$$\begin{aligned} ${a * u * u}${u < 0 ? ' - ' : ' + '}${times(Math.abs(u), 'P')} + Q &= ${f(u)} \\ ${a * v * v}${v < 0 ? ' - ' : ' + '}${times(Math.abs(v), 'P')} + Q &= ${f(v)} \end{aligned}$$`,
        'Clean up', raw`$$\begin{aligned} ${times(u, 'P')} + Q &= ${m} \\ ${times(v, 'P')} + Q &= ${n} \end{aligned}$$`,
        'Subtract to get rid of Q', raw`$$${times(u - v, 'P')} = ${m - n}$$ $$P = ${p}$$`,
        'Find Q', raw`$$Q = ${m} - ${par(u * p)} = ${c}$$ So $f(x) = ${poly([a, p, c])}$.`);
    },
    '4a'({ root, rest }) {
      const list = expand([1, -root], rest);
      const k = list[2];
      if (rest.includes(0) || !k || list.includes(0)) return null;
      const without = evaluate([list[0], list[1], 0, list[3]], root);
      const shown = `${times(list[0], 'x^3')}${terms([1, '!'], [list[1], 'x^2']).slice(1)} + kx${plus(list[3])}`;
      const parts = [list[0] * root ** 3, list[1] * root ** 2];
      return made({ lead: list[0], second: list[1], last: list[3], root },
        raw`$h(x) = ${shown}$. Find the value of $k$ so that $(${poly([1, -root])})$ is a factor of $h(x)$.`,
        number(S(k)),
        'Use the Factor Theorem', raw`If $${poly([1, -root])}$ is a factor, the remainder is 0, so $h(${root}) = 0$.`,
        `Put in ${root}`, raw`$$${parts[0]}${plus(parts[1])}${root < 0 ? ' - ' : ' + '}${times(Math.abs(root), 'k')}${plus(list[3])} = 0$$`,
        'Solve', raw`$$${times(root, 'k')}${plus(without)} = 0$$ $$k = ${k}$$`,
        'Check', raw`With $k = ${k}$, synthetic division ends in 0. ${synthetic(list, root).tex}`);
    },
    '4b'({ low, gap }) {
      const high = low + gap;
      const [b, c] = [low + high, low * high];
      if (!b || !c || !low) return null;
      return made({ b, gap },
        raw`Find the value of the constant $c$, if the difference of the roots of $x^2${plus(-b).replace(/\d+$/, Math.abs(b) === 1 ? '' : `${Math.abs(b)}`)}x + c = 0$ is ${gap}.`,
        number(S(c)),
        'Use the sum of the roots', raw`For $x^2 + bx + c$, the roots add to $-b$ and multiply to $c$. So the two roots add to $${b}$.`,
        'Use the difference', raw`Call the roots $p$ and $q$: $$\begin{aligned} p + q &= ${b} \\ p - q &= ${gap} \end{aligned}$$ Add the equations: $2p = ${b + gap}$, so $p = ${high}$ and $q = ${low}$.`,
        'Multiply the roots', raw`$$c = ${high} \cdot ${par(low)} = ${c}$$`,
        'Check', raw`$$(${poly([1, -high])})(${poly([1, -low])}) = ${poly([1, -b, c])}$$`);
    },
    '4c'({ a, b, m, kind }) {
      // ax^2 + bx + c with c unknown, or ax^2 + cx + m = bx with c in the middle
      if (kind === 'end') {
        const edge = q(b * b, 4 * a);
        if (edge.d > 1 && a > 2 || edge.d > 2) return null;
        return made({ a, b, kind },
          raw`Determine all values of $c$ for which the equation $${terms([a, 'x^2'], [b, 'x'])} + c = 0$ has no real solutions.`,
          interval(`c > ${S(edge)}`),
          'Use the discriminant', raw`There are no real solutions when $b^2 - 4ac < 0$, because you can't take the square root of a negative number.`,
          'Put in the numbers', raw`$$${par(b)}^2 - 4(${a})c < 0$$ $$${b * b} - ${4 * a}c < 0$$`,
          'Solve', raw`$$${b * b} < ${4 * a}c$$ $$c > ${T(edge)}$$`);
      }
      const r = root(4 * a * m);
      if (r.inside > 1) return null;
      const w = r.out.n;
      return made({ a, b, m, kind },
        raw`For what values of $c$ are the solutions to $${times(a, 'x^2')} + cx + ${m} = ${times(b, 'x')}$ imaginary? Write your answer as an inequality.`,
        interval(`${b - w} < c < ${b + w}`),
        'Put everything on one side', raw`$$${times(a, 'x^2')} + (c${plus(-b)})x + ${m} = 0$$`,
        'Use the discriminant', raw`The solutions are imaginary when $b^2 - 4ac < 0$: $$(c${plus(-b)})^2 - 4(${a})(${m}) < 0$$ $$(c${plus(-b)})^2 < ${4 * a * m}$$`,
        'Solve', raw`A number whose square is less than ${4 * a * m} is between $-${w}$ and ${w}: $$-${w} < c${plus(-b)} < ${w}$$ $$${b - w} < c < ${b + w}$$`);
    },
    '4d'({ m, sign }) {
      const pairs = range(1, Math.floor(Math.sqrt(m))).filter((d) => m % d === 0).map((d) => [d, m / d]);
      const square = pairs.some(([a, b]) => a === b);
      const count = sign === 'minus' ? pairs.length * 2 - (square ? 1 : 0) : (pairs.length - (square ? 1 : 0)) * 2;
      if (pairs.length < 3) return null;
      const body = sign === 'minus'
        ? raw`The roots multiply to $-${m}$, so one is positive and one is negative. ${pairs.length} pairs of whole numbers multiply to ${m}: $$${pairs.map(([a, b]) => raw`${a} \cdot ${b}`).join(', \\; ')}$$`
        : raw`The roots multiply to ${m}, so they have the same sign. ${pairs.length} pairs of whole numbers multiply to ${m}: $$${pairs.map(([a, b]) => raw`${a} \cdot ${b}`).join(', \\; ')}$$`;
      const end = sign === 'minus'
        ? raw`In each pair, either number can be the negative one, and that gives two values of $k$${square ? raw`. The pair with two equal numbers gives only $k = 0$` : ''}.`
        : raw`In each pair, both are positive or both are negative, and that gives two values of $k$.${square ? ' The pair with two equal numbers gives one root and not two, so leave it out.' : ''}`;
      return made({ m, sign },
        raw`For how many values of $k$ will $x^2 - kx ${sign === 'minus' ? '-' : '+'} ${m}$ have two distinct integer roots?`,
        number(String(count)),
        'Connect k to the roots', raw`For $x^2 - kx ${sign === 'minus' ? '-' : '+'} ${m}$, the roots add to $k$. So each different sum of roots is a different $k$.`,
        'List the pairs', body,
        'Count the signs', raw`${end} $$${count} \text{ values}$$`);
    },
    '4e'({ one, two, three }) {
      const [b, c] = [frac(two), frac(three)];
      const list = product2(one, b, c);
      if (b.d === 1 || same(b, c) || !one || !b.n || !c.n || same(one, c) || same(one, b) || list.some((x) => Math.abs(x) > 120) || same(mul(-1, b), c) && b.d === c.d && list.includes(0)) return null;
      const down = synthetic(list, one);
      const left = down.low.slice(0, 3).map((x) => x.n);
      return made({ list },
        raw`Find the zeroes of the polynomial $p(x)$ if $p(x) = ${poly(list)}$.`,
        values(...[q(one), b, c].map(S)),
        'Look for a whole-number zero', raw`A whole-number zero must divide the constant, ${Math.abs(list[3])}. Try small ones until the remainder is 0. Here $x = ${one}$ works: ${down.tex}`,
        'Write what is left', raw`$$p(x) = (${poly([1, -one])})(${poly(left)})$$`,
        'Factor the quadratic', raw`$$${poly(left)} = ${factor(b)}${factor(c)}$$`,
        'Set each factor equal to 0', raw`The zeroes are $${T(q(one))}$, $${T(b)}$ and $${T(c)}$.`);
    },
    '4f'({ one, two, three, ask }) {
      const list = expand([1, -one], [1, -two], [1, -three]);
      const [, b, k, c] = list;
      if (one === two || !b || !three || (ask === 'Q' && Math.abs(c) > 200)) return null;
      const answer = ask === 'third' ? three : ask === 'K' ? k : c;
      const line = `x^3${terms([1, '!'], [b, 'x^2']).slice(1)} + Kx + Q`;
      return made({ one, two, b, ask },
        raw`Two roots of the equation $${line} = 0$ are $${one}$ and $${two}$. Find ${ask === 'third' ? 'the third root' : raw`the value of $${ask}$`}.`,
        number(S(answer)),
        'Use the sum of the roots', raw`When the first term is $x^3$, the three roots add to the **opposite** of the $x^2$ coefficient. Here that is $${-b}$.`,
        'Find the third root', raw`$$${one}${plus(two)} + r = ${-b}$$ $$r = ${three}$$`,
        ...(ask === 'K' ? ['Find K', raw`$K$ is the sum of the products of the roots, two at a time: $$${[[one, two], [one, three], [two, three]].map(([x, y]) => `(${x})(${y})`).join(' + ')} = ${k}$$`] : []),
        ...(ask === 'Q' ? ['Find Q', raw`$Q$ is the opposite of the product of the three roots: $$-(${one})(${two})(${three}) = ${c}$$`] : []),
        'Check', raw`$$${[one, two, three].map((x) => factor(x)).join('')} = ${poly(list)}$$`);
    },
    '4g'({ a, b, c, d }) {
      const list = expand([b * b, 0, -a * a], [d * d, 0, -c * c]);
      if (gcd(a, b) > 1 || gcd(c, d) > 1 || (a === c && b === d) || list[0] > 200 || Math.abs(list[2]) > 400 || (b === 1 && d === 1)) return null;
      const [x, y] = [q(a, b), q(c, d)];
      const part = (top, low) => `(${poly([low * low, 0, -top * top])})`;
      return made({ list },
        raw`Solve for $x$: $$${poly(list)} = 0$$`,
        values(S(x), `-${S(x)}`, S(y), `-${S(y)}`),
        'See a quadratic', raw`Only $x^4$ and $x^2$ are here, so let $u = x^2$: $$${poly([list[0], list[2], list[4]], 'u')} = 0$$`,
        'Factor it', raw`$$(${poly([b * b, -a * a], 'u')})(${poly([d * d, -c * c], 'u')}) = 0$$ $$u = ${T(mul(x, x))} \quad \text{or} \quad u = ${T(mul(y, y))}$$`,
        'Go back to x', raw`$x^2 = ${T(mul(x, x))}$ gives $x = \pm ${T(x)}$, and $x^2 = ${T(mul(y, y))}$ gives $x = \pm ${T(y)}$. Each one has two answers, so there are 4 in all.`,
        'Check', raw`$$${part(a, b)}${part(c, d)} = ${poly(list)}$$`);
    },
    '4h'({ b, c, r, where }) {
      const list = expand([1, b, c], [1, -r]);
      const [, two, one, last] = list;
      const k = where === 'square' ? two : one;
      if (!b || !c || !two || !one || !r || (b * b - 4 * c >= 0 && Math.sqrt(b * b - 4 * c) % 1 === 0 && where === 'square' && b * b === 4 * c)) return null;
      const shown = where === 'square' ? `x^3 + kx^2${plus(one).replace(/(\D)1$/, '$1')}x${plus(last)}` : `x^3${plus(two).replace(/(\D)1$/, '$1')}x^2 + kx${plus(last)}`;
      return made({ b, c, r, where, known: where === 'square' ? one : two, last },
        raw`Determine the value of $k$ so that $${poly([1, b, c])}$ is a factor of $${shown}$.`,
        number(S(k)),
        'Find the other factor', raw`$x^3$ comes from $x^2 \cdot x$, and $${last}$ comes from $${c}$ times a number. That number is $${last} \div ${par(c)} = ${-r}$, so the other factor is $${poly([1, -r])}$.`,
        'Multiply', raw`$$\begin{aligned} & (${poly([1, b, c])})(${poly([1, -r])}) \\ &= ${poly([1, b, c, 0])} ${-r < 0 ? '-' : '+'} ${Math.abs(r) === 1 ? '' : Math.abs(r)}(${poly([1, b, c])}) \\ &= ${poly(list)} \end{aligned}$$`,
        'Match the coefficients', raw`The $${where === 'square' ? 'x^2' : 'x'}$ term gives $k = ${k}$. The $${where === 'square' ? 'x' : 'x^2'}$ term matches the problem too, which checks.`);
    },
    '5a'({ lead, c3, c2, one, two }) {
      const f = (x) => lead * x ** 4 + c3 * x ** 3 + c2 * x * x;
      const a = q(f(two) - f(one), one - two);
      const b = sub(-f(one), mul(a, one));
      if (one === two || a.d > 1 || !a.n || !b.n || Math.abs(b.n) > 200 || one * two === 0) return null;
      const shown = `${poly([lead, c3, c2, 0, 0])} + ax + b`;
      const eq = (x) => raw`${times(x, 'a')} + b &= ${-f(x)}`;
      return made({ lead, c3, c2, one, two },
        raw`Find $a$ and $b$ so that $${shown}$ is divisible by both $${poly([1, -one])}$ and $${poly([1, -two])}$. Write your answer as $(a, b)$.`,
        pair(S(a), S(b)),
        'Use the Factor Theorem twice', raw`The value of the polynomial must be 0 at $x = ${one}$ and at $x = ${two}$.`,
        'Put in both numbers', raw`$$\begin{aligned} ${f(one)}${one < 0 ? ' - ' : ' + '}${times(Math.abs(one), 'a')} + b &= 0 \\ ${f(two)}${two < 0 ? ' - ' : ' + '}${times(Math.abs(two), 'a')} + b &= 0 \end{aligned}$$ $$\begin{aligned} ${eq(one)} \\ ${eq(two)} \end{aligned}$$`,
        'Subtract to get rid of b', raw`$$${times(one - two, 'a')} = ${f(two) - f(one)}$$ $$a = ${a.n}$$`,
        'Find b', raw`$$b = ${-f(one)} - ${par(one * a.n)} = ${b.n}$$ So $(a, b) = (${a.n}, ${b.n})$.`);
    },
    '5b'({ b, c, d, from, to }) {
      const base = [1, b, c, d]; // P(x)
      const shift = (h) => {
        const [h2, h3] = [h * h, h ** 3];
        return [1, 3 * h + b, 3 * h2 + 2 * b * h + c, h3 + b * h2 + c * h + d];
      };
      const move = to - from;
      const [given, answer] = [shift(from), shift(to)];
      if (!move || from === 0 || to === 0 || given.includes(0) || answer.includes(0) || [...given, ...answer].some((x) => Math.abs(x) > 90)) return null;
      const X = `(x${plus(move)})`;
      const arg = (h) => `P(x${plus(h)})`;
      const lines = [[1, 3], [given[1], 2], [given[2], 1]].map(([k, power]) => {
        const out = expand(...Array(power).fill([1, move])).map((x) => x * k);
        return raw`${k === 1 ? '' : k === -1 ? '-' : k}${X}${power > 1 ? `^${power}` : ''} &= ${poly(out)}`;
      });
      return made({ given, from, to },
        raw`If $$${arg(from)} = ${poly(given)}$$ find $${arg(to)}$.`,
        expression(poly(answer)),
        'See what to put in', raw`To turn $x${plus(from)}$ into $x${plus(to)}$, replace $x$ with $x${plus(move)}$, because $(x${plus(move)})${plus(from)} = x${plus(to)}$.`,
        'Put it in', raw`$$${arg(to)} = ${X}^3${given[1] < 0 ? ' - ' : ' + '}${Math.abs(given[1]) === 1 ? '' : Math.abs(given[1])}${X}^2${given[2] < 0 ? ' - ' : ' + '}${Math.abs(given[2]) === 1 ? '' : Math.abs(given[2])}${X}${plus(given[3])}$$`,
        'Multiply out each part', raw`$$\begin{aligned} ${lines.join(raw` \\ `)} \end{aligned}$$`,
        'Combine like terms', raw`Add those and $${given[3]}$: $$${poly(answer)}$$`,
        'Check with a number', raw`Use $x = 0$. $${arg(to)}$ is $P(${to})$, and $${arg(from)}$ is $P(${to})$ when $x = ${move}$: $$${move ** 3}${plus(given[1] * move * move)}${plus(given[2] * move)}${plus(given[3])} = ${answer[3]}$$`);
    },
    '5c'({ one, two, three, four }) {
      const [c, d] = [frac(three), frac(four)];
      const list = product2(one, two, c, d);
      if (one === two || c.d === 1 || d.d === 1 || same(c, d) || !one || !two || list.some((x) => Math.abs(x) > 150) || !c.n || !d.n || list.filter((x) => !x).length > 1) return null;
      const first = synthetic(list, one);
      const second = synthetic(first.low.slice(0, 4).map((x) => x.n), two);
      const left = second.low.slice(0, 3).map((x) => x.n);
      return made({ list },
        raw`The equation $${poly(list)} = 0$ has two integral solutions and two fractional solutions. Find the fractional solutions.`,
        values(S(c), S(d)),
        'Look for the whole-number solutions', raw`They must divide the constant, ${Math.abs(list[4])}. Try small ones. $x = ${one}$ works: ${first.tex}`,
        'Divide again', raw`Use the numbers you got, not the first equation. $x = ${two}$ works: ${second.tex}`,
        'Solve the quadratic that is left', raw`$$${poly(left)} = 0$$ $$${factor(c)}${factor(d)} = 0$$`,
        'Write the fractional solutions', raw`$$x = ${T(c)} \quad \text{or} \quad x = ${T(d)}$$`);
    },
    '5d'({ cubic, at, want }) {
      // the cubic minus lead(x - p)(x - q)(x - r) is the quadratic
      const [lead] = cubic;
      const takeOff = expand([lead], ...at.map((x) => [1, -x]));
      const [, a, b, c] = cubic.map((x, i) => x - takeOff[i]);
      if (!a || !b || !c || !lead || [a, b, c].some((x) => Math.abs(x) > 30) || cubic.includes(0)) return null;
      const answer = want === 'product' ? a * b * c : sum([2 * a, 3 * b, 4 * c]);
      return made({ cubic, at, want },
        raw`The quadratic $y = ax^2 + bx + c$ intersects the cubic $y = ${poly(cubic)}$ at $x = ${at[0]}$, $x = ${at[1]}$ and $x = ${at[2]}$. ${want === 'product' ? 'Find the product $abc$.' : 'Determine the value of $2a + 3b + 4c$.'}`,
        number(S(answer)),
        'Subtract the two functions', raw`Where the graphs meet, the cubic minus the quadratic is 0. So that difference is a cubic with the zeros $${at.join(', ')}$, and it starts with $${times(lead, 'x^3')}$: $$${lead === 1 ? '' : lead === -1 ? '-' : lead}${at.map((x) => factor(x)).join('')} = ${poly(takeOff)}$$`,
        'Find the quadratic', raw`Quadratic = cubic − difference: $$\begin{aligned} & ${poly(cubic)} \\ & - (${poly(takeOff)}) \\ &= ${poly([a, b, c])} \end{aligned}$$`,
        'Answer the question', want === 'product' ? raw`$$${a} \cdot ${par(b)} \cdot ${par(c)} = ${answer}$$` : raw`$$2(${a}) + 3(${b}) + 4(${c}) = ${answer}$$`,
        'Check one point', raw`At $x = ${at[0]}$ the cubic is $${evaluate(cubic, at[0])}$, and the quadratic is $${a * at[0] ** 2}${plus(b * at[0])}${plus(c)} = ${evaluate([a, b, c], at[0])}$.`);
    },
    '5e'({ zeros }) {
      const list = expand(...zeros.map((x) => [1, -x]));
      const [one, two, three, four] = [...zeros].sort((a, b) => Math.abs(a) - Math.abs(b) || b - a);
      const kinds = new Set(zeros).size;
      if (zeros.includes(0) || kinds < 3 || list.some((x) => Math.abs(x) > 150) || list.slice(1, 4).filter((x) => !x).length > 1) return null;
      const first = synthetic(list, one);
      const second = synthetic(first.low.slice(0, 4).map((x) => x.n), two);
      const left = second.low.slice(0, 3).map((x) => x.n);
      const unique = [...new Set([one, two, three, four])];
      const text = unique.map((x) => `${factor(x)}${zeros.filter((y) => y === x).length > 1 ? '^2' : ''}`).join('');
      return made({ list },
        raw`Factor completely: $$${poly(list)}$$`,
        expression(text, { form: 'factored completely' }),
        'Find one zero', raw`Whole-number zeros must divide ${Math.abs(list[4])}. Try 1 and −1 first, then bigger ones. $x = ${one}$ works: ${first.tex}`,
        'Find another one', raw`Use the numbers you got. $x = ${two}$ works: ${second.tex}`,
        'Factor the quadratic that is left', raw`$$${poly(left)} = ${three === four ? `${factor(three)}^2` : `${factor(three)}${factor(four)}`}$$`,
        'Write all the factors', raw`A zero of $r$ gives the factor $x - r$: $$${text}$$`);
    },
    '5f'({ lead, c3, c2, one, two, c }) {
      const f = (x) => lead * x ** 4 + c3 * x ** 3 + c2 * x * x;
      const b = q(f(two) - f(one), one - two);
      if (one === two || one === -two || b.d > 1 || !b.n || one * two === 0) return null;
      const shown = `${poly([lead, c3, c2, 0, 0])} + bx${plus(c)}`;
      const side = (x) => `${f(x)}${x < 0 ? ' - ' : ' + '}${times(Math.abs(x), 'b')}${plus(c)}`;
      return made({ lead, c3, c2, one, two },
        raw`Find the value of $b$ so that $${shown}$ has the same remainder when divided by $${poly([1, -one])}$ as it does when divided by $${poly([1, -two])}$.`,
        number(S(b)),
        'Use the Remainder Theorem', raw`The remainders are the values at $x = ${one}$ and at $x = ${two}$.`,
        'Set them equal', raw`$$${side(one)} = ${side(two)}$$`,
        'Solve', raw`The $${c}$ is on both sides, so it cancels: $$${times(one - two, 'b')} = ${f(two) - f(one)}$$ $$b = ${b.n}$$`,
        'Check', raw`Both remainders are $${f(one) + b.n * one + c}$.`);
    },
    '5g'({ k, one, two }) {
      const c = frac(two);
      const list = expand([1, 0, k * k], product2(one, c));
      if (same(one, c) || !one || !c.n || same(add(one, c), 0) || list.some((x) => Math.abs(x) > 130)) return null;
      const left = product2(one, c);
      return made({ list, k },
        raw`One of the roots of the equation below is $${times(-k, 'i')}$. What are the others? $$${poly(list)} = 0$$`,
        complex(`${times(k, 'i')}`, S(q(one)), S(c)),
        'Use the pair of imaginary roots', raw`When the coefficients are real, imaginary roots come in pairs. If $${times(-k, 'i')}$ is a root, so is $${times(k, 'i')}$.`,
        'Multiply their factors', raw`$$(x - ${times(k, 'i')})(x + ${times(k, 'i')}) = x^2 - ${k * k}i^2 = x^2 + ${k * k}$$`,
        'Divide by it', raw`$$${poly(list)}$$ $$= (x^2 + ${k * k})(${poly(left)})$$`,
        'Solve the quadratic that is left', raw`$$${factor(one)}${factor(c)} = 0$$ $$x = ${one} \quad \text{or} \quad x = ${T(c)}$$ The other roots are $${times(k, 'i')}$, $${one}$ and $${T(c)}$.`);
    },
    '5h'({ r, a }) {
      const b = r * r + r;
      const other = -1 - r;
      const eq = `${times(a, 'x^2')} - ${times(a * b, 'x')} + n = 0`;
      return made({ a, b },
        raw`If one root of $${eq}$ is the square of the second root, find all possible values of $n$.`,
        values(S(a * r ** 3), S(a * other ** 3)),
        'Name the roots', raw`Let the second root be $r$. Then the first is $r^2$.`,
        'Use the sum of the roots', raw`${a > 1 ? raw`Divide the equation by ${a}: $x^2 - ${b}x + \frac{n}{${a}} = 0$. ` : ''}The roots add to ${b}: $$r^2 + r = ${b}$$ $$r^2 + r - ${b} = 0$$ $$(r - ${r})(r + ${r + 1}) = 0$$ So $r = ${r}$ or $r = ${other}$.`,
        'Use the product of the roots', raw`The roots multiply to $${a > 1 ? raw`\frac{n}{${a}}` : 'n'}$, so $n = ${a > 1 ? raw`${a} \cdot ` : ''}r^2 \cdot r = ${times(a, 'r^3')}$: $$${a > 1 ? raw`${a} \cdot ` : ''}${r}^3 = ${a * r ** 3} \qquad ${a > 1 ? raw`${a} \cdot ` : ''}(${other})^3 = ${a * other ** 3}$$`,
        'Check', raw`The roots are ${r * r} and ${r}, or ${other * other} and $${other}$. Both pairs add to ${b}.`);
    },
  },

  areas: {
    '3a'({ low, gap }) {
      const high = low + gap;
      const area = q(low * high, 2);
      return made({ total: low + high, gap },
        raw`The sum of the lengths of the diagonals of a rhombus is ${low + high} inches and their positive difference is ${gap} inches. Find the area of the rhombus in square inches.`,
        number(`${(low * high) / 2}`),
        'Find the diagonals', raw`Let the diagonals be $p$ and $q$: $$\begin{aligned} p + q &= ${low + high} \\ p - q &= ${gap} \end{aligned}$$ Add the equations: $2p = ${2 * high}$, so $p = ${high}$ and $q = ${low}$.`,
        'Use the area formula', raw`The area of a rhombus is half the product of its diagonals: $$\tfrac12 \cdot ${high} \cdot ${low} = ${area.d > 1 ? (low * high) / 2 : area.n}$$`);
    },
    '3b'({ sides, k, flip }) {
      const [s, l, h] = TRIPLES[sides].map((x) => x * k);
      const [half, high] = flip ? [l, s] : [s, l];
      if (h > 90) return null;
      return made({ base: 2 * half, side: h },
        raw`What is the area of the triangle whose side lengths are ${h}, ${h} and ${2 * half}?`,
        number(S(half * high)),
        'Draw the height', raw`Two sides are equal, so the height to the third side cuts it in half. Each half is $${2 * half} \div 2 = ${half}$.`,
        'Find the height', raw`Use the Pythagorean theorem in one of the two right triangles: $$h^2 + ${half}^2 = ${h}^2$$ $$h^2 = ${h * h} - ${half * half} = ${high * high}$$ $$h = ${high}$$`,
        'Find the area', raw`$$\tfrac12 \cdot ${2 * half} \cdot ${high} = ${half * high}$$`);
    },
    '3c'({ sides, k, flip }) {
      const [s, l, edge] = TRIPLES[sides].map((x) => x * k);
      const [half, high] = flip ? [l, s] : [s, l];
      const volume = q(2 * half * half * high, 3);
      if (edge > 75 || volume.d > 1) return null;
      return made({ diagonal: 2 * half, edge },
        raw`The diagonals of the base of a square pyramid are each ${2 * half}. The congruent sides of the 4 triangles of the upright sides are each ${edge}. Find the volume of the pyramid.`,
        number(S(volume)),
        'Find the area of the base', raw`A square is a rhombus, so its area is half the product of the diagonals: $$\tfrac12 \cdot ${2 * half} \cdot ${2 * half} = ${2 * half * half}$$`,
        'Find the height', raw`The height goes straight up from the center of the base. From the center to a corner is half of a diagonal, ${half}. The slanted edge is ${edge}: $$h^2 = ${edge}^2 - ${half}^2 = ${high * high}$$ $$h = ${high}$$`,
        'Find the volume', raw`$$\tfrac13 \cdot ${2 * half * half} \cdot ${high} = ${volume.n}$$`);
    },
    '3d'({ small, more }) {
      const big = small + more;
      const v = q(4 * (big ** 3 - small ** 3), 3);
      const text = `${v.n}π${v.d > 1 ? `/${v.d}` : ''}`;
      return made({ small, big },
        raw`What is the volume in cubic inches of a spherical shell with inner radius ${small} inches and outer radius ${big} inches? Express your answer in terms of $\pi$, in simplest form.`,
        expression(text),
        'See what to subtract', raw`The shell is the big ball without the small ball inside it. The volume of a ball is $\frac43\pi r^3$.`,
        'Cube each radius', raw`Cube first, then subtract: $$${big}^3 - ${small}^3 = ${big ** 3} - ${small ** 3} = ${big ** 3 - small ** 3}$$ Cubing $${big} - ${small}$ is not the same.`,
        'Multiply', raw`$$\tfrac43\pi \cdot ${big ** 3 - small ** 3} = ${v.d > 1 ? raw`\tfrac{${v.n}\pi}{${v.d}}` : raw`${v.n}\pi`}$$`);
    },
    '3e'({ long, wide, half, place }) {
      const w = half / 2;
      const [L, W] = [long + 2 * w, wide + 2 * w];
      if (long <= wide || w * 2 >= wide) return null;
      const [what, border] = { garden: ['garden', 'pathway'], pool: ['pool', 'deck'], photo: ['picture', 'frame'] }[place];
      const unit = place === 'photo' ? ['inches', 'square inches'] : ['meters', 'square meters'];
      return made({ long, wide, w },
        raw`A ${border} goes completely around a rectangular ${what}, which measures ${wide} ${unit[0]} by ${long} ${unit[0]}. The ${border} is ${w} ${w === 1 ? unit[0].replace(/e?s$/, '') : unit[0]} wide and has square corners. Find the area of the ${border} in ${unit[1]}.`,
        number(`${L * W - long * wide}`),
        'Find the big rectangle', raw`The ${border} is on **both** sides, so add ${w} twice: $$${wide} + 2(${w}) = ${W} \qquad ${long} + 2(${w}) = ${L}$$`,
        'Find both areas', raw`$$${W} \cdot ${L} = ${W * L} \qquad ${wide} \cdot ${long} = ${wide * long}$$`,
        'Subtract', raw`$$${W * L} - ${wide * long} = ${W * L - wide * long}$$`);
    },
    '3f'({ a, b, c }) {
      if (a >= b || b >= c) return null;
      const answer = a * b + 2 * a * c + 2 * b * c;
      return made({ a, b, c },
        raw`A ${a} inch by ${b} inch by ${c} inch box is sitting on its smallest face. What is the total surface area of the box in square inches, if it is open on the top?`,
        number(S(answer)),
        'Find the bottom', raw`The smallest face uses the two smallest sides: $${a} \cdot ${b} = ${a * b}$. The top is open, so count this face once.`,
        'Find the four sides', raw`The box is ${c} inches tall. Two sides are ${a} by ${c} and two are ${b} by ${c}: $$2 \cdot ${a * c} + 2 \cdot ${b * c} = ${2 * a * c + 2 * b * c}$$`,
        'Add', raw`$$${a * b} + ${2 * a * c + 2 * b * c} = ${answer}$$`);
    },
    '3g'({ a, b, h }) {
      if (a >= b || (a + b) % 2 && h % 2) return null;
      const area = ((a + b) * h) / 2;
      return made({ a, b, area },
        raw`The bases of a trapezoid are ${a} ft. and ${b} ft. and its area is ${area} sq. ft. Find the distance between the bases.`,
        number(S(h), { units: ['feet', 'ft'] }),
        'Use the area formula', raw`The distance between the bases is the height, $h$. The area is half the sum of the bases times the height: $$\tfrac12(${a} + ${b})h = ${area}$$`,
        'Solve', raw`$$${(a + b) / 2}h = ${area}$$ $$h = ${h}$$`);
    },
    '3h'({ r, count }) {
      const [w, h] = [2 * r * count, 2 * r];
      const scale = Math.min(150 / h, 280 / w);
      const shown = count === 1 ? 'A circle touches all four sides of a square, as shown. The square is'
        : `${['', '', 'Two', 'Three', 'Four'][count]} circles of the same size touch each other and the sides of a rectangle, as shown. The rectangle is`;
      const figure = sketch({
        scale,
        alt: count === 1 ? 'A circle inside a square. The square is shaded outside the circle.' : `${count} circles in a row inside a rectangle. The rectangle is shaded outside the circles.`,
        points: { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] },
        draw: (at) => [
          shape('mm-fill', at('A'), at('B'), at('C'), at('D')),
          ...range(0, count - 1).map((i) => round(at, scale, [r + 2 * r * i, r], r, 'mm-hole')),
          measure(h, at([0, h / 2]), -18, 5),
        ],
      });
      return { figure, ...made({ r, count },
        raw`${shown} ${h} units high. Find the area of the shaded region. Give an exact answer.`,
        expression(`${w * h} - ${count * r * r}π`.replace(' 1π', ' π')),
        'Find the radius', raw`The height is the same as the diameter of a circle, so the radius is $${h} \div 2 = ${r}$.`,
        'Find the area of the outside shape', raw`The width is ${count === 1 ? 'the same as the height' : `${count} diameters`}: $${count === 1 ? '' : raw`${count} \cdot ${h} = `}${w}$. $$${w} \cdot ${h} = ${w * h}$$`,
        'Find the area of the circles', raw`$$${count === 1 ? '' : raw`${count} \cdot `}\pi \cdot ${r}^2 = ${count * r * r === 1 ? '' : count * r * r}\pi$$`,
        'Subtract', raw`$$${w * h} - ${count * r * r === 1 ? '' : count * r * r}\pi$$`) };
    },
    '4a'({ sides, k }) {
      const [a, b, c] = TRIPLES[sides].map((x) => x * k);
      const third = q(a * b, c);
      if (c > 90) return null;
      return made({ a, b, c },
        raw`Find the sum of the lengths of the 3 altitudes of a triangle with sides ${a}, ${b} and ${c}.`,
        number(S(add(a, b, third))),
        'See what kind of triangle it is', raw`$$${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c} = ${c}^2$$ It is a right triangle, so each leg is the altitude to the other leg. Two of the altitudes are ${a} and ${b}.`,
        'Find the third altitude', raw`Write the area two ways, with a leg as the base and then with the longest side: $$\tfrac12 \cdot ${a} \cdot ${b} = \tfrac12 \cdot ${c} \cdot h$$ $$h = \frac{${a * b}}{${c}}${third.d === c ? '' : ` = ${T(third)}`}$$`,
        'Add', raw`$$${a} + ${b} + ${T(third)} = ${T(add(a, b, third))}$$`);
    },
    '4b'({ R, H, r, h, full }) {
      const part = q(full, 4);
      const cups = div(mul(R * R * H, part), q(r * r * h, 3));
      if (cups.d > 1 || cups.n > 600 || r * 2 > R || h >= H) return null;
      const tank = mul(R * R * H, part);
      return made({ R, H, r, h, full },
        raw`A cylindrical water container has a radius of ${R} inches and a height of ${H} inches. Paper cups are in the shape of a cone with a radius of ${r} inch${r === 1 ? '' : 'es'} and a height of ${h} inches. The container is ${full * 25}% full. How many cups can be filled from it?`,
        number(S(cups), { units: ['cups'] }),
        'Find the water', raw`The volume of a cylinder is $\pi r^2h$, and ${full * 25}% of it is water: $$${T(part)} \cdot \pi \cdot ${R}^2 \cdot ${H} = ${T(tank)}\pi$$`,
        'Find one cup', raw`The volume of a cone is $\frac13\pi r^2h$: $$\tfrac13 \cdot \pi \cdot ${r}^2 \cdot ${h} = ${T(q(r * r * h, 3))}\pi$$`,
        'Divide', raw`$\pi$ cancels: $$${T(tank)} \div ${T(q(r * r * h, 3))} = ${cups.n} \text{ cups}$$`);
    },
    '4c'({ a, b, h, from }) {
      const scale = q(h - from, h);
      const area = mul(a * b, scale, scale);
      if (from >= h || area.d > 1 || a === b && a > 20 || h % from && h % (h - from)) return null;
      return made({ a, b, h, from },
        raw`A right rectangular pyramid is ${h} inches high and has base edges which measure ${a} inches by ${b} inches. Find the area in square inches of a cross-section ${from} inches above the base and parallel to it.`,
        number(S(area)),
        'Measure from the top', raw`The part above the cross-section is a small pyramid with the same shape. Its height is $${h} - ${from} = ${h - from}$.`,
        'Find the scale', raw`$$\frac{\text{small}}{\text{large}} = \frac{${h - from}}{${h}} = ${T(scale)}$$`,
        'Square it for area', raw`Both sides of the rectangle shrink, so areas are multiplied by the scale **squared**: $$${a} \cdot ${b} \cdot \left(${T(scale)}\right)^2 = ${a * b} \cdot ${T(mul(scale, scale))} = ${area.n}$$`);
    },
    '4d'({ sides, k, flip, ask }) {
      const [s, l, R] = TRIPLES[sides].map((x) => x * k);
      const [away, r] = flip ? [l, s] : [s, l];
      const v = q(4 * R ** 3, 3);
      if (R > 65 || (ask === 'volume' && (R > 20 || v.d > 1 && R > 15))) return null;
      const answer = ask === 'surface' ? `${4 * R * R}π` : `${v.n}π${v.d > 1 ? `/${v.d}` : ''}`;
      return made({ away, area: r * r, ask },
        raw`A plane cuts a sphere in a circle ${away} inches from the sphere's center. If the area of the circle is $${r * r}\pi$ square inches, what is the ${ask === 'surface' ? 'surface area of the sphere in square inches' : 'volume of the sphere in cubic inches'}? Leave $\pi$ in your answer.`,
        expression(answer),
        'Find the radius of the circle', raw`$$\pi r^2 = ${r * r}\pi$$ $$r = ${r}$$`,
        'Find the radius of the sphere', raw`From the center of the sphere, go ${away} to the center of the circle, then ${r} to its edge. That makes a right triangle, and the radius of the sphere is its longest side: $$R^2 = ${away}^2 + ${r}^2 = ${R * R}$$ $$R = ${R}$$`,
        ask === 'surface' ? 'Find the surface area' : 'Find the volume', ask === 'surface' ? raw`$$4\pi R^2 = 4\pi \cdot ${R * R} = ${4 * R * R}\pi$$` : raw`$$\tfrac43\pi R^3 = \tfrac43\pi \cdot ${R ** 3} = ${v.d > 1 ? raw`\tfrac{${v.n}\pi}{${v.d}}` : raw`${v.n}\pi`}$$`);
    },
    '4e'({ x, y, k, g, animal }) {
      const [big, small] = [k * x ** 3, k * y ** 3];
      if (y >= x || gcd(x, y) > 1 || big > 2500 || small < 40) return null;
      const Kind = animal[0].toUpperCase() + animal.slice(1);
      return made({ big, small, tall: g * x },
        raw`Assume that all ${animal}s have the same body structure. A ${animal} weighing ${commas(big)} lbs. stands ${g * x} inches high at the shoulder. How many inches high does a ${animal} weighing ${commas(small)} lbs. stand?`,
        number(S(g * y), { units: ['inches', 'in'] }),
        'Connect weight to height', raw`${Kind}s with the same shape grow in three directions: length, width and height. So weight goes with volume, and volume goes with the **cube** of the height.`,
        'Find the scale', raw`$$\left(\frac{\text{small height}}{\text{big height}}\right)^3 = \frac{${small}}{${big}} = \frac{${y ** 3}}{${x ** 3}}$$ Take the cube root: $$\frac{\text{small height}}{\text{big height}} = \frac{${y}}{${x}}$$`,
        'Find the height', raw`$$${g * x} \cdot \tfrac{${y}}{${x}} = ${g * y} \text{ inches}$$`);
    },
    '4f'({ a, b, c, k }) {
      const [A, B, C] = [a * k, b * k, c * k].sort(byNumber);
      const s = q(A + B + C, 2);
      const inside = mul(s, sub(s, A), sub(s, B), sub(s, C));
      if (A + B <= C || s.d > 1) return null;
      const r = root(inside.n);
      if (r.inside === 1 || r.inside > 120 || (A === B && B === C)) return null;
      return made({ A, B, C },
        raw`Find the area of a triangle whose sides are ${A}, ${B}, and ${C}. Give an exact answer in simplest radical form.`,
        expression(r.text, { form: 'simplest' }),
        'Use Heron’s formula', raw`You know three sides and no height. With $s$ as half the perimeter, the area is $\sqrt{s(s - a)(s - b)(s - c)}$.`,
        'Find s', raw`$$s = \frac{${A} + ${B} + ${C}}{2} = ${s.n}$$`,
        'Put it in', raw`$$\sqrt{${s.n} \cdot ${s.n - A} \cdot ${s.n - B} \cdot ${s.n - C}} = \sqrt{${inside.n}}$$`,
        'Simplify', r.out.n > 1 ? raw`$${r.out.n}^2 = ${r.out.n ** 2}$ goes into ${inside.n}: $$\sqrt{${r.out.n ** 2} \cdot ${r.inside}} = ${r.tex}$$` : raw`${inside.n} has no square factors, so the area is $${r.tex}$.`);
    },
    '4g'({ a, b, c, d, e, x, h }) {
      // bases ax + b and cx + d, and the middle segment ex + f
      const f = ((a + c) * x + b + d) / 2 - e * x;
      const [low, high] = [a * x + b, c * x + d];
      if (!whole(f) || low <= 0 || high <= low || a + c === 2 * e || !b || !d || !f || Math.abs(f) > 90) return null;
      const mid = e * x + f;
      return made({ a, b, c, d, e, f, h },
        raw`A trapezoid has bases of lengths $${terms([a, 'x'], [b, ''])}$ and $${terms([c, 'x'], [d, ''])}$. The segment that joins the midpoints of its legs has length $${terms([e, 'x'], [f, ''])}$. If the height of the trapezoid is ${h}, find its area.`,
        number(S(mid * h)),
        'Use the middle segment', raw`The segment that joins the midpoints of the legs is the average of the bases: $$\frac{(${terms([a, 'x'], [b, ''])}) + (${terms([c, 'x'], [d, ''])})}{2} = ${terms([e, 'x'], [f, ''])}$$`,
        'Solve for x', raw`$$${terms([a + c, 'x'], [b + d, ''])} = ${terms([2 * e, 'x'], [2 * f, ''])}$$ $$${terms([a + c - 2 * e, 'x'])} = ${2 * f - b - d}$$ $$x = ${x}$$`,
        'Find the area', raw`The middle segment is $${e === 1 ? '' : raw`${e} \cdot `}${x}${plus(f)} = ${mid}$. The area is the average of the bases times the height: $$${mid} \cdot ${h} = ${mid * h}$$`,
        'Check', raw`The bases are ${low} and ${high}, and their average is $(${low} + ${high}) \div 2 = ${mid}$.`);
    },
    '4h'({ x, y, k }) {
      if (x >= y || gcd(x, y) > 1) return null;
      const [A, B] = [k * y * y, k * x * x];
      return made({ x, y, A },
        raw`Spherical planet A has a surface area of ${commas(A)},000,000 square miles. Spherical planet B has a volume $\frac{${x ** 3}}{${y ** 3}}$ of planet A's volume. Find the surface area of planet B in square miles.`,
        number(S(B * 1000000)),
        'Find the scale', raw`Volume goes with the cube of the radius, so take the cube root: $$\sqrt[3]{\tfrac{${x ** 3}}{${y ** 3}}} = \tfrac{${x}}{${y}}$$ The radius of planet B is $\frac{${x}}{${y}}$ of planet A's.`,
        'Square it for area', raw`Surface area goes with the square of the radius: $$\left(\tfrac{${x}}{${y}}\right)^2 = \tfrac{${x * x}}{${y * y}}$$`,
        'Multiply', raw`$$${commas(A).replace(',', '{,}')} \text{ million} \cdot \tfrac{${x * x}}{${y * y}} = ${commas(B).replace(',', '{,}')} \text{ million}$$ That is ${commas(B)},000,000 square miles.`);
    },
    '5a'({ sides, k }) {
      const [a, b, c] = TRIPLES[sides].map((x) => x * k);
      const v = q(a * a * b * b, 3 * c);
      const r = q(a * b, c);
      if (c > 65) return null;
      return made({ a, b, c },
        raw`A triangle with sides ${a}, ${b} and ${c} is rotated over its longest side to create a solid. What is the volume of the solid generated? Leave $\pi$ in your answer.`,
        expression(`${v.n}π${v.d > 1 ? `/${v.d}` : ''}`),
        'Picture the solid', raw`$${a}^2 + ${b}^2 = ${c}^2$, so it is a right triangle. Spinning it around the longest side makes two cones that share a base. Their heights add to ${c}.`,
        'Find the radius', raw`The radius is the altitude to the longest side. Write the area two ways: $$\tfrac12 \cdot ${a} \cdot ${b} = \tfrac12 \cdot ${c} \cdot r$$ $$r = ${T(r)}$$`,
        'Add the two cones', raw`If the heights are $p$ and $q$, the volume is $\frac13\pi r^2p + \frac13\pi r^2q = \frac13\pi r^2(p + q)$, and $p + q = ${c}$: $$\tfrac13\pi \cdot \left(${T(r)}\right)^2 \cdot ${c} = ${v.d > 1 ? raw`\tfrac{${v.n}\pi}{${v.d}}` : raw`${v.n}\pi`}$$`);
    },
    '5b'({ one, two, k }) {
      // the height is a leg of two right triangles
      const [s1, l1, h1] = TRIPLES[one];
      const [s2, l2, h2] = TRIPLES[two];
      const h = lcm(s1, l2) * k;
      const [p, q2] = [(h / s1) * l1, (h / l2) * s2];
      const [slantP, slantQ] = [(h / s1) * h1, (h / l2) * h2];
      if (p === q2 || h > 60 || Math.max(p, q2) > 6 * Math.min(p, q2)) return null;
      const [a, b] = [2 * p, 2 * q2];
      const total = a * b + b * slantP + a * slantQ;
      return made({ a, b, h },
        raw`A right rectangular pyramid has base edges of ${Math.min(a, b)} and ${Math.max(a, b)} and a height of ${h}. Find its total surface area.`,
        number(S(total)),
        'Plan it', raw`There is the base and two pairs of triangles. Each pair has its own slant height, because the center is not the same distance from all four sides.`,
        'Find the slant heights', raw`From the center to the sides is ${p} one way and ${q2} the other: $$\begin{aligned} \sqrt{${h}^2 + ${p}^2} &= ${slantP} \\ \sqrt{${h}^2 + ${q2}^2} &= ${slantQ} \end{aligned}$$`,
        'Find the triangles', raw`The triangles on the sides of length ${b} are ${p} from the center, so their slant height is ${slantP}. The ones on the sides of length ${a} have slant height ${slantQ}. $$\begin{aligned} 2 \cdot \tfrac12 \cdot ${b} \cdot ${slantP} &= ${b * slantP} \\ 2 \cdot \tfrac12 \cdot ${a} \cdot ${slantQ} &= ${a * slantQ} \end{aligned}$$`,
        'Add the base', raw`$$${a} \cdot ${b} = ${a * b}$$ $$${a * b} + ${b * slantP} + ${a * slantQ} = ${total}$$`);
    },
    '5c'({ parts, k, ask }) {
      const top = 2 * parts - 1;
      const [largest, all] = [top * k, parts * parts * k];
      const lines = { 4: 'Three', 5: 'Four', 6: 'Five', 7: 'Six', 8: 'Seven', 9: 'Eight', 10: 'Nine', 12: 'Eleven' }[parts];
      const given = ask === 'whole' ? `If the area of the largest of these parts is ${largest}, find the area of the original triangle.` : `If the area of the original triangle is ${all}, find the area of the largest of these parts.`;
      return made({ parts, k, ask },
        raw`${lines} lines parallel to the base of a triangle divide the other sides each into ${parts} equal segments and the area into ${parts} distinct parts. ${given}`,
        number(S(ask === 'whole' ? all : largest)),
        'Look at the triangles from the top', raw`The top part is a small triangle. Call its area 1. The top two parts make a triangle twice as tall and twice as wide, so its area is $2^2 = 4$. The top ${parts} make the whole triangle: $${parts}^2 = ${parts * parts}$.`,
        'Find the largest part', raw`The part at the bottom is the whole triangle without the one above it: $$${parts}^2 - ${parts - 1}^2 = ${parts * parts} - ${(parts - 1) ** 2} = ${top}$$`,
        'Use the area you know', ask === 'whole' ? raw`${top} small areas are ${largest}, so each is $${largest} \div ${top} = ${k}$. The whole triangle is $$${parts * parts} \cdot ${k} = ${all}$$` : raw`${parts * parts} small areas are ${all}, so each is $${all} \div ${parts * parts} = ${k}$. The largest part is $$${top} \cdot ${k} = ${largest}$$`);
    },
    '5d'({ sides, k, flip }) {
      const [s, l, slant] = TRIPLES[sides].map((x) => x * k);
      const [r, h] = flip ? [l, s] : [s, l];
      const v = q(r * r * h, 3);
      if (slant > 75 || v.d > 1) return null;
      return made({ d: 2 * r, v: v.n },
        raw`A right circular cone has a base diameter of ${2 * r} mm and a volume of $${v.n}\pi$ mm³. Find the total surface area (including the base) of the cone in mm². Leave $\pi$ in your answer.`,
        expression(`${r * r + r * slant}π`),
        'Find the height', raw`The radius is ${r}. The volume is $\frac13\pi r^2h$: $$\tfrac13\pi \cdot ${r * r} \cdot h = ${v.n}\pi$$ $$h = ${v.n} \div ${T(q(r * r, 3))} = ${h}$$`,
        'Find the slant height', raw`The radius, the height and the slant make a right triangle: $$\ell = \sqrt{${r}^2 + ${h}^2} = ${slant}$$`,
        'Add the base and the side', raw`$$\pi r^2 + \pi r\ell = ${r * r}\pi + ${r * slant}\pi = ${r * r + r * slant}\pi$$`);
    },
    '5e'({ r, rate }) {
      const v = q(4 * r ** 3, 3);
      const hours = div(sub(v, 36), rate);
      if (v.d > 1 || hours.d > 1 || hours.n < 2) return null;
      return made({ v: v.n, rate },
        raw`A spherical balloon has a volume of $${v.n}\pi$ cubic cm. If it begins losing volume at the rate of $${rate}\pi$ cubic cm. per hour, how many hours will it take until the number for its surface area equals the number for its volume?`,
        number(S(hours), { units: ['hours'] }),
        'Find when the numbers are equal', raw`$$4\pi r^2 = \tfrac43\pi r^3$$ Divide both sides by $4\pi r^2$: $$1 = \tfrac13r$$ $$r = 3$$`,
        'Find the volume then', raw`$$\tfrac43\pi \cdot 3^3 = 36\pi$$`,
        'Find how much is lost', raw`$$${v.n}\pi - 36\pi = ${v.n - 36}\pi$$`,
        'Divide by the rate', raw`$$${v.n - 36}\pi \div ${rate}\pi = ${hours.n} \text{ hours}$$`);
    },
    '5f'({ r, ask }) {
      const v = root(3, q(8 * r ** 3, 9));
      const half = `${r}`;
      const text = ask === 'volume' ? v.text : S(8 * r * r);
      if (ask === 'volume' && v.out.d > 9) return null;
      return made({ r, ask },
        raw`Find the ${ask === 'volume' ? 'volume' : 'surface area'} of the largest cube that can fit inside a sphere of radius ${r}. Give an exact answer.`,
        ask === 'volume' ? expression(text) : number(text),
        'Connect the cube to the sphere', raw`The corners of the cube touch the sphere. So the longest diagonal of the cube is the diameter of the sphere: $2 \cdot ${half} = ${2 * r}$.`,
        'Find the side of the cube', raw`The longest diagonal of a cube with side $s$ is $\sqrt{s^2 + s^2 + s^2} = s\sqrt3$: $$s\sqrt3 = ${2 * r}$$ $$s^2 = \frac{${4 * r * r}}{3}${r % 3 ? '' : ` = ${(4 * r * r) / 3}`}$$`,
        ask === 'volume' ? 'Find the volume' : 'Find the surface area', ask === 'volume'
          ? raw`$s = \frac{${2 * r}}{\sqrt3}$, so $$s^3 = \frac{${8 * r ** 3}}{3\sqrt3} = \frac{${8 * r ** 3}}{3\sqrt3} \cdot \frac{\sqrt3}{\sqrt3} = ${v.tex}$$`
          : raw`There are 6 faces: $$6s^2 = 6 \cdot \frac{${4 * r * r}}{3} = ${8 * r * r}$$`);
    },
    '5g'({ squares, side, step, which }) {
      // sides side, side + step, ...; white regions are 1st, 3rd, 5th...
      const s = (i) => (side + step * i) / 10;
      const at = 2 * which - 2; // the outer square of that white region
      if (at > squares - 1 || which < 2 || squares % 2 === 0) return null;
      const [big, small] = [s(at), s(at - 1)];
      const answer = q(Math.round((big * big - small * small) * 100), 100);
      const last = s(squares - 1);
      const sq = (x) => tidy(x * x, 2);
      const order = ['', 'first', 'second', 'third', 'fourth'][which];
      return made({ squares, first: sq(s(0)), last: sq(last), which },
        raw`A target is made up of ${squares} squares, all with the same center and with level sides. The regions between the squares alternate white and blue, and the smallest square is white inside. The sides of the squares are the same distance apart. The smallest square has an area of ${sq(s(0))} dm² and the largest square has an area of ${sq(last)} dm². Find the area in dm² of the ${order} white region from the center, where the smallest square is the first.`,
        number(`${tidy(size(answer), 2)}`),
        'Find the sides', raw`$$\sqrt{${sq(s(0))}} = ${s(0)} \qquad \sqrt{${sq(last)}} = ${last}$$`,
        'Find how much the sides grow', raw`From the smallest to the largest there are ${squares - 1} steps: $$(${last} - ${s(0)}) \div ${squares - 1} = ${step / 10}$$`,
        'Find the right region', raw`Square 1 is white, the ring out to square 2 is blue, and the ring out to square 3 is white. The ${order} white region goes from square ${at} to square ${at + 1}. Their sides are $${small}$ and $${big}$.`,
        'Subtract the areas', raw`$$${big}^2 - ${small}^2 = ${sq(big)} - ${sq(small)} = ${tidy(big * big - small * small, 2)}$$`);
    },
    '5h'({ sides, k, flip }) {
      const [s, l, slant] = TRIPLES[sides].map((x) => x * k);
      const [r, h] = flip ? [l, s] : [s, l];
      const ball = q(r * h, r + slant);
      const ratioOf = div(q(r * r * h, 3), mul(q(4, 3), pow(ball, 3)));
      if (slant > 75) return null;
      const scale = 150 / Math.max(2 * r, h);
      const R = size(ball);
      const figure = sketch({
        scale, pad: 50,
        alt: `A triangle with a circle inside it that touches all three sides. The triangle is ${h} high, and half of its bottom side is ${r}.`,
        points: { A: [-r, 0], B: [r, 0], C: [0, h] },
        draw: (at, to) => [
          ...to('AB', 'BC', 'AC'), round(at, scale, [0, R], R),
          line(at([0, R]), at([0, 0]), 'mm-thin'),
          line([at('B')[0] + 16, at('C')[1]], [at('B')[0] + 16, at('B')[1]], 'mm-thin'), // the height, beside the cone
          measure(h, [at('B')[0] + 34, at([0, h / 2])[1]], 0, 5), measure(r, at([r / 2, 0]), 0, 20),
        ],
      });
      return { figure, ...made({ r, h },
        raw`A sphere is inscribed in a right circular cone, as shown from the side. The height of the cone is ${h} and the base radius is ${r}. Find the ratio of the volume of the cone to the volume of the sphere.`,
        { type: 'ratio', value: `${ratioOf.n}:${ratioOf.d}` },
        'Find the slant height', raw`$$\sqrt{${r}^2 + ${h}^2} = ${slant}$$`,
        'Find the radius of the sphere', raw`From the side, the sphere is a circle inside a triangle with sides ${slant}, ${slant} and ${2 * r}. The area of a triangle is half its perimeter times the radius of the circle inside it: $$\tfrac12 \cdot ${2 * r} \cdot ${h} = \tfrac12(${slant} + ${slant} + ${2 * r}) \cdot R$$ $$${r * h} = ${r + slant}R$$ $$R = ${T(ball)}$$`,
        'Find both volumes', raw`$$\begin{aligned} \text{cone: } & \tfrac13\pi \cdot ${r}^2 \cdot ${h} = ${T(q(r * r * h, 3))}\pi \\ \text{sphere: } & \tfrac43\pi \cdot \left(${T(ball)}\right)^3 = ${T(mul(q(4, 3), pow(ball, 3)))}\pi \end{aligned}$$`,
        'Write the ratio', raw`$$${T(q(r * r * h, 3))} : ${T(mul(q(4, 3), pow(ball, 3)))} = ${ratioOf.n} : ${ratioOf.d}$$`) };
    },
  },
};
