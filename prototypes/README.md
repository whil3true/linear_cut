# Liner Cut · прототипы

## Phase II-B.2

Откройте [liner-cut-ux-v3.html](liner-cut-ux-v3.html) локально. Этот автономный HTML/CSS-прототип с Canvas показывает компоновку на проверенном примере из dev. Измените ширину и высоту окна, переключите тему, разверните параметры, склад или подробности, покажите названия и выберите сегмент либо позицию легенды. Повторный выбор снимает выделение. «Очистить проект» и «Загрузить пример» переключают состояния. Кнопка расчёта ведёт к готовой карте примера.

Числа, добавление строк, Excel и экспорт показаны для оценки компоновки. Расчёт, валидацию и хранение выполняет приложение. Прототип не читает данные пользователя и не включается в dist. Решения по размерам и прокрутке записаны в [II-B.2](../docs/PHASE_II_B2_REFINEMENT.md).

## UX v2 reference

`liner-cut-ux-v2.html` is the reviewed standalone HTML design prototype (Graphite & Amber, light/dark, responsive). Open locally in a browser. It is a visual and interaction reference only: its demo calculation is simplified and does not fully account for warehouse stock. Do not reuse the demo solver as production logic. The approved requirements in `docs/ART_DIRECTION.md` and the separately approved mathematical model take precedence. Keep this directory outside the production build and deployment. PNG screenshots are intentionally kept outside the repository. Do not deploy or index the prototype.

Production graphic policy: follow `docs/ASSET_PIPELINE.md`; historical prototype is unchanged, and any SVG/vector elements must not be copied into production. Dynamic diagrams may use HTML/CSS or raster Canvas.
