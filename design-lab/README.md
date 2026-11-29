# Filamizer Design Lab

Three interactive directions for editing the appearance of a Filament panel. The Lab includes an independent draft for each concept and version, functional resource fixtures, a component playground, an optional native Filament reference, and workspace-backed element feedback.

## Run on Windows or Laragon

From the `design-lab` directory in PowerShell:

```powershell
node server.mjs
```

Open [Filamizer Design Lab](http://127.0.0.1:4317/). Node 22 or newer is sufficient. The Lab has no runtime npm dependencies. If 4317 is occupied, pass an available port after `server.mjs` and use that URL. Use `127.0.0.1` in the URL.

To enable the native reference, start a second terminal. Use PHP from the Laragon terminal with `pdo_sqlite` enabled:

```powershell
node native/start.mjs
```

When `php` is a PowerShell alias or batch wrapper, provide its actual executable:

```powershell
node native/start.mjs 'C:/Users/moham/.config/herd/bin/php84/php.exe'
```

The [native reference](http://127.0.0.1:4318/preview) uses the existing root `vendor/` tree. Setup publishes fixture assets and runs only the package migrations against `native/runtime/database/demo.sqlite`. Fixture credentials are `admin@example.test` and `filamizer-demo-only`. The launcher and browser server listen on IPv4 loopback. Shut them down with Ctrl+C in their terminals.

## Walk through the concepts

1. In **Studio v2**, open Colors and change Primary. Switch Light/Dark to see the independent modes. Open the preview’s screen menu and check a table or Create record.
2. In **Desk**, edit a setting, open Panel preview, then switch between the draft and the saved appearance. In **Guide**, go through the four steps to apply a draft.
3. In **Compare**, select Panel or Appearance editor, then compare against Studio v1, another direction or Current. Native controls and settings are independent of the prototype drafts.
4. In **Panel**, use Fixtures to switch Operations, Commerce or Publishing, or force Empty, Loading and Error. The Design system screen exposes token pairs and a component playground. Device and direction controls apply to the prototype preview. Fixture sign-in and attachments illustrate UI behavior.
5. In **Annotate**, point to an element, then click it or focus it and press Enter. Add a category or priority if useful. Feedback includes Page, Component, Layout, Global, Token and Element bounds types. To add non-element feedback, choose **Page comment** and change the type. Select **Exit annotation mode** to use prototype controls again.

## Feedback and state

- `feedback/annotations.json` holds original context, status, revision history and delete timestamps. `feedback/FEEDBACK.md` is regenerated on writes and is available from the Feedback sidebar along with JSON export.
- Feedback supports element markers, edit, resolution notes, status filters, deletion confirmation and cross-version target lookup. Use **Go to target** to restore the recorded view and highlight the element or its mapped replacement. Review the original context if a target no longer exists.
- Comments for native and comparison frames are captured at the surrounding Lab level. Open a prototype in its own view for element-level comments. Comments store element geometry and context; automatic image capture and arbitrary drag-to-select regions are outside this iteration.
- Appearance drafts, profiles and fixture records are browser-local. **Fixtures → Reset demo data** resets them and leaves feedback in the workspace. Native SQLite settings have a separate lifetime.

## Verification

```powershell
npm.cmd ci --ignore-scripts
npx.cmd playwright install chromium firefox webkit
npm.cmd test
npm.cmd run test:native
```

Run `test:native` with both servers started. Browser tests use their own feedback folder under `feedback/qa/`. Read [QA report](QA_REPORT.md), [design review](DESIGN_REVIEW.md) and [concept evaluation](CONCEPTS.md). For later iterations, start with [progress](PROGRESS.md) and the [local design skill](skills/filamizer-design/SKILL.md).
