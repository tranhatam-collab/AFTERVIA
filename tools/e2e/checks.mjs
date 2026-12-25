// Kiểm dùng chung cho các trang E2E: sổ lỗi console, vi phạm CSP, axe trên bố cục thật và cuộn ngang.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const AXE_SOURCE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const AXE_RULES = { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } };

// Mọi lỗi console phải được khai trước. Trình duyệt ghi một lỗi cho mỗi phản hồi 4xx và mỗi yêu cầu mạng hỏng,
// nên một nhánh lỗi có chủ ý khai đúng số lỗi nó sinh ra; thừa hay thiếu một lỗi đều làm E2E thất bại.
export function createLedger() {
  const errors = [];
  const pageErrors = [];
  const violations = [];
  const expected = new Map();
  const classify = (text) =>
    text.match(/the server responded with a status of (\d{3})/)?.[1] ?? text.match(/net::(ERR_[A-Z_]+)/)?.[1] ?? `other: ${text}`;
  return {
    async attach(page, label) {
      page.on('pageerror', (error) => pageErrors.push(`${label}: ${error.message}`));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push({ label, kind: classify(message.text()) });
      });
      await page.exposeFunction('__e2eCspViolation', (text) => violations.push(`${label}: ${text}`));
      await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (event) => window.__e2eCspViolation(`${event.effectiveDirective} blocked ${event.blockedURI}`));
      });
    },
    expect(kind, count = 1) {
      expected.set(String(kind), (expected.get(String(kind)) ?? 0) + count);
    },
    assertClean() {
      if (pageErrors.length > 0) throw new Error(`page errors: ${pageErrors.join(' | ')}`);
      if (violations.length > 0) throw new Error(`CSP violations: ${violations.join(' | ')}`);
      const seen = new Map();
      for (const { kind } of errors) seen.set(kind, (seen.get(kind) ?? 0) + 1);
      for (const kind of new Set([...seen.keys(), ...expected.keys()])) {
        if ((seen.get(kind) ?? 0) !== (expected.get(kind) ?? 0)) {
          throw new Error(`console errors "${kind}": saw ${seen.get(kind) ?? 0}, expected ${expected.get(kind) ?? 0}`);
        }
      }
      return Object.fromEntries(expected);
    },
  };
}

export async function assertAccessible(page, name) {
  await page.evaluate(AXE_SOURCE);
  const violations = await page.evaluate(async (rules) => (await window.axe.run(document, rules)).violations.map((v) => `${v.id} (${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')})`), AXE_RULES);
  if (violations.length > 0) throw new Error(`axe on ${name}: ${violations.join('; ')}`);
}

export async function assertNoSideScroll(page, name) {
  const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  if (scroll > client) throw new Error(`${name} scrolls sideways: ${scroll}px of content in ${client}px`);
}
