---
name: filamizer-design
description: Review, prototype, or iterate on Filamizer appearance UX and its effects on host Filament panels, including reading Design Lab feedback and validating versioned prototypes.
---

# Filamizer design

Treat Filamizer as a customization plugin for reusable Filament panels. Review the current source and guard behavior before relying on a mock. Keep Lab work in `design-lab/`. Obtain explicit approval before planning an approved production direction and before changing the shipped package, public API, migrations or persistence behavior. Preserve unrelated work and the package’s release boundary.

## Starting context

- Read `../../PROGRESS.md`, `../../DECISIONS.md`, `../../DESIGN_PRINCIPLES.md` and `../../DESIGN_SYSTEM.md` from this skill folder. Use `../../PROJECT_AUDIT.md` and `../../FILAMENT_COMPATIBILITY.md` for implementation entry points and source anchors.
- Check `../../feedback/annotations.json` for unresolved entries and history. Read generated `../../feedback/FEEDBACK.md` to scan comments. Use the context’s source, concept, screen, version and semantic target before using a selector. Keep original annotation context when adding an alias.
- Use the registered versions and snapshots in `../../versions/`. Group related comments, distinguish system-level changes from screen-local changes and flag conflicting requests for a decision when they affect the outcome. Implement under a new version ID. Preserve the previous reviewable design and link changes to annotation IDs in the changelog. Mark implemented feedback `awaiting review`; use resolved only after reviewer approval.

## Acceptance checks

Make the selected scope, mode, draft and save effect clear. Keep Lab chrome legible during extreme panel edits. Use native Filament conventions, support long host labels and realistic resource states, and check an independent recovery path. Test both modes, RTL/LTR, keyboard and focus, small windows, reduced motion and visible consequences on the whole panel. Distinguish solid contrast checks from composited/accessibility results. Run browser verification and inspect screenshots, then document what the checks covered and where host evidence remains pending.

Write technical documentation in English and communicate design recommendations and questions in Egyptian Arabic. Clearly label simulations, heuristic scores and measured evidence.
