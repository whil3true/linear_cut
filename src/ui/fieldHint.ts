import { create, el } from './dom.ts';

// Keep descriptions beside their inputs for assistive technology. Only the
// visual copy escapes content-visibility and the scrolling list.
const tip = create('div', 'field-tip');
tip.ariaHidden = 'true';
let anchor: HTMLElement | null = null;
let dismissed = '';
let frame = 0;
const viewport = window.visualViewport;
const observer = new ResizeObserver(schedule);

function hide() {
  cancelAnimationFrame(frame);
  frame = 0;
  observer.disconnect();
  tip.remove();
  anchor = null;
}

function position() {
  frame = 0;
  if (!anchor || !anchor.isConnected || !anchor.contains(document.activeElement)) return hide();
  const box = anchor.getBoundingClientRect();
  const clip = anchor.closest('.long-list, dialog')?.getBoundingClientRect();
  const x = viewport?.offsetLeft ?? 0;
  const y = viewport?.offsetTop ?? 0;
  const width = viewport?.width ?? document.documentElement.clientWidth;
  const bottom = y + (viewport?.height ?? innerHeight);
  const gap = 7;
  const above = box.top - y - 2 * gap;
  const below = bottom - box.bottom - 2 * gap;
  tip.hidden =
    !box.width ||
    box.right <= x ||
    box.left >= x + width ||
    box.bottom <= Math.max(y, clip?.top ?? y) ||
    box.top >= Math.min(bottom, clip?.bottom ?? bottom) ||
    Math.max(above, below) <= 0;
  if (tip.hidden) return;
  tip.style.maxWidth = Math.min(300, Math.max(0, width - gap * 2)) + 'px';
  tip.style.maxHeight = Math.max(above, below) + 'px';
  const size = tip.getBoundingClientRect();
  // Keep the underlying controls clickable unless extreme zoom requires scrolling.
  tip.style.pointerEvents = tip.scrollHeight > tip.clientHeight ? 'auto' : 'none';
  const left = box.left + (box.width - size.width) / 2;
  tip.style.left = Math.max(x + gap, Math.min(left, x + width - size.width - gap)) + 'px';
  tip.style.top =
    (below >= size.height || below >= above ? box.bottom + gap : box.top - size.height - gap) + 'px';
}

function schedule() {
  if (anchor && !frame) frame = requestAnimationFrame(position);
}

function show(control: HTMLElement, message: string, paste = false) {
  const dialog = control.closest('dialog');
  const host = dialog ?? document.body;
  if (anchor !== control) {
    hide();
    anchor = control;
    tip.hidden = true;
    host.append(tip);
    observer.observe(control);
    observer.observe(host);
  }
  tip.classList.toggle('paste-note', paste);
  if (tip.textContent !== message) tip.textContent = message;
  schedule();
}

export function pasteHint(field: HTMLElement, message: string) {
  show(field.parentElement!, message, true);
  announce(field, message);
}

function announce(field: HTMLElement, message: string) {
  const live = el(field.closest('dialog') ? 'import-status' : 'field-status');
  if (live.textContent !== message) live.textContent = message;
}

export function refreshHint(submit = false) {
  const field = document.activeElement;
  if (!(field instanceof HTMLElement) || !field.matches('.control [aria-invalid=true]')) {
    dismissed = '';
    if (anchor && !tip.classList.contains('paste-note')) hide();
    return;
  }
  const note = el(field.getAttribute('aria-describedby')!);
  const message = note.dataset.first ?? note.textContent;
  if (submit) dismissed = '';
  if (!message || dismissed === message) return;
  dismissed = '';
  show(field.parentElement!, message);
}

export function setError(field: HTMLElement, message: string, first = message) {
  const note = el(field.getAttribute('aria-describedby')!);
  if (note.textContent === message) return;
  note.textContent = message;
  if (first !== message) note.dataset.first = first;
  else delete note.dataset.first;
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  if (field === document.activeElement) announce(field, first);
}

document.addEventListener('focusin', () => refreshHint());
document.addEventListener('focusout', (event) => {
  if (event.target instanceof HTMLElement && event.target.closest('.control'))
    announce(event.target, '');
  dismissed = '';
  hide();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !anchor) return;
  // Resolve a pending placement before deciding whether Escape belongs to the dialog.
  if (frame) {
    cancelAnimationFrame(frame);
    position();
  }
  if (!anchor || tip.hidden) return;
  event.preventDefault(); // Dismiss the hint before closing a containing dialog.
  dismissed = tip.textContent ?? '';
  hide();
});
document.addEventListener(
  'input',
  () => {
    if (anchor && tip.classList.contains('paste-note')) hide();
  },
  true,
);
document.addEventListener('scroll', schedule, true);
window.addEventListener('resize', schedule);
viewport?.addEventListener('resize', schedule);
viewport?.addEventListener('scroll', schedule);
