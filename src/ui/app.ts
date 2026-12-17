import { appCopy as copy } from '../i18n/messages.ts';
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
      ? copy.saved
      : copy.deleted
    : draft
      ? copy.saveError
      : copy.removeError;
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
    if (attempted && !stale) view.state(copy.stale, copy.recalculate);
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
    view.state(copy.impossible, outcome.reason === 'size' ? copy.tooLong : copy.tooLittle);
  } else if (outcome.status === 'cancelled') view.state(copy.cancelled, copy.kept);
  else view.state(copy.notFound, outcome.status === 'timeout' ? copy.timeout : copy.unknown);
}
function failure() {
  finish();
  view.state(copy.failed, copy.worker);
}
function run(user = true) {
  attempted = true;
  finish();
  el('feedback').textContent = '';
  const project = form.validate(user);
  stale = false;
  if (!project) {
    view.state(copy.invalid, copy.fix);
    return;
  }
  view.state(copy.working, copy.checking);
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
calculate.disabled = false;
cancel.onclick = () => {
  completed({ status: 'cancelled' }, false);
  calculate.focus();
};
if (incompatible) {
  form.load(emptyForm());
  status.textContent = copy.corrupt;
  view.state(words.initialTitle, copy.untouched);
} else if (saved && typeof saved === 'object') {
  form.load(saved);
  status.textContent = copy.restored;
  if (saved.parts.length && saved.parts.every((row) => row.length !== '')) run(false);
  else view.state(words.initialTitle, copy.incomplete);
} else {
  form.load(emptyForm());
  status.textContent = saved === 'unavailable' ? copy.unavailable : words.localSave;
  view.state(words.initialTitle, words.initialMessage);
}
