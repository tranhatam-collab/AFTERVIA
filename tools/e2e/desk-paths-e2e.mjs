#!/usr/bin/env node
// E2E Chromium (E2E-WEB-03): các nhánh của Web Desk mà web-e2e.mjs chưa đi qua, trên bản build tĩnh phục vụ kèm đúng
// header bảo mật của apps/web/public/_headers (CSP thật), nối API cục bộ thật và DB _test.
// Bản build có phiên thử dùng NODE_ENV=development, vì đăng nhập thật chưa có (DEC03). Bản build production được kiểm riêng:
// token đặt tay trong sessionStorage phải bị bỏ qua. Mã T trong nhật ký chỉ nơi bước này bổ trợ; ma trận vẫn chỉ cập nhật từ Vitest.
// Chạy: npm run e2e:web (cả bộ) hoặc node tools/e2e/desk-paths-e2e.mjs. Dữ liệu tổng hợp; không in URL DB, khóa hay token.
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'vite';
import { assertTestDatabase } from '../db/migrate.mjs';
import { assertAccessible, assertNoSideScroll, createLedger } from './checks.mjs';
import {
  API,
  DESK_PORT,
  OUT,
  ROOT,
  UUID,
  adminQuery,
  apiJson,
  asActor,
  assertCaseUnchanged,
  attemptTransition,
  completedDocument,
  createOrganization,
  findItemId,
  insertUsers,
  loadPlaywright,
  resetDatabase,
  signIn,
  startApi,
  transition,
} from './lib.mjs';
import { serveBuild } from './static-server.mjs';

const VI = JSON.parse(readFileSync(join(ROOT, 'packages/i18n/src/vi.json'), 'utf8'));
const EN = JSON.parse(readFileSync(join(ROOT, 'packages/i18n/src/en.json'), 'utf8'));
const USERS = {
  customer: '00000000-0000-4000-8000-0000000000b1',
  partner: '00000000-0000-4000-8000-0000000000b2',
  merchantOwner: '00000000-0000-4000-8000-0000000000b3',
  merchantAgent: '00000000-0000-4000-8000-0000000000b4',
  stranger: '00000000-0000-4000-8000-0000000000b5',
};
const XSS_TITLE = '<img src=x onerror="window.__xss=1"><script>window.__xss=1</script>';
const LONG_TITLE = `Máy giặt lồng ngang ${'siêudài'.repeat(20)}`;
const STRANGER_TITLE = 'Món của người lạ';
const EXPORT_FILES = ['items.json', 'items.csv', 'granted_documents.json', 'granted_documents.csv', 'manifest.json'];

const check = (condition, message) => {
  if (!condition) throw new Error(message);
};

async function buildDesk(outDir, nodeEnv) {
  const before = process.env.NODE_ENV;
  process.env.NODE_ENV = nodeEnv;
  try {
    await build({ configFile: join(ROOT, 'apps/web/vite.config.ts'), mode: nodeEnv, logLevel: 'error', build: { outDir, emptyOutDir: true } });
  } finally {
    if (before === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = before;
  }
}

// Phiên hợp lệ nhưng phát từ 10 phút trước: lấy token thật, lùi cả iat và exp 10 phút (thời hạn không đổi, máy chủ chặn
// phiên dài quá mức), rồi ký lại bằng khóa thử của chính lần chạy này.
function agedToken(token, secret) {
  const [header, payload] = token.split('.');
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  const body = Buffer.from(JSON.stringify({ ...claims, iat: claims.iat - 600, exp: claims.exp - 600 })).toString('base64url');
  return `${header}.${body}.${createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url')}`;
}

async function main() {
  const dbUrl = process.env.TEST_DATABASE_URL ?? '';
  assertTestDatabase(dbUrl);
  mkdirSync(OUT, { recursive: true });
  const summary = { steps: [], ok: false };
  const log = (message) => {
    summary.steps.push(message);
    console.log(`ok: ${message}`);
  };
  const ledger = createLedger();
  const secret = randomBytes(32).toString('hex');
  let api;
  let site;
  let browser;
  try {
    await resetDatabase(dbUrl);
    await insertUsers(dbUrl, USERS);
    api = startApi(dbUrl, secret);
    const devDir = join(OUT, 'desk-dev');
    const prodDir = join(OUT, 'desk-prod');
    await buildDesk(devDir, 'development');
    await buildDesk(prodDir, 'production');
    await api.healthy;
    const tokens = {};
    for (const [name, id] of Object.entries(USERS)) tokens[name] = await signIn(id);
    const orgId = await createOrganization(tokens, USERS.merchantAgent);
    await apiJson('POST', '/v1/items', tokens.stranger, { title: STRANGER_TITLE });
    browser = await loadPlaywright().chromium.launch();

    const open = async (label, token, options = {}) => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'vi-VN', ...options });
      await context.addInitScript((value) => window.sessionStorage.setItem('aftervia.dev.token', value), token);
      const page = await context.newPage();
      page.setDefaultTimeout(10_000);
      await ledger.attach(page, label);
      await page.goto(site.origin);
      return page;
    };
    const press = (page, name) => page.getByRole('button', { name, exact: true }).click();
    const see = (page, text) => page.getByText(text, { exact: true }).waitFor();
    const countItems = async (title) => (await adminQuery(dbUrl, 'select count(*)::int as n from public.items where title = $1', [title]))[0].n;

    // 1. Bản production bỏ qua token đặt tay và không gọi API nào.
    site = await serveBuild({ dir: prodDir, port: DESK_PORT, apiTarget: API });
    const signedOut = await browser.newContext({ locale: 'vi-VN' });
    await signedOut.addInitScript((value) => window.sessionStorage.setItem('aftervia.dev.token', value), tokens.customer);
    const prodPage = await signedOut.newPage();
    prodPage.setDefaultTimeout(10_000);
    await ledger.attach(prodPage, 'production');
    const prodCalls = [];
    prodPage.on('request', (r) => r.url().includes('/v1/') && prodCalls.push(r.url()));
    const answer = await prodPage.goto(site.origin);
    check(answer.headers()['content-security-policy']?.includes("default-src 'none'"), 'the build is not served with its CSP');
    await see(prodPage, VI['common.denied']);
    await prodPage.locator('[name="title"]').fill('Không được gửi');
    await press(prodPage, VI['desk.item.submit']);
    await see(prodPage, VI['desk.result.denied']);
    check(prodCalls.length === 0, `the signed-out production build called the API ${prodCalls.length} times`);
    await signedOut.close();
    await site.close();
    log('bản build production: token đặt tay trong sessionStorage bị bỏ qua, không có yêu cầu nào tới API (T04)');

    site = await serveBuild({ dir: devDir, port: DESK_PORT, apiTarget: API });
    const customer = await open('customer', tokens.customer);
    await see(customer, VI['common.empty']);

    // 2. Chỉ dùng bàn phím: tab tới ô tên, gõ, Enter để gửi.
    for (let i = 0; i < 12 && (await customer.evaluate(() => document.activeElement?.getAttribute('name'))) !== 'title'; i += 1) await customer.keyboard.press('Tab');
    check((await customer.evaluate(() => document.activeElement?.getAttribute('name'))) === 'title', 'the title field is not reachable with Tab');
    await customer.keyboard.type(LONG_TITLE);
    await customer.keyboard.press('Enter');
    await see(customer, VI['desk.item.added']);
    await see(customer, LONG_TITLE);
    log('thêm món chỉ bằng bàn phím: Tab tới ô tên, gõ, Enter (T33)');

    // 3. Nội dung có thẻ HTML hiện thành chữ, không chạy.
    await customer.locator('[name="title"]').fill(XSS_TITLE);
    await press(customer, VI['desk.item.submit']);
    await see(customer, XSS_TITLE);
    check((await customer.evaluate(() => window.__xss)) === undefined && (await customer.locator('.items img, .items script').count()) === 0, 'markup in a title was interpreted');
    log('tên món chứa <img onerror> và <script> hiện nguyên chữ, không có mã nào chạy (T38)');

    // 4. Máy chủ đã ghi nhưng phản hồi mất: gửi lại cùng nội dung chỉ để lại một món.
    const lostTitle = 'Tủ lạnh mất phản hồi';
    let dropped = 0;
    await customer.route('**/v1/items', async (route) => {
      if (route.request().method() !== 'POST' || dropped > 0) return route.continue();
      dropped += 1;
      const reached = await route.fetch();
      check(reached.ok(), `the dropped request got ${reached.status()}`);
      return route.abort('failed');
    });
    ledger.expect('ERR_FAILED');
    await customer.locator('[name="title"]').fill(lostTitle);
    await press(customer, VI['desk.item.submit']);
    await see(customer, VI['desk.result.error']);
    check((await countItems(lostTitle)) === 1, 'the first request did not reach the database');
    await press(customer, VI['desk.item.submit']);
    await see(customer, VI['desk.item.added']);
    check((await countItems(lostTitle)) === 1, 'the resend created a second item');
    await customer.unroute('**/v1/items');
    log('mất phản hồi sau khi máy chủ đã ghi: Desk báo chưa xác nhận, gửi lại vẫn chỉ có một món (T10)');

    // 5. Ngoại tuyến: giữ danh sách cũ, không báo thành công, không ghi gì; có mạng lại thì gửi được.
    const offlineTitle = 'Lò vi sóng ngoại tuyến';
    await customer.context().setOffline(true);
    await see(customer, VI['common.offline']);
    await see(customer, lostTitle);
    ledger.expect('ERR_INTERNET_DISCONNECTED');
    await customer.locator('[name="title"]').fill(offlineTitle);
    await press(customer, VI['desk.item.submit']);
    await see(customer, VI['desk.result.offline']);
    check((await countItems(offlineTitle)) === 0, 'an item was stored while offline');
    await customer.context().setOffline(false);
    await customer.getByText(VI['common.offline'], { exact: true }).waitFor({ state: 'detached' });
    await press(customer, VI['desk.item.submit']);
    await see(customer, offlineTitle);
    check((await countItems(offlineTitle)) === 1, 'the item was not stored exactly once after reconnecting');
    log('ngoại tuyến trên Desk: danh sách cũ còn, gửi bị báo chưa gửi được; có mạng lại thì gửi thành công đúng một món');

    // 6. Case: chuyển sai trạng thái, sai vai trò và người ngoài đều bị từ chối; case không đổi.
    const itemId = await findItemId(tokens.customer, offlineTitle);
    const opened = new Set();
    const openCase = async (description) => {
      await customer.locator('[name="itemId"]').fill(itemId);
      await customer.locator('[name="organizationId"]').fill(orgId);
      await customer.locator('[name="description"]').fill(description);
      await press(customer, VI['desk.case.open']);
      // Thông báo của case trước còn trên màn hình cho tới khi có thông báo mới, nên chờ tới khi thấy một mã chưa gặp.
      const notice = customer.getByText(/^Đã mở case [0-9a-f-]{36}\./);
      for (let i = 0; i < 100; i += 1) {
        const id = (await notice.count()) === 0 ? undefined : (await notice.textContent()).match(UUID)[0];
        if (id !== undefined && !opened.has(id)) {
          opened.add(id);
          return id;
        }
        await customer.waitForTimeout(50);
      }
      throw new Error(`the Desk did not confirm the case "${description}"`);
    };
    const caseId = await openCase('Lò không nóng (E2E nhánh)');
    const docId = await completedDocument(dbUrl, USERS.customer);
    await asActor(dbUrl, USERS.customer, (c) => c.query('select public.attach_case_evidence($1::uuid, $2::uuid)', [caseId, docId]));
    await asActor(dbUrl, USERS.customer, (c) => c.query("select public.invite_case_participant($1::uuid, $2::uuid, now() + interval '1 day')", [caseId, USERS.partner]));
    await transition(customer, dbUrl, caseId, { nextState: 'submitted', reason: 'Gửi (E2E nhánh)' });

    const merchant = await open('merchant', tokens.merchantAgent);
    ledger.expect(409);
    await attemptTransition(merchant, caseId, { expectedVersion: 2, nextState: 'closed', reason: 'Nhảy cóc (E2E)' });
    await see(merchant, VI['desk.result.conflict.state']);
    await assertCaseUnchanged(dbUrl, caseId, 'submitted', 2);
    ledger.expect(403);
    await attemptTransition(customer, caseId, { expectedVersion: 2, nextState: 'triaged', reason: 'Khách tự phân loại (E2E)' });
    await see(customer, VI['desk.result.denied']);
    await assertCaseUnchanged(dbUrl, caseId, 'submitted', 2);
    const stranger = await open('stranger', tokens.stranger);
    check((await stranger.getByText(offlineTitle, { exact: true }).count()) === 0, 'a stranger sees the customer item');
    ledger.expect(404);
    await attemptTransition(stranger, caseId, { expectedVersion: 2, nextState: 'withdrawn', reason: 'Người lạ rút case (E2E)' });
    await see(stranger, VI['desk.result.denied']);
    await assertCaseUnchanged(dbUrl, caseId, 'submitted', 2);
    log('chuyển sai trạng thái (409), sai vai trò (403) và người ngoài (404) đều bị từ chối; case vẫn submitted, phiên bản 2 (T04, T06, T17)');

    // 7. Vòng chờ khách rồi mở lại: outcome cũ được giữ tới khi có outcome mới, sự kiện ghi đúng loại reopen.
    await transition(merchant, dbUrl, caseId, { nextState: 'triaged', reason: 'Phân loại' });
    await transition(merchant, dbUrl, caseId, { nextState: 'waiting_customer', reason: 'Cần thêm ảnh' });
    await transition(customer, dbUrl, caseId, { nextState: 'waiting_merchant', reason: 'Đã bổ sung' });
    await transition(merchant, dbUrl, caseId, { nextState: 'in_progress', reason: 'Đang sửa' });
    await transition(merchant, dbUrl, caseId, { nextState: 'resolved', outcome: 'repaired', reason: 'Đã sửa' });
    await transition(customer, dbUrl, caseId, { nextState: 'triaged', reason: 'Vẫn hỏng, mở lại' });
    const [reopened] = await adminQuery(dbUrl, 'select c.status, c.outcome, e.type, e.actor_role from public.cases c join public.case_events e on e.case_id = c.id and e.version = c.version where c.id = $1', [caseId]);
    check(reopened.status === 'triaged' && reopened.outcome === 'repaired' && reopened.type === 'reopen' && reopened.actor_role === 'customer', `reopen stored ${JSON.stringify(reopened)}`);
    await transition(merchant, dbUrl, caseId, { nextState: 'in_progress', reason: 'Kiểm lại' });
    await transition(merchant, dbUrl, caseId, { nextState: 'resolved', outcome: 'replaced', reason: 'Đổi máy' });
    await transition(merchant, dbUrl, caseId, { nextState: 'closed', reason: 'Khách đồng ý' });
    const [closed] = await adminQuery(dbUrl, 'select status, outcome, version from public.cases where id = $1', [caseId]);
    check(closed.status === 'closed' && closed.outcome === 'replaced' && closed.version === 11, `the case ended as ${JSON.stringify(closed)}`);
    log('chờ khách, khách bổ sung, giải quyết, khách mở lại (giữ outcome cũ), giải quyết lần hai và đóng: phiên bản 11 (T20)');

    // 8. Rút case: dừng theo yêu cầu, không có outcome, không đi tiếp được.
    const withdrawnId = await openCase('Đổi ý (E2E nhánh)');
    await transition(customer, dbUrl, withdrawnId, { nextState: 'withdrawn', reason: 'Không cần nữa' });
    ledger.expect(409);
    await attemptTransition(customer, withdrawnId, { expectedVersion: 2, nextState: 'submitted', reason: 'Gửi lại sau khi rút' });
    await see(customer, VI['desk.result.conflict.state']);
    await assertCaseUnchanged(dbUrl, withdrawnId, 'withdrawn', 2);
    log('khách rút case; case đã rút không gửi lại được (T17)');

    // 9. Chia rồi thu hồi quyền: người nhận mất quyền ngay; người khác không thu hồi được.
    const grantCase = await openCase('Chia tài liệu (E2E nhánh)');
    await asActor(dbUrl, USERS.customer, (c) => c.query('select public.attach_case_evidence($1::uuid, $2::uuid)', [grantCase, docId]));
    await asActor(dbUrl, USERS.customer, (c) => c.query("select public.invite_case_participant($1::uuid, $2::uuid, now() + interval '1 day')", [grantCase, USERS.partner]));
    const allowed = async (userId) =>
      (await asActor(dbUrl, userId, (c) => c.query('select out_allowed from public.check_document_access($1::uuid, $2::uuid)', [grantCase, docId]))).rows[0].out_allowed;
    await customer.locator('[name="grantCaseId"]').fill(grantCase);
    await customer.locator('[name="documentId"]').fill(docId);
    await customer.locator('[name="recipientId"]').fill(USERS.partner);
    await press(customer, VI['desk.grant.submit']);
    const granted = customer.getByText(/Đã chia tài liệu\. Mã quyền: [0-9a-f-]{36}\./);
    await granted.waitFor();
    const grantId = (await granted.textContent()).match(UUID)[0];
    check((await allowed(USERS.partner)) === true && (await allowed(USERS.stranger)) === false, 'the grant does not match its recipient');
    const revoke = async (page) => {
      await page.locator('[name="revokeCaseId"]').fill(grantCase);
      await page.locator('[name="grantId"]').fill(grantId);
      await press(page, VI['desk.revoke.submit']);
    };
    ledger.expect(404);
    await revoke(stranger);
    await stranger.locator('section', { has: stranger.getByRole('heading', { name: VI['desk.revoke.heading'], exact: true }) }).getByText(VI['desk.result.denied'], { exact: true }).waitFor();
    check((await allowed(USERS.partner)) === true, 'a stranger revoked the grant');
    await revoke(customer);
    await see(customer, VI['desk.revoke.revoked'].replace('{id}', grantId));
    check((await allowed(USERS.partner)) === false, 'the partner still has access after the revocation');
    log('chia rồi thu hồi trên Desk: người nhận mất quyền ngay; người lạ thử thu hồi thì bị từ chối (T07, T08)');

    // 10. Tải gói xuất: năm tệp, khớp SHA-256 trong manifest, chỉ có món của chính khách; người khác và gói hết hạn bị từ chối.
    await press(customer, VI['desk.export.submit']);
    const exported = customer.getByText(/Đã tạo gói xuất [0-9a-f-]{36}\. Trạng thái: Đã xong\./);
    await exported.waitFor();
    const jobId = (await exported.textContent()).match(UUID)[0];
    const files = {};
    for (const file of EXPORT_FILES) {
      await press(customer, VI['desk.export.download'].replace('{file}', file));
      const link = customer.getByRole('link', { name: VI['desk.export.save'].replace('{file}', file), exact: true });
      const [download] = await Promise.all([customer.waitForEvent('download'), link.click()]);
      check(download.suggestedFilename() === file, `the browser saved ${download.suggestedFilename()} instead of ${file}`);
      files[file] = readFileSync(await download.path());
    }
    const manifest = JSON.parse(files['manifest.json'].toString('utf8'));
    check(manifest.files.length === 4, 'the manifest does not list four files');
    for (const entry of manifest.files) {
      check(createHash('sha256').update(files[entry.path]).digest('hex') === entry.sha256, `${entry.path} does not match its SHA-256 in the manifest`);
    }
    const itemsText = files['items.json'].toString('utf8');
    for (const title of [LONG_TITLE, lostTitle, offlineTitle]) check(itemsText.includes(title), `the export misses "${title}"`);
    for (const file of EXPORT_FILES) check(!files[file].toString('utf8').includes(STRANGER_TITLE), `${file} contains an item of another account`);
    const [{ n: audited }] = await adminQuery(dbUrl, "select count(*)::int as n from public.audit_events where action = 'export.download' and object_id = $1 and actor_user_id = $2", [jobId, USERS.customer]);
    check(audited === 5, `the audit log has ${audited} downloads, expected 5`);
    const foreign = await fetch(`${API}/v1/exports/${jobId}/files/items.json`, { headers: { authorization: `Bearer ${tokens.stranger}` } });
    check(foreign.status === 404, `another account got ${foreign.status} for the package`);
    log('tải đủ 5 tệp của gói xuất trên Desk: khớp SHA-256 trong manifest, không lẫn món người khác, 5 dòng audit; tài khoản khác nhận 404 (T24, D17)');

    await adminQuery(dbUrl, "update public.export_bodies set expires_at = now() - interval '1 second' where job_id = $1", [jobId]);
    ledger.expect(404);
    await press(customer, VI['desk.export.download'].replace('{file}', 'items.csv'));
    await see(customer, VI['desk.export.unavailable']);
    check((await customer.getByRole('link').count()) === 0, 'an expired package still offers a file to save');
    log('gói hết hạn: Desk nói rõ và không còn liên kết lưu tệp (T24)');

    // 11. Xóa tài khoản đòi phiên mới: phiên phát 10 phút trước bị từ chối và không ghi yêu cầu nào.
    const aged = await open('aged', agedToken(tokens.stranger, secret));
    await see(aged, STRANGER_TITLE);
    ledger.expect(401);
    await aged.locator('[name="deletionConfirm"]').fill(VI['privacy.delete.confirm.word']);
    await press(aged, VI['privacy.delete.submit']);
    await see(aged, VI['privacy.delete.reauth']);
    const [{ n: deletions }] = await adminQuery(dbUrl, 'select count(*)::int as n from public.account_deletion_requests');
    check(deletions === 0, 'a stale session created a deletion request');
    log('xóa tài khoản với phiên phát 10 phút trước: vẫn xem được món, nhưng yêu cầu xóa bị 401 và không được ghi (T25)');

    // 12. VI và EN, máy bàn và 390 px, sáng và tối: axe không vi phạm, không cuộn ngang, không sót tiếng Việt ở bản EN.
    for (const colorScheme of ['light', 'dark']) {
      for (const width of [1280, 390]) {
        await customer.setViewportSize({ width, height: 900 });
        await customer.emulateMedia({ colorScheme });
        for (const [locale, words] of [['vi', VI], ['en', EN]]) {
          await press(customer, words[`locale.${locale}`]);
          await customer.getByRole('heading', { name: words['privacy.delete.heading'], exact: true }).waitFor();
          check((await customer.evaluate(() => document.documentElement.lang)) === locale, `the page language is not ${locale}`);
          await assertAccessible(customer, `Desk ${locale} ${width}px ${colorScheme}`);
          await assertNoSideScroll(customer, `Desk ${locale} ${width}px`);
          if (width === 390) await customer.screenshot({ path: join(OUT, `desk-paths-${locale}-${colorScheme}.png`), fullPage: true });
        }
      }
    }
    const headings = await customer.getByRole('heading').allTextContents();
    check(headings.length > 0 && headings.every((h) => !/[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]/i.test(h)), `Vietnamese headings remain in English: ${headings.join(' | ')}`);
    log('Desk VI/EN ở 1280 và 390 px, nền sáng và tối: axe 0 vi phạm trên 8 màn, không cuộn ngang (T32, T33)');

    summary.consoleErrors = ledger.assertClean();
    log(`không có lỗi trang, vi phạm CSP hay lỗi console ngoài dự kiến (${Object.entries(summary.consoleErrors).map(([k, n]) => `${k}×${n}`).join(', ')})`);
    summary.ok = true;
  } finally {
    await browser?.close().catch(() => {});
    await site?.close().catch(() => {});
    if (api) {
      await api.stop().catch(() => {});
      writeFileSync(join(OUT, 'desk-paths-api.log'), api.output());
    }
    writeFileSync(join(OUT, 'desk-paths-summary.json'), JSON.stringify(summary, null, 2));
  }
}

main().then(
  () => console.log('E2E-WEB-03: đạt'),
  (error) => {
    console.error(`E2E-WEB-03: lỗi: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  },
);
