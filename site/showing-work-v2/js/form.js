// The settings for the kind of equation, and under them v4 Equation Steps' own form for the rest.
import { equationForm } from '../../equation-steps-v4/js/form.js';
import { LONGER, OPERATIONS, STEPS } from './make.js';

/** Writes an example with x in italics and x/4 as a fraction. */
const egHtml = (eg) => eg.replace('x/4', '<span class="es-frac"><span>x</span><span>4</span></span>').replace(/x/g, '<i class="es-var">x</i>');

/** A row of choices under its own small heading. pick(id, on) runs when one changes, and picked(id) says which are on. */
function choices({ name, title, list, type, pick, picked }) {
  const box = document.createElement('div');
  box.className = 'sw-kind';
  box.setAttribute('role', 'group');
  const head = document.createElement('p');
  head.id = `${name}-head`;
  head.textContent = title;
  box.setAttribute('aria-labelledby', head.id);
  const chips = document.createElement('div');
  chips.className = 'es-chips';
  const inputs = list.map((item) => {
    const label = document.createElement('label');
    label.className = 'es-chip';
    const input = document.createElement('input');
    Object.assign(input, { type, name, value: item.id });
    input.addEventListener('change', () => pick(item.id, input.checked));
    label.append(input, item.label);
    if (item.eg) {
      const eg = document.createElement('small');
      eg.innerHTML = egHtml(item.eg);
      label.append(eg);
    }
    chips.append(label);
    return input;
  });
  box.append(head, chips);
  return { box, sync: () => { for (const input of inputs) input.checked = picked(input.value); } };
}

/** list with id put in or taken out, in the order of all. The last one stays. */
const flip = (list, id, on, all) => {
  const next = all.map((i) => i.id).filter((q) => (q === id ? on : list.includes(q)));
  return next.length ? next : list;
};

/** Builds the settings: the kind of equation in kindBox and the others in restBox. onChange runs after each change. */
export function settingsForm(kindBox, restBox, settings, onChange) {
  const field = document.createElement('fieldset');
  field.className = 'es-options es-wide';
  const legend = document.createElement('legend');
  legend.textContent = 'Kind of equation';
  const has = (id) => settings.kinds.includes(id);
  const changed = () => { refresh(); onChange(); };

  const steps = choices({
    name: 'steps', title: 'Pick one by itself', list: STEPS, type: 'radio', picked: has,
    pick: (id) => { settings.kinds = [id]; changed(); },
  });
  const operations = Object.entries(OPERATIONS).map(([name, { step, legend: title, list }]) => ({
    step,
    ...choices({
      name: `ops-${name}`, title: `${title}: pick one or ${list.length > 2 ? 'more' : 'both'}`, list, type: 'checkbox',
      picked: (id) => settings.ops[name].includes(id),
      pick: (id, on) => { settings.ops[name] = flip(settings.ops[name], id, on, list); changed(); },
    }),
  }));
  const under = document.createElement('div');
  under.className = 'sw-ops';
  under.append(...operations.map((o) => o.box));
  const longer = choices({
    name: 'longer', title: 'Or build a longer one: pick any mix', list: LONGER, type: 'checkbox', picked: has,
    pick: (id, on) => { settings.kinds = flip(settings.kinds.filter((k) => !k.endsWith('-step')), id, on, LONGER); changed(); },
  });
  const hint = document.createElement('small');
  hint.className = 'es-hint';
  hint.id = 'kinds-hint';
  field.setAttribute('aria-describedby', hint.id);
  field.append(legend, steps.box, under, longer.box);
  kindBox.append(field);

  function refresh() {
    for (const part of [steps, longer, ...operations]) part.sync();
    for (const o of operations) o.box.hidden = !has(o.step);
    under.hidden = !operations.some((o) => has(o.step));
    (under.hidden ? longer.box : under).append(hint); // by the choices it is about
    hint.textContent = has('one-step') ? 'Each equation has one of the operations you pick.'
      : has('two-step') ? 'Each equation has one from each pair.'
        : 'Every equation has all the kinds you pick.';
    // The other settings depend on the kind, so v4's form is built again, without its own kinds.
    restBox.replaceChildren();
    equationForm(restBox, settings, 'es', onChange);
    restBox.querySelector('[name="kinds"]').closest('fieldset').remove();
  }
  refresh();
}
