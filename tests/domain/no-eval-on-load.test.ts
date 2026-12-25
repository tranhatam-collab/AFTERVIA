import { afterEach, describe, expect, it, vi } from 'vitest';

// E2E-WEB-03: Web Desk chạy dưới CSP script-src 'self', không có unsafe-eval. Một module của @aftervia/domain từng biên dịch
// schema (ajv sinh mã bằng new Function) ngay khi nạp, nên bản Desk production ra trang trắng. Nạp gói không được sinh mã.
describe('E2E-WEB-03 the shared domain package loads under a CSP without unsafe-eval', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('T38 importing @aftervia/domain generates no code; the extraction schema compiles only when it is first used', async () => {
    vi.resetModules();
    const RealFunction = globalThis.Function;
    let generated = 0;
    vi.stubGlobal(
      'Function',
      new Proxy(RealFunction, {
        construct(target, args) {
          generated += 1;
          return Reflect.construct(target, args) as object;
        },
      }),
    );
    const domain = await import('@aftervia/domain');
    expect(domain.CASE_STATES.length).toBeGreaterThan(0);
    expect(generated).toBe(0);
    // Đối chứng: phép đếm thật sự bắt được ajv, nên số 0 ở trên có nghĩa.
    expect(domain.validateExtraction({}, { expectedDocumentId: 'x' }).ok).toBe(false);
    expect(generated).toBeGreaterThan(0);
  });
});
