const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

// Run npm run build first. Set CHROMIUM to use a custom browser executable.
test('mounts the map and opens the layer drawer', async t => {
  const root = path.resolve('build');
  assert.ok(fs.existsSync(path.join(root, 'index.html')), 'Run npm run build first');
  const browser = await chromium.launch(process.env.CHROMIUM
    ? { executablePath: process.env.CHROMIUM }
    : { channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ serviceWorkers: 'block' });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://localhost') {
      const file = path.resolve(root, url.pathname.slice(1) || 'index.html');
      if (file.startsWith(root + path.sep) && fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
        return route.fulfill({ path: file });
      }
    }

    return route.abort();
  });
  await page.goto('http://localhost/');
  await page.locator('.ol-viewport').first().waitFor();
  await page.locator('button.react-geo-simplebutton').first().click();
  await page.getByText('react-geo-application').first().waitFor();
  await page.locator('.ant-drawer-close').first().click();
  await page.locator('.ant-drawer-open').waitFor({ state: 'hidden' });
  assert.deepEqual(errors, []);
});
