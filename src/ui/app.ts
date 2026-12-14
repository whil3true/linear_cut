import { emptyForm, demo, type Draft } from '../domain/project.ts';
import { restore, save } from '../io/storage.ts';
import type { Outcome } from '../solver/solve.ts';
import { el } from './dom.ts';
import { confirmReplacement } from './confirmation.ts';
import { editor } from './editor.ts';
import { help } from './help.ts';
import { material } from './material.ts';
import { resultView } from './result.ts';

const saved = restore();
let incompatible = saved === 'incompatible';
let worker: Worker | undefined;
let timer: number | undefined;
let stale = false;
let dirty = false;
let attempted = false;
const view = resultView();
const form = editor(changed);
const calculate = el<HTMLButtonElement>('calculate');
const cancel = el('cancel');
const status = el('saved');

function persist(draft: Draft | null) {
  if (incompatible) return;
  const message = save(draft)
    ? draft
      ? 'Проект сохранён в этом браузере.'
      : 'Локальный проект удалён.'
    : draft
      ? 'Не удалось сохранить проект. Расчёт доступен.'
      : 'Не удалось удалить локальные данные.';
  if (status.textContent !== message) status.textContent = message;
}

let pending: Draft | undefined;
let saveFrame = 0;
function flush() {
  cancelAnimationFrame(saveFrame);
  saveFrame = 0;
  if (pending) persist(pending);
  pending = undefined;
}
window.addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flush();
});

function finish() {
  worker?.terminate();
  worker = undefined;
  window.clearTimeout(timer);
  calculate.hidden = false;
  if (document.activeElement === cancel) calculate.focus({ preventScroll: true });
  cancel.hidden = true;
  el('result').ariaBusy = 'false';
}
function changed(draft: Draft) {
  dirty = true;
  el('sample').hidden = true;
  if (worker) finish();
  if (attempted && !stale)
    view.state('Данные изменились', 'Обновите раскрой, чтобы получить актуальную карту.');
  stale = true;
  pending = draft;
  if (!saveFrame) saveFrame = requestAnimationFrame(flush);
}

function completed(outcome: Outcome, focus: boolean) {
  finish();
  stale = false;
  if (outcome.status === 'found' || (outcome.status === 'timeout' && outcome.plan)) {
    view.show(outcome.plan!, outcome.status === 'timeout');
    // Use the rendered flow, including short landscape phones and zoom.
    if (!focus) return;
    const top = el('result').getBoundingClientRect().top;
    if (top < 0 || top >= el('editor').getBoundingClientRect().bottom) {
      el('result').focus({ preventScroll: true });
      el('result').scrollIntoView({
        block: 'start',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    }
    return;
  }
  if (outcome.status === 'impossible') {
    view.state(
      'Раскрой невозможен',
      outcome.reason === 'size'
        ? 'Одна или несколько деталей длиннее доступных заготовок с учётом пропила и торцовки.'
        : 'Суммарной длины недостаточно. Увеличьте лимит закупки или добавьте складские отрезки.',
    );
  } else if (outcome.status === 'cancelled') view.state('Расчёт отменён', 'Данные сохранены в форме.');
  else
    view.state(
      'Вариант не найден',
      outcome.status === 'timeout'
        ? 'Время поиска истекло. Попробуйте меньший набор.'
        : 'Проверенные варианты не подошли. Это не доказывает невозможность раскроя. Попробуйте снять лимит закупки.',
    );
}
function failure() {
  finish();
  view.state('Не удалось рассчитать', 'Проверьте поддержку Web Workers и перезагрузите страницу.');
}
function run(user = true) {
  attempted = true;
  finish();
  el('feedback').textContent = '';
  const project = form.validate(user);
  stale = false;
  if (!project) {
    view.state('Проверьте данные', 'Добавьте детали и исправьте отмеченные поля.');
    return;
  }
  view.state('Рассчитываем раскрой…', 'Сравниваем варианты и проверяем карту.');
  calculate.hidden = true;
  cancel.hidden = false;
  el('result').ariaBusy = 'true';
  if (user && !el('feedback').textContent) cancel.focus({ preventScroll: true });
  try {
    const job = new Worker(new URL('../solver/worker.ts', import.meta.url), { type: 'module' });
    worker = job;
    job.onmessage = (event: MessageEvent<Outcome>) => {
      if (worker === job) completed(event.data, user);
    };
    job.onerror = job.onmessageerror = () => {
      if (worker === job) failure();
    };
    timer = window.setTimeout(() => {
      if (worker === job) completed({ status: 'timeout', plan: null }, user);
    }, 8000);
    job.postMessage(project);
  } catch {
    failure();
  }
}

function replace(example: boolean) {
  pending = undefined;
  flush();
  finish();
  dirty = false;
  attempted = false;
  stale = false;
  el('sample').hidden = !example;
  el('feedback').textContent = '';
  status.textContent = '';
  form.load(example ? demo() : emptyForm());
  if (!example) {
    incompatible = false;
    persist(null);
    view.state('Добавьте детали', 'Задайте длину и количество или вставьте список из Excel.');
  } else {
    if (incompatible)
      status.textContent =
        'Формат проекта не поддерживается. Очистите проект, чтобы включить сохранение.';
    else persist(null);
    run(false);
  }
}

material();
help();
el('editor').onsubmit = (e) => {
  e.preventDefault();
  run();
};
cancel.onclick = () => {
  completed({ status: 'cancelled' }, false);
  calculate.focus();
};
el('example').onclick = () => {
  if (dirty || incompatible) confirmReplacement(true, () => replace(true), incompatible);
  else replace(true);
};
el('reset').onclick = () => confirmReplacement(false, () => replace(false));
if (incompatible) {
  form.load(emptyForm());
  status.textContent = 'Не удалось прочитать проект. Сохранение отключено до очистки проекта.';
  view.state('Добавьте детали', 'Предыдущий проект не перезаписан.');
} else if (saved && typeof saved === 'object') {
  form.load(saved);
  dirty = true;
  status.textContent = 'Проект восстановлен из этого браузера.';
  if (saved.parts.length && saved.parts.every((row) => row.length !== '')) run(false);
  else view.state('Добавьте детали', 'Заполните длину и количество или вставьте список из Excel.');
} else {
  form.load(emptyForm());
  status.textContent =
    saved === 'unavailable'
      ? 'Локальное сохранение недоступно.'
      : 'Изменения сохраняются в этом браузере.';
  view.state('Добавьте детали', 'Задайте длину и количество или вставьте список из Excel.');
}
