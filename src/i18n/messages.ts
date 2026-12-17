import { t } from './current.ts';

export const appCopy = {
  saved: t('Проект сохранён в этом браузере.', 'Project saved in this browser.'),
  deleted: t('Локальный проект удалён.', 'Local project deleted.'),
  saveError: t(
    'Не удалось сохранить проект. Расчёт доступен.',
    'Could not save the project. You can still calculate a plan.',
  ),
  removeError: t('Не удалось удалить локальные данные.', 'Could not delete the local project.'),
  stale: t('Данные изменились', 'Inputs changed'),
  recalculate: t(
    'Обновите раскрой, чтобы получить актуальную карту.',
    'Recalculate to update the cutting plan.',
  ),
  impossible: t('Раскрой невозможен', 'No feasible plan'),
  tooLong: t(
    'Одна или несколько деталей длиннее доступных заготовок с учётом пропила и торцовки.',
    'One or more parts are too long for the available stock after allowing for kerf and end trims.',
  ),
  tooLittle: t(
    'Суммарной длины недостаточно. Увеличьте лимит новых заготовок или добавьте складские отрезки.',
    'Not enough material. Increase the new stock limit or add existing offcuts.',
  ),
  cancelled: t('Расчёт отменён', 'Calculation canceled'),
  kept: t('Данные сохранены в форме.', 'Your inputs are still in the form.'),
  notFound: t('Вариант не найден', 'No plan found'),
  timeout: t(
    'Время поиска истекло. Попробуйте меньший набор.',
    'The search timed out. Try a smaller project.',
  ),
  unknown: t(
    'Проверенные варианты не подошли. Это не доказывает невозможность раскроя. Попробуйте снять лимит новых заготовок.',
    'None of the layouts tested fit. A solution may still exist. Try removing the new stock limit.',
  ),
  failed: t('Не удалось рассчитать', 'Calculation failed'),
  worker: t(
    'Проверьте поддержку Web Workers и перезагрузите страницу.',
    'Check that your browser supports Web Workers and reload the page.',
  ),
  invalid: t('Проверьте данные', 'Check your inputs'),
  fix: t(
    'Добавьте детали и исправьте отмеченные поля.',
    'Add parts and correct the highlighted fields.',
  ),
  working: t('Рассчитываем раскрой…', 'Calculating the cutting plan…'),
  checking: t('Сравниваем варианты и проверяем карту.', 'Comparing layouts and checking the plan.'),
  corrupt: t(
    'Не удалось прочитать проект. Сохранение отключено до очистки проекта.',
    'Could not read the saved project. Saving is disabled until you clear it.',
  ),
  untouched: t('Предыдущий проект не перезаписан.', 'Your previous project has not been overwritten.'),
  restored: t('Проект восстановлен из этого браузера.', 'Project restored from this browser.'),
  incomplete: t('Заполните длину и количество деталей.', 'Enter the length and quantity of each part.'),
  unavailable: t('Локальное сохранение недоступно.', 'Local storage is unavailable.'),
};

export const materialCopy = {
  length: t('Проверьте длину', 'Check stock length'),
  overlap: t('Торцовки длиннее заготовки', 'Trims exceed stock length'),
  kerf: t('Проверьте пропил', 'Check kerf'),
  invalid: t('требует проверки', 'check value'),
  edit: t('Изменить длину заготовки', 'Edit stock length'),
  start: t('Торцовка в начале ', 'Start trim '),
  end: t(', в конце ', ', end trim '),
};

export const editorCopy = {
  tooLong: t(
    'Не помещается с учётом пропила и торцовок. Проверьте длину или склад.',
    'Does not fit after allowing for kerf and end trims. Check the length or add a longer offcut.',
  ),
  fix: t('Проверьте выделенные поля.', 'Check the highlighted fields.'),
  scale: t('Общая шкала деталей — ', 'Part scale — '),
  none: t('нет материала', 'no stock'),
  error: t('Есть ошибка', 'Check entries'),
};

export const helpCopy = {
  stock: t('Укажите материал и пропил', 'Set the stock length and kerf'),
  parts: t('Добавьте необходимые детали', 'Add the parts you need'),
  calculate: t('Выполните расчёт', 'Calculate the plan'),
  layout: t('Изучите карту раскроя', 'Read the cutting layout'),
  export: t('Скачайте CSV или распечатайте результат', 'Download a CSV or print the plan'),
  cut: t('Рез', 'Cut'),
  start: t('Начало', 'Start'),
  end: t('Конец', 'End'),
  kerf: t('Пропил', 'Kerf'),
  csv: t('Фрагмент CSV · размеры в мм', 'CSV sample · dimensions in mm'),
  print: t('Фрагмент печатной карты', 'Print preview'),
  step: t(' из 5 · ', ' of 5 · '),
  done: t('Готово', 'Done'),
  post: t('Стойка 2 000 мм × ', 'Upright 2,000 mm × '),
  select: t('Выберите стойку на схеме', 'Select the upright in the diagram'),
  selected: t('Стойка · 2 000 мм × ', 'Upright · 2,000 mm × '),
  purchase: t('Новых заготовок ', 'New stock '),
  left: t(' · остаток ', ' · offcut '),
  sample: t('Пример · 2 × 2 000 мм · пропил 3 мм', 'Example · 2 × 2,000 mm · 3 mm kerf'),
};

export const mapCopy = {
  bars: t('Заготовки №', 'Stock lengths #'),
  bar: t('Заготовка №', 'Stock #'),
  scrap: t('Отход ', 'Scrap '),
  left: t('Остаток ', 'Offcut '),
  cuts: t(' (мм × шт.), резы', ' (mm × pcs), cuts'),
  cut: t(', рез', ', cut'),
};

export const resultCopy = {
  of: t('из', 'of'),
  fromStock: t('Со склада', 'From offcuts'),
  kerfRule: (width: string) =>
    t(
      `По ${width} на каждую деталь, включая последнюю. Лучший из проверенных вариантов.`,
      `Allow ${width} for each cut, including the last. This is the best verified plan found.`,
    ),

  select: t('Нажмите на деталь, чтобы выделить её', 'Select a part to highlight all copies'),
  page: t(
    'Резы текущей страницы. Печать и CSV включают весь расчёт.',
    'Only cuts on this page are shown. Print and CSV include the entire plan.',
  ),
  ready: t('Ваш раскрой готов', 'Your cutting plan is ready'),
  timeout: t(
    'Время поиска истекло. Показан лучший из полностью проверенных вариантов.',
    'The search timed out. This is the best fully verified plan found.',
  ),
  standard: t('Стандартная заготовка ', 'Standard stock length '),
  useful: t('Полезный остаток', 'Reusable offcut'),
  scrap: t('Короткий отход', 'Scrap'),
  trim: t('Торцовка', 'End trim'),
  kerf: t('Пропил', 'Kerf'),
  noPlan: t(
    'Нет актуальной карты. Выполните расчёт перед печатью.',
    'No current plan. Calculate a cutting plan before printing.',
  ),
};

export const reportCopy = {
  cutNumber: t('Рез №', 'Cut #'),
  newStock: t('Новые заготовки', 'New stock'),
  utilization: t('Использование', 'Utilization'),
  limitation: t(
    'Минимальное количество новых заготовок не гарантируется.',
    'The plan may not use the fewest possible new stock lengths.',
  ),
  inputs: t('Исходные параметры', 'Input settings'),
  standard: t('Стандартная заготовка', 'Standard stock length'),
  kerf: t('Ширина пропила', 'Saw kerf'),
  start: t('Торцовка в начале', 'Start trim'),
  end: t('Торцовка в конце', 'End trim'),
  threshold: t('Порог полезного остатка', 'Minimum reusable offcut'),
  limit: t('Лимит новых заготовок', 'New stock limit'),
  unlimited: t('Без ограничения', 'Unlimited'),
  priority: t('Приоритет раскроя', 'Cutting priority'),
  use: t('Использование материала', 'Material utilization'),
  purchases: t('Необходимо новых заготовок', 'New stock lengths needed'),
  stock: t('Использовано складских остатков', 'Existing offcuts used'),
  total: t('Всего исходного материала', 'Total stock length used'),
  finished: t('Готовые детали', 'Finished parts'),
  length: t('Суммарная длина деталей', 'Total length of parts'),
  balance: t('Остатки и потери', 'Offcuts and waste'),
  left: t('Общий остаток', 'Total offcuts'),
  useful: t('Полезные остатки', 'Reusable offcuts'),
  waste: t('Общие потери', 'Total waste'),
  sawdust: t('Потери на пропил', 'Kerf loss'),
  trims: t('Потери на торцовку', 'End trim loss'),
  scrap: t('Короткие отходы', 'Scrap'),
  note: t(
    'Короткие отходы входят и в общий остаток, и в потери. Торцовка уже включает торцевой рез.',
    'Scrap is included in both total offcuts and waste. Each end trim includes its cut.',
  ),
  offcut: t('Остаток на складе', 'Existing offcut'),
  lengthColumn: t('Длина, мм', 'Length, mm'),
  used: t('Взято, шт.', 'Used, pcs'),
  remaining: t('Осталось, шт.', 'Left, pcs'),
  inventory: t('Складские остатки до и после раскроя', 'Offcut inventory before and after cutting'),
  sequence: t('Последовательность раскроя', 'Cutting sequence'),
  coordinates: t(
    'Координаты от начала заготовки до пропила. Пропил ',
    'Positions are measured from the start of the stock and end before the kerf. Allow ',
  ),
  perPart: t(' после каждой детали, включая последнюю.', ' after every part, including the last.'),
  cut: t('Рез', 'Cut'),
  part: t('Деталь', 'Part'),
  range: t('Начало – конец, мм', 'Start – end, mm'),
  one: t('деталь', 'part'),
  few: t('детали', 'parts'),
  many: t('деталей', 'parts'),
  onStock: t(' на заготовку · ', ' per stock length · '),
  sizeLabel: t('Длина:', 'Length:'),
  rangeLabel: t('Начало — конец:', 'Start — end:'),
  pages: t('Страницы резов · ', 'Cut pages · '),
  previousPage: t('Назад на одну страницу', 'Previous page'),
  nextPage: t('Далее на одну страницу', 'Next page'),
  page: t('Страница резов', 'Cut page'),
  pageNumber: t('Стр. ', 'Page '),
  cuts: t('Резы ', 'Cuts '),
  of: t(' из ', ' of '),
  title: t('Карта раскроя материала', 'Cutting plan'),
  layouts: t('Карты раскроя заготовок', 'Cutting layouts'),
  instructions: t(
    'Номера и длины деталей в мм. Узкие участки расшифрованы в таблицах. Штриховка по краям обозначает торцовку, перед правым торцом — короткий отход.',
    'Part numbers and lengths in mm. See the tables for narrow segments. Hatching marks the trims at both ends and any scrap just before the end trim.',
  ),
  timeout: t('Поиск остановлен по времени. ', 'The search timed out. '),
  verified: t('Показан лучший из проверенных вариантов. ', 'This is the best verified plan found. '),
  check: t(
    ' Перед работой сверьте карту с материалом и параметрами оборудования.',
    ' Check the plan against your material and machine settings before cutting.',
  ),
  credit: t('Рассчитано в калькуляторе «Кройметр»', 'Calculated with Kroymetr'),
};
