// The charts of the Reports tab, as HTML. No DOM, unit tested. Anything that is saved or typed is escaped here.
// A mark with data-tip shows that text when it is pointed at or reached with the keyboard (reports-tab.js), and one
// with data-pick is a button that the report answers.
import { esc } from './report.js';

const tipOf = (big, small) => `data-tip="${esc(big)}" data-tip-of="${esc(small)}"`;
/** Big numbers in a row: { label, value, note }. */
export const tiles = (list) => `<div class="rx-tiles">${list.map(({ label, value, note = '' }) => `<div class="rx-tile"><p>${esc(label)}</p><b>${esc(value)}</b>${note ? `<span>${esc(note)}</span>` : ''}</div>`).join('')}</div>`;
export const card = (title, sub, inside, cls = '') => `<section class="rx-card ${cls}"><h3>${esc(title)}</h3>${sub ? `<p class="rx-sub">${esc(sub)}</p>` : ''}${inside}</section>`;
export const legend = (list) => `<ul class="rx-legend">${list.map(({ cls, label, line }) => `<li><i class="${line ? 'rx-key-line' : 'rx-key'} ${cls}"></i>${esc(label)}</li>`).join('')}</ul>`;
/** A table. heads are names, and rows are lists of cells. Numbers go on the right. */
export function grid(heads, rows, caption = '') {
  const num = heads.map((_, i) => rows.length > 0 && rows.every((r) => r[i] === null || /^[+\u2212-]?[\d.,]+%?$/.test(String(r[i]))));
  return `<div class="rx-scroll" tabindex="0" role="region" aria-label="${esc(caption || 'Table')}"><table class="rx-grid">${caption ? `<caption class="rx-sr">${esc(caption)}</caption>` : ''}<thead><tr>${heads.map((h, i) => `<th scope="col"${num[i] ? ' class="rx-num"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${num[i] ? ' class="rx-num"' : ''}>${esc(c ?? '\u2013')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
/** The numbers of a chart, closed until they are asked for. */
export const numbers = (heads, rows, caption) => `<details class="rx-more"><summary>See the numbers</summary>${grid(heads, rows, caption)}</details>`;

/**
 * Bars across: { label, value, text, tip, cls, pick, on }. max is the longest a bar can be, and text is what is at its end.
 * With pick, a bar is a button.
 */
export function bars(list, max = Math.max(1, ...list.map((b) => b.value ?? 0))) {
  return `<div class="rx-bars">${list.map(({ label, value, text = String(value), tip = '', cls = '', pick, on }) => {
    const inside = `<span class="rx-bar-name">${esc(label)}</span><span class="rx-track"><u class="${cls}" style="width:${value ? Math.max(1, (100 * value) / max).toFixed(1) : 0}%"></u><b>${esc(text)}</b></span>`;
    return pick ? `<button type="button" class="rx-bar" data-pick="${esc(pick)}" aria-pressed="${Boolean(on)}" ${tipOf(text, tip || label)}>${inside}</button>` : `<div class="rx-bar" ${tipOf(text, tip || label)}>${inside}</div>`;
  }).join('')}</div>`;
}

const stepFor = (most) => [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((s) => most / s <= 5) ?? most;
function frame(width, height, high, step, unit, names) {
  const [left, right, top, bottom] = [unit ? 46 : 34, 14, 14, 28];
  const wide = width - left - right;
  const y = (n) => top + (height - top - bottom) * (1 - n / high);
  const slot = wide / Math.max(1, names.length);
  const x = (i) => left + slot * (i + 0.5);
  const every = Math.max(1, Math.ceil(names.length / Math.max(1, Math.floor(wide / 62))));
  const lines = Array.from({ length: Math.round(high / step) + 1 }, (_, i) => i * step).map((n) => `<line class="rx-line" x1="${left}" x2="${width - right}" y1="${y(n)}" y2="${y(n)}"/><text x="${left - 8}" y="${y(n) + 4}" text-anchor="end">${n}${unit}</text>`).join('');
  const labels = names.map((t, i) => (i % every ? '' : `<text x="${x(i).toFixed(1)}" y="${height - 8}" text-anchor="middle">${esc(t)}</text>`)).join('');
  return { x, y, slot, bottom: height - bottom, top, back: lines + labels };
}
const svg = (width, height, label, inside) => `<svg class="rx-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(label)}">${inside}</svg>`;
const hit = (f, i, big, small) => `<rect class="rx-hit" x="${(f.x(i) - f.slot / 2).toFixed(1)}" y="0" width="${f.slot.toFixed(1)}" height="${f.bottom}" ${tipOf(big, small)}/>`;

/** Columns up: { label, value, tip }. unit is '%' for percents, which go up to 100. high is the least the top can be, to keep graphs alike. */
export function columns(list, width, { unit = '', label = '', height = 220, cls = '', high = 1 } = {}) {
  const most = unit ? 100 : Math.max(high, ...list.map((c) => c.value ?? 0));
  const step = unit ? 25 : stepFor(most);
  const f = frame(width, height, Math.ceil(most / step) * step, step, unit, list.map((c) => c.label));
  const w = Math.max(3, Math.min(24, f.slot - 2));
  return svg(width, height, label, f.back + list.map((c, i) => {
    const [x, y] = [f.x(i) - w / 2, f.y(c.value ?? 0)];
    const r = Math.min(4, w / 2, f.bottom - y);
    const bar = c.value ? `<path class="rx-col ${cls}" d="M${x.toFixed(1)},${f.bottom} V${(y + r).toFixed(1)} q0,-${r} ${r},-${r} H${(x + w - r).toFixed(1)} q${r},0 ${r},${r} V${f.bottom} Z"/>` : '';
    return bar + hit(f, i, c.text ?? `${c.value ?? 'None'}${c.value === null ? '' : unit}`, c.tip ?? c.label);
  }).join(''));
}
/** Lines over the same names: series is { name, cls, values }, where null leaves a gap that the line goes across. */
export function lines(names, series, width, { unit = '', label = '', height = 240, tips } = {}) {
  const all = series.flatMap((s) => s.values).filter((v) => v !== null);
  const most = unit ? 100 : Math.max(1, ...all);
  const step = unit ? 25 : stepFor(most);
  const f = frame(width, height, Math.ceil(most / step) * step, step, unit, names);
  const drawn = series.map(({ cls, values }) => {
    const at = values.map((v, i) => (v === null ? null : [f.x(i).toFixed(1), f.y(v).toFixed(1)])).filter(Boolean);
    return `<polyline class="rx-path ${cls}" points="${at.map((p) => p.join(',')).join(' ')}"/>${at.length > 40 ? '' : at.map(([x, y]) => `<circle class="rx-dot ${cls}" cx="${x}" cy="${y}" r="4"/>`).join('')}`;
  }).join('');
  const hits = names.map((name, i) => hit(f, i, series.map((s) => `${series.length > 1 ? `${s.name} ` : ''}${s.values[i] === null ? 'none' : `${s.values[i]}${unit}`}`).join(', '), tips?.[i] ?? name)).join('');
  return svg(width, height, label, f.back + drawn + hits);
}

/** How dark a square is for a percent: 1 is the lowest and 5 the highest. */
export const shade = (pc) => (pc === null ? 0 : pc >= 90 ? 5 : pc >= 75 ? 4 : pc >= 60 ? 3 : pc >= 40 ? 2 : 1);
/** Squares by row and column. cell(row, column) is { score, tries, pick, on, name }, or null when it never came up. */
export function heat(rows, cols, cell, { corner = '', caption = '' } = {}) {
  return `<div class="rx-scroll"><table class="rx-heat"><caption class="rx-sr">${esc(caption)}</caption><thead><tr><th scope="col">${esc(corner)}</th>${cols.map((c) => `<th scope="col">${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${esc(r.label)}</th>${cols.map((c) => {
    const q = cell(r, c);
    return q ? `<td><button type="button" class="rx-cell rx-s${shade(q.score)}" data-pick="${esc(q.pick)}" aria-pressed="${Boolean(q.on)}" ${tipOf(`${q.score}%`, q.name)}><b>${q.score}%</b><span>${q.tries} ${q.tries === 1 ? 'try' : 'tries'}</span></button></td>` : '<td><span class="rx-cell rx-s0">None yet</span></td>';
  }).join('')}</tr>`).join('')}</tbody></table></div>`;
}
export const shadeKey = () => `<ul class="rx-legend">${[[1, 'Under 40%'], [2, '40 to 59%'], [3, '60 to 74%'], [4, '75 to 89%'], [5, '90% and up']].map(([n, t]) => `<li><i class="rx-key rx-s${n}"></i>${t}</li>`).join('')}</ul>`;
