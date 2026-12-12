export function el<T extends HTMLElement = HTMLElement>(id: string) {
  const node = document.getElementById(id);
  if (!node) throw Error('Missing element ' + id);
  return node as T;
}
export const input = (id: string) => el<HTMLInputElement>(id);
export function create<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', content = '') {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (content) node.textContent = content;
  return node;
}
export function button(text: string, label: string, action: () => void, cls = '') {
  const b = create('button', cls, text);
  b.type = 'button';
  b.ariaLabel = label;
  b.title = label;
  b.onclick = action;
  return b;
}

const format = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
export const num = (n: number) => format.format(n);
export const size = (n: number) => num(n / 10);
export const mm = (n: number) => size(n) + ' мм';
const palette = ['#efb547', '#d5ba82', '#9da5b3', '#c1a8da', '#a1b7cd', '#d7a29a', '#9bb9a2', '#dfab82'];
export function colour(id: string) {
  return palette[(Number(id.slice(1)) - 1) % palette.length];
}
export function dot(id: string) {
  const node = create('span', 'dot');
  node.style.backgroundColor = colour(id);
  node.ariaHidden = 'true';
  return node;
}
export function table(headings: string[]) {
  const t = create('table');
  const row = t.createTHead().insertRow();
  for (const name of headings) {
    const th = create('th', '', name);
    th.scope = 'col';
    row.append(th);
  }
  t.createTBody();
  return t;
}
export function addRow(t: HTMLTableElement, cells: string[]) {
  const row = t.tBodies[0].insertRow();
  cells.forEach((value) => (row.insertCell().textContent = value));
  return row;
}
