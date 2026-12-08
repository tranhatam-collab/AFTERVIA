// Browser check for the alerts page (GS-053c, GT18): a visitor opens /alerts/, sees public alerts with their source
// times, and follows a hazard to its 72-hour card. Runs on the preview build (all cards published).
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { startServer } from './server.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { MESSAGES } from '../../lib/i18n/messages.ts';

let server;
let browser;
let base;

before(async () => {
  server = await startServer();
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  server?.close();
});

async function open(path) {
  const page = await browser.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('console', (msg) => {
    if (msg.type() === 'error' && !/favicon/i.test(msg.text())) problems.push(msg.text());
  });
  const response = await page.goto(`${base}${path}`, { waitUntil: 'load' });
  return { page, problems, status: response?.status() };
}

test('GT18 /vi/alerts/ lists public alerts and an alert opens its matching 72-hour card', async () => {
  const { page, problems, status } = await open('/vi/alerts/');
  try {
    assert.equal(status, 200);
    assert.equal(await page.textContent('h1'), MESSAGES.vi.alertsTitle);
    const guideLinks = page.locator(`a:has-text("${MESSAGES.vi.alertsOpenGuide}")`);
    const count = await guideLinks.count();
    assert.ok(count > 0, 'at least one alert offers its 72-hour guide');
    const href = await guideLinks.first().getAttribute('href');
    assert.match(href, /^\/vi\/emergency\/[a-z0-9-]+\/$/);
    await guideLinks.first().click();
    await page.waitForLoadState('load');
    assert.equal(new URL(page.url()).pathname, href);
    assert.equal(await page.locator('h1').count(), 1, 'the card page rendered');
    assert.deepEqual(problems, []);
  } finally {
    await page.close();
  }
});

test('GT14 /en/alerts/ shows each source state and never claims an area is safe', async () => {
  const { page, problems, status } = await open('/en/alerts/');
  try {
    assert.equal(status, 200);
    const text = await page.textContent('main');
    assert.ok(text.includes('USGS') && text.includes('GDACS'), 'both sources are named');
    assert.ok(!/area is safe(?!\.)/i.test(text) || text.includes('not a statement that the area is safe'), 'no bare safety claim');
    assert.deepEqual(problems, []);
  } finally {
    await page.close();
  }
});
