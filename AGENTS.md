# Instructions for coding agents

Read README.md and docs/*.md, then inspect current branch and working tree. The MVP product, mathematical model and visual reference were approved by the owner on 2026-12-12. Respect the approved decisions; stop before changing key product decisions or publishing. Do not copy private research documents or credentials to a public repo.

Work in small reviewable stages on feature branches targeting dev. Before commit verify git identity matches repository owner's approved identity; never invent or expose an email. Keep lockfile and tests. Record exact commands, results, open issues and resume point in docs/PROGRESS.md at every meaningful checkpoint. Preserve prior history; never claim an unexecuted check passed. No purchases, backend, registration, analytics credentials, ads or production publish without explicit owner approval. Do not add binary design mockups unless requested. Avoid scope creep; no universal framework yet.

First implementation task after this documentation PR is merged and owner explicitly starts Codex: implement pure TypeScript domain model, parser, solver and independent verifier with tests from SOLVER_SPEC. Document any proposed model change before implementation. UI stage follows separate review of the solver PR; the visual reference is approved. Do not automatically merge PRs.

Read docs/ART_DIRECTION.md for owner-approved UX constraints; do not treat proposed palettes or naming as approved. Do not start production UI until the solver PR is reviewed and the owner starts the UI stage.

Follow approved UX Concept v2 in docs/ART_DIRECTION.md: visual-first, progressive disclosure, interactive proportional previews, verified cutting-map data, precise input and accessible alternatives. Do not copy inconsistent numbers from generated mockups; use the documented reference example and solver tests. The reviewed HTML prototype and solver conventions are approved; actual implementation checks remain pending.

Follow docs/ASSET_PIPELINE.md: raster-only production graphics, named placeholders and text manifest during UI work; owner uploads raster assets manually to asset_inbox/ after Work delivers ZIP. Integrate in a separate PR only on request. Do not read raw binary/base64 into agent context. HTML/CSS and raster Canvas dynamic diagrams are allowed. Historical prototype is a visual reference only; do not copy any SVG into production.
