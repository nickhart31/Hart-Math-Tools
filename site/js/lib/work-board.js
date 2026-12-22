// The work board: lines of math on a chalkboard, with boxes the student types in, placed right
// where the work goes on paper. It knows nothing about equations: a page describes the lines and
// gets back what was typed, so any tool can use it (Showing Work was the first).
// Styles: css/work-board.css.
//
// A line is {
//   sides: [{
//     cols:   [{ html, dim, pick: { id, on, label } } | null],  the terms, one to a column
//     under:  [{ col, html } | { col, slot }],        written under a column, or col 'all'
//     bar, rule,                                      a solid line above that row, a dotted one below
//     result: [{ col, parts: [{ html } | { slot }] }] the next line, while it is being worked out
//   }],
//   note, underNote,                                  beside the line, beside the row under it
//   active, answer, bad,                              being worked on, boxed, marked wrong
// }
// A slot is { id, value, label, prefix, suffix, required, bad }. html is trusted: pages build it
// from their own numbers, never from what was typed.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function slotHtml(s) {
  return `<span class="wb-slot">${s.prefix ? `<span>${esc(s.prefix)}</span>` : ''}`
    + `<input type="text" id="wb-${esc(s.id)}" data-slot="${esc(s.id)}" value="${esc(s.value)}" aria-label="${esc(s.label)}"`
    + `${s.required ? ' data-required' : ''}${s.bad ? ' aria-invalid="true"' : ''} maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false">`
    + `${s.suffix ? `<span>${esc(s.suffix)}</span>` : ''}</span>`;
}
const partHtml = (p) => (p.slot ? slotHtml(p.slot) : p.html);

function sideHtml(side, n, underRow) {
  const at = (row, col) => `style="grid-row:${row};grid-column:${col === 'all' ? '1/-1' : col + 1}"`;
  let html = `<div class="wb-side" style="grid-template-columns:repeat(${side.cols.length},auto)" data-side="${n}">`;
  side.cols.forEach((c, i) => {
    if (!c) return;
    html += c.pick
      ? `<button type="button" class="wb-term wb-pick" ${at(1, i)} data-pick="${esc(c.pick.id)}" aria-pressed="${c.pick.on}" aria-label="${esc(c.pick.label)}">${c.html}</button>`
      : `<span class="wb-term${c.dim ? ' wb-dim' : ''}" ${at(1, i)}>${c.html}</span>`;
  });
  if (side.bar) html += `<span class="wb-bar" ${at(2, 'all')}></span>`;
  for (const u of side.under) html += `<span class="wb-under" ${at(2, u.col)}>${partHtml(u)}</span>`;
  if (side.rule && underRow) html += `<span class="wb-rule" ${at(2, 'all')}></span>`;
  for (const r of side.result) html += `<span class="wb-result" ${at(underRow ? 3 : 2, r.col)}>${r.parts.map(partHtml).join('')}</span>`;
  return `${html}</div>`;
}

/** One line of work as HTML. sep goes between the sides. */
export function lineHtml(line, sep = '=') {
  const underRow = line.sides.some((s) => s.under.length);
  const resultRow = line.sides.some((s) => s.result.length);
  const cls = ['wb-line', line.active && 'wb-active', line.answer && 'wb-answer', line.bad && 'wb-bad'].filter(Boolean).join(' ');
  const mid = `<div class="wb-sep"><span>${sep}</span>${underRow ? '<span></span>' : ''}${resultRow ? `<span>${sep}</span>` : ''}</div>`;
  return `<div class="${cls}"><div class="wb-note">${esc(line.note)}</div>`
    + `<div class="wb-math">${line.sides.map((s, i) => sideHtml(s, i, underRow)).join(mid)}</div>`
    + `${underRow ? `<div class="wb-note wb-undernote">${esc(line.underNote)}</div>` : ''}</div>`;
}

/**
 * Puts a board in el. on.input(id, value), on.pick(id) and on.submit() say what the student did.
 * Enter goes to the next empty box that has to be filled, then submits.
 */
export function createWorkBoard(el, on) {
  el.classList.add('wb-board');
  const slots = () => [...el.querySelectorAll('[data-slot]')];
  el.addEventListener('input', (e) => {
    if (!e.target.dataset.slot) return;
    e.target.removeAttribute('aria-invalid');
    on.input(e.target.dataset.slot, e.target.value);
  });
  el.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-pick]');
    if (pick) on.pick(pick.dataset.pick);
  });
  el.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.dataset.slot) return;
    e.preventDefault();
    const next = slots().find((s) => 'required' in s.dataset && !s.value.trim());
    if (next) next.focus(); else on.submit();
  });
  return {
    render(lines, sep) {
      const pick = el.contains(document.activeElement) ? document.activeElement.dataset.pick : null;
      el.innerHTML = lines.map((l) => lineHtml(l, sep)).join('');
      if (pick) el.querySelector(`[data-pick="${pick}"]`)?.focus({ preventScroll: true });
    },
    /** Puts the cursor in the first box marked wrong, or else the first empty one. */
    focus() {
      const all = slots();
      const to = all.find((s) => s.hasAttribute('aria-invalid')) ?? all.find((s) => !s.value) ?? el.querySelector('[data-pick]');
      to?.focus({ preventScroll: true });
      return Boolean(to);
    },
  };
}
