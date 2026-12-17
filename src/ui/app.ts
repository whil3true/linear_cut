import { words } from '../i18n/current.ts';
import { emptyForm } from '../domain/project.ts';
import { restore, save, type EditorDraft } from '../io/storage.ts';
import type { Outcome } from '../solver/solve.ts';
import { el } from './dom.ts';
import { editor } from './editor.ts';
import { help } from './help.ts';
import { material } from './material.ts';
import { resultView } from './result.ts';

const saved = restore();
let incompatible = saved === 'incompatible';
let worker: Worker | undefined;
let timer: number | undefined;
let stale = false;
let attempted = false;
const view = resultView();
const form = editor(changed);
const calculate = el<HTMLButtonElement>('calculate');
const cancel = el('cancel');
const status = el('saved');

function persist(draft: EditorDraft | null) {
  if (incompatible) {
    unsaved = true;
    return;
  }
  const stored = save(draft);
  unsaved = !stored;
  const message = stored
    ? draft
      ? 'Проект сохранён в этом браузере.'
      : 'Локальный проект удалён.'
    : draft
      ? 'Не удалось сохранить проект. Расчёт доступен.'
      : 'Не удалось удалить локальные данные.';
  if (status.textContent !== message) status.textContent = message;
}

let unsaved = false;
let pending: EditorDraft | undefined;
let saveFrame = 0;
function flush() {
  cancelAnimationFrame(saveFrame);
  saveFrame = 0;
  if (pending) persist(pending);
  pending = undefined;
}
// A language link may be activated before the deferred save has run.
// Never navigate away from edits that cannot be restored on the target page.
el('language').addEventListener('click', (event) => {
  flush();
  if (unsaved || document.documentElement.hasAttribute('data-unsaved-theme')) {
    event.preventDefault();
    status.textContent = words.switchBlocked;
    status.scrollIntoView({ block: 'center' });
  }
});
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
function changed(draft: EditorDraft, dataChanged = true) {
  if (dataChanged) {
    if (worker) finish();
    if (attempted && !stale)
      view.state('Данные изменились', 'Обновите раскрой, чтобы получить актуальную карту.');
    stale = true;
  }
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
        : 'Суммарной длины недостаточно. Увеличьте лимит новых заготовок или добавьте складские отрезки.',
    );
  } else if (outcome.status === 'cancelled') view.state('Расчёт отменён', 'Данные сохранены в форме.');
  else
    view.state(
      'Вариант не найден',
      outcome.status === 'timeout'
        ? 'Время поиска истекло. Попробуйте меньший набор.'
        : 'Проверенные варианты не подошли. Это не доказывает невозможность раскроя. Попробуйте снять лимит новых заготовок.',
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

const confirmation = el<HTMLDialogElement>('confirmation');
el('reset').onclick = () => {
  el('reset').focus({ preventScroll: true });
  confirmation.showModal();
};
el('keep').onclick = () => confirmation.close();
el('replace').onclick = () => {
  confirmation.close();
  pending = undefined;
  flush();
  finish();
  attempted = stale = incompatible = false;
  el('feedback').textContent = '';
  form.load(emptyForm());
  persist(null);
  view.state(words.initialTitle, words.initialMessage);
};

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
if (incompatible) {
  form.load(emptyForm());
  status.textContent = 'Не удалось прочитать проект. Сохранение отключено до очистки проекта.';
  view.state('Добавьте детали', 'Предыдущий проект не перезаписан.');
} else if (saved && typeof saved === 'object') {
  form.load(saved);
  status.textContent = 'Проект восстановлен из этого браузера.';
  if (saved.parts.length && saved.parts.every((row) => row.length !== '')) run(false);
  else view.state('Добавьте детали', 'Заполните длину и количество деталей.');
} else {
  form.load(emptyForm());
  status.textContent = saved === 'unavailable' ? 'Локальное сохранение недоступно.' : words.localSave;
  view.state(words.initialTitle, words.initialMessage);
}
