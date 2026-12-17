// Shared form wiring: run `compute` on submit and show its HTML result or error message.
export function wireTool(formId, compute) {
  const form = document.getElementById(formId);
  const out = form.parentElement.querySelector('.result');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    out.classList.remove('error');
    try {
      out.innerHTML = compute(new FormData(form));
    } catch (err) {
      out.classList.add('error');
      out.textContent = err.message;
    }
  });
}

export function num(data, name) {
  const raw = String(data.get(name) ?? '').trim();
  const value = Number(raw);
  if (raw === '' || !Number.isFinite(value)) throw new Error(`Enter a number for ${name}.`);
  return value;
}

export function int(data, name) {
  const value = num(data, name);
  if (!Number.isSafeInteger(value)) throw new Error(`${name} must be a whole number.`);
  return value;
}
