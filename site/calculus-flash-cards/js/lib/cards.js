// The Calculus Flash Cards deck: every pair from the table of derivatives and integrals, and the cards
// made from them. No DOM here, so the tests can check the whole deck.
//
// A pair is one line of the table: a function (f) and its derivative or integral (result), both in TeX.
// Each pair makes two cards: forward (show f, pick the result) and reverse (show the result, pick f).
// `wrong` lists the mistakes offered as wrong answers on the forward card, and `wrongF` the wrong
// starting functions offered on the reverse card. They are common slips: a sign, a missing 1/a,
// no + c, or a neighbouring formula.

// The topics a student picks from (or both). The rules join the topic they belong to.
export const TOPICS = [
  { id: 'deriv', label: 'Derivatives' },
  { id: 'integ', label: 'Integrals' },
  { id: 'both', label: 'Both' },
];

export const LEVELS = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
  { id: 'all', label: 'All levels' },
];

export const DIRECTIONS = [
  { id: 'forward', label: 'Forward', note: 'see the function, find the derivative or integral' },
  { id: 'reverse', label: 'Reverse', note: 'see the derivative or integral, find the function' },
  { id: 'both', label: 'Both' },
];

const ARCSINH = '\\operatorname{arcsinh}';
const ARCCOSH = '\\operatorname{arccosh}';
const ARCCOT = '\\operatorname{arccot}';

export const DERIVATIVES = [
  { id: 'd-power', f: 'x^n', result: 'nx^{n-1}', hint: 'Power rule',
    wrong: ['x^{n-1}', 'nx^{n+1}', '\\frac{x^{n+1}}{n+1}', '(n-1)x^{n}'],
    wrongF: ['nx^{n}', 'x^{n+1}', '\\frac{x^{n}}{n}', 'nx^{n-2}'] },
  { id: 'd-exp', f: 'e^x', result: 'e^x', hint: 'The exponential function is its own derivative',
    wrong: ['xe^{x-1}', 'e^{x-1}', '-e^x', '\\frac{e^{x+1}}{x+1}'],
    wrongF: ['xe^x', '\\ln x', 'e^{x+1}', '\\frac{e^{x+1}}{x+1}'] },
  { id: 'd-exp-ax', f: 'e^{ax}', result: 'ae^{ax}', hint: 'Chain rule: the inside ax has derivative a',
    wrong: ['e^{ax}', '\\frac{1}{a}e^{ax}', 'axe^{ax-1}', 'ae^{x}'],
    wrongF: ['ae^{ax}', '\\frac{1}{a}e^{ax}', 'e^{x}', 'a^2e^{ax}'] },
  { id: 'd-a-x', f: 'a^x', result: 'a^x\\ln a', hint: 'Write a^x as e^{x ln a}',
    wrong: ['xa^{x-1}', '\\frac{a^x}{\\ln a}', 'a^x', 'a^x\\ln x'],
    wrongF: ['\\frac{a^x}{\\ln a}', 'a^x\\ln a', 'xa^{x-1}\\ln a', 'a^{x+1}'] },
  { id: 'd-sin', f: '\\sin x', result: '\\cos x', hint: 'Sine and cosine: watch the sign',
    wrong: ['-\\cos x', '-\\sin x', '\\sec^2 x'],
    wrongF: ['-\\sin x', '\\cos x', '\\tan x'] },
  { id: 'd-cos', f: '\\cos x', result: '-\\sin x', hint: 'Sine and cosine: watch the sign',
    wrong: ['\\sin x', '-\\cos x', '-\\csc^2 x'],
    wrongF: ['\\sin x', '-\\cos x', '\\cot x'] },
  { id: 'd-tan', f: '\\tan x', result: '\\sec^2 x', hint: 'Quotient rule on sin x / cos x',
    wrong: ['-\\sec^2 x', '\\sec x\\tan x', '-\\csc^2 x', '\\ln|\\sec x|'],
    wrongF: ['\\sec x', '\\cot x', '-\\tan x'] },
  { id: 'd-cot', f: '\\cot x', result: '-\\csc^2 x', hint: 'Quotient rule on cos x / sin x',
    wrong: ['\\csc^2 x', '-\\sec^2 x', '-\\csc x\\cot x'],
    wrongF: ['\\tan x', '-\\cot x', '\\csc x'] },
  { id: 'd-sinh', f: '\\sinh x', result: '\\cosh x', hint: 'Hyperbolic functions: no minus signs',
    wrong: ['-\\cosh x', '\\sinh x', '\\cos x'],
    wrongF: ['\\cosh x', '-\\sinh x', '\\sin x'] },
  { id: 'd-cosh', f: '\\cosh x', result: '\\sinh x', hint: 'Hyperbolic functions: no minus signs',
    wrong: ['-\\sinh x', '\\cosh x', '-\\sin x'],
    wrongF: ['\\sinh x', '-\\cosh x', '\\cos x'] },
  { id: 'd-ln', f: '\\ln x', result: '\\frac{1}{x}', hint: 'Natural logarithm',
    wrong: ['\\frac{1}{x^2}', 'x\\ln x - x', '\\frac{1}{\\ln x}'],
    wrongF: ['-\\frac{1}{x^2}', 'x\\ln x - x', '\\log_{10} x'] },
  { id: 'd-log-a', f: '\\log_a x', result: '\\frac{\\log_a e}{x}', hint: 'Change of base: log_a x = ln x / ln a',
    wrong: ['\\frac{1}{x}', '\\frac{\\ln a}{x}', '\\frac{\\log_a x}{x}'],
    wrongF: ['\\ln x', 'a^x', '\\frac{\\ln x}{a}'] },
  { id: 'd-arcsin', f: '\\arcsin x', result: '\\frac{1}{\\sqrt{1-x^2}}', hint: 'Inverse trig',
    wrong: ['-\\frac{1}{\\sqrt{1-x^2}}', '\\frac{1}{1+x^2}', '\\frac{1}{\\sqrt{1+x^2}}'],
    wrongF: ['\\arccos x', '\\arctan x', `${ARCSINH} x`] },
  { id: 'd-arccos', f: '\\arccos x', result: '-\\frac{1}{\\sqrt{1-x^2}}', hint: 'Inverse trig: the co- functions take a minus sign',
    wrong: ['\\frac{1}{\\sqrt{1-x^2}}', '-\\frac{1}{1+x^2}', '-\\frac{1}{\\sqrt{1+x^2}}'],
    wrongF: ['\\arcsin x', `${ARCCOT} x`, '-\\arccos x'] },
  { id: 'd-arctan', f: '\\arctan x', result: '\\frac{1}{1+x^2}', hint: 'Inverse trig',
    wrong: ['-\\frac{1}{1+x^2}', '\\frac{1}{\\sqrt{1-x^2}}', '\\frac{1}{1-x^2}'],
    wrongF: [`${ARCCOT} x`, '\\arcsin x', '\\tan x'] },
  { id: 'd-arccot', f: `${ARCCOT} x`, result: '-\\frac{1}{1+x^2}', hint: 'Inverse trig: the co- functions take a minus sign',
    wrong: ['\\frac{1}{1+x^2}', '-\\frac{1}{\\sqrt{1-x^2}}', '-\\csc^2 x'],
    wrongF: ['\\arctan x', '\\arccos x', '\\cot x'] },
];

export const INTEGRALS = [
  { id: 'i-power', f: 'x^n', note: 'n \\ne -1', result: '\\frac{x^{n+1}}{n+1} + c', hint: 'Power rule backwards: raise the power, divide by it',
    wrong: ['nx^{n-1} + c', '\\frac{x^{n+1}}{n} + c', '\\frac{x^{n+1}}{n+1}', 'x^{n+1} + c'],
    wrongF: ['x^{n+1}', 'nx^{n-1}', '\\frac{x^{n}}{n}'] },
  { id: 'i-recip', f: '\\frac{1}{x}', result: '\\ln|x| + c', hint: 'The one power the power rule misses',
    wrong: ['-\\frac{1}{x^2} + c', '\\ln|x|', 'e^x + c', 'x\\ln x + c'],
    wrongF: ['\\ln x', '-\\frac{1}{x^2}', 'x'] },
  { id: 'i-exp-ax', f: 'e^{ax}', result: '\\frac{1}{a}e^{ax} + c', hint: 'Undo the chain rule: divide by a',
    wrong: ['ae^{ax} + c', 'e^{ax} + c', '\\frac{1}{a}e^{ax}', '\\frac{e^{ax+1}}{ax+1} + c'],
    wrongF: ['ae^{ax}', '\\frac{1}{a}e^{ax}', 'e^{x}'] },
  { id: 'i-sin', f: '\\sin x', result: '-\\cos x + c', hint: 'Which function has derivative sin x?',
    wrong: ['\\cos x + c', '-\\cos x', '-\\sin x + c'],
    wrongF: ['\\cos x', '-\\sin x', '\\tan x'] },
  { id: 'i-cos', f: '\\cos x', result: '\\sin x + c', hint: 'Which function has derivative cos x?',
    wrong: ['-\\sin x + c', '\\sin x', '\\tan x + c'],
    wrongF: ['\\sin x', '-\\cos x', '\\sec x'] },
  { id: 'i-tan', f: '\\tan x', result: '-\\ln|\\cos x| + c', hint: 'Write tan x as sin x / cos x and let u = cos x',
    wrong: ['\\ln|\\cos x| + c', '\\sec^2 x + c', '\\ln|\\sin x| + c', '-\\ln|\\cos x|'],
    wrongF: ['\\cot x', '-\\tan x', '\\sec x'] },
  { id: 'i-cot', f: '\\cot x', result: '\\ln|\\sin x| + c', hint: 'Write cot x as cos x / sin x and let u = sin x',
    wrong: ['-\\ln|\\sin x| + c', '-\\csc^2 x + c', '-\\ln|\\cos x| + c', '\\ln|\\sin x|'],
    wrongF: ['\\tan x', '-\\cot x', '\\csc x'] },
  { id: 'i-sec', f: '\\sec x', result: '\\ln|\\sec x + \\tan x| + c', hint: 'Multiply by (sec x + tan x)/(sec x + tan x)',
    wrong: ['\\ln|\\sec x - \\tan x| + c', '\\sec x\\tan x + c', '\\ln|\\csc x - \\cot x| + c', '\\tan x + c'],
    wrongF: ['\\csc x', '\\sec x\\tan x', '\\tan x'] },
  { id: 'i-csc', f: '\\csc x', result: '\\ln|\\csc x - \\cot x| + c', hint: 'Multiply by (csc x − cot x)/(csc x − cot x)',
    wrong: ['\\ln|\\csc x + \\cot x| + c', '-\\csc x\\cot x + c', '\\ln|\\sec x + \\tan x| + c'],
    wrongF: ['\\sec x', '-\\csc x\\cot x', '\\cot x'] },
  { id: 'i-arctan', f: '\\frac{1}{x^2+a^2}', result: '\\frac{1}{a}\\arctan\\frac{x}{a} + c', hint: 'Inverse trig: substitute x = a tan θ',
    wrong: ['\\arctan\\frac{x}{a} + c', 'a\\arctan\\frac{x}{a} + c', '\\frac{1}{a}\\arctan\\frac{x}{a}', '\\arcsin\\frac{x}{a} + c'],
    wrongF: ['\\frac{1}{\\sqrt{a^2-x^2}}', '\\frac{a}{x^2+a^2}', '\\frac{1}{x^2-a^2}'] },
  { id: 'i-arcsin', f: '\\frac{1}{\\sqrt{a^2-x^2}}', result: '\\arcsin\\frac{x}{a} + c', hint: 'Inverse trig: substitute x = a sin θ',
    wrong: ['\\frac{1}{a}\\arcsin\\frac{x}{a} + c', '\\frac{1}{a}\\arctan\\frac{x}{a} + c', `${ARCSINH}\\frac{x}{a} + c`],
    wrongF: ['\\frac{1}{x^2+a^2}', '\\frac{1}{\\sqrt{x^2+a^2}}', '\\frac{1}{\\sqrt{x^2-a^2}}'] },
  { id: 'i-arcsinh', f: '\\frac{1}{\\sqrt{x^2+a^2}}', result: `${ARCSINH}\\frac{x}{a} + c`, hint: 'Inverse hyperbolic: substitute x = a sinh t',
    wrong: ['\\arcsin\\frac{x}{a} + c', `${ARCCOSH}\\frac{x}{a} + c`, '\\frac{1}{a}\\arctan\\frac{x}{a} + c'],
    wrongF: ['\\frac{1}{\\sqrt{a^2-x^2}}', '\\frac{1}{\\sqrt{x^2-a^2}}', '\\frac{1}{x^2+a^2}'] },
  { id: 'i-arccosh', f: '\\frac{1}{\\sqrt{x^2-a^2}}', result: `${ARCCOSH}\\frac{x}{a} + c`, hint: 'Inverse hyperbolic: substitute x = a cosh t',
    wrong: [`${ARCSINH}\\frac{x}{a} + c`, '\\arccos\\frac{x}{a} + c', '\\arcsin\\frac{x}{a} + c'],
    wrongF: ['\\frac{1}{\\sqrt{x^2+a^2}}', '\\frac{1}{\\sqrt{a^2-x^2}}', '\\frac{1}{x^2-a^2}'] },
  { id: 'i-sin2', f: '\\sin^2 x', result: '\\tfrac{1}{2}x - \\tfrac{1}{4}\\sin 2x + c', hint: 'Power-reducing identity: sin²x = (1 − cos 2x)/2',
    wrong: ['\\tfrac{1}{2}x + \\tfrac{1}{4}\\sin 2x + c', '\\frac{\\sin^3 x}{3} + c', '\\tfrac{1}{2}x - \\tfrac{1}{2}\\sin 2x + c'],
    wrongF: ['\\cos^2 x', '\\sin 2x', '\\tan^2 x'] },
  { id: 'i-cos2', f: '\\cos^2 x', result: '\\tfrac{1}{2}x + \\tfrac{1}{4}\\sin 2x + c', hint: 'Power-reducing identity: cos²x = (1 + cos 2x)/2',
    wrong: ['\\tfrac{1}{2}x - \\tfrac{1}{4}\\sin 2x + c', '\\frac{\\cos^3 x}{3} + c', '\\tfrac{1}{2}x + \\tfrac{1}{2}\\sin 2x + c'],
    wrongF: ['\\sin^2 x', '\\cos 2x', '\\cot^2 x'] },
  { id: 'i-tan2', f: '\\tan^2 x', result: '\\tan x - x + c', hint: 'Pythagorean identity: tan²x = sec²x − 1',
    wrong: ['\\tan x + x + c', '\\frac{\\tan^3 x}{3} + c', '-\\cot x - x + c'],
    wrongF: ['\\sec^2 x', '\\cot^2 x', '\\tan x'] },
  { id: 'i-cot2', f: '\\cot^2 x', result: '-\\cot x - x + c', hint: 'Pythagorean identity: cot²x = csc²x − 1',
    wrong: ['\\cot x - x + c', '-\\cot x + x + c', '\\tan x - x + c'],
    wrongF: ['\\tan^2 x', '\\csc^2 x', '\\cot x'] },
  { id: 'i-ln', f: '\\ln x', result: 'x\\ln x - x + c', hint: 'Integration by parts with u = ln x, dv = dx',
    wrong: ['\\frac{1}{x} + c', 'x\\ln x + x + c', '\\frac{(\\ln x)^2}{2} + c', 'x\\ln x - x'],
    wrongF: ['\\frac{1}{x}', 'x\\ln x', '\\ln x + 1'] },
  { id: 'i-exp-sin', f: 'e^{ax}\\sin bx', result: '\\frac{e^{ax}}{a^2+b^2}(a\\sin bx - b\\cos bx) + c', hint: 'Integration by parts twice, then solve for the integral',
    wrong: ['\\frac{e^{ax}}{a^2+b^2}(a\\sin bx + b\\cos bx) + c', '\\frac{e^{ax}}{a^2+b^2}(a\\cos bx + b\\sin bx) + c', '\\frac{e^{ax}}{a^2-b^2}(a\\sin bx - b\\cos bx) + c'],
    wrongF: ['e^{ax}\\cos bx', 'e^{bx}\\sin ax', '-e^{ax}\\sin bx'] },
  { id: 'i-exp-cos', f: 'e^{ax}\\cos bx', result: '\\frac{e^{ax}}{a^2+b^2}(a\\cos bx + b\\sin bx) + c', hint: 'Integration by parts twice, then solve for the integral',
    wrong: ['\\frac{e^{ax}}{a^2+b^2}(a\\cos bx - b\\sin bx) + c', '\\frac{e^{ax}}{a^2+b^2}(a\\sin bx - b\\cos bx) + c', '\\frac{e^{ax}}{a^2-b^2}(a\\cos bx + b\\sin bx) + c'],
    wrongF: ['e^{ax}\\sin bx', 'e^{bx}\\cos ax', '-e^{ax}\\cos bx'] },
];

// A rule's forward card shows the left side and asks for the right side; its reverse card shows the
// whole rule and asks for its name.
export const RULES = [
  { id: 'r-const', name: 'Constant multiple rule', lhs: "(cu)'", result: "cu'", note: 'c \\text{ constant}',
    hint: 'A constant just comes along for the ride', wrong: ["u'", "\\frac{u'}{c}", '0'] },
  { id: 'r-sum', name: 'Sum rule', lhs: "(u+v)'", result: "u'+v'",
    hint: 'Differentiate term by term', wrong: ["u'v'", "u'v+uv'", "u'-v'"] },
  { id: 'r-product', name: 'Product rule', lhs: "(uv)'", result: "u'v+uv'",
    hint: 'Two terms, one derivative in each', wrong: ["u'v'", "u'v-uv'", "\\frac{u'v-uv'}{v^2}"] },
  { id: 'r-quotient', name: 'Quotient rule', lhs: "\\left(\\frac{u}{v}\\right)'", result: "\\frac{u'v-uv'}{v^2}",
    hint: 'Low d-high minus high d-low, over low squared', wrong: ["\\frac{uv'-u'v}{v^2}", "\\frac{u'}{v'}", "\\frac{u'v-uv'}{v}"] },
  { id: 'r-chain', name: 'Chain rule', lhs: '\\frac{du}{dx}', result: '\\frac{du}{dy}\\cdot\\frac{dy}{dx}',
    hint: 'The dy’s cancel like fractions', wrong: ['\\frac{du}{dy}+\\frac{dy}{dx}', '\\frac{dy}{du}\\cdot\\frac{dx}{dy}', '\\frac{du}{dy}\\cdot\\frac{dx}{dy}'] },
  { id: 'r-parts', name: 'Integration by parts', lhs: "\\int uv'\\,dx", result: "uv - \\int u'v\\,dx",
    hint: 'The product rule, integrated', wrong: ["uv + \\int u'v\\,dx", "u'v - \\int uv'\\,dx", "uv - \\int u'v'\\,dx"] },
];

// Which deck each pair is in. Easy: the basic facts. Medium: the next layer (a constant inside, tan and
// cot, hyperbolic, the trig integrals, the product and chain rules, by parts). Hard: inverse trig and
// inverse hyperbolic, the power-reducing integrals, e^ax with sin or cos, the quotient rule.
export const LEVEL_OF = {
  'd-power': 'easy', 'd-exp': 'easy', 'd-sin': 'easy', 'd-cos': 'easy', 'd-ln': 'easy',
  'd-exp-ax': 'medium', 'd-a-x': 'medium', 'd-tan': 'medium', 'd-cot': 'medium', 'd-sinh': 'medium', 'd-cosh': 'medium',
  'd-log-a': 'hard', 'd-arcsin': 'hard', 'd-arccos': 'hard', 'd-arctan': 'hard', 'd-arccot': 'hard',
  'i-power': 'easy', 'i-recip': 'easy', 'i-exp-ax': 'easy', 'i-sin': 'easy', 'i-cos': 'easy',
  'i-tan': 'medium', 'i-cot': 'medium', 'i-sec': 'medium', 'i-csc': 'medium', 'i-tan2': 'medium', 'i-cot2': 'medium', 'i-ln': 'medium',
  'i-arctan': 'hard', 'i-arcsin': 'hard', 'i-arcsinh': 'hard', 'i-arccosh': 'hard', 'i-sin2': 'hard', 'i-cos2': 'hard', 'i-exp-sin': 'hard', 'i-exp-cos': 'hard',
  'r-const': 'easy', 'r-sum': 'easy', 'r-product': 'medium', 'r-chain': 'medium', 'r-quotient': 'hard', 'r-parts': 'medium',
};

// The rules are dealt with the topic they belong to: by parts with the integrals, the rest with the derivatives.
const RULE_TOPIC = { 'r-parts': 'integ' };

const PAIRS_BY_GROUP = { deriv: DERIVATIVES, integ: INTEGRALS, rules: RULES };

// The whole identity, as the back of a card shows it.
export function identityTex(group, pair) {
  if (group === 'deriv') return `\\frac{d}{dx}\\left(${pair.f}\\right) = ${pair.result}`;
  if (group === 'integ') return `\\int ${pair.f}\\,dx = ${pair.result}`;
  return `${pair.lhs} = ${pair.result}`;
}

function makeCard(group, pair, dir) {
  const id = `${pair.id}:${dir === 'forward' ? 'f' : 'r'}`;
  const topic = group === 'rules' ? (RULE_TOPIC[pair.id] || 'deriv') : group;
  const base = { id, group, topic, level: LEVEL_OF[pair.id], dir, pairId: pair.id, hint: pair.hint, identity: identityTex(group, pair), note: pair.note || '' };
  if (group === 'deriv') {
    return dir === 'forward'
      ? { ...base, prompt: 'Find the derivative.', tex: `\\frac{d}{dx}\\left(${pair.f}\\right)`, answer: pair.result, wrong: pair.wrong }
      : { ...base, prompt: 'Which function has this derivative?', tex: `f'(x) = ${pair.result}`, answer: pair.f, wrong: pair.wrongF, answerLabel: 'f(x) =' };
  }
  if (group === 'integ') {
    return dir === 'forward'
      ? { ...base, prompt: 'Find the integral.', tex: `\\int ${pair.f}\\,dx`, answer: pair.result, wrong: pair.wrong }
      : { ...base, prompt: 'Which function was integrated?', tex: `\\int f(x)\\,dx = ${pair.result}`, answer: pair.f, wrong: pair.wrongF, answerLabel: 'f(x) =' };
  }
  if (dir === 'forward') {
    return { ...base, prompt: `Complete the ${pair.name.toLowerCase()}.`, tex: `${pair.lhs} = \\;?`, answer: pair.result, wrong: pair.wrong, name: pair.name };
  }
  // Reverse rule cards are answered with a name, so the wrong answers are the other rules' names.
  return {
    ...base, prompt: 'Which rule is this?', tex: identityTex(group, pair), answer: pair.name, textAnswers: true,
    wrong: RULES.filter((r) => r.id !== pair.id).map((r) => r.name), name: pair.name,
  };
}

export const ALL_CARDS = [];
for (const group of ['deriv', 'integ', 'rules']) {
  for (const pair of PAIRS_BY_GROUP[group]) {
    for (const dir of ['forward', 'reverse']) ALL_CARDS.push(makeCard(group, pair, dir));
  }
}
const CARDS_BY_ID = new Map(ALL_CARDS.map((c) => [c.id, c]));

export function cardById(id) {
  return CARDS_BY_ID.get(id) || null;
}

export const DEFAULT_SETTINGS = { topic: 'deriv', level: 'easy', direction: 'both' };

// Keeps only a known topic, level and direction, so old or edited saved settings can't break the page.
export function cleanSettings(raw) {
  const pick = (list, value, fallback) => (list.some((x) => x.id === value) ? value : fallback);
  return {
    topic: pick(TOPICS, raw?.topic, DEFAULT_SETTINGS.topic),
    level: pick(LEVELS, raw?.level, DEFAULT_SETTINGS.level),
    direction: pick(DIRECTIONS, raw?.direction, DEFAULT_SETTINGS.direction),
  };
}

// The cards a deck holds, in table order.
export function deckCards(settings) {
  const { topic, level, direction } = settings;
  return ALL_CARDS.filter((c) => (topic === 'both' || c.topic === topic)
    && (level === 'all' || c.level === level)
    && (direction === 'both' || c.dir === direction));
}

export function shuffle(list, rng = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Four choices for a card: the answer and three of its listed mistakes, in a random order.
export function choicesFor(card, rng = Math.random) {
  const wrong = shuffle(card.wrong.filter((w) => w !== card.answer), rng).slice(0, 3);
  return shuffle([card.answer, ...wrong], rng);
}
