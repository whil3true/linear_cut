# ART DIRECTION — v0.4-draft
Date: 2026-12-12. Scope: Кройметр / Kroymetr / MicroTools M02.

## Действующая композиция · Phase II-E, 18.12.2026

[Компоновка II-B.2](PHASE_II_B2_REFINEMENT.md), [уточнения II-B.3](PHASE_II_B3_REFINEMENT.md) и [II-B.4](PHASE_II_B4_REFINEMENT.md) имеют приоритет над историческими требованиями ниже. [Прототип v3](../prototypes/liner-cut-ux-v3.html) фиксирует выбор пропорций. Для визуальной приёмки используйте приложение с проверенным расчётом.

- Общая ось шапки и сетки, контейнер до 1280 CSS px с полями по 24 px. Слева 376–408 px, между колонками 24 px, справа до 800 px. Естественная высота блоков, единая прокрутка страницы. На узком или низком экране до 680 px вместе с полями по 16 px. При ширине 360 px карта занимает 300 px. Ввод идёт первым.
- Шапка 56 px без линии снизу. Знак слева, Кройметр / Kroymetr, ссылка смены языка и компактный переключатель темы с целями 44×44, именами и aria-pressed. Утверждённая графика v1.2 и размеры слотов описаны в [манифесте восьми PNG](ASSET_MANIFEST.md).
- Краткое описание в шапке — «Калькулятор линейного раскроя» или «Linear cutting calculator». На узких экранах сохраняется прежнее правило скрытия описания. Видимый H1 и короткая вводная строка ведут сразу к форме. Дополнительных разделов нет.
- Ссылка RU / EN занимает минимум 62×44 px между названием и выбором темы. Текущий язык выделен насыщенностью и цветом. Центрирование по высоте прописных при поддержке text-box, иначе по строке. Интервалы между частями подписи по 4 px. Нейтральная подложка при наведении, общая реакция на нажатие, видимый фокус и прозрачная системная подсветка касания. Знак, favicon, оба набора цветов и геометрия остальных элементов сохранены. [Проверка размеров и длинных подписей](VALIDATION_LAUNCH.md#phase-ii-e).
- Сохраняются Graphite & Amber, размерная схема и технические обозначения. Поля и метрики #EBECEE / #16181B, вторичные действия #DFE1E4 / #35383E. Декоративные серые обводки отменены. Радиусы основных панелей и окон 16 px, карточек и показателей 12 px, полей и основных кнопок 10 px. Один контур фокуса поля, приоритет красной ошибки, видимый клавиатурный фокус, системные цвета и пунктир для ошибки в forced-colors. Сохраняются границы таблиц и схем, знак помощи и функциональные состояния карты.
- Встроенная вставка, шаговые кнопки количества и возврат удалённой строки отменены. По решению владельца импорт из Excel отменён. Кнопка добавления занимает всю ширину содержимого каждой панели. Штатная вставка в поля сохраняется. В строках длины и количества одинаковая структура с единицами «мм» и «шт.». Удаление вынесено из полей. Выбранная строка получает фон #FFEDC9 / #524027 без вертикальной линии. Отступы 8 px со всех сторон во всех состояниях. Фон обеих ведомостей ограничен сеткой панели. Сохраняются индикатор, пропорциональная полоска и выделение всех экземпляров по ID.
- На прозрачном Canvas каждый допустимый торец сохраняет красные грани при ошибке с другой стороны. Предупреждение о пропиле, длине или превышении длины суммой торцовок помещается в разрыв размерной линии. Без изменения экранной длины материала и резервирования дополнительной высоты.

### Поверхности, ввод и результат II-B.3

- Светлая палитра использует фон #E3E4E6 и белые панели. Текст #292B30, подсказки #50545B, акцент #EAB044, ссылки и фокус #764900, ошибки #A33320. При наведении на текстовые действия и общую помощь использовать цвет вторичных кнопок. Палитра тёмной темы сохранена. Сравнение поверхностей и проверку текста см. в [результатах](VALIDATION_LAUNCH.md).
- Цветовые токены меняются сразу, Canvas рисуется по новой теме в тот же момент. Системная синяя подсветка касания заменена изменением яркости. Только для кнопок при разрешённом движении переход фильтра занимает 100 мс. Сохранять системный курсор, выделение и редактирование текста.
- Наведение доступно при hover и точном указателе. Выбор задаёт приложение по ID, на кнопках он отражён в aria-pressed. У метки выбора есть подчёркивание и янтарная подложка. У наведения только нейтральная подложка. Видимый фокус остаётся отдельным состоянием. Метка с зазором 7 px и подсветкой на 5 px внутрь сверху и снизу сохраняет цель высотой не менее 40 px.
- «Дополнительные параметры», «Есть остатки материала?» и «Подробный расчёт» сохраняют нативное раскрытие. У summary фон поля, радиус 10 px, минимальная высота 44 px, CSS-стрелка меняет направление. У закрытых параметров есть сводка.
- В дополнительных параметрах видны две карточки приоритета. Загрузка демонстрации отменена. Сводка показывает новые заготовки, использование и общий остаток. В крайних карточках целиком центрируется группа из PNG, числа и подписи. Стандартная длина и данные склада находятся под метриками.
- Область перед картой постоянной высоты. До 560 px две строки, далее одна с запасом. Длинное имя сокращается здесь, полная подпись доступна в легенде и для вспомогательных технологий. Карта, легенда и действия остаются на месте. Подробности и печать используют согласованные категории, табличные цифры и выравнивание чисел вправо. Для A4 фон белый, обозначения дополняют цвет штриховкой, номерами и координатами.

### Уточнения II-B.4

- Переход из каждой темы помощи в руководство использует общую текстовую кнопку с отступами 8 px по вертикали и 14 px по горизонтали. Минимальная высота 44 px, радиус 10 px, центрирование текста и неизменная геометрия при наведении, фокусе и нажатии. У вариантов учебных примеров собственные отступы 7 × 12 px и отдельное состояние выбора. Плашки легенды без изменений.
- «Добавить деталь» и «Добавить остаток» занимают ширину содержимого своих панелей. Высота 44 px, радиус 10 px, надпись по центру.
- У вложенных заготовок тот же нативный заголовок со стрелкой, что у «Подробного расчёта». На второй строке видны количество и остаток на заготовку. Интервал между разделами 8 px. Для длинной таблицы диапазон и навигация расположены перед шапкой столбцов, на узкой панели диапазон занимает отдельную строку. Сами строки сохраняют оформление II-B.3.
- У фирменного названия и слота знака в шапке подавлены случайное выделение и системное меню длительного касания там, где браузер поддерживает это свойство. Условия для PNG приведены в [манифесте](ASSET_MANIFEST.md).

### Уточнения [II-C.2](PHASE_II_C2_VISUAL_REFINEMENT.md) и [II-C.3](VALIDATION_LAUNCH.md#phase-ii-c3)

- В [комплекте v1.2](../asset_inbox/ASSET_INVENTORY_v1.2.txt) знак изображает горизонтальную заготовку с пропилом и размерной линией. Во вкладке используется компактная версия. Оптическая поправка полумесяца уже есть в PNG. Солнце прежнее. У всех кнопок помощи вопросительный знак занимает середину слота 18×18 px, кольцо CSS толщиной 1,25 px рисуется внутри слота. Цвет знаков задают PNG-маски и currentColor.
- В обоих редакторах между панелью и полями видна нейтральная поверхность карточки #F5F6F7 / #1D1F22. При выборе меняется только её цвет на прежний янтарный. Радиус 12 px, внутренний отступ 8 px и общие с кнопкой добавления внешние края постоянны. Между соседними карточками оставлен зазор 8 px. В кнопке удаления 36×40 px видимый центр × совпадает с серединой полей с допуском менее 1 CSS px.
- У «Очистить проект» и «Открыть руководство по шагам» общие отступы 8 × 14 px, высота от 44 px и радиус 10 px. Защита от случайного выделения распространяется на описание в шапке и × в обоих редакторах. Ввод, руководство и результаты можно выделять и копировать.
- Для последовательности раскроя при ширине панели от 32rem действует таблица с внешним радиусом 12 px и отступами ячеек 9 × 12 px. Слева выровнено название, справа — числа и соответствующие заголовки. На узкой панели номер реза и полное название детали занимают отдельные строки. Ниже слева стоят подписи «Длина:» и «Начало — конец:», напротив каждой справа — значение в мм. Допускаются переносы длинных значений. Технические таблицы на A4 сохраняют оформление печати.

### Универсальные стандарты оформления MicroTools

1. Выравнивать панели, заголовки, поля и действия по общей сетке внешних и внутренних отступов.
2. Назначать согласованные радиусы поверхностям одного уровня.
3. Проверять геометрический и оптический центр с реальными значениями, переносами и пустыми местами под изображения.
4. При смене состояния сохранять размеры и координаты связанных элементов. Проверять их до действия и после него.
5. Переключать тему одновременно на всех поверхностях, в диалогах и динамических схемах.
6. Давать собственную обратную связь на нажатие, сохраняя системное редактирование и доступность.
7. Различать наведение, нажатие, фокус и выбор. Привязывать выбор к данным приложения.
8. Делать область действия и состояние раскрытия очевидными. Оставлять место под центрированную стрелку с отступом от края.
9. Показывать настройки в том контексте, где их можно применить.
10. Различать поверхности и проверять контраст текста, ошибок, фокуса и элементов управления. Включать в визуальную приёмку бюджетные мониторы.
11. Группировать технические сведения по смыслу, выравнивать значения и обозначать единицы.
12. Описывать задачу понятными нейтральными словами и сохранять одинаковые обозначения на всех этапах.
13. Согласовывать язык интерфейса и документов. Для машинного обмена документировать правила совместимости.
14. Восстанавливать динамические схемы по актуальным данным после приостановки страницы, избегая повторной тяжёлой работы.
15. Выбирать самое простое управление, которое решает задачу пользователя.
16. Интерфейс должен сохранять практическую удобность во всём поддерживаемом диапазоне входных данных, а не только на небольших демонстрационных примерах.
17. Ограничивать объём данных на экране, показывать текущий диапазон и давать прямой доступ к нужной странице.
18. Формировать тяжёлые компоненты по запросу и освобождать их при закрытии.
19. Формировать полный экспорт по проверенным данным независимо от текущего вида, страницы или выбора.
20. Не отключать выделение пользовательских данных глобально. Ограничения для фирменных элементов задавать локально.
21. При расхождении геометрического и оптического центров отдавать приоритет оптическому. Оценивать его при фактическом размере элемента.
22. Задавать однотипным текстовым действиям общие внутренние отступы.
23. Сохранять размеры, положение и отступы элемента при выборе и снятии выбора.
24. Адаптировать сложные таблицы к фактической ширине их контейнера, сохраняя заголовки, значения и состояние просмотра.
25. Запрещать выделение служебных символов и фирменных элементов только на самих элементах. Сохранять копирование инструкций и результатов.

### История растровой графики II-C.1

Утверждённый знак состоит из двух наклонных отрезков бруса с пропилом. Во вкладке используется упрощённый силуэт. Прежняя концепция трёх полос и дополнительных кромок отменена. Для знака, вопроса, солнца и полумесяца цвет задаёт интерфейс через альфа-канал PNG. При переключении темы меняются цвета уже загруженных знаков. Существующие кольцо помощи и фон подтверждения сохранены. Для метрик используются брус и симметричная размерная стрелка. [Опись v1.1](../asset_inbox/ASSET_INVENTORY.txt) фиксирует форму знаков на этапе II-C.1.

## Историческая основа · 12.12.2026

Ранние указания о демонстрации, текстах, палитре и размерах сохраняются для истории решений. Применять уточнения выше.

## Owner-approved requirements (2026-12-12)
- Professional, modern, responsive interface; understandable on first use even to people unfamiliar with cutting optimization. No assumption of technical expertise in the UI.
- Both light and dark themes with equal functional completeness.
- Home page opens directly to the working tool, without a landing-page gate, login, or onboarding barrier.
- All functionality free; no feature locks, paid exports, subscriptions, or registration. Advertising is a possible separate monetization layer and must not obstruct work.
- Temporary displayed name: **Liner Cut** (owner's spelling). Earlier documentation uses Linear Cut; repository stays linear_cut. Neither is an approved permanent brand. Research SEO and naming before public indexed release; do not rename repository or change URLs automatically.
- Prior design principles retained: consistent radii, balanced padding, alignment, visual centering, high numerical readability, no unnecessary decorative clutter.

## Base UX implementation (read together with approved UX v2 below)
- Page H1: «Калькулятор линейного раскроя» (working descriptive heading; validate SEO). Compact header with temporary brand, theme switch, help link; no oversized hero.
- Main journey: 1. Заготовки → 2. Детали → 3. Рассчитать → 4. Карта раскроя / экспорт. Desktop two columns, left input right result; mobile stacked in task order, no horizontal page overflow. Large touch targets, responsive table becomes editable rows/cards when needed.
- Defaults and example: clearly distinguish sample from user data; button «Загрузить пример»; empty state explains next step. No surprise auto-loading example over a saved project.
- Simple labels, units in each length field; distinguish length of a part from total quantity. Explain «пропил», «торцовка», «полезный остаток» in plain Russian, with optional expandable tips. Standard settings visible, less common options grouped without hiding errors or critical assumptions. No mandatory tutorial.
- Result summary: «Нужно купить», «Со склада», «Готовых деталей», «Использование», «Отходы», «Полезные остатки». Distinguish units, avoid conflating leftover and waste. Cuts clearly labeled; legend and text table accompany color-coded proportional bars. Errors near inputs with actionable guidance; do not present incomplete or invalid plan as successful. A stale result must be marked after changing inputs.
- Copy/paste Excel preview and correction, undo or confirmation for destructive reset, CSV and print/PDF clearly discoverable, locally saved project with restore/reset behavior. Optional settings collapsed only if defaults remain visible and understandable. Calculation assumptions visible near results.
- System theme default, manual toggle persisted locally; both themes readable, keyboard navigation, visible focus, contrast at least WCAG AA for normal text where applicable, no color-only status encoding. Prefer system font, tabular numerals, reduced-motion support. Print uses readable light palette independent of current theme.
- Keep SEO explanations, FAQ and supporting content after the tool, not between task steps. Reserve future ad space outside primary work area; do not add advertising scripts at this stage.

## Selected visual direction — Graphite & Amber (owner-approved)
Owner selected Graphite & Amber after reviewing three revised directions on 2026-12-12. Neutral graphite and amber define Liner Cut's identity; green is not a primary brand accent. Green may still be used sparingly for semantic success where accessible. Professional industrial character, modern rather than retro machinery. Keep the approved light and dark themes, consistency, balanced spacing and beginner-friendly task flow.

Starting palette from the selected concept (provisional implementation tokens, subject to contrast and mockup review):

| Role | Light | Dark |
|---|---|---|
| Page background | #F3F2EF | #141517 |
| Panel | #FFFFFF | #232529 |
| Primary text | #292B30 | #F1EEE8 |
| Primary accent | #EAB044 | #EFB547 |
| Subtle border | #DCD9D2 | #3C3E43 |

Use dark text on amber action backgrounds in both themes. Do not use light amber as small text on white; use an accessible darker variant for links/focus as needed. Subtle borders are decorative only unless they meet required control contrast. Distinguish cut sections, waste and usable remainder with labels/patterns as well as color. Test contrast and interactive states separately. Avoid excessive amber, gradients, heavy shadows, neon and ornamental machinery. The palette and UX v2 structural concept are approved; the standalone HTML reference is approved; state-specific tokens and production implementation are subject to validation.

## MicroTools design principle — owner-approved
Reuse technology, not appearance. Share tested infrastructure, project templates, deployment, accessibility and SEO conventions, pure computation, reusable UI behavior, storage and export where applicable. Keep theme tokens, typography, visual identity, layout and presentation customizable per product and its audience. Do not force identical palettes or design across unrelated sites. Extract common components only after demonstrated reuse; no speculative universal framework. Independent builds must remain portable.

## UX Concept v2 — owner-approved (2026-12-12)
Visual calculator-helper, not an engineering dashboard, spreadsheet, or a CAD application. Design for first-time users who scan rather than read; retain professional capabilities through progressive disclosure. Functional visualization is encouraged wherever it explains the input, outcome or next action. Do not multiply decorative charts or illustrations, or make visualization a prerequisite for entering precise data. This supersedes the earlier table-heavy mockups; numeric examples in generated images are not solver test cases.

### Main input and flow
- Home page opens the tool. Compact header, temporary Liner Cut brand, descriptive H1, accessible theme toggle. No onboarding gate.
- «Из чего будем резать?» — a simple visual of a stock bar with dimension annotation, editable length and kerf. Illustration responds to valid values; explain kerf briefly in context. Keep millimetres and current assumptions visible.
- Advanced settings (trim, purchase limits, useful-remnant threshold and optimization settings where specified) under «Дополнительные параметры». Collapsed by default unless active non-default values/errors require attention; show a concise summary when collapsed. «Есть остатки материала?» exposes optional existing-stock rows; never hide the fact that entered stock affects the calculation.
- «Что нужно нарезать?» — compact editable rows/cards with length, quantity (+/− and direct input), optional part label, remove/undo, consistent part marker, and proportional preview. All previews use the same relevant length scale (stock length or explicitly indicated common reference); changing one value must not silently rescale others. Invalid/out-of-range length is clearly flagged, not visually clamped as if valid.
- «Добавить деталь», «Вставить из Excel» and example remain discoverable. Keep quick keyboard and batch input practical for long lists; compact density or a table view may be used for large lists if warranted, not the default spreadsheet-first experience.
- Single prominent «Рассчитать раскрой» action. Clear empty, invalid, calculating, cancel, stale-result and verified-result states. After successful calculation on mobile, bring result into view without trapping focus; respect reduced motion. Do not replace a prior plan with a misleading new result when input changes.

### Result
- Main hierarchy: amount to buy (standard length and quantity), material utilization, total leftover length, then the cutting map as the dominant visual. Clearly show used stock when applicable. Distinguish reusable leftovers, short scraps, kerf and trimming; do not call all leftovers waste.
- Proportional bars represent each used stock item, labeled dimensions, cut lines, leftover segments. Same part types share visual identifiers across input and output; tapping/clicking a segment selects/highlights matching parts and displays relevant details. Hover is supplemental, not the only interaction; keyboard and touch equivalents, labels/patterns and accessible text summary required. For tiny segments use callouts or accessible detail rather than illegible text; never distort geometry without indicating scale.
- «Подробный расчёт» reveals full data, cut list and technical summaries. Print/PDF and CSV remain immediately discoverable and use the exact verified result, not a separate recomputation.
- Use concise Russian labels, generous but efficient spacing, restrained motion, visually obvious controls and balanced alignment. No gratuitous graphics, oversized cards or repeated metrics. Keep advanced functions available without overwhelming first-use view.
- Desktop: inputs left, result/map right; responsive proportions and no fixed screen-height assumption. Mobile: inputs followed by results, no page-level horizontal overflow, no mandatory hover. Test light/dark parity and long lists.
- Concept reference example (illustrative but mathematically consistent under the approved per-piece kerf convention): 6000 mm stock, 3 mm kerf, zero trim, no warehouse stock, 2500×2, 1500×2, 1200×2. Two bars, each 2500 + 3 + 1500 + 3 + 1200 + 3 + 791 = 6000; 6 parts, 10400 mm finished parts, 18 mm kerf, 1582 mm residual, utilization 86.666…%. Whether residual is reusable depends on threshold. Solver convention approved on 2026-12-12; see SOLVER_SPEC.md.

### Cross-project principle
Prefer meaningful interactive visualization for MicroTools when it reduces reading, prevents errors or clarifies a result. Choose visual forms per domain; avoid both text-only interfaces where visual feedback helps and unnecessary decoration. Maintain performance, precise manual inputs, accessibility and correctness.

### Acceptance additions
- First-time user can find length and quantity, add/remove a detail, calculate, identify purchasing needs and read the map without mandatory instructions.
- Changing a valid length updates the preview; quantities and labels remain editable; touching and keyboard-selecting a segment highlight matching parts; detailed summaries expand; old results are explicitly stale. No misleading visual state, no hover-only critical interaction.
- Verify at 360/768/1280/1920 CSS px, both themes, reduced motion, narrow segments, long lists and valid/invalid data. Validate actual interaction and contrast, not merely static image similarity.
- The MVP follows the approved reference. Device and user validation remain open. No binary mockups added to the repository.

## Decision history
Earlier Nordic Technical, Precision Workshop and Modern Utility were proposals, not approved designs. Revised alternatives Industrial Blue and Titanium Violet were considered; Graphite & Amber was selected instead.

## Naming / SEO gate
Before indexed launch, evaluate Russian query intent and variants (линейный раскрой, калькулятор раскроя трубы, раскрой профиля онлайн, оптимизатор раскроя), search-result overlap, competitor names, spelling/pronunciation, brand collisions/trademark risk and available domains if relevant. Separate descriptive H1/title from brand; no keyword stuffing. A descriptive name is a candidate, not an automatic winner. Record evidence with dates and sources. Owner approves final name and canonical URL before indexing; keep zero-cost hosting strategy, no domain purchase without approval.

## Acceptance checks (proposed)
- At widths 360, 768, 1280 and 1920 CSS px, primary actions and result remain usable; no page-level horizontal scroll; tables and diagrams have explicit responsive treatment. Test actual target devices as available.
- First-time test without explanation: user can enter stock, enter details, compute and identify the amount to buy and remaining material. Aim >=4/5 successful test participants if available; synthetic checks are not user research.
- Theme parity, keyboard access, focus, numeric readability, print/CSV discoverability, error recovery and no paywalls.
- No production code, analytics, ads or naming research completed by this document. Solver last-cut convention was separately approved on 2026-12-12.

## Raster graphics production workflow — owner-approved (2026-12-12)
Use only raster image assets for UI graphics, icons, logos and illustrations. No SVG or vector graphics in production. Reserve named slots for future raster images, document actual pixel/CSS sizes and theme needs during implementation, then use Work for a ZIP of assets and owner-managed manual upload. Codex integrates in a separate reviewed PR. Dynamic proportional previews and cutting maps remain data-driven using HTML/CSS or raster Canvas. Full workflow: [ASSET_PIPELINE.md](ASSET_PIPELINE.md). Historical HTML prototype remains a design reference; any vector elements in it are not approved for production.

## Approved visual reference
Owner reviewed `prototypes/liner-cut-ux-v2.html` and approved it as the design and interaction reference. PNGs remain outside the repo. No production SVG, no reuse of prototype solver, no deployment of prototype. Chromium checks for both themes at 360, 768, 1280 and 1920 CSS px include axe, keyboard interaction, emulated touch and horizontal overflow. Control borders and secondary text were adjusted for contrast. The stock dimension is drawn dynamically on Canvas. The [raster manifest](ASSET_MANIFEST.md) defines text fallbacks pending integration. Physical-device checks, assistive technology testing and owner review remain open.

## История Phase II-B и [II-B.1](PHASE_II_B1_POLISH.md) · уточнение UX v2 после тестирования владельцем

Прототип остаётся историческим визуальным ориентиром. Первое открытие теперь показывает пустой проект. «Необходимые детали» с нумерацией и переключатели названий заменяют прежний вопрос и «Метки». Основные панели, палитра Graphite & Amber, иерархия карты и оба режима темы сохранены.

- Заголовки и поля соседних параметров делят строки сетки. Резерв места под ошибки из FORM-001 заменён одной компактной подсказкой над или под активным полем. Нейтральная граница в фокусе становится тёмно-янтарной в светлой теме и янтарной в тёмной. При ошибке остаётся единственный красный контур, который усиливается внутрь при фокусе. В принудительных цветах ошибка обозначена пунктиром, фокус — системным цветом.
- Слоты помощи и вставки занимают 18×18 CSS px внутри более крупных целей. Вставка — монохромный знак в прозрачной области шириной 33 или 38 px. Подложка и декоративная рамка отсутствуют во всех состояниях. Сохраняется отдельная внутренняя индикация клавиатурного фокуса действий.
- По решению владельца ползунки размеров из UX-005 удалены. Полоски высотой 6 px без ручек показывают относительную длину. Новая позиция строки не меняет цвет. Номер и название помогают различать строки при повторе палитры.
- Только торцовка получает отдельную красную палитру. Для лица, верха и торца в светлой теме приняты #BB514A, #DF8179, #89332D, в тёмной — #C95D55, #EB938A, #9E4039. На карте и в легенде сохраняется штриховка, в печати используется светлая палитра. Цвета деталей, пропила и остатков сохранены.
- Фон Canvas и кнопки прозрачен. Для текста оставлен разрыв в размерной линии. Верх торцовки светлее лицевой стороны, видимый правый торец темнее. Ширина срезов пропорциональна физическим длинам даже ниже пикселя. Изменение длины не растягивает брусок на экране. Предварительная раскладка и закрепление превью отклонены владельцем.
- Постоянные кнопки помощи открывают короткие наглядные примеры. В пятишаговом руководстве положение заголовка, прогресса и двух равных по ширине кнопок не зависит от шага. На узком экране окно вмещает более длинные переносы. При ограниченной высоте прокручивается середина окна. Это правило не распространяется на контекстную помощь. Подтверждения и обучение используют нативные диалоги с общими токенами. Изображения для схем не требуются. Манифест расширен с семи до девяти PNG.
