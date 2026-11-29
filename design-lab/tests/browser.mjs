import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { start } from '../server.mjs';

const paths = folder => fileURLToPath(new URL(`../${folder}/`, import.meta.url));
const results = paths('test-results');
const screenshots = paths('screenshots');
await Promise.all([mkdir(results, { recursive: true }), mkdir(screenshots, { recursive: true })]);
const server = await start({ port: 0, qa: true });
const origin = `http://127.0.0.1:${server.address().port}`;
const sight = (page, id) => page.locator(`[data-target="${id}"]`).first();
const button = (page, label) => page.getByRole('button', { name: label, exact: true });
const screenshot = (page, name) => page.screenshot({ path: `${screenshots}/${name}.png`, animations: 'disabled' });
const section = (page, key) => page.locator(`.surface-nav [data-value="${key}"]`).click();
const choose = (page, key, value) => page.locator(`[data-ui="${key}"]`).first().selectOption(value);
const concept = (page, key) => page.locator(`.concept-nav [data-value="${key}"]`).click();
const ratio = (page, id = '.panel') => page.locator(id).first().evaluate(element => getComputedStyle(element).getPropertyValue('--p-primary').trim());
const valid = async (page, label) => assert.equal(await page.getByText(label, { exact: true }).first().isVisible(), true, label);
const ready = page => page.getByRole('heading', { name: 'Appearance', exact: true }).waitFor();
const selectFixture = async (page, key, value) => {
  const control = page.locator('.lab-menu');
  if (!await control.getAttribute('open').then(value => value !== null)) await control.locator('summary').click();
  await choose(page, key, value);
};

async function responsive(page) {
  for (const width of [375, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 800 ? 850 : 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Shell overflow at ${width}px`);
    const save = await sight(page, 'editor.save').boundingBox();
    if (width >= 1024) assert.ok(save.y + save.height < 930, `Save action tucked away at ${width}px`);
    if ([375, 768, 1440].includes(width)) await screenshot(page, `studio-${width}`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await choose(page, 'direction', 'rtl');
  await choose(page, 'mode', 'dark');
  await choose(page, 'device', 'tablet');
  assert.equal(await page.locator('.panel').first().getAttribute('dir'), 'rtl');
  assert.equal(await page.locator('.panel').first().getAttribute('data-panel-mode'), 'dark');
  await screenshot(page, 'studio-dark-rtl-tablet');
  await choose(page, 'direction', 'ltr');
  await choose(page, 'mode', 'light');
  await choose(page, 'device', 'desktop');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.matches(':focus-visible')), true);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 });
  assert.ok(await page.evaluate(() => visualViewport.scale) >= 1.9);
  await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 });
  await cdp.detach();
}

async function appearance(page) {
  await sight(page, 'editor.skin.glass').click();
  assert.equal(await page.locator('.panel').first().getAttribute('data-skin'), 'glass');
  await sight(page, 'editor.group.colors').click();
  await page.getByLabel('Primary color', { exact: true }).fill('#e5fd2d');
  assert.equal(await ratio(page), '#e5fd2d');
  await valid(page, 'Unsaved changes');
  await sight(page, 'editor.mode.dark').click();
  assert.equal(await ratio(page), '#a5b4fc');
  await sight(page, 'editor.mode.light').click();
  assert.equal(await ratio(page), '#e5fd2d');
  await sight(page, 'editor.save').click();
  await valid(page, 'All changes saved');
  await sight(page, 'editor.scope.personal').click();
  assert.equal(await ratio(page), '#e5fd2d');
  await page.getByLabel('Primary color', { exact: true }).fill('#923e84');
  await sight(page, 'editor.save').click();
  await sight(page, 'editor.reset').click();
  assert.equal(await ratio(page), '#e5fd2d');
  await sight(page, 'editor.discard').click();
  assert.equal(await ratio(page), '#923e84');
  await sight(page, 'editor.scope.shared').click();
  await sight(page, 'editor.group.type').click();
  await page.getByLabel('Latin font').selectOption('Serif');
  assert.match(await page.locator('.panel').first().evaluate(element => getComputedStyle(element).fontFamily), /Georgia.*serif/i);
  await sight(page, 'editor.group.background').click();
  await page.getByLabel('Backdrop', { exact: true }).selectOption('aurora');
  await page.getByLabel('Motion', { exact: true }).selectOption('on');
  assert.equal(await page.locator('.panel').first().getAttribute('data-motion'), 'on');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('.panel').first().evaluate(element => getComputedStyle(element, '::before').animationName), 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await sight(page, 'editor.group.sidebar').click();
  await sight(page, 'editor.advanced').click();
  await page.getByLabel('Navigation group label (Arabic)').fill('عنوان تجريبي طويل للتأكد من التفاف النص داخل الشريط الجانبي لجميع الفروع');
  await page.getByLabel('Navigation group label (English)').fill('Regional branch services and operational review');
  await page.getByLabel('Reports visibility').selectOption('yes');
  assert.equal(await sight(page, 'panel.nav.reports').count(), 0);
  await choose(page, 'direction', 'rtl');
  assert.match(await sight(page, 'panel.navigation.operations').textContent(), /عنوان تجريبي طويل/);
  await choose(page, 'direction', 'ltr');
  await sight(page, 'editor.group.profiles').click();
  await sight(page, 'editor.profile-create').click();
  await page.getByLabel('Profile name').fill('QA studio look');
  await button(page, 'Create profile').click();
  const row = page.locator('.profile-row').filter({ hasText: 'QA studio look' });
  await row.getByRole('button', { name: 'Apply to draft' }).click();
  await row.getByRole('button', { name: 'Manage' }).click();
  await page.getByLabel('Profile name').fill('QA updated look');
  await button(page, 'Update from draft').click();
  await page.reload();
  await page.locator('.profile-row').filter({ hasText: 'QA updated look' }).getByRole('button', { name: 'Manage' }).click();
  await button(page, 'Delete profile').click();
  assert.equal(await page.locator('.profile-row').filter({ hasText: 'QA updated look' }).count(), 0);
  await button(page, 'Undo').click();
  assert.equal(await page.locator('.profile-row').filter({ hasText: 'QA updated look' }).count(), 1);
  await sight(page, 'editor.discard').click();
  await sight(page, 'editor.group.colors').click();
  await page.getByLabel('Primary color', { exact: true }).fill('#223344');
  await section(page, 'panel');
  await sight(page, 'panel.show-saved').click();
  assert.notEqual(await ratio(page), '#223344');
  await sight(page, 'panel.show-saved').click();
  await choose(page, 'mode', 'light');
  assert.equal(await ratio(page), '#223344');
  await section(page, 'editor');
  await sight(page, 'editor.discard').click();
}

async function feedback(page) {
  await choose(page, 'version', 'v1');
  await choose(page, 'group', 'colors');
  await button(page, 'Annotate').click();
  const note = `QA remapping ${crypto.randomUUID()}`;
  await page.getByLabel('Primary color', { exact: true }).hover();
  await page.locator('#annotation-outline').waitFor({ state: 'visible' });
  await page.getByLabel('Primary color', { exact: true }).click();
  assert.equal(await page.getByRole('dialog').isVisible(), true);
  await page.getByLabel('Comment', { exact: true }).fill(note);
  await page.getByLabel('Category', { exact: true }).selectOption('Color');
  await page.getByRole('dialog').getByRole('button', { name: 'Add comment', exact: true }).click();
  await page.locator('.feedback-list article').filter({ hasText: note }).waitFor();
  await page.getByRole('button', { name: /Open feedback/ }).first().waitFor();
  await button(page, 'Exit annotation mode').click();
  await choose(page, 'version', 'v2');
  await page.locator('.feedback-list article').filter({ hasText: note }).getByRole('button', { name: 'Go to target' }).click();
  assert.equal(await sight(page, 'editor.color.primary').evaluate(element => element.classList.contains('target-flash')), true);
  await screenshot(page, 'feedback-remapped');
  await page.reload();
  await button(page, 'Feedback').click();
  const item = page.locator('.feedback-list article').filter({ hasText: note });
  await item.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Status', { exact: true }).selectOption('awaiting review');
  await page.getByLabel('Resolution note', { exact: true }).fill('Verified alias in Studio v2.');
  await button(page, 'Save feedback').click();
  await item.waitFor({ state: 'hidden' });
  await page.getByLabel('Feedback status').selectOption('awaiting review');
  await item.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Status', { exact: true }).selectOption('resolved');
  await button(page, 'Save feedback').click();
  await item.waitFor({ state: 'hidden' });
  await page.getByLabel('Feedback status').selectOption('resolved');
  await item.getByRole('button', { name: 'Delete', exact: true }).click();
  await button(page, 'Delete comment').click();
  await item.waitFor({ state: 'hidden' });
  const contents = JSON.parse(await readFile(`${paths('feedback/qa')}/annotations.json`, 'utf8'));
  const row = contents.annotations.find(annotation => annotation.text === note);
  assert.equal(row.context.target, 'editor.primary-color');
  assert.equal(row.context.version, 'v1');
  assert.ok(row.context.rect.width > 0 && row.context.tokens.primary);
  assert.deepEqual(row.history.map(entry => entry.status), ['open', 'awaiting review', 'resolved']);
  assert.ok(row.deletedAt);
  assert.match(await readFile(`${paths('feedback/qa')}/FEEDBACK.md`, 'utf8'), new RegExp(note));
  assert.ok((await page.request.get(`${origin}/api/feedback/export?format=json`)).ok());
  const crossOrigin = await page.request.post(`${origin}/api/feedback`, { headers: { Origin: 'http://example.test' }, data: {} });
  assert.equal(crossOrigin.status(), 403);
  await button(page, 'Close feedback').click();
}

async function resource(page) {
  await section(page, 'panel');
  await choose(page, 'screen', 'list');
  await page.getByLabel('Search records').fill('Cooling');
  await valid(page, 'Cooling tower inspection');
  assert.equal(await page.locator('tbody tr').count(), 1);
  await page.getByLabel('Search records').fill('no match');
  await valid(page, 'No matching records');
  await button(page, 'Reset filters').click();
  await choose(page, 'status', 'Scheduled');
  assert.equal(await page.locator('tbody tr').count(), 3);
  await choose(page, 'status', '');
  await page.getByRole('columnheader').filter({ hasText: 'Name' }).getByRole('button').click();
  assert.equal(await page.getByRole('columnheader').filter({ hasText: 'Name' }).getAttribute('aria-sort'), 'ascending');
  await button(page, 'Next').click();
  await valid(page, '6–10 of 13');
  await page.locator('tbody input[type=checkbox]').first().check();
  await button(page, 'Review 1 selected').click();
  await button(page, 'Clear selection').click();
  await selectFixture(page, 'condition', 'empty');
  await valid(page, 'No records yet');
  await selectFixture(page, 'condition', 'loading');
  await page.getByText('Loading records', { exact: true }).waitFor();
  await selectFixture(page, 'condition', 'error');
  await button(page, 'Retry').click();
  await page.locator('tbody tr').first().waitFor();
  await choose(page, 'screen', 'create');
  await button(page, 'Save').click();
  await valid(page, 'Enter a name.');
  await valid(page, 'Choose an owner.');
  await page.locator('input[name=name]').fill('Air handling inspection – west wing');
  await page.locator('select[name=owner]').selectOption('Mariam Hassan');
  await button(page, 'Save').click();
  await valid(page, 'Air handling inspection – west wing');
  await sight(page, 'panel.tab.relations').click();
  await button(page, 'Add note').click();
  await page.getByLabel('Note', { exact: true }).fill('Reviewed with the maintenance team.');
  await page.getByRole('dialog').getByRole('button', { name: 'Add note' }).click();
  await valid(page, 'Reviewed with the maintenance team.');
  await button(page, 'Edit').click();
  await page.locator('input[name=name]').fill('West wing air inspection');
  await button(page, 'Save').click();
  await valid(page, 'West wing air inspection');
  await button(page, 'View activity').click();
  assert.equal(await page.locator('dialog.slide').isVisible(), true);
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({ state: 'hidden' });
  assert.equal(await button(page, 'View activity').evaluate(element => element === document.activeElement), true);
  await sight(page, 'panel.search').click();
  await page.getByLabel('Find a record').fill('Cooling');
  await page.getByRole('button', { name: /WO-2418 · Cooling/ }).click();
  await valid(page, 'Cooling tower inspection');
  await sight(page, 'panel.notifications').click();
  await valid(page, 'Work order assigned');
  await page.keyboard.press('Escape');
  await page.locator('.p-menu summary').click();
  await valid(page, 'Workspace administrator');
  await choose(page, 'screen', 'components');
  await page.setViewportSize({ width: 375, height: 420 });
  await button(page, 'Open modal').click();
  await page.getByRole('heading', { name: 'Confirm changes' }).waitFor();
  const modal = await page.getByRole('dialog').boundingBox();
  assert.ok(modal.x >= 0 && modal.y >= 0 && modal.x + modal.width <= 375 && modal.y + modal.height <= 420);
  await button(page, 'Confirm').click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await choose(page, 'screen', 'auth');
  await button(page, 'Sign in').click();
  await valid(page, 'Enter an email address.');
  await page.getByLabel('Email address').fill('demo@example.test');
  await page.getByLabel('Password', { exact: true }).fill('fixture-only');
  await button(page, 'Sign in').click();
  await page.getByRole('heading', { name: 'Dashboard', exact: true }).waitFor();
  await choose(page, 'screen', 'list');
  await selectFixture(page, 'navigationSize', 'long');
  assert.ok(await sight(page, 'panel.sidebar').evaluate(node => node.scrollHeight > node.clientHeight));
  await sight(page, 'panel.nav.extended-15').focus();
  assert.ok(await sight(page, 'panel.sidebar').evaluate(node => node.scrollTop > 0));
  await selectFixture(page, 'navigationSize', 'standard');
  await sight(page, 'panel.nav-toggle').click();
  assert.ok(await page.locator('.p-layout.compact').count());
  await choose(page, 'device', 'mobile');
  await sight(page, 'panel.nav-toggle').click();
  assert.ok(await page.locator('.p-layout.nav-open').count());
  await sight(page, 'panel.nav-toggle').click();
  await screenshot(page, 'panel-table-mobile');
  await choose(page, 'device', 'desktop');
  await selectFixture(page, 'scenario', 'commerce');
  await valid(page, 'Alder Supply');
  await selectFixture(page, 'scenario', 'content');
  await valid(page, 'Fieldnote Press');
  await selectFixture(page, 'scenario', 'operations');
}

async function a11y(page) {
  const results = await Promise.all(['light','dark'].map(async mode => {
    const frame = await page.context().newPage();
    try {
      await frame.goto(`${origin}/?concept=studio&version=v2&section=panel&screen=components&mode=${mode}`);
      await frame.getByRole('heading', { name: 'Components', exact: true }).waitFor();
      const output = await new AxeBuilder({ page: frame }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      return { mode, violations: output.violations.map(({ id, impact, nodes }) => ({ id, impact, nodes: nodes.map(node => node.target) })) };
    } finally { await frame.close(); }
  }));
  return results;
}

const summary = {};
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch();
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      await page.goto(origin);
      await ready(page);
      if (name === 'chromium') {
        for (const [label, test] of Object.entries({ responsive, appearance, feedback, resource })) {
          await test(page);
          console.log(`Chromium ${label} passed`);
        }
        await concept(page, 'desk');
        await screenshot(page, 'desk');
        await sight(page, 'editor.open-preview').click();
        await page.locator('.standalone-panel').waitFor();
        await concept(page, 'guide');
        await screenshot(page, 'guide');
        await sight(page, 'editor.skin.soft').click();
        for (let step = 0; step < 3; step++) await button(page, 'Continue').click();
        await button(page, 'Apply appearance').click();
        await valid(page, 'All changes saved');
        await section(page, 'compare');
        await choose(page, 'compare', 'studio:v1');
        assert.equal(await page.locator('iframe').count(), 2);
        await page.frameLocator('iframe[title="Studio v1 comparison"]').locator('.panel').waitFor();
        await screenshot(page, 'compare');
        await section(page, 'system');
        await page.getByRole('heading', { name: 'Component playground' }).waitFor();
        summary.axe = await a11y(page);
        assert.deepEqual(summary.axe.flatMap(result => result.violations), [], 'WCAG-tagged axe checks on light and dark component samples');
      } else {
        await sight(page, 'editor.skin.minimal').click();
        assert.equal(await page.locator('.panel').first().getAttribute('data-skin'), 'minimal');
        await choose(page, 'mode', 'dark');
        await choose(page, 'direction', 'rtl');
        await choose(page, 'device', 'mobile');
        await section(page, 'panel');
        await choose(page, 'screen', 'components');
        await sight(page, 'panel.component.modal').click();
        await page.getByRole('dialog').waitFor();
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({ state: 'hidden' });
        assert.equal(await sight(page, 'panel.component.modal').evaluate(element => element === document.activeElement), true);
        await screenshot(page, `${name}-dark-rtl-mobile`);
      }
      assert.deepEqual(errors, [], `${name} page errors`);
      summary[name] = 'passed';
      console.log(`${name} passed (${browser.version()})`);
    } finally { await browser.close(); }
  }
} finally {
  await writeFile(`${results}/summary.json`, JSON.stringify(summary, null, 2) + '\n');
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
