# Instructions for coding agents

Read README.md and docs/*.md, then inspect current branch and working tree. These files are draft requirements; stop before changing key product decisions or publishing. Do not copy private research documents or credentials to a public repo.

Work in small reviewable stages on feature branches targeting dev. Before commit verify git identity matches repository owner's approved identity; never invent or expose an email. Keep lockfile and tests. Record exact commands, results, open issues and resume point in docs/PROGRESS.md at every meaningful checkpoint. Preserve prior history; never claim an unexecuted check passed. No purchases, backend, registration, analytics credentials, ads or production publish without explicit owner approval. Do not add binary design mockups unless requested. Avoid scope creep; no universal framework yet.

First task after owner approves requirements: implement pure TypeScript domain model, parser, solver and independent verifier with tests from SOLVER_SPEC. Document any proposed model change before implementation. UI stage follows separate review and visual concept approval. Do not automatically merge PRs.

Read docs/ART_DIRECTION.md for owner-approved UX constraints; do not treat proposed palettes or naming as approved. Do not start production UI until visual concept review.

Follow approved UX Concept v2 in docs/ART_DIRECTION.md: visual-first, progressive disclosure, interactive proportional previews, verified cutting-map data, precise input and accessible alternatives. Do not copy inconsistent numbers from generated mockups; use the documented reference example and solver tests. Final mockup review and solver convention approval remain separate gates.

Follow docs/ASSET_PIPELINE.md: raster-only production graphics, named placeholders and text manifest during UI work; owner uploads raster assets manually to asset_inbox/ after Work delivers ZIP. Integrate in a separate PR only on request. Do not read raw binary/base64 into agent context. HTML/CSS and raster Canvas dynamic diagrams are allowed. Historical prototype is a visual reference only; do not copy any SVG into production.
