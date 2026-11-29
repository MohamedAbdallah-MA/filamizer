import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const native = 'http://127.0.0.1:4318';
const lab = 'http://127.0.0.1:4317';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const image = (p, name) => p.screenshot({ path: fileURLToPath(new URL(`../screenshots/${name}.png`, import.meta.url)), animations: 'disabled' });
try {
  const response = await page.goto(`${native}/`);
  assert.equal(new URL(page.url()).pathname, '/studio/filamizer');
  assert.equal(response.status(), 200);
  await page.getByRole('heading', { name: 'Dashboard appearance', exact: true }).waitFor();
  assert.equal(await page.locator('html').getAttribute('data-studio-skin'), 'classic');
  assert.ok((await page.request.get(`${native}/css/filamizer/filamizer/filamizer.css`)).ok());
  await image(page, 'native-current');
  await page.getByText('Full customization', { exact: true }).click();
  await page.getByText('Status colors', { exact: true }).waitFor();
  const screens = { dashboard: 'Dashboard', list: 'Work Orders', create: 'Create Work Order', view: 'View Cooling tower inspection', edit: 'Edit Cooling tower inspection' };
  for (const [key, label] of Object.entries(screens)) {
    const result = await page.goto(`${native}/preview/${key}`, { waitUntil: 'domcontentloaded' });
    assert.equal(result.status(), 200);
    await page.getByRole('heading', { name: label, exact: true }).waitFor();
    if (key === 'list') {
      await page.getByText('Cooling tower inspection', { exact: true }).waitFor();
      await image(page, 'native-resource');
      await page.getByText('Handover', { exact: true }).first().click();
      await page.getByRole('heading', { name: 'Handover' }).waitFor();
      await page.keyboard.press('Escape');
    }
  }
  await page.goto(`${native}/studio/my-appearance`);
  await page.getByRole('heading', { name: 'My appearance', exact: true }).waitFor();
  const guest = await browser.newPage();
  try {
    await guest.goto(`${native}/studio/login`);
    await guest.getByRole('heading', { name: 'Sign in', exact: true }).waitFor();
  } finally { await guest.close(); }
  await page.goto(`${lab}/?concept=studio&version=v2&section=editor`);
  await page.locator('.surface-nav [data-value=compare]').click();
  await page.locator('[data-ui=compare]').selectOption('baseline:v5.11-reference');
  await page.locator('[data-ui=compareScreen]').selectOption('editor');
  await page.frameLocator('iframe[title="Native Filamizer reference"]').getByRole('heading', { name: 'Dashboard appearance', exact: true }).waitFor();
  await page.frameLocator('iframe[title="Studio v2 comparison"]').getByRole('heading', { name: 'Appearance', exact: true }).waitFor();
  await image(page, 'studio-v2-vs-native');
  console.log(`Native Filamizer reference and embedded comparison passed (${browser.version()})`);
} finally { await browser.close(); }
