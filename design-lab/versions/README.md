# Prototype versions

The comparison registry is `../prototypes/versions.mjs`. Each concept/version has separate draft, saved appearance and profile state; fixtures represent the same host domains. The snapshot `initial-review.zip` contains the ES modules, CSS, HTML and loopback server for this review, including both Studio versions. Extract it to its own folder and run `node server.mjs 4320` to inspect the original sources and layouts. Feedback for that copy goes to its own `feedback/` folder. Native baseline requires the main checkout's fixture server.

Snapshot SHA-256 `7647edc5556dd9aafd9412b2bd598cb5c9356c09981abb25466ea37818053aeb`.

| Version | Review history |
| --- | --- |
| Desk v1 | Initial settings-first design. |
| Studio v1 | Initial editor-first split with a section selector. Primary color identifier `editor.primary-color`. |
| Studio v2 | Preview-first split, direct section navigation and stacked layout jump links. Primary color identifier `editor.color.primary`. v1/v2 aliases preserve navigation in both directions. Internal iteration from visual critique. |
| Guide v1 | Initial four-step design with draft review before apply. |
| Current · v5.11-reference | Installed package code at `2876aa0`, native Filament `5.11.0`. Unapproved prototype changes are not applied here. |

For a feedback round, archive the current release before changing shared surfaces. Introduce a versioned config or renderer and preserve the previous one. Record old/new behavior, tests and annotation IDs in this log. Use `awaiting review` after implementing feedback. The reviewer can resolve or reopen it in the feedback panel.
