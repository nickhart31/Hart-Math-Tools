// The problem makers for Meet 3's topics. See index.js for what a maker is; its recipe is in ../recipes/.
import {
  raw, number, degrees, expression, pair, points, complex, values,
} from '../meets/helpers.js';
import {
  range, sum, product, gcd, lcm, isPrime, choose, byNumber, q, add, mul, sub, div, pow, size, same, S, T, mixed,
  par, plus, times, terms, poly, factor, evaluate, expand, root, TRIPLES, usd, commas, listed, NAMES, safeToRound,
  made, whole, ratio, frac, cents, tidy, up, mono, falling, perm, chosen, swap, raised, repeats, sayRepeats,
  synthetic, longDivision, divisionSteps,
} from './kit.js';
import {
  sketch, line, arrow, measure, shape, ticks, on, polar,
} from '../draw.js';

/** n/d the way it comes out of the counting, and then in lowest terms: \tfrac{20}{50} = \tfrac25. */
const over = (n, d) => raw`\tfrac{${n}}{${d}}`;
const lowest = (n, d) => `${over(n, d)}${gcd(n, d) > 1 ? ` = ${T(q(n, d))}` : ''}`;
const fits = (x, top = 100000) => mul(x, 1).d <= top;
const list2 = (list) => list.join(', ');
/** Every roll of two dice, as [first, second]. */
const ROLLS = range(1, 6).flatMap((a) => range(1, 6).map((b) => [a, b]));
const rolls = (list) => list.map(([a, b]) => `(${a}, ${b})`).join(', ');
const factorsOf = (n) => range(2, n).filter((p) => isPrime(p) && n % p === 0);
const people = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** A complex number [real part, i part], and working with them. */
const c$ = (a, b = 0) => [mul(a, 1), mul(b, 1)];
const cAdd = (...list) => list.reduce(([a, b], [c, d]) => [add(a, c), add(b, d)]);
const cMul = (...list) => list.reduce(([a, b], [c, d]) => [sub(mul(a, c), mul(b, d)), add(mul(a, d), mul(b, c))]);
const cTimes = (k, [a, b]) => [mul(k, a), mul(k, b)];
const cSub = (x, y) => cAdd(x, cTimes(-1, y));
const bar = ([a, b]) => [a, mul(-1, b)];
const cSize = ([a, b]) => add(mul(a, a), mul(b, b));
const cDiv = (x, y) => cTimes(div(1, cSize(y)), cMul(x, bar(y)));
const cSame = (x, y) => same(x[0], y[0]) && same(x[1], y[1]);
/** As TeX, 3 - 4i, and as an answer to type. */
const cT = ([a, b]) => terms([a, ''], [b, 'i']);
const cS = ([a, b]) => {
  const [real, im] = [mul(a, 1), mul(b, 1)];
  if (!im.n) return S(real);
  if (!real.n) return mono(im, 'i');
  return `${S(real)} ${im.n < 0 ? '-' : '+'} ${mono({ n: Math.abs(im.n), d: im.d }, 'i')}`;
};
const cP = (x) => (size(x[0]) && size(x[1]) ? `(${cT(x)})` : size(x[0]) < 0 || size(x[1]) < 0 ? `(${cT(x)})` : cT(x));
/** The four products of (a + bi)(c + di), before i^2 is changed. */
const foil = ([a, b], [c, d]) => terms([mul(a, c), ''], [mul(a, d), 'i'], [mul(b, c), 'i'], [mul(b, d), 'i^2']);
/** Multiplying two complex numbers, as two lines. */
const multiplied = (x, y) => `$$${cP(x)}${cP(y)}$$ $$= ${foil(x, y)}$$ $$= ${cT(cMul(x, y))}$$`;
const MINUS = 'Remember that $i^2 = -1$.';
/** Dividing, as the bodies of two steps: the conjugate, and then the answer. */
const divided = (x, y) => [
  raw`The conjugate of $${cT(y)}$ is $${cT(bar(y))}$. Multiply the top and the bottom by it: $$\text{top: } ${cP(x)}${cP(bar(y))}$$ $$= ${foil(x, bar(y))}$$ $$= ${cT(cMul(x, bar(y)))}$$ $$\text{bottom: } ${T(mul(y[0], y[0]))} + ${T(mul(y[1], y[1]))} = ${T(cSize(y))}$$`,
  raw`$$\frac{${cT(cMul(x, bar(y)))}}{${T(cSize(y))}} = ${cT(cDiv(x, y))}$$`,
];

/** (a + c√k) as TeX and as an answer to type. */
const surd = (a, c, k) => ({
  tex: terms([a, ''], [c, raw`\sqrt{${k}}`]),
  text: size(a) ? `${S(a)} ${size(c) < 0 ? '-' : '+'} ${mono(mul(c, Math.sign(size(c))), `√${k}`)}` : mono(c, `√${k}`),
});
const squareFree = (n, k = 2) => range(2, Math.floor(n ** (1 / k) + 1e-9)).every((d) => n % d ** k);
const radical = (n, x) => (n === 2 ? raw`\sqrt{${x}}` : raw`\sqrt[${n}]{${x}}`);
const digitsIn = (n, base) => n.toString(base);

export default {
  probability: {
    '3a'({ red, white, blue }, r) {
      const has = { red, white, blue };
      const order = r.shuffle(['red', 'white', 'blue']);
      const total = red + white + blue;
      const counts = order.map((color) => has[color]);
      const top = product(counts);
      const bottom = total * (total - 1) * (total - 2);
      return made({ red, white, blue, order },
        raw`In a box there are ${red} red, ${white} white and ${blue} blue poker chips. ${r.pick(NAMES)} chooses three chips at random, one after another, and doesn't put any back. What is the probability of choosing a ${order[0]} chip, then a ${order[1]} chip, then a ${order[2]} chip?`,
        number(S(q(top, bottom))),
        'Count the chips', raw`$$${red} + ${white} + ${blue} = ${total}$$`,
        'Find each probability', raw`There is one fewer chip in the box each time. Each color is new, so none of it is gone yet. $$\text{${order[0]}: } ${over(counts[0], total)}$$ $$\text{${order[1]}: } ${over(counts[1], total - 1)}$$ $$\text{${order[2]}: } ${over(counts[2], total - 2)}$$`,
        'Multiply', raw`All three have to happen, one after another: $$${counts.map((c, i) => over(c, total - i)).join(raw` \cdot `)}$$ $$= ${lowest(top, bottom)}$$`);
    },
    '3b'({ n, k, kind, side }) {
      if (k >= n) return null;
      const which = kind === 'exactly' ? [k] : range(k, n);
      const ways = sum(which.map((j) => choose(n, j)));
      const one = (j) => raw`\text{${j} ${j === 1 ? side.slice(0, -1) : side}: } \tbinom{${n}}{${j}} = ${choose(n, j)}`;
      return made({ n, k, kind, side },
        raw`${['', '', '', 'Three', 'Four', 'Five', 'Six'][n]} people each flip a fair coin. What is the probability that ${kind} ${k} of the flips ${k === 1 ? 'is' : 'are'} ${side}?`,
        number(S(q(ways, 2 ** n))),
        'Count all the results', raw`Each coin has 2 results: $$2^${n} = ${2 ** n}$$ All of them are equally likely.`,
        'Count the ones that work', raw`Choose which of the ${n} coins show ${side}. ${kind === 'exactly' ? '' : `“At least ${k}” means ${listed(which, 'or')}. `}$$${which.map(one).join('$$ $$')}$$${which.length > 1 ? raw` Add them: $$${which.map((j) => choose(n, j)).join(' + ')} = ${ways}$$` : ''}`,
        'Divide', `$$${lowest(ways, 2 ** n)}$$`);
    },
    '3c'({ n, m, kind }) {
      const fit = range(1, n).filter((x) => ({ prime: isPrime(x), multiple: x % m === 0, digit: String(x).includes(m) })[kind]);
      if (fit.length < 2 || fit.length > 20) return null;
      const what = { prime: 'is prime', multiple: `is a multiple of ${m}`, digit: `has the digit ${m} in it` }[kind];
      const how = {
        prime: 'A prime has exactly two factors, 1 and itself. So 1 is not a prime, and 2 is the only even one.',
        multiple: `Count by ${m}s, and stop before you pass ${n}.`,
        digit: `The ${m} can be in the ones place or the tens place. Count a number with two of them only once.`,
      }[kind];
      return made({ n, m, kind },
        raw`If a whole number is chosen at random from 1 to ${n}, including 1 and ${n}, what is the probability that it ${what}?`,
        number(S(q(fit.length, n))),
        'List the numbers that fit', raw`${how} The numbers are ${list2(fit)}. That is ${fit.length} numbers.`,
        'Divide', raw`There are ${n} numbers to choose from: $$${lowest(fit.length, n)}$$`);
    },
    '3d'({ nickels, dimes, quarters, least }, r) {
      const coins = [['nickel', 5, nickels], ['dime', 10, dimes], ['quarter', 25, quarters]];
      const kinds = coins.flatMap(([a, x, m], i) => coins.slice(i).map(([b, y, n], j) => (j
        ? { name: `a ${a} and a ${b}`, worth: x + y, ways: m * n, work: raw`${m} \cdot ${n} = ${m * n}` }
        : { name: `two ${a}s`, worth: 2 * x, ways: choose(m, 2), work: m > 2 ? raw`\frac{${m} \cdot ${m - 1}}{2} = ${choose(m, 2)}` : `${choose(m, 2)}` })))
        .filter((k) => k.ways);
      const good = kinds.filter((k) => k.worth >= least);
      const [n, all] = [nickels + dimes + quarters, sum(kinds.map((k) => k.ways))];
      const ways = sum(good.map((k) => k.ways));
      if (good.length === kinds.length || !good.length) return null;
      return made({ nickels, dimes, quarters, least },
        raw`${r.pick(NAMES)} has ${people(nickels, 'nickel', 'nickels')}, ${people(dimes, 'dime', 'dimes')} and ${people(quarters, 'quarter', 'quarters')} in a pocket, and draws out two coins at random. What is the probability that the two coins are worth at least ${least} cents?`,
        number(S(q(ways, all))),
        'Count all the pairs', raw`There are ${n} coins. Order doesn't matter, so divide by 2: $$\frac{${n} \cdot ${n - 1}}{2} = ${all}$$`,
        'Find the pairs that are worth enough', `${good.map((k) => raw`${k.name[0].toUpperCase()}${k.name.slice(1)} (${k.worth} cents): $$${k.work}$$`).join(' ')}${good.length > 1 ? ` Add them: $$${good.map((k) => k.ways).join(' + ')} = ${ways}$$` : ''}`,
        'Divide', `$$${lowest(ways, all)}$$`);
    },
    '3e'({ kind, v }) {
      const fit = ROLLS.filter(([a, b]) => ({ sum: a + b === v, least: a + b >= v, product: a * b === v, apart: Math.abs(a - b) === v })[kind]);
      if (fit.length < 2 || (kind === 'least' && v < 7)) return null;
      const what = { sum: `the sum is ${v}`, least: `the sum is at least ${v}`, product: `the product of the two numbers is ${v}`, apart: `one number is exactly ${v} more than the other` }[kind];
      const body = kind === 'least'
        ? raw`Go one sum at a time: ${range(v, 12).map((s) => `${s} has ${people(13 - s, 'way', 'ways')}`).join(', ')}. ${v < 12 ? `$$${range(v, 12).map((s) => 13 - s).join(' + ')} = ${fit.length}$$` : ''}`
        : raw`${rolls(fit)}. That is ${fit.length} rolls. A roll like (1, 2) is not the same as (2, 1), because the dice are different.`;
      return made({ kind, v },
        raw`Two fair six-sided dice are rolled. What is the probability that ${what}?`,
        number(S(q(fit.length, 36))),
        'Count all the rolls', raw`$$6 \cdot 6 = 36$$`,
        'List the rolls that work', body,
        'Divide', `$$${lowest(fit.length, 36)}$$`);
    },
    '3f'({ a, b, c, thing }, r) {
      if (new Set([a, b, c]).size < 3) return null;
      const [x, y, z] = r.shuffle(NAMES);
      const [does, will, not] = {
        shoes: ['wears blue shoes', 'wear blue shoes', 'will not'],
        bus: ['takes the bus', 'take the bus', 'will not'],
        lunch: ['buys lunch', 'buy lunch', 'will not'],
      }[thing];
      const answer = tidy((a * b * (100 - c)) / 1e6, 6);
      const d = (n) => tidy(n / 100, 2);
      return made({ a, b, c },
        raw`On ${a}% of the days ${x} ${does}. On ${b}% of the days ${y} ${does}, and on ${c}% of the days ${z} ${does}. Their choices don't depend on each other. Find the probability that, on a given day, ${x} and ${y} ${will} and ${z} does not. Express your answer as a decimal.`,
        number(`${answer}`),
        'Write each part as a decimal', raw`${x} does it with probability ${d(a)}, and ${y} with probability ${d(b)}. ${z} does **not** do it with probability $$1 - ${d(c)} = ${d(100 - c)}$$`,
        'Multiply', raw`The choices don't depend on each other, so multiply: $$${d(a)}(${d(b)})(${d(100 - c)}) = ${answer}$$`);
    },
    '3g'({ n, w, k, who }) {
      if (w < k || w > n - 2) return null;
      const [place, group] = { council: [`A town council has ${n} members. ${w} of them are teachers.`, 'teachers'], team: [`A team has ${n} players. ${w} of them are seniors.`, 'seniors'], club: [`A chess club has ${n} members. ${w} of them are new.`, 'new members'] }[who];
      const number2 = { 2: 'Two', 3: 'Three' }[k];
      return made({ n, w, k },
        raw`${place} ${number2} of the ${n} people are chosen at random to go to a meeting. What is the probability that all ${number2.toLowerCase()} are ${group}?`,
        number(S(q(choose(w, k), choose(n, k)))),
        'Go one person at a time', raw`The first person is one of the ${w} with probability $${over(w, n)}$. Then there is one fewer of them, and one fewer person in all. $$${range(0, k - 1).map((i) => over(w - i, n - i)).join(raw` \cdot `)}$$`,
        'Multiply', `$$= ${lowest(perm(w, k), perm(n, k))}$$`,
        'Check with combinations', raw`Count the groups of ${k}. Order doesn't matter. $$\frac{\tbinom{${w}}{${k}}}{\tbinom{${n}}{${k}}} = ${lowest(choose(w, k), choose(n, k))}$$ It is the same answer.`);
    },
    '3h'({ g1, b1, g2, b2, who, room }) {
      const [one, two] = who === 'boy' ? [b1, b2] : [g1, g2];
      const from = room === 1 ? one : two;
      if (one === two) return null;
      return made({ g1, b1, g2, b2, who, room },
        raw`In room 106 there are ${g1 + b1} freshmen: ${g1} girls and ${b1} boys. In room 108 there are ${g2 + b2} freshmen: ${g2} girls and ${b2} boys. If a ${who} is chosen at random from all of these freshmen, what is the probability that the ${who} came from room ${room === 1 ? 106 : 108}?`,
        number(S(q(from, one + two))),
        `Count the ${who}s`, raw`You already know that a ${who} was chosen. So the ${who === 'boy' ? 'girls' : 'boys'} don't matter. $$${one} + ${two} = ${one + two}$$`,
        'Divide', raw`${from} of the ${one + two} ${who}s are from room ${room === 1 ? 106 : 108}: $$${lowest(from, one + two)}$$`);
    },
    '4a'({ a, b, c, x, y, z, thing }) {
      const k = x + y + z;
      if (x > a || y > b || z > c || k > 6 || k < 3 || (x === a && y === b && z === c)) return null;
      const [text, names] = {
        committee: [`A committee has ${a} Democrats, ${b} Republicans and ${c} Independents. ${k} of them are chosen at random to speak at a meeting.`, ['Democrat', 'Republican', 'Independent']],
        marbles: [`A jar has ${a} blue, ${b} red and ${c} green marbles. ${k} marbles are taken out at random, all at once.`, ['blue marble', 'red marble', 'green marble']],
        movies: [`A list has ${a} history movies, ${b} comedies and ${c} mysteries. A class watches ${k} of them, chosen at random.`, ['history movie', 'comedy', 'mystery']],
      }[thing];
      const many = (n, one) => people(n, one, one.endsWith('y') ? `${one.slice(0, -1)}ies` : `${one}s`);
      const n = a + b + c;
      const ways = choose(a, x) * choose(b, y) * choose(c, z);
      const verb = thing === 'movies' ? 'the class watches' : 'exactly';
      return made({ a, b, c, x, y, z },
        raw`${text} What is the probability that ${verb === 'exactly' ? 'there are ' : `${verb} `}${listed([many(x, names[0]), many(y, names[1]), many(z, names[2])])}${verb === 'exactly' ? ' in the group' : ''}?`,
        number(S(q(ways, choose(n, k)))),
        'Count all the groups', raw`Order doesn't matter. Choose ${k} from ${a} + ${b} + ${c} = ${n}:${swap(n, k)} $$\tbinom{${n}}{${k}} = ${chosen(n, k)}$$`,
        'Count the groups that work', raw`Choose each kind on its own: $$\tbinom{${a}}{${x}} = ${choose(a, x)} \qquad \tbinom{${b}}{${y}} = ${choose(b, y)} \qquad \tbinom{${c}}{${z}} = ${choose(c, z)}$$ Any choice of one kind can go with any choice of the others, so multiply: $$${choose(a, x)} \cdot ${choose(b, y)} \cdot ${choose(c, z)} = ${ways}$$`,
        'Divide', `$$${lowest(ways, choose(n, k))}$$`);
    },
    '4b'({ p, n, k, thing }, r) {
      const yes = frac(p);
      const no = sub(1, yes);
      if (k >= n) return null;
      const js = range(k, n);
      const part = (j) => choose(n, j) * yes.n ** j * no.n ** (n - j);
      const all = yes.d ** n;
      const top = sum(js.map(part));
      const name = r.pick(NAMES);
      const text = {
        rain: raw`The probability of rain is $${T(yes)}$ on each of the next ${n} days, and no day depends on another. Find the probability that it rains on at least ${k} of the ${n} days.`,
        'free throws': raw`${name} makes $${T(yes)}$ of all free throws. Find the probability that ${name} makes at least ${k} of the next ${n}.`,
        seeds: raw`Each seed in a packet grows with a probability of $${T(yes)}$. ${name} plants ${n} seeds. Find the probability that at least ${k} of them grow.`,
      }[thing];
      const show = (j) => raw`${j} of ${n}: $$\tbinom{${n}}{${j}} ${raised(yes, j)}${j < n ? raised(no, n - j) : ''} = ${over(part(j), all)}$$`;
      const few = k === 1 || (js.length > 3 && k < js.length);
      if (few) {
        const less = range(0, k - 1);
        return made({ p, n, k }, text, number(S(q(top, all))),
          'Look at the other side', raw`“At least ${k}” is everything except ${listed(less, 'or')}. That is less work. The probability of “no” is $1 - ${T(yes)} = ${T(no)}$.`,
          'Find the ones that don’t work', raw`Choose which of the ${n} are “yes”, then multiply the probabilities. ${less.map((j) => (j ? show(j) : raw`0 of ${n}: $$${raised(no, n)} = ${over(no.n ** n, all)}$$`)).join(' ')}`,
          'Subtract from 1', raw`$$1 - ${less.map((j) => over(part(j), all)).join(' - ')}$$ $$= ${lowest(top, all)}$$`);
      }
      return made({ p, n, k }, text, number(S(q(top, all))),
        'Split it up', raw`“At least ${k}” means ${listed(js, 'or')} of the ${n}. The probability of “no” is $1 - ${T(yes)} = ${T(no)}$.`,
        'Find each one', raw`Choose which of the ${n} are “yes”, then multiply the probabilities. ${js.map(show).join(' ')}`,
        'Add', raw`$$${js.map((j) => over(part(j), all)).join(' + ')}$$ $$= ${lowest(top, all)}$$`);
    },
    '4c'({ green, blue, red, yellow }) {
      const has = [['green', green], ['blue', blue], ['red', red], ['yellow', yellow]];
      const n = green + blue + red + yellow;
      if (new Set([green, blue, red, yellow]).size < 2) return null;
      const ways = has.map(([, c]) => c * (c - 1));
      return made({ green, blue, red, yellow },
        raw`A bag has ${green} green marbles, ${blue} blue marbles, ${red} red marbles and ${yellow} yellow marbles in it. Two marbles are drawn from the bag at random, one at a time, without replacement. What is the probability that both marbles are the same color?`,
        number(S(q(sum(ways), n * (n - 1)))),
        'Count all the draws', raw`There are ${n} marbles for the first draw and ${n - 1} for the second: $$${n} \cdot ${n - 1} = ${n * (n - 1)}$$`,
        'Count the draws that match', raw`After the first marble there is one fewer of its color. $$${has.map(([name, c]) => raw`\text{${name}: } ${c} \cdot ${c - 1} = ${c * (c - 1)}`).join('$$ $$')}$$ Add them: $$${ways.join(' + ')} = ${sum(ways)}$$`,
        'Divide', `$$${lowest(sum(ways), n * (n - 1))}$$`);
    },
    '4d'({ digits, size: count, ask, h }) {
      const list = digits.slice(0, count).sort(byNumber);
      const fit = list.filter((d) => ({ even: d % 2 === 0, odd: d % 2, more: d >= h, less: d < h })[ask]);
      if (!fit.length || fit.length === count) return null;
      const last = ask === 'even' || ask === 'odd';
      const what = { even: 'is even', odd: 'is odd', more: `is greater than ${h * 100}`, less: `is less than ${h * 100}` }[ask];
      const total = perm(count, 3);
      return made({ list, ask, h },
        raw`A number is selected at random from all the three-digit numbers that can be formed from the digits ${listed(list)}, without using a digit twice. What is the probability that the number ${what}?`,
        number(S(q(fit.length, count))),
        'Find the digit that matters', last ? raw`A number is ${ask} when its last digit is ${ask}. The other two digits don't matter.` : raw`The first digit decides it. The number ${what} when its first digit is ${fit.length > 1 ? `${listed(fit, 'or')}` : fit[0]}.`,
        'Count the digits that work', raw`Every digit is equally likely to be in the ${last ? 'last' : 'first'} place. Of the ${count} digits, ${fit.length === 1 ? `only ${fit[0]} works` : `${fit.length} work: ${listed(fit)}`}. $$${lowest(fit.length, count)}$$`,
        'Check by counting numbers', raw`In all: $${count} \cdot ${count - 1} \cdot ${count - 2} = ${total}$. With the ${last ? 'last' : 'first'} digit chosen first: $${fit.length} \cdot ${count - 1} \cdot ${count - 2} = ${(total / count) * fit.length}$. $$${lowest((total / count) * fit.length, total)}$$`);
    },
    '4e'({ a, b, c, pa, pb, pc, ask }, r) {
      const bought = [a, b, c].map((x) => x * 100);
      if (new Set([pa, pb, pc]).size < 3 || b * 100 === sum(bought)) return null;
      const bad = [pa, pb, pc].map((p, i) => (bought[i] * p) / 100);
      const kept = ask === 'good' ? bought.map((x, i) => x - bad[i]) : bad;
      const which = r.int(0, 2);
      const thing = r.pick(['computer chips', 'light bulbs', 'batteries']);
      const one = { 'computer chips': 'chip', 'light bulbs': 'bulb', batteries: 'battery' }[thing];
      const word = ask === 'good' ? 'good' : 'defective';
      return made({ bought, percents: [pa, pb, pc], ask, which },
        raw`A company ordered ${commas(sum(bought))} ${thing}. Of those, ${bought[0]} were from supplier A, ${bought[1]} from supplier B, and ${bought[2]} from supplier C. It is known that ${pa}% of supplier A's, ${pb}% of supplier B's, and ${pc}% of supplier C's are defective. If a ${one} selected at random is ${word}, what is the probability that it came from supplier ${'ABC'[which]}? Give your answer as a fraction in simplest form.`,
        number(S(q(kept[which], sum(kept)))),
        `Count the ${word} ones`, raw`${ask === 'good' ? 'Take the percent that is **good**, which is 100% minus the defective part. ' : ''}$$${kept.map((n, i) => raw`\text{${'ABC'[i]}: } ${tidy((ask === 'good' ? 100 - [pa, pb, pc][i] : [pa, pb, pc][i]) / 100)} \cdot ${bought[i]} = ${n}`).join('$$ $$')}$$`,
        'Add', raw`Only the ${word} ones matter, because you know that it is ${word}. $$${kept.join(' + ')} = ${sum(kept)}$$`,
        'Divide', raw`${kept[which]} of the ${sum(kept)} came from supplier ${'ABC'[which]}: $$${lowest(kept[which], sum(kept))}$$`);
    },
    '4f'({ n, m }) {
      const primes = factorsOf(m);
      const count = (d) => Math.floor(n / d);
      const fit = range(1, n).filter((x) => gcd(x, m) > 1).length;
      if (primes.length < 2) return null;
      const pairs = primes.flatMap((p, i) => primes.slice(i + 1).map((s) => p * s));
      const all = product(primes);
      const first = sum(primes.map(count));
      const second = sum(pairs.map(count));
      const three = primes.length === 3;
      return made({ n, m },
        raw`A positive integer, $n$, is picked at random from the integers 1 to ${n} inclusive. What is the probability that the greatest common factor of $n$ and ${m} is greater than 1?`,
        number(S(q(fit, n))),
        'Find the primes', raw`The prime factors of ${m} are ${listed(primes)}. So $n$ must be a multiple of ${listed(primes, 'or')}.`,
        'Count the multiples', raw`Divide ${n} by each prime and drop the remainder: $$${primes.map((p) => raw`\text{multiples of ${p}: } ${count(p)}`).join('$$ $$')}$$ $$${primes.map(count).join(' + ')} = ${first}$$`,
        'Fix what was counted twice', raw`Take out the multiples of ${listed(pairs)}: $$${first} - ${pairs.map(count).join(' - ')} = ${first - second}$$${three ? raw` A multiple of ${all} was added 3 times and taken out 3 times, so put it back once: $$${first - second} + ${count(all)} = ${fit}$$` : ''}`,
        'Divide', `$$${lowest(fit, n)}$$`);
    },
    '4g'({ x, y, goal, ask }) {
      const n = x + y - 1;
      if (x >= y || n > 6 || goal - y < 0 || goal - x < 1) return null;
      const need = ask === 'ahead' ? x : y;
      const js = range(need, n);
      const ways = sum(js.map((j) => choose(n, j)));
      return made({ x, y, goal, ask },
        raw`In a game, the first team to score ${goal} points wins. The Hawks lead the Owls ${goal - x} to ${goal - y}. If each team has an equal chance of scoring each point, find the probability that the ${ask === 'ahead' ? 'Hawks' : 'Owls'} win the game.`,
        number(S(q(ways, 2 ** n))),
        'See how much is left', raw`The Hawks need ${people(x, 'more point', 'more points')}, and the Owls need ${y}. So the game is over after at most $${x} + ${y} - 1 = ${n}$ more points.`,
        `Pretend that they play all ${n}`, raw`It doesn't change who wins, and now every result is equally likely. There are $2^${n} = ${2 ** n}$ results. The ${ask === 'ahead' ? 'Hawks' : 'Owls'} win when they score at least ${need} of the ${n} points.`,
        'Count those results', raw`$$${js.map((j) => raw`\tbinom{${n}}{${j}}`).join(' + ')}$$ $$= ${js.length > 1 ? `${js.map((j) => choose(n, j)).join(' + ')} = ` : ''}${ways}$$`,
        'Divide', `$$${lowest(ways, 2 ** n)}$$`);
    },
    '4h'({ word, k }) {
      const n = word.length;
      const twice = repeats(word);
      const good = sum(twice.map(([, c]) => choose(c, 2) * (k === 3 ? n - c : 1)));
      const line2 = ([letter, c]) => raw`\text{${letter}: } ${k === 3 ? raw`${choose(c, 2)} \cdot ${n - c}` : raw`\tbinom{${c}}{2}`} = ${choose(c, 2) * (k === 3 ? n - c : 1)}`;
      return made({ word, k },
        raw`Each of the letters in the word ${word} is written on a separate card. The cards are mixed, and ${k === 2 ? 'two' : 'three'} cards are drawn at random. Find the probability that ${k === 2 ? 'both cards have' : 'exactly two of the cards have'} the same letter.`,
        number(S(q(good, choose(n, k)))),
        'Count all the draws', raw`There are ${n} cards: $$\tbinom{${n}}{${k}} = ${chosen(n, k)}$$`,
        'Find the letters that repeat', raw`The word has ${sayRepeats(word)}. Every other letter is there once.`,
        'Count the draws that work', raw`${k === 2 ? 'Choose 2 cards with the same letter.' : 'Choose 2 cards with the same letter, and then 1 of the cards with any other letter.'} $$${twice.map(line2).join('$$ $$')}$$${twice.length > 1 ? raw` Add them: $$${twice.map(([, c]) => choose(c, 2) * (k === 3 ? n - c : 1)).join(' + ')} = ${good}$$` : ''}`,
        'Divide', `$$${lowest(good, choose(n, k))}$$`);
    },
    '5a'({ t, faces, s }) {
      const loaded = String(faces).split(' ').map(Number);
      const weight = (f) => (loaded.includes(f) ? t : 1);
      const all = sum(range(1, 6).map(weight));
      const fit = ROLLS.filter(([a, b]) => a + b === s);
      const ways = sum(fit.map(([a, b]) => weight(a) * weight(b)));
      if (q(ways, all * all).n * 36 === fit.length * q(ways, all * all).d || !fit.some(([a, b]) => weight(a) * weight(b) > 1)) return null;
      const plain = range(1, 6).filter((f) => !loaded.includes(f));
      return made({ t, loaded, s },
        raw`A die is loaded so that ${loaded.length > 1 ? `the numbers ${loaded[0]} and ${loaded[1]} each come` : `the number ${loaded[0]} comes`} up ${t} times as often as each of the numbers ${listed(plain)}. If the die is rolled twice, what is the probability that the sum is ${s}?`,
        number(S(q(ways, all * all))),
        'Give each face its share', raw`Let each ordinary face have 1 share. Then ${loaded.length > 1 ? `${loaded[0]} and ${loaded[1]} have ${t} shares each` : `${loaded[0]} has ${t} shares`}. In all: $$${range(1, 6).map(weight).join(' + ')} = ${all}$$ So an ordinary face has a probability of $${over(1, all)}$, and a loaded one has $${over(t, all)}$.`,
        `List the rolls that add to ${s}`, raw`Multiply the shares of the two faces. $$${fit.map(([a, b]) => raw`(${a}, ${b})\text{: } ${weight(a)} \cdot ${weight(b)} = ${weight(a) * weight(b)}`).join('$$ $$')}$$`,
        'Add and divide', raw`The shares add to ${ways}. The bottom is $${all} \cdot ${all} = ${all * all}$. $$${lowest(ways, all * all)}$$`);
    },
    '5b'({ n, k, m, end }) {
      const [small, big] = end === 'smallest' ? [m - 1, n - m] : [n - m, m - 1];
      if (small < 1 || big < k - 2 || k > n - 2 || m >= n) return null;
      const ways = small * choose(big, k - 2);
      const [low, high] = end === 'smallest' ? ['less', 'greater'] : ['greater', 'less'];
      const spot = (word, from, to) => (from === to ? `${word} ${from}` : `${word} from ${from} to ${to}`);
      const [lowRange, highRange] = end === 'smallest' ? [[1, m - 1], [m + 1, n]] : [[m + 1, n], [1, m - 1]];
      return made({ n, k, m, end },
        raw`A lottery selects ${k} different numbers at random from the whole numbers from 1 to ${n}. What is the probability that the second ${end} number selected is ${m}? Express it as a fraction in simplest form.`,
        number(S(q(ways, choose(n, k)))),
        'Count all the choices', raw`Choose ${k} of ${n}:${swap(n, k)} $$\tbinom{${n}}{${k}} = ${chosen(n, k)}$$`,
        'See what has to happen', raw`${m} is chosen. Exactly 1 number is ${low} than ${m}, and the other ${k - 2} ${k === 3 ? 'is' : 'are'} ${high}.`,
        'Count the choices that work', raw`The ${low === 'less' ? 'smaller' : 'larger'} one is ${spot('', ...lowRange).trim()}: ${people(small, 'way', 'ways')}. The ${high === 'less' ? 'smaller' : 'larger'} ${k === 3 ? 'one is' : 'ones are'} ${spot('', ...highRange).trim()}: $$\tbinom{${big}}{${k - 2}} = ${choose(big, k - 2)}$$ Multiply: $$${small} \cdot ${choose(big, k - 2)} = ${ways}$$`,
        'Divide', `$$${lowest(ways, choose(n, k))}$$`);
    },
    '5c'({ bags, green, other }) {
      const rows = green.slice(0, bags).map((g, i) => [g, other[i]]);
      const chances = rows.map(([g, o]) => q(g, g + o));
      const common = chances.map((c) => c.d).reduce(lcm);
      const total = add(...chances);
      if (common > 60 || new Set(chances.map(S)).size < bags - 1) return null;
      return made({ rows },
        raw`${bags === 3 ? 'Three' : 'Four'} bags have the marbles listed below. If a bag is chosen at random and a marble is chosen at random from it, what is the probability that the marble is green? Express your answer as a fraction in simplest form. $$\begin{aligned} ${rows.map(([g, o], i) => raw`&\text{Bag ${i + 1}: ${g} green, ${o} blue}`).join(raw` \\ `)} \end{aligned}$$`,
        number(S(div(total, bags))),
        'Find the chance in each bag', raw`The bags don't have the same number of marbles, so don't pour them together. $$${rows.map(([g, o], i) => raw`\text{Bag ${i + 1}: } ${lowest(g, g + o)}`).join('$$ $$')}$$`,
        'Add them', raw`Use ${common} on the bottom: $$${chances.map((c) => over((c.n * common) / c.d, common)).join(' + ')}$$ $$= ${over((total.n * common) / total.d, common)}$$`,
        `Divide by ${bags}`, raw`Each bag is chosen with probability $${over(1, bags)}$: $$${over(1, bags)} \cdot ${over((total.n * common) / total.d, common)} = ${lowest((total.n * common) / total.d, bags * common)}$$`);
    },
    '5d'({ n, m, thing }) {
      if (n > m) return null;
      const [count, before] = [{ 3: 'Three', 4: 'Four', 5: 'Five' }[n], {
        entrees: `each choose one of the ${m} entrees at a restaurant at random`,
        numbers: `each think of a whole number from 1 to ${m} at random`,
        colors: `each pick one of ${m} colors of T-shirt at random`,
      }[thing]];
      const same2 = { entrees: 'the same entree', numbers: 'the same number', colors: 'the same color' }[thing];
      const [diff, all] = [perm(m, n), m ** n];
      return made({ n, m },
        raw`${count} friends ${before}. What is the probability that at least two of them choose ${same2}?`,
        number(S(q(all - diff, all))),
        'Look at the other side', raw`“At least two the same” is everything except “all different”, and “all different” is easier to find.`,
        'Find the chance that all are different', raw`The first friend can choose anything. Each one after that has one fewer choice: $$${falling(m, n).map((x) => over(x, m)).join(raw` \cdot `)}$$ $$= ${lowest(diff, all)}$$`,
        'Subtract from 1', raw`$$1 - ${T(q(diff, all))} = ${T(q(all - diff, all))}$$`);
    },
    '5e'({ best, up: ahead, p, ask }) {
      const need = (best + 1) / 2;
      const other = frac(p);
      const lead = sub(1, other);
      const left = need - ahead;
      if (left < 1) return null;
      // The winner of the last game wins the series: `w` more wins for the team, and up to l - 1 losses.
      const [w, l, win, lose] = ask === 'ahead' ? [left, need, lead, other] : [need, left, other, lead];
      const js = range(0, l - 1);
      const each = js.map((j) => mul(choose(w - 1 + j, j), pow(win, w), pow(lose, j)));
      const answer = add(...each);
      if (answer.d > 99999) return null;
      const bottom = Math.max(...each.map((x) => x.d));
      const common = each.map((x) => x.d).reduce(lcm, bottom);
      const [team, rival] = ask === 'ahead' ? ['Mudville', 'Sludgetown'] : ['Sludgetown', 'Mudville'];
      return made({ best, ahead, p, ask },
        raw`Mudville High is playing Sludgetown in a best of ${best} series. The first team to win ${need} games wins the series. The probability that Sludgetown will win any one of the games is $${T(other)}$. However, Mudville wins the first ${ahead === 1 ? 'game' : 'two games'}. Find the probability that ${team} will win the series from this point.`,
        number(S(answer)),
        'See what is needed', raw`${team} needs ${people(w, 'more win', 'more wins')}, before ${rival} gets ${people(l, 'more win', 'more wins')}. ${team} wins a game with probability $${T(win)}$ and loses with probability $${T(lose)}$.`,
        'Split it by the number of losses', raw`The series ends when ${team} wins, so the last game is a win. ${js.length > 1 ? 'The losses can go anywhere before it. ' : ''}${js.map((j) => raw`${j === 0 ? 'No losses' : people(j, 'loss', 'losses')}: $$${j && choose(w - 1 + j, j) > 1 ? raw`${choose(w - 1 + j, j)} \cdot ` : ''}${raised(win, w)}${j ? raised(lose, j) : ''} = ${T(each[j])}$$`).join(' ')}`,
        ...(js.length > 1 ? ['Add', raw`$$${each.map((x) => over((x.n * common) / x.d, common)).join(' + ')}$$ $$= ${lowest((answer.n * common) / answer.d, common)}$$`] : []));
    },
    '5f'({ a, b, k, thing }) {
      const js = range((k + 1) / 2, k).filter((j) => j <= a && k - j <= b);
      if (b < (k + 1) / 2 || a < (k + 1) / 2 || js.length < 2) return null;
      const n = a + b;
      const ways = js.map((j) => choose(a, j) * choose(b, k - j));
      const [text, one, two] = {
        mice: [`There are ${a} white and ${b} brown mice in a lab. ${k} are chosen at random to be used in an experiment.`, 'white mice', 'brown mice'],
        pens: [`A drawer has ${a} blue pens and ${b} black pens. ${k} pens are taken out at random.`, 'blue pens', 'black pens'],
        students: [`A club has ${a} juniors and ${b} seniors. ${k} of them are chosen at random for a trip.`, 'juniors', 'seniors'],
      }[thing];
      const first = thing === 'mice' ? 'used' : 'chosen';
      return made({ a, b, k },
        raw`${text} Find the probability that more ${one} than ${two} are ${first}. Express the answer in simplest form.`,
        number(S(q(sum(ways), choose(n, k)))),
        'Count all the groups', raw`Choose ${k} of ${n}: $$\tbinom{${n}}{${k}} = ${chosen(n, k)}$$`,
        `Count the groups with more ${one}`, raw`There must be at least ${(k + 1) / 2} ${one}. $$${js.map((j, i) => raw`\text{${j} and ${k - j}: } \tbinom{${a}}{${j}}\tbinom{${b}}{${k - j}} = ${choose(a, j)} \cdot ${choose(b, k - j)} = ${ways[i]}`).join('$$ $$')}$$ Add them: $$${ways.join(' + ')} = ${sum(ways)}$$`,
        'Divide', `$$${lowest(sum(ways), choose(n, k))}$$`);
    },
    '5g'({ low, high, x, y }) {
      const count = (d) => Math.floor(high / d) - Math.floor((low - 1) / d);
      if (high <= low || gcd(x, y) > 1 || x >= y) return null;
      const all = high - low + 1;
      const fit = count(x) + count(y) - 2 * count(x * y);
      const one = (d) => raw`\text{multiples of ${d}: } ${Math.floor(high / d)} - ${Math.floor((low - 1) / d)} = ${count(d)}`;
      return made({ low, high, x, y },
        raw`Tickets are numbered from ${low} to ${high}. If a ticket is chosen at random, what is the probability that the number is a multiple of ${x} or ${y} but not both? Give the exact answer.`,
        number(S(q(fit, all))),
        'Count the tickets', raw`Count both ends: $$${high} - ${low} + 1 = ${all}$$`,
        'Count the multiples', raw`Find the multiples up to ${high}, and subtract the ones up to ${low - 1}. $$${[x, y, x * y].map(one).join('$$ $$')}$$`,
        'Take out the ones that are both', raw`A multiple of both ${x} and ${y} is a multiple of ${x * y}. Each one was counted twice, once with ${x} and once with ${y}, and it shouldn't be counted at all. $$${count(x)} + ${count(y)} - 2(${count(x * y)}) = ${fit}$$`,
        'Divide', `$$${lowest(fit, all)}$$`);
    },
    '5h'({ b, y, s, k }) {
      if (new Set([b, y, s]).size < 3 || gcd(gcd(b, y), s) > 1) return null;
      const n = b + y + s;
      const [one, two] = [q(b + s, n), q(b + y, n)];
      const part = add(sub(1, one), sub(1, two));
      const both = (y + s) * k;
      return made({ one: S(one), two: S(two), both },
        raw`There are blue, yellow and silver tokens in a container. A token is drawn at random. The probability of drawing a blue or silver token is $${T(one)}$. The probability of drawing a blue or yellow token is $${T(two)}$. There are ${both} of the yellow and silver tokens combined. Find the number of tokens of each color. Give your answer as (blue, yellow, silver).`,
        pair(...[b, y, s].map((x) => `${x * k}`)),
        'Find the other color each time', raw`A token that isn't blue or silver is yellow, and one that isn't blue or yellow is silver. $$\text{yellow: } 1 - ${T(one)} = ${T(sub(1, one))}$$ $$\text{silver: } 1 - ${T(two)} = ${T(sub(1, two))}$$`,
        'Find the total', raw`Yellow and silver together are $$${T(sub(1, one))} + ${T(sub(1, two))} = ${T(part)}$$ of the tokens, and that is ${both} tokens. So the total is $$${both} \div ${T(part)} = ${n * k}$$`,
        'Find each color', raw`$$\text{yellow: } ${T(sub(1, one))} \cdot ${n * k} = ${y * k}$$ $$\text{silver: } ${T(sub(1, two))} \cdot ${n * k} = ${s * k}$$ $$\text{blue: } ${n * k} - ${both} = ${b * k}$$`,
        'Check', raw`Blue or silver: $$\tfrac{${b * k} + ${s * k}}{${n * k}} = ${T(one)}$$`);
    },
  },
  exponents: {
    '3a'({ b, a, k, c, d }) {
      const x = q(k * d - a, 1 - k * c);
      if (x.d > 3 || !x.n || Math.abs(size(x)) > 15 || b ** k > 130) return null;
      const big = b ** k;
      const right = [k * c, k * d];
      return made({ b, a, k, c, d },
        raw`Solve for $x$ over the real numbers: $${b}^{${poly([1, a])}} = ${big}^{${poly([c, d])}}$.`,
        number(S(x)),
        'Use the same base', raw`$${big} = ${b}^${k}$, so $$${b}^{${poly([1, a])}} = (${b}^${k})^{${poly([c, d])}}$$`,
        'Multiply the exponents', raw`A power of a power multiplies the exponents. Multiply every part by ${k}: $$${k}(${poly([c, d])}) = ${poly(right)}$$`,
        'Set the exponents equal', raw`The bases are the same, so the exponents must be equal: $$${poly([1, a])} = ${poly(right)}$$ $$${a - right[1]} = ${times(right[0] - 1, 'x')}$$${right[0] - 1 === 1 ? '' : ` $$x = ${T(x)}$$`}`,
        'Check', raw`Put it back in both exponents: $$${T(x)}${plus(a)} = ${T(add(x, a))}$$ $$${k}(${c === 1 ? '' : raw`${c} \cdot `}${par(x)}${plus(d)}) = ${T(add(x, a))}$$`);
    },
    '3b'({ a, b, c, d, k }) {
      const [x, y] = [(a + c) * k, (b - d) * k];
      if (b === d || x + y === 0) return null;
      return made({ a, b, c, d, k },
        raw`The expression below is simplified into the form $x^Ay^B$. What is the value of $A + B$? $$\left(\frac{${up('x', a)}${up('y', b)}}{${`x^{-${c}}`}${up('y', d)}}\right)^${k}$$`,
        number(`${x + y}`),
        'Subtract the exponents inside', raw`When you divide powers of the same letter, subtract the exponents. Subtracting a negative is the same as adding. $$x\text{: } ${a} - (-${c}) = ${a + c}$$ $$y\text{: } ${b} - ${d} = ${b - d}$$`,
        `Multiply by the outside exponent`, raw`A power of a power multiplies: $$x\text{: } ${a + c} \cdot ${k} = ${x}$$ $$y\text{: } ${b - d} \cdot ${k} = ${y}$$`,
        'Add', raw`$A = ${x}$ and $B = ${y}$: $$${x} + ${par(y)} = ${x + y}$$`.replace(/\+ \((-\d+)\)/, (_, n) => `+ (${n})`));
    },
    '3c'({ k, m, p, n, sign }) {
      const big = k * m * m;
      const small = k * n * n;
      const parts = [q(m), q(sign * p, k), q(-1, k * n)];
      const c = add(...parts);
      if (big > 6000 || gcd(p, k) > 1 || !c.n) return null;
      const r2 = raw`\sqrt{${k}}`;
      const answer = root(k, c);
      return made({ big, p, k, small, sign },
        raw`Simplify: $$\sqrt{${big}} ${sign < 0 ? '-' : '+'} \frac{${p}}{${r2}} - \sqrt{\frac{1}{${small}}}$$`,
        expression(answer.text),
        'Simplify the first root', raw`Take out the biggest square: $$\sqrt{${big}} = \sqrt{${m * m} \cdot ${k}} = ${m}${r2}$$`,
        'Clear the root from the bottom', raw`Multiply the top and the bottom by $${r2}$: $$\frac{${p}}{${r2}} = \frac{${p}${r2}}{${k}}$$`.replace('{1\\sqrt', '{\\sqrt'),
        'Do the same to the last root', raw`$$\sqrt{\frac{1}{${small}}} = \frac{1}{${n === 1 ? '' : n}${r2}} = \frac{${r2}}{${k * n}}$$`,
        'Add the like roots', raw`All three are amounts of $${r2}$, so add the numbers in front: $$${T(parts[0])}${plus(parts[1])}${plus(parts[2])} = ${T(c)}$$ $$${answer.tex}$$`);
    },
    '3d'({ b, i, j, k, l, m, n }) {
      const x = i * l + j * m - k * n;
      if (new Set([i, j, k]).size < 3 || x < 2 || b ** Math.max(i, j, k) > 250) return null;
      const P = (e, o) => `${b ** e}^${o}`;
      const line2 = (e, o) => (e === 1 ? '' : raw`$$${P(e, o)} = (${b}^${e})^${o} = ${b}^{${e * o}}$$`);
      return made({ b, i, j, k, l, m, n },
        raw`Find $x$ if $$${b}^x = \frac{${P(i, l)} \cdot ${P(j, m)}}{${P(k, n)}}$$`,
        number(`${x}`),
        `Write everything with base ${b}`, raw`A power of a power multiplies the exponents. ${[[i, l], [j, m], [k, n]].map(([e, o]) => line2(e, o)).filter(Boolean).join(' ')}`,
        'Add and subtract the exponents', raw`Multiplying adds the exponents, and dividing subtracts: $$${i * l} + ${j * m} - ${k * n} = ${x}$$`,
        'Match the exponents', raw`$$${b}^x = ${b}^{${x}}$$ $$x = ${x}$$`);
    },
    '3e'({ p, s, n, m, sign }) {
      if (gcd(p, s) > 1 || gcd(m, n) > 1 || p ** n > 700 || s ** n > 700 || Math.max(p, s) ** m > 1400) return null;
      const [top, bottom] = [p ** n, s ** n];
      const answer = pow(q(p, s), sign * m);
      const e = raw`${sign < 0 ? '-' : ''}\frac{${m}}{${n}}`;
      const kind = { 2: 'square', 3: 'cube', 4: '4th' }[n];
      return made({ top, bottom, m, n, sign },
        raw`Find $\left(\frac{${top}}{${bottom}}\right)^{${e}}$. Express it in simplest form.`,
        number(S(answer)),
        ...(sign < 0 ? ['Use the negative sign', raw`A negative exponent means the reciprocal, so flip the fraction. The answer is still positive. $$\left(\frac{${top}}{${bottom}}\right)^{${e}} = \left(\frac{${bottom}}{${top}}\right)^{\frac{${m}}{${n}}}$$`] : []),
        'Take the root', raw`The bottom of the exponent is the root. Take the ${kind} root of each part: $$${sign < 0 ? `${s}^${n} = ${bottom}` : `${p}^${n} = ${top}`} \qquad ${sign < 0 ? `${p}^${n} = ${top}` : `${s}^${n} = ${bottom}`}$$ The root is $${sign < 0 ? over(s, p) : over(p, s)}$.`,
        ...(m > 1 ? ['Use the top of the exponent', raw`$$\left(${sign < 0 ? over(s, p) : over(p, s)}\right)^${m} = ${T(answer)}$$`] : []));
    },
    '3f'({ u, v, w, k }) {
      const bases = [u * v, v * w, u * w];
      if (new Set(bases).size < 3) return null;
      const A = u * v * w;
      const P = product(bases);
      const primes = factorsOf(P);
      const power = (x, f) => { let e = 0; for (let y = x; y % f === 0; y /= f) e += 1; return e; };
      const split = (x) => primes.map((f) => [f, power(x, f)]).filter(([, e]) => e).map(([f, e]) => (e === 1 ? f : `${f}^${e}`)).join(raw` \cdot `);
      return made({ bases, k },
        raw`Determine the positive value of $A$ if $$${bases.map((x) => `${x}^${k}`).join(raw` \cdot `)} = A^{${2 * k}}$$`,
        number(`${A}`),
        'Put the left side together', raw`The exponents are all ${k}, so you can multiply the bases: $$(${bases.join(raw` \cdot `)})^${k}$$`,
        'Write the right side the same way', raw`$$A^{${2 * k}} = (A^2)^${k}$$ So $A^2 = ${bases.join(raw` \cdot `)}$.`,
        'Take the square root', raw`Factor into primes. That is easier than multiplying. $$${bases.map((x) => `${x} = ${split(x)}`).join('$$ $$')}$$ Together that is $${split(P)}$. Take half of each exponent: $$A = ${split(A)} = ${A}$$`);
    },
    '3g'({ n, c, m }) {
      const big = c ** n * m;
      if (!squareFree(m, n) || big > 11000) return null;
      return made({ big, n, m },
        raw`Solve the following for $x$: $$${radical(n, big)} = x${radical(n, m)}$$`,
        number(`${c}`),
        'Divide inside the root', raw`Two roots of the same kind can share one root sign: $$x = \frac{${radical(n, big)}}{${radical(n, m)}} = ${radical(n, raw`\tfrac{${big}}{${m}}`)}$$ $$${big} \div ${m} = ${c ** n}$$`,
        'Take the root', raw`Find the number whose ${n === 3 ? 'cube' : '4th power'} is ${c ** n}: $$${c}^${n} = ${c ** n}$$ $$x = ${c}$$`);
    },
    '3h'({ a, b, k }) {
      const C = (a + k) / (b * b - k);
      if (!whole(C) || a === b) return null;
      const r2 = raw`\sqrt{${k}}`;
      const answer = surd(C * b, -C, k);
      return made({ a, b, k },
        raw`Simplify: $$\frac{\;\frac{${a}}{${r2}} + ${r2}\;}{\;\frac{${b}}{${r2}} + 1\;}$$`,
        expression(answer.text),
        'Clear the small fractions', raw`Multiply the whole top and the whole bottom by $${r2}$: $$\frac{${a} + ${k}}{${b} + ${r2}} = \frac{${a + k}}{${b} + ${r2}}$$`,
        'Multiply by the conjugate', raw`The conjugate of $${b} + ${r2}$ is $${b} - ${r2}$. The bottom becomes $$${b}^2 - ${k} = ${b * b - k}$$ and the fraction is $$\frac{${a + k}(${b} - ${r2})}{${b * b - k}}$$`,
        'Simplify', raw`$$${a + k} \div ${par(b * b - k)} = ${C}$$${C === 1 ? '' : raw` $$${C}(${b} - ${r2})$$`} $$= ${answer.tex}$$`);
    },
    '4a'({ one, two, three, four, e1, e2, e3, e4 }) {
      const bases = [one, two, three, four];
      const es = [e1, e2, e3, e4];
      const power = (x, f) => { let e = 0; for (let y = x; y % f === 0; y /= f) e += 1; return e; };
      const [twos, threes] = [2, 3].map((f) => bases.map((x, i) => power(x, f) * es[i]));
      const net = (l) => l[0] + l[1] + l[2] - l[3];
      const [a, b] = [net(twos), net(threes)];
      if (new Set(bases).size < 4 || a < 1 || b < 1 || a + b > 99) return null;
      const P = (i) => `${bases[i]}^${es[i] > 9 ? `{${es[i]}}` : es[i]}`;
      const split = (i) => [[2, power(bases[i], 2)], [3, power(bases[i], 3)]].filter(([, e]) => e);
      const row = (i) => raw`${P(i)} = (${split(i).map(([f, e]) => (e === 1 ? f : `${f}^${e}`)).join(raw` \cdot `)})^{${es[i]}} = ${split(i).map(([f, e]) => `${f}^{${e * es[i]}}`).join(raw` \cdot `)}`;
      const line2 = (l) => `${l.slice(0, 3).filter(Boolean).join(' + ')}${l[3] ? ` - ${l[3]}` : ''}`;
      return made({ bases, es },
        raw`If $$\frac{${P(0)} \cdot ${P(1)} \cdot ${P(2)}}{${P(3)}} = 2^a \cdot 3^b$$ find the value of $a + b$.`,
        number(`${a + b}`),
        'Factor each base', raw`Break each base into 2s and 3s, and multiply the exponents. $$${range(0, 3).map(row).join('$$ $$')}$$`,
        'Put the 2s together', raw`Add the exponents on top and subtract the ones on the bottom: $$a = ${line2(twos)}${line2(twos) === `${a}` ? '' : ` = ${a}`}$$`,
        'Put the 3s together', raw`$$b = ${line2(threes)}${line2(threes) === `${b}` ? '' : ` = ${b}`}$$`,
        'Add', raw`$$${a} + ${b} = ${a + b}$$`);
    },
    '4b'({ b, n1, n2, n3, m1, m2, m3 }) {
      const [ns, ms] = [[n1, n2, n3], [m1, m2, m3]];
      if (new Set(ns).size < 3 || ms.some((m, i) => gcd(m, ns[i]) > 1 || b ** m > 800)) return null;
      const parts = ms.map((m, i) => q(m, ns[i]));
      const common = ns.reduce(lcm);
      const total = add(...parts);
      return made({ b, ns, ms },
        raw`If $$${ms.map((m, i) => radical(ns[i], b ** m)).join(raw` \cdot `)} = ${b}^{\frac AB}$$ where $A$ and $B$ are relatively prime, find $\frac AB$.`,
        number(S(total)),
        `Write each number as a power of ${b}`, raw`$$${ms.map((m) => `${b ** m} = ${b}^${m}`).join(raw`$$ $$`)}$$`,
        'Change the roots to fractions', raw`The root goes on the bottom of the exponent: $$${ms.map((m, i) => raw`${b}^{\frac{${m}}{${ns[i]}}}`).join(raw` \cdot `)}$$`,
        'Add the exponents', raw`Multiplying powers of ${b} adds the exponents. Use ${common} on the bottom: $$${parts.map((x) => T(x)).join(' + ')}$$ $$= ${parts.map((x) => over((x.n * common) / x.d, common)).join(' + ')}$$ $$= ${lowest((total.n * common) / total.d, common)}$$`);
    },
    '4c'({ u, v, a }) {
      const b = u * u - v * v - a;
      const [x, c] = [u * u - a, u + v];
      if (v >= u || b < 1 || b > 89) return null;
      const left = c * c - a - b;
      return made({ a, b, c },
        raw`Solve for $x$ in the equation $$\sqrt{x + ${a}} + \sqrt{x - ${b}} = ${c}$$`,
        number(`${x}`),
        'Get one root alone', raw`$$\sqrt{x + ${a}} = ${c} - \sqrt{x - ${b}}$$`,
        'Square both sides', raw`Don't forget the middle term on the right. $$x + ${a} = ${c * c} - ${2 * c}\sqrt{x - ${b}} + x - ${b}$$`,
        'Get the other root alone', raw`The $x$ terms cancel: $x - x = 0$. $$${2 * c}\sqrt{x - ${b}} = ${c * c} - ${b} - ${a} = ${left}$$ $$\sqrt{x - ${b}} = ${v}$$`,
        'Square again', raw`$$x - ${b} = ${v * v}$$ $$x = ${x}$$`,
        'Check', raw`$$\sqrt{${x} + ${a}} + \sqrt{${x} - ${b}} = ${u} + ${v} = ${c}$$`);
    },
    '4d'({ good, bad, c }) {
      const [a, b] = [good + bad - 2 * c, c * c - good * bad];
      if (!(bad < c && c < good) || a < 1 || c === 0 || b === 0) return null;
      return made({ a, b, c },
        raw`Solve the following for $x$: $$\sqrt{${poly([a, b])}} = ${poly([1, -c])}$$`,
        number(`${good}`),
        'Square both sides', raw`$$${poly([a, b])} = (${poly([1, -c])})^2$$ $$${poly([a, b])} = ${poly([1, -2 * c, c * c])}$$`,
        'Move everything to one side', raw`$$0 = ${poly([1, -2 * c - a, c * c - b])}$$ $$0 = ${factor(good)}${factor(bad)}$$ So $x = ${good}$ or $x = ${bad}$.`,
        'Check both answers', raw`Squaring can bring in a false answer, so this step is needed. $$x = ${good}\text{: } \sqrt{${a * good + b}} = ${good - c} \text{ and } ${good}${plus(-c)} = ${good - c}$$ $$x = ${bad}\text{: } \sqrt{${a * bad + b}} = ${c - bad} \text{ but } ${bad}${plus(-c)} = ${bad - c}$$ A square root is never negative, so only $x = ${good}$ works.`);
    },
    '4e'({ b, i, j, r, s }) {
      const right = q(-i * r * s, j);
      if (i === j || right.d > 1 || r + s === 0 || b ** Math.max(i, j) > 130) return null;
      const m = right.n;
      const [p, k] = [-(r + s), -r * s];
      const F = (e) => raw`\left(\frac{1}{${b ** e}}\right)`;
      const B = (e) => (e === 1 ? '' : raw`$${b ** e} = ${b}^${e}$`);
      return made({ b, i, j, p, m },
        raw`Solve for $x$: $$${F(i)}^{${poly([1, p, 0])}} = ${F(j)}^{${m}}$$`,
        values(`${r}`, `${s}`),
        'Use the same base', raw`${[B(i), B(j)].filter(Boolean).join(' and ')}, so both sides are powers of $\frac{1}{${b}}$: $$\left(\tfrac{1}{${b}}\right)^{${i === 1 ? poly([1, p, 0]) : `${i}(${poly([1, p, 0])})`}} = \left(\tfrac{1}{${b}}\right)^{${j === 1 ? m : raw`${j} \cdot ${m}`}}$$`,
        'Set the exponents equal', raw`$$${i === 1 ? poly([1, p, 0]) : `${i}(${poly([1, p, 0])})`} = ${j * m}$$${i === 1 ? '' : ` $$${poly([1, p, 0])} = ${k}$$`}`,
        'Factor', raw`Move everything to one side: $$${poly([1, p, -k])} = 0$$ $$${factor(r)}${factor(s)} = 0$$ $$x = ${r} \text{ or } x = ${s}$$`,
        'Check', raw`$$(${r})^2${p < 0 ? ' - ' : ' + '}${Math.abs(p)}(${r}) = ${k}$$ $$(${s})^2${p < 0 ? ' - ' : ' + '}${Math.abs(p)}(${s}) = ${k}$$`.replace(/ 1\(/g, ' ('));
    },
    '4f'({ which, m }) {
      const BASES = [[64, 2, 6], [32, 2, 5], [16, 2, 4], [8, 2, 3], [81, 3, 4], [27, 3, 3], [243, 3, 5], [125, 5, 3], [25, 5, 2], [49, 7, 2], [36, 6, 2], [100, 10, 2], [1000, 10, 3]];
      const parts = which.map((w, i) => ({ big: BASES[w][0], base: BASES[w][1], n: BASES[w][2], m: m[i] }));
      const out = parts.map((x) => x.base ** x.m);
      if (parts.some((x) => gcd(x.m, x.n) > 1 || x.m > x.n + 1) || product(out) > 19999 || new Set(parts.map((x) => x.base)).size < 3) return null;
      return made({ parts: parts.map((x) => [x.big, x.m, x.n]) },
        raw`Express the following in simplest form: $$${parts.map((x) => raw`${x.big}^{\frac{${x.m}}{${x.n}}}`).join(raw` \cdot `)}$$`,
        number(`${product(out)}`),
        'Read the exponents', raw`The bottom of the exponent is a root, and the top is a power. Take the root first, because the numbers stay small.`,
        'Work out each one', `${parts.map((x, i) => raw`$$${x.big} = ${x.base}^${x.n} \text{, so } ${x.big}^{\frac{${x.m}}{${x.n}}} = ${x.base}^${x.m} = ${out[i]}$$`).join(' ')}`,
        'Multiply', raw`$$${out.join(raw` \cdot `)} = ${product(out)}$$`);
    },
    '4g'({ a, b, kind }) {
      if (a <= b || Number.isInteger(Math.sqrt(a * b))) return null;
      const [A, B] = [a + b, a * b];
      const sign = kind === 'plus' ? '+' : '-';
      return made({ A, B, kind },
        raw`Find the value of $\sqrt{${A} ${sign} ${root(B, 2).tex}}$ in the form $\sqrt A ${sign} \sqrt B$, where $A$ and $B$ are both integers.`,
        expression(`√${a} ${sign} √${b}`),
        'See what a square looks like', raw`$$(\sqrt A ${sign} \sqrt B)^2 = A + B ${sign} 2\sqrt{AB}$$`,
        'Match the parts', raw`${root(B, 2).tex === raw`2\sqrt{${B}}` ? '' : raw`Write the root with a 2 in front: $${root(B, 2).tex} = 2\sqrt{${B}}$. `}So $$A + B = ${A}$$ $$AB = ${B}$$`,
        'Find the numbers', raw`Two numbers that add to ${A} and multiply to ${B} are ${a} and ${b}. ${kind === 'plus' ? '' : 'Put the larger one first, because a square root is never negative.'} $$\sqrt{${a}} ${sign} \sqrt{${b}}$$`,
        'Check', raw`$$(\sqrt{${a}} ${sign} \sqrt{${b}})^2 = ${a} + ${b} ${sign} 2\sqrt{${B}}$$`);
    },
    '4h'({ p, s, i, j, k, l }) {
      if (p === s || i === j || gcd(gcd(i, j), p) > 1 || gcd(gcd(k, l), s) > 1 || (i >= p && j >= p) || (k >= s && l >= s)) return null;
      const [x1, x2, y1, y2] = [q(i, p), q(k, s), q(j, p), q(l, s)];
      const [X, Y] = [add(x1, x2), add(y1, y2)];
      const n = lcm(X.d, Y.d);
      const [x, y] = [(X.n * n) / X.d, (Y.n * n) / Y.d];
      if (n === 1) return null;
      const in2 = (u, v) => `${up('a', u)}${up('b', v)}`;
      return made({ p, s, i, j, k, l },
        raw`Find the smallest possible sum of $n + x + y$, if each is a natural number and $$${radical(p, in2(i, j))} \cdot ${radical(s, in2(k, l))} = \sqrt[n]{a^xb^y}$$`,
        number(`${n + x + y}`),
        'Write the roots as fractions', raw`The root goes on the bottom of each exponent. $$a\text{: } ${over(i, p)} + ${over(k, s)}$$ $$b\text{: } ${over(j, p)} + ${over(l, s)}$$`,
        'Add the exponents for each letter', raw`$$a\text{: } ${T(x1)} + ${T(x2)} = ${T(X)}$$ $$b\text{: } ${T(y1)} + ${T(y2)} = ${T(Y)}$$`,
        'Use one root', raw`The smallest number that works for both bottoms is ${n}, so $n = ${n}$. ${X.d === n && Y.d === n ? '' : raw`$$${T(X)} = ${over(x, n)} \qquad ${T(Y)} = ${over(y, n)}$$ `}So $x = ${x}$ and $y = ${y}$.`,
        'Add', raw`$$${n} + ${x} + ${y} = ${n + x + y}$$`);
    },
    '5a'({ b, m, n }) {
      if (m <= n || n === 0 || b ** m > 1999) return null;
      const t = Math.max(0, -n);
      const [lead, mid, last] = [b ** t, b ** (m + t) + b ** (n + t), b ** (m + n + t)];
      if (mid > 1999 || m + n + t < 0 || last > 99999) return null;
      const top = t ? `${b}^{2x + ${t}}` : `${b}^{2x}`;
      const low = b ** (n + t);
      const u = [q(b ** m), pow(b, n)];
      return made({ b, t, mid, last },
        raw`Find all values of $x$ such that $$${top} - ${mid} \cdot ${b}^x + ${last} = 0$$`,
        values(`${m}`, `${n}`),
        'See the quadratic', raw`$${b}^{2x}$ is $(${b}^x)^2$.${t ? raw` And $${b}^{2x + ${t}} = ${lead} \cdot ${b}^{2x}$.` : ''} Let $u = ${b}^x$: $$${poly([lead, -mid, last], 'u')} = 0$$`,
        'Factor', raw`$$${t ? `(${poly([lead, -low], 'u')})` : `(u - ${low})`}(u - ${b ** m}) = 0$$ $$u = ${T(u[1])} \text{ or } u = ${T(u[0])}$$`,
        'Go back to x', raw`$u$ is not the answer yet. $$${b}^x = ${T(u[1])} = ${b}^{${n}} \text{, so } x = ${n}$$ $$${b}^x = ${T(u[0])} = ${b}^{${m}} \text{, so } x = ${m}$$`);
    },
    '5b'({ x, u, v, a, c }) {
      const [b, d, e] = [u * u - a * x, v * v - c * x, u - v];
      if (a <= c || e < 1 || e > 3 || Math.abs(b) > 60 || Math.abs(d) > 60 || !b || !d || (u === v)) return null;
      const g = a - c;
      const K = b - d - e * e; // (gx + K)^2 = 4e^2(cx + d)
      const other = (-2 * g * K + 4 * e * e * c) / (g * g) - x;
      if (!whole(other) || other === x || Math.abs(other) > 60) return null;
      const works = (t) => a * t + b >= 0 && c * t + d >= 0 && Math.abs(Math.sqrt(a * t + b) - Math.sqrt(c * t + d) - e) < 1e-9;
      const answers = [x, other].filter(works).sort(byNumber);
      const quad = [g * g, 2 * g * K - 4 * e * e * c, K * K - 4 * e * e * d];
      const check = (t) => (a * t + b < 0 || c * t + d < 0 ? raw`$x = ${t}$ puts a negative number in a root, so it is false.`
        : raw`$$x = ${t}\text{: } \sqrt{${a * t + b}} - \sqrt{${c * t + d}} = ${Math.sqrt(a * t + b)} - ${Math.sqrt(c * t + d)} = ${Math.sqrt(a * t + b) - Math.sqrt(c * t + d)}$$`);
      const common = quad.reduce(gcd);
      const small = quad.map((n) => n / common);
      return made({ a, b, c, d, e },
        raw`Find all real values of $x$ such that $$\sqrt{${poly([a, b])}} - ${e} = \sqrt{${poly([c, d])}}$$`,
        values(...answers.map(String)),
        'Get one root alone and square', raw`Move the ${e} to the other side, and square. Keep the middle term. $$\sqrt{${poly([a, b])}} = \sqrt{${poly([c, d])}} + ${e}$$ $$${poly([a, b])} = ${poly([c, d])} + ${2 * e}\sqrt{${poly([c, d])}} + ${e * e}$$`,
        'Get the other root alone', raw`$$${poly([g, K])} = ${2 * e}\sqrt{${poly([c, d])}}$$`,
        'Square again', raw`$$${g === 1 && !K ? 'x^2' : `(${poly([g, K])})^2`} = ${4 * e * e}(${poly([c, d])})$$ $$${poly(quad)} = 0$$${common > 1 ? raw` Divide by ${common}: $$${poly(small)} = 0$$` : ''}`,
        'Factor', raw`$$${small[0] === 1 ? '' : small[0]}${factor(x)}${factor(other)} = 0$$ $$x = ${x} \text{ or } x = ${other}$$`,
        'Check both answers', raw`Squaring can bring in false answers. ${[x, other].sort(byNumber).map(check).join(' ')} ${answers.length === 2 ? 'Both work.' : raw`Only $x = ${answers[0]}$ gives ${e}.`}`);
    },
    '5c'({ r, k, kind }) {
      const n = kind === 'plus' ? r * (r - k) : r * (r + k);
      if (n < 1 || n > 150 || (kind === 'minus' && k * k >= n)) return null; // with a big k the roots under it would be negative
      const sign = kind === 'plus' ? '+' : '-';
      const c = k === 1 ? '' : k;
      const other = kind === 'plus' ? k - r : -(r + k);
      const quad = [1, kind === 'plus' ? -k : k, -n];
      return made({ n, k, kind },
        raw`What does this equal? $$\sqrt{${n} ${sign} ${c}\sqrt{${n} ${sign} ${c}\sqrt{${n} ${sign} ${c}\sqrt{${n} ${sign} \cdots}}}}$$`,
        number(`${r}`),
        'Give it a name', raw`Call the whole thing $x$. It never ends, so the part under the first root has the whole thing in it again: $$x = \sqrt{${n} ${sign} ${c}x}$$`,
        'Square both sides', raw`$$x^2 = ${n} ${sign} ${c}x$$ $$${poly(quad)} = 0$$`,
        'Factor', raw`$$${factor(r)}${factor(other)} = 0$$ $$x = ${r} \text{ or } x = ${other}$$ A square root is never negative, so $x = ${r}$.`,
        'Check', raw`$$\sqrt{${n} ${sign} ${k === 1 ? '' : raw`${k} \cdot `}${r}} = \sqrt{${r * r}} = ${r}$$`);
    },
    '5d'({ n, t, p, w }) {
      const [one, two] = [q(p, t), q(w)];
      const answers = [pow(one, n), pow(two, n)];
      if (gcd(p, t) > 1 || same(one, two) || same(one, mul(-1, two)) || (n === 5 && (Math.abs(w) > 3 || Math.abs(p) > 3))) return null;
      const quad = expand([t, -p], [1, -w]);
      const x = (k) => raw`x^{\frac{${k}}{${n}}}`;
      return made({ n, quad },
        raw`Solve the following over the set of real numbers: $$${terms([quad[0], x(2)], [quad[1], x(1)], [quad[2], ''])} = 0$$`,
        values(...answers.map(S)),
        'See the quadratic', raw`$${x(2)}$ is the square of $${x(1)}$. Let $u = ${x(1)}$: $$${poly(quad, 'u')} = 0$$`,
        'Factor', raw`$$${factor(one, 'u')}${factor(two, 'u')} = 0$$ $$u = ${T(one)} \text{ or } u = ${T(two)}$$`,
        'Go back to x', raw`$u$ is the ${n === 3 ? 'cube' : '5th'} root of $x$, so raise each one to the power of ${n}: $$x = ${raised(one, n)} = ${T(answers[0])}$$ $$x = ${raised(two, n)} = ${T(answers[1])}$$`);
    },
    '5e'({ r, s, t, kind }) {
      // The base is (x - r)(x - r - 3) + 1, so it is 1 at r and r + 3, and -1 at r + 1 and r + 2.
      const base = [1, -(2 * r + 3), r * (r + 3) + 1];
      const up2 = kind === 'linear' ? [1, -s] : expand([1, -s], [1, -t]);
      if (kind === 'quadratic' && s >= t) return null;
      if (!base[1] || !base[2]) return null;
      const zeros = kind === 'linear' ? [s] : [s, t];
      const minus = [r + 1, r + 2];
      const good = minus.filter((x) => Math.abs(evaluate(up2, x)) % 2 === 0);
      const answers = [...new Set([r, r + 3, ...zeros, ...good])].sort(byNumber);
      return made({ base, up: up2 },
        raw`Find all real values of $x$ for which $$(${poly(base)})^{${poly(up2)}} = 1$$`,
        values(...answers.map(String)),
        'Know when a power is 1', raw`There are three ways: the exponent is 0 (and the base isn't), the base is 1, or the base is $-1$ and the exponent is even.`,
        'The exponent is 0', raw`$$${poly(up2)} = 0$$ $$x = ${zeros.join(raw` \text{ or } x = `)}$$ The base isn't 0 there: it is ${listed(zeros.map((x) => `$${evaluate(base, x)}$`))}.`,
        'The base is 1', raw`$$${poly(base)} = 1$$ $$${poly([1, base[1], base[2] - 1])} = 0$$ $$x = ${r} \text{ or } x = ${r + 3}$$`,
        'The base is −1', raw`$$${poly(base)} = -1$$ $$${poly([1, base[1], base[2] + 1])} = 0$$ $$x = ${r + 1} \text{ or } x = ${r + 2}$$ Look at the exponent. ${minus.map((x) => raw`At $x = ${x}$ it is $${evaluate(up2, x)}$, which is ${good.includes(x) ? 'even, so it works' : 'odd, so it does not work'}.`).join(' ')}`,
        'Put them together', raw`The answers are ${listed(answers.map((x) => `$${x}$`))}.`);
    },
    '5f'({ which, k }) {
      const POOL = [[2, 4], [2, 5], [2, 6], [2, 7], [3, 2], [3, 3], [3, 4], [4, 2], [5, 2], [6, 2], [7, 2], [10, 1], [11, 1], [15, 1], [30, 1]];
      const list = which.map((w) => POOL[w]);
      const small = list.map(([b, e]) => b ** e);
      if (new Set(small).size < 5) return null;
      const P = ([b, e]) => `${b}^{${e * k}}`;
      const L = 'ABCDE';
      const order = range(0, 4).sort((i, j) => small[i] - small[j]);
      const eq = (i) => `${L[i]} = ${P(list[i])}`;
      return made({ powers: list.map(([b, e]) => [b, e * k]) },
        raw`Rank the following in order from least to greatest. Write the five letters in the right order for your answer. $$${eq(0)} \qquad ${eq(1)} \qquad ${eq(2)}$$ $$${eq(3)} \qquad ${eq(4)}$$`,
        { type: 'order', value: order.map((i) => L[i]).join('') },
        'Find what the exponents share', raw`Every exponent is a multiple of ${k}. So write each one as something to the power of ${k}.`,
        'Rewrite them', raw`$$${list.map(([b, e], i) => (e === 1 ? raw`${L[i]} = ${b}^{${k}}` : raw`${L[i]} = (${b}^${e})^{${k}} = ${b ** e}^{${k}}`)).join('$$ $$')}$$`,
        'Compare the bases', raw`The exponents are the same now, so the bigger base is the bigger number: $$${order.map((i) => small[i]).join(' < ')}$$ The order is ${listed(order.map((i) => L[i]))}.`);
    },
    '5g'({ b, c, k, part }) {
      const N = (b ** c * k) ** part;
      if (N > 49999 || k % b === 0) return null;
      const inside = b ** c * k;
      return made({ b, c, N, part },
        raw`If $${b}^n = ${N}$, what does $${b}^{\frac{n}{${part}} - ${c}}$ equal?`,
        number(`${k}`),
        'Don’t look for n', raw`$n$ isn't a nice number, and you don't need it.`,
        `Take the ${part === 2 ? 'square' : 'cube'} root`, raw`An exponent of $\frac{n}{${part}}$ is the ${part === 2 ? 'square' : 'cube'} root of $${b}^n$. $$${inside}^${part} = ${N} \text{, so } ${b}^{\frac{n}{${part}}} = ${inside}$$`,
        `Use the ${c}`, raw`Subtracting ${c} from the exponent divides by $${c === 1 ? b : `${b}^${c} = ${b ** c}`}$: $$${inside} \div ${b ** c} = ${k}$$`);
    },
    '5h'({ p, r, s }) {
      const [low, high] = [p * p, r * r];
      const count = (high - low) / s;
      if (!whole(count) || count < 4) return null;
      const R = (n) => raw`\sqrt{${n}}`;
      const one = (n) => raw`\frac{1}{${R(n)} + ${R(n + s)}}`;
      return made({ low, high, s },
        raw`Find the value of the sum. ${s === 1 ? 'The numbers go up by 1 each time.' : `The numbers go up by ${s} each time.`} $$${one(low)} + ${one(low + s)} + \cdots$$ $$+ ${one(high - s)}$$`,
        number(S(q(r - p, s))),
        'Clear the bottom of one fraction', raw`Multiply the top and the bottom of the first one by its conjugate, $${R(low + s)} - ${R(low)}$. The bottom becomes $${low + s} - ${low} = ${s}$: $$\frac{${R(low + s)} - ${R(low)}}{${s}}$$`.replace(/\\frac\{([^]*)\}\{1\}\$\$/, '$1$$$$'),
        'Do the same to all of them', raw`Every bottom becomes ${s}${s === 1 ? '' : ', so you can add the tops'}: $$(${R(low + s)} - ${R(low)}) + (${R(low + 2 * s)} - ${R(low + s)})$$ $$+ \cdots + (${R(high)} - ${R(high - s)})$$`,
        'Cancel', raw`$${R(low + s)}$ is added once and subtracted once, which leaves 0. The same is true of every root in the middle. Only the last one and the first one are left: $$${R(high)} - ${R(low)} = ${r} - ${p} = ${r - p}$$`,
        ...(s === 1 ? [] : [`Divide by ${s}`, `$$${lowest(r - p, s)}$$`]));
    },
  },
  angles: {
    '3a'({ n, kind }) {
      const count = (n * (n - 3)) / 2;
      const k = q(n - 3, 2);
      const text = kind === 'count' ? `A convex polygon has ${count} diagonals. How many sides does it have?`
        : raw`A convex polygon has $${mixed(k)}$ times as many diagonals as it has sides. How many sides does it have?`;
      const pairUp = kind === 'count'
        ? ['Solve', raw`$$n(n - 3) = ${2 * count}$$ Look for two numbers that are 3 apart and multiply to ${2 * count}: $$${n} \cdot ${n - 3} = ${2 * count}$$ $$n = ${n}$$`]
        : ['Solve', raw`$n$ is on both sides and isn't 0, so divide by it: $$\frac{n - 3}{2} = ${T(k)}$$ $$n - 3 = ${n - 3}$$ $$n = ${n}$$`];
      return made({ n, kind, count, k: S(k) }, text, number(`${n}`, { units: ['sides'] }),
        'Know the formula', raw`In a polygon with $n$ sides, each corner has diagonals to $n - 3$ others. Each diagonal is counted from both ends, so divide by 2: $$\frac{n(n - 3)}{2}$$`,
        'Write an equation', raw`$$\frac{n(n - 3)}{2} = ${kind === 'count' ? count : `${T(k)}n`}$$`,
        ...pairUp,
        'Check', raw`$$\frac{${n} \cdot ${n - 3}}{2} = ${count}$$${kind === 'count' ? '' : ` $$${count} \\div ${n} = ${T(k)}$$`}`);
    },
    '3b'({ n, m }) {
      const ext = 360 / n;
      const c = 180 - ext - m * ext;
      if (!c || Math.abs(c) > 40) return null;
      return made({ m, c },
        raw`Each of the interior angles of a regular $n$-gon is ${Math.abs(c)}° ${c < 0 ? 'less' : 'more'} than ${m} times its exterior angle. Find $n$.`,
        number(`${n}`, { units: ['sides'] }),
        'Use one letter', raw`Let $x$ be the exterior angle. The interior angle is next to it on a straight line, so it is $180 - x$.`,
        'Write an equation', raw`$$180 - x = ${m}x${plus(c)}$$`,
        'Solve', raw`$$${180 - c} = ${m + 1}x$$ $$x = ${ext}$$`,
        'Find the number of sides', raw`The exterior angles of any polygon add to 360°: $$n = 360 \div ${ext} = ${n}$$`,
        'Check', raw`The interior angle is $180 - ${ext} = ${180 - ext}$, and $${m} \cdot ${ext}${plus(c)} = ${180 - ext}$.`);
    },
    '3c'({ sides, parts }) {
      const list = parts.slice(0, sides).sort(byNumber);
      const all = (sides - 2) * 180;
      const one = all / sum(list);
      if (!whole(one) || list.at(-1) * one >= 180) return null;
      const ends = list[0] + list.at(-1);
      return made({ sides, list },
        raw`The measures of the angles of a ${sides === 5 ? 'pentagon' : 'hexagon'} are in the ratio of $${list.join(' : ')}$. Find the sum of the smallest and largest angles of the polygon, in degrees.`,
        degrees(`${ends * one}`),
        'Find the sum of all the angles', raw`The interior angles of a polygon add to $(n - 2) \cdot 180°$: $$(${sides} - 2) \cdot 180 = ${all}$$`,
        'Find one part', raw`There are $${list.join(' + ')} = ${sum(list)}$ parts. $$${all} \div ${sum(list)} = ${one}$$`,
        'Add the smallest and the largest', raw`Together they are $${list[0]} + ${list.at(-1)} = ${ends}$ parts: $$${ends} \cdot ${one} = ${ends * one}$$`);
    },
    '3d'({ A, k }) {
      const c = 180 - A - k * (90 - A);
      if (!c || Math.abs(c) > 60) return null;
      const word = { 2: 'twice', 3: 'three times', 4: 'four times', 5: 'five times', 6: 'six times' }[k];
      const right = 90 * k + c;
      return made({ k, c },
        raw`Find the measure of an angle, in degrees, if the supplement of the angle is ${Math.abs(c)}° ${c < 0 ? 'smaller' : 'larger'} than ${word} its complement.`,
        degrees(`${A}`),
        'Write each part', raw`Let the angle be $x$. Its supplement is $180 - x$, and its complement is $90 - x$.`,
        'Write an equation', raw`$$180 - x = ${k}(90 - x)${plus(c)}$$`,
        'Solve', raw`$$180 - x = ${90 * k} - ${k}x${plus(c)}$$ $$180 - x = ${right} - ${k}x$$ $$${times(k - 1, 'x')} = ${right} - 180 = ${right - 180}$$${k === 2 ? '' : ` $$x = ${A}$$`}`,
        'Check', raw`The supplement is $180 - ${A} = ${180 - A}$. The complement is $90 - ${A} = ${90 - A}$, and $${k} \cdot ${90 - A}${plus(c)} = ${180 - A}$.`);
    },
    '3e'({ sides, angles }) {
      const list = angles.slice(0, sides - 1);
      const all = (sides - 2) * 180;
      const last = all - sum(list);
      if (last < 60 || last > 175) return null;
      const name = { 6: 'hexagon', 7: 'heptagon', 8: 'octagon' }[sides];
      return made({ sides, list },
        raw`${{ 6: 'Five', 7: 'Six', 8: 'Seven' }[sides]} of the interior angles in ${sides === 8 ? 'an' : 'a'} ${name}${sides === 7 ? ', which has 7 sides,' : ''} measure ${listed(list.map((a) => `${a}°`))}. Find the degree measure of an exterior angle at the vertex of the missing angle.`,
        degrees(`${180 - last}`),
        'Find the sum of all the angles', raw`$$(${sides} - 2) \cdot 180 = ${all}$$`,
        'Find the missing angle', raw`The angles you know add to ${sum(list)}: $$${all} - ${sum(list)} = ${last}$$`,
        'Find the exterior angle', raw`An exterior angle and the interior angle next to it make a straight line: $$180 - ${last} = ${180 - last}$$`);
    },
    '3f'({ a, b, ask }) {
      if (a === b) return null;
      const [sa, sb] = [a, b].map((x) => Math.tan((x * Math.PI) / 180));
      const wide = 1 / sa; // one unit down from the top line to the bend, and one more to the bottom line
      const low = wide - 1 / sb;
      const left = Math.min(0, low) - 0.5;
      const right = wide + 0.8;
      const scale = Math.min(70, 270 / (right - left));
      const figure = sketch({
        scale,
        alt: `Two parallel lines, and a path from the top line to a bend at B and back to the bottom line.`,
        points: { A: [0, 2, 0, -10], B: [wide, 1, 12, 5], C: [low, 0, 0, 22], L: [left, 2], M: [right, 2], N: [left, 0], O: [right, 0] },
        draw: (at, to) => {
          const mark = (p, deg, text, far = 34) => { const [x, y] = at(p); const t = (deg * Math.PI) / 180; return measure(text, [x + far * Math.cos(t), y - far * Math.sin(t) + 5], 0, 0); };
          return [
            ...to('LM', 'NO', 'AB', 'BC'), arrow(at('L'), at('M')), arrow(at('N'), at('O')),
            mark('A', -a / 2, `${a}°`, Math.max(40, 14 + 26 / sa)), mark('C', b / 2, ask === 'bottom' ? 'x' : `${b}°`, Math.max(40, 14 + 26 / sb)),
            mark('B', 180 + (b - a) / 2, ask === 'bottom' ? `${a + b}°` : 'x', 30 + 300 / (a + b)),
          ];
        },
      });
      return { figure, ...made({ a, b, ask },
        raw`The two horizontal lines are parallel, as shown. The angle at $A$ is ${a}°, and ${ask === 'bottom' ? raw`angle $ABC$ is ${a + b}°` : raw`the angle at $C$ is ${b}°`}. Find the value of $x$, in degrees.`,
        degrees(`${ask === 'bottom' ? b : a + b}`),
        'Draw a helper line', raw`Draw a line through $B$ that is parallel to the other two. It cuts angle $ABC$ into two parts.`,
        'Use the parallel lines', raw`The top part and the angle at $A$ are alternate interior angles, so the top part is ${a}°. In the same way, the bottom part equals the angle at $C$${ask === 'bottom' ? '' : `, which is ${b}°`}.`,
        ask === 'bottom' ? 'Subtract' : 'Add', ask === 'bottom' ? raw`$$x = ${a + b} - ${a} = ${b}$$` : raw`$$x = ${a} + ${b} = ${a + b}$$`) };
    },
    '3g'({ a, b }) {
      if (a === b) return null;
      const rest = 360 - a - b;
      return made({ a, b },
        raw`In quadrilateral $ABCD$, angle $A$ is ${a}° and angle $B$ is ${b}°. The bisectors of angle $C$ and angle $D$ meet at point $P$ inside the quadrilateral. Find the measure of angle $CPD$, in degrees.`,
        degrees(S(q(a + b, 2))),
        'Find the other two angles together', raw`The angles of a quadrilateral add to 360°: $$C + D = 360 - ${a} - ${b} = ${rest}$$`,
        'Take half', raw`The bisectors cut $C$ and $D$ in half. So in triangle $CPD$, the angles at $C$ and $D$ add to $$${rest} \div 2 = ${T(q(rest, 2))}$$`.replace(/\\tfrac\{(\d+)\}\{2\}/, (_, n) => `${n / 2}`),
        'Use the triangle', raw`$$180 - ${rest / 2} = ${180 - rest / 2}$$ You never need to know $C$ and $D$ on their own. The answer is half of $${a} + ${b}$.`);
    },
    '3h'({ B, give, ask }) {
      if (B === 60) return null;
      const each = (180 - B) / 2;
      const A = 90 - B;
      return made({ B, give, ask },
        raw`In right triangle $ABC$, the right angle is at $C$. Point $D$ is on hypotenuse $\overline{AB}$ so that $BD = BC$. If the measure of angle $${give}$ is ${give === 'ABC' ? B : A}°, find the measure of angle $${ask}$, in degrees.`,
        degrees(`${ask === 'ACD' ? 90 - each : each}`),
        ...(give === 'BAC' ? ['Find angle B', raw`The two sharp angles of a right triangle add to 90°: $$90 - ${A} = ${B}$$`] : []),
        'Look at triangle BCD', raw`$BD = BC$, so the angles across from them are equal: angle $BCD$ = angle $BDC$. $$\frac{180 - ${B}}{2} = ${each}$$`,
        ask === 'ACD' ? 'Subtract from the right angle' : 'Pick the angle', ask === 'ACD' ? raw`Angle $ACB$ is 90°, and angle $BCD$ is part of it: $$90 - ${each} = ${90 - each}$$` : raw`Angle $BDC$ is one of the two equal angles, so it is ${each}°.`);
    },
    '4a'({ n, side }) {
      const inside = q((n - 2) * 180, n);
      const ext = q(360, n);
      return made({ n, side },
        raw`Each angle of a regular polygon has a measure of $${mixed(inside)}$ degrees. Each side is ${side} cm long. Find the perimeter of the polygon, in centimeters.`,
        number(`${tidy(n * side)}`, { units: ['cm', 'centimeters'] }),
        'Find an exterior angle', raw`It makes a straight line with the interior angle: $$180 - ${mixed(inside)} = ${mixed(ext)}${ext.n > ext.d && ext.d > 1 ? ` = ${T(ext)}` : ''}$$`,
        'Find the number of sides', raw`The exterior angles add to 360°: $$360 \div ${T(ext)} = ${n}$$`,
        'Multiply', raw`$$${n} \cdot ${side} = ${tidy(n * side)}$$`);
    },
    '4b'({ n, ask }) {
      const count = (n * (n - 3)) / 2;
      if (ask !== 'sum' && 360 % n) return null;
      const ext = 360 / n;
      if (ask === 'diagonals') {
        return made({ n, ask },
          raw`The measure of each angle of a regular polygon is ${180 - ext}°. How many diagonals does the polygon have?`,
          number(`${count}`, { units: ['diagonals'] }),
          'Find an exterior angle', raw`$$180 - ${180 - ext} = ${ext}$$`,
          'Find the number of sides', raw`The exterior angles add to 360°: $$360 \div ${ext} = ${n}$$`,
          'Count the diagonals', raw`Each corner has a diagonal to every corner except itself and the two next to it. Divide by 2, because each one has two ends. $$\frac{${n}(${n} - 3)}{2} = ${count}$$`);
      }
      return made({ n, ask },
        ask === 'angle' ? raw`Find the number of degrees in each angle of a regular polygon that has ${count} diagonals.` : raw`A convex polygon has ${count} diagonals. Find the sum of its interior angles, in degrees.`,
        degrees(`${ask === 'angle' ? 180 - ext : (n - 2) * 180}`),
        'Find the number of sides', raw`$$\frac{n(n - 3)}{2} = ${count}$$ $$n(n - 3) = ${2 * count}$$ Two numbers that are 3 apart: $${n} \cdot ${n - 3} = ${2 * count}$. So $n = ${n}$.`,
        ...(ask === 'angle' ? ['Find the angle', raw`An exterior angle is $360 \div ${n} = ${ext}$. The interior angle next to it is $$180 - ${ext} = ${180 - ext}$$`]
          : ['Find the sum', raw`$$(${n} - 2) \cdot 180 = ${(n - 2) * 180}$$`]));
    },
    '4c'({ a, b, parts }) {
      const list = [...parts].sort(byNumber);
      const rest = 540 - a - b;
      const one = rest / sum(list);
      if (!whole(one) || list[2] * one >= 180 || gcd(gcd(...list.slice(0, 2)), list[2]) > 1) return null;
      return made({ a, b, list },
        raw`A pentagon has ${a === b ? `two ${a}° angles` : `${/^8/.test(a) ? 'an' : 'a'} ${a}° angle and ${/^8/.test(b) ? 'an' : 'a'} ${b}° angle`}. The other three angles are in the ratio of $${list.join(' : ')}$. Find the measure of the largest of those three angles, in degrees.`,
        degrees(`${list[2] * one}`),
        'Find the sum of all the angles', raw`$$(5 - 2) \cdot 180 = 540$$`,
        'Take out the two you know', raw`$$540 - ${a} - ${b} = ${rest}$$`,
        'Find one part', raw`There are $${list.join(' + ')} = ${sum(list)}$ parts: $$${rest} \div ${sum(list)} = ${one}$$`,
        'Find the largest', raw`$$${list[2]} \cdot ${one} = ${list[2] * one}$$`,
        'Check', raw`The five angles are ${listed([a, b, ...list.map((x) => x * one)].map((x) => `${x}°`))}. They add to 540°.`);
    },
    '4d'({ A, ask }) {
      if (A === 60) return null;
      const base = (180 - A) / 2;
      const O = 180 - base;
      const rad = (d) => (d * Math.PI) / 180;
      const h = Math.tan(rad(base));
      const t = base * 0.42; // angle OBC, the same as angle OCA
      const [m, n] = [Math.tan(rad(t)), Math.tan(rad(base - t))];
      const ox = (2 * n) / (m + n);
      const scale = Math.min(190 / h, 120);
      const figure = sketch({
        scale,
        alt: 'Isosceles triangle ABC with AB = AC, and a point O inside it that is joined to B and C.',
        points: { A: [1, h, 0, -10], B: [0, 0, -12, 12], C: [2, 0, 12, 12], O: [ox, ox * m, 0, -9] },
        draw: (at, to) => [...to('AB', 'AC', 'BC', 'OB', 'OC'), ticks(at('A'), at('B')), ticks(at('A'), at('C'))],
      });
      return { figure, ...made({ A, ask },
        raw`In triangle $ABC$, $\overline{AB} \cong \overline{AC}$. Point $O$ is inside the triangle so that $\angle OBC \cong \angle OCA$. ${ask === 'BOC' ? raw`If $m\angle A = ${A}°$, find $m\angle BOC$, in degrees.` : raw`If $m\angle BOC = ${O}°$, find $m\angle A$, in degrees.`}`,
        degrees(`${ask === 'BOC' ? O : A}`),
        'Name the equal angles', raw`Call angle $OBC$ and angle $OCA$ both $x$. Call angle $OCB$ $y$. Then angle $C$ of the big triangle is $x + y$.`,
        ...(ask === 'BOC' ? [
          'Find angle C', raw`$AB = AC$, so angles $B$ and $C$ are equal: $$x + y = \frac{180 - ${A}}{2} = ${base}$$`,
          'Look at triangle BOC', raw`Its angles at $B$ and $C$ are $x$ and $y$, and you know their sum: $$180 - ${base} = ${O}$$ You never need $x$ or $y$ alone.`,
        ] : [
          'Look at triangle BOC', raw`Its angles at $B$ and $C$ are $x$ and $y$: $$x + y = 180 - ${O} = ${base}$$ So angle $C$ of the big triangle is ${base}°.`,
          'Find angle A', raw`$AB = AC$, so angle $B$ is ${base}° too: $$180 - 2(${base}) = ${A}$$`,
        ])) };
    },
    '4e'({ s, ask }) {
      const k = ask === 'side' ? s : 8 * s;
      return made({ s, ask },
        raw`A regular octagon is formed by clipping the corners off a square that is ${s} inches by ${s} inches. Find the exact ${ask === 'side' ? 'length of a side' : 'perimeter'} of the octagon, in inches.`,
        expression(`${k}√2 - ${k}`),
        'Look at one corner', raw`Let $x$ be a side of the octagon. Each corner that is cut off is a right triangle with two equal legs, and $x$ is its hypotenuse. So each leg is $\frac{x}{\sqrt2}$.`,
        'Look at one side of the square', raw`It is a leg, a side of the octagon, and another leg: $$\tfrac{x}{\sqrt2} + x + \tfrac{x}{\sqrt2} = ${s}$$ Two legs make $\frac{2x}{\sqrt2} = x\sqrt2$, so $$x(\sqrt2 + 1) = ${s}$$`,
        'Solve', raw`Divide, and multiply the top and the bottom by $\sqrt2 - 1$. The bottom becomes $2 - 1 = 1$. $$x = \frac{${s}}{\sqrt2 + 1} = ${s}(\sqrt2 - 1)$$ $$x = ${s}\sqrt2 - ${s}$$`,
        ...(ask === 'side' ? [] : ['Find the perimeter', raw`There are 8 sides: $$8(${s}\sqrt2 - ${s}) = ${k}\sqrt2 - ${k}$$`]));
    },
    '4f'({ a, b, m, c, ask }) {
      const [AD, DB] = [a * m, b * m];
      const [DE, BC] = [a * c, (a + b) * c];
      const [flatA, flatB] = [3.2, 3.2 * 0.9];
      if (gcd(a, b) > 1 || AD + DB > 40 || BC > 50 || DE === AD || a / (a + b) < 0.25 || a / (a + b) > 0.8) return null;
      const t = a / (a + b);
      const figure = sketch({
        scale: 64,
        alt: 'Triangle ABC with a segment DE across it, parallel to the bottom side BC.',
        points: { A: [1.1, flatB, 0, -10], B: [0, 0, -12, 12], C: [flatA, 0, 12, 12], D: [1.1 * (1 - t), flatB * (1 - t), -14, 2], E: [1.1 + (flatA - 1.1) * t, flatB * (1 - t), 14, 2] },
        draw: (at, to) => [...to('AB', 'AC', 'BC', 'DE'), on(at, 'A', 'D', AD, -16, 2), on(at, 'D', 'B', DB, -16, 2), on(at, 'D', 'E', ask === 'BC' ? DE : '?', 0, -7), on(at, 'B', 'C', ask === 'BC' ? '?' : BC, 0, 20)],
      });
      return { figure, ...made({ AD, DB, known: ask === 'BC' ? DE : BC, ask },
        raw`In the figure, $\overline{DE}$ is parallel to $\overline{BC}$. $AD = ${AD}$, $DB = ${DB}$ and $${ask === 'BC' ? `DE = ${DE}` : `BC = ${BC}`}$. Find the length of $\overline{${ask}}$.`,
        number(`${ask === 'BC' ? BC : DE}`),
        'Find the similar triangles', raw`The lines are parallel, so the angles at $D$ and $B$ are equal. The triangles share angle $A$. So triangle $ADE$ is similar to triangle $ABC$.`,
        'Use the whole side', raw`$AB$ is the whole side, and not just $DB$: $$AB = ${AD} + ${DB} = ${AD + DB}$$`,
        'Write a proportion', ask === 'BC' ? raw`$$\frac{BC}{${DE}} = \frac{${AD + DB}}{${AD}}$$ $$BC = \frac{${DE} \cdot ${AD + DB}}{${AD}} = ${BC}$$` : raw`$$\frac{DE}{${BC}} = \frac{${AD}}{${AD + DB}}$$ $$DE = \frac{${BC} \cdot ${AD}}{${AD + DB}} = ${DE}$$`) };
    },
    '4g'({ sides, k }) {
      const [p, s, h] = TRIPLES[sides];
      const [x, y, z] = [p * k, s * k, h * k];
      if (z > 200) return null;
      return made({ p, s, perimeter: 4 * z },
        raw`The diagonals of a rhombus are in the ratio $${p} : ${s}$. If the perimeter of the rhombus is ${4 * z} cm, find the perimeter of the quadrilateral that joins the midpoints of the sides of the rhombus, in centimeters.`,
        number(`${2 * (x + y)}`, { units: ['cm', 'centimeters'] }),
        'Find a side', raw`All four sides are equal: $$${4 * z} \div 4 = ${z}$$`,
        'Find the diagonals', raw`The diagonals cross at right angles and cut each other in half. So half of each one is a leg of a right triangle with hypotenuse ${z}. The legs are in the ratio $${p} : ${s}$, and $${p}^2 + ${s}^2 = ${h}^2$. ${k === 1 ? `So the legs are ${x} and ${y}.` : raw`Here the hypotenuse is $${h} \cdot ${k}$, so the legs are $${p} \cdot ${k} = ${x}$ and $${s} \cdot ${k} = ${y}$.`} The diagonals are ${2 * x} and ${2 * y}.`,
        'Join the midpoints', raw`A segment that joins two midpoints is half as long as the diagonal it is parallel to. So the sides are ${x}, ${y}, ${x} and ${y}.`,
        'Add', raw`$$2(${x} + ${y}) = ${2 * (x + y)}$$`);
    },
    '4h'({ x, sides }) {
      const list = x.slice(0, sides);
      // The polygon is real only when the angles at the center make one full turn. That sets the radius.
      const e = [1, ...Array(sides).fill(0)];
      for (const t of list) for (let i = sides; i > 0; i -= 1) e[i] += e[i - 1] * t;
      const e5 = e[5] ?? 0;
      const r = Math.sqrt((e[3] + Math.sqrt(Math.max(0, e[3] ** 2 - 4 * e[1] * e5))) / (2 * e[1]));
      const turn = sum(list.map((t) => Math.atan(t / r)));
      if (!whole(r) || Math.abs(turn - Math.PI) > 1e-9) return null;
      const [name, all] = [{ 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon' }[sides], sum(list)];
      return made({ r, list },
        raw`A ${name} is circumscribed about a circle with a diameter of ${2 * r}, so each side touches the circle. The distances from the ${sides} vertices to the nearest points of tangency are ${listed(list)}. Find the area of the ${name}.`,
        number(`${r * all}`),
        'Use equal tangents', raw`From each vertex, the two segments to the circle have the same length. So each distance is used twice in the perimeter.`,
        'Find the perimeter', raw`$$2(${list.join(' + ')}) = 2(${all}) = ${2 * all}$$`,
        'Cut the shape into triangles', raw`Join the center to each vertex. Each side is the base of a triangle, and its height is the radius, ${r}, because a radius meets a tangent at a right angle.`,
        'Add the areas', raw`All the bases together are the perimeter: $$\tfrac12 \cdot ${2 * all} \cdot ${r} = ${r * all}$$`);
    },
    '5a'({ n, k, ask }) {
      const rise = (360 * k) / (n * (n + k));
      if (!whole(rise) || rise < 1) return null;
      const [old, next] = [q(180 * (n - 2), n), q(180 * (n + k - 2), n + k)];
      if (ask === 'angle' && next.d > 1) return null;
      const right = (360 * k) / rise;
      return made({ k, rise, ask },
        raw`If the number of sides of a regular polygon is increased by ${k}, the number of degrees in each angle is increased by ${rise}. ${ask === 'sides' ? 'How many sides does the original polygon have?' : 'Find the number of degrees in each angle of the new polygon.'}`,
        ask === 'sides' ? number(`${n}`, { units: ['sides'] }) : degrees(S(next)),
        'Use the exterior angles', raw`When the interior angle goes up by ${rise}, the exterior angle goes down by ${rise}. An exterior angle is 360 divided by the number of sides: $$\frac{360}{n} - \frac{360}{n + ${k}} = ${rise}$$`,
        'Clear the fractions', raw`Multiply by $n(n + ${k})$: $$360(n + ${k}) - 360n = ${rise === 1 ? '' : rise}n(n + ${k})$$ $$${360 * k} = ${rise === 1 ? '' : rise}n(n + ${k})$$${rise === 1 ? '' : ` $$${right} = n(n + ${k})$$`}`,
        'Solve', raw`Find two numbers that are ${k} apart and multiply to ${right}: $$${n} \cdot ${n + k} = ${right}$$ So $n = ${n}$.`,
        ...(ask === 'sides' ? ['Check', raw`The exterior angles are $360 \div ${n} = ${T(q(360, n))}$ and $360 \div ${n + k} = ${T(q(360, n + k))}$. They are ${rise}° apart.`]
          : ['Find the new angle', raw`The new polygon has ${n + k} sides: $$180 - \frac{360}{${n + k}} = ${T(next)}$$ The old angle was $${T(old)}°$.`]));
    },
    '5b'({ n, m }) {
      const inside = q((n - 2) * 180, n);
      const ext = q(360, n);
      const N = n + m;
      return made({ n, m },
        raw`Each angle of a regular $N$-gon measures $${mixed(inside)}$ degrees. How many diagonals are there in an $(N + ${m})$-gon?`,
        number(`${(N * (N - 3)) / 2}`, { units: ['diagonals'] }),
        'Find an exterior angle', raw`$$180 - ${mixed(inside)} = ${mixed(ext)}${ext.n > ext.d && ext.d > 1 ? ` = ${T(ext)}` : ''}$$`,
        'Find N', raw`The exterior angles add to 360°: $$N = 360 \div ${T(ext)} = ${n}$$`,
        'Count the diagonals', raw`The other polygon has $${n} + ${m} = ${N}$ sides. Each corner has $${N} - 3 = ${N - 3}$ diagonals, and each diagonal has two ends. $$\frac{${N} \cdot ${N - 3}}{2} = ${(N * (N - 3)) / 2}$$`);
    },
    '5c'({ m, n, ask }) {
      const few = n / m;
      const [e, big] = [360 / n, (360 / n) * m];
      const gap = big - e;
      if (!whole(few, gap) || few < 3) return null;
      const E = e;
      if (!whole(E * 2)) return null;
      return made({ m, gap, ask },
        raw`The interior angles of two regular polygons differ by ${gap}°. The exterior angle of one is ${m} times the exterior angle of the other. How many sides does the polygon with ${ask} sides have?`,
        number(`${ask === 'more' ? n : few}`, { units: ['sides'] }),
        'Use the exterior angles', raw`An interior angle and its exterior angle add to 180°. So the exterior angles differ by ${gap}° too.`,
        'Write an equation', raw`Let the smaller exterior angle be $x$. The larger one is $${m}x$. $$${m}x - x = ${gap}$$ $$${m - 1 === 1 ? '' : m - 1}x = ${gap}$$${m === 2 ? '' : ` $$x = ${E}$$`}`,
        'Find the number of sides', ask === 'more' ? raw`The polygon with more sides has the smaller exterior angle: $$360 \div ${E} = ${n}$$`
          : raw`The polygon with fewer sides has the larger exterior angle, $${m} \cdot ${E} = ${big}$: $$360 \div ${big} = ${few}$$`,
        'Check', raw`The polygons have ${n} and ${few} sides. The exterior angles are ${E}° and ${big}°, and $${big} - ${E} = ${gap}$.`);
    },
    '5d'({ n, ask }) {
      const count = (n * (n - 3)) / 2;
      const [ext, inside] = [q(360, n), q(180 * (n - 2), n)];
      const gap = sub(inside, ext);
      const rat = q(n - 2, 2);
      return made({ count, ask },
        raw`A regular polygon has ${count} diagonals. ${ask === 'difference' ? 'How many degrees larger is each interior angle than each exterior angle? Give an exact answer.' : 'Each interior angle is how many times as large as each exterior angle?'}`,
        ask === 'difference' ? degrees(S(gap)) : number(S(rat), { units: ['times'] }),
        'Find the number of sides', raw`$$\frac{n(n - 3)}{2} = ${count}$$ $$n(n - 3) = ${2 * count}$$ Two numbers that are 3 apart: $${n} \cdot ${n - 3} = ${2 * count}$. So $n = ${n}$.`,
        'Find the angles', raw`$$\text{exterior: } 360 \div ${n} = ${mixed(ext)}$$ $$\text{interior: } 180 - ${mixed(ext)} = ${mixed(inside)}$$`,
        ...(ask === 'difference' ? ['Subtract', raw`$$${mixed(inside)} - ${mixed(ext)} = ${mixed(gap)}$$`] : ['Divide', raw`$$${T(inside)} \div ${T(ext)} = ${T(rat)}$$`]));
    },
    '5e'({ a, b }) {
      const all = q(2 * a * b, a + b);
      if (b <= a || b > 4 * a || all.d > 5 || gcd(a, b) > 6) return null;
      const scale = 250 / b;
      const h = 150 / scale;
      const [x0, x1] = [(b - a) / 2, (b + a) / 2];
      const up2 = b / (a + b); // how high the crossing point is, as a part of the height
      const half = size(all) / 2;
      const figure = sketch({
        scale,
        alt: 'An isosceles trapezoid with both diagonals. A segment QR goes through the point P where they cross, parallel to the bases.',
        points: { A: [0, 0, -12, 12], B: [x0, h, -12, -4], C: [x1, h, 12, -4], D: [b, 0, 12, 12], P: [b / 2, h * up2, 0, -12], Q: [b / 2 - half, h * up2, -14, 4], R: [b / 2 + half, h * up2, 14, 4] },
        draw: (at, to) => [...to('AB', 'BC', 'CD', 'AD', 'AC', 'BD', 'QR'), on(at, 'B', 'C', a, 0, -8), on(at, 'A', 'D', b, 0, 20)],
      });
      const part = q(a * b, a + b);
      return { figure, ...made({ a, b },
        raw`The bases of isosceles trapezoid $ABCD$ are ${a} and ${b}. Find the length of segment $QR$ that contains the intersection of the diagonals $P$, is parallel to the bases, and meets side $AB$ at $Q$ and side $CD$ at $R$.`,
        number(S(all)),
        'Find the first similar triangles', raw`$BC$ and $AD$ are parallel, so triangles $BPC$ and $DPA$ are similar. Their sides are in the ratio of the bases: $$\frac{AP}{PC} = ${over(b, a)}$$ So $AP$ is $${over(b, a + b)}$ of $AC$.`,
        'Find QP', raw`In triangle $ABC$, $QP$ is parallel to $BC$. So triangle $AQP$ is similar to triangle $ABC$, with a scale of $${over(b, a + b)}$: $$QP = ${over(b, a + b)} \cdot ${a} = ${T(part)}$$`,
        'Double it', raw`The other half, $PR$, works the same way and has the same length: $$QR = 2 \cdot ${T(part)} = ${T(all)}$$ It is less than the average of the bases, because $P$ is closer to the short base.`) };
    },
    '5f'({ sides, k }) {
      const [p, s, h] = TRIPLES[sides];
      const [x, y, z] = [p * k, s * k, h * k];
      if (z > 150) return null;
      return made({ x: 2 * x, y: 2 * y },
        raw`What is the length of the radius, in feet, of a circle inscribed in a rhombus with diagonals of length ${2 * x} feet and ${2 * y} feet? Give your answer as a rational number in simplest form.`,
        number(S(q(x * y, z)), { units: ['feet', 'ft'] }),
        'Find a side of the rhombus', raw`The diagonals cross at right angles and cut each other in half. They make 4 right triangles with legs ${x} and ${y}: $$\sqrt{${x}^2 + ${y}^2} = ${z}$$`,
        'See where the radius is', raw`The center of the circle is where the diagonals cross. The radius meets a side of the rhombus at a right angle. So it is the height of one of the right triangles, measured from the hypotenuse.`,
        'Find the area in two ways', raw`$$\tfrac12 \cdot ${x} \cdot ${y} = ${(x * y) / 2}$$ $$\tfrac12 \cdot ${z} \cdot r = ${(x * y) / 2}$$`,
        'Solve', raw`$$r = \frac{${x} \cdot ${y}}{${z}} = ${T(q(x * y, z))}$$`);
    },
    '5g'({ P, t }) {
      const answer = t === 2 ? root(1, q(P, 3)) : root(3, t === 1 ? q(P, 3) : q(P, 9));
      const s = P / 6;
      const corner = (r, turn) => range(0, 5).map((i) => polar(r, 60 * i + turn));
      const [big, mid] = [corner(1, 0), corner(1 / Math.sqrt(3), 30)];
      const figure = sketch({
        scale: 110, pad: 14,
        alt: 'A regular hexagon with its six short diagonals. They make a smaller regular hexagon in the middle, which is shaded.',
        points: { A: [-1, -0.87], B: [1, 0.87] },
        draw: (at) => [shape('mm-fill', ...mid.map((p) => at(p))), ...big.map((p, i) => line(at(p), at(big[(i + 1) % 6]))), ...big.map((p, i) => line(at(p), at(big[(i + 2) % 6]), 'mm-thin'))],
      });
      const ask = { 1: 'Find the perimeter of the inner hexagon. Give an exact answer.', 2: 'The short diagonals of the inner hexagon make a third hexagon in the same way. Find the perimeter of the third hexagon.', 3: 'This is done two more times, each time with the short diagonals of the newest hexagon. Find the perimeter of the smallest hexagon. Give an exact answer.' }[t];
      return { figure, ...made({ P, t },
        raw`The short diagonals of a regular hexagon make a smaller regular hexagon inside it, as shown. The perimeter of the large hexagon is ${P}. ${ask}`,
        expression(answer.text),
        'Find a short diagonal', raw`A side is $${P} \div 6 = ${s}$. A short diagonal is the long side of a triangle with two sides of ${s} and an angle of 120° between them, so it is $\sqrt3$ times a side.`,
        'See how the hexagon shrinks', raw`The other diagonals cut each short diagonal into 3 equal parts, and the middle part is a side of the inner hexagon. So each side is multiplied by $\frac{\sqrt3}{3}$.`,
        ...(t === 1 ? ['Multiply', raw`The perimeter shrinks the same way: $$${P} \cdot \tfrac{\sqrt3}{3} = ${answer.tex}$$`]
          : [`Do it ${t} times`, raw`$$${P} \cdot ${range(1, t).map(() => raw`\tfrac{\sqrt3}{3}`).join(raw` \cdot `)}$$ ${t === 2 ? raw`$\sqrt3 \cdot \sqrt3 = 3$, so two of them make $\frac13$:` : raw`Two of them make $\frac13$, so this is $${P} \cdot \frac13 \cdot \frac{\sqrt3}{3}$:`} $$${answer.tex}$$`])) };
    },
    '5h'({ s, ask }) {
      const sq = s * s;
      const what = {
        longest: [`${s}√(4 + 2√2)`, raw`${s}\sqrt{4 + 2\sqrt2}`],
        middle: [`${s} + ${s}√2`, raw`${s} + ${s}\sqrt2`],
        shortest: [`${s}√(2 + √2)`, raw`${s}\sqrt{2 + \sqrt2}`],
      }[ask];
      const legs = raw`Each outside corner piece is a right triangle with two equal legs and a hypotenuse of ${s}. So each leg is $$\frac{${s}}{\sqrt2} = ${root(2, q(s, 2)).tex}$$`;
      const leg = root(2, q(s, 2)).tex;
      const body = {
        middle: ['Add across the middle', raw`The middle diagonal is parallel to a side. It is a leg, a side and another leg: $$${leg} + ${s} + ${leg} = ${what[1]}$$`],
        longest: ['Use the Pythagorean Theorem', raw`The longest diagonal goes through the center. It is the hypotenuse of a right triangle. One leg is a side, ${s}. The other leg is the middle diagonal, $${s} + ${s}\sqrt2$. $$${s}^2 + (${s} + ${s}\sqrt2)^2$$ $$= ${sq} + ${sq}(1 + 2\sqrt2 + 2)$$ $$= ${sq}(4 + 2\sqrt2)$$`, 'Take the square root', `$$${what[1]}$$`],
        shortest: ['Use the Pythagorean Theorem', raw`The shortest diagonal skips one corner. It is the hypotenuse of a right triangle. One leg is $${leg}$, and the other is a side and a leg, $${s} + ${leg}$. $$\left(${leg}\right)^2 + \left(${s} + ${leg}\right)^2$$ $$= ${T(q(sq, 2))} + ${sq} + ${sq}\sqrt2 + ${T(q(sq, 2))}$$ $$= ${sq}(2 + \sqrt2)$$`, 'Take the square root', `$$${what[1]}$$`],
      }[ask];
      return made({ s, ask },
        raw`A regular octagon has a perimeter of ${8 * s}. Its diagonals have three different lengths. Find the exact length of ${{ longest: 'a longest', middle: 'a middle-length', shortest: 'a shortest' }[ask]} diagonal.`,
        expression(what[0]),
        'Put the octagon in a square', raw`A side is $${8 * s} \div 8 = ${s}$. Draw a square around the octagon. ${legs}`,
        ...body);
    },
  },
  complex: {
    '3a'({ a, b, c, d, ask }) {
      const [x, y] = [c$(a, b), c$(c, d)];
      const z = cMul(x, y);
      const [A, B] = z.map(size);
      if (!A || !B) return null;
      return made({ a, b, c, d, ask },
        raw`If $(${cT(x)})(${cT(y)}) = A + Bi$, where $A$ and $B$ are real numbers, find the value of $A ${ask === 'sum' ? '+' : '-'} B$.`,
        number(`${ask === 'sum' ? A + B : A - B}`),
        'Multiply every part', raw`Multiply each part of the first number by each part of the second: $$${foil(x, y)}$$`,
        'Change i² to −1', raw`$i^2 = -1$, so the last product changes its sign. $$${terms([a * c, ''], [a * d, 'i'], [b * c, 'i'], [-b * d, ''])}$$ $$= ${cT(z)}$$`,
        ask === 'sum' ? 'Add A and B' : 'Subtract B from A', raw`$A = ${A}$ and $B = ${B}$: $$${A} ${ask === 'sum' ? '+' : '-'} ${par(B)} = ${ask === 'sum' ? A + B : A - B}$$`);
    },
    '3b'({ a, b, c, d }) {
      const [x, y] = [c$(a, b), c$(c, d)];
      const z = cDiv(x, y);
      if (size(cSize(y)) > 41 || !z[0].n || !z[1].n || (z[0].d === 1 && z[1].d === 1)) return null;
      const [top, bottom] = divided(x, y);
      return made({ a, b, c, d },
        raw`Express the following in simplest $a + bi$ form: $$\frac{${cT(x)}}{${cT(y)}}$$`,
        complex(cS(z)),
        'Multiply by the conjugate', `${MINUS} ${top}`,
        'Divide both parts', bottom,
        'Check', raw`Multiply the answer by the bottom: $$\left(${cT(z)}\right)${cP(y)} = ${cT(x)}$$`);
    },
    '3c'({ a, b, c, d, e, f }) {
      const [A, B, C] = [c$(a, b), c$(c, d), c$(e, f)];
      const BC = cMul(B, C);
      const z = cSub(A, BC);
      if (!BC[0].n || !BC[1].n || !z[1].n) return null;
      return made({ a, b, c, d, e, f },
        raw`If $A = ${cT(A)}$, $B = ${cT(B)}$ and $C = ${cT(C)}$, determine in $a + bi$ form the value of $A - BC$.`,
        complex(cS(z)),
        'Multiply B and C first', `${MINUS} ${multiplied(B, C)}`,
        'Subtract both parts', raw`Put the product in parentheses. The minus sign goes to both of its parts. $$${cP(A)} - (${cT(BC)})$$ $$= ${cT(A)}${plus(mul(-1, BC[0]))}${terms([1, ''], [mul(-1, BC[1]), 'i']).slice(1)}$$ $$= ${cT(z)}$$`);
    },
    '3d'({ p, s, a, b, c, d }) {
      const [x, y] = [c$(a, b), c$(c, d)];
      const xy = cMul(x, y);
      const left = cSub(xy, c$(0, s));
      const z = cTimes(q(1, p), left);
      if (!xy[1].n || !left[1].n || !left[0].n) return null;
      return made({ p, s, a, b, c, d },
        raw`Solve for $x$, where $x$ is a complex number in the form $a + bi$, if $$${terms([p, 'x'], [s, 'i'])} = ${cP(x)}${cP(y)}$$`,
        complex(cS(z)),
        'Multiply on the right', `${MINUS} ${multiplied(x, y)}`,
        `Move the i term`, raw`${s > 0 ? 'Subtract' : 'Add'} $${cT(c$(0, Math.abs(s)))}$ on both sides: $$${p}x = ${cT(left)}$$`,
        `Divide by ${p}`, raw`Divide both parts: $$x = ${cT(z)}$$`);
    },
    '3e'({ a, b, c, d, sign }) {
      const [one, two] = [a * a + b * b, c * c + d * d];
      if ((a === c && b === d) || one === two) return null;
      const [x, y] = [c$(a, b), c$(c, d)];
      const answer = one + sign * two;
      return made({ a, b, c, d, sign },
        raw`Simplify completely: $$${cP(x)}${cP(bar(x))} ${sign < 0 ? '-' : '+'} ${cP(bar(y))}${cP(y)}$$`,
        number(`${answer}`),
        'See the conjugates', raw`$${cT(x)}$ and $${cT(bar(x))}$ are conjugates. The $i$ terms cancel when you multiply them, and $-i^2 = +1$. So $$(a + bi)(a - bi) = a^2 + b^2$$`,
        'Multiply each pair', raw`$$${cP(x)}${cP(bar(x))} = ${a * a} + ${b * b} = ${one}$$ $$${cP(bar(y))}${cP(y)} = ${c * c} + ${d * d} = ${two}$$`,
        sign < 0 ? 'Subtract' : 'Add', raw`$$${one} ${sign < 0 ? '-' : '+'} ${two} = ${answer}$$`);
    },
    '3f'({ a, b, p, s }) {
      const x = c$(a, b);
      const [x2, x3] = [cMul(x, x), cMul(x, x, x)];
      const px = cTimes(p, x);
      const z = cAdd(x3, px, c$(s));
      return made({ a, b, p, s },
        raw`Evaluate $${poly([1, 0, p, s])}$, if $x = ${cT(x)}$.`,
        z[1].n ? complex(cS(z)) : number(S(z[0])),
        'Find x²', `${MINUS} ${multiplied(x, x)}`,
        'Find x³', raw`Multiply by $x$ one more time. $$x^3 = ${cP(x2)}${cP(x)}$$ $$= ${foil(x2, x)}$$ $$= ${cT(x3)}$$`,
        'Put it all in', raw`$$${cP(x3)}${p < 0 ? ' - ' : ' + '}${Math.abs(p) === 1 ? '' : Math.abs(p)}(${cT(x)})${plus(s)}$$ $$= ${cT(x3)}${px[0].n < 0 ? '' : ' + '}${px[0].n < 0 ? ` - ${T(mul(-1, px[0]))}` : T(px[0])}${px[1].n < 0 ? ' - ' : ' + '}${cT(c$(0, mul(Math.sign(px[1].n), px[1])))}${plus(s)}$$ $$= ${cT(z)}$$`);
    },
    '3g'({ a, b, ask }) {
      const x = c$(a, b);
      const n = a * a + b * b;
      if (n > 130) return null;
      const back = cDiv(c$(1), x);
      const z = ask === 'reciprocal' ? back : bar(back);
      return made({ a, b, ask },
        ask === 'reciprocal' ? raw`Find the reciprocal of $${cT(x)}$. State your answer in $a + bi$ form with $a$ and $b$ as real numbers.` : raw`Find the complex conjugate of $$\frac{1}{${cT(x)}}$$ Express your answer in simplest $a + bi$ form.`,
        complex(cS(z)),
        'Multiply by the conjugate', raw`The reciprocal is 1 over the number. Multiply the top and the bottom by $${cT(bar(x))}$: $$\frac{1}{${cT(x)}} \cdot \frac{${cT(bar(x))}}{${cT(bar(x))}}$$`,
        'Multiply the bottom', raw`The $i$ terms cancel, and $-i^2 = +1$: $$${a * a} + ${b * b} = ${n}$$`,
        'Split the fraction', raw`$$\frac{${cT(bar(x))}}{${n}} = ${cT(back)}$$`,
        ...(ask === 'reciprocal' ? [] : ['Take the conjugate', raw`Change the sign of the $i$ part: $$${cT(z)}$$`]));
    },
    '3h'({ a, b, c, d, sign }) {
      const [M, N] = [c$(a, b), c$(c, d)];
      const inside = sign > 0 ? cAdd(M, N) : cSub(M, N);
      if (!inside[0].n || !inside[1].n) return null;
      const z = cMul(M, inside);
      return made({ a, b, c, d, sign },
        raw`If $M = ${cT(M)}$ and $N = ${cT(N)}$, find $M(M ${sign > 0 ? '+' : '-'} N)$.`,
        z[1].n ? complex(cS(z)) : number(S(z[0])),
        'Work inside the parentheses', raw`${sign > 0 ? 'Add' : 'Subtract'} the real parts, and ${sign > 0 ? 'add' : 'subtract'} the $i$ parts: $$${a} ${sign > 0 ? '+' : '-'} ${par(c)} = ${T(inside[0])} \qquad ${b} ${sign > 0 ? '+' : '-'} ${par(d)} = ${T(inside[1])}$$ $$M ${sign > 0 ? '+' : '-'} N = ${cT(inside)}$$`,
        'Multiply', `${MINUS} ${multiplied(M, inside)}`);
    },
    '4a'({ a, b, c, d, x, y }) {
      const [e, f] = [a * x + c * y, b * x + d * y];
      const D = a * d - b * c;
      if (!D || !e || !f || Math.abs(e) > 99 || Math.abs(f) > 99) return null;
      const top = e * d - f * c;
      return made({ a, b, c, d, e, f },
        raw`Find the ordered pair $(x, y)$ of real numbers for which $$(${cT(c$(a, b))})x + (${cT(c$(c, d))})y = ${cT(c$(e, f))}$$`,
        pair(`${x}`, `${y}`),
        'Split it into two equations', raw`$x$ and $y$ are real. So the real parts must match, and the $i$ parts must match: $$${terms([a, 'x'], [c, 'y'])} = ${e}$$ $$${terms([b, 'x'], [d, 'y'])} = ${f}$$`,
        'Get rid of y', raw`Multiply the first equation by $${d}$ and the second by $${-c}$: $$${terms([a * d, 'x'], [c * d, 'y'])} = ${e * d}$$ $$${terms([-b * c, 'x'], [-c * d, 'y'])} = ${-f * c}$$ Add them. The $y$ terms leave 0: $$${times(D, 'x')} = ${top}$$${D === 1 ? '' : ` $$x = ${x}$$`}`,
        'Find y', raw`Put $x = ${x}$ in the first equation: $$${a * x}${terms([1, ''], [c, 'y']).slice(1)} = ${e}$$ $$${times(c, 'y')} = ${e - a * x}$$${c === 1 ? '' : ` $$y = ${y}$$`}`,
        'Check', raw`In the second equation: $$${b === 1 ? '' : `${b}`}(${x})${d < 0 ? ' - ' : ' + '}${Math.abs(d) === 1 ? '' : Math.abs(d)}(${y}) = ${f}$$`.replace('$$-1(', '$$-('));
    },
    '4b'({ a, b, c, d, e }) {
      const A = c$(a, b);
      const right = c$(-c, e - d);
      const z = cDiv(right, A);
      if (size(cSize(A)) > 41 || e === d || !z[0].n || !z[1].n) return null;
      const [top, bottom] = divided(right, A);
      return made({ a, b, c, d, e },
        raw`Solve for $z$: $$(${cT(A)})z${plus(c)}${d < 0 ? ' - ' : ' + '}${cT(c$(0, Math.abs(d)))} = ${cT(c$(0, e))}$$`,
        complex(cS(z)),
        'Get z alone on the left', raw`Move the $${cT(c$(c, d))}$ to the other side. Both parts change their signs. $$(${cT(A)})z = ${cT(right)}$$ $$z = \frac{${cT(right)}}{${cT(A)}}$$`,
        'Multiply by the conjugate', `${MINUS} ${top}`,
        'Divide both parts', bottom);
    },
    '4c'({ a, b, c, d, m, n, p, s }) {
      const I = (k) => [c$(1), c$(0, 1), c$(-1), c$(0, -1)][k % 4];
      if (new Set([m, n, p, s]).size < 4 || m % 2 === n % 2 || p % 2 === s % 2) return null;
      const top = cAdd(cTimes(a, I(m)), cTimes(b, I(n)));
      const bottom = cAdd(cTimes(c, I(p)), cTimes(d, I(s)));
      const z = cDiv(top, bottom);
      const pw = (k) => `i^{${k}}`;
      const say = (k) => raw`${pw(k)} = ${k % 4 === 0 ? '1' : k % 4 === 1 ? 'i' : k % 4 === 2 ? '-1' : '-i'}`;
      const [one, two] = divided(top, bottom);
      return made({ a, b, c, d, m, n, p, s },
        raw`Simplify and express your answer in $a + bi$ form: $$\frac{${terms([a, pw(m)], [b, pw(n)])}}{${terms([c, pw(p)], [d, pw(s)])}}$$`,
        z[1].n ? complex(cS(z)) : number(S(z[0])),
        'Make the powers small', raw`The powers of $i$ repeat every 4: $i, -1, -i, 1$. Divide each exponent by 4 and look at the remainder, which is ${listed([m, n, p, s].map((k) => k % 4))}. $$${say(m)} \qquad ${say(n)}$$ $$${say(p)} \qquad ${say(s)}$$`,
        'Put them in', raw`$$\frac{${cT(top)}}{${cT(bottom)}}$$`,
        'Multiply by the conjugate', one,
        'Divide both parts', two);
    },
    '4d'({ r, s }) {
      const [b, c] = [r + s, -r * s]; // (x - ri)(x - si) = x^2 - (r + s)ix - rs
      if (!b || Math.abs(r) === Math.abs(s)) return null;
      const disc = -b * b - 4 * c;
      const gap = Math.abs(r - s);
      return made({ b, c },
        raw`Find all values of $x$ satisfying $${terms([1, 'x^2'], [-b, 'ix'], [c, ''])} = 0$.`,
        complex(cS(c$(0, r)), cS(c$(0, s))),
        'Use the quadratic formula', raw`It works with $i$ too. Here $a = 1$, $b = ${cT(c$(0, -b))}$ and $c = ${c}$.`,
        'Find what is under the root', raw`$(${cT(c$(0, -b))})^2 = ${-b * b}$, because $i^2 = -1$. $$b^2 - 4ac = ${-b * b}${plus(-4 * c)} = ${disc}$$ $$\sqrt{${disc}} = ${gap === 1 ? '' : gap}i$$`,
        'Finish the formula', raw`$$x = \frac{${cT(c$(0, b))} \pm ${gap === 1 ? '' : gap}i}{2}$$ $$x = ${cT(c$(0, Math.max(r, s)))} \text{ or } x = ${cT(c$(0, Math.min(r, s)))}$$`,
        'Check', raw`The two answers add to $${cT(c$(0, b))}$. They multiply to $${r === 1 ? '' : raw`${r} \cdot `}${par(s)} \cdot i^2 = ${c}$. Both match the equation.`);
    },
    '4e'({ a, sign, lead, n }) {
      const x = c$(a * lead, a * sign);
      const half = Math.floor(n / 2);
      const sq = cMul(x, x);
      let z = c$(1);
      for (let i = 0; i < n; i += 1) z = cMul(z, x);
      if (z.some((v) => Math.abs(size(v)) > 999999)) return null;
      const im = size(sq[1]);
      const k = half % 4;
      const ik = ['1', 'i', '-1', '-i'][k];
      let even = c$(1);
      for (let i = 0; i < half; i += 1) even = cMul(even, sq);
      return made({ a, sign, lead, n },
        raw`Express $(${cT(x)})^{${n}}$ as a complex number in simplest $a + bi$ form, without exponents.`,
        z[1].n && z[0].n ? complex(cS(z)) : z[1].n ? complex(cS(z)) : number(S(z[0])),
        'Square it first', raw`The real parts cancel, and that makes the rest easy. $$(${cT(x)})^2 = ${foil(x, x)}$$ $$= ${cT(sq)}$$`,
        half > 1 ? 'Raise that to a power' : 'Use the square', half > 1 ? raw`$(${cT(x)})^{${2 * half}}$ is $(${cT(sq)})^${half > 9 ? `{${half}}` : half}$. $$${raised(im, half)} = ${im ** half} \qquad i^${half} = ${ik}$$ $$${par(im ** half)} \cdot ${k > 1 ? `(${ik})` : ik} = ${cT(even)}$$` : raw`$(${cT(x)})^{${n}}$ is $(${cT(sq)})(${cT(x)})$.`,
        ...(n % 2 ? ['Multiply by the last one', raw`$$${cP(even)}${cP(x)} = ${cT(z)}$$`] : []));
    },
    '4f'({ which, flip, kind }) {
      const LIST = [[3, 4], [1, 2], [2, 1], [1, 1], [1, 3], [2, 3], [5, 12], [3, 1], [4, 3], [2, 4]];
      const nums = which.map((w, i) => { const [a, b] = LIST[w % 10]; return c$(a, (i + flip) % 2 ? -b : b); });
      if (new Set(which).size < 3) return null;
      const used = kind === 'both' ? nums : nums.slice(0, 2);
      const squares = used.map((x) => size(cSize(x)));
      const top = kind === 'quotient' ? squares[0] : squares[0] * squares[1];
      const bottom = kind === 'product' ? 1 : squares.at(-1);
      const value = q(top, bottom);
      if (value.d > 1 && !Number.isInteger(Math.sqrt(value.d))) return null;
      const answer = root(value.n, q(1, Math.sqrt(value.d)));
      const sizeOf = (x) => root(size(cSize(x))).tex;
      const expr = { product: `${cP(used[0])}${cP(used[1])}`, quotient: raw`\frac{${cT(used[0])}}{${cT(used[1])}}`, both: raw`\frac{${cP(used[0])}${cP(used[1])}}{${cT(used.at(-1))}}` }[kind];
      const result = { product: raw`\sqrt{${squares[0]} \cdot ${squares[1]}}`, quotient: raw`\sqrt{\tfrac{${squares[0]}}{${squares[1]}}}`, both: raw`\sqrt{\tfrac{${squares[0]} \cdot ${squares[1]}}{${squares[2]}}}` }[kind];
      return made({ nums: used.map((x) => x.map(size)), kind },
        raw`Find the absolute value (the modulus) of $$${expr}$$ in simplest form.`,
        expression(answer.text),
        'Know a shortcut', raw`The absolute value of $a + bi$ is $\sqrt{a^2 + b^2}$. The absolute value of a product is the product of the absolute values, and a quotient works the same way. So you don't need to ${kind === 'product' ? 'multiply' : 'divide'} the numbers.`,
        'Find each one', `${used.map((x, i) => raw`$$|${cT(x)}| = \sqrt{${T(mul(x[0], x[0]))} + ${T(mul(x[1], x[1]))}}${sizeOf(x) === raw`\sqrt{${squares[i]}}` ? raw` = \sqrt{${squares[i]}}` : ` = ${sizeOf(x)}`}$$`).join(' ')}`,
        'Put them together', raw`$$${result} = ${answer.tex}$$`);
    },
    '4g'({ a, b, c, d, e, f, g, h, sign }) {
      const [x, y, u, v] = [c$(a, b), c$(c, d), c$(e, f), c$(g, h)];
      const [n1, n2] = [size(cSize(y)), size(cSize(v))];
      const [one, two] = [cDiv(x, y), cDiv(u, v)];
      const z = sign > 0 ? cAdd(one, two) : cSub(one, two);
      const common = lcm(n1, n2);
      if (n1 === n2 || common > 50 || !z[0].n || !z[1].n || gcd(a, b) > 1 || gcd(e, f) > 1) return null;
      const [d1, d2] = [divided(x, y), divided(u, v)];
      return made({ a, b, c, d, e, f, g, h, sign },
        raw`Express the following in simplest form: $$\frac{${cT(x)}}{${cT(y)}} ${sign > 0 ? '+' : '-'} \frac{${cT(u)}}{${cT(v)}}$$`,
        complex(cS(z)),
        'Divide the first pair', d1.join(' '),
        'Divide the second pair', d2.join(' '),
        sign > 0 ? 'Add' : 'Subtract', raw`${sign > 0 ? 'Add' : 'Subtract'} the real parts, and then the $i$ parts: $$${T(one[0])} ${sign > 0 ? '+' : '-'} ${par(two[0])} = ${T(z[0])}$$ $$${T(one[1])} ${sign > 0 ? '+' : '-'} ${par(two[1])} = ${T(z[1])}$$ $$${cT(z)}$$`);
    },
    '4h'({ r, a, b }) {
      const w = c$(a, b);
      const quad = [1, -2 * a, a * a + b * b];
      const P = expand(quad, [1, -r]);
      if (P.some((n) => Math.abs(n) > 200)) return null;
      return made({ r, a, b },
        raw`An equation $P(x) = 0$, where $P(x)$ is a polynomial with real coefficients and a leading coefficient of 1, has exactly three solutions. Two of them are $${r}$ and $${cT(w)}$. Find $P(x)$, in standard form.`,
        expression(poly(P), { form: 'expanded' }),
        'Find the third root', raw`The coefficients are real, so roots that aren't real come in conjugate pairs. The third root is $${cT(bar(w))}$.`,
        'Multiply the conjugate pair', raw`${a ? raw`The two roots add to $${2 * a}$ and multiply to $${a * a} + ${b * b} = ${quad[2]}$. So their factors multiply to $x^2$ − (sum)$x$ + product:` : raw`$$(x - ${cT(c$(0, Math.abs(b)))})(x + ${cT(c$(0, Math.abs(b)))}) = x^2 - ${b * b === 1 ? '' : b * b}i^2$$ and $-i^2 = +1$:`} $$${poly(quad)}$$`,
        'Multiply by the last factor', raw`The root $${r}$ has the factor $${factor(r)}$: $$(${poly(quad)})${factor(r)}$$ $$= ${poly(P)}$$`);
    },
    '5a'({ n, t, a, b, lead }) {
      const r = q(n, t);
      const w = c$(a, b);
      const quad = [1, -2 * a, a * a + b * b].map((x) => x * lead);
      const P = expand([t, -n], quad);
      const common = P.reduce(gcd);
      if (gcd(n, t) > 1 || common > 1 || P.some((x) => Math.abs(x) > 200) || (lead > 1 && t > 1)) return null;
      const small = quad.map((x) => x / quad.reduce(gcd));
      const { tex } = synthetic(P, r);
      const over2 = quad.map((x) => x * t);
      const disc = -4 * b * b * small[0] ** 2;
      const pm = raw`${a === 0 ? '' : a} \pm ${b === 1 ? '' : b}i`;
      return made({ P },
        raw`Find the non-real solutions of the following equation: $$${poly(P)} = 0$$`,
        complex(cS(w), cS(bar(w))),
        'Find the rational root', raw`Try factors of ${Math.abs(P[3])} over factors of ${P[0]}. $x = ${T(r)}$ works, because synthetic division leaves a remainder of 0: ${tex}`,
        'Write what is left', raw`$$${poly(over2)} = 0$$${over2[0] / small[0] === 1 ? '' : raw` Divide by ${T(q(over2[0], small[0]))}: $$${poly(small)} = 0$$`}`,
        'Use the quadratic formula', raw`$$b^2 - 4ac = ${small[1] ** 2} - ${4 * small[0] * small[2]} = ${disc}$$ $$x = \frac{${-small[1]} \pm ${Math.sqrt(-disc)}i}{${2 * small[0]}} = ${pm}$$`);
    },
    '5b'({ a, b, kind, c, d, e }) {
      const w = c$(a, b);
      const q1 = [1, -2 * a, a * a + b * b];
      const q2 = kind === 'real' ? expand([1, -c], [1, -d]) : [1, -2 * c, c * c + e * e];
      const P = expand(q1, q2);
      if (P.some((x) => Math.abs(x) > 250) || (kind === 'real' ? c >= d : (a === c && b === e)) || !q1[1] || !q2[2]) return null;
      const others = kind === 'real' ? [c$(c), c$(d)] : [c$(c, e), c$(c, -e)];
      const { parts } = longDivision(P, q1);
      return made({ P, a, b },
        raw`One of the roots of the equation below is $${cT(w)}$. Find the other roots. $$${poly(P)} = 0$$`,
        complex(cS(bar(w)), ...others.map(cS)),
        'Find the conjugate', raw`The coefficients are real, so $${cT(bar(w))}$ is a root too.`,
        'Multiply their factors', raw`The two roots add to $${2 * a}$ and multiply to $${a * a} + ${b * b} = ${q1[2]}$: $$${poly(q1)}$$`,
        'Divide', raw`${divisionSteps(P, q1)}

The other factor is $${poly(parts.map((x) => x.c))}$.`,
        'Solve what is left', kind === 'real' ? raw`$$${poly(q2)} = ${c === 0 ? 'x' : factor(c)}${factor(d)}$$ So the other roots are $${c}$ and $${d}$.`
          : raw`$$${poly(q2)} = 0$$ $$b^2 - 4ac = ${q2[1] ** 2} - ${4 * q2[2]} = ${-4 * e * e}$$ $$x = \frac{${-q2[1]} \pm ${2 * e}i}{2} = ${c === 0 ? '' : c} \pm ${e === 1 ? '' : e}i$$`);
    },
    '5c'({ x, y }) {
      if (x === Math.abs(y)) return null;
      const w = c$(x, y);
      const z = cMul(w, w);
      const [A, B] = z.map(size);
      const r = x * x + y * y;
      return made({ A, B },
        raw`Determine the two square roots of $${cT(z)}$.`,
        complex(cS(w), cS(cTimes(-1, w))),
        'Write a square', raw`Let a square root be $a + bi$, with $a$ and $b$ real. $$(a + bi)^2 = a^2 - b^2 + 2abi$$`,
        'Match the parts', raw`$$a^2 - b^2 = ${A}$$ $$2ab = ${B} \text{, so } ab = ${B / 2}$$`,
        'Use the absolute value', raw`The absolute value of $a + bi$ is squared too: $$a^2 + b^2 = \sqrt{${par(A)}^2 + ${par(B)}^2} = ${r}$$`,
        'Solve', raw`Add the equations for $a^2 - b^2$ and $a^2 + b^2$: $$2a^2 = ${2 * x * x} \text{, so } a = \pm ${x}$$ Then $ab = ${B / 2}$ gives $b = \pm ${Math.abs(y)}$, with the ${B > 0 ? 'same sign as' : 'opposite sign of'} $a$. $$${cT(w)} \text{ and } ${cT(cTimes(-1, w))}$$`,
        'Check', `$$(${cT(w)})^2 = ${foil(w, w)}$$ $$= ${cT(z)}$$`);
    },
    '5d'({ k, a, m }) {
      const K = k * k;
      const c0 = a * K;
      const answer = (m + a) * (m * m + K);
      if (!answer || Math.abs(c0) === 0) return null;
      const zero = cT(c$(0, k));
      return made({ k, c0, m },
        raw`Find the value of $f(${m})$, if a zero of $f(x) = x^3 + ax^2 + bx${plus(c0)}$ is $${zero}$, where $a$ and $b$ are real numbers.`,
        number(`${answer}`),
        'Find another zero', raw`The coefficients are real, so $-${zero}$ is a zero too. The two factors multiply to $$(x - ${zero})(x + ${zero}) = x^2 + ${K}$$`,
        'Find the last factor', raw`It is $(x + n)$ for some number $n$. The constant at the end is $${K === 1 ? '' : K}n$: $$${K === 1 ? '' : K}n = ${c0}$$${K === 1 ? '' : ` $$n = ${a}$$`}`,
        'Put in the number', raw`$$f(x) = (x^2 + ${K})(x${plus(a)})$$ $$f(${m}) = (${m * m} + ${K})(${m}${plus(a)})$$ $$= ${m * m + K} \cdot ${par(m + a)} = ${answer}$$`);
    },
    '5e'({ a, lead, sign, n }) {
      const third = Math.floor(n / 3);
      const rest = n % 3;
      // Work with [whole part, part with √3 i].
      const times3 = ([x, y], [u, v]) => [x * u - 3 * y * v, x * v + y * u];
      const base = [a * lead, a * sign];
      const P = (k) => range(1, k).reduce((z) => times3(z, base), [1, 0]);
      const z = P(n);
      if (z.some((v) => Math.abs(v) > 99999)) return null;
      const show = ([x, y]) => terms([x, ''], [y, raw`\sqrt3i`]);
      const text = z[1] ? complex(`${z[0] ? `${z[0]} ${z[1] < 0 ? '-' : '+'} ` : z[1] < 0 ? '-' : ''}${Math.abs(z[1]) === 1 ? '' : Math.abs(z[1])}√3i`) : number(`${z[0]}`);
      const cube = P(3)[0];
      return made({ base, n },
        raw`Evaluate and express in simplest form: $$(${show(base)})^{${n}}$$`.replace(/\^\{(\d)\}/, '^$1'),
        text,
        'Square it', raw`$(\sqrt3i)^2 = 3i^2 = -3$. $$(${show(base)})^2 = ${base[0] ** 2} - ${3 * base[1] ** 2}${terms([1, ''], [2 * base[0] * base[1], raw`\sqrt3i`]).slice(1)}$$ $$= ${show(P(2))}$$`,
        'Cube it', raw`Multiply by $${show(base)}$ one more time: $$(${show(P(2))})(${show(base)})$$ $$= ${P(2)[0] * base[0]} - 3(${P(2)[1] * base[1]}) = ${cube}$$ The $\sqrt3i$ terms leave 0, so the cube is a real number.`,
        ...(n > 3 ? [`Use the cube`, raw`$${n} = 3 \cdot ${third}${rest ? ` + ${rest}` : ''}$. $$${raised(cube, third)}${third > 1 ? ` = ${cube ** third}` : ''}$$${rest ? raw` Multiply by what is left, $${rest === 1 ? show(base) : show(P(2))}$: $$${par(cube ** third)}(${show(P(rest))}) = ${show(z)}$$` : ''}`] : []));
    },
    '5f'({ first, step, count, kind }) {
      if (step % 4 === 0) return null;
      const last = first + step * (count - 1);
      const I = (k) => [c$(1), c$(0, 1), c$(-1), c$(0, -1)][k % 4];
      const es = range(0, count - 1).map((i) => first + step * i);
      const W = (k) => ['1', 'i', '-1', '-i'][k % 4];
      const pw = (k) => up('i', k);
      const list = es.slice(0, 3).map(pw);
      const total = sum(es);
      const z = kind === 'sum' ? cAdd(...es.map(I)) : I(total);
      const loop = step % 2 ? 4 : 2;
      const extra = count % loop;
      const text = kind === 'sum' ? raw`${list.join(' + ')} + \cdots + ${pw(last)}` : raw`${list.join(raw` \cdot `)} \cdots ${pw(last)}`;
      const loopSum = es.slice(0, loop).map((k) => W(k));
      const put = (words) => words.map((t, i) => (i ? (t[0] === '-' ? ` - ${t.slice(1)}` : ` + ${t}`) : t)).join('');
      return made({ first, step, count, kind },
        raw`Find the value of the ${kind} in $a + bi$ form. ${step === 1 ? 'The exponents go up by 1 each time.' : `The exponents go up by ${step} each time.`} $$${text}$$`,
        z[1].n ? complex(cS(z)) : number(S(z[0])),
        'Count the powers', raw`$$\frac{${last} - ${first}}{${step}} + 1 = ${count}$$`,
        ...(kind === 'sum' ? [
          'Find the pattern', raw`The powers of $i$ are $i, -1, -i, 1$, and then they repeat. Here the values are $$${es.slice(0, 4).map(W).join(raw`,\; `)}, \ldots$$ ${loop === 4 ? 'Every four' : 'Every two'} powers in a row add to 0: $$${put(loopSum)} = 0$$`,
          'See what is left over', extra ? raw`$${count} = ${loop} \cdot ${Math.floor(count / loop)} + ${extra}$, so everything cancels except ${extra === 1 ? 'the last one' : `the last ${extra}`}. ${extra === 1 ? 'It is' : 'They are'} the same as the first ${extra === 1 ? 'one' : extra}: $$${put(es.slice(0, extra).map(W))}${extra > 1 ? ` = ${cT(z)}` : ''}$$` : raw`$${count} = ${loop} \cdot ${count / loop}$, so nothing is left over. The sum is 0.`,
        ] : [
          'Add the exponents', raw`Multiplying powers adds the exponents. They go up by the same step, so use the average of the first and the last: $$${count} \cdot \frac{${first} + ${last}}{2} = ${total}$$`,
          'Use the remainder', raw`The powers of $i$ repeat every 4, and $${total} \div 4$ has a remainder of ${total % 4}. $$i^{${total}} = ${W(total)}$$`,
        ]));
    },
    '5g'({ a, b, k }) {
      const P = c$(a, b);
      const other = c$(-a - k, -b);
      const z = cMul(P, c$(a + k, b));
      const [A, B] = z.map(size);
      if (2 * a + k === 0 || !A || a === 0 || a + k === 0) return null;
      const w = [2 * a + k, 2 * b];
      return made({ k, A, B },
        raw`$P$ is a complex number in the form $a + bi$, where $a$ and $b$ are integers. If $P(P + ${k}) = ${cT(z)}$, find all possible values of $P$.`,
        complex(cS(P), cS(other)),
        'Match the parts', raw`Put in $P = a + bi$ and multiply: $$(a + bi)(a + ${k} + bi)$$ $$= a(a + ${k}) - b^2 + (2a + ${k})bi$$ So $$a(a + ${k}) - b^2 = ${A}$$ $$(2a + ${k})b = ${B}$$`,
        'Try the factors', raw`$a$ and $b$ are integers, so $b$ is a factor of ${B}. Go through the factors and test them in the first equation. With $b = ${b}$: $$2a + ${k} = ${w[0]} \text{, so } a = ${a}$$ $$${par(a)}(${a + k}) - ${b * b} = ${A}$$ It works.`,
        'Find the other answer', raw`With $b = ${-b}$: $$2a + ${k} = ${-w[0]} \text{, so } a = ${-a - k}$$ $$${par(-a - k)}(${-a}) - ${b * b} = ${A}$$ This works too. It is a quadratic equation, so there are only two answers: $$${cT(P)} \text{ and } ${cT(other)}$$`);
    },
    '5h'({ r, t, a, b, ask }) {
      const w = c$(a, b);
      const quad = [1, -2 * a, a * a + b * b];
      const P = expand([t, -r], quad);
      const answer = ask === 'sum' ? sum(P) : product(P);
      if (gcd(r, t) > 1 || P.includes(0) || Math.abs(answer) > 99999 || !answer) return null;
      const big = commas(answer).replace(/,/g, '{,}');
      return made({ r, t, a, b, ask },
        raw`A cubic equation has the form $ax^3 + bx^2 + cx + d = 0$, where $a$, $b$, $c$, and $d$ are integers with a greatest common factor of 1, and $a$ is positive. If two of the roots of the equation are $${T(q(r, t))}$ and $${cT(w)}$, find the ${ask === 'sum' ? 'sum $a + b + c + d$' : 'product $abcd$'}.`,
        number(`${answer}`),
        'Find the third root', raw`The coefficients are real, so $${cT(bar(w))}$ is a root too.`,
        'Multiply the conjugate pair', raw`The two roots add to $${2 * a}$ and multiply to $${a * a} + ${b * b} = ${quad[2]}$: $$${poly(quad)}$$`,
        'Multiply by the last factor', raw`The root $${T(q(r, t))}$ has the factor $${factor(q(r, t))}$${t > 1 ? ', with no fraction in it' : ''}. $$${factor(q(r, t))}(${poly(quad)})$$ $$= ${poly(P)}$$`,
        ask === 'sum' ? 'Add' : 'Multiply', ask === 'sum' ? raw`$$${terms(...P.map((x) => [x, '']))} = ${answer}$$ You can also put $x = 1$ in the factors. $$${par(t - r)}(${sum(quad)}) = ${answer}$$` : raw`$$${P[0]}${P.slice(1).map((x) => `(${x})`).join('')} = ${big}$$`);
    },
  },
  percent: {
    '3a'({ price, up: rise, down, order }, r) {
      const [one, two] = order === 'up' ? [1 + rise / 100, 1 - down / 100] : [1 - down / 100, 1 + rise / 100];
      const [mid, end] = [price * one, price * one * two];
      if (!cents(mid) || !cents(end)) return null;
      const [m, e] = [tidy(mid, 2), tidy(end, 2)];
      const item = r.pick(['a jacket', 'a mirror', 'a lamp', 'a skateboard']);
      const noun = item.slice(2);
      const [a, b] = order === 'up' ? [`increase the price by ${rise}%`, `reduced the new price by ${down}%`] : [`discount the price by ${down}%`, `increased the discounted price by ${rise}%`];
      return made({ price, rise, down, order },
        raw`A merchant was selling ${item} for ${usd(price)}. First the merchant decided to ${a}. Later the merchant ${b}. What was the final price of the ${noun}, in dollars?`,
        number(e.toFixed(2), { units: ['dollars'] }),
        'Change the first price', raw`${order === 'up' ? `Going up ${rise}% means paying ${100 + rise}% of the price` : `Taking ${down}% off leaves ${100 - down}% of the price`}: $$${price} \cdot ${tidy(one)} = ${m}$$`,
        'Change the new price', raw`The second percent is of the **new** price, ${usd(m)}. ${order === 'up' ? `Taking ${down}% off leaves ${100 - down}%` : `Going up ${rise}% makes it ${100 + rise}%`}: $$${m} \cdot ${tidy(two)} = ${e}$$ The price is ${usd(e)}.`,
        'Check', raw`${rise === down ? `It isn't back to ${usd(price)}, because the two percents are of different amounts.` : `Don't just use ${order === 'up' ? `${rise}% − ${down}%` : `−${down}% + ${rise}%`}, because the two percents are of different amounts.`} In one line: $$${price} \cdot ${tidy(one)} \cdot ${tidy(two)} = ${e}$$`);
    },
    '3b'({ x, p, y, s }) {
      const [N, M] = [(100 * x) / p, (100 * y) / s];
      const answer = (100 * N) / M;
      if (!whole(N, M, answer) || N === M || answer > 1500 || p === s) return null;
      return made({ x, p, y, s },
        raw`If ${x} is ${p}% of $N$, and ${y} is ${s}% of $M$, what percent of $M$ is $N$?`,
        number(`${answer}`, { units: ['%', 'percent'], show: `${answer}%` }),
        'Find N', raw`$$${x} = ${p / 100}N$$ $$N = ${x} \div ${p / 100} = ${N}$$`,
        'Find M', raw`$$${y} = ${s / 100}M$$ $$M = ${y} \div ${s / 100} = ${M}$$`,
        'Compare N to M', raw`“Percent of $M$” means $M$ goes on the bottom: $$\frac{${N}}{${M}} = ${T(q(N, M))}$$ Multiply by 100 to get ${answer}%.`);
    },
    '3c'({ price, off, tax }, r) {
      const [low, paid] = [price * (1 - off / 100), price * (1 - off / 100) * (1 + tax / 100)];
      if (!cents(low) || !cents(paid)) return null;
      const [l, e] = [tidy(low, 2), tidy(paid, 2)];
      const item = r.pick(['A game', 'A backpack', 'A pair of shoes', 'A book']);
      return made({ paid: e, off, tax },
        raw`${item} was bought at a store that was having a ${off}% discount sale. The cost, including ${tax}% sales tax, was ${usd(e)}. What was the regular selling price, in dollars and cents?`,
        number(price.toFixed(2), { units: ['dollars'] }),
        'Undo the tax', raw`The tax is a percent of the sale price, so the total is ${100 + tax}% of it. Divide: $$${e} \div ${tidy(1 + tax / 100)} = ${l}$$`,
        'Undo the discount', raw`The sale price is ${100 - off}% of the regular price. Divide again: $$${l} \div ${tidy(1 - off / 100)} = ${price}$$`,
        'Check', raw`$$${price} \cdot ${tidy(1 - off / 100)} \cdot ${tidy(1 + tax / 100)} = ${e}$$`);
    },
    '3d'({ scores, count, rise }, r) {
      const list = scores.slice(0, count);
      const mean = sum(list) / count;
      const goal = mean + rise;
      const answer = goal * (count + 1) - sum(list);
      if (!whole(mean) || answer > 100) return null;
      const name = r.pick(NAMES);
      return made({ list, rise },
        raw`What score should ${name} get on the next exam so that ${name}'s average will go up by exactly ${people(rise, 'point', 'points')}? The exam grades so far are ${listed(list)}.`,
        number(`${answer}`),
        'Find the average now', raw`$$${list.join(' + ')} = ${sum(list)}$$ $$${sum(list)} \div ${count} = ${mean}$$`,
        'Find the total that is needed', raw`The new average is ${goal}, and there will be ${count + 1} exams: $$${goal} \cdot ${count + 1} = ${goal * (count + 1)}$$`,
        'Subtract', raw`$$${goal * (count + 1)} - ${sum(list)} = ${answer}$$`,
        'Check another way', raw`A score of ${mean} would keep the average the same. Each of the ${count + 1} exams needs ${rise} more: $$${mean} + ${count + 1} \cdot ${rise} = ${answer}$$`);
    },
    '3e'({ a, b, c }) {
      if (new Set([a, b, c]).size < 3) return null;
      const keep = [a, b, c].map((x) => tidy(1 - x / 100));
      const left = tidy(product(keep), 6);
      const answer = tidy(100 * (1 - left), 4);
      return made({ a, b, c },
        raw`Find the single discount that is equivalent to successive discounts of ${a}%, ${b}%, and ${c}%.`,
        number(`${answer}`, { units: ['%', 'percent'], show: `${answer}%` }),
        'Find what is left each time', raw`A discount of ${a}% leaves ${100 - a}%, ${b}% leaves ${100 - b}%, and ${c}% leaves ${100 - c}%.`,
        'Multiply what is left', raw`Each discount is taken from the price before it: $$${keep.join(raw` \cdot `)} = ${left}$$`,
        'Subtract from 1', raw`$$1 - ${left} = ${tidy(1 - left, 6)}$$ That is a discount of ${answer}%. Adding the discounts would give ${a + b + c}%, which is too much.`);
    },
    '3f'({ boys, p, leave }) {
      const stay = boys / (1 - p / 100);
      const all = tidy(stay, 6) + leave;
      if (!whole(tidy(stay, 6)) || all > 120 || tidy(stay, 6) - boys < 2) return null;
      const total = tidy(stay, 6);
      return made({ boys, girls: all - boys, p },
        raw`How many girls would have to leave a room containing ${all - boys} girls and ${people(boys, 'boy', 'boys')}, in order to reduce the percentage of girls in the room to ${p}%?`,
        number(`${leave}`, { units: ['girls'] }),
        'Look at the boys', raw`The number of boys doesn't change. At the end, ${p}% are girls, so the ${boys === 1 ? 'boy is' : `${boys} boys are`} the other ${100 - p}%.`,
        'Find how many are in the room at the end', raw`$$${boys} \div ${tidy(1 - p / 100)} = ${total}$$`,
        'Find how many left', raw`There were ${all - boys} + ${boys} = ${all} people at the start: $$${all} - ${total} = ${leave}$$`,
        'Check', raw`There are ${total - boys} girls left out of ${total} people: $$\tfrac{${total - boys}}{${total}} = ${tidy(p / 100)}$$`);
    },
    '3g'({ one, two }) {
      const [a, b] = [frac(one), frac(two)];
      const answer = mul(100, div(a, b));
      if (answer.d > 1 || same(a, b)) return null;
      return made({ one, two },
        raw`$${T(a)}$ is what percent of $${T(b)}$?`,
        number(S(answer), { units: ['%', 'percent'], show: `${S(answer)}%` }),
        'Divide the part by the whole', raw`The number after “percent of” is the whole, so it goes on the bottom. Dividing by a fraction is the same as multiplying by its reciprocal: $$${T(a)} \div ${T(b)} = ${T(a)} \cdot ${over(b.d, b.n)} = ${T(div(a, b))}$$`,
        'Change it to a percent', raw`$$${T(div(a, b))} \cdot 100 = ${T(answer)}$$ It is ${S(answer)}%.`,
        'Check', raw`${S(answer)}% of $${T(b)}$ is $$${T(div(a, b))} \cdot ${T(b)} = ${T(a)}$$`);
    },
    '3h'({ p, s, total, place }) {
      const rest = 100 - p - s;
      const walk = tidy((total * rest) / 100, 6);
      if (rest < 5 || !whole(walk) || p === s) return null;
      const [intro, who] = { school: ['On March 1 at Jefferson Elementary School', 'students'], camp: ['On the first day of a summer camp', 'campers'], office: ['One day at a large office', 'workers'] }[place];
      return made({ p, s, walk },
        raw`${intro}, ${p}% of the ${who} came by bus, ${walk} ${who} walked, and ${s}% came by car. No one was absent, and no one came in any other way. How many ${who} were there?`,
        number(`${total}`, { units: [who] }),
        'Find the percent who walked', raw`All the percents add to 100%: $$100 - ${p} - ${s} = ${rest}$$`,
        'Write an equation', raw`${rest}% of the total is ${walk}: $$${tidy(rest / 100)}n = ${walk}$$`,
        'Divide', raw`$$n = ${walk} \div ${tidy(rest / 100)} = ${total}$$`,
        'Check', raw`$$${total} \cdot ${tidy(p / 100)} = ${tidy((total * p) / 100)} \qquad ${total} \cdot ${tidy(s / 100)} = ${tidy((total * s) / 100)}$$ $$${tidy((total * p) / 100)} + ${tidy((total * s) / 100)} + ${walk} = ${total}$$`);
    },
    '4a'({ price, a, cut, b, thing }) {
      const one = (price * (100 - a)) / 100;
      const two = one - cut;
      const end = (two * (100 - b)) / 100;
      if (!whole(one, end) || end < 150) return null;
      return made({ a, cut, b, end },
        raw`A dealer reduced the price of a ${thing} by ${a}%. It didn't sell, so the dealer took off another ${usd(cut)}. Finally the dealer lowered that price by ${b}% and sold the ${thing} for ${usd(end)}. What was the original price, in dollars?`,
        number(`${price}`, { units: ['dollars'] }),
        'Work backward', raw`Start from the end, and undo each change. To undo a percent off, divide by what was left.`,
        'Undo the last change', raw`${b}% off leaves ${100 - b}%: $$${end} \div ${tidy(1 - b / 100)} = ${two}$$`,
        'Undo the dollars off', raw`$$${two} + ${cut} = ${one}$$`,
        'Undo the first change', raw`${a}% off leaves ${100 - a}%: $$${one} \div ${tidy(1 - a / 100)} = ${price}$$`,
        'Check', raw`$$${price} \cdot ${tidy(1 - a / 100)} = ${one}$$ $$${one} - ${cut} = ${two}$$ $$${two} \cdot ${tidy(1 - b / 100)} = ${end}$$`);
    },
    '4b'({ total, p, s, g, ask }) {
      const students = (total * (100 - p)) / 100;
      const sophs = (students * s) / 100;
      const wear = (sophs * g) / 100;
      const not = sophs - wear;
      if (!whole(students, sophs, wear) || (ask === 'do not' && wear === not)) return null;
      const last = ask === 'do' ? g : 100 - g;
      return made({ total, p, s, g, ask },
        raw`Among the ${commas(total)} spectators at a basketball game, ${p}% were not students. Among the students, ${s}% were sophomores. Among the sophomores, ${g}% wore glasses. How many of the sophomore spectators at the game ${ask === 'do' ? 'wore glasses' : 'did not wear glasses'}?`,
        number(`${ask === 'do' ? wear : not}`),
        'Find the students', raw`${p}% were not students, so ${100 - p}% were: $$${total} \cdot ${tidy(1 - p / 100)} = ${students}$$`,
        'Find the sophomores', raw`This is a percent of the students, and not of everyone: $$${students} \cdot ${tidy(s / 100)} = ${sophs}$$`,
        ask === 'do' ? 'Find the ones with glasses' : 'Find the ones without glasses', raw`${ask === 'do' ? '' : `${g}% wore glasses, so ${100 - g}% did not: `}$$${sophs} \cdot ${tidy(last / 100)} = ${ask === 'do' ? wear : not}$$`);
    },
    '4c'({ a, c }) {
      const value = (100 * (100 - a)) / (100 + c);
      if (!safeToRound(value, 2)) return null;
      const exact = Math.abs(value * 100 - Math.round(value * 100)) < 1e-9;
      const text = value.toFixed(2);
      return made({ a, c },
        raw`If $A$ is ${a}% less than $B$ and if $C$ is ${c}% more than $B$, what percent of $C$ is $A$? Round your answer to the nearest hundredth of a percent.`,
        number(`${Number(text)}`, { units: ['%', 'percent'], show: `${Number(text)}%` }),
        'Write A and C with B', raw`$$A = ${tidy(1 - a / 100)}B$$ $$C = ${tidy(1 + c / 100)}B$$`,
        'Divide A by C', raw`The $B$s cancel: $$\frac{${tidy(1 - a / 100)}B}{${tidy(1 + c / 100)}B} = \frac{${100 - a}}{${100 + c}} ${exact ? '=' : raw`\approx`} ${exact ? tidy(value / 100, 6) : (value / 100).toFixed(6)}$$`,
        'Change it to a percent', raw`Multiply by 100${exact ? '' : ', and round to two places'}: ${Number(text)}%.`);
    },
    '4d'({ b, x, y, z }) {
      const w = x + y - z;
      const D = (n) => digitsIn(n, b);
      if ([x, y, z, w].some((n) => n <= 0 || D(n).length !== 3) || new Set([x, y, z]).size < 3) return null;
      const places = (n) => [...D(n)].map(Number);
      const turn = (n) => { const [p, s, t] = places(n); return raw`${D(n)}_${b} = ${p}(${b * b}) + ${s}(${b}) + ${t} = ${n}`; };
      const [p, s, t] = places(w);
      return made({ b, texts: [D(x), D(y), D(z)] },
        raw`Find the base ${b} value of the expression $$${D(x)}_${b} + ${D(y)}_${b} - ${D(z)}_${b}$$`,
        number(D(w)),
        'Change each number to base 10', raw`In base ${b}, the places are worth ${b * b}, ${b} and 1. $$${[x, y, z].map(turn).join('$$ $$')}$$`,
        'Add and subtract', raw`$$${x} + ${y} - ${z} = ${w}$$`,
        `Change back to base ${b}`, raw`Take out as many ${b * b}s as you can, then ${b}s, then 1s: $$${w} = ${p}(${b * b}) + ${s}(${b}) + ${t}$$ So the answer is $${D(w)}_${b}$.`);
    },
    '4e'({ x, d }) {
      const [a, b, c] = d;
      if (!a || d.some((n) => n >= x) || (!b && !c)) return null;
      const N = a * x * x + b * x + c;
      const other = Number(`${a}${b}${c}`);
      if (N === other) return null;
      const test = range(Math.max(...d) + 1, 14).filter((y) => Math.abs(y - x) === 1).map((y) => raw`With $x = ${y}$ you get ${a * y * y + b * y + c}.`).join(' ');
      return made({ N, d },
        raw`If $${N}_{10} = ${d.join('')}_x$, find the base $x$.`,
        number(`${x}`),
        'Write what the digits mean', raw`In base $x$, the places are worth $x^2$, $x$ and 1: $$${terms([a, 'x^2'], [b, 'x'], [c, ''])} = ${N}$$`,
        'Solve', raw`${c ? raw`Subtract ${c}: $$${terms([a, 'x^2'], [b, 'x'])} = ${N - c}$$ ` : ''}${b ? raw`Try whole numbers bigger than the largest digit, ${Math.max(...d)}. $x = ${x}$ works. ${test}` : raw`${a === 1 ? '' : raw`Divide by ${a}: $$x^2 = ${x * x}$$ `}The base is positive, so $x = ${x}$.`}`,
        'Check', raw`$$${a}(${x * x}) + ${b}(${x}) + ${c} = ${N}$$`);
    },
    '4f'({ a, b, c, d }) {
      const primes = [[2, a], [3, b], [5, c], [7, d]].filter(([, e]) => e);
      const N = product(primes.map(([p, e]) => p ** e));
      if (primes.length < 2 || N < 100 || N > 10000) return null;
      const answer = product(primes.map(([, e]) => e + 1));
      return made({ N },
        raw`How many natural numbers divide the number ${N} evenly?`,
        number(`${answer}`),
        'Factor into primes', raw`$$${N} = ${primes.map(([p, e]) => (e === 1 ? p : `${p}^${e}`)).join(raw` \cdot `)}$$`,
        'See how a divisor is made', raw`A divisor uses some of these primes. ${primes.map(([p, e]) => `It can have ${e === 1 ? 'zero or one' : `from zero to ${['', '', 'two', 'three', 'four', 'five', 'six'][e]}`} ${p}s, which is ${e + 1} choices.`).join(' ')}`,
        'Multiply the choices', raw`$$${primes.map(([, e]) => e + 1).join(raw` \cdot `)} = ${answer}$$ That counts 1 and ${N} too.`);
    },
    '4g'({ total, low, gap, part }, r) {
      const high = low + gap;
      const rest = total - part;
      if (rest < 500 || rest === part) return null;
      const earned = (part * low + rest * high) / 100;
      const [lo, hi] = [tidy(low / 100), tidy(high / 100)];
      const name = r.pick(NAMES);
      return made({ total, low, high, earned },
        raw`${name} invested ${usd(total)}, some in stocks earning ${high}% annually and the rest in bonds earning ${low}% annually. The investments earned ${usd(earned)} in one year. How many dollars did ${name} invest at ${low}%?`,
        number(`${part}`, { units: ['dollars'] }),
        'Use one letter', raw`Let $x$ be the amount at ${low}%. Then $${total} - x$ is at ${high}%.`,
        'Write an equation', raw`$$${lo}x + ${hi}(${total} - x) = ${earned}$$`,
        'Solve', raw`$$${lo}x + ${tidy(hi * total, 2)} - ${hi}x = ${earned}$$ $$${tidy(hi * total - earned, 2)} = ${tidy(hi - lo)}x$$ $$x = ${part}$$`,
        'Check', raw`$$${part} \cdot ${lo} = ${tidy((part * low) / 100, 2)}$$ $$${rest} \cdot ${hi} = ${tidy((rest * high) / 100, 2)}$$ $$${tidy((part * low) / 100, 2)} + ${tidy((rest * high) / 100, 2)} = ${earned}$$`);
    },
    '4h'({ p, goal, thing }) {
      const keep = 1 - p / 100;
      const left = 1 - goal / 100;
      const n = Math.floor(Math.log(left) / Math.log(keep)) + 1;
      if (n < 3 || n > 14 || range(n - 1, n).some((k) => Math.abs(keep ** k - left) < 0.004)) return null;
      const text = {
        sale: `At a going out of business sale, every price is reduced by ${p}% at the beginning of each day, based on the prices of the day before. On which day of the sale will the prices first be more than ${goal}% below the prices before the sale? Give the number of the day.`,
        juice: `Each time a bag of crushed apples is pressed, ${p}% of the juice that is still in it comes out. What is the least number of times the bag must be pressed to get more than ${goal}% of the juice?`,
        pond: `A pump takes out ${p}% of the water that is in a pond each day. After how many whole days will more than ${goal}% of the water be gone for the first time?`,
      }[thing];
      const show = (k) => raw`${tidy(keep)}^{${k}} \approx ${(keep ** k).toFixed(4)}`;
      return made({ p, goal },
        raw`${text}`,
        number(`${n}`),
        'Look at what is left', raw`Each time, ${p}% goes and ${100 - p}% stays. After $n$ times, what is left is $${tidy(keep)}^n$ of the start.`,
        'Write what you need', raw`More than ${goal}% gone means less than ${100 - goal}% left: $$${tidy(keep)}^n < ${tidy(left)}$$`,
        'Try powers on a calculator', raw`$$${show(n - 1)}$$ $$${show(n)}$$ The first one is still more than ${tidy(left)}, and the second one is less. So the answer is ${n}.`);
    },
    '5a'({ amount, from, to, add: strong, thing }) {
      const x = tidy((amount * (to - from)) / (strong - to), 6);
      if (to <= from || to >= strong || !whole(x) || x > 400) return null;
      const d = (n) => tidy(n / 100);
      const [text, unit] = {
        juice: [strong === 100 ? `${amount} quarts of an orange juice drink is ${from}% pure orange juice. How many quarts of pure orange juice should be added to make a drink that is ${to}% pure orange juice?` : `${amount} quarts of a fruit drink is ${from}% juice. How many quarts of a drink that is ${strong}% juice should be added to make a drink that is ${to}% juice?`, 'quarts'],
        alloy: [strong === 100 ? `An alloy of brass and aluminum is ${from}% brass. How much pure brass, in grams, should be melted with ${amount} grams of this alloy to make an alloy that is ${to}% brass?` : `An alloy is ${from}% brass. How many grams of an alloy that is ${strong}% brass should be melted with ${amount} grams of it to make an alloy that is ${to}% brass?`, 'grams'],
        antifreeze: [strong === 100 ? `How many pints of pure alcohol should be mixed with ${amount} pints of a solution that is ${from}% alcohol to make a solution that is ${to}% alcohol?` : `How many pints of a solution that is ${strong}% alcohol should be mixed with ${amount} pints of a solution that is ${from}% alcohol to make a solution that is ${to}% alcohol?`, 'pints'],
      }[thing];
      const front = strong === 100 ? '' : d(strong);
      const gap = tidy(d(strong) - d(to));
      return made({ amount, from, to, strong }, text, number(`${x}`, { units: [unit] }),
        'Use one letter', raw`Let $x$ be the number of ${unit} that you add. The new total is $${amount} + x$.`,
        'Write an equation', raw`Count only the ${{ juice: 'juice', alloy: 'brass', antifreeze: 'alcohol' }[thing]}. What you start with and what you add make what you end with. $$${d(from)}(${amount}) + ${front}x = ${d(to)}(${amount} + x)$$`,
        'Solve', raw`$$${tidy(d(from) * amount)} + ${front}x = ${tidy(d(to) * amount)} + ${d(to)}x$$ $$${gap}x = ${tidy((d(to) - d(from)) * amount)}$$ $$x = ${x}$$`,
        'Check', raw`The mixture has $${tidy(d(from) * amount)} + ${tidy(d(strong) * x)} = ${tidy(d(from) * amount + d(strong) * x)}$ in ${amount + x} ${unit}: $$${tidy(d(from) * amount + d(strong) * x)} \div ${amount + x} = ${d(to)}$$`);
    },
    '5b'({ p, s }) {
      const [B, C] = [100 - p, 100 - s];
      const gain = tidy((100 * (C - B)) / B, 6);
      if (s >= p || Math.abs(gain * 100 - Math.round(gain * 100)) > 1e-6) return null;
      return made({ p, s },
        raw`A store is selling a product at price $A$. Price $A$ was reduced by ${p}%, creating the new price $B$. Price $B$ was then increased to price $C$. Price $C$ represents a ${s}% reduction from price $A$. By what percent was price $B$ increased to reach price $C$?`,
        number(`${gain}`, { units: ['%', 'percent'], show: `${gain}%` }),
        'Pick an easy price', raw`The percents are the same for any price, so let $A = 100$. $$B = 100 - ${p} = ${B}$$ $$C = 100 - ${s} = ${C}$$`,
        'Find how much B went up', raw`$$${C} - ${B} = ${C - B}$$`,
        'Compare it to B', raw`The increase starts from $B$, so $B$ goes on the bottom, and not 100: $$\frac{${C - B}}{${B}} = ${tidy(gain / 100, 6)}$$ That is ${gain}%.`,
        'Check', raw`$$${B} \cdot ${tidy(1 + gain / 100, 6)} = ${C}$$`);
    },
    '5c'({ m, short }) {
      const list = [...m].sort(byNumber);
      const L = list.reduce(lcm);
      const answer = L - short;
      const rest = list.map((x) => x - short);
      if (rest[0] < 1 || answer < 50 || answer > 3000 || new Set(rest).size < 3) return null;
      const need = list.every((x) => list.every((y) => x === y || gcd(x, y) === 1));
      return made({ list, short },
        raw`Find the smallest positive whole number which, when divided by ${list[0]} gives a remainder of ${rest[0]}, when divided by ${list[1]} gives a remainder of ${rest[1]}, and when divided by ${list[2]} gives a remainder of ${rest[2]}.`,
        number(`${answer}`),
        'Compare each remainder to its divisor', raw`$$${list.map((x, i) => `${x} - ${rest[i]} = ${short}`).join('$$ $$')}$$ The number is always ${short} short of a multiple. So if you add ${short}, it is a multiple of all three.`,
        'Find the least common multiple', need ? raw`No two of them share a factor, so multiply: $$${list.join(raw` \cdot `)} = ${L}$$` : raw`Some of them share factors, so don't multiply all three. Factor each one and use each prime as many times as the number that needs it most. The least common multiple of ${listed(list)} is ${L}.`,
        `Subtract ${short}`, raw`$$${L} - ${short} = ${answer}$$`,
        'Check', raw`$$${list.map((x, i) => raw`${answer} = ${x} \cdot ${Math.floor(answer / x)} + ${rest[i]}`).join('$$ $$')}$$`);
    },
    '5d'({ a, b, c, i, j, k }) {
      const list = [[a, i], [b, j], [c, k]];
      const units = list.map(([x]) => x % 10);
      if (units.includes(0) || new Set(units).size < 3) return null;
      const loop = (u) => { const out = [u]; while ((out.at(-1) * u) % 10 !== u) out.push((out.at(-1) * u) % 10); return out; };
      const end = ([x, e]) => { const l = loop(x % 10); return l[(e - 1) % l.length]; };
      const ends = list.map(end);
      const one = ([x, e]) => {
        const l = loop(x % 10);
        const u = x % 10;
        if (l.length === 1) return raw`$${x}^{${e}}$: Every power of a number that ends in ${u} ends in ${u}.`;
        const left = e % l.length;
        return raw`$${x}^{${e}}$: The powers end in ${l.join(', ')}, and then repeat every ${l.length}. $${e} \div ${l.length}$ has a remainder of ${left}${left ? `, so use number ${left} in the list: ${end([x, e])}` : `, so use the last one in the list: ${end([x, e])}`}.`;
      };
      return made({ list },
        raw`Find the units digit of the following sum after each is multiplied out: $$${list.map(([x, e]) => `${x}^{${e}}`).join(' + ')}$$`,
        number(`${sum(ends) % 10}`),
        'Look only at the units digits', raw`The units digit of a product depends only on the units digits of the numbers. The units digits of the powers make a pattern that repeats.`,
        'Find each units digit', list.map(one).join('\n\n'),
        'Add', raw`$$${ends.join(' + ')} = ${sum(ends)}$$ The sum ends in ${sum(ends) % 10}.`);
    },
    '5e'({ class: n, pass, fail, passed }) {
      if (passed >= n) return null;
      const points = passed * pass + (n - passed) * fail;
      const mean = points / n;
      if (!whole(mean) || passed * 2 === n) return null;
      return made({ n, pass, fail, mean },
        raw`All ${n} students in a math class took an exam on statistics. If the average passing grade was ${pass}%, the average failing grade was ${fail}%, and the overall average was ${mean}%, how many students passed the exam?`,
        number(`${passed}`, { units: ['students'] }),
        'Use one letter', raw`Let $p$ be the number who passed. Then $${n} - p$ failed.`,
        'Write an equation', raw`The total of a group is its average times how many are in it: $$${pass}p + ${fail}(${n} - p) = ${mean} \cdot ${n}$$`,
        'Solve', raw`$$${pass}p + ${fail * n} - ${fail}p = ${points}$$ $$${pass - fail}p = ${points - fail * n}$$ $$p = ${passed}$$`,
        'Check', raw`$$${passed} \cdot ${pass} + ${n - passed} \cdot ${fail} = ${points}$$ $$${points} \div ${n} = ${mean}$$`);
    },
    '5f'({ g, m }) {
      const [p, s] = [g * g * m, g + g * m];
      const splits = range(1, m).filter((x) => m % x === 0 && x < m / x && gcd(x, m / x) === 1).map((x) => [x, m / x]);
      if (p > 19999) return null;
      const pairs = splits.map(([x, y]) => [g * x, g * y]);
      return made({ p, s },
        raw`The product of the GCF and the LCM of $x$ and $y$ is ${p}. The sum of the GCF and the LCM of $x$ and $y$ is ${s}. List all possible pairs $(x, y)$ with $x < y$ that meet these criteria.`,
        points(pairs.map(([x, y]) => [`${x}`, `${y}`])),
        'Find the GCF and the LCM', raw`Two numbers add to ${s} and multiply to ${p}: $$${g} + ${g * m} = ${s} \qquad ${g} \cdot ${g * m} = ${p}$$ The GCF is the smaller one, ${g}, and the LCM is ${g * m}.`,
        'Take out the GCF', raw`Write $x = ${g}a$ and $y = ${g}b$. What is left can't share a factor, and $$ab = ${g * m} \div ${g} = ${m}$$`,
        'Split what is left', raw`Write ${m} as a product of two numbers with no common factor: ${listed(splits.map(([x, y]) => raw`$${x} \cdot ${y}$`))}.`,
        'Multiply by the GCF', raw`$$${pairs.map(([x, y]) => `(${x}, ${y})`).join('$$ $$')}$$`);
    },
    '5g'({ start, p, one, s, two, thing }, r) {
      const a = (start * (100 - p)) / 100;
      const b = a - one;
      const c = (b * (100 - s)) / 100;
      const end = c - two;
      if (!whole(a, c) || end < 4 || b < 10 || p === s) return null;
      const name = r.pick(NAMES);
      const d = (x) => tidy(1 - x / 100);
      return made({ p, one, s, two, end },
        raw`${name} brought a bag of ${thing} to school. ${name} gave ${p}% of them to a class, then ${one} to a friend, then ${s}% of what was left to a teacher, and then ${two} to another friend. That left ${end} ${thing}. How many ${thing} did ${name} bring to school?`,
        number(`${start}`, { units: [thing] }),
        'Work backward', raw`Start with the ${end} that are left, and undo each gift.`,
        `Undo the ${two}`, raw`$$${end} + ${two} = ${c}$$`,
        `Undo the ${s}%`, raw`After giving ${s}% away, ${100 - s}% was left. Divide: $$${c} \div ${d(s)} = ${b}$$`,
        `Undo the ${one}`, raw`$$${b} + ${one} = ${a}$$`,
        `Undo the ${p}%`, raw`${100 - p}% was left: $$${a} \div ${d(p)} = ${start}$$`,
        'Check', raw`Go forward: ${start}, then ${a}, then ${b}, then ${c}, then ${end}.`);
    },
    '5h'({ money, r1, y1, r2, y2 }, r) {
      const end = money * (1 + r1 / 100) ** y1 * (1 + r2 / 100) ** y2;
      if (r1 === r2 || !safeToRound(end, 2)) return null;
      const [one, two] = [tidy(1 + r1 / 100), tidy(1 + r2 / 100)];
      const middle = money * (1 + r1 / 100) ** y1;
      const answer = end.toFixed(2);
      const year = r.int(1990, 2010);
      const start = { a: year, b: year + y1, c: year + y1 + y2 };
      return made({ money, r1, y1, r2, y2 },
        raw`The interest rate in a certain bank is compounded annually. On January 2, ${start.a} it was ${r1}%. On January 2, ${start.b} it changed to ${r2}%. If a person invested ${usd(money)} on January 2, ${start.a} and did not take any out until January 2, ${start.c}, how much money should the person receive on that date? Round to the nearest cent.`,
        number(answer, { units: ['dollars'] }),
        'Find what one year does', raw`Each year at ${r1}% multiplies the money by ${one}. Each year at ${r2}% multiplies it by ${two}.`,
        'Count the years', raw`There are ${y1} years at ${r1}% and ${y2} years at ${r2}%: $$${money}(${one})^${y1}(${two})^${y2}$$`,
        'Use a calculator', raw`Keep every digit until the end. $$${money}(${one})^${y1} \approx ${middle.toFixed(4)}$$ $$${money}(${one})^${y1}(${two})^${y2} \approx ${answer}$$ The person receives ${usd(Number(answer))}.`);
    },
  },
};
