#!/usr/bin/env node
// E2E Chromium cho landing (E2E-LANDING-01): build cả hai môi trường vào .loop/e2e, phục vụ kèm đúng _headers của build,
// rồi mở VI, EN và 404 ở máy bàn và 390 px, nền sáng và tối. Không cần cơ sở dữ liệu, không ra mạng.
// Chạy: npm run e2e:web (cả bộ) hoặc node tools/e2e/landing-e2e.mjs.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildLanding } from '../../apps/landing/build.mjs';
import { assertAccessible, assertNoSideScroll, createLedger } from './checks.mjs';
import { OUT, loadPlaywright } from './lib.mjs';
import { serveBuild } from './static-server.mjs';

const check = (condition, message) => {
  if (!condition) throw new Error(message);
};

async function main() {
  mkdirSync(OUT, { recursive: true });
  const summary = { steps: [], ok: false };
  const log = (message) => {
    summary.steps.push(message);
    console.log(`ok: ${message}`);
  };
  const ledger = createLedger();
  const sites = {};
  let browser;
  try {
    for (const env of ['preview', 'production']) {
      const dir = join(OUT, `landing-${env}`);
      buildLanding({ outDir: dir, siteEnv: env });
      sites[env] = await serveBuild({ dir, port: 0 });
    }
    browser = await loadPlaywright().chromium.launch();
    const context = await browser.newContext({ locale: 'vi-VN' });
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    await ledger.attach(page, 'landing');
    const outside = [];
    page.on('request', (r) => {
      const { protocol, origin } = new URL(r.url());
      if (protocol !== 'data:' && !Object.values(sites).some((s) => s.origin === origin)) outside.push(r.url());
    });

    // Chỉ mục: preview luôn noindex; production chỉ bỏ noindex ở trang thật, không bao giờ ở 404.
    const robots = () => page.evaluate(() => document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '');
    for (const path of ['/', '/en/']) {
      await page.goto(sites.preview.origin + path);
      check(/noindex/.test(await robots()), `preview ${path} can be indexed`);
      await page.goto(sites.production.origin + path);
      check(!/noindex/.test(await robots()), `production ${path} is noindex`);
    }
    log('bản preview noindex ở VI và EN; bản production cho phép lập chỉ mục');

    // Ngôn ngữ, chuyển ngôn ngữ bằng liên kết thật trên trang, và mọi liên kết nội bộ đều mở được.
    const { origin } = sites.preview;
    const toLocal = (href) => {
      const url = new URL(href, origin);
      return url.origin === origin ? url : null;
    };
    await page.goto(`${origin}/`);
    check((await page.evaluate(() => document.documentElement.lang)) === 'vi', 'the root page is not Vietnamese');
    await page.locator('a[hreflang="en"], a[lang="en"]').first().click();
    await page.waitForURL(/\/en\/?$/);
    check((await page.evaluate(() => document.documentElement.lang)) === 'en', 'the English link does not reach the English page');
    const outbound = new Set();
    let internal = 0;
    for (const path of ['/', '/en/']) {
      await page.goto(origin + path);
      for (const href of new Set(await page.locator('a[href]').evaluateAll((links) => links.map((a) => a.href)))) {
        const local = toLocal(href);
        if (local === null) {
          outbound.add(new URL(href).protocol === 'mailto:' ? 'mailto:' : new URL(href).origin);
          continue;
        }
        internal += 1;
        const response = await context.request.get(local.origin + local.pathname);
        check(response.ok(), `${path} links to ${local.pathname}, which answers ${response.status()}`);
        if (local.hash.length > 1 && local.pathname === path) {
          check((await page.locator(`[id="${decodeURIComponent(local.hash.slice(1))}"]`).count()) === 1, `${path} links to ${local.hash}, which does not exist`);
        }
      }
    }
    log(`liên kết chuyển VI sang EN chạy thật; ${internal} liên kết và neo nội bộ đều tới đích; liên kết ra ngoài: ${[...outbound].join(', ') || 'không có'}`);

    // Trang không tồn tại trả 404 kèm header bảo mật, và không cho lập chỉ mục.
    ledger.expect(404);
    const missing = await page.goto(`${sites.production.origin}/khong-ton-tai`);
    check(missing.status() === 404 && missing.headers()['content-security-policy']?.includes("script-src 'none'"), 'the 404 page is not a 404 with the CSP');
    check(/noindex/.test(await robots()), 'the production 404 page can be indexed');
    await assertAccessible(page, 'landing 404');
    log('trang 404 của bản production: mã 404, có CSP, noindex');

    // axe chạy bằng kênh gỡ lỗi của Playwright nên không cần nới script-src 'none'.
    for (const colorScheme of ['light', 'dark']) {
      for (const width of [1280, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme });
        for (const path of ['/', '/en/']) {
          await page.goto(origin + path);
          await page.evaluate(() => document.fonts.ready.then(() => undefined));
          await assertAccessible(page, `landing ${path} ${width}px ${colorScheme}`);
          await assertNoSideScroll(page, `landing ${path} ${width}px`);
          const broken = await page.evaluate(() => [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.src));
          check(broken.length === 0, `images do not load: ${broken.join(', ')}`);
        }
      }
    }
    log('VI/EN ở 1280, 390 và 320 px, nền sáng và tối: axe 0 vi phạm trên 12 màn, không cuộn ngang, ảnh tải đủ (T32, T33)');

    check(outside.length === 0, `the landing calls other hosts: ${[...new Set(outside)].join(', ')}`);
    summary.consoleErrors = ledger.assertClean();
    log('không gọi máy chủ nào khác; không có lỗi trang, vi phạm CSP hay lỗi console ngoài dự kiến');
    summary.ok = true;
  } finally {
    await browser?.close().catch(() => {});
    for (const site of Object.values(sites)) await site.close().catch(() => {});
    writeFileSync(join(OUT, 'landing-summary.json'), JSON.stringify(summary, null, 2));
  }
}

main().then(
  () => console.log('E2E-LANDING-01: đạt'),
  (error) => {
    console.error(`E2E-LANDING-01: lỗi: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  },
);
