# Concepts and evaluation

| Direction | Workflow and visual identity | Advantages and trade-offs | Compatibility, accessibility and maintenance |
| --- | --- | --- | --- |
| **Desk · v1** | Familiar settings page, persistent left section list, a roomy form and one save bar. Panel preview opens as a separate surface. | Lowest learning cost for habitual Filament users. Clear sections and large controls. Comparing a change with its effects takes a navigation step. | Closest to `SettingsPage` tabs, sections, native fields and actions. Lowest maintenance and execution cost. Keyboard order and reading width are straightforward; users rely on an explicit preview link. |
| **Studio · v1 and v2** | Realistic preview beside a focused inspector. v1 starts with editor-left and a category select. v2 moves the preview first visually and exposes all sections on the right. | Fastest way to compare the effect of a change on tables, forms and overlays. Shows scope and draft state together. Narrow screens move to stacked surfaces with jump links. | Filament can provide editor controls and a preview route. A representative interactive draft shell, safe token scoping and correlation with host resources are the larger engineering and maintenance costs. |
| **Guide · v1** | Four stages for look, reading/navigation, background/details, and review/apply. Step index and local advanced tools keep orientation. | Easiest to explain to occasional users and useful for first setup. Frequent edits may be slower; repeated reviews add navigation. | Filament Wizard and schemas support the core pattern. Screen readers need correctly announced steps and errors. Keep steps and profiles consistent to avoid maintaining two unrelated setting models. |

## Weighted heuristic scores

Scale 1–5. The weighted total is the sum of each score divided by five, multiplied by its percentage. These assessments use the built prototypes and installed framework evidence. They are unmeasured estimates of user outcomes and implementation effort.

| Criterion | Weight | Desk | Studio v2 | Guide |
| --- | ---: | ---: | ---: | ---: |
| Visual quality | 20% | 4 | 5 | 4 |
| Task efficiency | 20% | 4 | 5 | 3 |
| Filament compatibility | 20% | 5 | 4 | 4 |
| Customization flexibility | 15% | 4 | 5 | 4 |
| Accessibility | 10% | 4 | 4 | 5 |
| Maintainability | 10% | 5 | 3 | 4 |
| Performance | 5% | 5 | 3 | 4 |
| **Weighted total** | **100%** | **87** | **88** | **78** |

- Desk’s settings-only view has predictable reading order and low rendering cost. The extra preview navigation accounts for the difference in efficiency and confidence when users tune multiple values.
- Studio v2 gives the highest value to the comparison task across multiple host surfaces. Concurrent editing and preview, plus narrow-screen layout, carry measurable engineering and compatibility work. Its performance estimate reflects concurrent rendering and potential effects.
- Guide improves disclosure, orientation and recovery for infrequent users. It takes more navigation to complete an incremental task. The same schema can support a wizard with bounded per-step content and specific error focus.

Recommend Studio v2 for the review round, with Desk retained as the closest native path. Guide's explicit review moment is worth testing for disruptive shared changes. Showing an additional confirmation on every edit would reduce the speed that makes Studio valuable.
