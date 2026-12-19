// Small DOM helpers every module page uses.

export const $ = (id) => document.getElementById(id);

/** An HTML element with attributes ('class' sets the class name) and children. */
export function make(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') node.className = value;
    else node.setAttribute(key, value);
  }
  node.append(...children);
  return node;
}

/** A table row whose first cell is a row header. */
export function tableRow(cells, className = '') {
  const row = document.createElement('tr');
  if (className) row.className = className;
  for (const [i, content] of cells.entries()) {
    const cell = document.createElement(i ? 'td' : 'th');
    if (!i) cell.scope = 'row';
    cell.append(content instanceof Node ? content : String(content));
    row.append(cell);
  }
  return row;
}
