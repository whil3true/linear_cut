# Progress

## 2026-12-12 — Phase II-A / preproduction

- Phase I-D research completed in Project Independence; M02 selected as initial pilot in research and accepted as direction for start.
- Priorities: MicroTools first, Shpulometr ongoing, Rybolovika paused, Deadlock reserve.
- Zero-Cost First: GitHub Pages and Actions chosen for start; migration path required; advertising conditions not guaranteed.
- Draft product, solver, architecture and validation specifications prepared. Solver's conservative last-cut and trim conventions are proposed engineering defaults, not user-approved details.
- No repository creation, code implementation, benchmark, CI, deployment, ad setup or purchases performed in this step.

Next: create/initialize repository, review draft requirements, confirm cut convention and visual direction, then send the first scoped task to Codex. Keep project context in repository; private research remains in Google Drive.

## 2026-12-12 — owner UX decisions

- Owner created public linear_cut repository, configured Pages via Actions (reported, not independently verified), uploaded starter to dev; repository and seven files verified earlier.
- Owner approved modern professional responsive UX, novice-friendly interaction, light/dark themes, tool-first homepage, all functions free, temporary name Liner Cut and later SEO naming research.
- ART_DIRECTION.md records approved constraints and proposed design directions. No final visual concept, solver convention, implementation, deployment or SEO naming study approved/completed here.
- Next: select visual concept, review solver convention, then scoped Codex implementation.

## 2026-12-12 — visual direction selection

- PR #1 merged (owner reported; ART_DIRECTION.md verified in dev).
- Owner selected Graphite & Amber for light/dark themes and approved portfolio-wide reuse of technology and templates with individual visual identities.
- ART_DIRECTION.md v0.3 records the selected direction and starting color tokens; final desktop/mobile mockups, contrast validation and solver convention still pending.
- No production code, deployment, branding research or external spending performed. Next: review full mockups and cut model, then scoped Codex implementation.

## 2026-12-12 — visual-first UX v2 approval

- Owner reported PR #2 merged; updated ART_DIRECTION.md verified in dev.
- Owner approved UX v2: simple visual calculator-helper, less spreadsheet-like UI, interactive proportional previews and cutting map, progressive disclosure, purposeful visualization without decorative excess.
- ART_DIRECTION.md v0.4 records structural UX, interaction and accessibility checks, a consistent numerical reference example, and the reusable portfolio principle.
- No production code, rendered final mockups, contrast tests, deployment or spending performed. Solver cut/trim convention remains unapproved. Next: review cut model and complete visual review before scoped Codex work.

## 2026-12-12 — prototype approval and raster pipeline

- Owner reported PR #4 merged; HTML prototype approved as visual reference, PNG screenshots kept by owner outside repository.
- Owner approved raster-only production graphics, placeholders during implementation, Work ZIP delivery, manual upload, and separate agent integration.
- ASSET_PIPELINE.md and asset_inbox/README.md document process and staging. No actual graphics or manifest generated yet; dimensions determined during UI implementation. No production code or deployment changes. Next: approve solver model, then scoped Codex work.

## 2026-12-12 — mathematical model approval

- Owner reported PR #5 merged; raster pipeline documentation verified in dev.
- Owner approved MVP mathematical model, per-part kerf, trim convention, warehouse stock, threshold and two optimization modes. SOLVER_SPEC.md v1.0 records decisions and explicitly marks proposed engineering concretizations (tie-break, trim validation, initial field defaults and operation budgets).
- Reviewed HTML prototype approved as design reference. No implementation, tests, production assets, naming study or deployment performed. Next: merge documentation PR, then owner starts scoped Codex Astra solver implementation; separate review before UI.

## 2026-12-12 — autonomous MVP task approval

- Owner approved trying Astra 6.3 Max (Standard speed) for the complete functional MVP in one task instead of stopping for a separate solver PR review. Internal mathematical gate remains mandatory before UI. Keep incremental commits, durable checkpoints and a PR targeting dev; do not auto-merge.
- AGENTS.md, README.md, UX_ARCHITECTURE.md and VALIDATION_LAUNCH.md aligned with this decision. Historical entries above are retained; earlier solver-only launch restrictions superseded.
- Scope: domain/parser/solver/verifier/tests, UI/worker/import/export/print/storage, placeholders and manifest, browser checks and CI/build preparation. Actual assets, final SEO naming, live deployment, indexing, analytics and ads remain out of scope. Independent audit and owner review after implementation. No production code or tests executed by this documentation change.

## 2026-12-12 — A. Математическое ядро

- Прочитаны README, AGENTS, все docs, прототип с пояснениями и правила приёмки графики. Выполнены `git status -sb`, `git remote -v`, `git ls-remote origin refs/heads/dev`, `git fetch origin dev`, `git fetch origin main`, `git ls-tree -r --name-only origin/dev`, `git ls-tree -r --name-only FETCH_HEAD .github`. Исходная dev e394c98, Actions в обеих ветках отсутствуют. Создана `git switch --no-track -c feature/liner-cut-mvp origin/dev`. Через `git var GIT_AUTHOR_IDENT`, историю и GitHub проверен владелец, локально выбран его подтверждённый noreply из 24117ce.
- Node 24.22.3, npm 11.19.1. Выполнены `npm install --save-dev --save-exact typescript@5.9.3 @types/node@24.19.5 prettier@3.10.2`, `npx prettier --write src tests && npm run typecheck && npm test`. 11/11, включая все примеры v1, предельные размеры, отмену, тайм-аут, два режима и 600 воспроизводимых наборов.
- На 240 малых синтетических задачах независимый точный перебор нашёл 217 выполнимых. Эвристики нашли все 217, равное минимуму P в 216, все критерии совпали в 206. Глобальный оптимум не гарантирован. Математический шлюз пройден. Следом UI, Worker и обмен данными.

## 2026-12-12 — B1. Интерфейсы ввода и вывода

- A сохранён в origin как c410bf5. После шлюза подключены Astro, проверка шаблонов, Playwright и axe (только разработка). Выполнены `npm install -D -E astro@7.5.1 @astrojs/check@0.9.12 @playwright/test@1.66.0 @axe-core/playwright@4.14.1`, `npx prettier --write src/io tests/io.test.ts src/solver/worker.ts && npm run typecheck && npm test`. 14/14.
- Реализованы вход Worker, TSV с проверкой и предпросмотром, безопасный CSV из карты, версионный черновик с отказоустойчивым LocalStorage. Ограничение вставки 100 000 знаков до разбора и 500 строк с учётом уже введённых данных. Браузер ещё не проверялся. Далее подключить к странице и печати.

## 2026-12-12 — B2. Рабочая страница Astro

- B1 сохранён в origin как 3e41475. Две темы, форма с метками, складом и отменой удаления, предпросмотр вставки, вычисления и отмена Worker, автосохранение, очистка с подтверждением, пример. Карта, выбор деталей, подробности, печать и CSV получают проверенный Plan. Для длинных списков карта разбита по 24 схемы на экран. Последовательные одинаковые хлысты объединены с номерами, печать охватывает все страницы.
- `npm run preview -- --host 127.0.0.1 --port 4321` и `node work/smoke.mjs` (временный сценарий Playwright, системный Chromium) открыли /linear_cut/ и пример с Worker на 360/390/768/1440 px. После первого прогона исправлены автоматический запрос /favicon.ico, роль заголовка и названия кнопок темы. Повторный axe на 1440 px без нарушений. Проверены снимки 1440 и 390 px, в Git их нет. Автоматическая матрица и проверка печати ещё впереди.
- `export ASTRO_TELEMETRY_DISABLED=1 && npm run typecheck && npm test && npm run build` — без диагностик, 14/14, статическая сборка успешно. Следом описать реальные места под растровые ресурсы, подготовить CI и расширить браузерные проверки.

## 2026-12-12 — C. Графический pipeline

- Интерфейс сохранён в origin как 388d4b8. В ASSET_MANIFEST.md зафиксированы 7 требуемых PNG и инструкция для Work, без создания файлов. Список сверяется с src/ui/assets.ts и шаблонами.
- `npx prettier --write tests/assets.test.ts && export ASTRO_TELEMETRY_DISABLED=1 && npm run typecheck && npm test && npm run build` — без диагностик, 15/15, сборка успешна. Релиз ожидает одобрения списка, растровых ресурсов и отдельной интеграции. Следом CI, защита статической сборки и проверка базовых путей.

## 2026-12-12 — D. Статика, CI и переносимость

- C сохранён в origin как 5516843. Базовый путь /linear_cut/ заменяется через BASE_PATH. Добавлены 404, проверка содержимого dist, статических ссылок, Worker и noindex, Playwright smoke. Существующих Actions в dev и main до начала работы не было. Новые CI-проверки работают с доступом на чтение. Отдельная публикация только через workflow_dispatch на main с явным подтверждением и проверкой наличия обязательных PNG. Публикация не запускалась.
- `export ASTRO_TELEMETRY_DISABLED=1 CHROMIUM_PATH=/usr/bin/chromium`, `npm run typecheck && npm run build && npm run test:browser`, затем `npm ci && npm run typecheck && npm test && BASE_PATH=/ npm run build && BASE_PATH=/ npm run test:browser -- smoke.spec.ts && npm run build`. Чистая установка успешна, 15/15, оба пути отработали в Chromium, по 6 файлов в dist. Проверены пример, выбор сегмента, CSV, запрет устаревшего экспорта и обратная ссылка 404. Статус удалённого CI ещё не проверен. Далее расширенные сценарии и измерения.

## 2026-12-12 — E1. Математическая регрессия и реальный браузер

- D сохранён в origin как 354a13d. `gh run view 48977968951 --repo whil3true/linear_cut --json conclusion,headSha,jobs` подтвердил успешный CI первого smoke. На первом расширенном прогоне 14/15. Печатный контейнер оказался в скрытом при печати родителе, PDF получался пустым. Перемещён в main. `npm run test:browser -- -g 'clipboard TSV'` и проверка `pdftotext -layout work/stock.pdf -` подтвердили данные карты в PDF. Регрессионный тест также проверяет, что после изменения данных старая карта не печатается.
- В найденном перебором случае 75/64/41 мм со складом 117/25 и стандартом 100 при торцовках 4/5 и k=0 требовалась одна покупка вместо двух. Добавлена одна детерминированная попытка с лимитом P−1, исходная модель сохранена. Из 217 выполнимых мелких задач теперь совпадает P у 217, полное ранжирование у 206. Есть ограничения вторичных критериев.
- `export ASTRO_TELEMETRY_DISABLED=1 CHROMIUM_PATH=/usr/bin/chromium`, `npm test && npm run typecheck && npm run build && npm run test:browser` — 16/16, 0 диагностик, проверка dist, 15/15 Playwright. Восемь сочетаний размеров и тем с axe, клавиатура и тач-эмуляция, отказ хранилища и восстановление, отмена и повторная отправка, печать, CSV, буфер обмена, неразрешимые и неполные поиски. Следом объёмные прогоны, benchmark и итоговая документация.

## 2026-12-12 — E2. Пять синтетических ведомостей

- E1 сохранён в origin как bfbdad4, успешный CI 48978401061. `npm run benchmark` измерил оба режима на пяти наборах до 10 000 деталей. Подробные условия, исходные данные, таблицы времени и оценок опубликованы в [BENCHMARK.md](BENCHMARK.md).
- `export CHROMIUM_PATH=/usr/bin/chromium ASTRO_TELEMETRY_DISABLED=1`, `npm run test:browser -- volume.spec.ts --workers=1` — 5/5, но автоввод 500 строк занял 16 311 мс. Временные `node work/profile.mjs`, `node work/profile2.mjs` показали повторные события. Введены линейное выделение ID, обновление предпросмотра раз за кадр и компактная прокрутка больших списков. После `npm run build` повтор той же команды — 5/5, автоввод 1 623 мс, до карты 198 мс, CSV 10 000 резов, 84 страницы PDF. `node work/profile3.mjs` с Ctrl+V отдельно проверил 500 строк. Воспроизводимые сценарии находятся в tests/browser, временный профилировщик и бинарные результаты в Git не входят.
- `npm run typecheck && npm test` — 0 диагностик, 16/16. Замеры синтетические, физические устройства и пользователи не проверялись. Следом итоговый аудит, документация и PR.

## 2026-12-12 — E3. Финальная проверка ограничений и доступности

- E2 сохранён в origin как 9533049. CI 48978773510 успешен. Добавлена отдельная серия точной проверки после настройки алгоритма. Из 300 малых примеров 220 выполнимы, 220 совпадений по P, 212 по полной оценке. Усилены регрессионные проверки исходной серии, проверен реальный URL Worker. Вставка более 100 000 знаков отклоняется до заполнения поля. Добавлена краткая сводка стандартных настроек и улучшены подписи узких сегментов.
- `export CHROMIUM_PATH=/usr/bin/chromium ASTRO_TELEMETRY_DISABLED=1`, `npm test && npm run typecheck && npm run build && npm run test:browser` — 17/17, 0 диагностик, проверка 6 файлов, 20/20 Chromium за 37,7 с. `PLAYWRIGHT_BROWSERS_PATH="$PWD/work/browsers" npx playwright install firefox` и `PLAYWRIGHT_BROWSERS_PATH="$PWD/work/browsers" npm run test:browser -- --browser=firefox --workers=1 -g "production path|keyboard inputs|proved impossibility|cancel and edit|denied storage|unknown project"` без CHROMIUM_PATH — 6/6 на Firefox 162.0. Далее сверить пути, завершить README и отправить PR.

## 2026-12-12 — Передача на ревью

- Код и тесты сохранены в origin как b11a9a9. Удалённый [Check MVP](https://github.com/whil3true/linear_cut/actions/runs/48979143501) успешен по данным `gh run list --repo whil3true/linear_cut --limit 2 --json workflowName,status,conclusion,headSha,databaseId`. Повторён выборочный Firefox на последней сборке, 6/6. С ASTRO_TELEMETRY_DISABLED=1 повторены `BASE_PATH=/ npm run build && BASE_PATH=/ CHROMIUM_PATH=/usr/bin/chromium npm run test:browser -- smoke.spec.ts && npm run build` — оба base проверены, smoke 1/1.
- Обновлены README и документация продукта, реализации и допуска к выпуску. `git diff --check`, `git diff --check origin/dev...HEAD`, проверка внутренних ссылок через Python pathlib и `git ls-remote origin refs/heads/dev refs/heads/feature/liner-cut-mvp` прошли. Прототип и inbox не изменялись. На контрольных точках выполнялись `git diff --cached --check`, сверка `git var GIT_AUTHOR_IDENT` с историей и `git push origin feature/liner-cut-mvp`.
- Точка продолжения — ревью PR feature/liner-cut-mvp → dev, независимый аудит и пользовательские тесты. Открыты ограничения эвристик, физические устройства, приёмка графики и SEO. Слияние, публикация, индексация, аналитика и реклама не выполнялись.

## 2026-12-12 — owner-authorized dev preview

- PR #8 merge verified. Owner authorized test publication on GitHub Pages from dev before raster assets and final audit.
- Added separate `Dev Pages preview` workflow: dev pushes or manual dev dispatch, typecheck/unit tests/build (including noindex and asset exclusion assertions), browser tests, then Pages artifact deployment. Missing raster placeholders allowed only for preview. Existing manual main release workflow and asset gate unchanged.
- Both workflows share the Pages concurrency group and the same public Pages URL. Before production launch disable dev preview deployment to prevent overwriting the release. Preview is publicly accessible; noindex is not access control.
- Repository Pages source must be GitHub Actions; github-pages environment must permit dev during preview. Connector cannot inspect/change these settings or dispatch workflows. Preview deployment not yet verified; owner merges this PR and checks Actions. No product code changes, indexing, ads or final release authorization.

## 2026-12-12 — single-branch continuous delivery

- Owner reported PR #9 merged, verified by connector. Owner chose permanent automatic Pages deployment from dev, as with Shpulometr, rather than a separate main release.
- Removed redundant `.github/workflows/pages.yml` from dev; existing `.github/workflows/pages-preview.yml` remains the sole deployment workflow (unchanged test gates and noindex check). Main branch has no pages.yml at time of verification and was not changed.
- Updated agent instructions, README, architecture and validation. Previous instructions about disabling dev preview at production release or promoting main are superseded. Before indexing, update mandatory asset and SEO checks in the same separately approved release PR; until then noindex and placeholder allowance remain.
- No application code changes, SEO/indexing change, deployment settings changes or live validation performed. Next: owner merges this PR, verify Actions and test site.

## 12.12.2026 · Phase II-B · Основание и требования

- `git fetch origin dev`, `git ls-remote origin refs/heads/dev`, `git rev-parse HEAD origin/dev`, `git status -sb`, `git log -10 --oneline origin/dev`. Чистая база 52f00cf после PR #10. Прочитаны AGENTS, README, docs, прототип, реализация, тесты и оба workflow. `git switch --no-track -c feature/phase-ii-b-refinement origin/dev`. Локально выбрана ранее подтверждённая noreply identity из 24117ce, совпадает с origin/dev. Перед коммитами сверяем `git var GIT_AUTHOR_IDENT` и `git var GIT_COMMITTER_IDENT` с этим коммитом без вывода адреса, выполняем `git diff --cached --check`. Сохраняем этапы через `git push origin feature/phase-ii-b-refinement`.
- Зафиксированы [14 требований](PHASE_II_B_REFINEMENT.md). На неизменённом MVP с `export CHROMIUM_PATH=/usr/bin/chromium ASTRO_TELEMETRY_DISABLED=1` выполнены `npm ci && npm run typecheck && npm test && npm run build && npm run benchmark && npm run test:browser -- --workers=1`. Чистая установка, типы без диагностик, 17/17 Node, 6 файлов dist, 10 замеров, 20/20 Chromium за 31,7 с. Дополнительная проверка выявила смещение полей, фон Canvas и смену ID. Следом сохранить аудит до правок кода.

## 12.12.2026 · Phase II-B · Аудит до реализации

- Требования сохранены в origin как d04958b. Добавлен [аудит](PHASE_II_B_AUDIT.md) с восемью наблюдениями, проверками и решениями. `npm run preview -- --ignore-lock --host 127.0.0.1 --port 4372`, временные `node work/audit.mjs`, `node work/frequent.mjs`, `wc -c dist/_astro/* dist/index.html`, поиск системных диалогов и сетевых вызовов в src. Зафиксированы 61,53 px сдвига, альфа 255, потеря ID и 2921 мс на серию ввода. Проверены TSV и ограничения хранения.
- Изменять математику не требуется. Точка продолжения — пустая форма, названия, ID и диалоги, затем поля, Canvas, помощь, тесты и итоговый PR.

## 12.12.2026 · Phase II-B · Состояние и подтверждения

- Аудит сохранён как fed92f3. UX-001/002/003 и UI-001 в app, editor, Rows, Confirmation, project и импорте. Пустая форма отдельно от доменных defaults, первый незаполненный размер ждёт ввода или расчёта. Импорт заменяет единственную пустую стартовую строку. Возврат сохраняет ID, пока строка доступна для отмены. Нативный dialog заменил confirm.
- `npm run typecheck && npm run build && npm run test:browser -- interactions project smoke` с переменными базового прогона — типы чистые, dist проверен, 9/9. Обновлены ожидания старта и сброса, проверка полного удаления последней строки сохранена. Далее составные поля, производительность, вставка и ползунки.

## 12.12.2026 · Phase II-B · Поля и ввод

- Предыдущая точка 41979bf. UX-004/005, UI-002, FORM-001. Добавлены clipboard.ts, sliders.ts, слот paste и описание, общие контуры и subgrid, обе группы строк, ограничение частоты в editor/app с сохранением при pagehide. Валидация и визуальные шкалы используют один черновик. Ручная вставка сохранена.
- `npm run typecheck && npm test && npm run build` — без диагностик, 17/17 и dist. В `npm run test:browser -- interactions project layout smoke` 16/17, на 1920 px проверка старой ширины до кадра. Обновлены обе проверки полосок с теми же точными 50% и 75% через один requestAnimationFrame. Добавлены 390 px, валидация, фокус, буфер и проверки диапазонов. `npm run typecheck && npm run build && npm run test:browser -- fields layout` — 18/18. `npm run typecheck && npm run test:browser -- -g coalesce` — 1/1, на 500 строках один Worker при восстановлении, семь записей на шесть серий и уход. Следом исправить Canvas, затем справка и финальные замеры.

## 12.12.2026 · Phase II-B · Схема материала

- После 7567bd5 обновлены material.ts и tool.css. VIS-002/004. Подпись в разрыве линии, прозрачный контейнер без перехода. Проекция торцовок в верхнюю грань и окраска видимого торца при ненулевой правой торцовке. Отслеживание смены DPR.
- `npm run typecheck && npm run build`, затем `npm run typecheck && npm run test:browser -- material` — без диагностик, 3/3. Измерены пиксели и прозрачные зоны на 1280 и 360 px при DPR 1/1,5/2, сериях из 20 переключений темы с обычной настройкой движения. Следом HELP-001/002/003 и завершение манифеста.

## 12.12.2026 · Phase II-B · Обучение и манифест

- Canvas сохранён как c3065e8, [Check MVP](https://github.com/whil3true/linear_cut/actions/runs/48996621730) успешен по данным GitHub. HELP-001/002/003 и ASSET-001. Help и HelpButton, topics, help, sheet и importer. Четыре комбинации для пяти шагов рассчитываются при сборке, справка изолирована от черновика. Копируемый TSV соответствует порядку и флажку заголовка. В манифесте девять заглушек, графика не создавалась.
- `npm run typecheck && npm test && npm run build && npm run test:browser -- interactions smoke project` — без диагностик, 17/17 и 9/9. После просмотра снимков через временный `node work/help-look.mjs` сокращена подпись порядка колонок и уточнены подписи при 360 px. `npm run typecheck && npm test && npm run build && npm run test:browser -- help` — 19/19 и 4/4, включая axe, ручное копирование при отказе и проверку обоих порядков колонок. Следом полная регрессия, сравнительные замеры и актуализация документации.

## 12.12.2026 · Phase II-B · Объём, крайние случаи и регрессия

- Предыдущий этап 155eaa4, [Check MVP](https://github.com/whil3true/linear_cut/actions/runs/48997210685) успешен. После `PLAYWRIGHT_BROWSERS_PATH="$PWD/work/browsers" npx playwright install firefox webkit` и `npm run test:browser -- --browser=firefox --workers=1 -g "production path|keyboard inputs|proved impossibility|cancel and edit|denied storage|unknown project|first visit|visible numbers|every dimension|manual copy fallback|paired errors.*(360|1280)"` без CHROMIUM_PATH прошли 12/12. Для WebKit 27.2 не хватало библиотек. Через apt-get download и dpkg-deb --extract распакованы локальные библиотеки Debian 13 в work, загрузка проверена через ctypes.CDLL. Для WPE создана локальная привязка к ним в sys/lib. После проверки использован PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1, так как проверка Playwright смотрит системный кэш GLES. С тем же фильтром и --browser=webkit прошли 12/12. Система и CI не менялись.
- `npm run test:browser -- volume.spec.ts --workers=1` — 6/6, увеличилось время массового ввода. Через `node work/measure.mjs` сопоставлены длинные списки с content-visibility и без него. Выбрано отложенное отображение за пределами экрана. `node work/compare.mjs` сравнил пять чередующихся пар через Ctrl+V с сохранённой сборкой исходного dev, результаты в BENCHMARK. Скрипты диагностики и снимки не входят в Git.
- Исправлены дополнительные B09–B12 в редакторе и управлении фокусом. `npm run typecheck && npm test && npm run build && npm run test:browser -- --workers=1 -g 'warehouse preview|500 rows|synthetic sheet maximum'` — 20/20 и 4/4. `npm run typecheck && npm run build && npm run test:browser -- worker.spec` — 1/1, включая имитацию поздних сообщений и тайм-ауты.
- С переменными исходного прогона `npm ci && npm run typecheck && npm test && npm run build && npm run benchmark && npm run test:browser -- --workers=1 && BASE_PATH=/ npm run build && BASE_PATH=/ npm run test:browser -- smoke.spec.ts && npm run build` — 273 пакета, ноль диагностик, 20/20, 43/43 Chromium, 1/1 корневой smoke, оба пути по 6 файлов. В тест несовместимой версии дополнительно включён текст предупреждения и сохранность после замены примером. Следом повтор с двумя workers, выборочные Firefox и WebKit, документация и PR.

## 12.12.2026 · Phase II-B · Переход к ошибке в WebKit

- Предыдущая точка ec3ba6d, [Check MVP](https://github.com/whil3true/linear_cut/actions/runs/48998113113) успешен. С переменными Chromium выполнены `npm run typecheck && npm run test:browser` — без диагностик и 43/43 с двумя workers. С локальными браузерами выполнен `npm run test:browser -- --browser=firefox --workers=1 -g "production path|keyboard inputs|proved impossibility|cancel and edit|denied storage|unknown project|first visit|visible numbers|every dimension|manual copy fallback|paired errors.*(360|1280)|warehouse preview|reveal the final error"` — 14/14. С тем же фильтром и --browser=webkit прошли 13/14. В последней строке поле получает фокус без прокрутки страницы.
- Временный `node work/focus.mjs` воспроизвёл B13. Исправлен переход в editor.ts, усилена проверка видимости поля и ошибки в volume.spec.ts. `npm run typecheck && npm run build && npm run test:browser -- --browser=webkit --workers=1 -g "reveal the final error" --repeat-each=3` — без диагностик, проверена сборка, 3/3. `npm test` — 20/20. Следом завершить повторные браузерные прогоны, сверить документацию и открыть PR в dev.

## 12.12.2026 · Phase II-B · Итог перед PR

- Код сохранён в 7f55409, [Check MVP](https://github.com/whil3true/linear_cut/actions/runs/48998630546) успешен. `git fetch origin dev && git rev-parse origin/dev` и `git ls-remote origin refs/heads/dev refs/heads/feature/phase-ii-b-refinement` подтвердили прежнюю базу 52f00cf и сохранение исправления в удалённой ветке. Модель, решатель, verify, зависимости, графика и workflow без изменений.
- После B13 с переменными базового прогона `npm test && npm run test:browser -- --workers=1` — 20/20 Node, 43/43 Chromium, включая axe, PDF и большие списки. `node work/compare.mjs` — пять пар Ctrl+V с исходной сборкой. `BASE_PATH=/ npm run build && BASE_PATH=/ npm run test:browser -- smoke.spec.ts && npm run build` — 1/1 в корне, обе сборки проверены, возвращён путь /linear_cut/. Повтор команд WebKit и Firefox с фильтром из предыдущей записи — 14/14 на каждом. Программный многострочный ввод maximum и предпросмотр при Ctrl+V медленнее базы, подтверждение и правка длинного списка быстрее. Подробности и размер сборки в BENCHMARK.
- `node work/final-look.mjs` и `node work/help-look.mjs` — проверены геометрия на 5 ширинах в 2 темах, снимки полей, диалогов, инструкции и результатов. Переполнение 0, перекрытий нет. Скрипты диагностики, временные сборки, PDF и снимки не включены в Git. Проверки на физических устройствах, в системном Excel, с экранным диктором и бумажной печатью остаются рекомендациями.
- Обновлены README, PRODUCT_SPEC, UX_ARCHITECTURE, ART_DIRECTION, VALIDATION_LAUNCH, BENCHMARK и ссылки на покрытие в PHASE_II_B_REFINEMENT. Манифест и аудит обновлены на предыдущих этапах. Правила AGENTS соответствуют политике владельца. `python3 work/document_checks.py` — 57 локальных ссылок разрешаются, 14 пунктов отмечены, метрики 10 расчётов совпали, только текстовые изменения. `git diff --check origin/dev` без замечаний.
- Точка восстановления — HEAD feature/phase-ii-b-refinement. Следующий шаг после отправки документации — PR в dev, проверить Check MVP на итоговом SHA и передать владельцу для ревью. Слияние выполняет владелец, затем нужно проверить Dev Pages preview и сайт. Отдельно принять пакет PNG через asset_inbox. Прямой публикации, изменения main, dev и открытия индексации в этой работе нет.

## 12.12.2026 · Phase II-B · Обратная связь от CI в PR №11

- [PR №11](https://github.com/whil3true/linear_cut/pull/11) открыт в dev на deeef8f. [Проверка PR](https://github.com/whil3true/linear_cut/actions/runs/48999032149) прошла, но [проверка push](https://github.com/whil3true/linear_cut/actions/runs/48998973177) выявила переход к предыдущей теме помощи, 42/43. Анализ журнала и новый тест воспроизвели B14. При немедленном следующем действии обработчик close забирал фокус у нового поля, а при повторном входе в импорт мог удалить уже введённые данные до подтверждения. На исходной сборке `npm run test:browser -- --workers=1 -g "queued dialog close"` воспроизвёл оба эффекта.
- Исправлены help.ts, confirmation.ts и paste.ts, в help.spec.ts добавлена проверка без искусственных задержек. На Chromium `npm run typecheck && npm run build && npm run test:browser -- --workers=2 -g 'queued dialog close|help in dark|first visit' --repeat-each=3` — без диагностик, проверена сборка, 9/9. `npx prettier --check src/ui/confirmation.ts src/ui/help.ts src/ui/paste.ts tests/browser/help.spec.ts` без замечаний. `npm test` — 20/20. Для WebKit и Firefox выполнены предыдущие команды с добавленным в конец фильтра `|queued dialog close`, по 15/15.
- После исправления `npm run test:browser -- --workers=1` — 44/44. `BASE_PATH=/ npm run build && BASE_PATH=/ npm run test:browser -- smoke.spec.ts && npm run build` — 1/1 в корне, по шесть файлов в обеих сборках. `python3 work/final_compare.py` повторил пять пар Ctrl+V через локальные серверы и тот же compare.mjs. В BENCHMARK сохранены результаты всех трёх серий. Валидация, аудит и описание возврата фокуса актуализированы. `git diff --check origin/dev` и `python3 work/document_checks.py` без замечаний.
- Продолжение — проверить оба запуска Check MVP для исправленного HEAD в PR №11. До решения владельца сохранять ветку открытой без слияния и публикации. Сводка проверок GitHub Actions для итогового коммита доступна непосредственно в PR.

## 12.12.2026 · Phase II-B.1 · Основание

- `git fetch origin dev`, `git ls-remote origin refs/heads/dev refs/heads/feature/phase-ii-b1-polish`, `git status -sb`, `git log -3 --oneline` подтвердили чистую базу 5c951f6 после PR №11. `git switch --no-track -c feature/phase-ii-b1-polish origin/dev`. Прочитаны AGENTS, README, документация, связанные компоненты, тесты и workflow. До реализации записаны [шесть решений владельца](PHASE_II_B1_POLISH.md).
- Для этой копии выбрана прежняя noreply identity из 24117ce, сверенная с 29acc79. Перед каждой фиксацией сверяем `git var GIT_AUTHOR_IDENT` и `git var GIT_COMMITTER_IDENT` с 24117ce без вывода адреса и выполняем `git diff --cached --check`. Сохранение этапов через `git push origin feature/phase-ii-b1-polish`.
- Node 24.22.3, npm 11.19.1. `npm ci` установил 273 пакета. `ASTRO_TELEMETRY_DISABLED=1 npm run build` проверил шесть файлов, копия dist для сравнения вне Git. `npx playwright install --only-shell chromium firefox webkit` загрузил браузеры, WebKit требует локальных библиотек. `npm run test:browser -- --workers=1 -g "500 rows: coalesce"` на базе прошёл 1/1. Далее правки формы и визуализации, затем регрессия и PR.

## 12.12.2026 · Phase II-B.1 · Редакторы

- После 83d86e6 убраны sliders.ts, привязки и оформление ползунков. Сохранены пересчёт пропорций и проверки частых событий. Изменены editor, tool.css, слот вставки и манифест, сценарии fields, worker, volume. Единая красная граница ошибки, контрастный фокус действий, прозрачная цель и знак «↧» также для TSV.
- `npm run typecheck && npm run build && npm run test:browser -- fields worker -g 'paste|one inset|every dimension|warehouse preview|late replies|paired errors.*360'` — без диагностик, проверена статика, 7/7 Chromium. В том числе координаты 13 целей вставки в десяти сочетаниях ширины и темы, принудительные цвета и ввод с точностью 0,1 мм.
- WebKit 27.2 запущен через локальную копию Playwright в work/browsers. Отсутствующие библиотеки получены через `apt-get download` из подписанного Debian trixie и извлечены через `dpkg-deb -x` в work, в том числе в sys/lib MiniBrowser. Проверены зависимости через ldd и запуск страницы. Для этой среды используем `PLAYWRIGHT_BROWSERS_PATH="$PWD/work/browsers" PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1` только для WebKit, так как системный кэш не видит локальный libGLESv2. Для обычной установки подходит `npx playwright install --with-deps webkit`. Далее торцовки и переход на всплывающие ошибки.

## 12.12.2026 · Phase II-B.1 · Торцовка и обучение

- После 32a1536 изменены семантические токены в tool.css, отрисовка material, штриховка trim в map.css и образец в help.css. Три оттенка для обеих тем. Окно руководства в Help.astro, help.css и help.ts разделено на постоянные области и прокручиваемый центр. `node work/guide.mjs` (временный сценарий) на ширине 360 px показал прежние 459–577 px, теперь 592 px. При 1280 px было 423–544, теперь 560. Замер при высоте 1100 px, короткие экраны ограничены dvh.
- `npm run build && npm run test:browser -- material` — 4/4. После разделения окна `npm run build && node work/guide.mjs && npm run test:browser -- help` — 5/5. После настройки текстового масштаба `npm run typecheck && npm run build && npm run test:browser -- help material -g 'stable guide|trim'` — без диагностик, 6/6. Все четыре учебных набора, оба формата, смена ориентации, центральная прокрутка, 150% корневого шрифта, пиксели Canvas и карта. Далее FORM-005 и полная регрессия.

## 12.12.2026 · Phase II-B.1 · Ошибки полей и визуальная проверка

- База этапа d8b960e, [Check MVP](https://github.com/whil3true/linear_cut/actions/runs/49028333242) успешен. В Field, index, editor, fieldHint, paste, clipboard и tool.css оставлены связанные описания вне сетки. Один видимый текст у активного поля, Escape, переход при расчёте в порядке формы, учёт границ списка, диалога и visualViewport. Ошибки всего списка по-прежнему видны. app не повторяет одинаковый статус сохранения.
- `npm run typecheck && npm run build` без диагностик. `npm run test:browser -- -g 'missing or denied|paste is explicit|keyboard inputs|proved impossibility|late replies|first visit|TSV preview'` — 7/7. В новых тестах исправлены порядок замера пар и недостижимая начальная позиция прокрутки. Повтор `npm run test:browser -- -g 'validation bubble|first error|deferred row|import hint|paired errors|500 rows'` — 12/12. Проверены открытие и удаление строки в списке из 500, возврат к последней ошибке, импорт, повторное объявление, axe и геометрия.
- Первый выборочный прогон WebKit — 32/32, Firefox — 31/32. `ENGINE=firefox node work/diagnose.mjs` показал разницу 0,000015 px у смежных границ. Теперь тест учитывает округление до 0,001 px и проверяет также зазор текста. По снимкам `node work/look.mjs` обнаружен отсутствующий глиф ↧ в Chromium. Заменён на базовую стрелку с подчёркиванием, просмотрены поля с ней во всех трёх движках. `node work/guide-close.mjs` воспроизвёл видимый блок после закрытия, исправлен селектор открытого диалога. Повтор показал display none и нулевую высоту. Снимки и служебные скрипты вне Git.
- `npm run typecheck && npm run build && node work/guide-close.mjs && npm run test:browser -- -g 'paste stays|first error|stable guide|visual viewport|import hint|paired errors.*360'` — 7/7 Chromium. После проверки смены причины ошибки `npm run build && npm run test:browser -- --browser=firefox --workers=1 -g 'paste stays|first error|stable guide|visual viewport|import hint|dismissal lasts'` — 7/7. Далее чистая установка, регрессия, сравнительные измерения, спецификации и PR.

## 12.12.2026 · Phase II-B.1 · Перенос заголовка склада

- На 14b4028 прошли `npm ci && npm run typecheck && npm test && npm run build` (20/20), Prettier, `npm run test:browser` (56/56 Chromium) и `BASE_PATH=/ npm run build && BASE_PATH=/ npm run test:browser -- smoke.spec.ts && npm run build` (1/1). [Check MVP](https://github.com/whil3true/linear_cut/actions/runs/49029266720) сообщил 55/56. Строки склада и блоки ниже сместились на 1,5 px. В Firefox 33/34, тот же тест учитывал прокрутку скрытых полей без геометрии и дробные погрешности координат.
- `node work/stability.mjs` воспроизвёл переход высоты summary с 42 на 43,5 px при замене числа штук на «Есть ошибка». Изменены только высота строки заголовка склада и ширина непустого статуса в tool.css. В hints.spec.ts добавлены замеры самого заголовка, статуса, строк и действий до ошибки, при ошибке и после снятия на пяти ширинах. Скрытые элементы без прямоугольника учитываются как null. Координаты после прокрутки сравниваются до тысячной CSS px.
- `npx astro build --outDir work/stable`, `node work/stable.mjs` — без перепадов высоты при пяти шрифтах на ширинах 310–519 px. Временная копия конфигурации для этой сборки и порта 4362. `npx playwright test -c work/stable.config.ts --browser="$engine" -g 'first error' --workers=1` — 1/1 в каждом из chromium, firefox, webkit. Далее повтор общих проверок на исправленной версии и PR.

## 12.12.2026 · Phase II-B.1 · Escape до отрисовки подсказки

- На caf4c8e проверка координат склада прошла в [GitHub Actions](https://github.com/whil3true/linear_cut/actions/runs/49029708487). Локально 56/56 Chromium, 34/34 Firefox. В CI 55/56, в одном сценарии Escape поступил между созданием подсказки и расчётом её положения. В поле оставался фокус, но сообщение появлялось после нажатия.
- В hints.spec.ts отдельно проверены Escape при видимом сообщении и синхронное нажатие сразу при возврате фокуса. На прежней сборке `npx playwright test -c work/stable.config.ts --browser=chromium -g "dismissal lasts" --workers=1` воспроизвёл пропущенное событие. Обработчик в fieldHint.ts теперь завершает отложенное позиционирование при нажатии Escape. Видимая подсказка получает приоритет над закрытием диалога.
- `npx prettier --check src/ui/fieldHint.ts tests/browser/hints.spec.ts`, `npm run typecheck`, `npx astro build --outDir work/stable` без ошибок. В каждом из трёх движков `npx playwright test -c work/stable.config.ts --browser="$engine" -g 'dismissal lasts|import hint' --repeat-each=3 --workers=2` — 6/6. Далее повтор всех проверок на одной сборке, замеры, актуализация сводки и PR в dev.

## 12.12.2026 · Phase II-B.1 · Ошибка торцовки в свёрнутых параметрах

- На 816a3fd [Check MVP](https://github.com/whil3true/linear_cut/actions/runs/49030258779) успешен. Локально `npm ci && npm run typecheck && npm test && npm run build` — без диагностик и 20/20. `npm run test:browser` — 56/56 Chromium, проверка корня — 1/1. `node work/compare.mjs` сравнил семь пар с 5c951f6. `node work/acceptance.mjs` создал 80 снимков вне Git для визуальной проверки.
- Дополнительный сценарий `node work/collapsed.mjs` выявил смещение кнопки расчёта на 17 px при пропиле 3 → 6 мм и свёрнутой торцовке 5 мм на 360 и 390 px. На прежней сборке `npx playwright test -c work/stable.config.ts --browser=chromium --workers=1 -g 'closed trim summary'` воспроизвёл смещение на 17,39 CSS px. В index, tool.css и editor сводка теперь сохраняет естественную высоту текущих чисел при показе предупреждения. Ошибочные строки ввода в сводку не выводятся.
- `npx prettier --check src/ui/editor.ts src/styles/tool.css tests/browser/hints.spec.ts`, `npx astro build --outDir work/stable`, `node work/collapsed.mjs`, `node work/look-summary.mjs` — без смещения и перекрытия. `npx playwright test -c work/stable.config.ts --browser="$engine" -g 'closed trim summary' --workers=1` — 1/1 в Chromium, Firefox и WebKit, каждая проверка охватывает пять ширин в обеих темах. Далее обновить замеры, завершить регрессию и оформить PR.

## 12.12.2026 · Phase II-B.1 · Видимость поля в сценарии ручного ввода

- На 9ed8f52 прошли локальные Chromium 57/57, Firefox 35/35 и CI. В WebKit 34/35. После пяти изменений размера окна в сценарии first error метод fill записал значение в поле за его пределами. По журналу Playwright прокрутка составила 407 px, высота окна 720 px, верх поля 1127,016 px в документе. Подсказка была скрыта согласно требованию.
- Для ручного ввода в hints.spec.ts добавлены клик и проверка видимости поля. Автоматический переход при расчёте и скрытие при уходе за границу проверяются по-прежнему. Повтор с кликом в Firefox выявил погрешность высоты после прокрутки, 17,400009 и 17,399994 px. Теперь сравниваются обе вертикальные границы в координатах документа с точностью 0,001 CSS px, горизонтальная позиция и ширина. Код приложения не менялся.
- `npx prettier --check tests/browser/hints.spec.ts` и `npm run test:browser -- --browser="$engine" -g 'first error' --workers=2 --repeat-each=3` — без замечаний и 3/3 в каждом из Chromium, Firefox и WebKit. Далее повтор всей выборки WebKit, итоговая документация и PR.

## 12.12.2026 · Phase II-B.1 · Итог перед PR

- После 816a3fd выборочная серия Firefox прошла 34/34. На той же сборке WebKit прошёл 34 исходных сценария и воспроизвёл смещение в добавленной проверке свёрнутых параметров. На 9ed8f52 [Check MVP](https://github.com/whil3true/linear_cut/actions/runs/49030813450) успешен. Последующие изменения затрагивают только тесты и документацию.
- Для финального прогона `export ASTRO_TELEMETRY_DISABLED=1 LD_LIBRARY_PATH="$PWD/work/pkg/libs/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"`. `npm ci` — 273 пакета. `npm run typecheck && npm test` — 42 файла без диагностик и 20/20 тестов, закупка 605/605. `npx prettier --check src/ui/{clipboard,app,editor,paste,fieldHint,assets,material,help}.ts src/styles/{help,tool,map}.css tests/browser/{fields,help,hints,material,volume,worker}.spec.ts` без замечаний.
- `npm run build`, `node work/compare.mjs`, `cmp ../work/before/_astro/worker-*.js dist/_astro/worker-*.js` — 6 файлов, побайтное совпадение Worker, 93 885 байт клиента и 30 735 с gzip. [Методика и семь пар замеров](BENCHMARK.md) для 500 строк. Ввод до второго кадра 30,6 → 31,3 мс, удаление 77,6 → 54,1 мс, возврат 86,1 → 60,3 мс.
- `npm run test:browser` — 57/57 Chromium, включая axe, обе темы, пять ширин, 10 000 деталей и PDF на 84 страницах. `BASE_PATH=/ npm run build && BASE_PATH=/ npm run test:browser -- smoke.spec.ts && npm run build` — 1/1, восстановлен путь /linear_cut/. После уточнения сценария ручной правки повторены его проверки во всех трёх движках и вся выборка WebKit. Выборочно по 35/35 в Firefox и WebKit, для WebKit применены указанные выше локальные переменные. Команда для каждого движка приведена ниже.

```bash
npm run test:browser -- --browser="$engine" --workers=2 -g 'production path|keyboard inputs|proved impossibility|cancel and edit|denied storage|unknown project|first visit|visible numbers|every dimension|manual copy fallback|paired errors|warehouse preview|reveal the final error|queued dialog close|stable guide|trim|paste stays|missing or denied|validation bubble|first error|deferred row|import hint|coalesce|visual viewport|dismissal lasts|closed trim summary'
```

- Обновлены README, PRODUCT_SPEC, UX_ARCHITECTURE, ART_DIRECTION, VALIDATION_LAUNCH, BENCHMARK и ссылки на проверки в PHASE_II_B1_POLISH. Манифест уточнён ранее. `python3 work/verify-docs.py` — локальные ссылки в изменённых документах разрешаются, все шесть пунктов отмечены. `git diff --check origin/dev` без замечаний. `git diff --exit-code origin/dev -- .github src/domain src/solver src/io package*.json tests/solver.test.ts tests/oracle.ts` без разницы. Скрипты диагностики, временные сборки, PDF и скриншоты в Git не входят.
- `git fetch origin dev && git ls-remote origin refs/heads/dev refs/heads/feature/phase-ii-b1-polish` — база 5c951f6 сохранена. Точка восстановления — HEAD feature/phase-ii-b1-polish. Далее PR в dev, проверить оба запуска Check MVP на итоговом SHA, передать владельцу. Без слияния и публикации. Реальные устройства, системные диалоги, экранные дикторы, печать на бумаге и приёмка PNG остаются вне этого прогона.

## 13.12.2026 · Phase II-B.1 · Передача владельцу

- При возобновлении `git fetch origin dev feature/phase-ii-b1-polish` и `git ls-remote origin refs/heads/dev refs/heads/feature/phase-ii-b1-polish` подтвердили совпадение локальной и удалённой рабочих веток на 47dac41060fe0a992d78a6b909fd9f5ddc8d1403 и прежнюю базу 5c951f6. [Check MVP на контрольной точке](https://github.com/whil3true/linear_cut/actions/runs/49031452326) завершён успешно.
- Сверены сохранённые результаты, включая итоговые 35/35 WebKit после уточнения сценария. `git diff --exit-code 9ed8f52 -- src/ package.json package-lock.json` без разницы. Повторный запуск локальных серий не потребовался. В рабочей копии оставались итоговые правки восьми документов. `python3 work/verify-docs.py` подтвердил 61 локальную ссылку и шесть выполненных пунктов.
- Итоговая фиксация содержит только документацию. После `git push origin feature/phase-ii-b1-polish` проверить чистоту дерева, соответствие SHA и оба запуска Check MVP для PR в dev. Слияние и последующая проверка публикации остаются за владельцем.

## 14.12.2026 · Phase II-B.2 · Основание

- GitHub подтверждает слияние PR №12 в dev. `git fetch origin dev && git rev-parse origin/dev && git merge-base --is-ancestor 3324c9ddf580db32e5385aafffee43d760e60356 origin/dev` — чистая база на этом коммите. `git switch -c feature/phase-ii-b2-minimalist-layout --no-track origin/dev`. Прочитаны AGENTS, README, документация этапов, код, стили, тесты и workflow. [Согласованные критерии](PHASE_II_B2_REFINEMENT.md) зафиксированы до реализации.
- Локальная identity взята из 24117ce и совпадает с origin/dev. Перед каждой фиксацией сверять автора и коммитера через `git var GIT_AUTHOR_IDENT` и `git var GIT_COMMITTER_IDENT` без вывода адреса, выполнять `git diff --cached --check`. Сохранять через `git push -u origin feature/phase-ii-b2-minimalist-layout`. Для продолжения выполнить `git fetch origin feature/phase-ii-b2-minimalist-layout`, перейти на актуальную рабочую ветку и прочитать последнюю запись журнала.
- `npm ci` — 273 пакета. `export ASTRO_TELEMETRY_DISABLED=1 PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers`, `npm run build` — 6 файлов, проверка dist пройдена. `npx playwright install --only-shell chromium firefox webkit` — все три движка загружены, для WebKit нужны дополнительные библиотеки. Для локального сравнения `cp -R dist ../work/base/linear_cut`, `python3 -m http.server 4371 --bind 127.0.0.1 --directory ../work/base` и `node ../work/inspect.mjs` вне Git. В примере на 1440 px шапка 73 px, ввод 500×1136, результат 650×711, карта 602 px, DOM 501 элемент. Далее проверить прототип v3 до правок production.

## 14.12.2026 · Phase II-B.2 · Прототип перед реализацией

- На основе исходной версии и проверенного примера подготовлен автономный HTML/CSS и Canvas v3. `node ../work/inspect.mjs prototype`, `node ../work/check-prototype.mjs` — просмотрены снимки, прошли 18 сочетаний размера и темы, переключение выделения, имён и подробностей, очистка и пример. Вместо отсутствующего в системном шрифте символа в слоте знака выбрано текстовое «///». Проба sticky с отключением при превышении высоты показала скачок на 255 px, [решение и размеры](PHASE_II_B2_REFINEMENT.md).
- Firefox 162.0 и WebKit 27.2 открыли базовую сборку. Для WebKit зависимости Debian 13 получены локально через `apt-get -c apt.conf download libgtk-4-1 libgraphene-1.0-0 libharfbuzz-icu0 libmanette-0.2-0 libhyphen0 libgles2 libcairo-script-interpreter2 libhidapi-hidraw0 liblzo2-2` и `dpkg-deb -x` в ../work/pkg/libs. Обёртка WPE задаёт собственный путь библиотек, поэтому локальные .so подключены символьными ссылками в ../work/browsers/webkit-2405/minibrowser-wpe/lib. Проверена загрузка GLES через ctypes. Системный кэш ldconfig не содержит локальной GLES, для WebKit применён PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1. Зависимости приложения прежние.
- Далее упростить поля и удаление, перенести компоновку, исправить независимость торцовок и обновить регрессии. Production-код пока без изменений.

## 14.12.2026 · Phase II-B.2 · Поля и удаление

- CLIP-002, FORM-006, UX-009. Удалены clipboard.ts, кнопки, шаблон, подсказки вставки, слот и CSS. Для Excel сохранены копирование образца, обычная вставка, защита объёма, предпросмотр и подтверждение. В обоих списках количество с inputmode=numeric и «шт.». Удалены возврат строки и резерв ID в импорте. Скорректированы помощь, манифест и соответствующие тесты.
- `npm run build`, `node --test tests/{io,assets}.test.ts` — проверка dist, 6/6. `npm run test:browser -- fields project -g 'native paste|quantity fields|unobstructed|visible numbers|warehouse deletion|paired errors.*360|one inset'` — 6/7. Новый тест измерял зазор от конца элемента единицы, который включал правый padding. Зазор задан через margin. `npx tsc --noEmit` без ошибок. После пересборки `npm run test:browser -- -g 'unobstructed|Excel instructions|keyboard inputs'` — 3/3, включая семь ширин в обеих темах и четыре варианта копирования таблицы с Ctrl+V.
- Далее закрыть VIS-006, перенести макет v3 и проверить состояния выбора и доступность. Полная регрессия запланирована после компоновки.

## 14.12.2026 · Phase II-B.2 · Независимые торцы

- VIS-006. `npm run test:browser -- -g 'trim geometry'` на предыдущей сборке воспроизвёл потерю красных граней в конце при вводе 1/200 мм. Теперь material.ts отдельно проверяет стороны, при ошибке пропила сохраняет возможные размеры и предупреждает на Canvas и в доступном имени. Некорректная длина и превышение суммарной торцовки дают предупреждение без цветных интервалов.
- `npx prettier --write src/ui/material.ts tests/browser/material.spec.ts`, `npm run build && npm run test:browser -- material` — 5/5 Chromium. Проверены обе темы, пропорции, DPR 1/1,5/2, пустые, отрицательные и слишком малые торцы, защита от расчёта при ошибке и допустимый расчёт на длинном складе, когда для стандарта торцовки велики. Модель и решатель не менялись.
- Далее адаптивная композиция, шапка, состояния полей и карточек, затем полный локальный прогон, сравнение и документация.

## 14.12.2026 · Phase II-B.2 · Интерфейс и адаптивность

- LAYOUT-001, HEADER-001, STYLE-001, VIS-007. Перенесены размеры v3. Шапка и рабочая область выровнены. После ручного расчёта переход к результату учитывает фактическое расположение блоков. Введены поверхности полей и действий, одно состояние фокуса и фоновое выделение всей строки. Сохранены контуры проверки, технические схемы и таблицы. В манифесте указаны размеры и временные обозначения.
- `npm run build` и `node ../work/inspect.mjs new` с сервером `python3 -m http.server 4372 --bind 127.0.0.1 --directory ../work/new` (linear_cut → dist). Просмотр снимков показал перенос временного «ОК» и разницу высоты чисел в метриках. Исправлены оба случая. После пересборки `npm run test:browser -- -g 'one inset|paired errors.*360|unobstructed|validation bubble.*light|first error follows|stable guide.*light|responsive layout.*' --grep-invert '390px|768px|1920px|360px dark|1280px light'` — 8/8 Chromium.
- `npm run test:browser -- layout -g '1024px light|360px dark|1280px dark|short landscape.*light|named'` — новый сценарий на 500 строк и 21 страницу прошёл. В пяти остальных тестах исправлены измерения. Учитываются все семь видимых слотов с помощью, перенос проверяется по строкам текста, видимые координаты сравниваются в документе, отсутствие прямоугольника у скрытого описания учитывается отдельно. `npm run test:browser -- layout -g '1024px light|360px dark|1280px dark|short landscape.*light|named equal'` — 5/5.
- Далее общая проверка типов, unit, property, точного перебора, сборки и браузеров, визуальная матрица и ограниченные замеры относительно 3324c9d. При возобновлении без локальной базы собрать исходный коммит в отдельной копии.

## 14.12.2026 · Phase II-B.2 · Кроссбраузерная проверка

- На 398c475 после `export ASTRO_TELEMETRY_DISABLED=1 PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers LD_LIBRARY_PATH="/workspace/work/pkg/libs/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"` выполнены `npm run typecheck` (41 файл, 0 диагностик), `npm test` (20/20, включая property и точный перебор), `npm run build` (6 файлов) и `npm run test:browser` (67/67 Chromium, включая axe, 10 000 деталей и PDF 84 страницы). `node ../work/visual.mjs` — 168 снимков и проверка переполнения, просмотрены в том числе выбор, ошибки, окна импорта, подтверждения и обучения. Снимки и диагностические скрипты находятся вне репозитория.
- [Check MVP на 398c475](https://github.com/whil3true/linear_cut/actions/runs/49267250416) показал 65/67 Chromium. На 390 px «мм» в правой метрике переносилось в обеих темах. `node ../work/metrics.mjs before` воспроизвёл смещение на 11 px с DejaVu Sans. Числа выровнены относительно верхней границы карточек, кегль адаптируется к ширине. `npx astro build --outDir ../work/fixed/linear_cut`, `python3 -m http.server 4373 --bind 127.0.0.1 --directory ../work/fixed`, `node ../work/fixed-metrics.mjs after` — при семи ширинах и трёх настройках шрифта отклонение 0. Сохранена проверка точного равенства, добавлена проверка одной строки в примере.
- Первичная выборка ниже дала по 42/43 в Firefox и WebKit. Для WebKit применён `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1` с локальными библиотеками, как указано выше.

```bash
npm run test:browser -- --browser="$engine" --workers=2 -g 'production path|keyboard inputs|proved impossibility|cancel and edit|denied storage|unknown project|first visit|visible numbers|warehouse deletion|every dimension|manual copy fallback|paired errors|warehouse preview|reveal the final error|queued dialog close|stable guide|trim|plain quantity|unobstructed|validation bubble|first error|deferred row|import hint|coalesce|visual viewport|dismissal lasts|closed trim summary|short landscape|named equal|500 named|1024px light|1440px dark' --output="../work/$engine-results"
```

- Firefox. `node ../work/rects.mjs firefox` — после прокрутки измеренный отступ 7,99997…8,00002 px. Для строк сравниваются обе вертикальные границы в координатах документа и зазоры с точностью 0,001 CSS px. У нового теста шрифта шапка проверяется в видимой области после смены ширины. `npx playwright test -c ../work/fixed.config.ts --browser=firefox --workers=1 -g 'named equal|wide system font' --output=../work/fixed-firefox2` — 2/2 после проверки погрешности высот и координат в первой попытке.
- WebKit. Фокус в 25-й строке частично скрывался краем прокрутки списка. `node ../work/long-focus.mjs default 147.4 131.4`, `node ../work/direct-focus.mjs default 131.4`, `node ../work/focus-pad.mjs 30 48` — изменение оценки высоты не устраняло обрезку. Ограниченный отступ прокрутки длинного списка оставляет поле полностью видимым. Порог видимости в тесте остался 99%.
- После исправления метрик `BASE_PATH=/ npm run build && BASE_PATH=/ npm run test:browser -- smoke.spec.ts && npm run build` — корневой smoke 1/1, восстановлен /linear_cut/. После изменения отступа повторены `npm run build` и затронутые сценарии. Для Chromium к выражению добавлены `|360px|390px`.

```bash
npm run test:browser -- --browser="$engine" --workers=2 -g 'wide system font|500 named|named equal|short landscape|1024px light|1440px dark|reveal the final error|deferred row' --output="../work/final-$engine"
```

- На исправленной сборке прошли все 13/13 выбранных проверок Chromium и по 9/9 Firefox и WebKit. С учётом нового сценария шрифта, первичной серии и повторов затронутых тестов в каждом из двух дополнительных движков успешно проверены 44 разных сценария. Повторно просмотрены снимки Chromium на 360 и 390 px в обеих темах, 1024 px в светлой и 1440 px в тёмной. В примере значения на одной линии, фокус длинного списка виден целиком.
- Далее закончить ограниченное сравнение с базой, дополнить документацию, проверить ссылки и итоговый Check MVP. Для восстановления взять последнюю отправленную фиксацию feature/phase-ii-b2-minimalist-layout. Исходная база 3324c9d. Изменения публикации не требуются.

## 14.12.2026 · Phase II-B.2 · Готовность к приёмке

- [Check MVP на 4cf1d78](https://github.com/whil3true/linear_cut/actions/runs/49269284121) успешен, включая 68/68 Chromium и 1/1 smoke для корня. Локально `npm run typecheck` — 41 файл, 0 диагностик. `npx prettier --check $(git diff --name-only --diff-filter=AM origin/dev | grep -E '\.(css|ts|html)$')` — форматирование в порядке. `cmp ../work/base/linear_cut/_astro/worker-*.js dist/_astro/worker-*.js` — Worker совпал побайтно.
- `node ../work/compare.mjs` — клиент 93 885 → 91 166 байт, gzip 30 735 → 29 911. В максимальном проекте DOM 15 667 → 12 150. В пяти парах медиана до второго кадра после ввода осталась 33,2 мс, после удаления выросла с 67,8 до 74,1 мс. Методика, разброс и ограничения в BENCHMARK. Физические устройства, системные меню, экранные дикторы и печать на бумаге не проверялись.
- Обновлены README, PRODUCT_SPEC, UX_ARCHITECTURE, ART_DIRECTION, VALIDATION_LAUNCH, BENCHMARK и PHASE_II_B2_REFINEMENT. Манифест и описание прототипов обновлены в предыдущих фиксациях. `python3 ../work/verify-docs-b2.py` — 90 локальных ссылок в 10 документах, восемь выполненных задач и восемь будущих PNG. `git diff --check origin/dev` без замечаний. `git diff --exit-code origin/dev -- .github src/domain src/solver docs/SOLVER_SPEC.md src/io/{csv,storage}.ts tests/solver.test.ts tests/oracle.ts package*.json` без разницы. `git diff --numstat origin/dev` — 34 текстовых файла, без бинарных изменений.
- `git fetch origin dev && git ls-remote origin refs/heads/dev refs/heads/feature/phase-ii-b2-minimalist-layout` — dev на 3324c9d, рабочая ветка перед документацией на 4cf1d78. Итоговая фиксация содержит только документы. Если работа прервана, выполнить `git fetch origin dev feature/phase-ii-b2-minimalist-layout`, перейти на актуальную рабочую ветку и проверить наличие открытого PR из неё в dev. Если его нет, создать обычный PR. Сверить SHA, оба запуска Check MVP (push и pull_request) и передать владельцу. Повторять локальные серии без изменения кода не требуется. Только владелец выполняет слияние. Публикация и проверка живой версии после слияния в этот этап не входят.

## 14.12.2026 · Phase II-B.3 · База и критерии

- `git fetch origin dev:refs/remotes/origin/dev`, `git ls-remote origin refs/heads/dev refs/pull/13/head refs/heads/feature/phase-ii-b3-visual-consistency`, `git merge-base --is-ancestor 026c4347935c2c91217b59d76d4c7091204f06a8 origin/dev`. В dev коммит 106fb87 с PR №13. Чистая рабочая копия. Проверены AGENTS, README, действующие документы, приложение и тесты. `git switch --no-track -c feature/phase-ii-b3-visual-consistency origin/dev`.
- Для репозитория взята подтверждённая identity из 24117ce, сверенная с 026c434. Перед каждым коммитом проверить автора и коммитера через `git var GIT_AUTHOR_IDENT`, `git var GIT_COMMITTER_IDENT` без вывода адреса и выполнить `git diff --cached --check`. Сохранение через `git push -u origin feature/phase-ii-b3-visual-consistency`.
- `npm ci --no-audit --no-fund` и `ASTRO_TELEMETRY_DISABLED=1 npm run build` прошли. Копия базовой сборки вне Git в ../work/base. `npx playwright install --only-shell chromium firefox webkit` загрузил браузеры, для WebKit нужны системные библиотеки. [Критерии](PHASE_II_B3_REFINEMENT.md) зафиксированы. Далее редактор, обучение и состояния, затем отчёты, восстановление и регрессия.

## 14.12.2026 · Phase II-B.3 · Редактор и обучение

- Удалены загрузка демонстрации, её подтверждение и индикатор. Данные перенесены в scripts/demo.ts, браузерные тесты вводят их через TSV. Очистка, защита неизвестной версии и пустой старт сохранены. Переключатели имён скрываются у пустых списков. Необязательные флаги showNames в черновике v1 не попадают в Project и не сбрасывают рабочую карту.
- Добавлены радиокарточки, сводка, единые раскрывающиеся области, стрелка порядка колонок, светлые поверхности и состояния управления. Два варианта помощи строятся в Astro через parse и solve. Сборка проверяет отсутствие новых заготовок, класс и длину остатка и нетронутый материал.
- `npx tsc --noEmit && npm run build` успешно. `npm run test:browser -- -g 'priority cards|first visit|reusable contextual topics|unobstructed controls|late replies|keyboard inputs|unknown project|closed trim summary' --output=../work/editor` — 9/9 Chromium, включая axe. Дальше карта и отчёты, замена оставшихся пользовательских обозначений, VIS-008 и общая проверка.
- Среда тестов Linux. Библиотеки для WebKit извлечены локально в ../work/pkg/libs через apt-get download и dpkg-deb -x (libgtk-4-1, libgraphene-1.0-0, libharfbuzz-icu0, libmanette-0.2-0, libhyphen0, libgles2, libcairo-script-interpreter2, libhidapi-hidraw0). Обёртка MiniBrowser переопределяет путь библиотек. Для локальной копии webkit-2405 созданы ссылки на них в minibrowser-wpe/lib. Проверен запуск всех трёх движков. В этой среде команды используют `export ASTRO_TELEMETRY_DISABLED=1 PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers LD_LIBRARY_PATH=/workspace/work/pkg/libs/usr/lib/x86_64-linux-gnu PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1`. Проектные зависимости не изменены.

## 14.12.2026 · Phase II-B.3 · Карта и отчёты

- Единая нумерация по редактору в io/labels.ts. Фиксированная область выбора, плашки и центрированные метрики без пустых слотов. Экранные и печатные таблицы используют общий ui/report.ts. [Порядок CSV и миграция](UX_ARCHITECTURE.md) описывают числовые поля, номера, пустой лимит и формулы.
- `npx tsc --noEmit`, `node --test tests/io.test.ts` (сначала 5/5, после нового случая 6/6), `npm run build` успешно. `npm run test:browser -- -g 'clipboard TSV|360px light|1280px dark|wide system font|synthetic sheet demo|named equal' --output=../work/report` — 5/6. В PDF было «Ширина пропила», тест искал отдельное «Пропил». Уточнено пояснение о каждом резе. После просмотра страниц через `pdftoppm -scale-to 950 -png` исправлены ширины колонок и перенос подписи примера на второй лист.
- `npm run build`, `npm run test:browser -- -g 'clipboard TSV|long A4|synthetic sheet demo' --output=../work/paper` — 3/3. `pdfinfo`, `pdftotext -layout`, `pdftoppm -f 1 -l 1 -scale-to 930 -png -singlefile` на контрольных PDF. Пример и проект со складом помещаются каждый на одном листе, у длинной таблицы 154 координаты на пяти листах с повтором заголовков.
- [Check MVP на 6d766f7](https://github.com/whil3true/linear_cut/actions/runs/49337389955) показал контраст ссылки копирования при наведении 4,23. Усилен тёмный янтарный светлой темы до #764900. `npm run build` и `npm run test:browser -- -g 'Excel instructions' --output=../work/contrast` — 1/1. Далее восстановление схемы, проверки геометрии, итоговый прогон и документация.

## 14.12.2026 · Phase II-B.3 · Возврат на страницу и состояния

- [Check MVP на 1c0fceb](https://github.com/whil3true/linear_cut/actions/runs/49338754302) прошёл. В material.ts объединены события восстановления в один кадр. Карта состоит из HTML, независимо от Canvas. Сохранены текущие значения, независимые торцы и текстовое описание при недоступности рисования.
- `npm run test:browser -- -g 'resume coalesces|density and container|stable selection|ten immediate theme' --output=../work/states` — 4/5. В `node ../work/density.mjs` смена только DPR через CDP меняла значение без событий разрешения, окна и размера элемента. Переподписка при реальном изменении плотности во время отрисовки, проверка после pageshow и при изменении окна с прежней шириной холста. Опроса нет. `npm run build && npm run test:browser -- -g 'density and container|metrics center|resume coalesces' --output=../work/states2` — 3/3.
- `python3 ../work/serve.py` на loopback, `node ../work/visual.mjs` — просмотр компонентов обеих тем и сравнение цветов. Для янтарных ссылок на тёмном фоне наведения коэффициент 4,17. Для ссылок, удаления и общей помощи выбрана подложка действия с более высоким контрастом.
- `node ../work/lifecycle.mjs`, `node ../work/lifecycle-real.mjs`, `node ../work/lifecycle-full.mjs`, `node ../work/lifecycle-pipe.mjs` выявили ограничения headless и эмуляции фокуса. В `node ../work/lifecycle-check.mjs` системный Chromium, принудительная очистка Canvas, 5 с заморозки через CDP с эмуляцией возврата фокуса и отдельный возврат из истории с pageshow.persisted. В обоих случаях восстановился пиксель правого торца в тёмной теме, выбор и карта остались, один Worker. После ошибки слева карта скрыта, правый торец восстановился. Потеря контекста проверена синтетическими событиями. Самопроизвольное исчезновение и его причина не подтверждены. Нужен телефон владельца.
- Первичная выборка ниже для engine=firefox и engine=webkit дала по 32/34. В Firefox после клика с программным фокусом не было клавиатурного индикатора. Исправлен сценарий навигации через Tab и Shift+Tab. `node ../work/checkwebkit.mjs` показал, что WebKit после стрелки фокусировал radio без :focus-visible, а поле №500 после вложенной прокрутки выходило за экран на 12 px. Карточка показывает фокус radio. В длинном списке после первого кадра однократно перепроверяются фактические границы активного поля. Порог 99% оставлен. Повтор пяти затронутых тестов дал 5/5 в обоих движках, всего пройдены все 34 разных сценария в каждом.

```bash
npm run test:browser -- --browser="$engine" -g 'priority cards|first visit|visible numbers|warehouse deletion|late replies|production path|keyboard inputs|proved impossibility|cancel and edit|denied storage|unknown project|reusable contextual topics|stable guide|manual copy fallback|trim geometry|transparent label|resume coalesces|stable selection|ten immediate theme|metrics center|short landscape|named equal|500 named|1024px light|1440px dark|unobstructed|closed trim summary|reveal the final error' --output=../work/"$engine"
npm run build
npm run test:browser -- --browser="$engine" -g 'stable selection|priority cards|reveal the final error|ten immediate theme' --output=../work/"$engine"-fix
```

- `npm run typecheck` — 44 файла без диагностик, `npm test` — 21/21, включая property и точный перебор. Далее собрать результаты итоговой сборки и Chromium, сверить PDF и размер, завершить документацию и PR в dev. Служебные скрипты, трассы, снимки и PDF остались вне Git.

## 14.12.2026 · Phase II-B.3 · Итоговая проверка и передача

- На коде 07c96a5 после проверки типов и 21/21 Node прошли `npm run build` (6 файлов) и `npm run test:browser -- --output=../work/chromium` (76/76, включая 25 проверок axe и весь объём экспорта). [Check MVP на 07c96a5](https://github.com/whil3true/linear_cut/actions/runs/49340553964) прошёл, включая smoke по корневому пути. Повторять всю серию локально для документации не требуется.
- `node ../work/inspection.mjs` — просмотр уже полученных снимков по семи ширинам в двух темах, сравнение исходной и новой палитры на 1280 px. Отношение яркостей текста общей помощи и фона при наведении в тёмной теме стало 6,36. `node ../work/controls.mjs` — серия переключений темы при активной ошибке и в руководстве, проверка цветов и пикселей, выбор по краю карточки и длинное имя на 360 px. `pdftotext -layout ../work/longnames.pdf -` показал перенос полного имени.
- `node ../work/lifecycle-long.mjs` — заморозка через CDP на 120 секунд без предварительной очистки и отдельный возврат из bfcache с очисткой. Оба сохранили выбранную деталь, тёмную тему и торцовку, один запуск Worker. Проверка на физическом смартфоне остаётся за владельцем.
- `pdfinfo ../work/chromium/*/maximum.pdf`, `pdftotext -layout ../work/chromium/*/maximum.pdf ../work/maximum.txt`, `python3 ../work/check-pages.py` с pdftotext -bbox и -layout. На всех семи отчётах текст в пределах страницы, пустых листов нет, подпись один раз в конце. На 78 страницах maximum все 500 диапазонов по 20 заготовок в порядке плана и в схемах, и в таблицах. `pdftoppm -f 40 -l 40 -scale-to 900 -gray -png -singlefile ../work/chromium/*/maximum.pdf ../work/check-mid` и аналогично страница 78, страница 2 sequence.pdf. Просмотрены продолжение таблицы, середина и конец документа.
- `node ../work/size.mjs` — 91 166 → 99 747 байт, gzip 29 911 → 31 931. `cmp ../work/base/_astro/worker-*.js dist/_astro/worker-*.js` — совпадение. `npx prettier --check $(git diff --name-only --diff-filter=AM origin/dev | grep -E '\.(css|ts)$')` — без замечаний. `git diff --exit-code origin/dev -- src/solver src/domain/parse.ts docs/SOLVER_SPEC.md tests/oracle.ts .github package*.json` — без различий. Из доменного файла вынесена тестовая ведомость, изменены только видимые названия двух режимов.
- Обновлены README, PRODUCT_SPEC, UX_ARCHITECTURE, ART_DIRECTION, ASSET_MANIFEST, BENCHMARK, VALIDATION_LAUNCH и PHASE_II_B3_REFINEMENT. `node --test tests/assets.test.ts` — 1/1. `python3 ../work/check-b3.py` — 9 документов, 96 локальных ссылок, 19 задач, два будущих требования, 8 PNG в манифесте и 15 стандартов. `git diff --check origin/dev` и `git diff --numstat origin/dev` — 43 текстовых файла, без бинарных изменений. `git fetch origin dev && git ls-remote origin refs/heads/dev refs/heads/feature/phase-ii-b3-visual-consistency` — база 106fb87 и 07c96a5 перед документами.
- Последний коммит только с документацией. При возобновлении выполнить `git fetch origin dev feature/phase-ii-b3-visual-consistency`, сверить ветку, HEAD и `gh pr list --head feature/phase-ii-b3-visual-consistency --base dev --state open`. Если PR отсутствует, создать обычный PR в dev. Сверить Check MVP для push и pull_request на итоговом SHA, передать владельцу. Условия и ограничения проверки на устройстве приведены в VALIDATION_LAUNCH. Слияние выполняет владелец, затем срабатывает действующая публикация из dev. Релиз, индексация и заказ растровых ресурсов остаются отдельными этапами.
