# Decision log

| Decision | Reason and follow-up |
| --- | --- |
| Use a dependency-free prototype runtime plus a small Node loopback review server. | The three concepts can reuse the same genuine fixture interactions, and feedback can reach the workspace using a fixed API. Playwright and axe are development-only dependencies. |
| Include a native Filament reference on a second local port. | It renders the actual editor and real resources with the installed dependencies and an isolated database. Use it to check whether an interaction or CSS effect maps to the host framework. |
| Keep annotation mode local and capture stable semantic IDs. | This handles DOM rearrangements and preserves provenance. Save original `concept`, `version`, `screen`, token and geometry context; remap using explicit aliases and mark unavailable targets as such. |
| Use scope-specific drafts and profiles. | A shared apply and a user override are separate actions. Profiles capture light/dark and typography. Baseline's duplicate-name update is intentionally made explicit in prototypes. |
| Use fixed editor styling alongside configurable panel styling. | Extreme choices can be tested in context and still leave a recovery path. Safe panel focus and button ink derivation use solid pair checks. |
| Expose three genuinely different workflows. | Desk offers high familiarity, Studio offers rapid preview and Guide offers structured review. Preserve their differences while using identical fixture data and token semantics. |
| Promote Studio v2 for comparison. | Put the canvas first visually, show category destinations without opening a selector, add mobile jump links and preserve v1 plus an explicit primary-color remapping case. This is an internal iteration for design QA. |
| Review before production packaging. | Lab-local Git archive attributes cover Lab files. Verify the actual release artifact and approve any Composer archive manifest change at the production gate. |

Production implementation is pending explicit direction and package approval. The impact map and rollback plan will follow the approved design.
