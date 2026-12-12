# ART DIRECTION — v0.2-draft
Date: 2026-12-12. Scope: Liner Cut / MicroTools M02.

## Owner-approved requirements (2026-12-12)
- Professional, modern, responsive interface; understandable on first use even to people unfamiliar with cutting optimization. No assumption of technical expertise in the UI.
- Both light and dark themes with equal functional completeness.
- Home page opens directly to the working tool, without a landing-page gate, login, or onboarding barrier.
- All functionality free; no feature locks, paid exports, subscriptions, or registration. Advertising is a possible separate monetization layer and must not obstruct work.
- Temporary displayed name: **Liner Cut** (owner's spelling). Earlier documentation uses Linear Cut; repository stays linear_cut. Neither is an approved permanent brand. Research SEO and naming before public indexed release; do not rename repository or change URLs automatically.
- Prior design principles retained: consistent radii, balanced padding, alignment, visual centering, high numerical readability, no unnecessary decorative clutter.

## Proposed UX implementation (not yet final visual approval)
- Page H1: «Калькулятор линейного раскроя» (working descriptive heading; validate SEO). Compact header with temporary brand, theme switch, help link; no oversized hero.
- Main journey: 1. Заготовки → 2. Детали → 3. Рассчитать → 4. Карта раскроя / экспорт. Desktop two columns, left input right result; mobile stacked in task order, no horizontal page overflow. Large touch targets, responsive table becomes editable rows/cards when needed.
- Defaults and example: clearly distinguish sample from user data; button «Загрузить пример»; empty state explains next step. No surprise auto-loading example over a saved project.
- Simple labels, units in each length field; distinguish length of a part from total quantity. Explain «пропил», «торцовка», «полезный остаток» in plain Russian, with optional expandable tips. Standard settings visible, less common options grouped without hiding errors or critical assumptions. No mandatory tutorial.
- Result summary: «Нужно купить», «Со склада», «Готовых деталей», «Использование», «Отходы», «Полезные остатки». Distinguish units, avoid conflating leftover and waste. Cuts clearly labeled; legend and text table accompany color-coded proportional bars. Errors near inputs with actionable guidance; do not present incomplete or invalid plan as successful. A stale result must be marked after changing inputs.
- Copy/paste Excel preview and correction, undo or confirmation for destructive reset, CSV and print/PDF clearly discoverable, locally saved project with restore/reset behavior. Optional settings collapsed only if defaults remain visible and understandable. Calculation assumptions visible near results.
- System theme default, manual toggle persisted locally; both themes readable, keyboard navigation, visible focus, contrast at least WCAG AA for normal text where applicable, no color-only status encoding. Prefer system font, tabular numerals, reduced-motion support. Print uses readable light palette independent of current theme.
- Keep SEO explanations, FAQ and supporting content after the tool, not between task steps. Reserve future ad space outside primary work area; do not add advertising scripts at this stage.

## Visual directions for owner selection (proposals)
A — Nordic Technical: light cool gray canvas, white panels, navy/slate text, teal accent; dark companion graphite-blue surfaces with mint/teal accent. Quiet, clear, professional. Suggested default.
B — Precision Workshop: neutral white/graphite, strong blue primary actions, restrained amber for warnings and cut/waste indicators. More technical feel.
C — Modern Utility: warm-neutral surfaces, charcoal typography, muted green accent, soft low-contrast borders. Approachable to home users.
All directions use identical task flow; colors are provisional, not approved tokens. Avoid skeuomorphic machinery, heavy shadows, neon or tiny dense controls. Final mockup/palette selection and accessibility verification are still pending.

## Naming / SEO gate
Before indexed launch, evaluate Russian query intent and variants (линейный раскрой, калькулятор раскроя трубы, раскрой профиля онлайн, оптимизатор раскроя), search-result overlap, competitor names, spelling/pronunciation, brand collisions/trademark risk and available domains if relevant. Separate descriptive H1/title from brand; no keyword stuffing. A descriptive name is a candidate, not an automatic winner. Record evidence with dates and sources. Owner approves final name and canonical URL before indexing; keep zero-cost hosting strategy, no domain purchase without approval.

## Acceptance checks (proposed)
- At widths 360, 768, 1280 and 1920 CSS px, primary actions and result remain usable; no page-level horizontal scroll; tables and diagrams have explicit responsive treatment. Test actual target devices as available.
- First-time test without explanation: user can enter stock, enter details, compute and identify the amount to buy and remaining material. Aim >=4/5 successful test participants if available; synthetic checks are not user research.
- Theme parity, keyboard access, focus, numeric readability, print/CSV discoverability, error recovery and no paywalls.
- No production code, analytics, ads, naming research or rendered prototype completed by this document. Solver last-cut convention remains a separate approval item; do not infer acceptance from these UI requirements.
