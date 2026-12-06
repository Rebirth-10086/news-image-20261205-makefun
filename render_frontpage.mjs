// Render frontpage.html to a PNG master with headless Chromium (puppeteer).
// Usage: node render_frontpage.mjs [outPath]
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const puppeteer = require('/home/hatch/workspace/skill-installs/pptr/node_modules/puppeteer');

const here = dirname(fileURLToPath(import.meta.url));
const htmlPath = join(here, 'frontpage.html');
const outPath = resolve(process.argv[2] ?? join(here, 'frontpage_master.png'));

const browser = await puppeteer.launch({
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb'],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1024, height: 1024, deviceScaleFactor: 2 });
  await page.goto('file://' + htmlPath, { waitUntil: 'load', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: outPath, type: 'png' });
  console.log('wrote', outPath);
} finally {
  await browser.close();
}
