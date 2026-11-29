# Skills, tooling and source review

Checked the repository hierarchy and the Codex global instruction paths. No additional `AGENTS.md` or override was present on the checked paths. Reviewed the local catalog, browser availability, desktop CUA entry point and exposed connector tools. The repository provides Filament, Laravel and Livewire sources, plus PHPUnit and Testbench; the installed design catalog supplied the skill guidance below. The native comparison runs locally, so Sites hosting is unnecessary.

| Tool or skill | Applied guidance |
| --- | --- |
| `frontend-design-codex` | Purposeful hierarchy, separate system tokens, CSS-native visuals, restrained effects and browser screenshots. Actual panel surface and component states provide visual material. |
| `be-claude` | Read starter and comparison references. Adapted vanilla state and delegated events, translations and device widths, comparison, validation, functional overlays, toasts and undo. The brief’s workspace-backed feedback and shared scenarios use ES modules plus a loopback server in place of standalone HTML files. |
| `playwright` | Verified the real running UI and kept reusable tests and screenshots under the Design Lab. Used the pinned JavaScript API for browser matrices, AXE reports and file-level assertions. |
| `skill-creator` | Authored a small reusable project skill with references to the lab’s decisions and workflow. |
| Local primary sources | Read installed Filament v5, Laravel, Livewire and component templates plus official Filament styling and render hook docs. Applied WCAG 2.2 contrast/reflow/focus checks and a reduced-motion test. |

| External project | Review and adoption decision |
| --- | --- |
| [Anthropic frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Reviewed original skill and skill-specific [license](https://github.com/anthropics/skills/blob/main/skills/frontend-design/LICENSE.txt). The checked skill has source-available terms, so reuse the already-installed Codex adaptation. Its Markdown guidance is compatible at the method level and needs no installer. Repository active in November 2026. |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | MIT repo, active in November 2026. README provides a CLI capable of placing agent instructions into target projects and searchable datasets with Python tooling. Its typography and a11y checklists can prompt critique. Generic design recommendations and unattended workspace writes add little for a Filament-specific lab. No CLI executed. |
| [Impeccable](https://github.com/pbakaus/impeccable) | Apache-2.0 repo, active in November 2026. Its critique pattern and anti-pattern language informed the review. Installation brings additional tool/skill scaffolding and potentially writes files via package commands. Static review was sufficient for this brief. |
| [Playwright](https://github.com/microsoft/playwright) | Apache-2.0 and active in November 2026. Requires Node and browser binaries. Installed 1.65.1 as a pinned Lab-only dev dependency with package lifecycle scripts disabled, then invoked its known browser installer. Browser code runs fixture flows locally. [Browser requirements](https://playwright.dev/docs/browsers) |
| [Agentation](https://www.agentation.com/install) | Official integration targets React, with a desktop-only documented toolbar and optional Node HTTP/MCP service. Its [repository](https://github.com/benjitaylor/agentation) was active as of September 2026. The [source license](https://github.com/benjitaylor/agentation/blob/main/LICENSE) is PolyForm Shield 1.0.0 with a competition restriction. Its API and origin configuration would add a second server and storage contract. Local implementation uses a restricted store, annotated stable IDs, mobile support and version mapping. No Agentation installer or service executed. [FAQ](https://www.agentation.com/faq) |

Check permissions and source before adding any optional installer later. The current workflow has no missing skill that requires installation approval.
