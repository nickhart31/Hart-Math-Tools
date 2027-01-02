import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkAnswer, answerText, parseExpression, parseSet } from '../site/math-meet/js/lib/answers.js';
import {
  PAPERS, TOPICS, POINTS, STATE_KINDS, SEATS, stateQuestions, paperById, roundsOf, individualRounds, roundQuestions, paperQuestions, topicQuestions, teamQuestions, teamCategories, MEETS,
  pickQuestion, kindRounds,
} from '../site/math-meet/js/lib/library.js';
import { FIGURES } from '../site/math-meet/js/figures.js';
import { textParts } from '../site/math-meet/js/lib/math-text.js';
import {
  KINDS, flaggedQuestions, cleanReviews, reviewOf, setReview, reviewText,
} from '../site/math-meet/js/lib/review.js';
import { hashPassword, isPassword } from '../site/math-meet/js/lib/lock.js';
import { cleanProgress, markSolved } from '../site/math-meet/js/lib/progress.js';
import {
  cleanRounds, roundKey, roundState, setAnswer, submitRound, startAgain, keepScore, gradeRound, scoredRound, meetScore,
  checkQuestion,
} from '../site/math-meet/js/lib/rounds.js';

const module = { exports: {} };
new Function('module', 'exports', readFileSync(
  new URL('../site/calculus-flash-cards/vendor/katex/katex.min.js', import.meta.url), 'utf8'))(module, module.exports);
const katex = module.exports.default || module.exports;

const check = (value, typed, extra) => checkAnswer({ type: 'number', value, ...extra }, typed);

test('equal forms of an answer all count', () => {
  for (const typed of ['-11/5', '-2 1/5', '-2.2', '−2.20', '-22/10', 'x = -11/5', ' - 11 / 5 ']) {
    assert.equal(check('-11/5', typed), 'right', typed);
  }
  for (const typed of ['11/5', '2 1/5', '-2', '-2.21', '-2.0']) assert.equal(check('-11/5', typed), 'wrong', typed);
  assert.equal(check('2520', '2,520'), 'right');
  assert.equal(check('91/10', '9½'), 'wrong');
  assert.equal(check('19/2', '9½'), 'right');
  assert.equal(check('38125/512', '74.4629 grams', { units: ['grams'] }), 'right');
});

test('a decimal that never ends may be rounded, but not too much', () => {
  for (const typed of ['-4.67', '-4.6667', '-4.666...']) assert.equal(check('-14/3', typed), 'right', typed);
  for (const typed of ['-4.7', '-4.66']) assert.equal(check('-14/3', typed), 'close', typed);
  assert.equal(check('1/39', '0.03'), 'close');
  assert.equal(check('1/39', '.0256'), 'right');
});

test('empty and unreadable answers are not called wrong', () => {
  assert.equal(check('12', '  '), 'empty');
  for (const typed of ['3,4', 'abc', '1/0', '.', '-', '3 and 4', '1.2.3']) assert.equal(check('12', typed), 'unreadable', typed);
  assert.equal(checkAnswer({ type: 'letter', value: 'W' }, 'the letter w'), 'right');
});

test('words, and minutes and seconds', () => {
  const word = { type: 'word', value: 'CHICKADEE' };
  assert.deepEqual(['chickadee', 'Chick-a-dee', 'chicken', '12'].map((t) => checkAnswer(word, t)), ['right', 'right', 'wrong', 'unreadable']);
  const last = { type: 'phrase', value: 'subtract 5', also: ['-5'] };
  assert.deepEqual(['Subtract, 5', '-5', '5', 'add 5'].map((t) => checkAnswer(last, t)), ['right', 'right', 'wrong', 'wrong']);
  const csc = { type: 'expression', value: 'csc x', trig: true };
  assert.deepEqual(['csc θ', 'csc(theta)', '1/sin x', 'sin θ'].map((t) => checkAnswer(csc, t)), ['right', 'right', 'right', 'wrong']);
  const time = { type: 'minutes', value: '28:20' };
  assert.deepEqual(['28:20', ' 28:20 ', '28:02', '28.33', '28:75'].map((t) => checkAnswer(time, t)), ['right', 'right', 'wrong', 'unreadable', 'unreadable']);
});

test('ordered pairs, intervals and base 6 answers', () => {
  const pair = { type: 'pair', value: ['2', '-1'] };
  for (const typed of ['(2, -1)', '2,-1', '( 2 , −1 )', 'x = 2, y = -1', 'y=-1 and x=2', 'x=2 y=-1', '(2.0, -2/2)']) {
    assert.equal(checkAnswer(pair, typed), 'right', typed);
  }
  for (const typed of ['(-1, 2)', '(2, 1)', 'x = -1, y = 2']) assert.equal(checkAnswer(pair, typed), 'wrong', typed);
  for (const typed of ['2', '(2, -1, 3)', 'x = 2, x = -1', '(2, )']) assert.equal(checkAnswer(pair, typed), 'unreadable', typed);

  const interval = { type: 'interval', value: '0 < x < 10' };
  for (const typed of ['0 < x < 10', '0<X<10', '10 > x > 0', '(0, 10)', 'x > 0 and x < 10', 'x<10, x>0', '0 < x and x < 10']) {
    assert.equal(checkAnswer(interval, typed), 'right', typed);
  }
  for (const typed of ['0 <= x <= 10', '0 ≤ x < 10', '[0, 10]', '-2 < x < 10', '(0, 9)', 'x < 10', 'x > 0 or x < 10', 'x < 0 and x > 10']) assert.equal(checkAnswer(interval, typed), 'wrong', typed);
  for (const typed of ['5', '0 < x > 10', 'x', '<', '(0, 10', 'x < 10 or']) assert.equal(checkAnswer(interval, typed), 'unreadable', typed);

  for (const typed of ['1015', '1015_6', '1015₆', '1015 base 6', '1015 (base 6)']) {
    assert.equal(check('1015', typed, { units: ['(base 6)', 'base 6', '_6'] }), 'right', typed);
  }
});

test('long math is one line in pieces, and systems of equations stay as they are', () => {
  const pieces = (text) => textParts(text).filter((part) => part.kind === 'display').map((part) => part.pieces);
  assert.deepEqual(pieces(String.raw`Find $$\begin{aligned} & 2 \cdot 3 \\ & + 4 \cdot 5 \\ & - 6 \end{aligned}$$`), [[String.raw`2 \cdot 3`, String.raw`+ 4 \cdot 5`, '- 6']]);
  assert.deepEqual(pieces(String.raw`$$\begin{gathered} x^2 \\ {} - 1 \end{gathered}$$`), [['x^2', '- 1']]);
  assert.deepEqual(pieces('$$x$$ $$= 2$$ and $$y$$ $$z = 3$$'), [['x', '= 2'], ['y'], ['z = 3']]);
  const matrix = String.raw`\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}`;
  assert.deepEqual(pieces(String.raw`$$\begin{aligned} & X + ${matrix} \\[1ex] & = ${matrix} \end{aligned}$$`), [[`X + ${matrix}`, `= ${matrix}`]]);
  for (const system of [String.raw`\begin{aligned} x + y &= 2 \\ x - y &= 1 \end{aligned}`, String.raw`\begin{aligned} -x &= 1 \\ \hline & = 2 \end{aligned}`, matrix]) {
    assert.deepEqual(pieces(`$$${system}$$`), [[system]]);
  }
});

test('a domain can be all numbers but some, and answers can have cube roots and factorials', () => {
  const domain = { type: 'interval', value: 'x ≠ 1, x ≠ 2, x ≠ 1 + √2, x ≠ 1 - √2' };
  for (const typed of ['All reals except 1, 2 or 1±√2', 'x≠1,2,1+√2,1-√2', 'x != 1, x!=2, x!=1+-sqrt2', 'all real numbers except x = 1, 2, 1 ± √2']) assert.equal(checkAnswer(domain, typed), 'right', typed);
  for (const typed of ['x ≠ 1, 2', 'x < 1', 'all reals except 1']) assert.equal(checkAnswer(domain, typed), 'wrong', typed);
  const is = (value, typed, result = 'right') => assert.equal(checkAnswer({ type: 'expression', value }, typed), result, `${typed} for ${value}`);
  for (const typed of ['2∛2', '16^(1/3)', '2cbrt(2)', '2 * cube root of 2']) is('2∛2', typed);
  is('2∛2', '2√2', 'wrong');
  for (const typed of ['6*18^(1/4)', '6∜18', '6 fourth root of 18']) is('6∜18', typed);
  for (const typed of ['6!√7', '6! sqrt(7)', '720√7']) is('6!√7', typed);
  is('6!√7', '5!√7', 'wrong');
});

test('inequalities can have pieces, endless ends and gaps', () => {
  const is = (value, typed, result = 'right') =>
    assert.equal(checkAnswer({ type: 'interval', value }, typed), result, `${typed} for ${value}`);
  const pieces = '-33/7 ≤ x < -1/3 or x > 7/2';
  for (const typed of ['-4 5/7 <= x < -1/3 or x > 3 1/2', 'x>3.5 or -1/3>x>=-33/7', '[-33/7, -1/3) U (7/2, inf)',
    '[−33/7, −1/3) ∪ (7/2, ∞)', '-33/7<=x<-1/3, x>7/2', 'x >= -33/7 and x < -1/3 or x > 7/2', '-4.7143 <= x < -0.3333 or x > 3.5']) is(pieces, typed);
  is(pieces, '-4.7 <= x < -1/3 or x > 7/2', 'close');
  for (const typed of ['-33/7 < x < -1/3 or x > 7/2', 'x > 7/2', '-33/7 <= x < -1/3 and x > 7/2']) is(pieces, typed, 'wrong');
  for (const typed of ['n < 1/3 or n > 5/3', 'n<1/3, n>5/3', '(-∞, 1/3)(5/3, ∞)', 'x > 5/3 or x < 1/3']) is('n < 1/3 or n > 5/3', typed);

  const gap = 'x < -5/2 or -13/14 ≤ x ≤ 17/2, x ≠ 1/4';
  for (const typed of ['x < -2 1/2 or -13/14 <= x <= 8 1/2, but x ≠ 1/4', 'x<-5/2 or -13/14<=x<1/4 or 1/4<x<=17/2',
    'x != 0.25 and x < -2.5 or -0.9286 <= x <= 8.5', '(-inf,-5/2) U [-13/14,1/4) U (1/4,17/2]']) is(gap, typed);
  for (const typed of ['x < -5/2 or -13/14 <= x <= 17/2', 'x != 1/4']) is(gap, typed, 'wrong');
  is(gap, 'x < -5/2 or 3', 'unreadable');
});

test('expressions are checked by value, and by form when the question asks', () => {
  const is = (answer, typed, result = 'right') =>
    assert.equal(checkAnswer({ type: 'expression', ...answer }, typed), result, `${typed} for ${answer.value}`);
  const sum = { value: '8√10 + 30 + 2√265' };
  for (const typed of ['30 + 8sqrt(10) + 2sqrt(265)', '8 sqrt 10+2√265+30', '87.8559', '87.86', 'P = 30+8√10+√1060']) is(sum, typed);
  for (const typed of ['87.9', '88']) is(sum, typed, typed === '88' ? 'wrong' : 'close');
  for (const typed of ['8sqrt(10)', '87.8569', '8√(10+30)+2√265']) is(sum, typed, 'wrong');
  for (const typed of ['8sqrt(', '8x + 30', '+', '8 $ 3']) is(sum, typed, 'unreadable');
  const cone = { value: '125(2 + √35)π/648', units: ['cubic inches', 'in^3'] };
  for (const typed of ['125pi(2+sqrt(35))/648', '4.7973', '4.80 in³', '125/648 * (2+√35) * π']) is(cone, typed);
  for (const typed of ['s√3/2', 'sqrt(3)/2 s', '√3s/2', '(s sqrt3)/2', '1/2 s sqrt(3)', '0.8660s']) is({ value: 's√3/2' }, typed);
  is({ value: 's√3/2' }, '0.87s', 'wrong');
  for (const typed of ['x^2', 'x²', 'HG = x*x']) is({ value: 'x²' }, typed);
  is({ value: 'x²' }, '2x', 'wrong');
  const top = { value: '36√5', form: 'simplest' };
  is(top, '36sqrt(5)');
  for (const typed of ['√6480', '12√45', '80.4984']) is(top, typed, 'form');
  const open = { value: 'b² - b³ + ab²', form: 'expanded' };
  for (const typed of ['b^2-b^3+ab^2', 'ab² + b² − b³']) is(open, typed);
  is(open, 'b^2 - b(b^2 - ab)', 'form');
});

test('dates, ratios, plus or minus, and factored form', () => {
  const is = (answer, typed, result = 'right') => assert.equal(checkAnswer(answer, typed), result, typed);
  const date = { type: 'date', value: 'December 17' };
  for (const typed of ['Dec 17', 'dec. 17', 'December 17th', '12/17', '12/17/2021', 'December 17, 2021']) is(date, typed);
  is(date, 'Dec 18', 'wrong');
  for (const typed of ['17', 'soon', 'Foo 17']) is(date, typed, 'unreadable');
  const ratio = { type: 'ratio', value: '2:5' };
  for (const typed of ['2:5', '2 to 5', '2/5', '4 : 10', '0.4']) is(ratio, typed);
  is(ratio, '5:2', 'wrong');
  is({ type: 'ratio', value: '7:1' }, '7');
  const both = { type: 'values', values: ['243/4', '-243/4'] };
  for (const typed of ['±243/4', '+/- 60.75', '60 3/4 or -60 3/4']) is(both, typed);
  is(both, '243/4', 'partial');
  is({ ...both, some: true }, '-243/4');
  const factored = { type: 'expression', value: '(x² - x + 1)(x² + x + 1)', form: 'factored' };
  for (const typed of ['(x^2+x+1)(x^2-x+1)', '(1 + x + x²) * (1 - x + x²)']) is(factored, typed);
  for (const typed of ['1 + x^2 + x^4', '(x^2+1)^2 - x^2']) is(factored, typed, 'form');
  is({ type: 'pair', value: ['24', '1'] }, 'b = 1, a = 24');
  is({ type: 'expression', value: '-x³/(16y³)' }, '-(x^3)/(16y^3)');
});

test('complex numbers and letters in order', () => {
  const is = (answer, typed, result = 'right') => assert.equal(checkAnswer(answer, typed), result, typed);
  const two = { type: 'complex', values: ['(-7 ± √11 i)/2'] };
  for (const typed of ['(-7 ± i√11)/2', '(-7 +/- sqrt(11)i)/2', '-7/2 + sqrt(11)/2 i, -7/2 - sqrt(11)/2 i', 'x = -3.5 ± (√11/2)i',
    '(-7+√11i)/2 or (-7-√11i)/2', '-3.5 ± 1.6583i']) is(two, typed);
  is(two, '(-7 + √11 i)/2', 'partial');
  is(two, '-3.5 ± 1.66i', 'close');
  for (const typed of ['(7 ± √11 i)/2', '(-7 ± √11)/2', '-7 ± √11 i/2']) is(two, typed, 'wrong');
  const one = { type: 'complex', values: ['-i'] };
  for (const typed of ['-i', '0 - i', '-1i', '−i']) is(one, typed);
  for (const typed of ['(1 - i)/(1 + i)', '1/i', 'x', 'i^3']) is(one, typed, 'unreadable');
  is(one, 'i', 'wrong');
  is({ type: 'complex', values: ['41/25 + 52/25 i'] }, '(41 + 52i)/25');
  is({ type: 'complex', values: ['41/25 + 52/25 i'] }, '1.64 + 2.08i');
  is({ type: 'complex', values: ['5i', '-i'] }, '-i and 5i');
  const order = { type: 'order', value: 'BDECA' };
  for (const typed of ['BDECA', 'b, d, e, c, a', 'B < D < E < C < A']) is(order, typed);
  is(order, 'A, B, C, D, E', 'wrong');
  for (const typed of ['BDEC', 'BDECAA', '6']) is(order, typed, 'unreadable');
});

test('angles, and expressions inside pairs and lists', () => {
  const is = (answer, typed, result = 'right') => assert.equal(checkAnswer(answer, typed), result, typed);
  const angle = { type: 'angle', value: '41.4096221093' };
  for (const typed of ['41.4096', '41.41', "41°25'", '41°25′', '41 degrees 25 minutes', '41deg25', '41.4096°', '41.4096 degrees']) is(angle, typed);
  is(angle, '41.4', 'close');
  for (const typed of ["41°24'", "40°85'", '41', '42.41']) is(angle, typed, 'wrong');
  for (const typed of ['41 25', 'x']) is(angle, typed, 'unreadable');
  is({ ...angle, minutes: true }, '41.4096', 'form');
  const point = { type: 'pair', value: ['0', '√5'] };
  for (const typed of ['(0, √5)', '0, sqrt(5)', '(0, 2.236)']) is(point, typed);
  is(point, '(√5, 0)', 'wrong');
  for (const typed of ['(0, 5)', '(1, √5)', '(0, -√5)']) is(point, typed, 'wrong');
  is({ type: 'pair', value: ['8.27730631974', '1.91096673743'] }, '(8.2773, 1.9110)');
  is({ type: 'pair', value: ['8.27730631974', '1.91096673743'] }, '(8.3, 1.9)', 'close');
  const herd = { type: 'pair', value: ['1', '9', '90'] };
  for (const typed of ['1, 9, 90', '1 bull, 9 cows, 90 calves', '(1, 9, 90)', 'bulls: 1, cows: 9, calves: 90']) is(herd, typed);
  is(herd, '9, 1, 90', 'wrong');
  is(herd, '1, 9', 'unreadable');
  const turn = { type: 'values', values: ['154', '206'] };
  for (const typed of ['154° or 206°', '206 degrees, 154 degrees', '154, 206']) is(turn, typed);
  const lengths = { type: 'values', values: ['2√(32 + 2√231)', '2√(32 - 2√231)'] };
  for (const typed of ['15.7984 or 2.5319', '2.5319, 15.7984', '2√(32 ± 2√231)']) is(lengths, typed);
  is(lengths, '15.7984', 'partial');
  is(lengths, '15.7984 or 3.5', 'wrong');
  const cased = { type: 'expression', value: '2A/(3B + b)', cased: true };
  for (const typed of ['2A/(3B + b)', 'h = 2A/(b + 3B)']) is(cased, typed);
  is(cased, '2A/(3b + B)', 'wrong');
  is(cased, '2a/(3b + b)', 'unreadable');
});

test('money, percents and other accepted answers', () => {
  for (const typed of ['$46.08', '46.08', '46.08 dollars']) assert.equal(check('46.08', typed, { units: ['dollars'] }), 'right', typed);
  assert.equal(check('27.1', '27.1%', { units: ['%'] }), 'right');
  assert.equal(check('4', '22', { also: ['22'] }), 'right');
});

test('all reals, f(x) = and factored completely', () => {
  const all = { type: 'interval', value: '-∞ < x < ∞' };
  for (const typed of ['all reals', 'all real numbers', 'any real number']) assert.equal(checkAnswer(all, typed), 'right', typed);
  assert.equal(checkAnswer(all, 'x > 0'), 'wrong');
  assert.equal(checkAnswer({ type: 'expression', value: '2x + 1' }, 'f(x) = 1 + 2x'), 'right');
  const factored = { type: 'expression', value: '(x - 1)(x² + x + 1)²', form: 'factored completely' };
  assert.equal(checkAnswer(factored, '(x^2 + x + 1)^2 (x - 1)'), 'right');
  assert.equal(checkAnswer(factored, '(x^3 - 1)(x^2 + x + 1)'), 'form');
});

test('the answers match the problems, worked out again here', () => {
  const answer = (points) => Number(topicQuestions('star-operations', points)[0].answer.value);
  const first = (x, y) => 4 * x ** 4 + 3 * x ** 3 - (2 * y ** 3 + y ** 4);
  assert.equal(answer(3), first(2, 3));

  const star = (a, b) => -3 * a + 2 * b;
  const solutions = [];
  for (let x = -500; x <= 500; x += 1) if (star(star(7, x), 13 * x - 2) === 19 * x) solutions.push(x);
  assert.deepEqual(solutions, [answer(4)]);

  const products = new Set();
  for (let a = 1; a < 7; a += 1) for (let b = 1; b < 7; b += 1) if (a * a + a * b + b * b === 37) products.add(a * b);
  assert.deepEqual([...products], [answer(5)]);
});

test('the other four rounds match the problems too', () => {
  const answer = (category, points) => topicQuestions(category, points)[0].answer;
  const is = (category, points, value) => {
    const [n, d = 1] = answer(category, points).value.split('/').map(Number);
    assert.ok(Math.abs(n / d - value) < 1e-9, `${category} ${points}: ${n / d} should be ${value}`);
  };
  const ints = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const det = ([[a, b], [c, d]]) => a * d - b * c;

  assert.deepEqual(ints(-100, 100).filter((x) => Math.abs(x) === Math.abs(x - 8)), [Number(answer('inequalities', 3).value)]);
  assert.equal(answer('inequalities', 4).value, 'W');
  assert.deepEqual([-8, -4, 0, 4, 8].map((x) => 2 * Math.abs(Math.abs(x) - 4)), [8, 0, 8, 0, 8]);
  is('inequalities', 5, ints(-4, 4).filter((x) => (x - 3) / (3 - x) <= 4 / (3 * x + 1)).length);

  const x = -11 / 5;
  is('matrices', 3, x);
  assert.ok(Math.abs(det([[-4, 3], [7, x]]) - det([[2, x], [-1, -5]])) < 1e-9);
  is('matrices', 4, 1 / (det([[-2, 5], [3, -1]]) * det([[1, 7], [0, -3]])));
  // Cramer's rule, a different way than the solution shown.
  const rows = [[3, -1, 6], [2, 2, 1], [-4, -3, 4]];
  const right = [-2, -8, 4];
  const det3 = ([p, q, r]) => p[0] * det([[q[1], q[2]], [r[1], r[2]]])
    - p[1] * det([[q[0], q[2]], [r[0], r[2]]]) + p[2] * det([[q[0], q[1]], [r[0], r[1]]]);
  is('matrices', 5, [0, 1, 2].reduce((sum, k) =>
    sum + det3(rows.map((row, i) => row.map((v, j) => (j === k ? right[i] : v)))) / det3(rows), 0));

  is('number-theory', 3, ints(2, 10).reduce((a, b) => (a * b) / gcd(a, b)));
  const pairs = ints(1, 5400).map((a) => [90 * a, 486000 / (90 * a)])
    .filter(([a, b]) => Number.isInteger(b) && gcd(a, b) === 90);
  assert.ok(pairs.length);
  for (const [a, b] of pairs) is('number-theory', 4, (a * b) / gcd(a, b));
  is('number-theory', 5, ints(1, 999).filter((n) => n % 4 === 1 && n % 5 === 2 && n % 6 === 3)
    .slice(0, 3).reduce((a, b) => a + b));

  is('similarity', 3, (39 / 3) * 4);
  is('similarity', 4, 305 * 0.625 ** 3);
  // Each square's top left corner is on the line through the first two.
  let [side, left] = [3, 0];
  for (let i = 0; i < 4; i += 1) { left += side; side = 3 + (2 / 3) * left; }
  is('similarity', 5, side);
});

test('the October 2022 answers match the problems', () => {
  const find = (category, points) => topicQuestions(category, points).find((q) => q.id.startsWith('2022-10/')).answer;
  const is = (category, points, value) => {
    const [n, d = 1] = find(category, points).value.split('/').map(Number);
    assert.ok(Math.abs(n / d - value) < 1e-9, `${category} ${points}: ${n / d} should be ${value}`);
  };
  const ints = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

  is('star-operations', 3, 3 * 2020 - 4 * 2022 + 5);
  const squares = new Set();
  for (const a of ints(1, 17)) for (const b of ints(a + 1, 17)) {
    const c = 17 - a - b;
    if (c > b && a * b * c === 144) squares.add(a * a + b * b + c * c);
  }
  assert.equal(squares.size, 1);
  is('star-operations', 4, [...squares][0]);
  const star = (x, y) => Math.abs(x - y) / (x + y);
  is('star-operations', 5, star(2, star(5, star(3, 1))));

  is('inequalities', 3, Math.max(...[27, -27].flatMap((a) => [42, -42].map((b) => a - b))));
  is('inequalities', 4, Math.max(...ints(-99, 99).filter((x) => -3 * (x - 2) - x * (x - 3) < -x * x - 2 * x - 8)));
  assert.equal(find('inequalities', 5).value, '0 < x < 10');
  for (const x of ints(-400, 400).map((k) => k / 16)) {
    assert.equal(Math.abs(x * x - 3 * x - 10) - 5 * x < 10, x > 0 && x < 10, `x = ${x}`);
  }

  is('matrices', 3, (-162 - 30) / -12);
  const [x, y] = find('matrices', 4).value.map(Number);
  assert.ok(Math.abs(0.4 * x + 0.5 * y - 0.3) < 1e-9 && Math.abs(0.3 * x - 0.2 * y - 0.8) < 1e-9);
  // X itself, from the inverse, where the solution shown skips it.
  const X = [[-2 * 3 + 5, -2 * 6 + 12], [1.5 * 3 - 0.5 * 5, 1.5 * 6 - 0.5 * 12]];
  is('matrices', 5, X[0][0] * X[1][1] - X[0][1] * X[1][0]);

  is('number-theory', 3, ints(1, 999).find((n) => n % 13 === 0 && n % 7 === 1));
  is('number-theory', 4, [3, 4, 5, 6, 8, 9, 10, 11, 12].filter((d) => 7021500420 % d === 0).reduce((a, b) => a + b));
  is('number-theory', 5, Number(['1', '12', '123', '1234'].reduce((sum, n, i) => sum + parseInt(n, i + 2), 0).toString(6)));

  is('similarity', 3, (300 / 2.5) * 5.75);
  is('similarity', 4, (5 * 12) / Math.hypot(5, 12)); // twice the area over the hypotenuse
  const [k] = ints(1, 99).filter((v) => 6 * v * (4 * v + 1) === (3 * v + 12) ** 2);
  is('similarity', 5, (20 * 6 * k) / (3 * k + 12));
});

test('the Team Round answers match the problems', () => {
  const answers = (id) => roundQuestions(paperById(id), 'team').map((q) => q.answer);
  const value = (text) => { const [n, d = 1] = text.split('/').map(Number); return n / d; };
  const is = (answer, expected, name) => assert.ok(Math.abs(value(answer.value) - expected) < 1e-9, `${name}: ${expected}`);
  const ints = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const factors = (n) => ints(1, n).filter((d) => n % d === 0).length;
  const primes = ints(2, 200).filter((n) => factors(n) === 2);
  const times = (A, B) => A.map((row) => [0, 1].map((j) => row[0] * B[0][j] + row[1] * B[1][j]));
  const det3 = ([[a, b, c], [d, e, g], [h, i, j]]) => a * (e * j - g * i) - b * (d * j - g * h) + c * (d * i - e * h);

  const first = answers('2021-10');
  assert.equal(first.length, 9);
  is(first[0], (100 - 2 * 26 + 7) / 5, '2021 1');
  const small = ints(1, 19).find((n) => n * (39 - n) === 378);
  is(first[1], 39 - 2 * small, '2021 2');
  const x = primes.filter((p, i) => {
    const reversed = Number([...String(p)].reverse().join(''));
    return p > 9 && p < 100 && reversed !== p && reversed > 9 && primes.includes(reversed)
      && Number.isInteger(Math.sqrt(p + primes[i + 1])) && (p + primes[i + 2]) % 4 === 0;
  });
  assert.equal(x.length, 1);
  is(first[2], primes[primes.indexOf(x[0]) + 3], '2021 3');
  is(first[3], ints(-10, 10).filter((n) => n !== -3 && n !== 2 && 1 / (n + 3) <= 2 / (n - 2)).length, '2021 4');
  const [A, B] = [[[7, 3], [2, 0]], [[1, 4], [-3, 1]]];
  is(first[4], [times(A, B), times(times(A, A), B), times(A, times(B, B))].flat(2).reduce((a, b) => a + b), '2021 5');
  const DE = 100 - 0.8 * 80;
  is(first[5], DE - 0.8 * (80 - DE / 0.8), '2021 6');
  // Where line FD, with F at 12 - 7.2, meets line AC.
  const px = (5 + (3 / 7.2) * 4.8) / (3 / 7.2 + 5 / 12);
  is(first[6], Math.hypot(px, (5 / 12) * px), '2021 7');
  is(first[7], ints(1, 600).find((n) => factors(n) === 10 && factors(n + 1) === 6), '2021 8');
  const e = 1;
  const a = e / (2 / 3 + 2 / 9);
  const back = (v) => (v - e / 3) * 1.5;
  is(first[8], a / back(back(back(a))), '2021 9');

  const second = answers('2022-10');
  assert.equal(second.length, 9);
  is(second[0], [...String(192n ** 3n * 5n ** 19n)].reduce((sum, digit) => sum + Number(digit), 0), '2022 1');
  is(second[1], ints(1, 79).filter((n) => gcd(n, 80) > 1).length, '2022 2');
  is(second[2], primes.filter((p) => p > 25 && p < 75 && (primes.includes(p - 2) || primes.includes(p + 2)))
    .reduce((sum, p) => sum + p, 0), '2022 3');
  is(second[3], (15 * 20) / Math.hypot(15, 20), '2022 4');
  for (const text of second[4].values) {
    const v = value(text);
    assert.ok(Math.abs(det3([[3, v, 1], [-5, 4, -3], [8, 7, v]]) + 8) < 1e-9, `a = ${text}`);
  }
  assert.equal(new Set(second[4].values).size, 2); // a quadratic has no more than two
  is(second[5], Math.sqrt(2 * 32), '2022 6');
  is(second[6], ints(1, 153).filter((n) => (6 * 120 * 5040) % n ** 3 === 0).length, '2022 7');
  const roots = ints(-50, 50).filter((n) => det3([[n - 1, n - 5, n], [2, n + 1, 6], [1, n, n - 2]]) === -32);
  const y = Math.max(...roots) - Math.min(...roots);
  is(second[7], det3([[y + 2, y, -2], [y + 1, 6, y - 1], [3, 2 * y + 2, 1]]), '2022 8');
  let short = 5;
  for (let i = 1; i <= 22; i += 1) short *= [1 / 2, Math.sqrt(3), 2 / Math.sqrt(3)][i % 3];
  is(second[8], short * Math.sqrt(3), '2022 9');
});

// From here on, each paper's answers are worked out in one list, in the order of the paper's questions.
const ints = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const factors = (n) => ints(1, n).filter((d) => n % d === 0).length;
const primes = ints(2, 200).filter((n) => factors(n) === 2);
const sum = (list) => list.reduce((a, b) => a + b, 0);
const det = (M) => (M.length === 1 ? M[0][0]
  : sum(M[0].map((v, j) => (-1) ** j * v * det(M.slice(1).map((row) => row.filter((_, k) => k !== j))))));
const times = (A, B) => A.map((row) => B[0].map((_, j) => sum(row.map((v, k) => v * B[k][j]))));
/** Solves a system with Cramer's rule. */
const solve = (M, right) => M.map((_, k) => det(M.map((row, i) => row.map((v, j) => (j === k ? right[i] : v)))) / det(M));

const product = (list) => list.reduce((a, b) => a * b, 1);
const choose = (n, k) => (k < 0 || k > n ? 0 : product(ints(1, k).map((i) => (n - k + i) / i)));
const nearly = (a, b) => Math.abs(a - b) < 1e-7;
const degrees = Math.PI / 180;
const [sin, cos, tan] = [Math.sin, Math.cos, Math.tan].map((f) => (d, minutes = 0) => f((d + minutes / 60) * degrees));
/** An angle in degrees from its cosine, sine or tangent. */
const [acos, asin, atan] = [Math.acos, Math.asin, Math.atan].map((f) => (n) => f(n) / degrees);
const distance = ([a, b], [c, d]) => Math.hypot(a - c, b - d);
/** The line through two points as [slope, y-intercept]. */
const through = ([a, b], [c, d]) => [(d - b) / (c - a), b - (a * (d - b)) / (c - a)];
/** Where two lines [slope, y-intercept] meet. */
const meet = ([m, b], [n, c]) => [(c - b) / (m - n), (m * (c - b)) / (m - n) + b];
const perimeter = (points) => sum(points.map((p, i) => distance(p, points[(i + 1) % points.length])));
/** The three points that finish a parallelogram. */
const fourth = ([p, q, r]) => [[p, q, r], [p, r, q], [q, r, p]].map(([u, v, w]) => [u[0] + v[0] - w[0], u[1] + v[1] - w[1]]);
/** The value at x of the quadratic through three points. */
const quadratic = (points) => {
  const [a, b, c] = solve(points.map(([x]) => [x * x, x, 1]), points.map((p) => p[1]));
  return (x) => a * x * x + b * x + c;
};
const primesTo = (n) => primes.filter((p) => p <= n);
/** Complex numbers as [re, im]. */
const cAdd = (...all) => all.reduce((a, b) => [a[0] + b[0], a[1] + b[1]]);
const cTimes = (...all) => all.reduce(([a, b], [c, d]) => [a * c - b * d, a * d + b * c]);
const conjugate = ([a, b]) => [a, -b];
const cDivide = (a, b) => cTimes(a, conjugate(b)).map((n) => n / (b[0] ** 2 + b[1] ** 2));
/** A polynomial, highest power first, at a complex number. */
const cAt = (list, x) => list.reduce((total, n) => cAdd(cTimes(total, x), [n, 0]), [0, 0]);
/** Every group of k things from a list. */
const groups = (list, k) => (k ? list.flatMap((x, i) => groups(list.slice(i + 1), k - 1).map((g) => [x, ...g])) : [[]]);
const diagonals = (n) => (n * (n - 3)) / 2;
/** Where f changes sign between two places, by halving. */
function zero(f, low, high) {
  for (let i = 0; i < 100; i += 1) {
    const middle = (low + high) / 2;
    if (Math.sign(f(middle)) === Math.sign(f(low))) low = middle; else high = middle;
  }
  return low;
}
/** Multiplies polynomials written as lists of coefficients, x⁰ first. */
const multiply = (...all) => all.reduce((p, q) => {
  const out = Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => { out[i + j] += a * b; }));
  return out;
});
const below = (a, b) => a < b - 1e-9;
const atMost = (a, b) => a <= b + 1e-9;

/**
 * `worked` has each answer found another way: a number, a list of numbers, a function of the letters in an
 * expression, a date, letters in order, a list of complex numbers [re, im], or for an inequality a test of whether x fits (with below and atMost, so its ends are exact).
 */
const checkPaper = (id, worked) => checkAnswers(paperQuestions(paperById(id)), worked);
function checkAnswers(questions, worked) {
  assert.equal(questions.length, worked.length);
  questions.forEach(({ id: name, answer }, i) => {
    const want = worked[i];
    const near = (text, expected, letters = {}) => {
      const value = parseExpression(text, answer.cased, answer.trig).at(letters);
      assert.ok(Math.abs(value - expected) < 1e-9 * Math.max(1, Math.abs(expected)), `${name}: ${text} should be ${expected}`);
    };
    if (answer.letters) return; // such as m² + n² = p², a rule and not a number
    if (['date', 'order', 'letter', 'word', 'minutes', 'phrase'].includes(answer.type)) assert.equal(answer.value, want);
    else if (answer.type === 'complex') {
      const typed = want.map(([re, im]) => `${re.toFixed(9)} + ${im.toFixed(9)}i`.replace('+ -', '- '));
      assert.equal(checkAnswer(answer, typed.join(' or ')), 'right', `${name}: ${typed}`);
      const signs = answer.values.reduce((n, text) => n + (text.includes('±') ? 2 : 1), 0);
      assert.equal(signs, want.length, name);
    }
    else if (answer.type === 'equation') { // `want` is enough points to fix the graph, and the right side
      const [left, right] = answer.value.split('=').map((side) => parseExpression(side));
      for (const [x, y] of want) assert.ok(Math.abs(left.at({ x, y }) - right.at({ x, y })) < 1e-9, `${name}: (${x}, ${y})`);
      assert.ok(Math.abs(left.at({ x: 0.3, y: 0.7 }) - right.at({ x: 0.3, y: 0.7 })) > 1e-3, name);
    } else if (['digits', 'time', 'length'].includes(answer.type)) assert.equal(checkAnswer(answer, want), 'right', name);
    else if (answer.type === 'matrix') {
      const typed = want.map((row) => row.map((n) => (typeof n === 'number' ? n.toFixed(10) : n)).join(', ')).join('; ');
      assert.equal(checkAnswer(answer, typed), 'right', `${name}: ${typed}`);
    } else if (answer.type === 'interval') {
      const pieces = parseSet(answer.value);
      const end = ({ value }) => Number(value.n) / Number(value.d);
      const inside = (x) => pieces.some(({ low, high }) => (!low || (low.closed ? atMost : below)(end(low), x))
        && (!high || (high.closed ? atMost : below)(x, end(high))));
      for (const x of ints(-84 * 12, 84 * 50).map((k) => k / 84)) assert.equal(inside(x), want(x), `${name}: x = ${x}`);
    } else if (typeof want === 'function') {
      let tried = 0;
      for (const [start, size] of [[0, 1], [5, 4], [3, 20]]) { // the last is small, for a root like √(9 - 4x²)
        const letters = 'abcdefghijklmnopqrstuvwxyzABEPR';
        const v = Object.fromEntries([...letters].map((x, k) => [x, (size > 4 ? 0 : 1) + ((k * 7 + start) % 27) / size]));
        if (size > 4 && tried) break;
        if (Number.isNaN(want(v))) continue;
        near(answer.value, want(v), v);
        tried += 1;
      }
      assert.ok(tried, name);
    } else {
      const texts = [answer.values || answer.value].flat(2);
      const wanted = [want].flat(2);
      assert.equal(texts.length, wanted.length, name);
      const v = { a: 2, b: 3, c: 5 }; // for a list of functions of these letters
      texts.forEach((text, k) => (typeof wanted[k] === 'function' ? near(text, wanted[k](v), v) : near(text.replace(':', '/'), wanted[k])));
    }
  });
}

test('the October 2023 answers match the problems', () => {
  const units = (p, q) => ints(1, q).reduce((n) => (n * p) % 10, 1);
  const BC = 24 / (18 / 24);
  checkPaper('2023-10', [
    3 * (2 * 25 - 36) - 6 * (2 * 16 - 30) ** 2,
    8 * Math.sqrt(64 + 17) + (8 * 4 + Math.sqrt(36 - 20) + 24) ** 2,
    46.08 / (0.6 * 0.8 * 1.2),

    (69 - 8) / 7 - (-69 - 8) / 7,
    Math.max(...ints(11, 12).filter((c) => 29 - c < 19 && 29 - c > 10 && 4 + c > 11 && 4 + c < 20).map((c) => 29 + 4 + c)),
    (x) => below(0, Math.abs((3 * x + 1) * (2 * x - 7))) && atMost(4 / (3 * x + 1), 5 / (2 * x - 7)),

    solve([[3, 4], [5, 8]], [3, 1]),
    sum(times([[5, -2, 4], [-3, 4, -1], [2, 3, -5]], [[3, -2], [2, 5], [-1, 3]]).flat()),
    sum(ints(-99, 99).filter((x) => det([[x + 1, -3, x - 1], [1, 2 * x + 1, 4], [2, -3, x - 2]]) === 21)),

    Number((526).toString(3)),
    sum(ints(2, 9).filter((d) => 243576 % d === 0)),
    sum(ints(2, 12).map((d) => 35786 % d)),

    (13 - 11) * (8 / 5),
    30 * (60 * (60 / 75)) / 75,
    Math.hypot(24, BC - 24) + Math.hypot(18, 24) + Math.hypot(BC, 24 - 18),

    (30 / 3) * 5,
    100 * (1 - 0.9 ** 3),
    2 * Math.hypot(7, 24) ** 2 - 3 * Math.hypot(5, 12),
    // The small cone's own measurements, where the solution shown scales the big one's volume.
    (Math.PI * (5 / 6) ** 2 * Math.sqrt(25 - (5 / 6) ** 2)) / 3 + (2 / 3) * Math.PI * (5 / 6) ** 3,
    sum(solve([[13, -9], [11, -3]], [1, 0])) + sum(solve([[13, -9], [11, -3]], [0, 1])),
    [[28, 72], [54, 14]].flatMap((row) => solve([[2, 5], [-8, 3]], row)).reduce((a, b) => a * b),
    2 * units(2012, 2020) + 3 * units(2013, 2022) + 4 * units(2017, 2021) + 5 * units(2018, 2023),
    (x) => below(0, Math.abs((4 * x - 1) * (2 * x + 5))) && atMost(2 / (2 * x + 5), Math.abs(3 / (4 * x - 1))),
    ints(1, 999).find((n) => factors(n) > 13),
  ]);
});

test('the October 2024 answers match the problems', () => {
  const three = (x, y, z) => x * (y - z);
  const [A, B] = [[[2, 1], [-1, 3], [3, -2]], [[4, -2, 3], [-3, 2, 1]]];
  const [hotDog, popcorn] = solve([[5, 2], [6, 3]], [22.5, 28.5]);
  const left = (60 * 60) / 36;
  const second = (left * left) / 625;
  const third = (36 * 36) / second;
  const at = (a, b) => a * a - a * b;
  checkPaper('2024-10', [
    (16 - 9) ** 2 - (25 - 4) ** 2,
    three(three(three(8, 7, 3), 12, three(4, 2, 6)), 9, 5),
    Math.sqrt(60 * Math.sqrt(36 * Math.sqrt(third * 1296))),

    (x) => below(Math.abs(2 * x + 5), 7),
    (x) => below(0, Math.abs(x - 1)) && below(4, 1 / (x - 1)),
    (x) => below((6 * x * x + 13 * x - 5) / Math.abs(5 * x ** 3 - 10), 0),

    ints(-99, 99).find((x) => det([[8, 3 * x - 6], [7, 2 * x - 1]]) === -1),
    5 * hotDog + 3 * popcorn,
    det(times(A, B)) + det(times(B, A)),

    gcd(gcd(75, 105), 120),
    ints(2, 99).filter((n) => [2, 3, 5, 7].every((d) => n % d)).length,
    Number((parseInt('234', 6) + parseInt('234', 8)).toString(5)),

    6 / 3,
    ({ s }) => 0.3 * s * Math.sin(Math.PI / 3) + 0.7 * s * Math.sin(Math.PI / 3),
    ({ x }) => 1 + (x - 1) * (1 + x), // the height of line BF, from (0, 1) through (1, x), at G

    ({ a, b }) => at(b, at(b, a)),
    solve([[1, 0], [4, -1]], [11, 0])[1],
    sum(ints(10, 99).filter((n) => Math.floor(n / 10) * (n % 10) === Math.floor(n / 10) + (n % 10))),
    (36 * (36 / 40) * 4) / 6,
    ints(-99, 99).find((x) => det([[4, x], [2, 3 * x]]) === det([[3, 4, -1], [0, 8, x], [7, 1, 2]]) + 1),
    ints(1, 999).find((cents) => 2000 + 4 * cents < 1500 + 5.4 * cents) / 100,
    sum(ints(1, 99).map((a) => ints(1, 100 - a).filter((b) => Math.abs((a + 1 / b) / (1 / a + b) - 13) < 1e-9).length)),
    sum(ints(1, 8).map((x) => x * -1 - (x + 1 - x * x))),
    ints(1, 999).find((n) => factors(n) > 13),
  ]);
});

test('the October 2025 answers match the problems', () => {
  const star = (x, y) => 4 * x ** y - 3 * x * y - 2 * y ** x;
  const team = (a, b) => (3 * a * a - b ** 3) / (b * b - a ** 3);
  const m = ints(-9, 9).find((y) => y && Math.abs((-2 / 3) * (3 / 2) ** -2 - (y / 2) ** -3) < 1e-9);
  const small = ints(-99, 99).filter((x) => Math.abs(2 * x - 7) < 10);
  const [x, y, z] = solve([[2, 1, 0], [0, 5, 1], [7, 0, -3]], [3, 67, -18]);
  const ending = (p, q) => ints(1, q).reduce((n) => (n * p) % 10, 1);
  checkPaper('2025-10', [
    star(star(3, 2), 3),
    1 / ((3 / 2) ** -3 + 4 / 9) + 1 / 8,
    8 * m - 4 * m * m + 10 * m ** 3,

    small[0] * small.at(-1),
    (n) => below(16 / 81, (n - 1) ** 4),
    (v) => below(0, Math.abs((2 * v - 1) * (v + 4))) && atMost(v / (v + 4), 5 / (2 * v - 1)),

    solve([[2, -5], [3, 4]], [-33, 8]),
    z - y - x,
    ints(-99, 99).filter((v) => det([[v, -2, 3], [1, 4, v], [-5, -3, v]]) === det([[13 * v, 9], [-8, 2]])).reverse(),

    sum(primes.filter((p) => p < 100 && p % 10 === 9)),
    (parseInt('2344', 5) + parseInt('1432', 5)) % 0b1001,
    (ending(87, 39) + ending(83, 78)) % 10,

    (24 * (5 + 11)) / 15,
    (11 * ((6 * 27) / 9)) / 6 - 11 - 18,
    10 * (12 / 10) ** 3,

    team(team(-1, 2), -3),
    (18 + 24 + 30) * (24 / 18) * (30 / 24),
    Math.min(...ints(1, 5).flatMap((h) => ints(1, 5).map((t) => [h, t, 7 - h - t]))
      .filter((v) => v[2] > 0 && new Set(v).size === 3).map(([h, t, u]) => 49 * h + 7 * t + u)),
    ints(-99, 99).filter((v) => det([[3 * v, 4, -2 * v], [-2, v, -4], [1, 2, -1]]) === 63).reverse(),
    (v) => atMost(Math.abs(3 * v + 5), Math.abs(4 * v - 8)),
    (0.5 * 12 * 12 * Math.sin((2 * Math.PI) / 3)) / (12 * Math.sin(Math.PI / 3)),
    ints(-50, 50).flatMap((a) => ints(-50, 50).map((b) => [a, b]))
      .filter(([a, b]) => det([[a, 2, 1], [-2, 4, -1], [b, 2, 4]]) === det([[-1, b], [15, a]])
        && det([[-8, -4], [a, b]]) - 2.5 * det([[b, a], [6, -2]]) === -72).map(([a, b]) => a * b),
    sum(ints(1, 100).filter((n) => ints(2, 10).every((d) => n % d))),
    (v) => below(0, Math.abs((2 * v - 5) * (3 * v + 7))) && atMost(3 / (2 * v - 5), Math.abs(5 / (3 * v + 7))),
  ]);
});

test('the November 2021 answers match the problems', () => {
  const small = ints(1, 41).flatMap((b) => ints(1, 41).filter((c) => 42 + b + c === (42 * 8) / 3).map((c) => Math.min(b, c)));
  const A = (3 * 7 - 4) / (4 - 3);
  const B = (94 * 7 - 97) / (97 - 94);
  const felix = ints(1, 999).find((n) => nearly(5 * n + 2 * n - 6, 5 * n + (5 / 7) * n + n + 6));
  const last = new Date(2021, 10, 8);
  for (let worn = 1; worn < 5 * 3 * 2;) { last.setDate(last.getDate() + 1); if (last.getDay() % 6) worn += 1; }
  const f = (x) => x ** 4 - 12 * x ** 3 + 52 * x * x - 96 * x + 68;
  const P = (k, x) => -3 * x ** 4 - 2 * x ** 3 + k * x * x + 5 * x + 4;
  const g = (x) => Math.sqrt(Math.max(0, 8 * x - x * x)) - Math.sqrt(Math.max(0, 14 * x - x * x - 48));
  const [a, x] = [2, 3]; // a third of the 2 by 3 sheet is 1 by 2
  checkPaper('2021-11', [
    Math.min(...small), B / A, (5 * felix) / 3,
    1 + (92 - 1) / 49, (2000 / 0.008 + 1800 / 0.012) / 1000,
    sum(ints(0, 7).flatMap((i) => [15, 16, 18].map((n) => n + 17 * i))),
    new Set(ints(0, 6 ** 5 - 1).map((n) => sum([0, 1, 2, 3, 4].map((i) => 1 + (Math.floor(n / 6 ** i) % 6))))).size,
    last.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }),
    ints(2, 99).find((n) => choose(n, 2) * 2 ** (n - 2) * 25 > 1000),
    3 - 7 - 4,
    new Set(ints(-48, 48).filter((r) => r && 48 % r === 0 && r !== -48 / r).map((r) => r - 48 / r)).size,
    ints(-1000, 1000).filter((n) => f(n / 10) < 4 - 1e-6).length,
    (7 * 3) / 2, ({ x: width }) => (a / x) * width * width,
    // The corners D (0, 1), M (1, 1/2) and N (1/3, 0) in a 1 by 1 rectangle.
    48 * 0.5 * Math.abs(det([[1, -1 / 2], [1 / 3, -1]])),

    ints(1000, 9999).filter((n) => String(n) === [...String(n)].reverse().join('')).length,
    (1330 - 550) / 60, Math.sqrt(64 / 4) * Math.cbrt(27 / 8),
    ints(1, 99).find((k) => nearly(choose(9, 3) * k ** 3 * (1 / 4) ** 6, 84)),
    P(ints(-99, 99).find((k) => P(k, 2) === -26), -3),
    Math.round((Math.PI * 50 ** 2 * 400) / 1000), sum(ints(0, 6).map((i) => 270 * (2 / 3) ** i)),
    Math.max(...ints(6000, 8000).map((n) => g(n / 1000))), (1 / 0.5 ** 3) / (1 / (1 - 0.5 ** 3)),
  ]);
});

test('the November 2022 answers match the problems', () => {
  const sums = (list) => list.reduce((set, n) => new Set([...set].flatMap((m) => [m, m + n])), new Set([0]));
  const darts = [0, 3, 7, 10];
  // (4x - 1)³ less 4x + 3 times (4x - 3)², in coefficients
  const cube = multiply([-1, 4], [-1, 4], [-1, 4]);
  const taken = multiply([3, 4], [-3, 4], [-3, 4]);
  const third = 1024 ** (1 / 5);
  const side = Math.sqrt((32 * Math.sqrt(3)) / 8 / (Math.sqrt(3) / 4));
  assert.ok(cube.every((n, i) => i < 2 || n === taken[i]));
  checkPaper('2022-11', [
    ((1 / 5) * (5 / 4)) / (2 / 3), (56 / 2) * 5, 2 * (27 / 8) * (16 / 9) * (10 / 6),
    [47 - 23, 47 - 46], sum(ints(1, 1000)), third * (third / 3) ** 2,
    product(ints(7, 10)),
    sum(ints(0, 6).filter((n) => 2 * n - (6 - n) === 6).map((n) => choose(6, n) * 2 ** n * (-1) ** (6 - n))),
    new Set(darts.flatMap((a) => darts.flatMap((b) => darts.map((c) => a + b + c)))).size,
    (7 - 1 - 8) - (3 - 2 + 1), (c) => below(18 * 18 - 12 * c, 0),
    ({ x }) => (cube[1] - taken[1]) * x + cube[0] - taken[0],
    (4 / 3) * Math.PI * (10 / (2 * Math.PI)) ** 3, 3 * side * 8 + (2 * 32 * Math.sqrt(3)) / 8,
    zero((s) => (Math.PI / 2 - 1) * s * s - (32 * Math.PI - 64), 0, 99),

    12 + (3 * (47 - 12)) / 5, 0.5 * 7 * 3,
    sum(ints(0, 10).filter((n) => 2 * n - 3 * (10 - n) === 0).map((n) => choose(10, n) * (-2) ** (10 - n))),
    Math.sqrt(20 * 11),
    Math.max(...ints(1, 200).filter((n) => !ints(0, 40).some((k) => n - 8 * k >= 0 && (n - 8 * k) % 5 === 0))),
    sum([2 * 6, 2 * 18, 6 * 18]), // from the roots 2, 6 and 18, checked below
    ints(1, 148).filter((n) => n >= 4 && n % 5 === 4 && !(n >= 5 && n % 3 === 2)).length,
    ints(1, 6).reduce((n) => n + 3 * n, 1), sums([4, 4, 6, 6, 6, 8, 8, 8]).size,
  ]);
  assert.deepEqual([2 + 6 + 18, 2 * 6 * 18, 18 / 6], [26, 216, 6 / 2]);
});

test('the November 2023 answers match the problems', () => {
  const cubic = (x) => 3 * x ** 3 - 3 * x * x - 4 * x + 2;
  const [a, b, c] = solve([1, 2, -1].map((x) => [x * x, x, 1]), [1, 2, -1].map(cubic));
  const middle = ints(1, 99).find((x) => 2 * (x + 152) === 2 * x - 10 + 6 * x + 20);
  const h = (75 * 3) / 100;
  const students = ints(1, 99).find((n) => choose(n, 2) >= 190);
  const term = (k, { x, y }) => choose(8, k - 1) * (2 * x) ** (9 - k) * (-4 * y) ** (k - 1);
  // Third side lengths that give the trapezoid an area of 18: [leg, short base, long base].
  const area = ([leg, p, q]) => (leg > (q - p) / 2 ? ((p + q) / 2) * Math.sqrt(leg * leg - ((q - p) / 2) ** 2) : 0);
  checkPaper('2023-11', [
    (105 * 10) / 21, (56 / 42) * (42 + 66 + 90), 56000 * 0.9 * 0.8 * 1.08,
    71 + 7 * 12, 31 + (5 * (31 - 201)) / 10,
    ints(-9, 9).filter((r) => 108 * r ** 4 === 8748).reverse().map((r) => 108 / r + 108 / r ** 2 + 108 / r ** 3),
    product(ints(1, 5)), product(ints(1, 8)) / (6 * 2 * 2), (v) => term(3, v) / term(6, v),
    2 * -4 + 3 * -3 - 5 * 2, sum(ints(0, 5).map((k) => choose(5, k))), 2 * a + 3 * b + 4 * c,
    Math.sqrt(18 * 8 * 5 * 5), 40 * (middle + 152), Math.PI * 10 * (Math.hypot(10, h) + 10),

    7 + 2022 * 4, 4 * choose(5, 2) * choose(12, 5),
    [[2, 5, 10], [5, 2, 10], [10, 2, 5]].find((t) => nearly(area(t), 18))[0],
    ints(1, 2000).find((n) => (n * (n + 1)) / 2 >= 1e6), Math.sqrt(82 ** 2 - 18 ** 2) - 2268 / 42,
    300 * (31 / 6) * (1 + 1 + 0.5 + 1 + 1 + 1.5),
    Math.max(...ints(-99, 99).filter((k) => 9 + 16 === 1 - 8 * k * (1 - k) - 136)),
    sum(multiply([3, 2], [-4, 1], [-1, 3], [2, 1], [-1, 2])), choose(students, 3) / 190,
  ]);
});

test('the November 2024 answers match the problems', () => {
  const roots = ints(-200, 200).map((n) => n / 2).filter((x) => 2 * x ** 4 - 17 * x ** 3 + 25 * x * x + 74 * x - 120 === 0);
  const layers = ints(1, 99).find((k) => sum(ints(0, k - 1).map((i) => 8 + i)) === 8 * k + 15);
  const term = (k, a) => choose(8, k - 1) * a ** (9 - k) * 2 ** (k - 1);
  const counts = ints(1, 99).filter((n) => sum(ints(0, n - 1).map((i) => 76 - 4 * i)) === 448);
  const shade = ints(0, 99).flatMap((r) => ints(0, 99).map((c) => (Math.max(r, c) % 2 ? 1 : -1)));
  const edge = 20 / Math.sqrt(3);
  const quadratics = ints(-20, 20).flatMap((p) => [-7, -1, 1, 7].map((q) => [[q, p, 1], [-7 / q, 11 - p, 1]]))
    .find(([p, q]) => String(multiply(p, q)) === String([-7, 53, 30, 11, 1]));
  checkPaper('2024-11', [
    1600 / (2 / 3) ** 4, sum(ints(1, 5).map((n) => 4 ** -n)), 100 * (1.5 / 1.25 - 1),
    sum(ints(1, 999).filter((n) => n % 2)), 40 / (1 - 16 / 40), 8 * layers + 15,
    8 * 7 * 6, choose(18, 5), ({ a }) => term(3, a) / term(6, a),
    -9 + 5 ** 2, sum(multiply([2, 1], [-5, 1], [-7, -1, 1])), sum(roots.slice(-2)),
    (50 * Math.sqrt(13 ** 2 - 5 ** 2)) / 3, 8 + 15 + (8 * 15) / 17, (Math.PI * ((7 * 24) / 25) ** 2 * 25) / 3,

    Math.sqrt(35 ** 2 - 15 ** 2) - 8 / (15 / 35), (Math.PI * (15 ** 2 - 10 ** 2) * 10) / 3, ({ n }) => n,
    counts[1] - counts[0], sum(shade), ({ x }) => 1 + x * x + x ** 4,
    ints(100, 999).filter((n) => [...String(n)].filter((d) => d % 2 === 0).length % 2).length,
    2 * zero((r) => (4 / 3) * Math.PI * r ** 3 - (edge ** 3 - Math.PI * (edge / 2) ** 2 * edge), 0, 20), sum(quadratics.flat()),
  ]);
  assert.deepEqual([-9, 0, 5].map((x) => x ** 3 + 4 * x * x - 45 * x), [0, 0, 0]);
});

test('the November 2025 answers match the problems', () => {
  const k = ((10 / 3) * 6 ** 3) / (3 * 16);
  const f = (x) => 8 * x ** 5 + 6 * x ** 4 - 37 * x ** 3 - 36 * x * x + 29 * x + 30;
  const sides = ints(0, 6).map((i) => 2.1 + (i * (12.3 - 2.1)) / 6);
  // The cone's volume above a height from the tip, as a part of the whole.
  const height = (part) => zero((h) => (h / 12) ** 3 - part, 0, 12);
  const base = ints(2, 36).find((n) => (2025).toString(n).length === 6);
  const last = (2 * 2025) / 25 - 20;
  checkPaper('2025-11', [
    (405 / 9) * 2, 750 - 1000 * (5 / 8), (k * 15 ** 2) / ((10 / 9) * 27),
    (267 - 3) / 24 + 1, [1.5, -1.5].map((r) => 8 * r ** 5), [0.75, -0.75].map((r) => 36 / r ** 2 / (1 - r)),
    choose(10, 5), choose(5, 2) * 27 * 4 + choose(5, 1) * 81 * -2, product(ints(1, 7)) / 12,
    ints(-99, 99).filter((x) => x ** 3 + 5 * x * x - 6 * x === 0), ints(-99, 99).find((v) => -1 - 5 - v + 8 === 0),
    ints(-99, 99).filter((x) => f(x) === 0),
    (4 * 5) / (25 * 2), ((5 / 6) * 0.75 * 4.5 ** 2 * 24) / ((1.5 ** 2 * 3) / 3), sides[4] ** 2 - sides[3] ** 2,

    4 * Math.sqrt(Math.PI * 50 ** 2), multiply([-2, 1], [3, 1], [2, 1], [-3, 1])[2], 208 + (22 * (292 - 208)) / 4,
    2 ** 12 - 2 ** 8, 2025 / 25 + last, Number(parseInt('11111101001', 2).toString(base)),
    24 + 2 * 24 * (0.75 + 0.75 ** 2 + 0.75 ** 3), height(2 / 3) - height(1 / 3),
    (216 / 18) * (1 + Math.cbrt(5832 / 216)),
  ]);
});

test('the December 2021 answers match the problems', () => {
  const die = [1, 1, 1, 2, 2, 2, 3, 4, 5, 6];
  const five = groups(['D', 'D', 'D', 'D', 'R', 'R', 'R', 'R', 'R', 'I', 'I', 'I'], 5);
  const long = ints(5, 20).flatMap((b) => ints(1, 30).filter((c) => c < b + 4 && c > b - 4));
  const spread = ints(5, 20).map((b) => ints(1, 30).filter((c) => c < b + 4 && c > b - 4)).map((c) => Math.max(...c) - Math.min(...c));
  assert.ok(long.length);
  // Every way for five counts to add to 65 with mode 9 and range 14.
  const most = new Set();
  for (let a = 0; a <= 9; a += 1) for (let b = a; b <= 23; b += 1) for (let c = b; c <= 23; c += 1) {
    const e = a + 14;
    const d = 65 - a - b - c - e;
    if (d < c || d > e) continue;
    const all = [a, b, c, d, e];
    const times9 = all.filter((n) => n === 9).length;
    if (times9 > 1 && all.every((n) => n === 9 || all.filter((m) => m === n).length < times9)) most.add(e);
  }
  const pegs = ints(0, 15).map((i) => [i % 4, Math.floor(i / 4)]);
  const threes = groups(pegs, 3);
  const zeros = (n) => sum(ints(1, n).map((k) => { let c = 0; while (k % 5 === 0) { k /= 5; c += 1; } return c; }));
  const sign = [3, 5, 8].map(Math.sqrt);
  const [p, q, r, s] = [5, 3, 0, -2];
  assert.ok(nearly(30 / sum(sign), p * sign[0] + q * sign[1] + r * sign[2] + s * Math.sqrt(30)));
  const a = [0.5, Math.sqrt(3) / 2];
  assert.ok(nearly(cDivide([1, 0], a)[1], -a[1]));
  const gap = cAdd(a, [-1, 0], a); // a - (1 - a)
  checkPaper('2021-12', [
    (5 * 6 * 4) / (15 * 14 * 13), five.filter((g) => g.filter((x) => x === 'D').length === 2 && g.filter((x) => x === 'R').length === 2).length / five.length,
    die.flatMap((x) => die.filter((y) => x + y === 7)).length / 100,
    (27 ** 2 * 8 ** 2 * 125 ** 4) ** (1 / 6) / (25 ** 4 * 16 ** 2 * 81 ** 4) ** (1 / 8),
    ints(-20, 20).filter((x) => 2 * x * x - 9 * x + 4 === 0 && x * x - x - 12 === 0), p + q + r + s,
    180 - 360 / (45 / 9), Math.max(...spread), diagonals(Math.round(360 / (180 - 167 - 1 / 7)) + 6),
    cTimes([3, 3], [1, -1])[0], cDivide([0, -6], cAdd(cDivide([1, 0], [4, 3]), cDivide([-1, 0], [4, -3])))[0], cTimes(gap, gap)[0],
    85 * 1.2 * 0.85, Math.round(((5280 * 12 - 63240) / 63240) * 10000) / 100, sum([...most]),

    100 * (1 - 64 / 256), 90 - ints(1, 89).find((R) => 180 - (90 - R) === 4 * R), (7 ** 3 - 3 ** 5) ** -0.5,
    2 * Math.hypot(15, 20) + 2 * Math.hypot(48, 20), sum(ints(10, 99).filter((n) => n % 10 && Number([...String(n)].reverse().join('')) === 1.75 * n)),
    Math.max(...ints(16, 99).filter((n) => (16 * 15) / (n * (n - 1)) > 0.5)),
    threes.filter(([u, v, w]) => det([[v[0] - u[0], v[1] - u[1]], [w[0] - u[0], w[1] - u[1]]]) !== 0).length / threes.length,
    Math.round((6 * (Math.sqrt(3) / 4) * 144) ** 2 / 6 ** 4) / 6, ints(1, 100).filter((n) => zeros(n) >= 7).length / 100,
  ]);
});

test('the December 2022 answers match the problems', () => {
  const four = ints(0, 255).map((n) => [0, 1, 2, 3].map((i) => Math.floor(n / 4 ** i) % 4));
  const ranked = { A: 0.4 ** -2, B: Math.sqrt(289) - Math.sqrt(121), C: (6 / 11) ** -3, D: 1297 ** 0.25, E: (343 / (16 * Math.sqrt(2))) ** (2 / 3) };
  // The notched octagon: a diagonal counts if its points, apart from its ends, are all strictly inside.
  const corner = (i) => [Math.cos(((-112.5 - 45 * i) * Math.PI) / 180), Math.sin(((-112.5 - 45 * i) * Math.PI) / 180)];
  const shape = [...ints(0, 7).map(corner), [0, 0]];
  const edges = shape.map((v, i) => [v, shape[(i + 1) % 9]]);
  const away = ([x, y], [[a, b], [c, d]]) => {
    const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
    return Math.hypot(x - a - t * (c - a), y - b - t * (d - b));
  };
  const inside = ([x, y]) => edges.filter(([[a, b], [c, d]]) => (b > y) !== (d > y) && x < a + ((y - b) * (c - a)) / (d - b)).length % 2 === 1;
  const clear = groups(ints(0, 8), 2).filter(([i, j]) => j - i > 1 && j - i < 8 && ints(1, 199).every((k) => {
    const at = [0, 1].map((n) => shape[i][n] + ((shape[j][n] - shape[i][n]) * k) / 200);
    return inside(at) && edges.every((edge) => away(at, edge) > 1e-9);
  }));
  const P = ints(4, 99).find((n) => diagonals(n) === 1080);
  const roots = [[2, -3], [2, 3], [1, 1], [1, -1], [5, 0]];
  for (const x of [[0, 5], [0, -1]]) assert.deepEqual(cAdd(cTimes(x, x), cTimes([0, -4], x), [5, 0]).map(Math.abs), [0, 0]);
  const [x, y] = solve([[2, 2], [3, -3]], [3, 2]);
  checkPaper('2022-12', [
    ints(0, 7).filter((n) => (n & 1) + ((n >> 1) & 1) + (n >> 2) === 1).length / 8,
    5 * 0.6 ** 4 * 0.4 + 0.6 ** 5, four.filter((list) => new Set(list).size === 2 && list.filter((n) => n === list[0]).length === 2).length / 256,
    2 ** ints(1, 99).find((B) => nearly(2 * Math.sqrt(B), Math.sqrt(Math.sqrt(37 ** 2 - 35 ** 2)))),
    Math.max(...ints(1, 40).filter((n) => nearly((64 * 27 * 216) ** (1 / n), Math.round((64 * 27 * 216) ** (1 / n))))),
    Object.keys(ranked).sort((a, b) => ranked[a] - ranked[b]).join(''),
    180 - (180 - 50 - 70), clear.length, 180 - 720 / P,
    [cDivide([1, -1], [1, 1])], [[0, 5], [0, -1]], -cAdd(...roots)[0],
    1024 * 1.125 ** 3, (0.8 * 700) / 143, 100 * ((79.5 * 12 - 684) / 3 / (684 / 9) - 1),

    100 * (1.2 / 0.8 - 1), sum(ints(10, 99).filter((n) => n % 10 && Number([...String(n)].reverse().join('')) === 1.75 * n)),
    100 * (1 - 1.1 * 1.2 * 0.75), (10 * x) / y, choose(13, 3) / choose(52, 3), ints(1, 999).find((n) => nearly(n / 5 + 3, n / 4)),
    ints(-20, 20).filter((n) => 2 * n * n - 9 * n + 4 === 0 && n * n - n - 12 === 0), 180 * (2 * (360 / 4) + 1 - 2),
    sum(ints(0, 99).map((k) => (2 * k + 1) ** 2 * (-1) ** k)),
  ]);
});

test('the December 2023 answers match the problems', () => {
  const marbles = [4, 3, 5, 6].flatMap((n, color) => Array(n).fill(color));
  const same = groups(marbles, 2);
  const z = [4, -3];
  const other = [-3, -2];
  const quartic = [4, 2, 6, -7, -5];
  const imaginary = [[-0.5, 1.5], [-0.5, -1.5]];
  for (const root of [[1, 0], [-0.5, 0], ...imaginary]) assert.deepEqual(cAt(quartic, root).map(Math.abs), [0, 0]);
  const chords = groups(ints(0, 19), 2).filter(([i, j]) => j - i > 1 && j - i < 19);
  // Picking at random from the places that still fit the plan: Asian, fast food, fancy, coffee.
  const have = [3, 2, 3, 3];
  const left = [2, 1, 2, 3];
  let chance = 1;
  for (const kind of [0, 0, 1, 2, 2, 3, 3, 3]) {
    chance *= have[kind] / sum(have.filter((_, i) => left[i]));
    have[kind] -= 1;
    left[kind] -= 1;
  }
  checkPaper('2023-12', [
    [2, 3, 5, 6, 8, 10, 11, 12, 14, 18, 20].filter((n) => n % 3 === 0).length / 11, same.filter(([a, b]) => a === b).length / same.length,
    128 * 1.5 ** 3 * 0.5 ** 3,
    3 * (1 + 3) + 3 * (4 - 7), ((2 ** 3 + 1) ** 1.5 + (27 ** (1 / 3) - 6) ** 2) ** 0.5,
    zero((x) => (12 * x + 1) * Math.log(5) - 2 * x * Math.log(3) - 2 * x * Math.log(15 / 9), -5, 5),
    (ints(6, 99).find((x) => 2 * x + 50 + x - 5 === 180) - 5 - 4) / 3, ints(1, 99).find((x) => 2 * x + 25 + 40 === x + 70),
    Math.max(...groups(ints(3, 99), 2).find(([n, m]) => nearly(360 / n - 360 / m, 20) && nearly(360 / n, 3 * (360 / m)))),
    sum(cTimes([3, -1], [2, 9])), [cAdd(cTimes(z, conjugate(z)), cTimes([-1, 0], z, z))], -2 * -3 * cTimes([-3, 2], other)[0],
    5 / 0.2, 500 * 0.7 * 0.3 * 0.4, sum(ints(0, 20).map((i) => 2 * (210 + i) + 1)),

    360 / (5 / 3), diagonals(23) - 23, sum(cTimes(...Array(8).fill([1, 1]))), ({ p }) => 100 / (1 - p / 100) - 100,
    ({ x }) => -x + 2 * 2 * x * x - 21 * x - 2, sum(imaginary.map(([re]) => re)) - (1 - 0.5), chance,
    groups(chords, 2).filter(([a, b]) => a.some((n) => b.includes(n))).length / choose(chords.length, 2),
    ints(3, 99).find((n) => (n * (159 + 177)) / 2 === 180 * (n - 2)),
  ]);
});

test('the December 2024 answers match the problems', () => {
  const digits = [1, 2, 3, 4, 5, 7, 9];
  const numbers = digits.flatMap((a) => digits.flatMap((b) => digits.map((c) => [a, b, c]))).filter((n) => new Set(n).size === 3);
  const power = (n, p) => { let c = 0; while (n % p === 0) { n /= p; c += 1; } return c; };
  const ab = [2, 3].map((p) => 16 * power(4, p) + 12 * power(6, p) + 8 * power(12, p) - 6 * power(18, p) - 4 * power(24, p));
  const root = [-3.5, Math.sqrt(11) / 2];
  assert.ok(cAt([1, 9, 29, 30], root).every((n) => nearly(n, 0)));
  const A = [2, 4];
  const ratio = cDivide(cAdd(cTimes([3, 2], A), cTimes([-4, 0], conjugate(A))), cTimes([2, -3], A, conjugate(A)));
  const c = ints(1, 999).find((n) => ratio.every((part) => nearly(part * n, Math.round(part * n))));
  const n = ints(3, 99).find((k) => nearly(360 / k - 360 / (k + 1), 4));
  const disc = 7 ** 2 - 4 * 5 * 8;
  // The places for the blocks in a row of 6: 0 and 1 are the two groups, and the rest are roaches.
  const rows = groups(ints(0, 5), 2);
  const together = rows.filter((pair) => { const r = ints(0, 5).filter((i) => !pair.includes(i)); return r[3] - r[0] === 3; });
  checkPaper('2024-12', [
    primesTo(20).length / 20, numbers.filter((d) => d[2] % 2 === 0).length / numbers.length, (choose(5, 2) * choose(9, 4)) / choose(16, 6),
    (12 + 18) / (5 + 13), sum(ab), zero((y) => 26 + 3 * y - Math.sqrt((10 + 3 * y) * (10 + 5 * y)), 0, 99),
    ints(3, 99).find((k) => diagonals(k) === 5 * k), 100 / 4 + 80, diagonals(n + 1) - diagonals(n),
    cTimes([4, 8], [4, -8])[0] + cTimes([8, -4], [8, 4])[0], [root, conjugate(root)], Math.round((ratio[0] + ratio[1] + 1) * c),
    80 * 0.8 * 1.2, ints(6, 99).find((x) => 3 * x * x + 2 * x + 5 === 125), 100 * (1.3 / 0.7 - 1),

    product(cAdd(cTimes([4, 3], [4, 3]), [4, -3], [10, 0])), 32 ** (4 * ints(-9, 9).find((x) => 6 * (3 * x - 4) === 4 * (5 * x - 7)) - 5), -7 - disc + 10,
    360 / (0.024 * (360 / 80 / 0.06)), 180 - (90 - ints(1, 89).find((x) => nearly(2 * (90 - (180 - x) / 3), 6 + 90 - x + 180 - x))),
    new Set(ints(1, 199).flatMap((a) => ints(1, 199 - a).filter((b) => nearly((a + 1 / b) / (1 / a + b), 7)).map((b) => a + b))).size,
    choose(52, 5) / 4, Math.hypot(8, 15) + Math.hypot(8, 15 + Math.sqrt(11 ** 2 - 8 ** 2)), together.length / rows.length,
  ]);
});

test('the December 2025 answers match the problems', () => {
  const pairs = groups([1, 2, 4, 8], 2);
  const two = primesTo(99).filter((p) => p > 9);
  const good = two.filter((p) => [...String(p)].every((d) => '2357'.includes(d)));
  const sums = [2, 3, 5, 7].flatMap((a) => [3, 5, 7, 11].map((b) => a + b));
  const allie = sums.filter((n) => primes.includes(n)).length / 16;
  const bobbie = sums.filter((n) => [4, 9, 16, 8].includes(n)).length / 16;
  const f = (x) => 4 * Math.abs(x) ** 0.8 - 5 * Math.abs(x) ** 0.4 + 1;
  const root = [-1 / 3, Math.sqrt(14) / 3];
  assert.ok(cAt([3, 11, 11, 15], root).every((n) => nearly(n, 0)));
  const born = ints(1, 60).map((n) => n * n - n).find((year) => year > 1900 && year <= 2000);
  const dice = ints(1, 6).flatMap((a) => ints(1, 6).flatMap((b) => ints(1, 6).map((c) => [a, b, c])));
  // Each 3-4-5 triangle with a side from the origin up the y-axis: the third vertex from its two distances.
  const spots = new Set(['0,0']);
  for (const [up, near, far] of [[3, 4, 5], [3, 5, 4], [4, 3, 5], [4, 5, 3], [5, 3, 4], [5, 4, 3]]) {
    const y = (near ** 2 - far ** 2 + up ** 2) / (2 * up);
    const x = Math.sqrt(near ** 2 - y ** 2);
    for (const spot of [[0, up], [x, y], [-x, y]]) spots.add(spot.map((n) => Number(n.toFixed(6))).join(','));
  }
  const outside = [...spots].filter((spot) => Math.hypot(...spot.split(',').map(Number)) > 4 + 1e-4);
  const ring = ints(0, 3).map((i) => [1, 0].map((k) => (8 / Math.sin(Math.PI / 12)) * (k ? Math.cos : Math.sin)((i * Math.PI) / 6)));
  const area = Math.abs(sum(ring.map((p, i) => det([p, ring[(i + 1) % 4]])))) / 2;
  const answers = [[1, 7], [1, -3], [4, 2], [-2, 2]];
  for (const x of answers) {
    const u = cAdd(x, [-1, -2]);
    assert.ok(cAdd(cTimes(u, u, u, u), [-225, 0], cTimes([16, 0], u, u)).every((n) => nearly(n, 0)));
  }
  const AB = groups(ints(1, 30), 2).find(([b, a]) => nearly(Math.sqrt(a) - Math.sqrt(b), Math.sqrt(12 - 4 * Math.sqrt(5))));
  checkPaper('2025-12', [
    pairs.filter((p) => sum(p) % 3 === 0).length / pairs.length, two.length - good.length, (1 - allie) * (1 - bobbie) * allie,
    ints(-99, 99).find((x) => x - 1 === 3 * (2 * x + 3)), zero((x) => Math.sqrt(x + 8) + Math.sqrt(x - 32) - 20, 32, 999),
    [1, -1, zero(f, 1e-9, 0.5), -zero(f, 1e-9, 0.5)],
    3 * 180, (360 / (12 / 7)) * (7 / 3), 2 * 6 * (10 / 16),
    ints(-99, 99).filter((x) => x * x + 1 === 10).reverse(), [cAdd(cDivide([5, 2], [2, -1]), cTimes([-1, 0], cDivide([1, -1], [3, 4])))], [root, conjugate(root)],
    10000 * 1.1 ** 2 * 0.9 ** 2, ints(100, 999).filter((n) => String(n)[0] === String(n)[2]).length / 9, 2000 - born,

    primesTo(50).length / 50, sum(cTimes([2, 1], [3, -1], [5, 2])), (3 * 3) / 36, dice.filter((d) => sum(d) === 6).length / 216,
    ({ n }) => (4 * 2 * (4 * n + 2)) / 2, outside.length / spots.size, area, answers, AB[1] - AB[0],
  ]);
  assert.equal(good.length, 4);
});

test('the February 2022 answers match the problems', () => {
  const hours = zero((t) => 44 * (t - 1 / 60) - 40 * (t + 1 / 60), 0, 5);
  const crossing = meet(through([2, 3], [8, 5]), [-3, 9 + 3 * -2]);
  const f = quadratic([0, 1, 2].map((x) => [2 * x + 5, 8 * x * x + 34 * x + 37]));
  const c = f(0);
  const a = (f(1) + f(-1)) / 2 - c;
  const shop = ints(0, 76).find((bikes) => 2 * bikes + 3 * (76 - bikes) === 169);
  const logs = [7 / 3 / 2, 7 / 4 / 2, 8 / 5 / 3, 5 / 6 / 3];
  assert.ok([[4, 128, 3], [9, 2187, 4], [8, 256, 5], [27, 243, 6]].every(([base, n, root], i) => nearly(Math.log(n) / root / Math.log(base), logs[i])));
  const top = Math.round((logs[0] - logs[1] + logs[2] - logs[3]) * 360);
  checkPaper('2022-02', [
    ({ w, n }) => zero((L) => 2 * L + 2 * w - L * n, -999, 999),
    ({ a: A, c: C, m, p, t }) => { const g = (r) => p + (A * r) / t - (C * r - m) / A; return -g(0) / (g(1) - g(0)); },
    Math.round(40 * (hours + 1 / 60) * 3) + 3,
    4 ** 3 / 2 ** 4 + 3 ** 2, ((1024 * 729) / 36) ** (1 / 4), 2 ** 4 * 7 ** 0,
    [0, 7 - (3 / 5) * 5], 2 * 2 - 5 + 2 * 5 - 7, 10 * sum(crossing),
    -3, 2 ** 3 + 2 ** 2 - 2 - 1, a * (f(1) - a - c) * c,
    Math.round(24 / tan(17, 40)), Math.round(10 * (5 + 50 * (tan(52, 35) - tan(40, 12)))) / 10,
    Math.hypot(150 / 6 - 15, 120 / 6 - 12, 3000 / 5280),

    Math.floor(Math.log2(700)), fourth([[7, 6], [9, 1], [1, 2]]).find((p) => p.every((n) => n > 0)),
    zero((x) => Math.log(x + 2) / Math.log(x) - 2, 1.1, 9), shop - (76 - shop), Math.round(20 * asin(5 / 11)) / 10,
    121.5 / (1.5 * 0.5) ** 5, ints(1, 99).filter((x) => (13 * x - 6) % 7 === 0 && (13 * x - 6) / 7 < 100).length, top - 360,
    perimeter(fourth([[-2, 5], [8, 7], [-7, -4]])),
  ]);
  assert.equal(gcd(top, 360), 1);
});

test('the February 2023 answers match the problems', () => {
  const [A, B, C] = [[-9, 10], [1, 0], [5, 4]];
  const spots = ints(-40, 40).flatMap((x) => ints(-40, 40).map((y) => [x, y])).filter((P) => String(P) !== String(C)
    && [[distance(A, C), distance(B, C)], [distance(B, C), distance(A, C)]].some(([p, q]) => nearly(distance(A, P), p) && nearly(distance(B, P), q)));
  const odds = ints(0, 999).map((n) => 2 * n + 1);
  const [R, S] = [asin(3 / 5), asin(15 / 17)];
  const areaOf = (third) => (third / 2) * Math.sqrt(64 - (third / 2) ** 2) - 10;
  const far = (125 * tan(0.5)) / (tan(1) - tan(0.5));
  let f = 3;
  for (let n = 1; n < 17; n += 1) f = 2 * f + 1;
  checkPaper('2023-02', [
    ({ a, b }) => (27 * a ** 3 * b ** 2) / b / a, ({ p, i }) => p / i / i, sum(ints(4, 10).map((n) => n ** 3)),
    Math.log(4) / Math.log(8), ints(1, 999).filter((x) => x > 64 && x < 512).length, 81 ** ((3 * Math.log(10)) / Math.log(27)),
    5 + (5 / 3) * 9, 0.5 * Math.abs(det([[4, 2], [1, 2]])), sum(spots.map((P) => P[0])),
    9 / (5 + 1), [-1, -2, -1.5], product([...String(f)].map(Number)),
    tan(90 - asin(5 / 13)), sin(acos((12.5 ** 2 + 12.5 ** 2 - 49) / (2 * 12.5 ** 2))), far * tan(1),

    ({ y, z }) => (4 * y * z) / (3 * z - 5 * y), new Set(ints(-40, 40).filter((n) => n && 40 % n === 0).map((n) => n + 40 / n)).size,
    0.5 * 24 * 30 * sin(150), Math.log(tan(20) ** 2 * tan(70) ** 2) + 23, ({ a, b }) => b + 3 * (1 - a),
    ({ n }) => 2 * ((n * (n + 1)) / 2) - 1, sin(180 - R - S), ({ x }) => (3.5 / 4.5) * x, [zero(areaOf, 11.5, 16), zero(areaOf, 0.1, 11)],
  ]);
  assert.deepEqual([1, 2, 3, 4].map((n) => odds[(n * (n + 1)) / 2 - 1]), [1, 5, 11, 19]);
  // f(f(f(x))) breaks at these three, and nowhere else from -5 to 5.
  const step = (x) => (Math.abs(1 + x) < 1e-12 ? NaN : 1 / (1 + x));
  assert.deepEqual(ints(-60, 60).map((n) => n / 12).filter((x) => Number.isNaN(step(step(step(x))))), [-2, -1.5, -1]);
  assert.equal(spots.length, 3);
});

test('the February 2024 answers match the problems', () => {
  const sorted = [0.97, 0.979, 0.9709, 0.907, 0.9089].sort();
  const points = { A: [-8, -5], B: [-4, -3], C: [0, 0], D: [2, 1], E: [5, 4], F: [11, 7] };
  const lines = groups(Object.keys(points), 3).filter((g) => {
    const [p, q, r] = g.map((name) => points[name]);
    return (q[0] - p[0]) * (r[1] - p[1]) === (r[0] - p[0]) * (q[1] - p[1]);
  });
  const P = (5 + tan(23)) / (tan(13) + tan(23));
  const [AP, BP] = [24 / tan(38, 27), 24 / tan(45, 18)];
  const roots = [0.5, 4];
  for (const x of roots) assert.ok(nearly(Math.log10(2) + 2 * Math.log10(x), Math.log10(9 * x - 4)));
  const reflected = through([0, 14 / 8], [14 / 5, 0]);
  checkPaper('2024-02', [
    ({ a, b, c, d }) => (b + d) / (a - c), sorted[3] - sorted[1],
    ({ a, b, c, d }) => { const g = (x) => (a - b) * x + c - d - a - d + (b - c) * x; return -g(0) / (g(1) - g(0)) - 1; },
    Math.log(1 / 49) / Math.log(7), sum(roots.map(Math.log2)), 4 ** 3 + 4 ** 2 + 10 ** 3 / 2,
    -1 / (4 / 3), [0, zero((a) => a / Math.hypot(2, -1) - 1, 0, 9)], lines.map((g) => g.join('')).join(' '),
    Math.abs(16 - (35 - 6)), quadratic([[4, 9], [5, 15], [8, 45]])(10), 2 - 2 * ((10 - 5) / 6),
    Math.round(atan(5 / 13)), 51 / tan(30) - 51 / tan(60), [P, P * tan(13)],

    ({ m, t }) => m / (t / (2 * Math.PI)) ** 2, 15 - 5 + (15 + 2), [0, -2 * (0.5 + 1)], acos((25 + 36 - 16) / 60),
    125 ** (Math.log(3) / Math.log(5) + Math.log(4) / Math.log(25)), sum(reflected),
    zero((x) => Math.log(2 - x) / Math.log(x - 1) - 1, 1.1, 1.9), atan(24 / Math.hypot(AP / 3, (2 * BP) / 3)),
    quadratic([[7, Math.sqrt(25)], [8, Math.sqrt(36)], [10, Math.sqrt(49)]])(1),
  ]);
});

test('the February 2025 answers match the problems', () => {
  const a = zero((n) => n + 6 + 2 * (n - n / 2), -50, 50);
  const start = a + 6 + 2 * a;
  const lines = [[3 / 5, 21 / 5], [-5 / 3, -1 / 3], [-9 / 19, 243 / 19]];
  const wrap = acos(3 / 15);
  const f = (x) => 1 / (x - 3);
  const logs = 1.7; // log of b with base a
  assert.ok(nearly((2 * logs) / (1 / logs) + (-2 * logs) / (-2 / logs), 3 * logs ** 2));
  for (const x of [32, 1 / 8]) assert.equal(2 * Math.log2(x) + 15, Math.log2(x) ** 2);
  checkPaper('2025-02', [
    ({ a: p, c, d }) => { const g = (b) => p * (b + d) - b * (p + c) - d * (p - b) + c * (b - d); return -g(0) / (g(1) - g(0)); },
    ({ n, p }) => zero((m) => n * (p - m) - m * (p * m + n), 0, 9999), (14 * 200) / (80 + 200),
    5 * Math.log10(100) * 10, 3 ** 2 + 2 ** 2, 32 + 1 / 8,
    12 - (5 / 2) * 12, 5 + 7 + 5 * 3 + 7 * 2 - (7 - 5 + 7 * 3 - 5 * 2), [-start / ((5 - start) / 6), 0],
    9 + 4 + 10, zero((n) => n + 2 - (4 - 3 * n), -9, 9), ({ x }) => f(f(f(x))),
    Math.round(60 * tan(22)), zero((h) => h / tan(50) + h / tan(20) - 6000, 0, 6000),
    2 * Math.sqrt(15 ** 2 - 3 ** 2) + 6 * (360 - 2 * wrap) * degrees + 3 * 2 * wrap * degrees,

    (x) => x > 3 && below(2, Math.sqrt(x - 3)), (10 + 8) / 6, Math.hypot(10 - 6 * cos(76), 6 * sin(76)),
    zero((b) => distance([0, b], [-37, 17]) - distance([0, b], [15, 27]), -999, 999), (6 * 5 - 5 + 6 * 12 - 5 - 34) / 2,
    ({ m, p, b }) => zero((A) => A - (p * b) / A - m * b, 1e-6, 99999), perimeter([meet(lines[0], lines[1]), meet(lines[0], lines[2]), meet(lines[1], lines[2])]),
    quadratic([[-3, 11], [2, 26], [-1, 5]])(7), Math.log(tan(33) ** 2 * tan(57) ** 2) + 25,
  ]);
});

test('the February 2026 answers match the problems', () => {
  const herds = ints(1, 10).flatMap((bulls) => ints(1, 20).map((cows) => [bulls, cows, 100 - bulls - cows]))
    .filter(([b, c, calves]) => calves > 0 && calves % 2 === 0 && 2000 * b + 1000 * c + 100 * calves === 20000);
  const [f, g] = [(x) => 3 + 7 * x, (x) => 2 - x];
  const G = new Map([[-2, 4], [-1, 3], [0, 1], [5, 12]]);
  const H = new Map([[5, -2], [4, 5], [12, 1], [16, 12]]);
  const back = (map, y) => [...map].find((p) => p[1] === y)[0];
  const quartic = (x) => 6 * x ** 4 + 17 * x ** 3 - 75 * x * x - 26 * x + 120;
  const vertex = (a, b, c) => [-b / (2 * a), c - (b * b) / (4 * a)];
  const cosR = (16 + 36 - 9) / 48;
  const smallest = asin((12 * sin(100, 18)) / 19.2);
  assert.ok(smallest < 180 - 100.3 - smallest);
  const whole = (n) => Math.floor(n + 1e-9);
  const foot = meet([-2, 10], [1 / 2, 0]);
  assert.equal(herds.length, 1);
  checkPaper('2026-02', [
    ({ r, c, t, p }) => (r * c * p) / (p * r - t * p), ({ A, B, b }) => A / ((B + b) / 2 + B), herds[0],
    Math.log(2 ** 9 * 3 ** 9) / Math.log(6), zero((x) => Math.log((x + 6) * (x - 6)) / Math.log(8) - 2, 6.1, 99), 10 ** ((Math.log10(4) + Math.log10(12)) / 2 - Math.log10(1000) / 3),
    5 + -2 / 2, sum(meet(through([-2, -8], [4, 10]), through([-5, 15], [2, -6]))), ints(-999, 999).filter((k) => Math.abs(9 + 40 - k) / 5 === 14),
    f(-2) + g(-2) + f(g(-2)) + g(f(-2)), H.get(G.get(H.get(G.get(-2)))) / back(H, back(G, back(H, back(G, 12)))),
    1 + zero((y) => 7 - 10 * y - 2 * (22 * y + 3), -9, 9),
    7 * sin(36), smallest, Math.sqrt(16 + 1 - 8 * cosR),

    ({ a, b, y }) => { const e = (x) => 8 * a * b - 2 * a * x * y - 10 * a * y + 14 * x * y; return -e(0) / (e(1) - e(0)); },
    [5 + 0.75 * (-3 - 5), -3 + 0.75 * (5 + 3)], quartic(4) / quartic(0) + quartic(3) * quartic(-5), -1 / 3, foot.map((n) => 2 * n),
    zero((h) => h / tan(27) - h / tan(42) - 75, 0, 999), sum(ints(-99, 99).filter((x) => (x - 19) ** 2 - 2 * (x - 19) - 15 - 20 === 0)),
    (x) => x > 0.5 && whole(Math.log2(x)) + whole(Math.log(x) / Math.log(3)) === 7, distance(vertex(-1, -7, -7.25), vertex(2, -10, 9.5)),
  ]);
  // g(x) only gets close to -1/3 when x is huge, so -1/3 has no inverse.
  for (const x of [1e9, -1e9]) assert.ok(nearly((x + 4) / (4 - 3 * x), -1 / 3));
});

const median = (list) => {
  const sorted = [...list].sort((a, b) => a - b);
  const k = (sorted.length - 1) / 2;
  return (sorted[Math.floor(k)] + sorted[Math.ceil(k)]) / 2;
};
const mean = (list) => sum(list) / list.length;
const mode = (list) => [...new Set(list)].sort((a, b) => list.filter((n) => n === b).length - list.filter((n) => n === a).length)[0];
const range = (list) => Math.max(...list) - Math.min(...list);
/** Quartiles 1 and 3: the medians of the numbers below and above the middle. */
const quartiles = (list) => {
  const sorted = [...list].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return [median(sorted.slice(0, half)), median(sorted.slice(-half))];
};
/** Ax² + Cy² + Dx + Ey + F = 0 as its center and what its squares equal. */
const conic = (A, C, D, E, F) => {
  const [h, k] = [-D / (2 * A), -E / (2 * C)];
  return { h, k, equals: A * h * h + C * k * k - F };
};
/** The angles in degrees, from `low` up to but not including `high`, where f is 0. Angles go by half degrees. */
const turns = (f, low, high) => ints(low * 2, high * 2 - 1).map((n) => n / 2).filter((d) => Math.abs(f(d)) < 1e-9);
/** The sum of all the coefficients of the top and bottom is their values at 1, added. */
const atOne = (...polys) => sum(polys.map((p) => sum(p)));
const plus = (...polys) => polys.reduce((p, q) => ints(0, Math.max(p.length, q.length) - 1).map((i) => (p[i] || 0) + (q[i] || 0)));
const minus = (p) => p.map((n) => -n);

test('the March 2022 answers match the problems', () => {
  const y = zero((n) => n + 31 - ((12 * n + 12) - (4 * n + 4)) / 2, 0, 99);
  const x = zero((n) => 10 * n + 60 + 5 * n + 35 + 16 * y + 16 - 360, 0, 99);
  const a = zero((n) => (3 * n + 3) ** 2 - (n + 5) * (2 * n + 12), 0, 99);
  const b = zero((n) => (n - 2) * (n + 5) - 3 * (a + 4), 2, 99);
  const ellipse = conic(1, 4, -8, 16, -32);
  const circle = conic(1, 1, -8, 14, -56);
  const G = [(25 - 36 + 49) / 14, 0];
  const top = plus(multiply(multiply([5, 1], [-2, 1]), [3, 1]), multiply(multiply([-3, 1], [0, 1]), [3, 1]), minus(multiply(multiply([4, 1], [0, 1]), [-2, 1])));
  const rational = (n) => 7 / (n * n - 8 * n + 15) - 6 / (n * n - 9 * n + 20) + 1 / (n * n - 5 * n + 6);
  const meetAt = zero((n) => 9 * (1 - (n - 5) ** 2 / 16) - 36 * (1 - (n + 2) ** 2 / 16), 1, 2);
  const S = [26, 62, 49, 4, 40, 53, 11];
  const hyperbola = (n) => 1 + 6 * Math.sqrt(1 + ((n - 3) / 8) ** 2);
  assert.ok(nearly((hyperbola(3 + 8e6) - 1) / 8e6, 3 / 4) && nearly(6 ** 2 + 8 ** 2, (11 - 1) ** 2));
  checkPaper('2022-03', [
    ({ p, q }) => (6 * p + 9 * q) / 3 - (7 * p + 21 * q) / 7,
    ({ x: n }) => n / (n * n + 8 * n + 16) - (n + 2) / (n * n - 2 * n - 24) / ((n + 2) / (n * n - 8 * n + 12)),
    ({ x: n }) => 1 / (n + 1 / (n + 1 / n)),
    ({ x: n }) => Math.sin(n) ** 2 / Math.cos(n) ** 2 + 1, [Math.sin(Math.acos(2 / 3) / 2), -Math.sin(Math.acos(2 / 3) / 2)],
    sum(turns((d) => tan(d) * sin(d) - 1 - sin(d) + tan(d), 0, 360).filter((d) => d !== 270)) * degrees,
    72 / 2, x + y, (a + 2 * b) ** 2,
    Math.sqrt(circle.equals) * (circle.h + circle.k), 2 * Math.sqrt(ellipse.equals) + 2 * Math.sqrt(ellipse.equals / 4),
    [-9, 0, 3, 7, 20, 31].flatMap((n) => [[n, hyperbola(n)], [n, 2 - hyperbola(n)]]),
    (5 * 80 - 62 - 76 - 90) / 2, ints(1, 99).filter((n) => 100 / gcd(n, 100) === 25).length,
    sum(ints(-999, 999).filter((n) => nearly(mean([6, 3, 16, 11, n]), median([6, 3, 16, 11, n])))),

    cos(asin(12 / 37)), Math.hypot(7, 7) + Math.hypot(7, -3), (sin(225) * tan(300)) / cos(150), 2 * Math.sqrt(25 - G[0] ** 2), 6 / 5,
    atOne(top, multiply(multiply([0, 1], [-2, 1]), [3, 1])), zero(rational, 7, 9) - zero(rational, 2.2, 2.8), 114,
    ints(1, 999).filter((Z) => median([...S, Z]) > mean([...S, Z])).length,
  ]);
  for (const k of [2, -4 / 5]) assert.ok(nearly((1 - k) ** 2 + (1 - 2 * k) ** 2, 10));
  assert.ok(nearly(meetAt, (-26 + Math.sqrt(1360)) / 6) && (1360 - 26 ** 2) / 6 === 114);
});

test('the March 2023 answers match the problems', () => {
  const C = (6 * 2) / (2 + 1);
  const D = (6 * -1) / (-1 - 2);
  const c = zero((n) => 10 * (1 - n * n) + 9 * n - 12, 0.45, 1);
  const A = zero((n) => n * n + 49 - (n + 1) ** 2, 0, 99);
  const ellipse = conic(5, 6, 100, -72, 446);
  const scores = [39, 20, 42, 36, 54, 31, 37, 22, 36, 60, 17, 58, 73, 29, 32, 28, 35, 42, 56, 23, 71, 63, 38, 42];
  const set = [19, 20, 20, 22, 25, 26, 28, 30, 30, 34, 35, 38, 39, 41, 41, 43, 48, 50, 51];
  const means = ints(-2000, 2000).map((n) => n / 2).filter((n) => nearly(mean([77, 137, n]), median([77, 137, n]) + 1));
  const [p, q, r] = [[-5, 2], [2, 3], [-3, 4]];
  assert.deepEqual([multiply(p, q), multiply(p, r), multiply(q, r)], [[-10, -11, 6], [15, -26, 8], [-6, -1, 12]]);
  const top = plus(multiply([3, 1], r), minus(multiply([1, 2], q)), multiply([4, 3], p));
  const pairs = ints(1, 200).flatMap((a) => ints(4, 200).map((b) => [a, b])).filter(([a, b]) => 5 * (a + 4) === 39 * (b - 3) && 3 * (a - 3) === 8 * (b + 4));
  const lake = 800 * tan(30);
  const ends = 8 * (4 / 3) * Math.PI * 125;
  const right = (n) => 2 * Math.sqrt(((n + 3) ** 2 / 16 - 1));
  checkPaper('2023-03', [
    ((1 - 5) / (1 - 2) + (1 - 6) / (1 - 4) + (1 - 7) / 3) * 3, C * D, 5 + 3 - 2,
    58 * sin(atan(5 / 2)) * cos(atan(5 / 2)), acos(c) / 3, sum(turns((d) => 4 * cos(d) * sin(d) * cos(2 * d) - 0.5, 0, 360)),
    4 * Math.PI * (Math.sqrt(150 / 6) / 2) ** 2, Math.sqrt(24 ** 2 + 7 ** 2 - 15 ** 2), A - Math.sqrt((A + 1) ** 2 - 400),
    Math.sqrt(conic(1, 1, -16, 18, 49).equals), [1, 2, 5, 9, -7, -12].flatMap((n) => [[n, 6 + right(n)], [n, 6 - right(n)]]), 6 + 6 + 6 + 5,
    quartiles(set)[1] - quartiles(set)[0], sum(means), sum(pairs[0]),

    2 * Math.PI * Math.sqrt(conic(1, 1, -10, 4, -16).equals), ({ x }) => -Math.sqrt(1 - ((2 * x) / 3) ** 2), sum(quartiles(scores)) + median(scores) + mean(scores) + mode(scores),
    atOne(top, multiply(multiply(p, q), r)), 4 / 16, Math.round(800 + lake + (300 / 360) * 2 * Math.PI * lake), zero((n) => n / (1 + n) - sin(20), 0, 1),
    ((Math.PI * 25 * (6 * 30 + 20 + 15) + ends) / 12 ** 3) * 7.48, 3 ** 2 + 3 ** 2 + 4 ** 2 + 4 ** 2,
  ]);
  const three = (x) => (x - 5) / (x - 2) + (x - 6) / (x - 4) + (x - 7) / (x * x - 6 * x + 8);
  for (const x of [1, 7]) assert.ok(nearly(three(x) * (x * x - 6 * x + 8), 2 * x * x - 16 * x + 25));
  assert.ok(nearly(30 / (Math.sqrt(3) + Math.sqrt(5) + Math.sqrt(8)), 5 * Math.sqrt(3) + 3 * Math.sqrt(5) - 2 * Math.sqrt(30)));
  assert.ok(nearly(Math.sqrt(ellipse.equals / 5), 3 * Math.sqrt(6)) && nearly(Math.sqrt(ellipse.equals / 6), 3 * Math.sqrt(5)));
  assert.ok(nearly(Math.sqrt(16 + 4) / 4, Math.sqrt(5) / 2) && nearly(Math.sqrt(16 + 4), 2 * Math.sqrt(5)));
  assert.deepEqual([pairs.length, gcd(...pairs[0])], [1, 1]);
  for (const x of [1, 2, 4]) assert.ok(nearly(Math.sin(3 * x) + Math.cos(3 * x), 3 * Math.sin(x) - 3 * Math.cos(x) - 4 * Math.sin(x) ** 3 + 4 * Math.cos(x) ** 3));
});

test('the March 2024 answers match the problems', () => {
  const data = [438793, 438813, 438801, 438796, 438811, 438800, 438799, 438788, 438799, 438810];
  const counts = [[4, 5], [6, 3], [2, 8], [3, 7], [9, 2]].flatMap(([n, value]) => Array(n).fill(value));
  const average = (hits, bats) => Math.round((1000 * hits) / bats);
  const bats = ints(123, 999).filter((n) => average(123, n) === 312);
  const moved = conic(1, 1, -6, -4, 9);
  const ellipse = conic(16, 25, -64, 150, -111);
  const hyperbola = conic(16, -25, -64, -150, -561);
  const hyper = conic(1, -4, -10, -56, -187);
  const far = Math.sqrt(hyper.equals + hyper.equals / 4);
  const factors = [[2, -3], [4, 6, 9], [2, 3], [4, -6, 9]];
  const value = 2 + tan(70) ** 2 + 1 / tan(70) ** 2;
  assert.deepEqual(factors.reduce((p, q) => multiply(p, q)), [64, 0, 0, 0, 0, 0, -729]);
  checkPaper('2024-03', [
    ({ x }) => (x * x + 5 * x - 14) / (2 - x), ({ x }) => ((x ** 3 - 5 * x * x - 4 * x + 20) / (x * x + x - 6)) * ((x * x + 8 * x + 15) / (x * x + 7 * x + 10)),
    sum(factors.flat()),
    sum(turns((d) => 2 * cos(d) - 1, 270, 360)), turns((d) => cos(77) ** 4 - sin(77) ** 4 - cos(d), 0, 360), sum(turns((d) => 2 * sin(d) ** 3 - cos(d) ** 2 - sin(d) + 1, 0, 360)),
    (40 - 2 * 12) / 2, (135 + 90) / 2, 2 + 2 + 2 + 2 * 2 * tan(30) + 2 / cos(30),
    -2 * (moved.h + 1) - 2 * (moved.k + 1), (2 * conic(1, 1, 6, -10, -15).equals) / 2 / Math.sqrt(conic(1, 1, 6, -10, -15).equals),
    Math.sqrt(hyperbola.equals / 16 + hyperbola.equals / 25) / Math.sqrt(ellipse.equals / 16 - ellipse.equals / 25),
    mean(data) + median(data), mean(counts) + median(counts) + mode(counts) + range(counts),
    Math.min(...ints(0, 50).filter((n) => average(123 + n, bats[0] + n) >= 320)),

    2 * Math.sqrt(16 ** 2 - 14 ** 2), ({ x }) => ((2 * x * x + 13 * x + 20) / (2 * x * x - 7 * x - 15)) * ((2 * x * x - 5 * x - 12) / (2 * x * x + 9 * x + 4)) * ((2 * x * x - 9 * x - 5) / (2 * x * x + 11 * x + 15)),
    [[hyper.h + far, hyper.k], [hyper.h - far, hyper.k]], ({ x }) => Math.sin(2 * x) / Math.sin(x) - Math.cos(2 * x) / Math.cos(x), [[2 - 1 / 4, 0], [2 - 1 / 4, 5]],
    ints(1, 99).find((s) => ints(1, 999).some((t) => 17 * s + 28 * t === 23 * (s + t))), 2 * (2 / (2 * cos(30)) - 1),
    ({ a, b, c }) => (a ** 3 + b ** 3 + c ** 3 + 3 * a * a * b + 3 * a * b * b) / (a * a + b * b + c * c + 2 * a * b - a * c - b * c),
    sum(ints(1, 90).flatMap((A) => (nearly(value * sin(A) ** 2, Math.round(value * sin(A) ** 2)) ? [Math.round(value * sin(A) ** 2), A] : []))),
  ]);
  assert.deepEqual(bats, [394]);
  // Points on y² - x - 4y + 6 = 0 are as far from the focus (9/4, 2) as from x = 7/4.
  for (const y of [-3, 0, 6]) assert.ok(nearly(distance([y * y - 4 * y + 6, y], [9 / 4, 2]), y * y - 4 * y + 6 - 7 / 4));
});

test('the March 2025 answers match the problems', () => {
  const groupsOf = ints(1, 100).flatMap((a) => ints(a + 1, 100).filter((b) => 100 % (a * b) === 0 && 100 / (a * b) > b).map((b) => [a, b, 100 / (a * b)]));
  const plot = { 1: [7, 9, 9], 2: [3, 5, 7, 8], 3: [1, 1, 2, 5, 6, 9], 5: [3, 7, 7, 7, 8, 9] };
  const times12 = Object.entries(plot).flatMap(([stem, leaves]) => leaves.map((leaf) => 10 * stem + leaf));
  const circle = conic(1, 1, 10, -4, -7);
  const QD = zero((n) => 15 * n - 10 * (n + 7), 0, 99);
  const cubic = multiply(multiply([-5, 2], [-4, 1]), [-1, 1]);
  const solveFor = (n) => 5 / (n + 2) - 1 / (n - 2) - 1 / (n - 1);
  const slope = -1 / ((2 + 4) / (3 - 6));
  assert.deepEqual(cubic, [-20, 33, -15, 2]);
  assert.equal(groupsOf.length, 4);
  checkPaper('2025-03', [
    zero((n) => 1 / (n - 6) + 2 / (n - 4) - 11 / (n * n - 10 * n + 24), 6.5, 50), 5 + 2 + 5, [zero(solveFor, 3, 9), zero(solveFor, 1.1, 1.9)],
    1 / cos(atan(3 / 4)), sum([15, 30, 45, 60, 75].map((d) => sin(d) ** 2)), ({ a: A, b: B }) => (Math.sin(A + B) - Math.sin(A - B)) / (Math.cos(A + B) - Math.cos(A - B)),
    15 + QD, (10 * 16) / 12, 12 + 12 * Math.sqrt(2 / 3),
    Math.sqrt(circle.equals) - Math.hypot(circle.h, circle.k), [conic(3, -2, 18, 20, -41).h, conic(3, -2, 18, 20, -41).k], [[3, 2], [5, 2 + 2 * slope], [-9, 2 - 12 * slope]],
    mean(groupsOf.flat()) + median(groupsOf.flat()) + mode(groupsOf.flat()), 7 * 30 - 3 * 1 - 3 * 30, mean(times12) - median(times12) + mode(times12) - range(times12),

    [1, -3 + 6 - 2], ({ x }) => (Math.cos(x) / Math.sin(x)) ** 2 + Math.tan(x) ** 2, 21 - 5 - 5 - 5,
    ({ x }) => (x - 5) / (2 * x * x - 13 * x + 20) + (2 * x - 7) / (x * x - 5 * x + 4) - (3 * x * x - 11 * x + 5) / (2 * x ** 3 - 15 * x * x + 33 * x - 20),
    sum(turns((d) => 16 ** (sin(d) ** 2) - 2, 0, 300)), Math.sqrt(27 ** 2 - (8 + 12) ** 2), Math.hypot((48 * (6 - 2)) / (8 - 2), 6 - 2),
    Math.PI * 22 * 13.5 * 60 * 0.004329, zero((n) => 64 * n - 12 * (4 * n + 1), 0, 9),
  ]);
  for (const x of [1, 7]) assert.ok(nearly((9 - x * x) / (2 * x * x - x - 15) / ((2 * x * x + 9 * x + 9) / (2 * x * x - 7 * x - 15)), (5 - x) / (2 * x + 5)));
  assert.equal(9 + 4 - 36 + 16 + 7, 0);
});

test('equations, points, trig functions and fractions', () => {
  const is = (answer, typed, result = 'right') => assert.equal(checkAnswer(answer, typed), result, typed);
  const conicAnswer = { type: 'equation', value: '(x + 3)²/16 - (y - 6)²/4 = 1' };
  for (const typed of ['(x+3)^2/16 - (y-6)^2/4 = 1', 'x^2 - 4y^2 + 6x + 48y - 151 = 0', '(x+3)²/16 = 1 + (y-6)²/4']) is(conicAnswer, typed);
  for (const typed of ['(x-3)^2/16 - (y-6)^2/4 = 1', '(x+3)^2/16 + (y-6)^2/4 = 1', 'x = x', '(x+3)^2/16 - (y-6)^2/4 = 2']) is(conicAnswer, typed, 'wrong');
  for (const typed of ['(x+3)^2/16 - (y-6)^2/4', '5', 'a + b = 1', 'x = 1 = y']) is(conicAnswer, typed, 'unreadable');
  is({ ...conicAnswer, form: 'equals 1' }, 'x^2 - 4y^2 + 6x + 48y - 151 = 0', 'form');
  const line = { type: 'equation', value: 'x - 2y = -1', form: 'standard' };
  for (const typed of ['x - 2y = -1', '2x - 4y = -2']) is(line, typed);
  for (const typed of ['y = 1/2 x + 1/2', '-x + 2y = 1', 'x - 2y + 1 = 0']) is(line, typed, 'form');
  is(line, 'x + 2y = 7', 'wrong');
  const upright = { type: 'equation', value: 'x = 7/4' };
  for (const typed of ['x = 1.75', 'x = 1 3/4', '4x - 7 = 0']) is(upright, typed);
  is(upright, '1.75', 'unreadable');
  is(upright, 'y = 7/4', 'wrong');

  const foci = { type: 'points', values: [['5 + 2√5', '-7'], ['5 - 2√5', '-7']] };
  for (const typed of ['(5 ± 2√5, -7)', '(5 +/- 2sqrt(5), -7)', '(5 - 2√5, -7) and (5 + 2√5, -7)', '(9.4721, -7), (0.5279, -7)']) is(foci, typed);
  is(foci, '(5 + 2√5, -7)', 'partial');
  is(foci, '(-7, 5 + 2√5)', 'wrong');
  for (const typed of ['5', '5 + 2√5, -7', '(1, 2, 3)']) is(foci, typed, 'unreadable');

  const secant = { type: 'expression', value: 'sec² x', trig: true, form: 'one trig function' };
  for (const typed of ['sec^2 x', 'sec²x', '(sec x)^2', 'sec^2(x)', '1/cos^2 x', 'Sec^2 X']) is(secant, typed);
  for (const typed of ['tan^2 x + 1', 'sec x sec x']) is(secant, typed, 'form');
  for (const typed of ['sec x', 'sec(x^2)', 'csc^2 x']) is(secant, typed, 'wrong');
  for (const typed of ['sec^2', 'sec^x x', 'tan y']) is(secant, typed, 'unreadable');
  const cot = { type: 'expression', value: '-cot A', trig: true, form: 'trig without fractions' };
  for (const typed of ['-cot A', '-cot(a)']) is(cot, typed);
  for (const typed of ['-1/tan A', '-cos A/sin A']) is(cot, typed, 'form');
  is(cot, 'cot A', 'wrong');
  const tangents = { type: 'expression', value: '(1 + tan⁴ x)/(tan² x)', trig: true, form: 'fraction of tangents' };
  for (const typed of ['(1 + tan^4 x)/tan^2 x', '(tan^4(x) + 1)/(tan x)^2']) is(tangents, typed);
  for (const typed of ['cot^2 x + tan^2 x', '1/tan^2 x + tan^2 x']) is(tangents, typed, 'form');

  const fraction = { type: 'expression', value: '(-x² - x + 8)/(x² + 8x + 16)', form: 'unfactored fraction' };
  for (const typed of ['(-x^2 - x + 8)/(x^2 + 8x + 16)', '-(x^2 + x - 8)/(x^2 + 8x + 16)']) is(fraction, typed);
  for (const typed of ['(-x^2 - x + 8)/(x + 4)^2', 'x/(x^2 + 8x + 16) - (x - 2)/(x + 4)']) is(fraction, typed, 'form');
  is({ type: 'expression', value: 'x - 5', form: 'polynomial' }, '(x^2 - 25)/(x + 5)', 'form');
  const root = { type: 'expression', value: '-√(9 - 4x²)/3' };
  for (const typed of ['-sqrt(9 - 4x^2)/3', '-√(1 - 4x²/9)']) is(root, typed);
  for (const typed of ['sqrt(9 - 4x^2)/3', '-sqrt(9 + 4x^2)/3', '-(3 - 2x)/3']) is(root, typed, 'wrong');
});

test('an answer with several values needs all of them', () => {
  const answer = { type: 'values', values: ['2', '2/5'] };
  for (const typed of ['2 or 2/5', '0.4, 2', 'a = 2 or a = 2/5', '2/5 and 2']) assert.equal(checkAnswer(answer, typed), 'right', typed);
  for (const typed of ['2', 'a = .4', '2, 2']) assert.equal(checkAnswer(answer, typed), 'partial', typed);
  for (const typed of ['3', '2 or 3', '2 2/5']) assert.equal(checkAnswer(answer, typed), 'wrong', typed);
  assert.equal(checkAnswer(answer, '2 or'), 'unreadable');
});

test('papers and topics hold the same questions, and every question works', () => {
  const all = PAPERS.flatMap(paperQuestions);
  assert.equal(new Set(all.map((q) => q.id)).size, all.length);
  assert.deepEqual(
    [...TOPICS.flatMap((t) => topicQuestions(t.id)), ...STATE_KINDS.flatMap((k) => stateQuestions(k.kind))].map((q) => q.id).sort(),
    all.map((q) => q.id).sort(),
  );
  for (const t of TOPICS) for (const p of POINTS) assert.ok(topicQuestions(t.id, p).length, `${t.id} ${p}`);
  for (const paper of PAPERS) assert.equal(roundsOf(paper).length, Object.keys(paper.rounds).length);
  for (const q of all) {
    assert.equal(checkAnswer(q.answer, answerText(q.answer)), 'right', q.id);
    for (const name of [q.figure, ...q.steps.map((s) => s.figure)]) if (name) assert.match(FIGURES[name](), /^<svg .*aria-label=/);
    for (const text of [q.text, ...q.steps.map((s) => s.body)]) {
      for (const part of textParts(text)) {
        if (part.kind === 'inline' || part.kind === 'display') (part.pieces ?? [part.text]).forEach((tex) => katex.renderToString(tex, { throwOnError: true }));
        else assert.doesNotMatch(part.text, /[\\{}^_*]/, text);
      }
    }
  }
});

test('progress keeps a question solved without help, and unsolved questions come first', () => {
  assert.deepEqual(cleanProgress({ a: 'solved', b: 'x' }), { a: 'solved' });
  assert.deepEqual(cleanProgress([1]), {});
  assert.deepEqual(markSolved({ a: 'solved' }, 'a', true), { a: 'solved' });
  assert.deepEqual(markSolved({ a: 'helped' }, 'a', false), { a: 'solved' });
  assert.equal(pickQuestion([{ id: 'a' }, { id: 'b' }], { a: 'helped' }).id, 'b');
});

test('a round is scored from its submitted answers, and can be tried again', () => {
  const paper = paperById('2021-10');
  const questions = roundQuestions(paper, 'matrices');
  const key = roundKey(paper, 'matrices');
  let rounds = setAnswer({}, key, 3, '-2.2');
  rounds = setAnswer(rounds, key, 4, '5');
  rounds = setAnswer(rounds, key, 4, null);
  rounds = setAnswer(rounds, key, 4, '39');
  assert.deepEqual(roundState(rounds, key).draft, { 3: '-2.2', 4: '39' });
  assert.equal(meetScore(paper, rounds).submitted, 0);

  rounds = submitRound(rounds, key, '2026-12-22');
  const { score, outOf, marks } = gradeRound(questions, roundState(rounds, key).done.answers);
  assert.deepEqual([score, outOf], [3, 12]);
  assert.deepEqual([3, 4, 5].map((k) => marks[k].result), ['right', 'wrong', 'empty']);

  rounds = setAnswer(startAgain(rounds, key), key, 3, '1');
  assert.equal(meetScore(paper, rounds).score, 3); // the old score stands until the round is submitted again
  assert.equal(meetScore(paper, keepScore(rounds, key)).score, 3);
  assert.equal(meetScore(paper, submitRound(rounds, key, '')).score, 0);
  assert.deepEqual(cleanRounds(JSON.parse(JSON.stringify(rounds))), rounds);
});

test('a meet is scored out of 60 once its five individual rounds are in', () => {
  for (const paper of PAPERS) {
    let rounds = {};
    meetScore(paper, rounds).rounds.forEach((round, i) => {
      assert.equal(meetScore(paper, rounds).complete, false);
      const key = roundKey(paper, round.id);
      for (const q of roundQuestions(paper, round.id)) {
        if (i || q.points !== 5) rounds = setAnswer(rounds, key, q.key, answerText(q.answer));
      }
      rounds = submitRound(rounds, key, '');
    });
    const { complete, score, outOf, submitted } = meetScore(paper, rounds);
    const all = individualRounds(paper).length; // an older paper may have fewer, and a State Meet has six
    if (!paper.older) assert.equal(all, paper.meet === 'State' ? kindRounds(paper, 'individual').length : 5);
    assert.deepEqual([complete, score, outOf, submitted], [true, 12 * all - 5, 12 * all, all]);
  }
});

test('the Team Round is scored out of 36, apart from the meet', () => {
  for (const paper of PAPERS.filter((p) => !p.older && p.meet !== 'State')) {
    const round = roundsOf(paper).at(-1);
    const key = roundKey(paper, round.id);
    const questions = roundQuestions(paper, round.id);
    assert.deepEqual(questions.map((q) => q.key), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    let rounds = {};
    for (const q of questions.slice(1)) rounds = setAnswer(rounds, key, q.key, answerText(q.answer));
    assert.equal(scoredRound(paper, round, rounds).score, null);
    rounds = submitRound(rounds, key, '');
    const { score, outOf } = scoredRound(paper, round, rounds);
    assert.deepEqual([score, outOf], [33, 36]);
    const meet = meetScore(paper, rounds);
    assert.deepEqual([meet.submitted, meet.score, meet.outOf, meet.team.complete, meet.team.score, meet.team.outOf], [0, 0, 60, true, 33, 36]);
  }
  for (const p of POINTS) assert.equal(topicQuestions('team', p).length, 3 * PAPERS.filter((p) => !p.older && p.meet !== 'State').length);
});

test('every Team question is in the category of another topic', () => {
  const ids = (questions) => questions.map((q) => q.id).sort();
  for (const meet of MEETS) {
    const groups = teamCategories(meet);
    assert.ok(groups.every(({ topic }) => topic.id !== 'team'));
    assert.deepEqual(ids(groups.flatMap((g) => g.questions)), ids(teamQuestions(meet)));
  }
  assert.deepEqual(ids(MEETS.flatMap(teamQuestions)), ids(topicQuestions('team')));
});

test('a State Meet has individual, relay and team scores', () => {
  for (const paper of PAPERS.filter((p) => p.meet === 'State')) {
    let rounds = {};
    for (const round of roundsOf(paper)) {
      const key = roundKey(paper, round.id);
      const questions = roundQuestions(paper, round.id);
      for (const q of questions.slice(1)) rounds = setAnswer(rounds, key, q.key, answerText(q.answer)); // leaves out the first
      assert.equal(scoredRound(paper, round, rounds).score, null);
      rounds = submitRound(rounds, key, '');
    }
    const meet = meetScore(paper, rounds);
    const of = (s) => (s ? [s.rounds.length, s.complete, s.score, s.outOf] : null);
    const size = (kind) => kindRounds(paper, kind).length; // a few PDFs are missing some rounds
    const [n, r, t] = [size('individual'), size('relay'), size('team')];
    assert.deepEqual([of(meet), of(meet.relay), of(meet.team)], [[n, true, 9 * n, 12 * n], r ? [r, true, 4 * r, 5 * r] : null, [t, true, 46 * t, 50 * t]]);
  }
});

test('a relay seat gets the number the seat before it passes back', () => {
  for (const paper of PAPERS.filter((p) => p.meet === 'State')) {
    for (const round of kindRounds(paper, 'relay')) {
      const questions = roundQuestions(paper, round.id);
      assert.deepEqual(questions.map((q) => q.key), SEATS);
      questions.forEach((q, i) => {
        assert.deepEqual(q.received, questions[i - 1]?.answer);
        assert.equal(checkQuestion(q, answerText(q.answer)), 'right');
        if (checkAnswer(q.answer, answerText(q.own)) !== 'right') assert.equal(checkQuestion(q, answerText(q.own)), 'own');
      });
    }
  }
});

test('the State questions are grouped by points, and the relays by seat', () => {
  const papers = PAPERS.filter((p) => p.meet === 'State');
  const total = (kind) => papers.reduce((n, p) => n + kindRounds(p, kind).length, 0); // a few PDFs are missing some rounds
  const count = (kind) => stateQuestions(kind).reduce((n, q) => ({ ...n, [q.level]: (n[q.level] ?? 0) + 1 }), {});
  assert.deepEqual(count('individual'), { 3: total('individual'), 4: total('individual'), 5: total('individual') });
  const nine = papers.flatMap((p) => kindRounds(p, 'team').map((r) => p.rounds[r.id])).filter((r) => r.problems.length === 9).length; // the rest have 8
  assert.deepEqual(count('team'), { 4: 2 * total('team') + 2 * nine, 6: 3 * total('team'), 8: 3 * total('team') - nine });
  assert.deepEqual(count('relay'), Object.fromEntries(SEATS.map((seat) => [seat, total('relay')])));
});

test('broken saved rounds are dropped', () => {
  assert.deepEqual(cleanRounds(null), {});
  assert.deepEqual(cleanRounds({ a: 1, b: { draft: { 3: 5, 4: 'x' }, done: 'no', again: true } }), {
    b: { draft: { 4: 'x' }, done: null, again: false },
  });
});

test('matrices, times, lengths and the other answers of the older papers', () => {
  const matrix = { type: 'matrix', value: '4/3, 2/3; 0, -1' };
  for (const typed of ['4/3, 2/3; 0, -1', '[[4/3, 2/3], [0, -1]]', '[4/3 2/3] [0 -1]', '1 1/3, 2/3; 0, −1', '4/3 2/3; 0 -1']) {
    assert.equal(checkAnswer(matrix, typed), 'right', typed);
  }
  assert.equal(checkAnswer(matrix, '4/3, 2/3; 0, 1'), 'wrong');
  assert.equal(checkAnswer(matrix, '4/3, 0; 2/3, -1'), 'wrong');
  assert.equal(checkAnswer(matrix, '4/3, 2/3, 0, -1'), 'unreadable');
  assert.equal(checkAnswer(matrix, '4/3, 2/3; 0'), 'unreadable');
  const time = { type: 'time', value: '9:07 PM' };
  for (const typed of ['9:07 PM', '9:07pm', '9:07 p.m.', '9:07']) assert.equal(checkAnswer(time, typed), 'right', typed);
  for (const typed of ['7 PM', '7pm', '7:00 p.m.', '7:00']) assert.equal(checkAnswer({ type: 'time', value: '7:00 PM' }, typed), 'right', typed);
  assert.equal(checkAnswer({ type: 'time', value: '7:00 PM' }, '7'), 'unreadable');
  for (const typed of ['9:07 AM', '9:17 PM']) assert.equal(checkAnswer(time, typed), 'wrong', typed);
  assert.equal(checkAnswer(time, '907'), 'unreadable');
  const length = { type: 'length', value: '4 ft 8 in' };
  for (const typed of ['4 ft 8 in', '4\'8"', '4’8”', '4 feet 8 inches', '4 feet, 8 inches', '56 inches', '4 ft. 8 in.']) {
    assert.equal(checkAnswer(length, typed), 'right', typed);
  }
  assert.equal(checkAnswer(length, '4 ft 6 in'), 'wrong');
  assert.equal(checkAnswer(length, '56'), 'unreadable');
  const twos = { type: 'digits', value: '13', digits: '2222' };
  for (const typed of ['22/2 + 2', '2 + 22/2']) assert.equal(checkAnswer(twos, typed), 'right', typed);
  assert.equal(checkAnswer(twos, '13'), 'form');
  assert.equal(checkAnswer(twos, '22/2 + 2 + 2 - 2'), 'form');
  assert.equal(checkAnswer(twos, '22 + 2/2'), 'wrong');
  const powers = { type: 'expression', value: '2^3 * 3^2 * 7^5', form: 'prime powers' };
  for (const typed of ['2^3 * 3^2 * 7^5', '7^5*2^3*3^2', '2³·3²·7⁵']) assert.equal(checkAnswer(powers, typed), 'right', typed);
  for (const typed of ['1210104', '8 * 9 * 7^5']) assert.equal(checkAnswer(powers, typed), 'form', typed);
  assert.equal(checkAnswer(powers, '1210105'), 'wrong');
  const between = { type: 'interval', value: '16 < x < 69', of: 'y^2+4x' };
  for (const typed of ['16 < y^2 + 4x < 69', '16 < y² + 4x < 69', '16<y^2+4x<69']) assert.equal(checkAnswer(between, typed), 'right', typed);
  assert.equal(checkAnswer(between, '16 < y^2 + 4x < 70'), 'wrong');
  const rule = { type: 'equation', value: 'm^2 + n^2 = p^2', letters: 'mnp' };
  for (const typed of ['m^2 + n^2 = p^2', 'p² = m² + n²', 'p^2 - n^2 = m^2']) assert.equal(checkAnswer(rule, typed), 'right', typed);
  assert.equal(checkAnswer(rule, 'm + n = p'), 'wrong');
  const pair = { type: 'pair', value: ['3', '25'] };
  for (const typed of ['3 notebooks, 25 pens', '3 notebooks and 25 pens', '3, 25', '(3, 25)']) assert.equal(checkAnswer(pair, typed), 'right', typed);
});

// The older Meet 1 papers. Their answer key has mistakes, so these matter even more.
const transpose = (A) => A[0].map((_, j) => A.map((row) => row[j]));
const combine = (A, x, B, y) => A.map((row, i) => row.map((v, j) => x * v + y * B[i][j]));
const factorList = (n) => ints(1, n).filter((d) => n % d === 0);
const lcm = (...list) => list.reduce((a, b) => (a * b) / gcd(a, b));
/** The area inside points listed in order. */
const shoelace = (p) => Math.abs(sum(p.map(([x, y], i) => x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y))) / 2;
/** Whole numbers, and all the thirds and so on between -50 and 50, where f is 0. */
const inOrder = (list, k) => (k ? list.flatMap((x) => inOrder(list.filter((y) => y !== x), k - 1).map((g) => [x, ...g])) : [[]]);
const near = (a, b) => assert.ok(nearly(a, b), `${a} should be ${b}`);
const roots = (f, parts = 1) => ints(-50 * parts, 50 * parts).map((k) => k / parts).filter((x) => Math.abs(f(x)) < 1e-9);
const firstInt = (fits, from = 1) => { let n = from; while (!fits(n)) n += 1; return n; };
/** Every order of a list. */
const orders = (list) => (list.length ? list.flatMap((x, i) => orders(list.filter((_, j) => j !== i)).map((rest) => [x, ...rest])) : [[]]);

test('the 1988 and 1989 answers match the problems', () => {
  checkPaper('1988-10', [
    (x) => below(Math.abs(-2 * x - 1), 3),
    firstInt((n) => 14.95 + 0.09 * Math.max(0, n - 30) > 18.25),
    (x) => below(4, Math.abs(x * x - 2 * x - 4)),

    times([[2, 3], [6, 1], [1, 7], [0, 9]], [[2, 4, -1], [3, 6, 2]]),
    roots((x) => det([[2, -1, 5], [x, 3, -4], [-2, x, -3]]) - 14),
    times([[0.8, 0.6], [0.2, 0.4]], [[4], [3]])[1][0],

    factorList(18).filter((d) => 12 % d && 10 % (36 / d)),
    sum(ints(1, 700).filter((n) => factors(n) === 5).slice(0, 3)),
    lcm(...ints(3, 11)),
  ]);
  checkPaper('1989-10', [
    roots((x) => Math.abs(2 * x - 6) - Math.abs(4 - 5 * x), 21).reverse(),
    ints(-99, 99).filter((x) => x && x !== -5 && atMost(5, 6 / x + 14 / (x + 5))),
    Math.max(...[1.99, 2.01].map((x) => Math.abs(x * x - 4))),

    roots((x) => det([[2 * x, -1], [x, x]]) - 3, 2),
    times(transpose([[1, 2, 0], [3, -1, 4]]), [[1, 2, 0], [3, -1, 4]]),
    det([[4, 4, -3, 2], [-3, -2, 2, 3], [2, 5, 4, -2], [3, -3, -2, 0]]),

    ints(1, 56).filter((n) => (10 * n) % 15 === 0).length,
    primes.filter((p) => p > 9 && p < 100 && primes.includes(Math.floor(p / 10) * (p % 10))),
    firstInt((n) => n % 7 === 1 && n % 9 === 2 && n % 11 === 3),
  ]);
});

test('the 1991 and 1992 answers match the problems', () => {
  const star = (a, b) => a * a - 4 * b;
  const M = [[1, 2, 3], [4, 0, 6], [7, 8, 2]]; // any matrix shows how its determinant changes
  const [r1, r2, r3] = M;
  const mix = (...parts) => M[0].map((_, j) => sum(parts.map(([k, row]) => k * row[j])));
  const base7 = (n) => Number(n.toString(7));
  const quad = [[1, 3], [6, 5], [9, 1], [3, -3]];
  const run = ints(1, 20).find((n) => Number.isInteger(Math.sqrt(sum(primes.slice(0, n)))));
  checkPaper('1991-10', [
    (52 / 4) * 420 + 4 * 126 - 12 * (420 + 48.32),
    roots((x) => star(x, 5) + star(5, x) - 37).reverse(),
    1419857 ** (1 / 5),

    (h) => below((h - 3) / 4 - (3 * h - 1) / 6, -4 / 3),
    (x) => x !== 0 && atMost(0, (x - 3) / x),
    (x) => atMost(x * x - 6 * x - 7, 0) && atMost(x + 2, Math.abs(2 * x - 1)),

    sum([36 / 9, 36 / 12, -6 / 2, 12]),
    (31 * det([mix([1, r1], [1, r3]), r2, mix([2, r3], [-1, r2])].map(([a, b, c]) => [a, 3 * b, c]))) / det(M),
    shoelace(quad),

    run,
    base7(parseInt('650103', 7) % parseInt('325', 7)),
    groups(ints(1, 60), 3).find(([a, b, c]) => nearly((1 / a + 1 / b + 1 / c) % 1, 0) || nearly((1 / a + 1 / b + 1 / c) % 1, 1)),

    null,
    ((12 / 7) * 16) - 7,
    16 * (9 / (9 + 15)),
  ]);
  const malamala = (a, b, c) => a + b - a * c;
  const swapped = [mix([1, r1], [4, r3]), mix([1, r2], [-3, r1], [1, r3]), mix([5, r3])].map(([a, b, c]) => [a, c, b]);
  checkPaper('1992-10', [
    malamala(4, malamala(2, 3, 5), malamala(3, 2, 5)),
    100 * (1 - (40 * 1.105) / (40 * 1.3)),
    ints(1, 49).filter((n) => factors(n) % 2).length,

    ints(-99, 99).filter((x) => Math.abs(2 * x - 1) >= Math.abs(3 * x + 12)).length,
    (x) => below(0, x * x - 3 * x - 4) && atMost(0, x + 2),
    (x) => x !== -1 && x !== 5 && below((2 * x + 3) / ((x + 1) * (x - 5)), -1 / (x + 1)),

    roots((x) => det([[x + 3, 1], [4 * x + 5, x - 1]])).reverse(),
    (3 * det(swapped)) / det(M),
    det([[38, 20, 30, 11], [3, 36, -11, -2], [9, 0, 6, 3], [22, 17, 19, 6]]),

    `${Math.floor((4 * 60 + 37 + 3 * lcm(18, 15)) / 60)}:0${(4 * 60 + 37 + 3 * lcm(18, 15)) % 60} pm`,
    Math.max(...ints(1, 40).flatMap((m) => ints(1, 40).filter((n) => gcd(m, n) === 1).map((n) => gcd((20 * m) ** 4, (20 * n) ** 3)))),
    firstInt((n) => Number.isInteger(Math.sqrt(14 * n)) && nearly(Math.cbrt(21 * n) % 1, 0) && Math.round(Math.cbrt(21 * n)) ** 3 === 21 * n),
  ]);
});

test('the 1993 answers match the problems', () => {
  const star = (a, b) => (a + b) / 4;
  const k = Math.sqrt(3 * 3 + 7) / (3 * 5 - 2 * 6) ** 2;
  const pages = (n) => sum(ints(1, n).map((p) => String(p).length));
  const constant = (a, b) => [(2 * Math.sqrt(b)) / a ** 2, b / a ** 2].every((c) => nearly(c, 4 / 9));
  checkPaper('1993-10', [
    Math.abs(star(star(3, 5), 6) - star(3, star(5, 6))),
    ints(-20, 20).flatMap((a) => ints(1, 20).map((b) => [a, b])).filter(([a, b]) => a && constant(a, b)).reverse(),
    ints(-50, 50).filter((d) => nearly(Math.sqrt(3 * 20 + 7 * 28), k * (3 * 8 - 2 * d) ** 2)),

    roots((x) => Math.abs(x + 9) - 3 * x - 5, 2),
    (x) => below(x * x * (x - 1) ** 2 * (x - 3), 0),
    (x) => below(Math.abs(x * x - 5 * x), 6),

    transpose([[4, 0, 3], [2, 1, 1]]).map((row) => row.map((n) => n / 3).map((n) => (Number.isInteger(n) ? n : `${Math.round(3 * n)}/3`))),
    roots((x) => det([[2, x], [3, 1]]) * det([[4, x], [1, 4]]) - 232, 3).reverse(),
    det([[3, 0, 1, 1], [1, 1, 0, 1], [2, 0, 1, 1], [1, 2, 1, 1]]),

    ints(1, 19).filter((n) => gcd(n, 20) === 1).length,
    Math.max(...ints(0, 9).filter((d) => below(0.68 + d / 1000, 3 / 5 + 2 / 25 + 1 / 125))),
    firstInt((n) => pages(n) === 1992, 690),

    (3 / (Math.sqrt(3) / 2)) ** 2 / 3 ** 2,
    10 / 8,
    10 / (Math.sqrt(108 / 36) - 1),
  ]);
  const [s, l] = solve([[3, 4], [5, 3]], [84, 85]);
  const wind = (560 * 0.5 + 260) / 13.5;
  checkPaper('1993-12', [
    2 * s + 5 * l,
    [wind, 6.5 * (560 + wind)],
    solve([[1, 1, 1], [4, 2, 1], [1, -1, 1]], [2, -3, 0]),
  ]);
});

test('the 1994 and 1995 answers match the problems', () => {
  const star = (x, y) => (x + y) / (x - y);
  const [A, B] = [[[2, -1], [3, 0]], [[-3, 2], [0, 1]]];
  const gap = ([a, b]) => lcm(a, b) - gcd(a, b);
  const pairs = groups(ints(1, 39), 2);
  checkPaper('1994-10', [
    star(7 / 3, 7 / 8) - star(5 / 6, 7 / 5),
    40 / (30 / 4 - 20 / 3),
    pairs.reduce((best, p) => (gap(p) > gap(best) ? p : best)),

    roots((w) => Math.abs(w * w + 2 * w) - w - 2, 2),
    (x) => x !== 3 && x !== -2 && below(4 / (x + 2) - 2, x / (x - 3)),
    (x) => x > 0 && atMost(6, Math.abs(4 * x - 5 - (8 - 2 * x))),

    combine(times(A, B), 1, times(B, A), -1),
    solve([[3, 2], [-4, -3]], [-4, 7]).map((n) => 1 / n),
    det(combine([[-2, 31], [0, 1]], 1, [[4, -2], [1, 3]], -1)) / det([[-2, 5], [1, 2]]),

    999 - 100,
    ints(1112, 4443).filter((n) => n % 6 === 0).length,
    Math.max(...ints(10, 99).filter((n) => n % 3 === 2 && n % 4 === 1 && n % 5 === 3)),

    (16 / 3) * (5 / 3),
    125 * (78 / 65) ** 3,
    Math.hypot(5, 5 * tan(atan(12 / 5) / 2)),
  ]);

  const triangle = (a, b) => (2 * b - a) / (a - b);
  const letters = orders([1, 2, 3, 4, 5]).find(([a, b, c, d, e]) => b < e && d > e && a > c && a * c === 3);
  const sigma = (n) => sum(factorList(n));
  const trios = ints(2, 13).flatMap((a) => ints(a, 13).flatMap((b) => ints(b, 13).map((c) => [a, b, c])));
  const fewer = (c, d) => (c - d) / (c + d);
  const [low, high] = solve([[2400, 2800], [2800, 2400]], [3308, 3348]).reverse();
  assert.ok(low < high);
  checkPaper('1995-10', [
    fewer(4, triangle(3, 2)),
    ints(1, 3).flatMap((n) => ints(1, 6).map((p) => [n, p])).filter(([n, p]) => 5 * n + 3 * p === 20).map(([n, p]) => [3 * n, 5 * p]),
    [1994, (22272 / 1.16) * (1 - 1 / 1.2) - (22272 - 22272 / 1.16)],

    firstInt((x) => !(-37 * x - 32 >= -3 * x + 95), -50),
    letters[0] * letters[1] + letters[1] * letters[3] + letters[3] * letters[2],
    (x) => x !== -3 && atMost(3 * x - 2, Math.abs(x + 5)) && below(2 / (x + 3), 1),

    times([[6, 3, 2], [5, -1, 4]], [[4, -3], [2, 5], [1, 2]]),
    low,
    roots((x) => det([[x, 5, -1], [2, -2, x], [-1, x + 3, -x]]) + 31),

    ints(7, 99).filter((a) => a * a - (a - 6) ** 2 === 72).map((a) => a ** 3 - (a - 6) ** 3),
    2610.72 / 0.4 / (7.4 * 8.4) / 7,
    Math.min(...trios.filter((t) => sum(t.map(sigma)) === 14).map(sum)),

    84 * ((18 / 6) ** 2 - 1),
    (10 * 20) / 12 + 10,
    12 ** 2 / 9 - 9,
  ]);
});

test('the 1996 to 1999 answers match the problems', () => {
  const wedge = (x, y) => x * x + y * y;
  const inverse = ([[a, b], [c, d]]) => [[d, -b], [-c, a]].map((row) => row.map((n) => n / (a * d - b * c)));
  checkPaper('1996-10', [
    roots((z) => z + 2 * z + 2 * z - 35),
    ints(-300, 300).filter((x) => Math.abs(Math.sqrt(wedge(x, 73) + 146 * x) - 200) < 1e-9).reverse(),
    (100 * (25 + 30 - (100 - 60))) / 25,

    (x) => below(10 * x + 3, 3 * x + 10),
    ints(-20, 20).filter((x) => Math.abs(x - 3) < 2),
    (x) => below(-12, (x + 3) * (x * x - 4)),

    roots((x) => det([[x, 3, 2], [4, 1, 1], [5, 2, 0]]) + 11),
    17 - 24 + 29,
    times([[4, 2], [8, 3]], inverse([[3, 5], [3, 6]])),

    parseInt('33', 6) + parseInt('22', 6),
    lcm(96, 28) / 96 + lcm(96, 28) / 28,
    firstInt((x) => x % 6 === 1 && x % 7 === 1 && x % 5 === 4),

    (6 / 7) * 10,
    100 * ((7 / 2) * (3 / 2) * (2 / 5)) ** 2,
    perimeter([[0, Math.sqrt(48)], [-3, 3 * Math.sqrt(3)], [0, 0], [12, 0]]),
  ]);
  const mondays = ['July 14', 'July 21', 'July 28', 'August 4', 'August 11', 'August 18'];
  checkPaper('1997-10', [
    Number((parseInt('201', 5) - parseInt('44', 5)).toString(5)),
    mondays.find((_, i) => 1 - 0.8 ** (i + 1) > 2 / 3),
    '2 + 22 ÷ 2',

    (x) => atMost(10, 3 - 4 * x),
    (x) => x > 0 && atMost(Math.abs(x - 5 / 6) / x, x / 6),
    multiply([1, -2, 1], [-2, 1]).map((n) => 3 * n).slice(1).reverse(),

    [det([[1, 5], [2, 6]]), det([[1, 2], [2, -1]])],
    times([[4, 3], [1, 0], [0, 2]], [[2, 1, 1], [1, 2, 3]]),
    sum(solve([[-1, 1, 2, 3], [1, 1, -1, -1], [0, 1, 1, 1], [-1, 2, -1, 0]], [6, -2, 3, 1])),

    sum(primes.filter((p) => 1147 % p === 0)),
    firstInt((n) => factors(n) === 2 && /^[2357]{3}$/.test(n) && new Set(String(n)).size === 3, 100),
    factors(150 * 60 * 90),

    shoelace([[5, 12], [10.5, 6], [8, 0], [2.5, 6]]),
    12 * 1.5 ** 2 - 12,
    2 * 9 + 2 * Math.sqrt(9 * 16),
  ]);
  assert.equal(Math.hypot(9, Math.sqrt(9 * 16)), 15);

  const op = (a, b) => a * Math.sqrt(7 + b);
  const odds = (x) => sum(ints(1, x).filter((n) => n % 2));
  const spent = ints(0, 6).flatMap((a) => ints(0, 11).map((b) => [a, b])).find(([a, b]) => 29 * a + 17 * b === 196);
  const digit = ints(0, 16);
  const [t, y] = digit.flatMap((a) => digit.map((b) => [a, b])).find(([a, b]) => (
    3 * 289 + 4 * 17 + 11 + 7 * 289 + a * 17 + 5 + 3 * 289 + 5 * 17 + 10 + 2 * 289 + b * 17 + a === 16 * 289 + a * 17));
  checkPaper('1998-10', [
    op(op(2, 2), op(3, 2)),
    odds(odds(12) + odds(16)),
    ints(2, 10).reduce((mean, n) => (mean + n) / 2, 1),

    (x) => below(2 - x, x - 2),
    ints(-60, 60).filter((x) => Math.abs(x + 3) > Math.abs(5 - 2 * x)).length,
    roots((x) => [1, 2, 3, 4].reduce((inside) => Math.abs(1 - inside), x)),

    roots((x) => 1 + 2 * x + 9 - 20),
    (assert.deepEqual(solve([[2, 1], [1, 5]], [75, 114]).map(Math.round), [29, 17]), sum(spent)),
    roots((w) => det([[w, 1, w], [1, w, 1], [1, 1, w]]), 2).reverse(),

    firstInt((p) => primes.includes(p) && primes.some((r) => r > p && primes.includes(p + r))),
    Number((2 * t + 3 * y).toString(17)),
    ints(1, 60).reduce((x) => Math.sqrt(12 + x), 0),

    9 * (2 / 3),
    distance([0, 0], [32, 24]),
    Math.min(3, 4, 5) * Math.sqrt(1 / 2),
  ]);
  const nextPrime = (n) => firstInt((k) => ints(2, k - 1).every((d) => k % d), n + 1);
  const oddSum = (x, z) => sum(factorList(x + z).filter((n) => n % 2));
  const evenSum = (x, z) => sum(factorList(x + z).filter((n) => n % 2 === 0));
  checkPaper('1999-10', [
    nextPrime(nextPrime(53) + nextPrime(29)),
    128 / (1.4 * 0.8 * 0.9 - 1),
    evenSum(oddSum(29, 31), oddSum(43, 11)),

    (v) => below(4 ** 2 + 4 * 0, v) && below(v, 7 ** 2 + 4 * 5),
    (x) => atMost(0, x ** 4 - 4 * x ** 3 + 16 * x - 16),
    (x) => x !== 0 && x !== -2 && atMost((x + 3) / x - (x + 5) / (x + 2), (3 * x + 1) / (x * x + 2 * x)),

    roots((a) => 3 - a - 1),
    sum([7 * 60, 8 * 55]),
    roots((x) => det([[x + 2, 2, -x], [x, -1, 2], [-1, x + 1, -3]]) + 44, 2).filter((x) => x > 0),

    firstInt((n) => sum(factorList(n)) - n > n),
    primes.find((k) => Number.isInteger(Math.sqrt(sum(primesTo(k))))),
    (91 * 67 * 528) % 15,

    Math.round((30 / 2.5) * (3 + 5 / 16)),
    128 * (21 / 28) ** 2,
    zero((d) => (180 - d) / 2 + 2 * (180 - d) - 180, 0, 180),
  ]);
});

test('the 2000 to 2002 answers match the problems', () => {
  const at = (a, b) => a / b - b / a;
  const hash = (a, b) => a / b + a;
  const letters = ints(0, 999).map((n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]).find(([a, b, c]) => 702 + 10 * a - 480 - b === 100 * c + 73);
  const mountain = (n) => { const [a, b, c, d, e] = String(n); return a < b && b < c && c > d && d > e; };
  const sets = (n, from = 1) => (n === 1 ? [[]] : factorList(n).filter((d) => d >= from && d > 1).flatMap((d) => sets(n / d, d + 1).map((s) => [d, ...s])));
  checkPaper('2000-10', [
    sum(letters),
    Math.sqrt(Math.sqrt(3 * 48) * 75),
    roots((v) => hash(hash(v, 6), at(4, 2)) - 21, 10),

    sum(ints(-300, 300).filter((v) => Math.abs(5 + v) <= 100).filter((_, i, list) => i === 0 || i === list.length - 1)),
    (x) => below(5, Math.abs(3 * x - 7)) && atMost(Math.abs(7 - x), 5),
    ints(-50, 50).filter((x) => x * x / 2 - 8 < -Math.abs(x - 4)),

    det([[3 / 7, 5 / 7], [4 / 5, 2 / 3]]) - det([[3 / 5, 4 / 5], [5 / 7, 2 / 3]]),
    sum(combine(times([[3, -2, 1], [1, 2, -3]], [[2, 3], [1, 1], [3, -2]]), 1, [[4, 3], [2, 6]], -1).flat()),
    20 * (roots((r) => 20 * (r + 1) - 16 * (r + 2))[0] + 1),

    (5 * 12) % 7,
    Math.min(...sets(84).map(sum)),
    ints(70001, 99999).filter(mountain).length,

    (10 * 60) / 25,
    roots((x) => (x - 1) ** 2 + x ** 2 - (x + 1) ** 2).filter((x) => x > 1)[0],
    Math.sqrt(15 ** 2 + 21 ** 2 - (2 * 15 * 21 * (25 + 49 - 81)) / (2 * 5 * 7)),
  ]);
  const A = (x) => [[-1, 2], [1, x]];
  checkPaper('2001-10', [
    firstInt((n) => n + 1 - 4 === 5),
    1 + 2 / (1 + 3 / (1 + 4 / (1 + 5))),
    (2137 * 2136 - 2137 ** 2) / (2137 / (2136 - 2137)),

    (x) => atMost(Math.abs(2 * x + 3), 4 * x - 1),
    (x) => below(x * x - 3 * x, 2 * x),
    roots((x) => Math.abs(Math.abs(x - 1) - Math.abs(x + 1)) + Math.abs(x) - 4, 6).reverse(),

    (assert.deepEqual(times([[2, 1, 3], [1, -1, 1]], [[2, 3], [4, 5], [0, -1]]), [[8, 8], [-2, -3]]), 0 - 1),
    solve([[2, 1, 1], [1, -1, -1], [1, -2, -3]], [8, 1, -1]),
    roots((x) => det(combine(times(A(x), A(x)), 1, A(x), 2)) + 3, 2).reverse(),

    sum(primes.filter((p) => p > 30 && p < 60 && ((primes.includes(p + 2) && p + 2 < 60) || (primes.includes(p - 2) && p - 2 > 30)))),
    ints(301, 399).filter((n) => factors(n) % 2).reduce((a, b) => b - a),
    factors(lcm(2 ** 4 * 3 ** 5, 2 ** 2 * 3, 2 * 3 ** 6)) * 8,

    (15 * 4) / 12,
    ({ n }) => (1.2 / 1.5) * n,
    12 / (1.2 / 1.5) ** 2 - 12,
  ]);
  const V = [-10, 0];
  const Z = [-38, -48];
  const spot = meet(through([0, 0], [-20, -48]), through(V, Z));
  checkPaper('2002-10', [
    ((x, v) => (x - v - x) - -v)(5, 2),
    Number((parseInt('345', 7) * parseInt('36', 7)).toString(7)),
    ints(1, 60).reduce((x) => (2 * x + 1) / 4, 9),

    (x) => below(Math.abs(2 - x), Math.abs(4 - x)),
    firstInt((x) => Math.abs(x - 5) < 3 && Math.abs(x - 3) < 5, -20),
    ints(1, 60).flatMap((n) => ints(1, 60).filter((d) => gcd(n, d) === 1 && 10 * n < 7 * d && 7 + d < 10 + n)).length,

    sum(solve([[1, -1, 0, 0], [0, 1, -1, 0], [0, 0, 1, -1], [1, 0, 0, 1]], [5, -7, 9, -3])),
    solve([[2, 2, -1], [-3, 5, 5], [7, -7, 6]], [1, -30, 69])[0],
    sum([[-5, 5], [7, -8]].flatMap((column) => solve([[2, -1], [-3, -1]], column))),

    3 * roots((h) => 4 * h + 6 * h - 80)[0],
    lcm(16, 15, 14, 13, 12),
    firstInt((n) => factors(n) === 20),

    10 + 15 + (16 * 5) / 4,
    ({ x }) => 400 / x,
    distance([0, 0], spot),
  ]);
});

test('the 2003 to 2005 answers match the problems', () => {
  const op = (a, b) => (a + b) ** 2 - (b + a * a);
  const cos = (12 ** 2 + 15 ** 2 - 19 ** 2) / (2 * 12 * 15);
  const [u, v] = solve([[5, -2], [15, -4]], [-6, -6]);
  checkPaper('2003-10', [
    op(op(1, 2), 3),
    roots((x) => 3 * (4 + x) - x * x - 2).filter((x) => x > 0),
    16 / (1.2 * 0.9 - 1),

    Math.max(...ints(0, 60).filter((x) => Math.abs(3 * x - 7) < 25)),
    (x) => atMost(2 * x + 1, Math.abs(3 * x - 2)),
    (x) => x !== 1 && x !== 2 && below(1 / (x * x - 3 * x + 2), 2 / (x - 1) - 1 / (x - 2)),

    sum(combine([[7, 2], [-3, 1], [5, 8]], 3, [[9, 3], [4, -2], [4, -3]], 2).flat()),
    shoelace([[3, 7], [2, 1], [5, -5]]),
    solve([[1, 1], [1, -1]], [1 / u, 1 / v]),

    lcm(48, 84),
    ints(401, 499).filter((n) => n % 7 === 6 && n % 5 === 4),
    sum(ints(1, 200).filter((n) => factors(n) === 12).slice(0, 2)),

    `${Math.floor((140 * 64) / 160 / 12)} feet ${((140 * 64) / 160) % 12} inches`,
    Math.round(142 * (73 / 64) ** 3),
    Math.sqrt(35 ** 2 + 28 ** 2 - 2 * 35 * 28 * cos),
  ]);
  const product = (n, k) => ints(1, k).reduce((p, i) => p * (1 + n / i), 1);
  const reach = (list) => new Set(list.reduce((all, w) => all.flatMap((n) => [n - w, n, n + w]), [0]));
  assert.ok(ints(1, 40).every((n) => reach([1, 3, 9, 27]).has(n)));
  checkPaper('2004-10', [
    5 ** 2 - 2 ** 5,
    (4 * (2 ** 2 - 3 ** 2) - 1) ** 2 - 1,
    product(17, 19) / product(19, 17),

    (y) => atMost(Math.abs(6 - (y - 3)), 9),
    (m) => below(2 * m, m * m),
    (x) => atMost(Math.abs(x - 2), 3 * x),

    solve([[1, -1], [1, 1]], [6, -2]),
    solve([[-1, 2], [3, 4]], [-6, 8]),
    det(times([[-7, 4], [-9, -4]], [[3, 3], [0, 3]])),

    ints(10, 99).find((n) => Math.abs((Math.floor(n / 10) + (n % 10)) - Math.cbrt(n) ** 2) < 1e-9),
    ints(1, 99).filter((n) => n.toString(4).length === 3 && n.toString(3).length === 3).length,
    [1, 3, 9, 27],

    360 - 180 - (180 - 2 * 70),
    (4 / 6) ** 2,
    zero((s) => (15 - s) / 15 - s / 10, 0, 10),
  ]);
  const star = (a, b) => b * b - a * b;
  const wedge = (m, p) => 2 * m * p + m * m;
  const A = [[1, 0, 1], [0, 1, 1], [-1, -1, -1]];
  assert.deepEqual(times([[2, 3, 1], [0, 1, 2]], A), [[1, 2, 4], [-2, -1, -1]]);
  for (const b of [-3, 0, 8]) assert.equal(((16 + b) / 2 - b / 2) / 2, 4);
  checkPaper('2005-10', [
    Math.round(1295 * 0.8 + 1295 * 0.05) / 100,
    wedge(star(2, 4), star(4, 2)),
    zero((a) => ((a + 6) / 2 - 3) / 2 - 4, 0, 50),

    roots((x) => Math.abs(2 * x - 1) - Math.abs(3 * x + 2), 5),
    (x) => below(x ** 3 - 2 * x, x * x),
    (x) => below(x * Math.abs(x - 1), x),

    roots((x) => x * det([[x, 1], [1, 1]]) - 6).reverse(),
    sum(solve([[2, 1, 0], [0, 1, 1], [1, 0, 2]], [8, 1, 6])),
    det(A),

    sum(ints(80, 100).filter((n) => factors(n) === 2)),
    Math.min(...factorList(572).filter((x) => x % 4 === 0).flatMap((x) => factorList(572).filter((y) => gcd(x, y) === 4 && lcm(x, y) === 572).map((y) => x + y))),
    ints(1, 4).flatMap((x) => ints(1, 3).filter((y) => 5 * x + y === 16 * y + 5).map((y) => x + y)),

    [1 + 3 * (3 - 1), 2 + 3 * (5 - 2)],
    (6 * 6) / 8,
    2 * Math.cbrt(9),
  ]);
});

test('the 2006 to 2009 answers match the problems', () => {
  const circle = (x, y) => x + y + 1;
  const ssn = orders([2, 4, 5, 7, 9]).map((rest) => Number(`3816${rest.join('')}`)).filter((n) => ints(1, 9).every((k) => Number(String(n).slice(0, k)) % k === 0));
  assert.equal(ssn.length, 1);
  for (const [x, y] of [[1, 0], [2, -1], [3, 0], [2, 1]]) assert.equal(Math.abs(x - 2) + Math.abs(y), 1);
  assert.deepEqual(times([[1, 0, 2], [3, 1, 1], [4, 1, 2]], [[2, 4], [1, 0], [3, 1]]), [[8, 6], [10, 13], [15, 18]]);
  checkPaper('2006-10', [
    circle(circle(circle(1, 2), 3), circle(circle(4, 5), 6)),
    ({ b }) => b,
    ints(-200, 200).filter((x) => 1 - 2 * (1 - 2 * x) < 0 && 1 - 2 * (1 - 2 * x) >= -100).length,

    roots((k) => Math.abs(7 + 5 * k) - 17, 5).filter((k) => k > 0),
    (() => { const all = roots((x) => Math.abs(2 - Math.abs(2 - Math.abs(2 - x)))); return sum(all) / all.length; })(),
    [2, 1],

    det([[det([[1, 2], [3, 4]]), det([[5, 6], [7, 8]])], [det([[9, 10], [11, 12]]), det([[13, 14], [15, 16]])]]),
    zero((jim) => jim - 6 - (16 / 17) * (jim - 2), 0, 100),
    0 + 2 + 4,

    2 * factors(48),
    ssn[0],
    Math.max(...ints(2, 2000).filter((p) => (2 ** 20 - 1) % p === 0 && factors(p) === 2)),

    6 * (1 + 5 / 2.5 + 5 / 2),
    34 + 28 + (1 - 28 / 34) * 46,
    18 * Math.SQRT2 * (4 / 3) ** 3,
  ]);
  const power = (a, b) => 3 * a - 2 ** b;
  const swap = (c, d) => 3 * c * c - 4 * d;
  assert.ok(Math.abs(swap(1, -7 / 3) - swap(-7 / 3, 1)) < 1e-9);
  checkPaper('2007-10', [
    power(power(6, 4), 2),
    1 - 7 / 3,
    37.8 / (0.8 * 0.75 * 1.4),

    firstInt((x) => (x + 2) / 3 - 0.4 * (3 * x - 1) < (4 * (2 * x + 1)) / 15, -60),
    (x) => atMost(Math.abs(3 * x - 5), 5 * x + 8),
    (x) => below(0, x * x - x - 12) && below(6 * x * x - 47 * x + 80, 0),

    2 * det([[7, 9], [5, 7]]) - det([[2, 3, 4], [4, 3, 2], [-1, 2, -3]]),
    combine([[3, 5], [7, 2]], 1, times([[2, 5, 3], [5, -1, 6]], [[3, -2], [2, 3], [3, -2]]), 1),
    solve([[5, 3, -2], [3, 2, 3], [4, -1, -7]], [-1, 7, 2]),

    sum(ints(40, 65).filter((n) => factors(n) === 2)),
    Number((parseInt('624', 8) * parseInt('56', 8)).toString(8)),
    ints(501, 999).filter((n) => n % 6 === 5 && n % 7 === 6).filter((_, i, all) => i === 0 || i === all.length - 1),

    (32 + 28 + 44) * (12 / 48),
    (25 * 39) / (39 + 36),
    64 * Math.cbrt(14580 / 1280) ** 2,
  ]);
  const square = (a, b) => a * a - a * b + b * b;
  const [m, n] = solve([[1, 3], [6, 9]], [5, 21]);
  assert.deepEqual([8 * m + 2 * n, 3 * m + n].map(Math.round), [18, 7]);
  const primeList = (k) => { const p = ints(2, k).find((d) => k % d === 0); return p ? [p, ...primeList(k / p)] : []; };
  checkPaper('2008-09', [
    square(4, square(3, 2)),
    ints(10000, 99999).find((k) => 10 * k + 1 === 3 * (100000 + k)),
    11 * m + 20 * n,

    (x) => below(0, x * x - 6 * x - 7),
    (x) => below(2, Math.abs(3 * x - 1)) && below(Math.abs(3 * x - 1), 8),
    (x) => below(5, Math.abs(x) + Math.abs(x - 2)),

    84 / 2,
    [3, -2].flatMap((x) => [6, -2].map((y) => [x, y])).filter(([x, y]) => x * x - x === 6 && y * y - 4 * y === 12),
    det([[2, -4, 7, 3], [0, 5, 1, -2], [-2, 1, 0, -3], [0, -6, 4, 2]]),

    Math.max(2 ** 100, 3 ** 75),
    ints(100, 999).filter((k) => /^[2357]{3}$/.test(k) && new Set(String(k)).size === 3 && primeList(k).length === 4 && sum(primeList(k)) === 30),
    new Set(primeList(parseInt('231', 4) * parseInt('120', 4))).size,

    (19 * 36) / 4,
    0.6 * 27,
    [zero((x) => (5 / 3) * x + 11 - 2 * (x + 2), 0, 50), zero((y) => 3 * y - 9 - 2 * y - 6, 0, 50)],
  ]);
  const step = (a, b) => a * b - 2 * b;
  assert.equal(step(2 * 3, 6), step(6, 2 * 3));
  checkPaper('2009-10', [
    1386 / 3003,
    ({ n: k }) => k / 2 - k,
    ints(-60, 60).filter((x) => [16, 25, 36, 49, 64, 81].includes(x * x - 2 * (x + 5))).map((x) => 2 * x + 5).reverse(),

    ints(-60, 60).filter((x) => 3 * x < x + 6 && x + 6 < 3 * x + 5),
    roots((x) => Math.abs(x * x - 2) - x),
    (x) => below(Math.abs(x * x - 5 * x + 6), Math.abs(x * x + x - 6)),

    times([[-1, 0, -1], [1, 2, 3]], [[3, 7, 1], [4, 5, -1], [3, 1, 0]]),
    sum(solve([[3, -2, 5], [-1, 1, -3], [-1, 2, -1]], [14, 10, -2])),
    ints(0, 400).filter((x) => Math.abs(det([[Math.sqrt(x), 2, 0], [3, -1, Math.sqrt(x)], [1, -1, 1]]) - 14) < 1e-9),

    lcm(1176, 378),
    factors(2 * 5 ** 2 * 7 ** 4) * 5,
    ints(2, 63).filter((p) => factors(p) === 2 && factors(128 - p) === 2).map((p) => [p, 128 - p]),

    4 + 25,
    (4 / 3) * Math.PI * Math.sqrt(9 / 4) ** 3,
    perimeter([[0, 0], [10, 0], ...[1, 2, 3].map((k) => [10 * 0.8 ** k * Math.cos(k * Math.atan(6 / 8)), 10 * 0.8 ** k * Math.sin(k * Math.atan(6 / 8))])]),
  ]);
});

/**
 * A State Meet's answers, each worked out another way: 18 for the individual rounds and 16 for the Team Rounds, as in
 * checkPaper, and for each relay five [answer, rule] pairs, where rule(answer, X) is the number to pass back.
 */
function checkState(year, { individual, relays, team }) {
  const questions = paperQuestions(paperById(`${year}-state`));
  const of = (kind) => questions.filter((q) => q.kind === kind);
  checkAnswers(of('individual'), individual);
  checkAnswers(of('team'), team);
  assert.deepEqual(of('relay').map((q) => q.key), relays.flatMap(() => SEATS));
  relays.forEach((seats, i) => {
    const mine = of('relay').slice(5 * i, 5 * i + 5);
    checkAnswers(mine.map((q) => ({ ...q, answer: q.own })), seats.map(([own]) => own));
    let x;
    checkAnswers(mine, seats.map(([own, rule]) => { x = rule(own, x); return x; }));
  });
}

test('the 1998 State Meet answers match the problems', () => {
  const steps = (t) => (t + 3) / (3 * t - 1) + (8 * t * t + 8 * t + 2) / (3 * t * t - 7 * t + 2) - (2 * t + 3) / (t - 2);
  const median = (long, short) => (long + short) / 2 - short;
  const couples = (n) => orders(ints(1, 2 * n)).filter((row) => ints(0, n - 1).every((k) => Math.ceil(row[2 * k] / 2) === Math.ceil(row[2 * k + 1] / 2))).length;
  assert.equal(couples(3), 48);
  const ellipse = (x, y) => 9 * x * x + 16 * y * y + 36 * x - 96 * y + 36;
  const [right, top] = [[zero((x) => ellipse(x, 3), -2, 20), 3], [-2, zero((y) => ellipse(-2, y), 3, 20)]];
  const angle = (a, b, c) => (a * a + b * b - c * c) / (2 * a * b);
  const square = (fits, from) => firstInt((n) => Number.isInteger(Math.sqrt(n)) && fits(n), from);
  const up = (a) => square((n) => n > a);
  const down = (a) => Math.max(...ints(1, a - 1).filter((n) => Number.isInteger(Math.sqrt(n))));
  const cut = zero((x) => (12 - x) * (7 - x) - 0.9 * 84, 0, 7);
  const d = zero((x) => sum(ints(0, 7).map((k) => 15 + k * x)) - sum(ints(8, 11).map((k) => 15 + k * x)), 0, 99);
  const both = (x) => { const [l, r] = [x ** (8 / x) / x, x * x ** x]; return nearly(l, r); };
  const signs = orders(['+', '-', '*']).map(([a, b, c]) => new Function(`return 2 ${a} 5 ${b} 2 ${c} 8`)());
  const vertex = zero((x) => distance([x, 2.5 * x + 1], [6, -1]) - distance([x, 2.5 * x + 1], [10, 5]), -50, 50);
  const rad = (n) => n * degrees;
  checkState(1998, {
    individual: [
      zero((c) => det([[c + 2, 3], [4, -2]]) - det([[1, 2], [-3, c]]) + 34, -99, 99),
      solve([[1, 1], [2, 3]], [16, 38]),
      zero((y) => Math.sqrt(y + 2 * Math.sqrt(y) + 1) - 4, 0, 99),
      (5 * 12 * 100) / (6 * 12 + 3),
      sum([1, 2, 3, 4].map((k) => (12 * k) / 5)),
      sum(ints(0, 14).map((k) => 16 + 32 * k)),
      ints(1980, 1989).find((n) => n % 13 === 0) - 13,
      solve([[2, 1], [3, 4]], [5, 0]),
      zero((x) => x / 280 + x / 220 - 5, 0, 5000),
      ({ t }) => steps(t),
      lcm(...ints(1, 9).map((n) => 10 * n)),
      Math.log2(1 / 8) + Math.log2(1),
      Math.log(81) / Math.log(Math.sqrt(27)),
      100 - (9.99 * 100) / 12,
      (3 / 4) * 2 * (Math.PI / 3) * (49 - 9) * 3,
      -2 + 2 * (-((-2) ** -2) + 2),
      18 / Math.sqrt(3),
      (() => { const [a, b] = solve([[1, 1], [-1 / 2, 1]], [-13, 2 / 8 - 11 / 4]); return -2 * a + b; })(),
    ],
    relays: [
      [[Math.max(...ints(-50, 50).filter((t) => Math.abs(1 - t / 2) < 5)), (a) => a], [median(54, 32), (b, x) => 2 * (x + b)],
        [zero((ml) => (45 + ml) / (150 + ml) - 0.4, 0, 999), (c, x) => 2 * c - x], [couples(3), (got, x) => Math.sqrt((got * x) / 2)],
        [sum(solve([[4, -3], [-3, 2]], [-1, 2])), (e, x) => (x / 2) * (3 / e)]],
      [[Math.max(...ints(-50, 50).filter((t) => Math.abs(3 - 2 * t) < 7)), (a) => a], [median(35, 17), (b, x) => Math.sqrt(b * x)],
        [zero((ml) => 32 / (80 - ml) - 0.5, 0, 70), (c, x) => (3 * c) / x], [24 * 2 ** 4, (got, x) => Math.sqrt(got / (3 * x))],
        [sum(solve([[2, -1], [-3, 1]], [8, -11])), (e, x) => (x + 8 * e) / 4]],
      [[down(up(20) * up(8)), (a) => a], [zero((x) => x * (x + 24) - 256, 0, 99), (b, x) => x / (b - 4) + 1],
        [firstInt((n) => nearly((1 / n + 1 / (n + 1)) / 2, 9 / 40)), (c, x) => (25 * c) / x], [distance(right, top), (got, x) => x ** got], [angle(8, 10, 12), (e, x) => 2 * e * x]],
      [[up(down(20) * down(8)), (a) => a], [zero((x) => x * (x + 12) - 64, 0, 99), (b, x) => (x - 1) / b],
        [firstInt((n) => nearly((1 / n + 1 / (n + 2)) / 2, 7 / 48)) + 2, (c, x) => (x - 12) * (c + 2)], [4 * distance(right, top), (got, x) => x / got + 4], [angle(10, 12, 8), (e, x) => 5 + e * x]],
    ],
    team: [
      (v) => (v.c * v.t) / (v.c - v.v),
      216 - zero((x) => 90 + 4 * x + (180 - x + 36) - 720, 0, 180),
      [12 - cut, 7 - cut].map((n) => Math.round(n * 100) / 100),
      [3, -3].map((a) => { assert.equal(2 * a * a + 5, 23); return a; }),
      15 + 11 * d,
      8 ** (27 ** (3 ** -1)) / 2,
      [1, 5].map((k) => { assert.ok(nearly(2 * Math.cos((k * Math.PI) / 6) ** 2 - 3 * Math.cos((k * Math.PI) / 3), 0)); return (k * Math.PI) / 3; }),
      ints(-20, 20).filter((x) => x && both(x)).sort((a, b) => Math.abs(a) - Math.abs(b)),
      3.5 * 4 * 5.75 * 4,
      roots((p) => 2 - (3 * p) / (p - 4) - 14 / (p + 7)).reverse(),
      firstInt((x) => x / (1 - 2 / 5) > 28),
      zero((c) => choose(8, 3) * c ** 5 * (1 - c) ** 3 - choose(8, 4) * c ** 4 * (1 - c) ** 4, 0.3, 0.9),
      signs.filter((n) => n >= 0).length / 6,
      [vertex, 2.5 * vertex + 1],
      (Math.sin(rad(9)) * Math.cos(rad(21)) - Math.cos(rad(171)) * Math.cos(rad(69))) / (Math.cos(rad(78)) * Math.cos(rad(48)) + Math.cos(rad(12)) * Math.cos(rad(42))),
      ({ x }) => (8 / 3) * (x - 1 + Math.SQRT2) * (x - 1 - Math.SQRT2) * (x - 3),
    ],
  });
});

test('the 1999 State Meet answers match the problems', () => {
  const meet = solve([[3, 5], [8, -4]], [46, 9 + 25 - 1 - 49]); // 3x + 5y = 46, and the same distance from both points
  near(distance(meet, [3, 5]), distance(meet, [-1, 7]));
  const A = [5, 7, 3, 10, 1];
  const time = zero((t) => t / 6 + (t + 1) / 8 + (t - 1) / 4 - 1, 1, 9) * 60;
  assert.equal(Math.round(time), 125);
  const middle = solve([[8, -15], [5, -4]], [3, 18]);
  const [p, q] = solve([[1, -3], [1, -2]], [-2 / 21, 1 / 21]); // 1/(x - y) and 1/(x + y)
  const second = ints(1, 60).flatMap((a) => ints(a, 60).flatMap((b) => ints(8, 60).map((d) => [a, b, 8, d, a + 18])))
    .filter((list) => list[1] <= 8 && list[3] <= list[4] && sum(list) === 60 && ints(1, 60).every((n) => n === 8 || list.filter((m) => m === n).length < list.filter((m) => m === 8).length))
    .map((list) => list[3]);
  const [x, y, z] = [3, 4, 1];
  near((5 * x - 4 * y + 7 * z) / (3 * x - 2 * y + z), 3);
  near((4 * x - 2 * y + 3 * z) / (2 * x + y - 5 * z), 7 / 5);
  const corner = (n) => [8 * Math.cos(n * 45 * degrees), 8 * Math.sin(n * 45 * degrees)];
  const octagon = ints(0, 7).reduce((list, n) => { const [u, v] = list[n]; const [a, b] = corner(n); return [...list, [u + a, v + b]]; }, [[0, 0]]);
  for (const w of [-3, 0, 2, 7]) near(det([[w / 5, (3 * w) / 10, -w / 10], [21, 35, -7], [0.1, 0.2, 0]]), 0);
  checkState(1999, {
    individual: [
      ({ m }) => m / 2,
      [[(2 * 5 + 3 * 2) / 29, (2 * 2 - 3 * 5) / 29]],
      Math.PI * 81 + Math.PI * 9 * Math.hypot(9, 12),
      Math.log(27 ** 2 * 6 ** 6) / Math.log(18),
      2 * Math.sqrt(225 / 9 - 225 / 25),
      64 + 729,
      (5 - 3) / (Math.log(0.2) / Math.log(5) + Math.log(8) / Math.log(4)),
      [[4 * Math.cos(120 * degrees), 4 * Math.sin(120 * degrees)]],
      Math.sqrt(16 ** 2 + (3 + 9) ** 2 - (9 - 3) ** 2),
      [4, 3, -7, -3],
      4 * (-3) ** 2 + 10 * -3 + 9,
      meet,
      (v) => Math.abs(v) !== 2 && atMost(1 / (v + 2), 1 / (v - 2)),
      2 ** new Set([...A, ...A.map((n) => 2 * n - 5)]).size - 1,
      solve([[3, 2], [5, -2]], [(5 + 11) / 2, 24]),
      (3 * 7) / choose(10, 2),
      '2 hours 5 minutes',
      [8, 9, 15, 16].map((n) => { const t = Math.tan((n * Math.PI) / 12); assert.ok(nearly(t ** 4 - 4 * t ** 2 + 3, 0)); return (n * Math.PI) / 12; }),
    ],
    relays: [],
    team: [
      Number((parseInt('120', 3) + parseInt('231', 4) + parseInt('342', 5)).toString(6)),
      (25 * Math.sqrt(25 ** 2 - 7 ** 2)) / 7,
      Number((53n ** 100n + 67n ** 100n + 78n ** 100n) % 10n),
      zero((n) => 3 * 4 * n - n ** 3, 1, 9),
      groups(ints(1, 6), 3).filter((three) => three.includes(1) && three.includes(2) && !three.includes(3)).length / 20,
      [0, 90, 180, 270].map((t) => [middle[0] + 2 * Math.cos(t * degrees), middle[1] + 2 * Math.sin(t * degrees)]),
      solve([[1, -1], [1, 1]], [1 / p, 1 / q]),
      '3:4:1',
      zero((r) => 4 * (r - 25) - 3 * (r + 25) + 120, 0, 500),
      () => true,
      [1, -1].map((n) => { assert.equal(4 + 2 * n * n + n * n + 7, 14); return n; }),
      distance(octagon[0], octagon[3]),
      roots((n) => Math.sqrt(n * n + 5 * n + 13) - Math.sqrt(n * n + 5 * n) - 1).reverse(),
      [8, 1 / 4].map((n) => { near((Math.log(5) / Math.log(8)) * (Math.log(4) / Math.log(25)) + Math.log(4) / Math.log(n), Math.log2(Math.cbrt(n))); return n; }),
      new Set(second).size,
      ({ x: n }) => n ** 7 + n ** 5 - n ** 4 + n ** 3 - n ** 2 - 1,
    ],
  });
});

test('the 2000 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const power = ints(1, 12).reduce(([a, b]) => [a - b, a + b], [1, 0]);
  const f = (n) => (n < 3 ? n : 2 * f(n - 1) + 3 * f(n - 2));
  const product3 = times([[3, 2, -1], [5, 1, -3]], [[2, -1], [3, 4], [-5, 2]]);
  const primeDigits = groups([2, 3, 5, 7], 2);
  const area = Math.sqrt(21 * 8 * 7 * 6);
  const backwards = (n) => [...String(n)].reverse().join('') === String(n);
  const straws = groups([2, 3, 5, 7, 11, 13], 3);
  const a = (n) => ints(2, n).reduce((total, k) => total + Math.floor(k / 2), 1);
  const product = (n) => ints(1, n).filter((d) => n % d === 0).reduce((t, d) => t * BigInt(d), 1n);
  const xy = (512 - 20) / 24;
  const [s, t] = [7, 12];
  assert.deepEqual([s + t, s * t], [19, 84]);
  const pairs = [[4, 3], [6 + Math.sqrt(29), 6 - Math.sqrt(29)]];
  for (const [x, y] of pairs) { near(x + y + x * y, 19); near(x * y * (x + y), 84); }
  checkState(2000, {
    individual: [
      zero((side) => 2 * (side + side / 2) - 12, 0, 99) ** 2,
      power[0] + power[1],
      ints(1, 60).reduce((x) => Math.sqrt(2 * x), 1),
      3 - 2 - 1 / 2 + 1 / 3,
      firstInt((n) => n * n + (n + 1) ** 2 + (n + 2) ** 2 === (n + 3) ** 2 + (n + 4) ** 2),
      f(5),
      product3,
      (3 * 4) / (3 + 4 + 5),
      sum(roots((x) => Math.abs(Math.abs(Math.abs(x - 2) - 4) - 5) - 1)),
      sum(ints(2, 9).map((d) => ints(1, d - 1).filter((n) => gcd(n, d) === 1).length)),
      orders(ints(1, 5)).filter((n) => n[0] < n[1] && n[1] > n[2] && n[2] < n[3] && n[3] > n[4]).length,
      45 ** 2 / 4.05,
      primeDigits.filter((two) => isPrime(sum(two))).length / primeDigits.length,
      zero((r) => (r - 8) ** 2 + 400 - r * r, 9, 999),
      [13, 14, 15].map((side) => (2 * area) / side).find((h) => nearly(h, Math.round(h))),
      5 * 17 - (1 + 2 + 20 + 21),
      zero((d) => sum(ints(0, 7).map((k) => d + 3 * k)) - 100, 0, 99) + 9,
      Math.round(10 * 2 * Math.PI * (1.7 * 36 + 1.5 * 36 + 1.7 ** 2 - 1.5 ** 2)) / 10,
    ],
    relays: [],
    team: [
      [1, 3].map((n) => n * firstInt((x) => (x - 3 * x) ** 2 === 100)),
      ints(701, 2699).filter((n) => factors(n) % 2).length,
      firstInt((n) => !backwards(n) && backwards(n * n)),
      50 * ints(0, 719).map((n) => n / 2).filter((d) => nearly(Math.cos(d * degrees), Math.sin(2 * d * degrees))).length,
      2 * (1 / 2) * 8 * ((2 / 3) * 12),
      pairs.flat(),
      45 - Math.asin(1 / 2) / degrees,
      a(1001),
      roots((x) => Math.abs(x + 2 * x) - 24).reverse(),
      orders(ints(0, 3)).filter((list) => list.every((n, i) => n !== i)).length,
      straws.filter(([p, q, r]) => p + q > r).length / straws.length,
      (11 - 5) / 2,
      80 / 2,
      64 - 2 * xy,
      firstInt((n) => product(n) === BigInt(n) ** 4n, 2),
      (v) => 2 - 2 * v.a,
    ],
  });
  near(2 - (2 * Math.log(5)) / Math.log(15), Math.log(9) / Math.log(15));
});

test('the 2001 State Meet answers match the problems', () => {
  const same = (...counts) => sum(counts.map((n) => choose(n, 2))) / choose(sum(counts), 2);
  const angles = ints(0, 359).filter((t) => nearly(2 * Math.cos(t * degrees) ** 2 + Math.sin(t * degrees) - 1, 0));
  const speed = zero((r) => 7 * (r - 5) - 6 * r - 30, 0, 200);
  const [be, de] = roots((x) => x * (7 - x) - 12);
  const [a, b] = solve([[1, 1], [1, -1]], [-1, 5]);
  const [burger, salad] = solve([[3, 4], [5, 2]], [21.3, 22.9]);
  const smallest = (digits) => firstInt((n) => factors(n) === 2 && sum([...String(n)].map(Number)) === digits);
  const first = (digits, total) => solve([[2, 5], [2, 3]], [smallest(digits), total])[0];
  const pools = groups(ints(1, 40), 5).filter((five) => five[2] === 6 && five[4] - five[0] === 5 && sum(five) === 29);
  const g = (x) => 50 * (2 / 3) ** x;
  const twice = ints(0, 719).map((n) => n / 2).filter((d) => nearly(1 / Math.cos(d * degrees) ** 2 + 3 / Math.sin(d * degrees) ** 2, 8));
  assert.equal(twice.length, 8);
  // (x² - x - 2)/(x² - 4) = 3/4 gives 4x² - 4x - 8 = 3x² - 12, and its one root makes the bottom 0.
  assert.deepEqual(roots((x) => 4 * (x * x - x - 2) - 3 * (x * x - 4)), [2]);
  // 3⁸ · 5² = aᵇ needs b to divide 8 and 2.
  assert.equal(3 ** 8 * 5 ** 2, 405 ** 2);
  checkState(2001, {
    individual: [
      1 + 1 / (1 + 1 / (1 + 1 / 2)),
      (x) => x * x >= 3,
      zero((x) => 5 * x - 3 + (3 + 4), -9, 9),
      gcd(504, 540),
      (() => { const short = zero((x) => x * x * Math.sqrt(3) - 16 * Math.sqrt(3), 0, 99); return 2 * (short + short * Math.sqrt(3)); })(),
      1 - same(8, 7, 6),
      [4, 9, 1 / 2],
      (4 / 3) * Math.PI * 3 ** 3,
      fourth([[4, 5], [7, 9], [17, 5]]).sort((p, q) => q[1] - p[1] || p[0] - q[0]),
      540 / 5 - 2,
      'no solution',
      sum(angles),
      zero((x) => 90 - x - 0.25 * (180 - x), 0, 90),
      Math.PI * Math.sqrt(6) * Math.sqrt(3),
      factors(1188) / 2,
      same(3, 4),
      (y) => y >= 4 - 8 + 3,
      (x) => x !== -1 && x !== -4 && atMost((2 * x) / (x + 1), 5 / (x + 4)),
    ],
    relays: [
      [[3 * (5 - 8) + 2 * 12, (n) => n / 3 + 5], [speed, (n, x) => (n - 5) / x], [be, (n, x) => n * n + x], [4 - 8 + 7, (n, x) => 100 * n - x * x], [a, (n, x) => (x + n) / (5 + n)]],
      [[5 * (6 - 7) + 4 * (14 - 3), (n) => n - 15], [7 * (speed - 5), (n, x) => 20 * x - n], [de, (n, x) => x / (5 * n)], [2, (n, x) => x ** 3 - n ** 4], [b, (n, x) => 3 * x + 9 * n]],
      [[4.8 / 0.12, (n) => n - 33], [salad, (n, x) => 40 * n - x], [2 * Math.sqrt(36 - 4), (n, x) => (x * n) / Math.SQRT2], [first(11, 23), (n, x) => x - n], [1 / Math.sin(Math.atan(1 / 2)), (n, x) => (x - 1) / n ** 2]],
      [[7.2 / 0.12, (n) => 10 * n], [burger, (n, x) => x - 100 * n], [3 * Math.sqrt(49 - 9), (n, x) => n * n - x], [first(13, 45), (n, x) => 2 * x - 20 * n], [1 / Math.cos(Math.atan(3)), (n, x) => x / (n ** 2 - 5)]],
    ],
    team: [
      zero((x) => 8 * x - 12 + 2 * x - 3, 0, 9),
      Math.round((62 + 53 / 60 + 4 / 3600) * degrees * 1000) / 1000,
      405 + 2,
      10 ** zero((u) => u + 1, -3, 3),
      sum(ints(3, 200).map(g)),
      (x) => x !== 0 && atMost(1 / x, 3),
      sum(ints(0, 4).map((n) => 16 * (6.75 / 16) ** (n / 3))),
      ({ x }) => Math.sin(x) - (Math.sin(x) + Math.sin(x) ** 2 - 1 / Math.cos(x) ** 2 + Math.tan(x) ** 2),
      Math.round((100 * 47.6 * Math.sin(27 * degrees)) / Math.tan(56 * degrees)) / 100,
      ({ e }) => sum([25, 36, 49, 64]) * e ** 6,
      [1, -1].map((x) => { assert.deepEqual([x * x - 1, -3 * x * x + 3].map((n) => n + 0), [0, 0]); return x; }),
      firstInt((x) => x ** 3 === 8 * x + 3, 2),
      sum([...(parseInt('311', 5) + parseInt('422', 6)).toString(8)].map(Number)),
      Math.max(...pools.flat()),
      sum(twice) * degrees,
      (x) => x !== -3 && x !== -6 && atMost((2 * x) / (x + 3), (x * x) / (x + 6)),
    ],
  });
});

test('the 2002 State Meet answers match the problems', () => {
  // Every way to color the grid, with Y in one corner.
  const touching = ints(0, 8).map((i) => ints(0, i - 1).filter((j) => Math.abs((i % 3) - (j % 3)) < 2 && Math.floor(i / 3) - Math.floor(j / 3) < 2));
  const colorings = touching.reduce((list, near8, i) => list.flatMap((colors) => 'RYBG'.split('').filter((c) => near8.every((j) => colors[j] !== c)).map((c) => [...colors, c])), [[]]).filter((c) => c[6] === 'Y');
  const cds = solve([[1, -2], [-3 / 4, 1]], [-5, -3 - 9 / 4]);
  const d = (137 - 83) / 6;
  const cubic = roots((x) => x ** 3 - 5 * x * x - 4 * x + 20);
  const zach = zero((z) => 3 * (z + 15) - 2 * (2 * z + 16), 0, 99);
  const kids = (before, after) => 100 * zero((c) => 1.2 * (5.5 * (1 - c) + before * c) - 6.5 * (1 - c) - after * c, 0, 1);
  const road = (far, big) => Math.abs(Math.sqrt(big ** 2 - far ** 2) - Math.sqrt(17 ** 2 - far ** 2));
  const isSquare = (n) => Number.isInteger(Math.sqrt(n));
  const straws = (side) => firstInt((n) => ints(0, n).some((a) => ints(0, n - a).some((b) => 6 * a + 7 * b + 8 * (n - a - b) === side)));
  const times3 = ints(60, 179).filter((m) => { const [a, b, c] = [Math.floor(m / 60), Math.floor((m % 60) / 10), m % 10]; return a + b === c || a + c === b || b + c === a; });
  const ship = zero((s) => 2500 + 9 * s * s - 300 * s * Math.cos(10 * degrees) - 625, 0, 10);
  const coins = ints(0, 15).filter((n) => sum([...n.toString(2)].map(Number)) >= 2).length / 16;
  const inner = (x) => ints(-20, 20).filter((y) => y > x * x + 3 * x + 2 && y < -x * x - x + 2).map((y) => [x, y]);
  const triangle = Math.sqrt(7.5 * 3.5 * 2.5 * 1.5);
  checkState(2002, {
    individual: [
      1 + sum(ints(1, 4)),
      Math.min(...colorings.map((c) => c.filter((x) => x === 'B' || x === 'G').length)),
      (2 * triangle) / 6,
      (((31 + 19) * 20) ** (2 / 3) - 7) / 3,
      zero((k) => 3 * 625 - 12 * 125 - 21 * 25 + 5 * k - 10, -99, 99),
      zero((r) => 3 * (3 - r) + 7 * (r - 1), -9, 9),
      1600000 / 4,
      sum(ints(100, 999).filter((n) => isSquare(Math.floor(n / 10) % 10) && isSquare(Math.floor(n / 10)) && isSquare(n % 100) && n % 100 > 9)),
      '3:00 PM', // 6 miles apart at 2:00, and the gap closes by 10 - 4 mph
      (v) => Math.sqrt(v.P * v.R),
      70 * Math.sqrt(1.96),
      Math.PI * (Math.sqrt(10 * 24) * Math.tan(30 * degrees)) ** 2,
      (7.5 * 5280) / 3600,
      coins,
      ints(-20, 20).flatMap(inner).flat(),
      choose(10, 4) / choose(11, 4),
      (4 * Math.PI * 144 * 10) / 360 / 2,
      straws(45) + straws(50) + straws(75),
    ],
    relays: [
      [[(1.3 * 180) / 18, (n) => (n + 5) / 2], [cds[0], (n, x) => 2 * (n - x)], [5, (n, x) => (n + x + 1) / 5], [83 - 6 * d, (n, x) => (n * x) / 5], [sum(cubic.filter((x) => x > 0)), (n, x) => (x - n) / 3]],
      [[(1.3 * 210) / 39, (n) => (n + 5) / 2], [cds[1], (n, x) => (n + x) / 3], [10 * Math.sqrt(1 + 3), (n, x) => (n - x) / 2], [83 - 4 * d, (n, x) => (n * x) / 3], [cubic.find((x) => x < 0), (n, x) => (n + x) / 4]],
      [[5 * 23, (n) => n / 5], [zach, (n, x) => (n + x) / 4], [road(15, 25), (n, x) => 2 * x - n], [kids(3.75, 4.65), (n, x) => (n + 2 * x) / 4], [firstInt((n) => 7 + 8 * (n - 1) === 199), (n, x) => 2 * (n - x)]],
      [[7 * 21, (n) => n / 7], [2 * zach + 1, (n, x) => (n + x) / 6], [road(8, 10), (n, x) => 2 * n + x], [kids(4.25, 5.5), (n, x) => (n + x / 2) / 3], [firstInt((n) => 7 + 8 * (n - 1) === 351), (n, x) => n / x]],
    ],
    team: [
      (21 * 36000) / 18,
      Math.sqrt(4100 ** 2 - 4000 ** 2),
      1 / ((1 / 3) * (1 / 2)),
      Math.round(Math.log(2) / Math.log(1.008)),
      Math.round(100 * ((Math.PI * Math.SQRT2) / 4 - 1)),
      Math.round((10 * Math.acos(8 / Math.hypot(8, 9, 12))) / degrees) / 10,
      firstInt((x) => ints(0, 5).every((k) => (x + k) % (k + 2) === 0), 3),
      Math.round(10 * ship) / 10,
      360 / 60,
      primes.slice(0, 10).filter((n) => 2002 % n === 0).length,
      5280 / (5 * 2 * 6),
      firstInt((n) => ints(2, n).reduce((pay) => 2 * pay + 1, 1) > 100000),
      times3.length,
      roots((x) => x ** 3 + 2 * x * x - 9 * x - 18)[1],
      zero((r) => 1 + r + r * Math.SQRT2 - Math.SQRT2, 0, 1),
      (() => { const ab = 28; const ac = Math.hypot(28, 45); const ad = (ab * ab) / ac; const bd = (28 * 45) / ac; return (ad + bd - ab) / 2; })(),
    ],
  });
});

test('the 2003 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const base6 = (list) => Number(sum(list.map((n) => parseInt(n, 6))).toString(6));
  const weights = [1, 3, 9, 27, 81];
  const sides = ints(0, 3 ** 5 - 1).map((n) => weights.map((w, i) => (Math.floor(n / 3 ** i) % 3) - 1)).filter((side) => 52 + sum(side.map((t, i) => t * weights[i])) === 0);
  assert.equal(sides.length, 1);
  const [apple, orange] = solve([[2, 3], [3, 2]], [3.3, 3.45]);
  const give = zero((x) => 3.6 + x - 0.75 * (11.1 - x), 0, 11);
  const line = 11 * 5 + 8 * 2; // 11x + 8y is the same at P + (8, 11) turned a quarter
  assert.equal(8 * 11 - 11 * 8, 0);
  const length = (n) => String(n).length;
  const big = (n, m) => length(4n ** BigInt(n) * 5n ** BigInt(m) * 10n ** 6n);
  const same = (x) => x / (x + 3) - (x + 1) / (2 * x + 1) - (x - 3) / (2 * x * x + 7 * x + 3);
  const complement = zero((x) => 180 - x - 6 * (90 - x), 0, 90);
  const box = (red, blue) => groups([...Array(red).fill(1), ...Array(blue).fill(0)], 2).map(sum);
  const draws = box(3, 2).flatMap((a) => box(4, 3).map((b) => a + b));
  const frog = firstInt((day) => day - 1 + 4 >= 20);
  const ab = Math.sqrt(4 * 9);
  const part = Math.sqrt((3 * (5 / 9) * ab) / 20);
  checkState(2003, {
    individual: [
      (13 + (9 + 11 + 13 + 19 + 13) / 5 + 13) / 3,
      zero((x) => 9 - (6 / 12) * (x + 6), 0, 50),
      ints(51, 59).filter((n) => isPrime(n) && isPrime(2 * n + 1)),
      ({ a }) => a ** 7 * a ** -12 * a ** -15 * a ** 16,
      (0.3 * 60) / 0.2 - 60,
      groups(ints(1, 9), 2).filter((two) => sum(two) === 11).length / choose(9, 2),
      62.4 / 0.8,
      base6(['5231', '4432', '3513', '2453', '2214']),
      weights.filter((w, i) => sides[0][i] === 1),
      52 / (8 / 9 - 2 / 3),
      frog,
      [[0, 1 / 2], [0, -4 / 3]].map((z) => { assert.ok(nearly(-6 * z[1] ** 2 - 5 * z[1] + 4, 0)); return z; }),
      (9 * 12) / 2,
      ({ a, b }) => 56 * (2 * a) ** 5 * (-b / 2) ** 3,
      9 * part,
      det([[3, 2, 3], [-1, 4, -1], [2, 3, -2]]),
      '3 hours 12 minutes', // 60 (2/3) / (1/12 + 1/8) = 192 minutes
      3 * 2 - 2 * 3 + 5,
    ],
    relays: [
      [[apple + orange, (a) => 100 * a], [give, (b, got) => (100 * b) / got], [11 + 8 + line, (c, got) => got * c], [big(5, 4), (d, got) => got / d], [choose(5, 3) * choose(6, 4), (e, got) => e / got]],
      [[2 * (apple + orange), (a) => 100 * a], [give, (b, got) => (100 * b) / got], [line - 3 * (11 + 8), (c, got) => c + got], [big(4, 5), (d, got) => 3 * (got - d) + 5], [choose(8, 6) * choose(6, 4), (e, got) => e / got]],
      [[zero((x) => 15 * x * x - 19 * x - 10, 0, 9), (a) => 12 * a], [complement, (b, got) => (b + 8) / got], [6 * 16 * 3, (c, got) => c / (got + 8)],
        [zero(same, 1, 50), (d, got) => got / d], [720 * (4 / 9) * (3 / 5) * (5 / 8), (e, got) => e / (got + 2)]],
      [[zero((x) => 15 * x * x - 19 * x - 10, -5, 0), (a) => -20 * a], [90 - complement, (b, got) => b - (got + 1)], [6 * 16 + 3, (c, got) => c / got],
        [Math.round(zero(same, -0.4, 1) * 1e6) / 1e6, (d, got) => 2 * got + d], [120 * (8 / 5) * (5 / 3) * (9 / 4), (e, got) => e / (got + 2)]],
    ],
    team: [
      Math.round(100000 * 1.03 ** 3) / 100,
      (32 * 80 - 39 - 61) / 30,
      '7 PM', // 70t = 50t + 50 + 50 after 2 PM
      (3 / 5) * (Math.sqrt(3) / 2) + (4 / 5) * (1 / 2),
      7 * 7 + 2 * (22 / 7) * 3.5 ** 2,
      Math.sqrt((9 ** 8 - 3 ** 15) / 54), // n = 2
      [12 * (1 - 5 / 13), 5 * (1 - 5 / 13)],
      draws.filter((n) => n === 2).length / draws.length,
      [28, 44, 35].reduce((a, b) => lcm(a, b)),
      times([[4, 2, -3], [5, 1, 6]], [[3, -2], [-1, 3], [2, 4]]),
      (v) => v.q - v.p + 1,
      180 - 360 / firstInt((n) => (n * (n - 3)) / 2 === 35),
      (Math.PI * 10 ** 2 * Math.sqrt(26 ** 2 - 10 ** 2)) / 3,
      (x) => below(0, x * x - 3 * x - 10),
      (2 * Math.abs(shoelace([[7, 4], [1, -3], [10, 0]]))) / distance([1, -3], [10, 0]),
      ints(1, 63).filter((n) => n.toString(2).length <= 6).length,
    ],
  });
});

test('the 2004 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const ages = ints(1, 40).flatMap((a) => ints(1, 30).map((d) => [a, a + d, a + 2 * d])).filter(([a, b, c]) => a * b * c === 1872);
  assert.equal(ages.length, 1);
  const log8 = (x) => Math.log(x) / Math.log(8);
  const base26 = (word) => [...word].reduce((n, letter) => 26 * n + letter.charCodeAt(0) - 65, 0);
  const powers = { A: Math.E ** Math.E, B: Math.PI ** Math.PI, C: Math.E ** Math.PI, D: Math.PI ** Math.E };
  const [house] = ints(30, 39).flatMap((x) => ints(x, 200).filter((y) => sum(ints(1, x - 1)) === sum(ints(x + 1, y))));
  // i to a factorial: 0! and 1! are 1, 2! is 2, 3! is 6 and the rest are multiples of 4.
  const turns = ints(0, 100).map((n) => (n < 2 ? 1 : n === 2 ? 2 : n === 3 ? 6 % 4 : 0));
  const on = (k) => turns.filter((t) => t === k).length;
  // A rhombic solid's volume from its three edges out of the corner with three 60 degree angles.
  const third = [0.5, (0.5 - 0.25) / sin(60)];
  const volume = det([[1, 0, 0], [0.5, sin(60), 0], [...third, Math.sqrt(1 - third[0] ** 2 - third[1] ** 2)]]);
  checkState(2004, {
    individual: [
      7 * 32 - sum([18, 21, 24, 30, 36, 37]) - 30,
      75 + (3 * (360 - 300)) / 6,
      sum(ages[0]),
      zero((x) => x * (23 - x) - 120, 0, 11.5),
      '2:03 PM', // 60 (2.5 / 50) = 3 minutes
      1 / (Math.sqrt(1.25) - 0.5),
      1 - 0.5 ** 5,
      sum(ints(0, 7).map((k) => choose(7, k))),
      zero((x) => 5 ** x - 5 ** (x - 2) - 120 * Math.sqrt(5), 0, 9),
      (2 * 3 + 3) / (4 + 3 * 5),
      (2 * 12500) / 50 - 5,
      18 + 16,
      2 * 40 - 2 * 12,
      sum(ints(1, 90).map((n) => sin(n) ** 2)),
      log8(Math.sqrt(2)) + log8(Math.cbrt(1 / 16)),
      ints(50, 70).filter(isPrime).length / 21,
      shoelace([[3, 0], [0, 6], [-3, 0], [0, -6]]),
      ints(-50, 50).filter((x) => (x * x - 5 * x + 5) ** (x * x - 9 * x + 20) === 1),
    ],
    relays: [],
    team: [
      6 * Math.sqrt((4 * 25 * Math.sqrt(3)) / Math.sqrt(3)),
      sum(ints(1, 20).map((n) => ints(1, 4).filter((k) => n % 2 ** k === 0).length)),
      ((z) => [2 * z, 3 * z, z].reduce((a, b) => a + b))(1), // 200 = 5² · 2³
      roots((y) => (2 * y - 2) ** 2 + (y - 6) ** 2 - 25).map((y) => [2 * y, y]).sort((a, b) => b[0] - a[0]),
      ints(1, 500).filter((n) => [2, 3, 4, 5, 6].every((k) => n % k === 1) && n % 7 === 0).at(-1),
      (-1) ** 97 - 5,
      volume,
      house,
      (0.3 * 0.2) / 0.5,
      'ABCD'.split('').sort((a, b) => powers[b] - powers[a]).join(''),
      Math.sqrt(4 + 1 - 4 * cos(120)),
      zero((e) => 3 * e + 21 + 7 * e + 42 - 3, -50, 50), // a = 3
      2 * base26('TWO'),
      ints(3, 14).filter((n) => (n * (n - 3) + (17 - n) * (14 - n)) / 2 === 53),
      [[on(0) - on(2), on(1)]],
      Math.round((1000 * sin(16)) / sin(59)) / 10,
    ],
  });
});

test('the 2005 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const inBase = (digits, b) => digits.reduce((n, d) => n * b + d, 0);
  const [x, y] = solve([[3, 4], [5, 3]], [1, 20]);
  const pairs = ints(1, 9).flatMap((a) => ints(1, 9).filter((b) => b !== a).map((b) => 10 * a + b));
  const five = [Math.E ** 2, Math.log2(7), Math.cbrt(30), Math.log(Math.sqrt(30)) / Math.log(3), 900 ** (1 / 6)].sort((a, b) => a - b);
  const factorial = (n) => ints(1, n).reduce((a, b) => a * b, 1);
  const lines = (...n) => factorial(sum(n)) / n.reduce((a, b) => a * factorial(b), 1);
  const dimes = firstInt((d) => d > 2 && 5 * (d - 2) + 10 * d + 50 * d === 315);
  const fruit = groups(['o', 'o', 'o', 'p', 'p', 'a', 'a', 'a', 'a', 'a'], 3);
  const mixed = fruit.filter((three) => new Set(three).size === 3).length / fruit.length;
  const shell = (one, two) => (2 / 3) * ((one / 2) ** 1.5 - (two / 2) ** 1.5);
  const pink = (t) => det([[t, 1, t + 1], [3, 1, -1], [t, -3, 2]]) + 43;
  const yellow = (t) => det([[2, 1, t], [t, 1, -1], [t - 1, -3, 2]]) + 43;
  const xy = 36 + 25 - 60 * cos(40);
  const tangent = Math.sqrt(12 ** 2 + 5 ** 2 - 1);
  checkState(2005, {
    individual: [
      7 * 14,
      7 * x + 6 * y,
      firstInt((b) => b > 3 && inBase([1, 2, 3], b) + inBase([1, 2, 3], b + 1) === inBase([1, 3, 1], b + 3)),
      ints(0, 9).sort((a, b) => Math.abs(1.7 + a / 100 - Math.sqrt(3.11)) - Math.abs(1.7 + b / 100 - Math.sqrt(3.11)))[0],
      100 * (1.4 ** 2 - 1),
      sum(solve([[1, 2, 3], [1, 1, -1], [3, 4, -2]], [5, 1, 4])),
      (8 * 180) / 15,
      100 * Math.PI - 6 * 50 * sin(60),
      (n) => !nearly(n, 0) && below(Math.abs(n + 3) / Math.abs(n), Math.abs(n - 1)),
      (4 / 3) * Math.PI * 6 ** 3,
      sum([3, 4, 5].map((k) => choose(5, k) * (2 / 3) ** k * (1 / 3) ** (5 - k))),
      Math.PI * (2 * 16 + 2 * 9 + 16 - 9),
      2 * Math.sqrt(4.5 * 8),
      [1, -1].map((sign) => sign * (2800 / (choose(7, 4) * 0.2 ** 3)) ** 0.25),
      [[5, -2], [-5, 2]].map(([a, b]) => { assert.deepEqual([a * a - b * b, 2 * a * b], [21, -20]); return [a, b]; }),
      (n) => below((5 * (1 - n)) / 4, (3 - 2 * n) / 2 - 2),
      shoelace([[5, 1], [1, 5], [-5, 1]]),
      [[4, 1], [4, -2]],
    ],
    relays: [
      [[0.5 ** 2 + 3 / 4, (a) => 8 * a], [4 * dimes - 2, (b, got) => (b + 6) / got], [zero((t) => t * (t + 7) - 8 * 18, 0, 50), (c, got) => c + got * got], [choose(5, 2) * 8, (d, got) => 2 * d - 5 * got], [mixed, (e, got) => 8 * e + got / 5]],
      [[(1 / 3) ** 3 + 4 / 9, (a) => 81 * a], [2 * dimes, (b, got) => got - 2 * b], [zero((t) => t * (t + 10) - 9 * 16, 0, 50), (c, got) => 3 * got - 6 * c], [choose(6, 2) * 81, (d, got) => d / 15 - 7 * got], [mixed, (e, got) => got / 2 - 12 * e]],
      [[-(-1 - 2) / (-5 + 13), (a) => 1 - a], [zero((b) => b + 1 / b - 58 / 21, 1, 9), (b, got) => 6 * b - 8 * got], [shell(72, 18), (c, got) => c / 2 - 5 * got],
        [zero(pink, -50, -5) + zero(pink, -5, 50), (d, got) => 2 * d + 2 * got], [94 + 13 * 6, (e, got) => e / 4 + got / 3]],
      [[-(2 + 4) / (-2 - 7), (a) => 1 - a], [zero((b) => b + 1 / b - 58 / 21, 0.01, 1), (b, got) => 7 * b - 6 * got], [shell(50, 8), (c, got) => c / 2 - 9 * got],
        [zero(yellow, 0, 50), (d, got) => got / 3 + 2 * d], [94 + 23 * 6, (e, got) => e / 8 - got / 2]],
    ],
    team: [
      zero((t) => 10 - (2 * t - 3) - 9, -9, 9),
      (v) => (v.x - 2) * (v.x - 3) * (v.x + 1),
      Math.sqrt(45) - 12 / Math.sqrt(45),
      pairs.filter(isPrime).length / pairs.length,
      (n) => below(Math.abs(n - 1), Math.abs(n * n - 3 * n + 2)),
      (Math.acos((50 - xy) / 50) * 180) / Math.PI,
      Math.round(1000 * (sum(five) / 5 + 2 * five[2])) / 1000,
      ((5 + 6) / 2) * tangent,
      sum([...String(3 ** 14)].map(Number)),
      (6 * 4) / 4 + (8 * 2) / 3 + 2,
      1 + 72 + 4 + (nearly(8 ** (1 / 4) * 27 ** (1 / 6), 72 ** (1 / 4)) ? 0 : 1),
      (n) => below(n * n - 2 * n + 13, (n - 3) ** 2 + (n + 2) ** 2),
      Math.PI * (Math.sqrt((311 + 64 + 25) / 16) * Math.sqrt((311 + 64 + 25) / 25) - 5),
      [[27 * cos(90), 27 * sin(90)]],
      3 + (2 * 3 * 0.65) / 0.35,
      lines(4, 5, 4) + lines(6, 3, 4) + lines(6, 5, 2),
    ],
  });
});

test('the 2006 State Meet answers match the problems', () => {
  const both = [(a, b) => a * b, (a, b) => a / b];
  const signs = both.flatMap((f) => both.flatMap((g) => both.map((h) => h(f(4, g(1 / 8, 4)), 1 / 2))));
  const e2 = (list) => sum(groups(list, 2).map(([a, b]) => a * b));
  const radius = (length, knot, near) => ((knot * (length - knot)) / near + near) / 2;
  const box = (k, area) => 2 * (k + 1) * Math.sqrt(area / k);
  const subsets = (n, ok) => sum(ints(0, n).filter(ok).map((k) => choose(n, k)));
  const code = (word) => [...word].reverse().map((letter) => { const n = 2 * (letter.charCodeAt(0) - 64); return String.fromCharCode(64 + (n > 26 ? n - 27 : n)); }).join('');
  assert.equal(code('CAT'), 'MBF');
  let left = ints(1, 5000);
  for (let player = 0; player < 7; player += 1) left = left.filter((n, i) => i % 3 === 1);
  const moves = (r, c) => (r === 7 && c === 7 ? 1 : r > 7 || c > 7 || ([3, 4].includes(r) && [3, 4].includes(c)) ? 0 : moves(r + 1, c) + moves(r, c + 1));
  const added = [1, 1];
  while (added.length < 12) added.push(added.at(-1) + added.at(-2));
  let row = [-1, 3, 17, 47, 99, 179];
  let next = 0;
  while (row.length > 2) { next += row.at(-1); row = row.slice(1).map((n, i) => n - row[i]); }
  next += row.at(-1);
  const perimeters = (first, k) => sum(ints(0, 9).map((n) => first * k ** n));
  const x = Math.acos(7 / 8);
  checkState(2006, {
    individual: [
      Math.max(...signs),
      90 / 5.5,
      zero((t) => (16 / 9) * t - t - 7, 0, 50),
      (v) => v.E / v.B,
      6 * zero((t) => 6 * t * t * (Math.sqrt(3) / 4) - t, 0.1, 9),
      8 * Math.cos(2 * x),
    ],
    relays: [
      [[0.625 * 120, (a) => 0.2 * a], [box(3.5, 1134), (b, got) => (b + got - 7) / 2], [radius(104, 80, 16), (c, got) => (10 * c) / got], [e2([-1, -2, -3, -4, -5]), (d, got) => d * Math.sqrt(2 * got)], [subsets(8, (k) => k >= 2 && k <= 6), (e, got) => got - e]],
      [[(175 / 300) * 120, (a) => 0.3 * a], [box(4.5, 1152), (b, got) => (b + got - 7) / 2], [radius(108, 28, 20), (c, got) => 3 * c - 2 * got + 10], [e2([-1, 2, -3, 4, -5]), (d, got) => d * Math.sqrt(2 * got)], [subsets(9, (k) => k % 2), (e, got) => got - e]],
      [[(17 + 43 + 8) / 17, (a) => 2.5 * a], [(2 * (187 + 20)) / 9, (b, got) => 5 * got - b], [Math.hypot(30, 16) / 2, (c, got) => got - c + 1], [ints(-20, 20).filter((n) => n ** 3 + 9 * n * n - n - 9 === 0).at(-1), (d, got) => got - d],
        [64 * perimeters(24, 1 / 2) + 64, (e, got) => -e / got]],
      [[(13 + 37 + 16) / 11, (a) => 2.5 * a], [(3 * (209 + 15)) / 8, (b, got) => 5 * got - b], [Math.hypot(48, 14) / 2, (c, got) => got - c + 1], [ints(-20, 20).filter((n) => n ** 3 + n * n - 9 * n - 9 === 0).at(-1), (d, got) => (2 * got + d) / d ** 2],
        [(8 * perimeters(36, Math.SQRT1_2)) / (2 + Math.SQRT2) + 8, (e, got) => -e / got]],
    ],
    team: [
      (v) => 10000 / v.c,
      1 + 360 / 60,
      (v) => v.x / 2,
      (8 * Math.SQRT2 * Math.sqrt(81 - 32)) / 2 - 32,
      code('SWEET') === 'MJJSK' ? 'SWEET' : '',
      -36 / 12,
      left[0],
      next,
      zero((d) => d / (d + 5) - 55 / 60, 1, 500),
      ints(1, 100).filter((n) => 4 * n * (n + 1) < 1000).at(-1),
      857142 / 999999,
      ints(1, 96).filter((n) => Number.isInteger(Math.sqrt(97 ** 2 - n * n))).at(-1),
      (30 ** 2 + 60 ** 2) / 2 / 90,
      (4 / 0.8) * 15,
      moves(0, 0),
      sum(added),
    ],
  });
});

test('the 2008 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const isSquare = (n) => Number.isInteger(Math.sqrt(n));
  const reversed = (n) => Number([...String(n)].reverse().join(''));
  const product = (n) => [...String(n)].reduce((a, b) => a * b, 1);
  const term = [19, 77];
  for (let n = 2; n < 2008; n += 1) term.push((1 - term[n - 1]) / term[n - 2]);
  const logs = zero((x) => (x - 2) * (2 * x - 5) - (7 * x - 4), 2.6, 50);
  const [s] = solve([[1, 1, 1], [-1, 1, 0], [-3, 0, 1]], [180, 4, -14]);
  const ted = 3 + (1 - 3 / 12) / (1 / 12 + 1 / 8);
  const coins = groups([10, 10, 10, 5, 5, 25, 25], 2);
  const chance = (cents) => coins.filter((two) => sum(two) === cents).length / coins.length;
  const rhombus = (p, q) => (p * q) / 2 / Math.hypot(p / 2, q / 2);
  const primes10 = ints(2, 29).filter(isPrime);
  const houses = ints(100, 999).filter((n) => n % 2 && isSquare(n));
  const power = [28 ** 2, 26 ** 5, 39 ** 4, 27 ** 5].reduce((a, b) => (a * (b % 10)) % 10, 1);
  const secant = [(22 / 7 + 7 / 22) / 2, (22 / 7 - 7 / 22) / 2];
  const both = (secant[0] + 1) / secant[1];
  const low = firstInt((n) => nearly(both * n, Math.round(both * n)));
  const [u, v] = solve([[4, 2], [6, -5]], [22 / 15, -7 / 15]);
  let nested = 8;
  for (let i = 0; i < 60; i += 1) nested = 8 + 4 / nested;
  // The sides of the hexagon turn 60 degrees each time and come back to the start.
  const sides = [10, 6, 12, 14];
  const [x, y] = solve([[cos(240), cos(300)], [sin(240), sin(300)]], [-sum(sides.map((n, i) => n * cos(60 * i))), -sum(sides.map((n, i) => n * sin(60 * i)))]);
  checkState(2008, {
    individual: [
      100 * (1 - 1.25 * 0.6),
      Number((parseInt('66', 8) + parseInt('132', 4) + parseInt('1011', 2)).toString(8)),
      ({ t }) => { const r = 1; const big = (t * t) / (4 * r); return Math.PI * ((r + big) ** 2 - r ** 2 - big ** 2); },
      (270 / 360) * Math.PI * 400,
      ((n) => n * n - 2 * n + 3)(5 / Math.sqrt(9 - 15 + 25 / 4)),
      zero((b) => b * b + b - 72, 1, 50),
      30.6 / 0.9 / 0.85,
      (16 - 4 * Math.PI) / 4,
      groups(ints(1, 10), 2).filter(([a, b]) => b - a !== 1 && b - a !== 9).length,
      firstInt((n) => 9 * n >= 7 * n + 150),
      (8 * (7 * 3 - 16) + 12) * (49 - 35 + 17),
      Math.sin(Math.atan2(2, 1) - Math.atan2(1, 2)),
      (16 / 8) ** 3, // 16b = 8a
      180 - 2 * (180 - 108),
      Math.cos(Math.PI),
      3 ** 3 + 3,
      zero((n) => 3 * 9 ** (n - 1) - (1 / 9) ** (2 * n - 1), -3, 3),
      Math.round(term[2007]),
    ],
    relays: [
      [[ints(20, 100).find((n) => n % 11 === 0 && isSquare(product(n)) && Number.isInteger(Math.round(Math.cbrt(product(n)) * 1e9) / 1e9)), (a) => a + 2],
        [3 * s - 14, (b, got) => (got + b) / 2], [28 * 4 - 28, (c, got) => 2 * (got - c)], [logs, (d, got) => got / (d - 5)], [27 + 34 * 9, (e, got) => e / 3 - 9 * got]],
      [[ints(20, 99).find((n) => n % 13 === 0 && isSquare(product(n))), (a) => a - 11],
        [s, (b, got) => (got - b) / 2], [58 * 4 - 58, (c, got) => c - 8 * got], [logs, (d, got) => (d * got) / 2], [27 + 15 * 9, (e, got) => 8 * got - e]],
      [[8 / 2 + 8 / -3 + 2 / 3, (a) => 6 * a], [ted, (b, got) => (5 / 6) * b * got], [rhombus(12, 16), (c, got) => 10 * c - got],
        [Math.sqrt((3 ** 20 * 4 ** -4) / (9 ** 8 * 2 ** -10)), (d, got) => (got - d) / 2], [chance(35), (e, got) => 14 * e * got]],
      [[18 / 3 + 18 / 5 - 3 / 5, (a) => 5 * a], [ted - 3, (b, got) => (b * got) / 3], [rhombus(6, 8), (c, got) => got - 10 * c],
        [Math.sqrt((3 ** 16 * 8 ** 0) / (9 ** 6 * 2 ** -4)), (d, got) => d / got], [chance(15), (e, got) => 21 * e * got]],
    ],
    team: [
      groups(primes10, 2).filter((two) => sum(two) === 24).length / choose(10, 2),
      Math.sqrt(21 * (21 - 15) * (21 - 14) * (21 - 13)),
      ints(0, 100).find((n) => 115 * n + 95 * (100 - n) === 10000),
      houses.filter((n) => isSquare(reversed(n))).length / houses.length,
      Math.sqrt(1 - (1 / 3) ** 2),
      6 * 0.5 * 12 * 12 * sin(60),
      firstInt((n) => factors(75 * n) === 75),
      Math.round(both * low) + low,
      ({ n }) => n ** 3 + 3 * n * n + 2 * n,
      1 / ints(1000, 9999).filter((n) => product(n) && sum([...String(n)].map(Number)) === 6).length,
      (n) => below(Math.abs((2 * n) / 3 - 0.8), 0.6),
      ints(1, 100).reduce((n) => (n * power) % 10, 1),
      ints(1, 50).filter((n) => [1, 2].some((r) => 2 * r ** 3 - 9 * r * r + 12 * r === n && 6 * r * r - 18 * r + 12 === 0)),
      shoelace([[0, 0], [25, 0], [16, 12], [9, 12]]),
      [(1 / u + 1 / v) / 2, (1 / u - 1 / v) / 2],
      nested,
      x + y,
      firstInt((n) => n % 7 === 0 && ((49 + n) * (n / 7 - 6)) / 2 === 2831703),
    ],
  });
  near(distance([25, 0], [16, 12]), 15);
  near((16 - 0) * (16 - 25) + 12 * 12, 0);
});

test('the 2009 State Meet answers match the problems', () => {
  const data = [3, 5, -2, 18, 6, 2, 3];
  const over = ([a, b], [c, d]) => [(a * c + b * d) / (c * c + d * d), (b * c - a * d) / (c * c + d * d)];
  const ellipse = Math.PI * Math.sqrt(36 / 4) * Math.sqrt(36);
  const [aa] = solve([[1, 1, 1], [0, 0.5, 1], [1, -1, 1]], [180, 90, -20]);
  const least = Math.min(...ints(1, 400).flatMap((i) => ints(i, 400).map((j) => [i, j, 800 - i - j])).filter((t) => t[2] >= t[1] && t[2] <= 2 * t[0]).map(([i, j, k]) => (i * j * k) / 800 ** 3));
  const close = ints(-20, 20).filter((n) => Math.abs(3 * n - 5) < n);
  const mary = firstInt((n) => 4 * (n + 19) === 3 * (n + 32));
  const cubic = roots((m) => m ** 3 + 3 * m * m - m - 3);
  const angle = (low, high) => Math.max(...ints(low, high).filter((d) => Math.abs(2 * cos(d) ** 2 - cos(d) - 1) < 1e-9));
  const [p, q] = [Math.log(3) / Math.log(8), Math.log(5) / Math.log(3)];
  const perimeter3 = (a) => Math.abs(a) * Math.SQRT2 + 2 * Math.hypot(a - 3, 2 * a - 3) - 4 * Math.SQRT2;
  near(perimeter3(2), 0);
  near(shoelace([[2, 4], [4, 2], [3, 3]]), 0); // so a = 2 makes no triangle
  assert.ok(ints(-500, -1).every((n) => perimeter3(n / 10) > 1e-6));
  near((3 * p * q) / (1 + 3 * p * q), Math.log10(5));
  checkState(2009, {
    individual: [
      sum(data) / 7 + [...data].sort((a, b) => a - b)[3] + 3,
      sum(solve([[1, 1, -1], [1, -1, -2], [2, 1, 1]], [8, 0, 12])),
      sum(over(over([-1, 3], [-2, 1]), over([-1, 1], [1, 1]))),
      aa,
      Math.abs(9 + 4 - 12) / 5,
      ellipse,
      20 * 1.2 ** 3,
      6 + 2 + Math.round(6 * Math.log2(8 ** (1 / 2) * 4 ** (1 / 3))),
      (1 / 5) / 2,
      6 * 0.5 * 36 * sin(60),
      new Set(orders([...'gggeeal']).map((w) => w.join(''))).size,
      (choose(3, 2) * choose(7, 2)) / choose(10, 4),
      (x) => below(1.5 * x - 0.5 * x * x, 1),
      -zero((base) => shoelace([[0, 0], [1, 1], [1 + base, 1], [base, 0]]) - shoelace([[0, 0], [1, 1], [3, 1], [4, 0]]) / 2, 0, 2),
      10 / (-0.5 * -2 * -3),
      3 / 5 + 4 / 6 + 5 / 7,
      firstInt((n) => 2 + 3 * (n - 1) === 242),
      least,
    ],
    relays: [
      [[Math.min(...close), (a) => a * a - 2 * a + 3], [66 / 3 + 2, (b, x) => b - x - 2], [16 / 8, (c, x) => c * x], [Math.max(...roots((x) => 5 - (x - 2) * (x - 1) - 5 * (x - 1))), (d, x) => x / d], [0.24 / 24, (e, x) => x / e]],
      [[Math.max(...close), (a) => a * a - 2 * a + 2], [66 / 3 - 2, (b, x) => b - x], [36 / 12, (c, x) => c * x], [Math.max(...roots((x) => 4 - (x - 3) * (x - 2) - 4 * (x - 2))), (d, x) => x / d], [42 / 0.42, (e, x) => e - 4 * x]],
      [[20 * 15, (a) => a / 6], [mary + 13 + 2, (b, x) => (b * x) / 5], [Math.sqrt(7 * 28), (c, x) => x / c], [Math.min(...cubic), (d, x) => 2 * x - 3 * d], [angle(90, 180), (e, x) => e - 2 * x]],
      [[30 * 25, (a) => a / 10], [mary + 5, (b, x) => x + b], [14 ** 2 / 7 - 7, (c, x) => x - 4 * c], [Math.max(...cubic), (d, x) => x / (d + 1)], [angle(180, 359), (e, x) => e / x]],
    ],
    team: [
      zero((x) => 2 / (2 - 1 / (1 - x)) - 6, 0.3, 0.45),
      (y) => atMost(4, y),
      [-Math.sqrt(3) / 4, 5 - 3 / 8],
      -(2 * Math.sqrt(3) - 2) / 2,
      ints(0, 359).filter((d) => Math.abs(2 * sin(d) ** 2 + cos(d) - 1) < 1e-9).map((d) => d * degrees),
      ints(1, 100).filter((n) => Math.floor((n * n) / 10) % 2).length,
      sum(ints(0, 4).map((k) => (9 / (Math.cbrt(576 / 9) - 1)) * Math.cbrt(576 / 9) ** k)),
      Math.round(1000 * 2 * 18 * cos(35)) / 1000,
      times([[5, -1, 2], [-3, 5, 4]], [[3, 4], [1, 2], [5, 1]]),
      ints(1, 179).find((d) => (2570 + d) % 180 === 0),
      shoelace([[2, 0], [0, 4], [-2, 0], [0, -4]]),
      (x) => Math.abs(x * x - 1) > 1e-9 && 3 / (1 - x * x) >= 1,
      (x) => below(Math.abs(Math.abs(x - 4) - 2 * x), 7),
      (v) => { const t = v.p * v.q; return (3 * t) / (1 + 3 * t); },
      6 * 64 - 16 * Math.PI * 0.25 + 8 * Math.PI * 8,
      zero(perimeter3, 0.5, 1.5),
    ],
  });
});

test('the 2010 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const grids = inOrder([1, 2, 3, 4], 4).filter((r) => r[0] === 1).flatMap((a) => inOrder([1, 2, 3, 4], 4).filter((r) => r[3] === 2).flatMap((b) => inOrder([1, 2, 3, 4], 4).filter((r) => r[2] === 3)
    .flatMap((c) => inOrder([1, 2, 3, 4], 4).map((d) => [a, b, c, d])))).filter((g) => ints(0, 3).every((k) => new Set(g.map((r) => r[k])).size === 4)
    && [[0, 0], [0, 2], [2, 0], [2, 2]].every(([r, c]) => new Set([g[r][c], g[r][c + 1], g[r + 1][c], g[r + 1][c + 1]]).size === 4));
  const cost = (n) => (n < 2 ? 1 : isPrime(n) ? 3 : 2);
  let best = [0, ...Array(25).fill(Infinity)]; // the least sum for each price
  for (const n of ints(0, 40)) best = best.map((s, price) => Math.min(s, price >= cost(n) ? best[price - cost(n)] + n : Infinity));
  const corner = ints(0, 7).map((n) => [n & 1, (n >> 1) & 1, n >> 2]);
  const equal = groups(corner, 3).filter(([a, b, c]) => new Set([[a, b], [b, c], [a, c]].map(([p, q]) => sum(p.map((v, i) => (v - q[i]) ** 2)))).size === 1);
  const seven = inOrder(ints(1, 7), 7).filter(([first]) => first < 3);
  const center = (400 + 9 - 49 - 36) / 18;
  const quad = (sign) => ({ b, c }) => (12 * b * c + sign * Math.sqrt((12 * b * c) ** 2 + 400 * b * b)) / 10;
  const mile = (miles) => (miles * 5280) / (3 * 4 * 4 * 2 * 2 * 4);
  const longer = (area) => Math.sqrt(3 * (area / 6));
  const legs = Math.sqrt(64 + 2 * 16);
  const [t, w] = [-8 + 2 * -8 + 5, 64 + 10];
  for (const r of [4 + Math.sqrt(11), 4 - Math.sqrt(11)]) near(r ** 4 - 6 * r ** 3 + t * r * r + w * r - 40, 0);
  checkState(2010, {
    individual: [
      new Set(orders([...'MAML']).map((o) => o.join(''))).size - orders(['MM', 'A', 'L']).length,
      ints(1, 50).find((k) => (k - 7) / 2 === 3 && (k + 7) / 2 === 10),
      sum(ints(2, 5).map((k) => choose(5, k) * choose(11, 5 - k))) / choose(16, 5),
      ints(0, 100).filter((x) => (x - 1) ** 2 === (1 - x) ** 2).length,
      24 / Math.hypot(24, 7),
      Math.sqrt(49 + (6 + center) ** 2 - center ** 2),
      5 * (5 * 22),
      1 + Math.sqrt(1 - 3 / 4),
      (2 * Math.sqrt(35 * 18 * 10 * 7)) / 28,
      30 / 365,
      ints(-50, 50).find((x) => x ** 4 + 4 * x ** 3 + 6 * x * x + 4 * x + 1 === 0),
      [quad(1), quad(-1)],
      (5280 * 12) / 2 / 8 / 60,
      8 * (1 - 8 / 6) ** 3,
      (100 * (17.36 - 11)) / (23 - 11),
      14 + 7 - 1,
      equal.length,
      ints(1, 99).filter((x) => gcd(100 + x, 100 * x) === 1).length,
    ],
    relays: [
      [[zero((x) => Math.abs(4 - x) - Math.abs(x + 2), -1, 3), (a) => a * a + 2 * a + 1], [6 / 0.6, (b, x) => (2 * b) / x], [100 * (1 - 42 / 35 / (4 / 3)), (c, x) => 2 * c * x], [10 / 25, (d, x) => d * x], [(356 + 211) / 9 + 1, (e, x) => e - x]],
      [[zero((x) => Math.abs(x + 7) - Math.abs(1 - x), -6, 0), (a) => a * a + 4 * a + 4], [6 / 0.75, (b, x) => (2 * b) / (x + 1)], [100 * (1 - 54 / 45 / (3 / 2)), (c, x) => c * x], [6 / 9, (d, x) => x / d], [(210 + 307) / 11 + 1, (e, x) => x / e]],
      [[zero((q) => 2 - 7 * q - (7 - 2 * q), -9, 9), (a) => a ** 4], [mile(8), (b, x) => b - x], [longer(36), (c, x) => x / c ** 2], [Math.sqrt(40 * 45), (d, x) => d ** 2 / x ** 2], [seven.filter((n) => n[6] % 2).length, (e, x) => x / e]],
      [[zero((q) => 5 - 3 * q - (15 - 13 * q), -9, 9), (a) => a ** 4 - 1], [mile(16), (b, x) => b - x + 1], [longer(72), (c, x) => (2 * x) / c], [-Math.sqrt(36 * 49), (d, x) => x + d], [seven.filter((n) => n[6] % 2 === 0).length, (e, x) => e / Math.abs(x)]],
    ],
    team: [
      Math.floor(2.7e9 / (365.25 * 86400)),
      firstInt((x) => (x + 1) ** 7 >= 1e8),
      ints(1, 2000).filter((n) => n.toString(8).length === 3 && n.toString(12).length === 3).length,
      t + w,
      'log_60 x',
      sum(factorList(720)),
      8 + legs,
      4 + 8 + 16 + 32 + 64 + (2 * factors(2010) === 32 ? 128 : 0) + 512,
      (10 * 16) / 4,
      Math.sqrt(850 ** 2 - 840 ** 2),
      choose(2010, 2),
      sum([...new Set(grids.map((g) => g[3][1]))]),
      ints(0, 9).filter((n) => n ** 8 % 10 === 1).length / 10,
      new Set(ints(0, 2).flatMap((pairs) => { const real = 4 - 2 * pairs; return ints(real ? 1 : 0, real).flatMap((r) => ints(pairs ? 1 : 0, pairs).map((c) => `${r},${2 * c}`)); })).size,
      sum(ints(1, 84).filter((a) => a * a < 85 * 85 - a * a && Number.isInteger(Math.sqrt(85 * 85 - a * a)))),
      best[25],
    ],
  });
  near(Math.log(7) / Math.log(60), 1 / (Math.log(3) / Math.log(7) + Math.log(4) / Math.log(7) + Math.log(5) / Math.log(7)));
});

test('the 2011 State Meet answers match the problems', () => {
  const heron = (a, b, c) => { const s = (a + b + c) / 2; return Math.sqrt(s * (s - a) * (s - b) * (s - c)); };
  const isPalindrome = (n) => String(n) === [...String(n)].reverse().join('');
  const step = (131 - 59) / 12;
  const f = (x) => (2 / 3) * x * (x + 1) * (x + 2);
  const log = (b, x) => Math.log(x) / Math.log(b);
  const words = (w) => ints(1, w.length).reduce((a, b) => a * b, 1) / [...new Set(w)].reduce((n, c) => n * ints(1, [...w].filter((d) => d === c).length).reduce((a, b) => a * b, 1), 1);
  const jones = zero((x) => 0.06 * x - 0.08 * (20000 - x) - 80, 0, 20000);
  const high = (a, b) => (a * b) / Math.hypot(a, b);
  const B = [3, 0]; // A is (0, 0) and C is 4 from B, turned 120 degrees from BA
  const C = [3 - 4 * cos(120), 4 * sin(120)];
  const D = [0, C[1] + ((0 - C[0]) * -(C[0] - B[0])) / C[1]]; // on x = 0, with CD perpendicular to BC
  near((D[0] - C[0]) * (C[0] - B[0]) + (D[1] - C[1]) * (C[1] - B[1]), 0);
  const ratio = (2 * 2.5 - 2) / (2.5 - 2);
  const cut = 2 / Math.sqrt(5);
  const DC = 2 * (5 / tan(30));
  checkState(2011, {
    individual: [
      shoelace([[0, 0], [15, 0], [15, 27], [0, 19]]),
      firstInt((n) => Number.isInteger((2000 * n) / 21)),
      sum(ints(1, 61).map((n) => 59 + (n - 7) * step)),
      (1 / 7 + 1 / 9) / 2,
      ({ r }) => f(r) - f(r - 1),
      2 * heron(17, 25, 28),
      ((16 * 4) / 4) * 16,
      sum(factorList(480)),
      30 + 2 * (20 / (1 - 2 / 3)),
      (Math.max(...ints(29793, 29792 + 225).filter(isPalindrome)) - 29792) / 3,
      Math.sqrt(16 + 27 - 2 * 4 * 3 * Math.sqrt(3) * cos(30)),
      zero((x) => (x - 4) / (x - 3) - (x - 3) / (x - 1) - (2 * x * x - 20) / (x * x - 4 * x + 3), -5, 0),
      ({ x, y }) => y - x,
      choose(6, 4) * (2 / 3) ** 4 * (1 / 3) ** 2,
      ints(0, 50).filter((x) => x > 2 && (x + 3) * (3 * x + 1) === 6 * x * x - 3 * x - 7),
      2000 ** 2 / (1254 ** 2 - 1246 ** 2),
      sin(105) * cos(345) - cos(105) * sin(345),
      DC * cos(30) - 5 / sin(30),
    ],
    relays: [
      [[ints(0, 8).find((n) => 5 * n + 10 * (8 - n) === 65), (a) => 5 * a + 5], [firstInt((r) => 6 * (r + 5) === 7 * r - 20), (b, x) => (2 * x + b) / 2], [(6 * 20) / 8, (c, x) => (x + 3 * c) / 3], [-14 / 3, (d, x) => (x - 3 * d) / 4], [2 * sin(75) * cos(75), (e, x) => (x / 2 + 4 * e) / 5]],
      [[ints(0, 11).find((d) => 10 * d + 5 * (11 - d) === 75), (a) => 5 * a + 5], [firstInt((r) => 7 * (r + 5) === 8 * r - 5), (b, x) => (2 * x + b) / 3], [(6 * 25) / 10, (c, x) => (3 * c + x) / 5], [-18 / 4, (d, x) => (x / 2 - 3 * d) / 7], [cos(75) * cos(15) + sin(75) * sin(15), (e, x) => (2 * x + 6 * e) / 9]],
      [[Math.max(...ints(-50, 50).filter((x) => 7 * x < 47)), (a) => 100 * a], [jones, (b, x) => (10 * b) / x], [high(9, 12), (c, x) => (c * x) / 20], [ints(-50, 50).find((x) => Math.abs(4 * x - 8) <= 7 * x + 3), (d, x) => x / (d + 8)], [words('statemeet'), (e, x) => e / (9 * x)]],
      [[Math.max(...ints(-50, 50).filter((x) => 13 * x < 81)), (a) => a + 14], [20000 - jones, (b, x) => b / (2 * x)], [high(15, 20), (c, x) => (3 * x) / (10 * c)], [ints(-50, 50).find((x) => Math.abs(5 * x - 12) <= 3 * x + 2), (d, x) => 10 * x + 9 * d], [words('statesday'), (e, x) => e / (x + 2)]],
    ],
    team: [
      (log(3, 9 ** (1 / 5)) - log(2, 8 ** (1 / 4))) / (log(6, 36 ** (1 / 3)) + log(5, 125 ** (1 / 6))),
      choose(5, 2) * choose(3, 2),
      ints(-50, 50).find((k) => 8 + 4 * k + 24 - 8 === 0),
      [[8, -4], [-2, -4]],
      (15 * (0.9 - 0.75)) / (0.75 - 0.5),
      ({ k }) => Math.log2(-(2 ** -(2 * k + 1)) + 2 ** -(2 * k - 1) - 2 ** (-2 * k)),
      ints(1, 99).filter((d) => (1000 - 10 * d) % 25 === 0).length,
      cut / (4 / cut),
      ({ a, b }) => (a - 1 / b) / (b - 1 / a),
      Math.round((100 * 863 * sin(29, 34)) / sin(42, 16)) / 100,
      (14 - 3) / 2 + (3 - 14),
      (1000 * ((60 * 200) / 5000)) / 20,
      [[1 / 2, 0], [-2, 0], [-1, 2], [-1, -2]],
      distance(C, D),
      sum(ints(0, 4).map((k) => 0.5 * ratio ** k)),
      sum(ints(3, 6).map((k) => choose(6, k) * 0.8 ** k * 0.2 ** (6 - k))),
    ],
  });
  for (const x of [8, -2]) near(16 * x * x + 25 * 16 - 96 * x - 800 + 144, 0);
  for (const x of [1 / 2, -2]) near(2 * x ** 4 + 7 * x ** 3 + 14 * x * x + 11 * x - 10, 0);
  for (const x of ints(-9, 9)) near((2 * x - 1) * (x + 2) * (x * x + 2 * x + 5), 2 * x ** 4 + 7 * x ** 3 + 14 * x * x + 11 * x - 10);
});

test('the 2012 State Meet answers match the problems', () => {
  const t = [0, 1, -1];
  for (let n = 3; n <= 2012; n += 1) t.push(((n - 3) / (n - 1)) * t[n - 2]);
  const die = [1, 2, 3, 4, 6, 8];
  const rolls = die.flatMap((n) => die.map((m) => (n % 2 === m % 2 ? (n % 2 ? 2 * m : m / 2) : m)));
  const star = (a, b) => a ** b - b;
  const meets = (line) => sum(roots((x) => 3 * x - x * x - line(x)).map(line));
  const inserted = (a, b) => { const r = zero((x) => 2 * a * x * x - a * x - b, 0.1, 50); return a * r + a * r * r; };
  const powers = [[0, 1], [-1, 0], [0, -1], [1, 0]];
  const leader = (start) => { // children 0 to 8, counting to 5 from `start`
    const ring = ints(0, 8).map((n) => (start + n) % 9);
    let at = 0;
    while (ring.length > 1) { at = (at + 4) % ring.length; ring.splice(at, 1); }
    return ring[0];
  };
  const parties = ints(1, 100).flatMap((n) => ints(0, n).filter((s) => (n * (n - 1)) / 2 + s === 68));
  const [qa, qb] = solve([[1, 1], [4, 1]], [-6, -42]);
  const shape = [5, 4, 3]; // the sides, from 60 divided by each height
  checkState(2012, {
    individual: [
      180 - 80 - (125 - 50),
      Math.min(2 * 5, 6 + 5 + 7),
      t[2012],
      (580 - 500) / 0.2,
      (180 - 4 * 36) / 2,
      (3 + 1 / 3) ** 2 - (3 - 1 / 3) ** 2,
      ints(1, 100).filter((x) => 100 - 3 * x > 0).length,
      roots((k) => k * k - 4 * k - 5).reverse(),
      [-1 / 2, 1 / 4],
      4 * 3 + 9 - 1 + 5,
      zero((r) => r + (r + 10) / (1 + 10 * r) - 2, 0.5, 0.95),
      rolls.filter((n) => n === 2).length / 36,
      [4 + 3, 1],
      zero((r) => 14 - r - Math.sqrt(Math.max(0, r * r - 49)), 7, 14),
      ({ x }) => Math.sqrt(Math.sin(x) ** 4 + 4 * Math.cos(x) ** 2) - Math.sqrt(Math.cos(x) ** 4 + 4 * Math.sin(x) ** 2),
      factorList(192).filter((n) => n > 10).length,
      ints(1000, 9999).filter((n) => /^[0-5]{4}$/.test(n) && new Set(String(n)).size === 4).length,
      ((a) => Math.abs(a - 1 / a))((3 + Math.sqrt(5)) / 2),
    ],
    relays: [
      [[25 - 6, (a) => (a - 3) / 4], [(2 * 50) / 10, (b, x) => b + x / 2], [(180 - 90 - 26) / 2, (c, x) => (c - x) / 2], [meets((x) => 3 - x), (d, x) => x / (2 * d)], [inserted(3, 9), (e, x) => 2 * e + x]],
      [[36 - 4, (a) => a / 4], [(2 * 60) / 10, (b, x) => b + x + 1], [(180 - 90 - 36) / 2, (c, x) => c - x], [meets((x) => x - 8), (d, x) => d / 2 + x], [inserted(2, 20), (e, x) => e - 2.5 * x]],
      [[star(star(2, 3), 4), (a) => a / 27], [315 / (0.06 + 3 * 0.03), (b, x) => x - b / 100], [distance([-2, 2], [6, -6]), (c, x) => c * c - x * x], [firstInt((x) => 4 ** x - 4 ** (x - 1) === 12), (d, x) => x / 4 + d], [2 ** (6 * Math.log2(3)), (e, x) => 30 * x - e]],
      [[star(star(4, 2), 2), (a) => Math.sqrt(a + 2)], [(2 * 250) / (0.08 + 2 * 0.06), (b, x) => b / 100 - x], [distance([-3, 3], [4, -4]), (c, x) => x * x - c * c], [firstInt((x) => 3 ** x - 3 ** (x - 1) === 18), (d, x) => (d + x) / 2], [2 ** (5 * Math.log2(3)), (e, x) => e - 5 * x]],
    ],
    team: [
      Math.round(1000 * (Math.cbrt(0.971 * 1.089 * 1.069) - 1)) / 10,
      29 * ints(0, 9).find((n) => ints(0, 9 - n).some((d) => 5 * n + 10 * d + (9 - n - d) === 29)),
      9 + choose(9, 2),
      Math.sqrt(1 / 2),
      [ints(1, 2012).reduce(([re, im], n) => { const [c, d] = powers[(n - 1) % 4]; return [re + n * c, im + n * d]; }, [0, 0])],
      qa / qb,
      Math.round(Math.acos((shape[1] ** 2 + shape[2] ** 2 - shape[0] ** 2) / (2 * shape[1] * shape[2])) / degrees),
      100 * Math.round((143 * 1.394) / 0.606),
      ints(600, 999).filter((n) => [5, 6, 7].includes(Math.floor(n / 10) % 10) && [2, 3, 5, 7].includes(n % 10)).length,
      ['Andy', 'Betty', 'Cathy', 'Deb', 'Ed', 'Fred', 'Guy', 'Helen', 'Igor'][ints(0, 8).find((n) => leader(n) === 0)],
      [(8 - 3) / 2, 3 + (2 * 66) / 11],
      (3 * 4) / Math.hypot(4, 8),
      ({ x }) => (3 / (x - 2) - 6 / (x * x - 4)) / (3 / (x + 2) - 1 / (2 - x)),
      factorList(2 ** 22 + 1).filter((n) => factors(n) === 2),
      parties,
      (200 - 140 - 24) / 2,
    ],
  });
});

test('the 2013 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const root = firstInt((a) => [3 / 2, 2 / 5, 1 / 3].every((e) => nearly(a * e, Math.round(a * e))));
  const sets = ints(3, 200).flatMap((x) => ints(x + 2, x + 7).map((n) => ({ n, list: [x, x + 7, n, x + 2, x - 1, x - 2].sort((a, b) => a - b) })))
    .filter(({ n, list }) => { const mean = sum(list) / 6; return list[4] === n && nearly(mean, (list[2] + list[3]) / 2 + 1) && nearly(list[0] * n, mean + 4); });
  const star = (a, b) => a * a - b / 2;
  const det3 = ([a, b, c]) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  const ab = zero((x) => 0.5 * x * 5 * x * sin(30) - 90, 0, 100);
  const fits = ints(1, 20).flatMap((n) => ints(1, 20).filter((m) => nearly(n / m + m / (3 * n), (2 * m + 3) / (6 * n) - (2 * n - m) / (4 * m * n))).map((m) => m + n));
  const mary = firstInt((m) => 7 * (m + 13) === 4 * (3 * m - 9 + 13));
  const nest = (n) => 1 / (1 - 1 / (1 + 1 / (n + 1)));
  const middle = (f) => 3 * firstInt((x) => x > 1 && f(x));
  const crossing = (k, c) => sum([[-10, -1], [0, 10]].map(([low, high]) => { const x = zero((t) => t + k * (t * t + t + c) - 1, low, high); return x + (1 - x) / k; }));
  const f = (x) => Math.sqrt(8 * x - x * x) - Math.sqrt(Math.max(0, 14 * x - x * x - 48));
  const gauss = ints(-9, 9).flatMap((a) => ints(-9, 9).map((b) => [a, b])).filter(([a, b]) => (a || b) && !ints(2, 9).some((n) => a % n === 0 && b % n === 0)
    && nearly((2 * a * b) / (a * a + b * b), 12 / 13) && nearly((a * a - b * b) / (a * a + b * b), -5 / 13)).map(([a, b]) => Math.abs(a + b));
  assert.ok(gauss.length === 2 && gauss[0] === gauss[1]);
  const d = (77 / 11 - 17 / 3) / 2;
  checkState(2013, {
    individual: [
      [[-2, -7], [5, -21]],
      root * (1 + 3 / 2 + 2 / 5 + 1 / 3),
      ints(1, 6).flatMap((a) => ints(1, 6).map((b) => a + b)).filter(isPrime).length / 36,
      20 * (1 - 0.6),
      [[8 * 8 - 2 * 2, 2 * 8 * -2]],
      sets.map(({ list }) => sum(list) / 6),
      lcm(48, 64),
      (4 + 6 + 6) * (6 / 4),
      (15 * 14 + 16 * 15 + 2 * 1) / 2,
      star(2, star(3, 4)),
      6 * ab,
      Math.min(...fits),
      180 - 360 / 8,
      ({ x, y }) => 20 * (2 * x) ** 3 * (y * y / 4) ** 3,
      700 / (1 - 0.2 + 1 - 0.4),
      [180 - 140, (180 - 70) / 2, 70],
      det3([[2, 4, -1], [3, -2, 2], [1, 3, 4]]),
      ints(0, 359).filter((t) => nearly(2 * sin(t) - 2 * sin(t) * cos(t) + cos(t), 1)),
    ],
    relays: [
      [[ints(-20, 20).filter((x) => 3 * x + 4 > 5 * x - 2).at(-1), (a) => 4 ** a], [mary, (b, x) => 8 * (x - b)], [(16 * 16) / 2 - 64, (c, x) => c - 6 * x],
        [zero((x) => x / (x + 1) + (3 * x - 1) / (3 * x) - (x + 1) / x, 0.5, 50), (e, x) => x / (2 * e)], [zero((x) => (2 * x * x - 45) / (3 * x - 9) - (x - 3), 9, 50), (e, x) => 4 * e - 5 * x]],
      [[ints(-20, 20).filter((x) => 2 * x - 5 > 6 * x + 7).at(-1), (a) => a + 5], [3 * mary - 9, (b, x) => b / (x + 3)], [64 + (16 * 16) / 2, (c, x) => c - 20 * x],
        [zero((x) => x / (x + 1) + (2 * x + 1) / (4 * x) - (x + 4) / 4, 0.5, 50), (e, x) => x - e ** 3], [zero((x) => (2 * x * x - 45) / (3 * x - 9) - (x - 3), 4.8, 9), (e, x) => 6 * e - 3 * x]],
      [[nest(2), (a) => -a], [middle((x) => 3 * x === x * x - 1 - 3), (b, x) => b / (x - 2)], [2 * Math.sqrt(2 * 8), (c, x) => x ** (c / 2)], [crossing(4, -5), (e, x) => e * x], [5 - 3 + 10 + Math.sqrt(100 - 36), (e, x) => e / (x + 9)]],
      [[nest(3), (a) => 4 / (3 - a)], [middle((x) => 3 * x === (x - 1) * x - 5), (b, x) => b / (x - 3)], [2 * Math.sqrt(3 * 12), (c, x) => (x + 1) ** (c / 2)], [crossing(3, -1), (e, x) => -x / (3 * e)], [10 + Math.sqrt(100 - 36) - (5 - 3), (e, x) => x / (e - 4)]],
    ],
    team: [
      7 / 3 + 7 / 4 - 3 / 4,
      100 - sum(ints(1, 10)),
      ({ x }) => (x ** 3 - 6 * x * x + 11 * x - 6) / (x ** 3 - 2 * x * x - 5 * x + 6),
      Number((parseInt('22024', 6) / parseInt('52', 6)).toString(6)),
      (x) => !nearly(x, 0) && !nearly(x, 1.5) && below(0, (1 - x * x) / x / (2 * x - 3)),
      [[2.5 - 3, 0], [2.5 + 3, 0]],
      24 + 2 * distance([8 * Math.sqrt(3), 0], [6 * Math.sqrt(3), 6]),
      Math.max(...ints(0, 2000).map((n) => f(6 + n / 1000))),
      3 - 7 - 1 + 1 - (3 + 4 - 10 - 7),
      parseInt('5a63', 12),
      ({ x }) => 1 / (1 + 1 / (x - 1 / (1 - x))),
      ((6 * 6) / 2) * Math.sqrt(25 - 9) / 3,
      [[1, 3 - 6 + 1], [-2, -8 + 16 + 11]],
      gauss[0],
      (x) => !nearly(x, -1) && atMost(Math.abs(3 * x - 1), Math.abs(x - 1) * Math.abs(x + 1)),
      9 + (13 - 7) / d,
    ],
  });
});

test('the 2014 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const most = (list, f) => list.reduce((a, b) => (f(b) > f(a) ? b : a));
  const rounded = [2.445, 2.45, 2.545, 22 / 9, 27 / 11, 2 + 41 / 90, 28 / 11, 2 + 9 / 20, 2 + 11 / 20, 3 / (1 + 11 / 49)];
  const scores = new Set([...ints(1, 20).flatMap((n) => [n, 2 * n, 3 * n]), 25, 50]);
  const ways = (people, pencils) => (people === 1 ? 1 : sum(ints(1, pencils - people + 1).map((n) => ways(people - 1, pencils - n))));
  const ascending = (from, left) => (left ? sum(ints(from, 9).map((n) => ascending(n + 1, left - 1))) : 1);
  const op = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b };
  const two = Object.keys(op).flatMap((f) => Object.keys(op).map((g) => ('*/'.includes(g) && '+-'.includes(f) ? op[f](1, op[g](2, 2)) : op[g](op[f](1, 2), 2))));
  const data = [[95, 86], [76, 84], [57, 82], [38, 80], [19, 78]];
  const chance = [0, 0, 0, 0, 0, 0, 1];
  for (let i = 0; i < 3000; i += 1) for (const n of [1, 2, 3, 4, 5]) chance[n] = ((6 - n) * chance[n + 1] + n * chance[n - 1]) / 6;
  const posts = (...list) => sum(list.map((side) => Math.ceil(side / 10)));
  const cubic = (x) => 2 * x ** 3 - 15 * x * x + 9 * x - 12;
  const foot = (a, c) => c / 2 - (a * a) / c;
  const dbe = (a, b, c) => (a * b) / c + c / 2 + foot(a, c);
  checkState(2014, {
    individual: [
      100 * (1 - (4 / 5) ** 2),
      firstInt((n) => (10n ** 15n + BigInt(n)) % 99n === 0n),
      (4 * 5 + 3 * 12) / (5 * 13),
      most(ints(80, 89), factors),
      factorList(720).filter((y) => 720 / y >= y && 720 / y < 4 * y).length,
      4 * Math.PI * (100 ** 2 / 20 + 20),
      Math.sqrt(122500),
      (x) => atMost(8 * sin(30), x),
      ways(10, 16),
      ints(-50, 50).find((k) => { const m = times([[4, -1], [2, -3]], [[-2, k], [1, -3]]); return m[0][0] * m[1][1] - m[0][1] * m[1][0] === 200; }),
      rounded.filter((n) => atMost(2.45, n) && below(n, 2.55)).length,
      1 + (1200 - (1200 / tan(60)) * tan(30)) / 10,
      sum(ints(0, 39).map((n) => 2 * n - 19)),
      ascending(1, 7),
      ints(1, 60).filter((n) => !scores.has(n)).length,
      ints(1, 1000).filter((n) => !Number.isInteger(Math.sqrt(n))).length,
      16 + distance([10, 16], [2, 1]) - Math.sqrt(4 + 4 + 1),
      2 * Math.sqrt(Math.PI * ((4 * 5280 ** 2) / 640)),
    ],
    relays: [
      [[firstInt((n) => (8758 + n) % 11 === 0), (a) => a * a], [posts(101, 89, 61, 51), (b, x) => x - b], [Math.hypot(15 * (16 / 8) - 15, 8), (c, x) => Math.sqrt(x + c - 1)],
        [cubic(7), (d, x) => (7 * x + 12) / d ** 2], [((13 * 12) / (52 * 51)) / 2, (e, x) => x / e]],
      [[firstInt((n) => (4764 + n) % 11 === 0), (a) => a * a], [posts(91, 82, 51, 49), (b, x) => x - b], [Math.hypot(24 * (14 / 7) - 24, 7), (c, x) => Math.sqrt(x + c + 5)],
        [cubic(6), (d, x) => (d - 4) / x], [((4 * 3) / (52 * 51)) / 2, (e, x) => (1 / e - 1) / x]],
      [[6 * 5 * 4, (a) => a - 50], [Math.sqrt((37 * 20) / 7.4), (b, x) => x / b], [foot(3, 5), (c, x) => x / c], [Math.sqrt(20 / 45), (d, x) => x / d], [dbe(8, 15, 17), (e, x) => e * x + 2 * e]],
      [[7 * 6, (a) => a / 2], [Math.sqrt((35 * 15) / (21 / 16)), (b, x) => b * x], [foot(6, 10), (c, x) => x / c], [Math.sqrt(16 / 25), (d, x) => x / d], [dbe(9, 12, 15), (e, x) => e * x]],
    ],
    team: [
      (12 * 23) / 10 + 7,
      new Set(two).size,
      'rhombus',
      85 * (sum(data.map(([n]) => n)) + 1) - sum(data.map(([n, x]) => n * x)),
      -2 - 3 * ((243 - 18 + 24 + 21) / 27 - 9),
      (18 * (1 / 2) ** 2) / (3 / 4) ** 2,
      115 + 4 + 12 ** 3 + 2 ** 4 + 4 ** 2,
      chance[1],
      ints(-50, 50).filter((x) => x * x < 8 || x === -8).length,
      Math.max(...factorList(13 ** 3 + 6 ** 3).filter(isPrime)),
      sum(ints(1, 85)) - 3602,
      12 * (216 / 27) ** (2 / 3),
      ints(1, 100).filter((n) => ints(-40, 40).some((a) => (n - 8 * a) % 5 === 0)).length,
      [2 ** 7 + 400 - 529 < 0, Math.abs(tan(134)) > 1, true, false, false, -16 * 10 + 32 * 5 === 0, 12 * 4 - 6 * 8 === 0, (-1 / 16) ** 5 < 0, 3 / Math.PI < 1].filter(Boolean).length,
      [0, -1],
      Math.sqrt(2 ** 2 - 1) / Math.PI,
    ],
  });
  for (const t of [0, 1, 2, 3]) assert.ok(nearly(distance([2 * Math.cos(t), 2 * Math.sin(t)], [0, -1]) ** 2, 5 + 4 * Math.sin(t)));
});

test('the 2015 State Meet answers match the problems', () => {
  const sides = firstInt((n) => 90 * (n - 2) * (n - 3) === 1800, 3);
  assert.equal(sides, 7);
  const power12 = ints(2, 9).filter((n) => [2, 3, 4].every((k) => nearly((n ** 12) ** (1 / k), Math.round((n ** 12) ** (1 / k)))))[1];
  const cube = ints(0, 7).map((n) => [n & 1, (n >> 1) & 1, n >> 2]);
  const gap2 = (a, b) => sum(a.map((x, i) => (x - b[i]) ** 2));
  const corners = ints(0, 7).flatMap((i) => ints(i + 1, 7).flatMap((j) => ints(j + 1, 7).map((k) => [i, j, k].map((n) => cube[n]))));
  const notRight = corners.filter(([a, b, c]) => { const [x, y, z] = [gap2(a, b), gap2(b, c), gap2(a, c)].sort((m, n) => m - n); return x + y !== z; });
  const rad = 180 / Math.PI;
  const grid = [[-1, 0, 1], [Math.sin(Math.PI / 3) ** 2, 1, 1 / Math.tan((3 * Math.PI) / 4)], [0, Math.tan((-5 * Math.PI) / 4), (1 / Math.sin(Math.PI / 4)) ** 4]];
  const det3 = ([a, b, c]) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  const q = (700 + 150) / (5 * 5 + 2 * 10 + 25 + 2 * 50);
  const diagonals = (angle) => { const n = 360 / angle; return (n * (n - 3)) / 2; };
  const choose = (n, k) => ints(1, k).reduce((a, i) => (a * (n - k + i)) / i, 1);
  const a = [7, 8, 9]; while (a.length < 2015) a.push(a.at(-1) - a.at(-2) + a.at(-3));
  const quartic = (x) => 6 * x ** 4 + 17 * x ** 3 - 36 * x * x - 57 * x + 70;
  const pairs = ints(1, 8).filter((y) => nearly((25 * 3 ** 8) ** (1 / y), Math.round((25 * 3 ** 8) ** (1 / y)))).map((y) => Math.round((25 * 3 ** 8) ** (1 / y)) + y);
  const [blueU] = solve([[9, 3], [3, 5]], [0, 3]);
  const [, greenV] = solve([[5, 4], [2, -1]], [-1, 10]);
  const ad = zero((x) => x * (x + 12) - 64, 0, 50);
  checkState(2015, {
    individual: [
      Math.min(...[6, -6].flatMap((x) => [5, -5].map((y) => x - y))),
      'heptagon',
      factors(power12 ** 12),
      sum(ints(4, 10).filter((n) => n !== 4 && n !== 7)),
      ({ x }) => (1 - x * x) / (1 - x ** -2),
      zero((x) => Math.log(20 * x + 9) - Math.log(10 * x - 9) - Math.log(5 * x - 4), 1, 9),
      4 + ((-6 - 4) / (5 - 3)) * (11 - 3),
      sum(solve([[2, -1, 1], [3, 6, -1], [1, 1, 6]], [12, 2, 1])),
      det3(grid),
      Math.round(Math.log(27 * 4 ** 5 * 6 ** 4) / Math.log(12)),
      Math.ceil((2 * (12 * 13 + 2 * 13 * 5 + 2 * 12 * 5)) / 10),
      notRight.length / corners.length,
      Math.hypot(9, 12) - Math.hypot(9 - 4, 12),
      2 - (5 * 4 + 5 * 5) / 3,
      2 * Math.sqrt(5 ** 2 - 4 ** 2),
      30 / 3,
      zero((x) => x ** 3 - 4, 0, 3),
      1 / Math.PI ** 2,
    ],
    relays: [
      [[1 / blueU, (n) => -n], [(4 * 83 - 5 * 34) / 9, (b, x) => x * b], [(9 * 40) / 2, (c, x) => 3 * x - c], [7 ** (Math.log(289) / Math.log(7) / 2 + 1), (d, x) => d - 2 * x], [10 * 20, (e, x) => (e - 4 * x) ** 2]],
      [[1 / greenV, (n) => -2 / n], [(5 * 49 - 2 * 70) / 7, (b, x) => b * x], [(20 * 21) / 2, (c, x) => c / (x - 15)], [6 ** (Math.log(256) / Math.log(6) / 2 + 1), (d, x) => (3 * x * d) / 4], [8 * 16, (e, x) => e * Math.sqrt(x)]],
      [[(-3) ** 3 - (-2) ** 3, (n) => n - 1], [q, (b, x) => -x / b], [diagonals(45), (c, x) => x * c], [choose(9, 3) * (-2) ** 3, (d, x) => (d + 32) / -x], [2 * ((3 * 3 + 41) / 10) - (3 * -7 + 41) / -10, (e, x) => (e - x) ** 3]],
      [[(-4) ** 3 - (-3) ** 3, (n) => -n], [2 * q - 3, (b, x) => (x + 5) / b], [diagonals(36), (c, x) => x ** 3 / (c + 1)], [choose(6, 4) * (-2) ** 4, (d, x) => d / (x + 6)], [3 * ((5 * -3 + 3) / -6) + 2 * ((5 * 3 + 3) / 6), (e, x) => (x + e) ** 2]],
    ],
    team: [
      5 * (360 / 8),
      168 / 0.1 / 1.4,
      0.5 * 4 * Math.sqrt(6) * ((4 * Math.sqrt(6) * sin(45)) / sin(60)) * sin(75),
      [1, -2, 5 / 3, -7 / 2].filter((x) => Math.abs(quartic(x)) < 1e-9),
      firstInt((n) => 1440 - 9 * n < 180),
      a[2014],
      solve([[5, 1], [4, 5]], [1, 1 / 2])[0],
      (x) => !nearly(x, -3 / 2) && !nearly(x, 5) && atMost(2 / (2 * x + 3), 5 / (5 - x)) && atMost(6 * x * x + 5 * x - 50, 0),
      Math.min(...pairs),
      120 * 2 ** 5,
      [[6, 9], [-0.9, -0.5]].map(([low, high]) => zero((x) => 5 * (4 * x + 1) * (x + 3) - 5 * (6 * x - 7) * (x + 1) - (x - 2) * (x + 3), low, high)),
      Math.sqrt(ints(1, 10).reduce((m, n) => m * n)),
      firstInt((n) => 2015 / n < 1),
      1 / Math.cos(225 / rad) ** 2 - Math.abs(Math.tan(225 / rad)),
      ((8 * 30 + 21 / 2 - 21 * 6) / 360) * 36 * Math.PI,
      8 + (ad + 12) + Math.sqrt((ad + 12) ** 2 - 64),
    ],
  });
});

test('the 2016 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const base = firstInt((b) => 3 * b * b + 2 * b + 1 === 86);
  const w = zero((x) => (x + 20) * (2 * x + 20) - 2 * x * x - 2800, 0, 500);
  const quarters = firstInt((q) => 25 * q + 15 * q + 10 * (3 * q - 16) === 470);
  const third = ints(-20, 20).find((x) => 2 * (2 * x + 3) === 6 * x - 2);
  const across = (A, B) => -(A * 2) / B; // Ax + By and 2x + ay meet at right angles when 2A + Ba = 0
  const hours = zero((t) => 80 * t - 65 * (t - 0.5) - 70, 0, 10);
  const mean = (k) => { const a = 7; const x = a + k; return a - (2 * x - a); };
  const ben = firstInt((x) => 3 * (x + 12) === 2 * (x + 22));
  const rhombus = (side, gap) => { const d = zero((x) => x * x + (x + gap) ** 2 - 4 * side * side, 0, 2 * side); return (d * (d + gap)) / 2; };
  const power = (bottom) => zero((x) => 14 * x + 11 - Math.log2(bottom) + 2 * (21 * x - 1) - 5 - 3 * (7 * x + 10) + 7, -5, 5);
  const coins = ints(0, 8).flatMap((q) => ints(0, 8 - q).flatMap((d) => ints(0, 8 - q - d).map((n) => [q, d, n, 8 - q - d - n])))
    .filter(([q, d, n, c]) => 25 * q + 10 * d + 5 * n + c === 145);
  assert.equal(coins.length, 1);
  const ladder = zero((h) => h * h + 225 - (h - 13) ** 2 - 576, 0, 100);
  const nested = ints(1, 60).reduce((x) => Math.sqrt(20 + x), 0);
  const half = zero((x) => 2 * x - 1 / (x * x), 0.1, 3);
  const high = 3 * (1 + 1 / Math.sqrt(3)); // the height of the triangle when a = 3
  checkState(2016, {
    individual: [
      100 - (70 + 50 - 100),
      [Math.sqrt(10), -Math.sqrt(10), 0.1, -0.1],
      Math.max(...factorList(8091).filter(isPrime)),
      zero((x) => x * x + 8 * x - 20, 0, 20) ** 2,
      Math.sqrt(sum(ints(1, 87).map((n) => 2 * n - 1))),
      (4 * Math.PI * 0.5 ** 2) / 6,
      (3 * quarters - 16) / 10,
      sum([...String(((27 - (4 ** 2 - 14) ** 2) ** 2 + 1))].map(Number)),
      third - 1 + 16 * (third + 4),
      6 * w,
      zero((x) => Math.log10(x + 1) + Math.log10(x + 2) - Math.log10(2 * x + 22), 0, 20),
      ints(0, 359).filter((t) => nearly(sin(t), cos(2 * t))),
      base * base + 2 * base + 3,
      36 * Math.PI,
      Math.sqrt(3 + 2 * Math.sqrt(2)) - Math.sqrt(3 - 2 * Math.sqrt(2)),
      firstInt((n) => 180 - n === 0.8 * (200 - n)),
      ints(1, 30).flatMap((q) => ints(1, 30).filter((r) => nearly(1 + 1 / (q + 1 / r), 25 / 19)).map(() => q)),
      6 + 4 + (6 - 4),
    ],
    relays: [
      [[across(3, -5), (a) => 15 * a], [65 * (hours - 0.5), (b, x) => 100 * x + b + 67], [(25 ** 2 - 24 ** 2) * Math.PI, (c, x) => x - c / Math.PI], [Math.sqrt(20 * 720), (d, x) => x / 4 - d], [6 ** 4 - 6 ** 3, (e, x) => 3 * x - e]],
      [[across(5, -3), (a) => 15 * a], [80 * hours, (b, x) => 8 * (x + b) - 44], [(17 ** 2 - 15 ** 2) * Math.PI, (c, x) => x - c / Math.PI], [120 ** 2 / 720, (d, x) => x / 4 - d], [5 ** 5 - 5 ** 4, (e, x) => e - 5 * x]],
      [[mean(1), (a) => 8 - a], [ben + 10, (b, x) => b - x], [rhombus(15, 6), (c, x) => c / x], [(5 * 4) / 2, (d, x) => d * x], [power(8), (e, x) => 7 * e * x]],
      [[mean(-2), (a) => 8 - a], [ben, (b, x) => b - x], [rhombus(10, 4), (c, x) => c / x], [5, (d, x) => d * x], [power(Math.sqrt(2)), (e, x) => (x + 20) * e]],
    ],
    team: [
      (1 * 3) / 12,
      1 / firstInt((d) => nearly((1 + d) / (2 * d), 3 / d)),
      (3 - 4) ** 5,
      Math.hypot(ladder, 15),
      (3 * Math.PI) / 2,
      zero((b) => b - (high - (3 + b) / Math.sqrt(3)), 0, 3) / 3,
      (sin(15) + cos(15)) ** 4 - (sin(15) * cos(15)) ** 2,
      (100 - 34 - (100 - 64)) / 4,
      coins[0][2] / 8,
      ({ r }) => (-2 * r) / r ** 2,
      [9, -9, 16, -16].filter((x) => 25 * Math.abs(x) === x * x + 144),
      distance([0, 6], [4 * sin(60), 4 * cos(60)]),
      `12:${Math.round(60 * zero((t) => t / 4 + 2.5 / 3 - 1, 0, 3))} PM`,
      nested,
      (2 * half) ** 2,
      sum(ints(4951, 5050)),
    ],
  });
  assert.equal(sum(ints(1, 99)) + 1, 4951); // the first number in row 100
});

test('the 2017 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const gcf = (a, b) => (b ? gcf(b, a % b) : a);
  const backTo0 = (x, y) => 5 - (4 * (y - 5)) / (x - 4);
  const bowl = solve([[36, 6, 1], [4, 2, 1], [100, 10, 1]], [0, -4, 0]);
  const list = [3, 5, -2, 3, 7, 3, 9].sort((a, b) => a - b);
  const c = zero((t) => 2 * (90 - t) + (90 - t) + t + t / 1.25 - 180, 0, 90);
  const f = (x) => 4 / (x - 1) - (x + 3) / (x * x - 1);
  const whole = firstInt((q) => [5 / 4, 1 / 6, 3 / 2].every((e) => nearly(e * q, Math.round(e * q))));
  const [x4, y4, z4] = solve([[1, 1, 2], [3, -4, -5], [4, 3, 2]], [1, 4.5, 2]);
  const product = times([[4, 3], [2, -1], [5, 4]], [[-2, 5], [3, 4]]).flat();
  const spread = (k) => { const fit = ints(0, 359).filter((t) => t % 90 && nearly(tan(t) ** 2, k)); return Math.max(...fit) - Math.min(...fit); };
  const kite = (n) => { const flat = n * (n / 2) / 2; const root = n * n / 4; return flat + root + 3; };
  const same = (4 * 3 + 6 * 5 + 6 * 5) / (16 * 15);
  const edge = (test) => zero((x) => (test(x) ? 1 : -1), 0, 1);
  const meet = ([a, b], [c2, d], [e, g]) => solve([[a, b], [c2, d]], [e, g]);
  checkState(2017, {
    individual: [
      gcf(154, 242),
      ints(3, 50).filter(isPrime).length / 50,
      backTo0(10, 10) + backTo0(10, -3),
      (v) => (v.b + 1) / (v.c - v.a),
      (3 * 6 * 6) / tan(60),
      sum(bowl),
      sum(list) / 7 + list[3] + 3 + 9 + 2,
      3 * firstInt((n) => (n * (n + 1) * (n + 2)) / 3 === 40) + 3,
      (x) => atMost(4 * Math.abs(x), Math.abs(x * x - 4)),
      ints(2, 12).filter((n) => isPrime(n) && isPrime(24 - n)).map((n) => [n, 24 - n]),
      3 * (90 - c),
      zero((x) => Math.sqrt(9 * x + 12) - Math.sqrt(3 * x - 2) - Math.sqrt(6 * x + 2), 1, 3),
      2 * (2 * -2 + 3 * 4) + 3 * (4 * -2 + 3 * 3) + 4 * (4 * 4 - 2 * 3),
      (2 * 2 - 49) / (2 * 7 - 4),
      [[1 + 4 + 3, -1 + 5], [1 + 4 - 3, -1 + 5]],
      25.97 - 25.97 / 1.06,
      24 / 4,
      5 ** (Math.log(6) / Math.log(5) + Math.log(2) / Math.log(625) + Math.log(3) / Math.log(25)),
    ],
    relays: [
      [[sum(meet([8, -5], [4, -3], [-3, -5])), (a) => 2 * a], [90 * (2 / 10), (b, x) => (x + b) / 2], [kite(12), (q, x) => 1.5 * x + q],
        [edge((x) => Math.abs(2 * x - 5) < 4 * x + 3), (d, x) => d * x - 2], [same, (e, x) => x / e]],
      [[meet([9, 7], [4, 5], [-3, 10]).reduce((a, b) => a * b), (a) => -a / 2], [80 * (2 / 10), (b, x) => 2 * x - b], [kite(6), (q, x) => 2 * q - x],
        [edge((x) => Math.abs(2 * x - 5) <= 4 * x + 3), (d, x) => x - 7 * d], [1 - same, (e, x) => x / e]],
      [[((15 * 16) / 24) * (3 + 2 - 4) * (2 + 5 - 4), (a) => a / 3], [(3.32 * 2 - 4.48) / 3, (b, x) => 10 * b * x], [60 * (6 / 8) ** 2, (q, x) => 4 * q - x],
        [sum(product), (d, x) => x - d / 3], [spread(1), (e, x) => x + e / 10]],
      [[((30 * 24) / 36) * (5 + 2 - 3) / (7 + 4 - 3), (a) => 2 * a], [(3.5 * 5 - 4.3) / 6, (b, x) => b * x], [(10 + 12 + 20) * (30 / 12), (q, x) => (4 * q + 20) / x],
        [sum(product.slice(0, 3)) - sum(product.slice(3)), (d, x) => 2 * x - d], [spread(3), (e, x) => x - e / 10]],
    ],
    team: [
      (4 * 2) / 3,
      (87 * 38 * 16) / 3 / 1728,
      250 / (0.6 * 1.25 + 0.2 * 1.5 + 0.2),
      x4 + y4 + z4,
      ({ x }) => (2 * x + 3) / (x + 5) - (3 * x + 2) / (x - 5) + (2 * x * x + 13 * x + 55) / (x * x - 25),
      [zero(f, -0.9, 0.5), 0],
      sum(ints(1, 38).map((n) => 345 + ((n - 21) * (527 - 345)) / 14 + 287 + ((n - 17) * (602 - 287)) / 21)),
      ints(1, 359).filter((t) => t !== 180 && nearly(cos(t) ** 2 / sin(t) - cos(t) / sin(t), sin(t))),
      whole * (1 + 5 / 4 + 1 / 6 + 3 / 2),
      3 * 7 + 3 * 4,
      `2:${Math.round(((48 / 7) % 1) * 60)} PM`,
      3 + 1 / 2,
      (-9 + 19) / 17 + (2 + 1) / 5,
      (x) => ![1, 2, 3].some((n) => nearly(x, n)),
      shoelace([[-5, 12], [-3, -9], [10, -2], [16, 21]]),
      [[2, 4], [1, 2], [-5, -3]].map(([low, high]) => zero((x) => (x + 2) * (x + 1) * (5 * x - 3) - (x - 2) * (x + 3) * (5 * x - 3) - (2 * x + 1) * (x + 3) * (x + 1), low, high)),
    ],
  });
});

test('the 2018 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const scores = () => { let all = new Set([0]); for (let i = 0; i < 6; i++) for (const q of [3, 4, 5]) all = new Set([...all, ...[...all].map((t) => t + q)]); return all.size; };
  const primePower = (q) => { let n = 15; let e = 0; while (n) { n = Math.floor(n / q); e += n; } return e + 1; };
  const pass = (slow, fast, miles) => miles - slow * ((2 * miles) / (slow + fast));
  const meetAt = ([a, b], [c, d]) => (b + d) / 2 - ((c - a) / (d - b)) * (4.5 - (a + c) / 2);
  const triples = [[8, 15, 17], [18, 80, 82], [65, 72, 97], [37, 51, 63], [30, 40, 50], [1 / 2, 2 / 3, 5 / 6], [24, 70, 74], [19, 77, 80], [15, 36, 39]];
  const perfect = ints(2, 7).filter((n) => isPrime(2 ** n - 1)).map((n) => (2 ** n - 1) * 2 ** (n - 1));
  const change = (few, back, many) => 5000 - (many * (1000 - back)) / few;
  const clock = ints(1, 12).flatMap((h) => ints(0, 59).map((m) => 100 * h + m));
  const [mx, my] = solve([[22, 23], [23, 22]], [16, 29]);
  const [x3, y3, z3] = solve([[2, 3, -1], [1, -1, 3], [6, 5, -7]], [14, -16, 34]);
  const bd = zero((x) => x * (x + 10) - 144, 0, 50);
  const wed = ints(1, 7).map((first) => first + 14);
  checkState(2018, {
    individual: [
      scores(),
      (180 - 110) - (180 - (180 - 110) - (180 - 120)),
      [2, 3, 5, 7, 11, 13].map(primePower).reduce((a, b) => a * b),
      6 * 24,
      (55 / 125) * 60,
      sum(ints(0, 359).filter((t) => t % 90 && nearly((tan(t) - Math.sqrt(3)) * (3 / cos(t) ** 2 - 4), 0))),
      (20 * 780) / 24,
      Math.sqrt(10 * bd),
      3 * firstInt((x) => 12 * (5 * x + 12) === 7 * (8 * x + 24)),
      7 / 32 + 20 * (17 / 64 - 7 / 32),
      firstInt((n) => [25 / 12, 35 / 48, 75 / 108].every((c) => nearly((c * n) / 5, Math.round((c * n) / 5)))) / 5,
      firstInt((b) => (6 * b) % 11 === 0 && (6 * b) / 11 >= 100, 100),
      4 ** 3 * 3,
      Math.hypot(40 * sin(60) / Math.SQRT2 / tan(60), 8 * Math.sqrt(3)),
      (k) => k > 0 && k <= 1 / 4,
      mx * my,
      6 * (2 / 3 - 5 / 8),
      Math.round(Math.sqrt((4000 + 52.8 / 5280) ** 2 - 4000 ** 2)),
    ],
    relays: [
      [[solve([[7, -12], [5, 6]], [-19, 103])[1], (a) => a * a], [pass(7, 9, 7), (b, x) => 5 * b * x], [meetAt([0, 1], [4, 9]), (c, x) => c * x], [15 - 6, (d, x) => x / (d + 21)],
        [Math.sin(Math.atan(Math.cos(Math.asin(1 / 2)))), (e, x) => e * e * x]],
      [[solve([[9, -8], [-7, 4]], [-151, 93])[1], (a) => (a + 2) ** 2], [pass(6, 7, 10), (b, x) => (4 * b * x) / 5], [meetAt([-1, 2], [5, 10]), (c, x) => c * x], [17 - 4, (d, x) => x / d],
        [1 / Math.cos(Math.atan(1 / Math.sin(Math.acos(1 / 2)))), (e, x) => e * e * x]],
      [[(100 * 2 * 0.9) / 3, (a) => (3 * a) / 5], [change(2, 126, 11), (b, x) => b - 5 * x], [(15 * 21) / (14 + 21), (c, x) => (3 * c + 5 * x) / 2],
        [4.75 + (12 / 25) * (14.125 - 4.75), (d, x) => (4 * d + 9) / x], [sum(perfect.slice(0, 3)), (e, x) => Math.sqrt(e - x)]],
      [[(100 * 3 * 0.3) / 2, (a) => (3 * a) / 5], [change(3, 76, 16), (b, x) => 3 * x - b], [(24 * 25) / (15 + 25), (c, x) => (3 * c + 5 * x) / 9],
        [4.25 + (9 / 30) * (16.125 - 4.25), (d, x) => (100 * x) / d], [perfect[3], (e, x) => Math.sqrt((e + 64) / x)]],
    ],
    team: [
      Math.min(...wed) * Math.max(...wed),
      5 - 2,
      roots((y) => 16 + y * y + 8 + 4 * y - 164).reduce((a, b) => a * b),
      Number((2 ** 8 - 1).toString(2)),
      triples.filter(([a, b, c]) => nearly(a * a + b * b, c * c)).length,
      Math.max(...factorList(124488).filter(isPrime)),
      firstInt((n) => (n * 170) % 190 === 0),
      ints(200, 700).filter((n) => (n % 2 === 0 || n % 3 === 0) && n % 6).length / 501,
      6 / 15,
      ints(-8100, -900).filter((x) => x > -8000 && x < -1000).length,
      x3 + y3 - z3,
      ((12 + 35 - 37) / 2) ** 2,
      180 - 270 / 2,
      2 * 2 ** 5,
      firstInt((n) => factors(n) === 20),
      clock.filter((n) => Number.isInteger(Math.sqrt(n))).length,
    ],
  });
});

test('the 2019 State Meet answers match the problems', () => {
  const log = (base, x) => Math.log(x) / Math.log(base);
  const op = (a, b) => a * b - b ** a;
  const chain = (c) => { const b = c / 2 + 1; return b * b - c + b; };
  const product = (A, B) => { const [[a, b], [c, d]] = times(A, B); return a * d - b * c; };
  const [lx, ly] = solve([[8, -10], [3, 11]], [-54, 201]);
  const total = (n) => (n * (n + 1)) / 2;
  const n7 = firstInt((n) => total(3 * n) - total(n) === 150);
  const c5 = [[1, 15], [15, 1]].map(([a, b]) => 2 * a + 3 * b).sort((a, b) => a - b);
  const star = Array.from({ length: 12 }, (_, i) => { const r = i % 2 ? 4 : 4 * Math.sqrt(3); return [r * cos(30 * i), r * sin(30 * i)]; });
  const big = (x) => x * ((x - 2) * (x - 3) + 6 * x) - 5 * (3 * (x - 3) + 30) + (x + 3) * (-3 * x + 5 * (x - 2)) + 75;
  const ends17 = firstInt((n) => n % 17 === 0 && n % 100 === 17 && sum([...String(n)].map(Number)) === 17);
  const rootSwap = (n) => { const a = Math.max(...ints(1, 50).filter((k) => n % (k * k) === 0)); return (n / (a * a)) ** 2 * a; };
  const fractionOf = (s, test) => { const n = firstInt((k) => test(k, s - k)); return n / (s - n); };
  checkState(2019, {
    individual: [
      ({ x }) => 5 * x ** 3 - 2 * x * x + 3 * x + x ** 3 - 2,
      (80 - 3 * (2 ** 3 - (-4 - (-1)) + 3 ** 2)) / ((-8 / 4) * 2),
      sum(ints(-99, 200).filter((x) => Math.abs(x - 45) < 23)),
      -2010,
      17 + 40 + Math.round(4 / 5 * 40 - 3 / 8 * 40) - 17,
      25 / 4,
      2 * (30 + 20),
      180 - 2 * (8 * lx + 14),
      [...String(ends17)].reduce((a, d) => a * d, 1),
      `subtract ${(6 * (9 + 5) - 15) / 3 - 9 - 9}`,
      2 * zero((x) => x * x + (x + 1) ** 2 - (x + 2) ** 2, 0, 50) * (3 + 1),
      28 / 4,
      op(4, op(2, 3)),
      c5,
      (20 + 24 + 18 + 25 + 22) * (20 / 18),
      4 + 12 + 12,
      ((m) => m[0] - m[1])(solve([[2, 3], [2, -3]], [-4, 8])),
      zero((x) => log(13, x ** 3 - 1) + log(1 / 13, x - 1) - 1, 1.5, 50),
    ],
    relays: [
      [[chain(-27 + 23), (a) => 2 * a * a], [0.25 * firstInt((q) => 25 * q + 100 * (26 - q) === 1700), (b, x) => b + x + 2], [90 - (90 + 54) / 9, (c, x) => Math.sqrt((32 * c) / x)],
        [9 ** (2 * log(3, 6) - 1), (d, x) => d - 2 * x], [90 + 22 + 13, (e, x) => (x - e) ** 2]],
      [[chain(-25 + 19), (a) => 13 * a + 1], [0.25 * firstInt((q) => 25 * q + 10 * (90 - q) === 1800), (b, x) => x / b], [(180 - 36) / 8, (c, x) => 1000 * (c + x)],
        [27 ** (log(3, 10) + 1), (d, x) => (d - x) / 400], [(90 + 21 - 12) / 11, (e, x) => x ** (e - x)]],
      [[rootSwap(605), (a) => a - 19], [fractionOf(27, (n, d) => 3 * (n - 4) === d + 5), (b, x) => b * x - 66], [(12 * sin(60)) ** 2, (c, x) => (x - c) ** 5],
        [24 + 2 * 2 ** 2, (d, x) => 2 * Math.sqrt(d * x)], [zero((x) => product([[x / 2, 1, 1], [2, 2, 3]], [[1, 2], [2, 3], [2, -2]]) + 16, -50, 50), (e, x) => 7 * x ** (1 / e)]],
      [[rootSwap(245), (a) => a - 15], [fractionOf(47, (n, d) => 3 * (n + 5) === 2 * (d - 2)), (b, x) => b * x], [(3 * 6 * Math.sqrt(3)) / sin(60), (c, x) => (x / (Math.sqrt(c) + 9)) ** 2],
        [-8 + 2 * 2 ** 2, (d, x) => d + x + 2], [zero((x) => product([[x / 2, 1, 3], [-3, 2, 1]], [[2, 1], [3, 2], [-2, 2]]) - 23, -50, 50), (e, x) => (x / (e - 1)) ** 4]],
    ],
    team: [
      2 + 1 + 3,
      sum(ints(-50, -1).filter((n) => 8 - n / 3 > 1 - 2 * (3 + n))),
      firstInt((c) => 2 * c - (40 - c) === 50),
      (0.45 - 0.25) * (6 / 0.15),
      4 * (36 / 3 - 5) - 2 * ((2 * (36 / 3 - 5)) / 4),
      ints(1, 20).filter((y) => 20 % y === 0).length,
      total(5 * n7),
      sum(ints(0, 359).filter((x) => x % 180 !== 90 && nearly(1 / cos(x) ** 2 + 2 * cos(x) * sin(x), 2 + tan(x) ** 2))),
      ({ b }) => 4 * (4 * b * b - 2 * b + 5) - 3 * (16 * b * b + b - 7),
      (4 / 3) * 6 * (2 / 3),
      [7 / 3, 10].filter((x) => nearly(((x * x - 3 * x - 10) / (x * x + 3 * x - 28)) * ((x * x + 8 * x + 7) / (x * x - x + 20)), 1)),
      groups(ints(1, 10), 3).filter((g) => g.filter((x) => x <= 6).length === 2).length / 120,
      25 * Math.PI * (10 + 10 / 3),
      ints(1, 9).flatMap((a) => ints(1, 9).filter((b) => 2 * a + b <= 9)).length,
      shoelace(star),
      zero(big, -50, 50),
    ],
  });
});

test('the 2023 State Meet answers match the problems', () => {
  const sameAverage = () => firstInt((n) => ints(1, n - 1).some((c) => ints(0, c).some((a) => ints(0, n - c).some((b) => (15 + a) * (43 + n - c) === (20 + b) * (28 + c)))), 2);
  const alternating = (n) => sum(ints(1, n).map((k) => (k % 2 ? k : -k)));
  const orbit = (n) => { let z = [0, 0]; for (let k = 1; k < n; k++) z = [z[0] ** 2 - z[1] ** 2, 2 * z[0] * z[1] + 1]; return Math.hypot(...z); };
  const over85 = () => { let ways = { 0: 1 }; for (const n of ints(1, 18)) { const next = { ...ways }; for (const [s, w] of Object.entries(ways)) next[+s + n] = (next[+s + n] ?? 0) + w; ways = next; } return sum(Object.entries(ways).map(([s, w]) => (s > 85 ? w : 0))); };
  const log = (base, x) => Math.log(x) / Math.log(base);
  const twoWrong = inOrder(ints(0, 5), 6).filter((g) => g.filter((x, i) => x !== i).length === 2).length;
  const cosine = zero((c) => c ** 3 - c + 1 / 8, 0.8, 1);
  const angle = Math.acos(cosine);
  near(Math.sin(4 * angle) - Math.sin(2 * angle), Math.sin(2 * angle) - Math.sin(angle));
  assert.ok(Math.sin(2 * angle) > Math.sin(angle));
  const after = (price) => price * 0.9 * 0.8 * 0.7;
  const diagonals = (n) => groups(ints(1, n), 2).filter(([a, b]) => b - a > 1 && b - a < n - 1).length;
  const series = (first) => first / (1 - 2 / 3);
  const both = (k) => sum(roots((y) => Math.abs(y - k) - y / 2, 2));
  checkState(2023, {
    individual: [
      1 / 3,
      [56, -56].filter((k) => ints(-9, 9).every((a) => Number.isInteger(Math.sqrt(49 * a * a + 16 - k * a)))),
      zero((x) => log(2, log(2, x)) - log(4, log(4, x)), 1.1, 1.9),
      90 - (180 - 145) + 90 - (180 - 135),
      sum(ints(1, 100).map((n) => shoelace([[2 * n, 1], [2 * n + 2, 1], [-4 * n, -3]]))),
      alternating(400) - alternating(200),
      (5 / 6) * 2 * Math.PI + 2,
      sameAverage(),
      ints(-60, 60).filter((n) => 4 * n ** 3 - 4 * n === 0).length,
      (4 + 0) ** 2 + 3 * (0 + 3),
      zero((n) => 0.5 * (0.5 * n + 10) + 10 - n * n, 0, 50),
      Math.round(100 * (1 - 1 / 2.25 ** 1.5)),
      firstInt((a) => Number.isInteger(Math.round(Math.cbrt(4410 * a) * 1e9) / 1e9) && Math.round(Math.cbrt(4410 * a)) ** 3 === 4410 * a),
      (3 * ((3 * 4 + 2 * 2) / 3) + 2 * 4) / 3,
      5040 / (6 * 2 * 2),
      (0.5 - 8) / 3,
      Math.max(...ints(10, 99).map((n) => n % sum([...String(n)].map(Number)))),
      atan(1 / 3) + atan(1 / 2),
    ],
    relays: [
      [[zero((m) => 3 - m - m * (m - 1), 1.1, 9), (a) => a * a + 1], [(10 + 3 * 30) / 4, (b, x) => x + b / 5], [Math.hypot(8, 15), (c, x) => x + c],
        [zero((x) => 2 * x + Math.sqrt(x) - 1, 0, 1), (d, x) => x * Math.sqrt(d)], [orbit(111), (e, x) => x - e * e]],
      [[zero((m) => 5 - m - m * (m - 1), 1.1, 9), (a) => a * a + 1], [(2 * 20 + 6 * 60) / 8, (b, x) => x + b / 5], [Math.hypot(9, 12), (c, x) => x + c],
        [zero((x) => 3 * x + 2 * Math.sqrt(x) - 1, 0, 1), (d, x) => (x - 1) * Math.sqrt(d)], [orbit(119), (e, x) => x - e * e]],
      [[both(1.5), (a) => 2 * a], [after(500), (b, x) => b / (x / 2)], [diagonals(19), (c, x) => c - 2 * x], [-6 + 9 + 4, (d, x) => d - x / 2], [series(5), (e, x) => x + e]],
      [[both(4.5), (a) => a / 2], [after(250), (b, x) => b / (x / 2)], [diagonals(20), (c, x) => c - 2 * x], [-4 + 4 + 9, (d, x) => d - x / 2], [series(15), (e, x) => x + e]],
    ],
    team: [
      5 * firstInt((d) => 12 * d > 2023),
      shoelace([[0, 0], [5, 15], [9, 3]]),
      2 * zero((r) => Math.hypot(1, 2 - r) - 1 - r, 0, 2),
      [zero((x) => log(x, 5 * x - 2) - 3, 1.5, 5), zero((x) => log(x, 5 * x - 2) - 3, 0.401, 0.9)],
      twoWrong / 720,
      90 / 5,
      7 + 18,
      over85(),
      solve([[5, -2], [2, 3]], [4 * Math.SQRT2, 13 * Math.SQRT2]).map((r) => r * r),
      (6 * 4 / 3) / (3 / 2),
      ({ c, d }) => 4 / (c * c - 4 * c * d) - 1 / (c * d - 4 * d * d) - 2 / (c * d),
      2 * Math.sqrt(29 ** 2 - 21 ** 2),
      ({ x: t }) => Math.cos(t) / Math.tan(t) / (1 - Math.sin(t)) - 1,
      zero((d) => (d - 20) * (d - 30) - d * (d - 47), 50, 999),
      (7 * Math.log(343)) / Math.log(Math.sqrt(7)),
      cosine ** 3 - cosine,
    ],
  });
});

test('the 2024 State Meet answers match the problems', () => {
  const sumIs = (k) => ints(1, 60).flatMap((a) => ints(a + 1, 60).map((b) => [a, b])).find(([a, b]) => a + b === k * a && b * b - a * a === 2 * k * b);
  const twins = (k) => { const [a, b] = sumIs(k); return a * b; };
  const nextPrime = (n) => firstInt((m) => factors(m) === 2, n + 1);
  const primesOf = (n) => factorList(n).filter((d) => factors(d) === 2);
  const nexts = (n) => sum(primesOf(n).map(nextPrime)) - nextPrime(sum(primesOf(n)));
  const onBisector = (place) => zero((a) => distance(place(a), [5, 14]) - distance(place(a), [-3, 2]), 0, 50);
  const tangent = ([a, b], [c, d], [x, y]) => { const [h, k] = [(a + c) / 2, (b + d) / 2]; return y + ((x - h) / (y - k)) * x; };
  const arithmetic = (first, last, d) => sum(ints(0, (last - first) / d).map((i) => first + i * d));
  const [A, B, C, D] = times([[4, 2, -1], [3, 5, -2]], [[5, 7], [-1, 8], [3, -2]]).flat();
  const turned = [[0, -5], [-7, -6], [-3, -2]].map(([x, y]) => [-y, -x]);
  const coins = ints(0, 13).map((d) => [(487 - 35 * d) / 6, d]).filter(([p]) => Number.isInteger(p));
  const rests = (n) => sum([2, 3, 4, 5].map((d) => n % d));
  const set = ints(12, 20);
  checkState(2024, {
    individual: [
      A * B - C * D,
      ints(1, 64).filter((y) => 64 % y === 0).length,
      6 * (1 + 5 / 3) * (1 - 7 / 2),
      2 * Math.sqrt(13 ** 2 - 12 ** 2) * 12 + 13 ** 2,
      ({ a, b }) => (a + b) ** 3 - (a - b) ** 3,
      1 / (1 / (-1 + 3) / 3),
      groups(set, 3).filter((g) => sum(g) % 2 === 0).length,
      (16 * 0.85) / 0.8,
      zero((x) => 3 * x * Math.log(x) - Math.log(64), 1, 5),
      6 / 6 ** 5,
      (Math.sqrt(144) + Math.cbrt(216)) ** 2 / (4 * ((Math.sqrt(144) + Math.cbrt(216)) / 6) ** 2),
      Math.min(...coins.map(([p, d]) => 2 * (p + d))),
      Math.max(...ints(10, 99).filter((n) => 7 * n === 4 * Number([...String(n)].reverse().join('')))),
      sum(turned.map(([x, y]) => x + y)) + 0,
      sum(roots((x) => Math.abs(x - 14) - 0.25 * Math.abs(x - 21) - 2, 12)),
      'PROBLEMSOLVING'[(2024 - 1) % 14],
      zero((x) => (10 - x) / 2 - x, 0, 10),
      shoelace([[0, 0], [4, 0], [1, 9], [0, 6]]),
    ],
    relays: [
      [[twins(4), (a) => a / 3], [lcm(2, 3, 4, 5, 6), (b, x) => b - x], [onBisector((a) => [-a / 2, a]), (c, x) => (x + 1) / c],
        [nexts(2013), (d, x) => d * x], [tangent([10, 8], [24, 10], [12, 14]), (e, x) => x / e]],
      [[twins(3), (a) => a / 8], [lcm(2, 3, 4, 6), (b, x) => b - x], [onBisector((a) => [a, 1.5 * a]), (c, x) => (c + 4) / x],
        [nexts(2037), (d, x) => d * x], [tangent([6, 8], [20, 10], [8, 14]), (e, x) => e / (x + 2)]],
      [[(3 * (1 / 5 + 7 / 15)) / 2, (a) => 2 * a], [(10 * (2 - 0.8)) / (0.8 * 2 - 1), (b, x) => b / x], [12 / 4, (c, x) => x - c],
        [arithmetic(-58, 77, 9), (d, x) => d / (x + 1)], [360 / (2 * 180 * (5 / 30)), (e, x) => (x - 1) / e]],
      [[(3 * (4 / 5 + 8 / 15)) / 2, (a) => 2 * a], [(12 * (2 - 0.8)) / (0.8 * 2 - 1), (b, x) => b / x], [20 / 4, (c, x) => x + c],
        [arithmetic(-56, 32, 8), (d, x) => d / (x + 1)], [360 / (2 * 180 * (5 / 20)), (e, x) => (x + 4) / e]],
    ],
    team: [
      roots((b) => 2 * 9 + 3 * b - 9).map((b) => 9 + 2 * b)[0],
      2 * (3 / 4) + 1 + 2 * (3 / 4),
      4 * 2 * 4 ** 2,
      (1 / 2 - 1 / 7) / (1 / 2 + 1 / 7),
      sum([...String(firstInt((n) => rests(n) === Math.max(...ints(1, 60).map(rests))))].map(Number)),
      ints(6, 36).find((b) => [[220, 0], [251, 1], [304, 2]].every(([n, k]) => parseInt(n, b) === (Math.sqrt(parseInt(220, b)) + k) ** 2)),
      perimeter([[0, 0], [24, 0], [17, 17], [7, 17]]),
      Math.sqrt((25 + 16) ** 2 - (25 - 16) ** 2),
      groups(set, 2).filter((g) => sum(g) % 2 === 0).length,
      firstInt((n) => sum(ints(n, n + 4).filter((m) => m % 2 === 0)) === 60) + 1,
      [[3, 1.5]].map(([x, y]) => [-y, x]).map(([x, y]) => [4 - x, y - 3])[0],
      2 * (1 + 2.5) * 4,
      ints(-60, 60).filter((m) => m * m - 2 * m < 4).length,
      ints(parseInt('2012', 7) + 1, parseInt('3012', 7) - 1).filter((n) => n % parseInt('20', 7) === 0).length,
      (() => { const c = solve([[7, 1], [1, 3]], [27, 21]); assert.ok(Math.abs(distance(c, [-5, 12]) - distance(c, [3, -4])) < 1e-9); return sum(c) + distance(c, [9, 14]); })(),
      zero((a) => Math.sin(a) - sum([1, 4, 7, 10, 13, 16].map((k) => Math.sin((k * Math.PI) / 7))), 0, Math.PI / 2),
    ],
  });
});

test('the 2025 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const mean = (...groupsOf) => sum(groupsOf.map(([n, score]) => n * score)) / sum(groupsOf.map(([n]) => n));
  const pours = () => {
    const room = [5, 4, 2];
    let states = [[5, 0, 0]];
    const left = new Set();
    for (let n = 0; n < 3; n++) {
      states = states.flatMap((now) => [0, 1, 2].flatMap((a) => [0, 1, 2].filter((b) => b !== a && now[a] && now[b] < room[b]).map((b) => {
        const moved = Math.min(now[a], room[b] - now[b]);
        return now.map((w, i) => w + (i === b) * moved - (i === a) * moved);
      })));
      states.forEach(([l]) => left.add(l));
    }
    return left.size;
  };
  const beads = (N) => {
    const has = [N, N, N];
    for (const part of [2, 3]) {
      for (const [a, b] of [[0, 1], [1, 2], [2, 1], [1, 0]]) {
        const moved = has[a] / part;
        if (!Number.isInteger(moved)) return null;
        has[a] -= moved;
        has[b] += moved;
      }
    }
    return has[1];
  };
  const seats = (rowLength, fits) => inOrder(ints(0, 2 * rowLength - 1), 6).filter((who) => fits(who, (a, b) => Math.abs(a - b) === 1
    && Math.floor(a / rowLength) === Math.floor(b / rowLength), (a, b) => Math.abs(a - b) === rowLength)).length;
  const gondola6 = seats(3, ([a, b, c, d], next, across) => next(a, b) && !next(c, d) && !across(c, d));
  const gondola8 = 24 * inOrder(ints(0, 7), 4).filter(([a, b, c, d]) => Math.abs(a - c) === 2 && 2 * b === a + c
    && Math.floor(a / 4) === Math.floor(c / 4) && [0, 3, 4, 7].includes(d)).length;
  const thrice = (m) => times(times(m, m), m).flat();
  const [a1, b1, c1, d1] = thrice([[1, 3], [1, -2]]);
  const [a2, b2, c2, d2] = thrice([[1, -2], [1, 1]]);
  const divide = (top, bottom) => { // the quotient's three coefficients, multiplied
    const rest = [...top];
    const out = ints(0, 2).map((i) => { const q = rest[i] / bottom[0]; bottom.forEach((b, k) => { rest[i + k] -= q * b; }); return q; });
    assert.ok(rest.every((r) => r === 0));
    return out[0] * out[1] * out[2];
  };
  const shots = (34 / 9) * 9 - Math.round(3.285714285714 * 7);
  const five = [[4, 3], [13, 10], [16, -1], [7, -8], [-6, -2]];
  const minor = (x) => (x - 1) * ((x - 5) * (x - 3) - 6) - (x + 3) * (2 * (x - 3) - 3 * x) + 5 * (4 - x * (x - 5));
  const decipher = [...'VVWZPXRSX'].map((ch) => 27 - (ch.charCodeAt(0) - 64)).reverse().map((n) => String.fromCharCode(64 + n)).join('');
  const raceTime = 4000 / 6 + 1000 / 2 + 8000 / 15;
  const quadratic = [1, -1].map((sign) => (6 + sign * Math.sqrt(36 + 84)) / 6);
  for (const x of quadratic) {
    near((2 * x - 1) / (x * x + x - 6) + (4 * x + 3) / (x * x + 7 * x + 12), (3 * x - 1) / (x * x + 2 * x - 8));
    near(x, (3 + Math.sign(x - 1) * Math.sqrt(30)) / 3);
  }
  checkState(2025, {
    individual: [
      lcm(75, 81),
      zero((k) => 9 + k * k / 4 - 9 - 25, 0, 50),
      (2550 * 1360) / Math.hypot(2550, 1360),
      zero((x) => 6 / x - 1 / 4, 1, 99),
      [...(2025).toString(2)].filter((d) => d === '1').length,
      sum(ints(1, 50).map((n) => 13 + ((n - 10) * 5) / 31)),
      zero((k) => 10 + 5 * k + 17, -9, 9),
      `${Math.floor(raceTime / 60)}:${Math.round(raceTime % 60)}`,
      solve([[10, -13], [14, -13]], [0, 260])[0],
      ((58 + 1 / 3) / 100) * 84,
      zero((m) => Math.log(3 ** (2 + Math.log(2) / Math.log(3))) / Math.log(m) - 1 + (2 * Math.log(2)) / Math.log(m), 5, 200),
      [32 * 1.5, Math.max(...ints(0, 300).map((t) => 6 + 48 * (t / 100) - 16 * (t / 100) ** 2))],
      60 + 3 * 2,
      Math.sqrt(1 - 1 / (1 + tan(30) ** 2)),
      ints(110, 130).filter((n) => !isPrime(n)).length,
      ints(100, 999).filter((n) => /^[0235689]+$/.test(String(n))).length,
      9 + 2 * Math.PI,
      pours(),
    ],
    relays: [
      [[zero((x) => 3 * (8 - x) - 12 * (x * x / 12 - x / 4 - 10), 0, 50), (a) => 4 * a], [240 / 40 + 240 / 48, (b, x) => x - 4 * b], [29 / 2 + (180 - 29) / 2, (c, x) => (2 * c) / x],
        [-180 / 5, (d, x) => Math.sqrt((5 * d) / -x)], [gondola6, (e, x) => e / x ** 2]],
      [[zero((x) => 3 * (11 - x) - 4 * (x * x / 4 - (3 * x) / 4 - 22), 0, 50), (a) => 4 * a], [240 / 12 + 240 / 16, (b, x) => x - b], [180 - 75 - 40, (c, x) => c - 3 * x],
        [-140 / 4, (d, x) => d - x], [gondola8, (e, x) => e + 7 * x]],
      [[Math.log(1 / 4) / Math.log(8), (a) => 12 * a], [mean([1, 73], [7, 80], [10, 85], [9, 90], [5, 95], [4, 100]), (b, x) => b - 10 * x],
        [shoelace([[5, 8], [2, 6], [-2, 12]]), (c, x) => 5 * c + x + 10],
        [divide([2, -16, 11, 144, -251, 30], [1, -4, -11, 30]), (d, x) => x + 15 * d], [a1 * b1 - c1 * d1, (e, x) => e * x]],
      [[Math.log(1 / 16) / Math.log(8), (a) => 24 * a], [mean([1, 60], [8, 80], [9, 85], [9, 90], [6, 95], [2, 100]), (b, x) => b - 3 * x],
        [shoelace([[4, 3], [8, 13], [9, 1]]), (c, x) => 7 * (x / 3 - 2 * c)],
        [divide([3, -22, 24, 83, -144, 20], [1, -5, -4, 20]), (d, x) => x - 3 * d], [a2 * b2 * c2 * d2, (e, x) => x - 8 * e]],
    ],
    team: [
      3 + 5 + 9 + 12 + 20,
      Math.max(2 ** 9, 17 * 31, 31 ** 2 - 21 ** 2, 8 ** 3, 23 ** 2),
      shots,
      12 * cos(30) + 8 * sin(30),
      9 + 30 + 9,
      Math.min(...groups(five, 2).map(([a, b]) => distance(a, b))),
      ({ m, n }) => ((m ** 3 * n ** 15 * m ** 9 * n ** 11) / (m ** 6 * n ** 11 * m ** 9 * n ** 12)) ** (-2 / 3),
      beads(firstInt((n) => beads(n) !== null)),
      150 / 3,
      Math.hypot(12, 9, 8),
      firstInt(isPrime, 114),
      sum(ints(0, 24).map((n) => 95 - 8 * n)),
      sum(ints(1, 99).filter((n) => isPrime(n) && isPrime(n + 2))),
      35 + 128,
      decipher,
      (() => { for (const x of [4, (9 + Math.sqrt(21)) / 2, (9 - Math.sqrt(21)) / 2]) near(minor(x), 89); return 9 + 21 + 2 + 4; })(),
    ],
  });
});

test('the 2026 State Meet answers match the problems', () => {
  const isPrime = (n) => factors(n) === 2;
  const whole = (test, top = 99) => ints(1, top).flatMap((x) => ints(1, top).map((y) => [x, y])).find(([x, y]) => test(x, y));
  const factorSum = (a, b, c) => { // (px + q)(rx + s) with p > r > 0
    const all = factorList(a).filter((p) => p > a / p).flatMap((p) => ints(-60, 60).filter((q) => q && c % q === 0 && p * (c / q) + (a / p) * q === b).map((q) => p + q + a / p + c / q));
    assert.equal(all.length, 1);
    return all[0];
  };
  const word = (text) => { const letters = [...text]; return groups(letters, 5).filter((g) => g.filter((l) => 'AEIOU'.includes(l)).length === 2).length * 120; };
  const primeSum = (digits) => {
    const best = (left) => (left.length ? Math.max(...left.flatMap((a) => left.filter((b) => b !== a && isPrime(10 * a + b))
      .filter(() => a === Math.max(...left.filter((d) => [2, 4, 5, 6, 8].includes(d)))).map((b) => 10 * a + b + best(left.filter((d) => d !== a && d !== b))))) : 0);
    return best(digits);
  };
  const middle = (young, old) => (young + old) / 2;
  const star = (sign) => 3 * 2 * 3 ** 2 + sign * 2 * 3 * 2 ** 3;
  const squaresOf = (s, d) => { const [x, y] = whole((a, b) => a * a + b * b === s && a * a - b * b === d); return x * y; };
  const bisects = (A, B, C, p, q) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; assert.equal(A * m[0] + B * m[1], C); assert.equal(A * (q[1] - p[1]), B * (q[0] - p[0])); return A + B + C; };
  const [px, py] = solve([[0.5, -0.2], [0.2, 0.3]], [-1.9, 0]);
  const [yx, yy] = solve([[0.4, 0.5], [0.3, -0.2]], [0.3, 0.8]);
  const x3 = whole((x, k) => k === 1 && x * x + (x + 1) ** 2 === (x + 9) ** 2)[0];
  const tri = whole((x, k) => k === 1 && x * x + (x + 7) ** 2 === (x + 8) ** 2)[0];
  const y5 = Math.PI + Math.asin(5 / 13);
  const big = (a, b) => BigInt(9778890 + a) * BigInt(9778890 + b);
  const [ax, ay] = solve([[1, 7], [7, -5]], [36, 90]);
  checkState(2026, {
    individual: [
      (36 * 12) / 8,
      sum(ints(1, 2027)) % 10,
      Number(big(4, 6) + big(6, 9) - big(5, 8) - big(8, 4)),
      (100 * 0.15) / 0.2,
      [[2 - 2, 0], [-3 + 6, 1 - 4]],
      (1 + 1) * (1 + 9) - 1,
      zero((x) => 4.8 + 0.8 * x - 0.56 * x + 2.4, -99, 99),
      2 * 2 ** 5 - 36,
      x3,
      1 - 1 / 8 - 1 / 24 - 1 / 2 - 1 / 4,
      zero((k) => 2 * (2 + k) + 3 * (2 - k), -50, 50),
      (27 - (4 ** 2 - 14) ** 2) ** 2 + 1,
      zero((x) => x / 2 + 2 / 3 - (3 * x) / 4 - 4 / 5, -9, 9),
      ints(-60, 60).filter((x) => Math.abs(x ** 3 - 3) < 51).length,
      [(3 * Math.PI) / 4, (7 * Math.PI) / 4].filter((t) => Math.abs(Math.cos(-t) - Math.sin(-t)) < 1e-9),
      26 * 15,
      sum(solve([[2, -6, 7], [1, -2, 4], [3, -5, 8]], [16, 10, 23])),
      [0, 1, 2, 3, 4].map((t) => [7 + 10 * Math.cos(t), 7 + 6 * Math.sin(t)]),
    ],
    relays: [
      [[factorSum(21, 22, -24), (a) => a - 6], [middle(9, 13), (b, x) => b ** (x - b)], [180 - 78 / 2, (c, x) => 10 * c - x],
        [bisects(1, 1, 11, [3, 6], [5, 8]), (d, x) => x + d + 3], [star(1), (e, x) => 3 * x - 2 * e]],
      [[factorSum(32, -52, 15), (a) => a ** a], [middle(10, 14), (b, x) => (3 * x) / (b + 4) + 5], [180 - 64 / 2, (c, x) => 3 * x - c],
        [bisects(2, -1, 5, [3, 6], [7, 4]), (d, x) => d ** 3 - x - 7], [star(-1), (e, x) => e ** 3 - x]],
      [[py ** -px, (a) => 32 / a], [squaresOf(1753, 295), (b, x) => b / (2 * x)], [6 * Math.cbrt(1331) ** 2, (c, x) => x + c],
        [word('TRIANGLE'), (d, x) => Math.sqrt(d) + 2 * Math.sqrt(x + 66) + 6], [primeSum([1, 3, 4, 5, 6, 7, 8, 9]), (e, x) => e / (x - 1)]],
      [[yx ** -yy, (a) => a ** 2], [squaresOf(1649, 399), (b, x) => b / x], [6 * Math.cbrt(1728) ** 2, (c, x) => c - 4 * x],
        [word('MATRICES'), (d, x) => d / (2 * Math.sqrt(x))], [primeSum([1, 2, 3, 4, 5, 6, 7, 9]), (e, x) => x - e]],
    ],
    team: [
      roots((a) => a * a - 15 * a - 100).reverse(),
      42 + 7,
      6 * Math.cbrt(1728) ** 2,
      tri / (tri + 7),
      10 * 4 ** 2 * (-2) ** 3,
      (483 * (1 / 2 + 8 / 9)) / (1 / 2 + 2 / 5 + 8 / 9),
      firstInt((n) => 2 * 4 ** (n - 1) === 524288),
      groups([Math.sin, Math.cos, Math.tan, (t) => 1 / Math.tan(t), (t) => 1 / Math.cos(t), (t) => 1 / Math.sin(t)], 2).filter(([f, g]) => Math.abs(f(0.7) ** 2 + g(0.7) ** 2 - 1) < 1e-9).length / 15,
      ({ v, h }) => Math.sqrt((3 * v) / (Math.PI * h)),
      ax + ay,
      zero((x) => 6 * x - 6 * x + 3 * (-4 * x + 5) + 9, -50, 50),
      (y) => y >= -2 && y <= 3,
      Math.cos(Math.atan(3 / 4) + y5),
      Math.PI * ((7 + 24 - 25) / 2) ** 2,
      zero((x) => 0.05 * (x + 3) - 0.25 * (x + 4) - 0.125 * (x - 5) + 0.625 * (x - 6), 0, 99),
      firstInt((n) => 180 * (n - 2) > 2026),
    ],
  });
});

test('each question to review says what the PDF has, what the app has, and why', () => {
  const flagged = flaggedQuestions();
  assert.equal(flagged.length, PAPERS.flatMap(paperQuestions).filter((q) => q.review).length, 'every kind is known');
  for (const { id, review } of flagged) {
    assert.deepEqual(Object.keys(review), ['kind', 'pdf', 'app', 'why'], id);
    assert.ok(KINDS.some((k) => k.id === review.kind), id);
    for (const text of [review.pdf, review.app, review.why]) {
      assert.ok(text.length > 10, id);
      for (const part of textParts(text)) {
        if (part.kind === 'text' || part.kind === 'bold') assert.ok(!/[{}\\$]/.test(part.text), `${id}: ${part.text}`);
        else assert.doesNotThrow(() => katex.renderToString(part.text, { throwOnError: true }), id);
      }
    }
  }
});

test('a review choice is kept until its reason changes', () => {
  const [paper] = PAPERS;
  const [a, b] = paperQuestions(paper).map((q) => ({ ...q, review: { kind: 'wording', pdf: 'p', app: 'a', why: 'first' } }));
  let reviews = setReview({}, a, { note: 'look\n again ' });
  assert.deepEqual(reviewOf(reviews, a), { choice: '', note: 'look\n again ' });
  assert.equal(reviewText(reviews, [a, b]), 'Math Meet Practice review');
  reviews = setReview(reviews, a, { choice: 'deny' });
  reviews = setReview(reviews, b, { choice: 'confirm' });
  assert.deepEqual(cleanReviews(JSON.parse(JSON.stringify(reviews))), reviews);
  const lines = reviewText(reviews, [a, b]).split('\n');
  assert.ok(lines[1].startsWith(`DENY ${a.id} (October 2021, `) && lines[1].endsWith('. Note: look again'), lines[1]);
  assert.ok(lines[2].startsWith(`CONFIRM ${b.id} (`));
  const again = { ...a, review: { ...a.review, why: 'second' } };
  assert.deepEqual(reviewOf(reviews, again), { choice: '', note: '' });
});

test('broken saved reviews are dropped', () => {
  for (const saved of [null, [], 'x', 3]) assert.deepEqual(cleanReviews(saved), {});
  const good = { choice: 'confirm', note: '', why: 'w' };
  assert.deepEqual(cleanReviews({ a: good, b: null, c: { choice: 'maybe', note: '', why: 'w' }, d: { choice: 'deny' } }), { a: good });
});

test('the review screen opens only for its password', async () => {
  // A known PBKDF2-SHA-256 result: password "password", salt "salt", 2 rounds.
  const hash = 'ae4d0c95af6b46d32d0adff928f06dd02a303f8ef3c251dfd6e2d85a95474c43';
  assert.equal(await hashPassword('password', '73616c74', 2), hash);
  const lock = { salt: '73616c74', hash, rounds: 2 };
  assert.ok(await isPassword(' password ', lock));
  for (const typed of ['', 'Password', 'passwor', hash]) assert.equal(await isPassword(typed, lock), false, typed);
  assert.equal(await isPassword('password'), false, 'the real lock has another password');
});
