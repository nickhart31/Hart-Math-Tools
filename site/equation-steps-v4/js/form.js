// The equation settings, the same in Equation Steps and Showing Work. The choices are in make.js.
import { keepSigns } from './coach.js';
import { KINDS, NUMBERS, NEGATIVES, VARIABLES, SOLUTIONS, ANSWERS, LEVELS, canCancel } from './make.js';

const GROUPS = [
  { name: 'kinds', legend: 'Kind of equation', list: KINDS, many: true, wide: true,
    hint: (s) => (s.kinds.includes('one-step') && s.kinds.includes('two-step')
      ? 'Every equation has all the kinds you pick, except that some are one-step and some are two-step.'
      : 'Pick one or more. Every equation has all the kinds you pick.') },
  { name: 'numbers', legend: 'Number type', list: NUMBERS, many: true, hint: () => 'Pick one or more. Each equation uses one of them.' },
  { name: 'negatives', legend: 'Negatives', list: NEGATIVES,
    hint: (s) => (s.negatives === 'on' ? 'Any number can be positive or negative.' : 'There can be subtraction, but no negative numbers.') },
  { name: 'variables', legend: 'Variables', list: VARIABLES,
    hint: (s) => (s.variables === 'literal' ? 'Several letters in one equation. The board says which one to solve for.' : 'Every equation uses x and no other letters.') },
  { name: 'answers', legend: 'Answers', list: ANSWERS, off: (s) => s.variables === 'literal',
    hint: (s) => (s.variables === 'literal' ? 'Answers to literal equations have letters in them.' : '') },
  { name: 'solutions', legend: 'Number of solutions', list: SOLUTIONS, many: true, wide: true, off: (s) => !canCancel(s),
    hint: (s) => (canCancel(s) ? 'Pick one or more. Each equation is one of them.'
      : 'To use the other choices, pick Variables on both sides and One variable.') },
  { name: 'level', legend: 'Equation level', list: LEVELS, wide: true,
    hint: (s) => { const l = LEVELS.find((q) => q.id === s.level); return s.variables === 'literal' ? l.literal : l.about; } },
];

/** Builds the settings in box. prefix is the page's own (es or sw). onChange runs after each change. */
export function equationForm(box, settings, prefix, onChange) {
  const parts = GROUPS.map((group) => {
    const { name, legend, list, many, wide } = group;
    const field = document.createElement('fieldset');
    field.className = `${prefix}-options${wide ? ` ${prefix}-wide` : ''}`;
    const title = document.createElement('legend');
    title.textContent = legend;
    const chips = document.createElement('div');
    chips.className = `${prefix}-chips`;
    const hint = document.createElement('small');
    hint.className = `${prefix}-hint`;
    hint.id = `${name}-hint`;
    field.setAttribute('aria-describedby', hint.id);
    const inputs = list.map((item) => {
      const label = document.createElement('label');
      label.className = `${prefix}-chip`;
      const input = document.createElement('input');
      Object.assign(input, { type: many ? 'checkbox' : 'radio', name, value: item.id });
      input.addEventListener('change', () => {
        if (many) {
          const ids = inputs.filter((i) => i.checked).map((i) => i.value);
          // At least one stays picked.
          if (!ids.length) { input.checked = true; return; }
          settings[name] = ids;
        } else settings[name] = item.id;
        refresh();
        onChange();
      });
      label.append(input, item.label);
      chips.append(label);
      return input;
    });
    field.append(title, chips, hint);
    box.append(field);
    return { group, inputs, hint };
  });
  function refresh() {
    for (const { group, inputs, hint } of parts) {
      const off = Boolean(group.off?.(settings));
      for (const input of inputs) {
        input.disabled = off;
        // While it is off, number of solutions shows what is really used: one.
        input.checked = group.name === 'solutions' && off ? input.value === 'one' : [settings[group.name]].flat().includes(input.value);
      }
      hint.textContent = keepSigns(group.hint(settings));
      hint.hidden = !hint.textContent;
    }
  }
  refresh();
}
