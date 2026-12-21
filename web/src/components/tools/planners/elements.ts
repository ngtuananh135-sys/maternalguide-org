// User-entered text is never HTML, a URL, a form submission or a storage key.
export function node<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', style = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  if (style) el.className = style;
  return el;
}

export function button(text: string, onClick: () => void) {
  const el = node('button', text);
  el.type = 'button';
  el.onclick = onClick;
  return el;
}

export const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const input = (id: string) => byId<HTMLInputElement>(id);
