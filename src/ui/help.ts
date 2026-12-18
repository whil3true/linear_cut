import { helpCopy as copy } from '../i18n/messages.ts';
import type { Plan } from '../solver/verify.ts';
import { addRow, create, el, table } from './dom.ts';
import { diagram } from './map.ts';
import { topicNames, type Topic } from '../i18n/topics.ts';
import { locale, units, words, mm, size } from '../i18n/current.ts';
const topics = topicNames(locale);

const steps = [copy.stock, copy.parts, copy.calculate, copy.layout, copy.export];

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
      const cuts = table([copy.cut, copy.start, copy.end, copy.kerf]);
      const plan = example();
      plan.bars[0].cuts.forEach(({ from, to }, i) =>
        addRow(cuts, [String(i + 1), size(from), size(to), size(plan.project.kerf)]),
      );
      area.replaceChildren(create('small', '', copy.csv), cuts);
    } else {
      area.replaceChildren(create('small', '', copy.print), diagram(group(), example()));
    }
  }

  function showStep(index: number) {
    step = index;
    pages.forEach((section, i) => (section.hidden = i !== step));
    const heading = el('step-title');
    heading.textContent = step + 1 + copy.step + steps[step];
    el<HTMLProgressElement>('steps').value = step + 1;
    previous.disabled = !step;
    next.textContent = step === 4 ? copy.done : words.next;
    next.disabled = step === 2;
    if (step === 2) {
      el('guide-order').textContent =
        copy.post + units(quantity) + ' · ' + copy.kerf.toLowerCase() + ' ' + mm(kerf * 10);
      el('guide-total').textContent = '';
    }
    if (step === 3) {
      const area = el('guide-map');
      const choice = el('guide-choice');
      const hint = copy.select;
      choice.textContent = hint;
      let active = false;
      area.replaceChildren(
        diagram(group(), example(), () => {
          active = !active;
          area.querySelectorAll('button').forEach((button) => {
            button.classList.toggle('active', active);
            button.ariaPressed = String(active);
          });
          choice.textContent = active ? copy.selected + units(quantity) : hint;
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
      copy.purchase +
      units(score.purchases) +
      ' · ' +
      copy.kerf.toLowerCase() +
      ' ' +
      mm(totals.kerf) +
      copy.left +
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
        create('small', '', copy.sample),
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
