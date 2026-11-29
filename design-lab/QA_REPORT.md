# Browser and package verification

Verification used Windows, Node 25.2.1, Playwright 1.65.1, PHP 8.4.16, Laravel 12.70.2, Filament 5.11.0 and Livewire 4.4.8. Tests target the two loopback apps. Browser tests write separate QA annotations under the ignored `feedback/qa/` directory.

| Check | Result and coverage |
| --- | --- |
| Prototype matrix | `npm.cmd test` passed the Chromium 159.0.8154.6 full suite and representative Firefox 159.0 and WebKit 27.2 smoke flows. Browser console exceptions were checked. Cross-engine smoke covers light skin selection, dark/RTL/mobile switch and modal dismissal. |
| Layout and interaction | Chromium checked shell reflow at 375, 768, 1024, 1440 and 1920 px; tested desktop, tablet and mobile frames, translated and long custom labels, extended navigation overflow, a narrow/short modal and constrained table scrolling. Screenshots were rendered and inspected separately. |
| Accessibility checks | Chromium verified keyboard focus visibility, dismissal and focus return from a slide-over, long-navigation keyboard scrolling, a reduced-motion CSS override and 2× Chromium visual viewport magnification. Firefox and WebKit verified modal dismissal and focus return. Axe reported zero violations for its WCAG-tagged rules on the default light and dark component samples. This is representative automated coverage. |
| Appearance | Checks cover live primary change, unusual colors, changing skin, independent mode values, font stack, aurora, personal inheritance, sidebar visibility, restore/discard, profile create/apply/update/delete/undo and draft vs saved panel rendering. |
| Host interaction fixtures | Checks cover table search/empty matches, filtering, sort, pagination, row selection, empty/loading/error/retry, required form errors, create/edit/read, related notes, popover, modal, slide-over, search, notifications, sign-in fixture and switching domains. |
| Feedback | Addition, marker, original context, persisted reload, v1 → v2 alias, jump and highlight, revision history, awaiting review/resolution, deletion, JSON/Markdown, and rejection of a cross-origin mutation were verified. The actual workspace review files begin empty. |
| Native fixture | `npm.cmd run test:native` passed current shared editor, Livewire advanced disclosure, actual published CSS, native dashboard, resource list/filter surface, create/edit/view routes, record action slide-over, personal editor, guest login and comparison iframe. This run used Chromium. |
| Existing package tests | `php vendor/bin/phpunit --do-not-cache-result` passed 13 tests and 68 assertions, using the repository's immutable-in-memory test configuration. |

## Evidence

- [Studio desktop](screenshots/studio-1440.png), [tablet width](screenshots/studio-768.png), [phone width](screenshots/studio-375.png), [dark RTL tablet](screenshots/studio-dark-rtl-tablet.png)
- [Desk](screenshots/desk.png), [Guide](screenshots/guide.png), [mobile table](screenshots/panel-table-mobile.png)
- [Baseline standalone](screenshots/native-current.png), [native resource](screenshots/native-resource.png), [prototype vs native](screenshots/studio-v2-vs-native.png), [annotation remapping](screenshots/feedback-remapped.png)

## Coverage boundaries

Screen-reader sessions, native browser toolbar zoom, physical mobile browsers and assistive software, real host applications, native RTL, runtime GPU/performance profiling, arbitrary colors and transparent/image contrast, and every skin × mode × screen combination are outside this QA pass. The Chromium 2× visual-viewport check is a magnification proxy. Fixture panel RTL is representative, with some English content. The prototype backdrop image is a bundled pattern. The Lab includes representative components and states. Advanced host-specific components and uploads require native integration testing. Annotation automatically captures context and element bounds, while image capture and freehand region selection are deferred. Scores are heuristic rather than measured usability outcomes.
