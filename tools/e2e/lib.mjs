// Phần dùng chung của các bộ E2E trình duyệt (tách từ web-e2e.mjs, E2E-ALL 25/12/2026): cổng, DB _test, API cục bộ,
// Playwright, trang Desk có phiên, và thao tác trên form chuyển trạng thái. Dữ liệu tổng hợp; không in URL DB, khóa hay token.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { applyMigrations, applyShim } from '../db/migrate.mjs';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const OUT = join(ROOT, '.loop', 'e2e');
const API_PORT = parseApiPort(process.env.AFTERVIA_E2E_API_PORT);
export const DESK_PORT = parseDeskPort(process.env.AFTERVIA_E2E_DESK_PORT);
export const API = `http://127.0.0.1:${API_PORT}`;
export const DESK = `http://127.0.0.1:${DESK_PORT}`;
export const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/;
export const STATUS_LABEL = {
  submitted: 'Đã gửi',
  triaged: 'Đã phân loại',
  waiting_customer: 'Chờ khách hàng',
  waiting_merchant: 'Chờ bên bán',
  in_progress: 'Đang xử lý',
  resolved: 'Đã giải quyết',
  closed: 'Đã đóng',
  withdrawn: 'Đã rút',
};

// Cổng hợp lệ: số nguyên 1024–65535. Giá trị sai thì dừng ngay, không mở cổng nào.
function parseApiPort(raw) {
  if (raw === undefined || raw === '') return 8787;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error('AFTERVIA_E2E_API_PORT must be an integer from 1024 to 65535');
  }
  return port;
}

function parseDeskPort(raw) {
  if (raw === undefined || raw === '') return 5173;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error('AFTERVIA_E2E_DESK_PORT must be an integer from 1024 to 65535');
  }
  return port;
}

export async function resetDatabase(dbUrl) {
  const client = new pg.Client({ connectionString: dbUrl });
  await client.connect();
  try {
    await client.query('drop schema if exists public cascade');
    await client.query('drop schema if exists auth cascade');
    await client.query('drop schema if exists aftervia_meta cascade');
    await client.query('create schema public');
    await applyShim(client);
    await applyMigrations(client);
  } finally {
    await client.end();
  }
}

export async function insertUsers(dbUrl, users) {
  const client = new pg.Client({ connectionString: dbUrl });
  await client.connect();
  try {
    for (const [name, id] of Object.entries(users)) {
      await client.query('insert into auth.users (id, email) values ($1, $2)', [id, `${name}@e2e.test.invalid`]);
    }
  } finally {
    await client.end();
  }
}

// Chạy một khối dưới vai trò người dùng (như PostgREST), trong một transaction. Chỉ dùng để chuẩn bị và kiểm tra dữ liệu.
export async function asActor(dbUrl, userId, run) {
  const client = new pg.Client({ connectionString: dbUrl });
  await client.connect();
  try {
    await client.query('begin');
    await client.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: userId, role: 'authenticated' })]);
    await client.query('set local role authenticated');
    try {
      const result = await run(client);
      await client.query('commit');
      return result;
    } catch (error) {
      await client.query('rollback');
      throw error;
    }
  } finally {
    await client.end();
  }
}

export async function adminQuery(dbUrl, sql, params = []) {
  const client = new pg.Client({ connectionString: dbUrl });
  await client.connect();
  try {
    return (await client.query(sql, params)).rows;
  } finally {
    await client.end();
  }
}

// Tài liệu đã tải xong, quét bởi scanner không khả dụng: trạng thái được phép làm bằng chứng (như các kiểm thử HTTP).
export async function completedDocument(dbUrl, userId) {
  const doc = await asActor(dbUrl, userId, async (c) => (await c.query("select out_document_id from public.create_upload_ticket('image/png', 4096)")).rows[0].out_document_id);
  await asActor(dbUrl, userId, (c) =>
    c.query("select public.record_upload_inspection($1, 'SCANNER_UNAVAILABLE', 'scanner_unavailable', 'image/png', 4096)", [doc]),
  );
  await asActor(dbUrl, userId, (c) => c.query('select public.complete_upload($1, $2, $3, $4)', [doc, 'e2e-doc-1', 'c'.repeat(64), 4096]));
  return doc;
}

export async function apiJson(method, path, token, body) {
  const headers = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await response.text();
  if (!response.ok) throw new Error(`${method} ${path} returned ${response.status}`);
  return text ? JSON.parse(text) : null;
}

export async function signIn(userId) {
  return (await apiJson('POST', '/v1/dev/sign-in', null, { user_id: userId })).access_token;
}

export async function createOrganization(tokens, agentId) {
  const org = await apiJson('POST', '/v1/organizations', tokens.merchantOwner, { legal_name: 'Cửa hàng E2E', country: 'VN' });
  await apiJson('POST', `/v1/organizations/${org.id}/members`, tokens.merchantOwner, { user_id: agentId, role: 'agent' });
  return org.id;
}

export async function findItemId(token, title) {
  const body = await apiJson('GET', '/v1/items', token);
  const items = Array.isArray(body) ? body : body.items;
  const found = Array.isArray(items) ? items.find((item) => item.title === title) : undefined;
  if (!found) throw new Error('the new item is not listed by the API');
  return found.id;
}

export function startApi(dbUrl, secret) {
  const child = spawn(process.execPath, [join(ROOT, 'tools/dev/api-local.mjs')], {
    cwd: ROOT,
    env: { ...process.env, AFTERVIA_LOCAL_DATABASE_URL: dbUrl, AFTERVIA_LOCAL_JWT_SECRET: secret, AFTERVIA_LOCAL_PORT: String(API_PORT) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  child.stdout.on('data', (chunk) => {
    output += chunk;
  });
  child.stderr.on('data', (chunk) => {
    output += chunk;
  });
  const stop = () =>
    new Promise((resolve) => {
      if (child.exitCode !== null) return resolve();
      child.once('exit', () => resolve());
      child.kill('SIGTERM');
    });
  const healthy = (async () => {
    for (let attempt = 0; attempt < 80; attempt += 1) {
      if (child.exitCode !== null) throw new Error(`the API stopped early: ${output.slice(-300)}`);
      try {
        if ((await fetch(`${API}/healthz`)).ok) return;
      } catch {
        // chưa nghe: thử lại
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw new Error('the API did not become healthy');
  })();
  return { stop, healthy, output: () => output };
}

export function loadPlaywright() {
  const require = createRequire(import.meta.url);
  const target = process.env.AFTERVIA_E2E_PLAYWRIGHT || 'playwright';
  try {
    return require(target);
  } catch {
    throw new Error(`Playwright could not be loaded from "${target}"; set AFTERVIA_E2E_PLAYWRIGHT to the playwright package directory`);
  }
}

export async function newDeskPage(browser, token, summary, label) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'vi-VN' });
  await context.addInitScript((value) => {
    window.sessionStorage.setItem('aftervia.dev.token', value);
  }, token);
  const page = await context.newPage();
  page.on('pageerror', (error) => summary.pageErrors.push(`${label}: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') summary.consoleErrors.push(`${label}: ${message.text()}`);
  });
  return { context, page };
}

// Đọc phiên bản hiện tại từ DB rồi điền vào ô phiên bản, để bước chuyển không phụ thuộc vào trạng thái form.
export async function transition(page, dbUrl, caseId, { nextState, outcome, reason }) {
  const [{ version }] = await adminQuery(dbUrl, 'select version from public.cases where id = $1', [caseId]);
  await page.locator('[name="caseId"]').fill(caseId);
  await page.locator('[name="expectedVersion"]').fill(String(version));
  await page.locator('[name="nextState"]').selectOption(nextState);
  if (outcome !== undefined) await page.locator('[name="outcome"]').selectOption(outcome);
  await page.locator('[name="reason"]').fill(reason);
  await page.getByRole('button', { name: 'Chuyển trạng thái', exact: true }).click();
  await page.getByText(`Đã chuyển sang ${STATUS_LABEL[nextState]}. Phiên bản mới: ${version + 1}.`, { exact: true }).waitFor();
}

// Điền form chuyển trạng thái đúng như người dùng nhập (không đọc phiên bản từ DB) rồi bấm gửi. Không chờ kết quả.
export async function attemptTransition(page, caseId, { expectedVersion, nextState, outcome, reason }) {
  await page.locator('[name="caseId"]').fill(caseId);
  await page.locator('[name="expectedVersion"]').fill(String(expectedVersion));
  await page.locator('[name="nextState"]').selectOption(nextState);
  if (outcome !== undefined) await page.locator('[name="outcome"]').selectOption(outcome);
  await page.locator('[name="reason"]').fill(reason);
  await page.getByRole('button', { name: 'Chuyển trạng thái', exact: true }).click();
}

// Sau một lỗi có kiểm soát, case phải còn đúng trạng thái và phiên bản: lỗi không được ghi gì.
export async function assertCaseUnchanged(dbUrl, caseId, status, version) {
  const [row] = await adminQuery(dbUrl, 'select status, version from public.cases where id = $1', [caseId]);
  if (row.status !== status || row.version !== version) {
    throw new Error(`the case is ${row.status} at version ${row.version}, expected ${status} at version ${version}`);
  }
}
