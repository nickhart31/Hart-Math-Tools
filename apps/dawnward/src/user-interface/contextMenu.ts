/**
 * Whether the browser's right-click menu should open here: only in text fields,
 * such as the hero name, so copy and paste still work there.
 */
export function allowsContextMenu(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) { return false; }
  return !!target.closest('input, textarea, [contenteditable=""], [contenteditable="true"]');
}
