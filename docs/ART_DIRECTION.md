# ART DIRECTION — v0.3-draft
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

Use dark text on amber action backgrounds in both themes. Do not use light amber as small text on white; use an accessible darker variant for links/focus as needed. Subtle borders are decorative only unless they meet required control contrast. Distinguish cut sections, waste and usable remainder with labels/patterns as well as color. Test contrast and interactive states separately. Avoid excessive amber, gradients, heavy shadows, neon and ornamental machinery. The palette direction is approved; full desktop/mobile layout and final state-specific tokens are not yet approved.

## MicroTools design principle — owner-approved
Reuse technology, not appearance. Share tested infrastructure, project templates, deployment, accessibility and SEO conventions, pure computation, reusable UI behavior, storage and export where applicable. Keep theme tokens, typography, visual identity, layout and presentation customizable per product and its audience. Do not force identical palettes or design across unrelated sites. Extract common components only after demonstrated reuse; no speculative universal framework. Independent builds must remain portable.

## Decision history
Earlier Nordic Technical, Precision Workshop and Modern Utility were proposals, not approved designs. Revised alternatives Industrial Blue and Titanium Violet were considered; Graphite & Amber was selected instead.

## Naming / SEO gate
Before indexed launch, evaluate Russian query intent and variants (линейный раскрой, калькулятор раскроя трубы, раскрой профиля онлайн, оптимизатор раскроя), search-result overlap, competitor names, spelling/pronunciation, brand collisions/trademark risk and available domains if relevant. Separate descriptive H1/title from brand; no keyword stuffing. A descriptive name is a candidate, not an automatic winner. Record evidence with dates and sources. Owner approves final name and canonical URL before indexing; keep zero-cost hosting strategy, no domain purchase without approval.

## Acceptance checks (proposed)
- At widths 360, 768, 1280 and 1920 CSS px, primary actions and result remain usable; no page-level horizontal scroll; tables and diagrams have explicit responsive treatment. Test actual target devices as available.
- First-time test without explanation: user can enter stock, enter details, compute and identify the amount to buy and remaining material. Aim >=4/5 successful test participants if available; synthetic checks are not user research.
- Theme parity, keyboard access, focus, numeric readability, print/CSV discoverability, error recovery and no paywalls.
- No production code, analytics, ads, naming research or rendered prototype completed by this document. Solver last-cut convention remains a separate approval item; do not infer acceptance from these UI requirements.
