# Design system proposal

## Studio identity

The Lab editor has its own stable neutrals, readable evergreen actions, clear focus treatment and diagnostic tones. It uses a Windows-friendly Segoe/Tahoma/system fallback stack with tabular numbers and monospace for token values. The practical type hierarchy is 12/13 for supporting controls, 14 for base labels, 19 for sections, and 23–27 for titles. Gaps start at 4 and 8 px. Control radius is 7 px. Thin dividers indicate groups; elevation is reserved for menus, dialogs and feedback markers. Controls are typically 34–36 px high and expand for coarse pointers. Effects respect reduced motion. The Lab shell is English and the fixture panel mirrors its own direction.

## Panel appearance

| Layer | Proposal | Current package relationship |
| --- | --- | --- |
| Inputs and policy | Mode-specific skin, semantic color anchors, surfaces, foreground and effects. Locale font families, text size, density and radius are shared across modes. Shared appearance sets personal restrictions and default display mode. | `config/filamizer.php` defines `theme_keys`, `user_keys`, configured choices and ranges. Preserve stored keys and validated options. |
| Primitives | Palette shades and numeric scales are derived. Base UI spacing uses 6/10/14 px fixture increments. Panel radius and type size are controlled through bounded options. Backdrop opacity, blur and timing have bounded ranges. | Existing semantic color scales and root Tailwind variables should remain integration inputs. Avoid expanding user-facing shade/radius dials unless evidence supports them. |
| Semantic | Canvas, surface, input, text, secondary text, border, and success/warning/danger/info each have a defined use. Primary fill and button ink, focus and input outline are paired. | Current `--studio-*` plus Filament scales contain the raw inputs. Derive additive component tokens, especially for stable editor and form focus. |
| Component | Sidebar active, button, badge, table header, overlay and widget aliases consume semantic defaults. Skin can set glass alpha, outline glow, surface tint or radius rules. | Use documented panel color/theme mechanisms first. Prefer short scoped CSS where Filament lacks direct token hooks. |
| Resolved | Package defaults → saved shared values → permitted secondary mode/scope values → draft overlay for preview → derived component tokens. Raw intent remains available for reset and diagnostics. | `StudioPreferences` handles shared/personal resolution and storage. `StudioTheme`, `styles.blade.php` and `readability.blade.php` render the effective current panel. A production draft context requires separate review. |

The Lab cascades `--p-*` on each preview surface. Skin/effect changes stay within that surface; the same component tokens color dialogs. Both mode records can be edited independently, with a deliberate copy action. Neutral swatches and semantic anchors carry visual meaning rather than serving as decorative badges. Liquid Glass keeps identifiable layers, Neon uses local glow, Soft adjusts shape and tint, and Minimal reduces framing.

Use logical padding and inline alignment, keep record references in a bidi isolate, let navigation wrap or collapse into labeled icons, and place table overflow inside the table region. Use locale-specific font stacks and numeric/date formatting where fixtures support them. Accessibility tests include solid contrast pairs and representative interactive states. A fixture backdrop is a compositing approximation, and images, low contrast combinations or arbitrary third-party surfaces require real-context verification.

Keep palette, skin, foreground, surface, effect strength, fonts and text size visible where they solve a task. Derive indicator color, elevation, semantic ramps and most component borders. A user-facing control for every component state would increase complexity and create many unsafe combinations.
