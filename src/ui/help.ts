import type { Plan } from '../solver/verify.ts';
import { addRow, create, el, mm, size, table } from './dom.ts';
import { diagram } from './map.ts';
import { topics, type Topic } from './topics.ts';

const steps = [
  'Укажите материал и пропил',
  'Добавьте необходимые детали',
  'Выполните расчёт',
  'Изучите карту раскроя',
  'Скачайте CSV или распечатайте результат',
];

export function help() {
  const dialog = el<HTMLDialogElement>('help');
  const guide = el('guide');
  const plans = JSON.parse(guide.dataset.plans!) as Plan[];
  const tip = el('tip');
  const pages = guide.querySelectorAll('section');
  const next = el<HTMLButtonElement>('guide-next');
  const previous = el<HTMLButtonElement>('guide-back');
  let step = 0;
  let kerf = 3;
  let quantity = 2;
  let format = 'csv';
  const example = () => plans.find((p) => p.project.kerf === kerf * 10 && p.totals.count === quantity)!;
  const group = () => ({ bar: example().bars[0], last: 1 });

  function previewExport() {
    const area = el('guide-export');
    if (format === 'csv') {
      // Preview just the cut list, without downloading or invoking print.
      const cuts = table(['Рез', 'Начало', 'Конец', 'Пропил']);
      const plan = example();
      plan.bars[0].cuts.forEach(({ from, to }, i) =>
        addRow(cuts, [String(i + 1), size(from), size(to), size(plan.project.kerf)]),
      );
      area.replaceChildren(create('small', '', 'Фрагмент CSV · размеры в мм'), cuts);
    } else {
      area.replaceChildren(create('small', '', 'Фрагмент печатной карты'), diagram(group(), example()));
    }
  }

  function showStep(index: number) {
    step = index;
    pages.forEach((section, i) => (section.hidden = i !== step));
    const heading = el('step-title');
    heading.textContent = step + 1 + ' из 5 · ' + steps[step];
    el<HTMLProgressElement>('steps').value = step + 1;
    previous.disabled = !step;
    next.textContent = step === 4 ? 'Готово' : 'Далее';
    next.disabled = step === 2;
    if (step === 2) {
      el('guide-order').textContent = 'Стойка 2 000 мм × ' + quantity + ' шт. · пропил ' + kerf + ' мм';
      el('guide-total').textContent = '';
    }
    if (step === 3) {
      const area = el('guide-map');
      const choice = el('guide-choice');
      const hint = 'Выберите стойку на схеме';
      choice.textContent = hint;
      let active = false;
      area.replaceChildren(
        diagram(group(), example(), () => {
          active = !active;
          area.querySelectorAll('button').forEach((button) => {
            button.classList.toggle('active', active);
            button.ariaPressed = String(active);
          });
          choice.textContent = active ? 'Стойка · 2 000 мм × ' + quantity + ' шт.' : hint;
        }),
      );
    }
    if (step === 4) previewExport();
    el('guide-body').scrollTop = 0;
    heading.focus({ preventScroll: true });
  }
  function markOptions() {
    guide.querySelectorAll<HTMLButtonElement>('.options button').forEach((button) => {
      const d = button.dataset;
      button.ariaPressed = String(
        d.qty === String(quantity) || d.kerf === String(kerf) || d.format === format,
      );
    });
  }
  guide.querySelectorAll<HTMLButtonElement>('.options button').forEach((button) => {
    button.onclick = () => {
      const d = button.dataset;
      if (d.qty) quantity = Number(d.qty);
      if (d.kerf) kerf = Number(d.kerf);
      if (d.format) {
        format = d.format;
        previewExport();
      }
      markOptions();
    };
  });
  el('try-calc').onclick = () => {
    const { score, totals } = example();
    el('guide-total').textContent =
      'Новых заготовок ' +
      score.purchases +
      ' шт. · пропил ' +
      mm(totals.kerf) +
      ' · остаток ' +
      mm(totals.remainder);
    next.disabled = false;
  };
  next.onclick = () => (step === 4 ? dialog.close() : showStep(step + 1));
  previous.onclick = () => showStep(step - 1);
  el('help-close').onclick = () => dialog.close();
  function show(topic: Topic) {
    el('help-title').textContent = topics[topic];
    tip.hidden = topic === 'guide';
    guide.hidden = !tip.hidden;
    tip
      .querySelectorAll('section')
      .forEach((section) => (section.hidden = section.id !== 'tip-' + topic));
    if (!guide.hidden) {
      kerf = 3;
      quantity = 2;
      format = 'csv';
      markOptions();
    }
    if (topic === 'result') {
      const plan = plans.find((p) => p.project.kerf === 30 && p.totals.count === 2)!;
      el('sample-map').replaceChildren(
        create('small', '', 'Пример · 2 × 2 000 мм · пропил 3 мм'),
        diagram({ bar: plan.bars[0], last: 1 }, plan),
      );
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    if (!guide.hidden) showStep(0);
  }
  el('open-guide').onclick = () => show('guide');
  document.querySelectorAll<HTMLButtonElement>('[data-help]').forEach((button) => {
    button.onclick = () => {
      // Native close restores the original focus synchronously. A queued
      // close handler would steal it back after the next keyboard action.
      button.focus({ preventScroll: true });
      show(button.dataset.help as Topic);
    };
  });
}
