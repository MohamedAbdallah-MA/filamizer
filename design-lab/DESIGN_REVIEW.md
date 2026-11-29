# Design review

## Critique of the first rendered pass

| Observation | Revision and retained trade-off |
| --- | --- |
| Studio initial desktop render pushed its save bar below the 900 px viewport and left Profiles alone on a second navigation row. | Constrained the inspector’s scroll region and grouped six destinations in a deliberate two-row grid. Save remains adjacent to the editor. The control panel scrolls at shorter heights. [`studio-initial.png`](screenshots/studio-initial.png) · [`studio-1440.png`](screenshots/studio-1440.png) |
| The 375 px page made the preview easy to overlook. | Added focusable jump links between inspector and preview, reduced the height of the inspector region at narrow widths and preserved table-local scrolling. The two surfaces still stack under small widths. [`studio-375.png`](screenshots/studio-375.png) · [`panel-table-mobile.png`](screenshots/panel-table-mobile.png) |
| Compact navigation displayed labels as clipped text with little meaning. | Rendered icons with accessible names, active state and tooltips. Expanded labels wrap. Added an extended fixture for overflow and keyboard focus. [`compare.png`](screenshots/compare.png) |
| Automated checks flagged an invalid accessible label on the marker container and an avatar label that omitted visible initials. The default input outline needed stronger surface separation. | Added a group role, included visible initials in the user menu name, and derived input border contrast independently from decoration. Light/dark component checks were rerun. |
| Comparison between native and prototype editors needs equivalent context. | Matched the requested screen in both prototypes and supported equivalent native resource routes. A native relation manager or dedicated component playground has no corresponding native fixture; those selections show the Work Orders list with an explanatory note. [`studio-v2-vs-native.png`](screenshots/studio-v2-vs-native.png) |

## Evaluation for review

Studio v2 makes appearance consequences visible at the point of change and is the first direction to review. Its preview implementation is still the largest engineering decision. Desk provides a smaller native step with clear scope and recovery. Guide’s review stage is useful for shared changes that affect both modes. The gap in heuristic scores between Studio and Desk is one point, so compare task outcomes before committing to the more complex preview. [Concept evaluation](CONCEPTS.md)

Remaining design questions for a review round include how far personal inheritance needs to be explained at the field level, which host surfaces justify native draft parity, and whether the one-step shared save or explicit review better fits administrators’ actual business process. Review sessions can use the local annotation system and compare both dark and light effects on the same record.
