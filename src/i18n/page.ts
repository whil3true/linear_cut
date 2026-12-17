import { topicNames } from './topics.ts';
import { common, translator, type Locale } from './shared.ts';

export function pageCopy(locale: Locale) {
  const t = translator(locale);
  return {
    ...common(locale),
    topics: topicNames(locale),
    title: t(
      'Калькулятор линейного раскроя онлайн — Кройметр',
      'Linear Cutting Calculator Online — Kroymetr',
    ),
    description: t(
      'Рассчитайте раскрой трубы, профиля, арматуры или досок с учётом пропила, торцовки и остатков. Получите карту резов, распечатайте её или скачайте CSV.',
      'Plan cuts for pipe, profiles, rebar or boards. Account for saw kerf, end trims and offcuts, then print your cutting plan or download every cut as a CSV file.',
    ),
    theme: t('Тема оформления', 'Color theme'),
    day: t('День, светлая тема', 'Day, light theme'),
    night: t('Ночь, тёмная тема', 'Night, dark theme'),
    light: t('Светлая тема', 'Light theme'),
    dark: t('Тёмная тема', 'Dark theme'),
    heading: t('Линейный раскрой онлайн', 'Plan your linear cuts'),
    intro: t(
      'Введите размеры деталей и узнайте, сколько труб, профилей или досок понадобится.',
      'Enter part sizes to estimate how much pipe, bar stock or lumber you need.',
    ),
    noScript: t(
      'Для расчёта в этом браузере включите JavaScript.',
      'Enable JavaScript to calculate a cutting plan.',
    ),
    material: t('Из чего будем резать?', 'Stock material'),
    editLength: t('Изменить длину заготовки', 'Edit stock length'),
    standard: t('Длина заготовки', 'Stock length'),
    kerf: t('Ширина пропила', 'Saw kerf'),
    advanced: t('Дополнительные параметры', 'Advanced settings'),
    kerfHint: t(
      'Учитываем пропил после каждой детали, включая последнюю.',
      'Each part requires a cut, including the last one.',
    ),
    start: t('Торцовка в начале', 'Start trim'),
    end: t('Торцовка в конце', 'End trim'),
    trimHint: t(
      'Торцовка — сколько убрать с края каждой заготовки вместе с пропилом. Укажите 0 или не меньше ширины пропила.',
      'Enter the length to trim from each end, including the saw cut. Use zero or at least the kerf width.',
    ),
    threshold: t('Полезный остаток от', 'Reuse threshold'),
    limit: t('Лимит новых заготовок', 'New stock limit'),
    thresholdHint: t(
      'Обрезки короче порога считаем отходами. Оставьте лимит пустым, чтобы снять ограничение. При нуле используем только склад.',
      'Shorter offcuts count as scrap. Leave the limit blank for unlimited new stock or enter zero to use only existing offcuts.',
    ),
    priority: t('Приоритет раскроя', 'Cutting priority'),
    economyHint: t(
      'Сокращает количество материала, который придётся выбросить.',
      'Reduce the amount of material discarded.',
    ),
    preserveHint: t(
      'Старается использовать меньше материала из имеющихся остатков.',
      'Use less material from your existing offcuts.',
    ),
    priorities: t(
      'Оба варианта стремятся использовать как можно меньше новых заготовок. Без складских остатков результат может совпасть.',
      'Both options try to use as few new stock lengths as possible. Without existing offcuts, the plans may be identical.',
    ),
    warning: t('Проверьте дополнительные параметры.', 'Check the advanced settings.'),
    warehouse: t('Есть остатки материала?', 'Have offcuts to use?'),
    stockHint: t(
      'Добавьте имеющиеся отрезки того же материала и сечения. Для них действуют те же торцовки.',
      'Add offcuts of the same material and cross section. The same end trims apply.',
    ),
    parts: t('Необходимые детали', 'Parts needed'),
    partsHint: t(
      'Укажите длину и количество деталей, которые хотите получить после раскроя',
      'Enter the finished length and quantity of each part.',
    ),
    calculate: t('Рассчитать раскрой', 'Calculate cutting plan'),
    cancel: t('Отменить расчёт', 'Cancel calculation'),
    reset: t('Очистить проект', 'Clear project'),
    paper: t('Печатная карта', 'Printable cutting plan'),
    buy: t('Новые заготовки', 'New stock'),
    usage: t('Использовано', 'Utilization'),
    left: t('Общий остаток', 'Total offcuts'),
    how: t('Как нарезать материал', 'Cutting layout'),
    details: t('Подробный расчёт', 'Calculation details'),
    print: t('Распечатать / PDF', 'Print / PDF'),
    csv: t('Экспорт CSV', 'Export CSV'),
    confirm: t('Очистить проект?', 'Clear this project?'),
    deleteWarning: t(
      'Ведомость и параметры будут удалены из этого браузера. Вернуть их после очистки нельзя.',
      'This will permanently delete the parts, offcuts and settings saved in this browser.',
    ),
    keep: t('Отмена', 'Cancel'),
    noLimit: t('Без лимита', 'No limit'),
    partNames: t('Указать названия деталей', 'Name parts'),
    stockNames: t('Указать названия остатков', 'Name offcuts'),
    skip: t('Пропустить список', 'Skip list'),
    addPart: t('+ Добавить деталь', '+ Add part'),
    addStock: t('+ Добавить остаток', '+ Add offcut'),
    howTo: t('Как пользоваться', 'How to use'),
    helpPrefix: t('Помощь — ', 'Help — '),
  };
}

export type PageCopy = ReturnType<typeof pageCopy>;

export function helpCopy(locale: Locale) {
  const t = translator(locale);
  const { back, next, modes } = common(locale);
  return {
    back,
    next,
    modes,
    post: t('Стойка', 'Upright'),
    close: t('Закрыть помощь', 'Close help'),
    stockLength: t('Стандартная заготовка · 6 000 мм', 'Standard stock · 6,000 mm'),
    two: t('Лимит 2 → до двух заготовок', 'Limit of 2 → up to two new lengths'),
    material: t(
      'Укажите полную длину одной заготовки. Пустое поле снимает ограничение на новые заготовки. Ноль оставляет только склад. Все отрезки должны быть одного сечения и материала.',
      'Enter the full length of one piece of stock. Leave the new stock limit blank for unlimited stock or enter zero to use only existing offcuts. All pieces must have the same cross section and material.',
    ),
    partLength: t('2 000 мм', '2,000 mm'),
    kerfWidth: t('3 мм', '3 mm'),
    total: t('= 2 003 мм', '= 2,003 mm'),
    equation: t('Деталь + пропил = расход на деталь', 'Part length + kerf = stock used per part'),
    kerfHint: t(
      'Пропил — ширина материала, которую снимает пила за один рез. Учитываем по резу на каждую деталь, включая последнюю. Укажите 0, если потерь на рез нет.',
      'Kerf is the width of material the blade removes with each cut. We allow for one cut per part, including the last. Enter zero if your process removes no material.',
    ),
    trimLength: t('Заготовка 1 000 мм', 'Stock length · 1,000 mm'),
    trimSum: t('50 + 900 + 50 мм', '50 + 900 + 50 mm'),
    trimHint: t(
      'С каждого края убираем указанную длину вместе с торцевым резом. В примере для деталей и их пропилов остаётся 900 мм. Введите 0 или хотя бы ширину пропила на каждом торце.',
      'Each trim includes the cut at that end. In this example, 900 mm remains for the parts and their cuts. Enter zero or at least the kerf width at each end.',
    ),
    threshold: t('Порог 200 мм', 'Threshold · 200 mm'),
    scrapSize: t('199 мм · отход', '199 mm · scrap'),
    reuseSize: t('200 мм · полезный', '200 mm · reusable'),
    reuseHint: t(
      'Положительный остаток от заданного порога пригоден для новой работы. Более короткий отрезок входит в потери вместе с пропилом и торцовками.',
      'Any offcut at least as long as the threshold can be reused. Shorter offcuts count as waste, along with sawdust and end trims.',
    ),
    compare: t(
      'Нужна деталь 1 500 мм. На складе два отрезка, 1 600 и 2 000 мм. Пропил 3 мм, порог 200 мм, без торцовок.',
      'You need a 1,500 mm part. You have two offcuts, 1,600 and 2,000 mm long. The kerf is 3 mm, the reuse threshold is 200 mm and there are no end trims.',
    ),
    cut: t('Разрезаем', 'Cut from'),
    useful: t('Полезный остаток', 'Reusable offcut'),
    scrap: t('Короткий отход', 'Scrap'),
    unused: t('Нетронутый отрезок ·', 'Uncut piece ·'),
    comparison: t(
      'В первом варианте остаток пригодится для следующей работы. Во втором расходуем меньше складского материала и сохраняем длинный отрезок целиком, но теряем 97 мм. Новые заготовки не требуются.',
      'The first option leaves a reusable offcut. The second uses less of your existing stock and keeps the longer piece intact, but leaves 97 mm of scrap. Neither requires new stock.',
    ),
    examplePart: t('Деталь №1 · Стойка', 'Part #1 · Upright'),
    scale: t('2 000 мм × 2 шт. · шкала 6 000 мм', '2,000 mm × 2 pcs · scale 6,000 mm'),
    partsHint: t(
      'Введите длину одной детали в миллиметрах и количество в штуках. Полоска показывает относительную длину. Включите названия, чтобы различать детали в карте, CSV и печати. Скрытие полей сохраняет текст.',
      'Enter the length of one part in millimeters and the quantity needed. The bar shows its relative length. Name parts to tell them apart in the plan, CSV and printout. Hiding names keeps the text.',
    ),
    exampleOffcut: t('Склад · 2 500 мм', 'Existing offcut · 2,500 mm'),
    remainder: t('2 × (1 200 + 3) мм → остаток 94 мм', '2 × (1,200 + 3) mm → 94 mm left'),
    stockHint: t(
      'Укажите длину и количество имеющихся отрезков. Здесь две детали помещаются на одном отрезке при нулевой торцовке. К складу применяются те же торцовки. Неиспользованные отрезки остаются на складе.',
      'Enter the length and quantity of the offcuts you have. Here two parts fit on one offcut with no end trims. The same trim settings apply to all stock. Unused offcuts stay in your inventory.',
    ),
    mapHint: t(
      'Нажмите на деталь или её название в легенде, чтобы подсветить все экземпляры. В подробном расчёте раскройте нужную заготовку, чтобы увидеть координаты до пропила. Использование — доля готовых деталей в длине взятых заготовок. Общий остаток включает полезные отрезки и короткие отходы.',
      'Select a part on the diagram or in the legend to highlight every copy. Open a stock length in the calculation details to see where each cut starts. Utilization is the share of stock that ends up in finished parts. Total offcuts include reusable pieces and scrap.',
    ),
    open: t('Открыть руководство по шагам', 'Open the step-by-step guide'),
    safe: t(
      'Учебный пример · ваш проект не изменится',
      'Practice example · your project stays unchanged',
    ),
    progress: t('Шаг руководства', 'Guide step'),
    exampleStock: t('Заготовка · 6 000 мм', 'Stock · 6,000 mm'),
    exampleKerf: t('Пропил в примере', 'Example kerf'),
    kerf: t('Пропил', 'Kerf'),
    zero: t('0 мм', '0 mm'),
    first: t(
      'Укажите длину исходного материала и ширину реза. Пропил учитывается после каждой детали, включая последнюю. В примере нет торцовок и склада.',
      'Set the stock length and saw kerf. Each part uses one cut, including the last. This example has no end trims or existing offcuts.',
    ),
    exampleQuantity: t('Количество в примере', 'Example quantity'),
    length: t('2 000 мм ×', '2,000 mm ×'),
    one: t('1 шт.', '1 pc'),
    twoPieces: t('2 шт.', '2 pcs'),
    second: t(
      'Введите длину одной детали и количество штук. Размеры до 1 000 000 мм вводите с точностью до 0,1 мм через точку или запятую. В каждом списке до 500 строк и 10 000 штук.',
      'Enter the length and quantity of each part. Lengths can be up to 1,000,000 mm with one decimal place. A point or comma works as the decimal separator. Each list allows 500 rows and 10,000 pieces.',
    ),
    tryCalculate: t('Рассчитать пример', 'Calculate example'),
    third: t(
      'В проекте нажмите «Рассчитать раскрой». Алгоритм сравнит варианты и проверит карту. Минимальное количество новых заготовок не гарантируется. После изменения данных повторите расчёт.',
      'In your project, choose “Calculate cutting plan”. The calculator compares layouts and checks the plan. It may not find the minimum number of new stock lengths. Recalculate after editing.',
    ),
    fourth: t(
      'Нажмите на цветную деталь. Подсветятся все её экземпляры. Серый участок показывает остаток. Перед работой сверьте размеры. Расчёт учитывает только прямые резы без сращивания и не оценивает прочность.',
      'Select a colored part to highlight all copies. Gray shows the offcut. Check dimensions before cutting. The plan assumes straight cuts without joining pieces and does not assess structural strength.',
    ),
    format: t('Что сохранить', 'Export format'),
    print: t('Печать / PDF', 'Print / PDF'),
    fifth: t(
      'Скачайте CSV со всеми резами или выберите «Распечатать / PDF» и сохранение в PDF в браузере. Здесь хранится один локальный черновик. После очистки откроется пустая форма.',
      'Download a CSV of all cuts or choose “Print / PDF” and save as PDF in your browser. The browser stores one draft. Clearing it opens a blank project.',
    ),
  };
}
