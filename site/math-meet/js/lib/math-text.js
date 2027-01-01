// Splits a problem's text into words and math. No DOM.

/**
 * $inline$ math, $$display$$ math, **bold** and words, as [{ kind: 'inline'|'display'|'bold'|'text', text }].
 * A dollar sign in the words is written \$.
 */
export const textParts = (text) => text
  .split(/((?<!\\)\$\$.+?(?<!\\)\$\$|(?<!\\)\$.+?(?<!\\)\$|\*\*[^*$]*(?:\\\$)?[^*$]+\*\*)/s)
  .filter(Boolean)
  .map((part) => {
    if (part.startsWith('$$')) return { kind: 'display', text: part.slice(2, -2) };
    if (part.startsWith('$')) return { kind: 'inline', text: part.slice(1, -1) };
    const words = part.replace(/\\\$/g, '$');
    return part.startsWith('**') ? { kind: 'bold', text: words.slice(2, -2) } : { kind: 'text', text: words };
  });
