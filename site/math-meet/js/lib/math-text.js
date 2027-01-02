// Splits a problem's text into words and math. No DOM.

/**
 * $inline$ math, $$display$$ math, **bold** and words, as [{ kind: 'inline'|'display'|'bold'|'text', text }].
 * A dollar sign in the words is written \$. A display also has `pieces`, which go on one line where the screen
 * is wide enough; see mathPieces. "$$a$$ $$= b$$" becomes one display with two pieces.
 */
export const textParts = (text) => joinDisplays(text
  .split(/((?<!\\)\$\$.+?(?<!\\)\$\$|(?<!\\)\$.+?(?<!\\)\$|\*\*[^*$]*(?:\\\$)?[^*$]+\*\*)/s)
  .filter(Boolean)
  .map((part) => {
    if (part.startsWith('$$')) return { kind: 'display', text: part.slice(2, -2), pieces: mathPieces(part.slice(2, -2)) };
    if (part.startsWith('$')) return { kind: 'inline', text: part.slice(1, -1) };
    const words = part.replace(/\\\$/g, '$');
    return part.startsWith('**') ? { kind: 'bold', text: words.slice(2, -2) } : { kind: 'text', text: words };
  }));

const OPERATOR = /^(?:=|\+|-|\\cdot(?![a-z]))/;

/**
 * The pieces of an expression that was only split over lines to be short enough for a phone, such as
 * \begin{aligned} & a \\ & + b \end{aligned}. Each line after the first has nothing before its & and starts
 * with an operator. Other math, such as a system of equations, is one piece.
 */
export function mathPieces(tex) {
  const whole = /^\s*\\begin\{(aligned|gathered)\}(.*)\\end\{\1\}([,.]?)\s*$/s.exec(tex);
  if (!whole || whole[2].includes('\\hline')) return [tex];
  const [, kind, body, mark] = whole;
  const rows = [{ tex: '', marks: [] }]; // marks: for each &, whether something comes before it
  let depth = 0; // inside a matrix, \\ and & belong to the matrix
  for (const token of body.match(/\\(?:begin|end)\{[a-z]+\}|\\\\(?:\[[^\]]*\])?|\\.|[^\\]/gs)) {
    if (token.startsWith('\\begin')) depth += 1;
    if (token.startsWith('\\end')) depth -= 1;
    const row = rows[rows.length - 1];
    if (!depth && token.startsWith('\\\\')) rows.push({ tex: '', marks: [] });
    else if (!depth && token === '&') row.marks.push(Boolean(row.tex.trim()));
    else row.tex += token;
  }
  const clean = rows.map((row) => row.tex.replace(/^(?:\s|\{\}|\\quad)+/, '').trim());
  const wraps = rows.length > 1 && rows[0].marks.length < 2
    && rows.slice(1).every(({ marks }, i) => OPERATOR.test(clean[i + 1]) && (kind === 'gathered' ? !marks.length : marks.length === 1 && !marks[0]));
  if (!wraps) return [tex];
  clean[clean.length - 1] += mark;
  return clean;
}

/** Puts a display that starts with "=" together with the display before it. */
function joinDisplays(parts) {
  const out = [];
  for (const part of parts) {
    const last = out[out.length - 1];
    const gap = last?.kind === 'text' && !last.text.trim();
    const before = gap ? out[out.length - 2] : last;
    if (part.kind === 'display' && before?.kind === 'display' && /^\s*(?:\{\}\s*)?=/.test(part.text)) {
      if (gap) out.pop();
      out[out.length - 1] = { kind: 'display', text: `${before.text} ${part.text}`, pieces: [...before.pieces, ...part.pieces] };
    } else out.push(part);
  }
  return out;
}
