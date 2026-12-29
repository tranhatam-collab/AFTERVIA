# Audit đến hiện tại và E2E toàn bộ để release — 25/12/2026

Yêu cầu của chủ dự án: "E2E ALL theo toàn bộ kế hoạch, audit kỹ đến hiện tại trước khi bắt đầu hoàn thành all E2E để release."

Kế hoạch đối chiếu: `docs/plan/12_LOOP_TO_GOLIVE_2026-11-23.md` (§1 định nghĩa go-live, §2 kiểm E2E cuối), báo cáo cổng `docs/evidence/GS-G1.md`, và gói việc go-live của Lane A `docs/plan/11_GO_LIVE_OWNER_PACKAGE_2026-12-13.md` (nhánh `ccr-4544c9f7-b1t50m`).

Máy chạy: container cloud mới, Node v22.23.5, Postgres 16.15 cục bộ (DB `aftervia_test`), Chromium revision 1243 của Playwright 1.63.0. Thời điểm: 25/12/2026, 05:49 đến 06:05 UTC.

## 1. Kết luận

**HOLD, chưa release được.** Toàn bộ kiểm thử trên máy đều đạt, nhưng hai nền tảng chạy thật đều đang bị khóa vì thanh toán:

1. **Vercel:** mọi deployment của project `groundstead` trả `HTTP 402 Payment Required`, `x-vercel-error: DEPLOYMENT_DISABLED`. Điều này gồm `groundstead.iai.one`, `groundstead.vercel.app` và preview. Landing L0 công khai từ 27/11 **hiện không truy cập được**.
2. **GitHub Actions:** run CI ngày 15/12 (`51f773b`) và 24/12 (`69492b8`) không chạy job nào. Annotation: "The job was not started because your account is locked due to a billing issue."

Thanh toán thuộc phạm vi chủ dự án. Phiên này không thanh toán, không đổi gói, không deploy và không sửa cấu hình Vercel hay GitHub.

## 2. Audit trạng thái (đọc từ remote, 25/12)

### 2.1 Nhánh và commit

| Nhánh | Head | Ngày | Ghi chú |
|---|---|---|---|
| `groundstead/g1-candidate-2026-12-04` | `69492b8` | 24/12 17:49Z | Bản ứng viên G1 mới nhất. Chứa `3581b25`, L0 (`96cb41a`…`7be15c7`), 20 thẻ EN/VI, trang cảnh báo, CI riêng, GS-115 (sinh khóa Ed25519). |
| `groundstead/loop-2026-12-03` | `cd7df52` | 03/12 | Đã gộp vào g1-candidate. |
| `groundstead/ui-l0-go-2026-11-27` | `7be15c7` | 27/11 | L0, đã gộp vào g1-candidate. |
| `groundstead/audit-fix-2026-11-23` | `df002b8` | 01/12 | Kế hoạch 12_LOOP; nội dung tương đương có trong g1-candidate (`3b5ba67`). |
| `ccr-8dbbf147-1ge7hc` (PR #2) | `3581b25` | 25/11 | Nhánh Lane G của phiên này, đi sau g1-candidate. |
| `ccr-4544c9f7-b1t50m` (PR #1) | `51f773b` | 15/12 | Lane A. Theo gói việc 15/12, Antigravity là writer duy nhất. |

PR #1, #2 và #3 vẫn ở trạng thái draft, chưa merge.

### 2.2 CI (GitHub check-runs)

| Commit | Kết quả | Nguyên nhân |
|---|---|---|
| `3581b25` | 3/3 xanh (25/11) | — |
| `e2d1cd9`…`025e655` (g1-candidate) | xanh (08/12) | — |
| `51f773b` (Lane A) | 3/3 failure sau 3 giây, 0 bước | tài khoản bị khóa vì thanh toán |
| `69492b8` (g1-candidate) | failure, 0 bước | như trên |

Hai commit head hiện tại **không có CI thật**. Cổng thay thế là cổng cục bộ (`docs/dev/LOCAL_GATE.md` của Lane A, `npm run verify` của Groundstead). Kết quả ở mục 3.

### 2.3 Vercel (project `groundstead`, team plan `pro`)

- Production hiện tại là `dpl_AmWZPzodd7h9bYvWuPykcwHMszh7` (27/11, mã `96cb41a`, nguồn CLI), READY, alias `groundstead.iai.one`. `ssoProtection` ở mức `all_except_custom_domains`.
- Preview G1 mới nhất là `dpl_GtqNMHkSvs1dTx1ScaNhieT34sd9` (04/12, mã `2e54150`). **Chưa có deployment nào của `69492b8`.**
- Lấy qua công cụ fetch của Vercel lúc 06:00–06:01Z, mọi URL đều trả 402 `DEPLOYMENT_DISABLED`:

| URL | Mã trả |
|---|---|
| `https://groundstead.iai.one/` | 402 |
| `https://groundstead.iai.one/vi/` | 402 |
| `https://groundstead.vercel.app/en/` | 402 |
| `https://groundstead-m1daw3w3g-tranhatam-6714s-projects.vercel.app/vi/` (preview G1) | 402 |

- Từ sandbox không kiểm ẩn danh trực tiếp được: proxy của phiên này không cho phép host `groundstead.iai.one`. Mã 402 trên đến từ edge của Vercel (`server: Vercel`, `x-vercel-id: iad1::…`), không phải từ mã nguồn.
- Vì lý do thanh toán, phiên này **không** tạo deployment mới cho `69492b8`.

### 2.4 Kế hoạch, backlog và ma trận (trên `69492b8`)

- `backlog.mjs validate`: 87 task hợp lệ. Gồm 40 DONE, 33 TODO, 14 WAITING_HUMAN.
- `decide` trả `STOP_STUCK`: mọi task AUTO còn lại đều đứng sau `GS-G1-GO`/`GS-G2-GO` hoặc sau task HUMAN. Không còn task máy nào sẵn sàng.
- `matrix.mjs summary` (37 GT): 23 PASS, 13 NOT_RUN, 1 MANUAL_PENDING (GT36). Độ phủ: 1 FULL, 22 PARTIAL, 14 NONE.
- Ma trận gốc AFTERVIA (`51f773b`, 46 T): 36 PASS, 7 NOT_RUN (T01, T02, T23, T34, T35, T36, T44), 3 MANUAL_PARTIAL (T21, T26, T40).

## 3. E2E đã chạy (25/12)

### 3.1 Groundstead, `69492b8`

| Bước | Lệnh | Kết quả |
|---|---|---|
| Cài | `npm ci` | exit 0 |
| Kiểm lỗ hổng | `npm audit --omit=dev` | 0 vulnerabilities (next 16.4.6, react 19.3.1) |
| Cổng đầy đủ | `npm run verify` | **exit 0, 94 giây** |

Chi tiết `npm run verify`:
- quét bí mật 238 tệp;
- backlog 87 task;
- typecheck đạt;
- quét bundle preview 314 tệp, `check:browser` báo browser ready;
- **289/289** kiểm thử node, gồm 5 file E2E;
- **6/6** kiểm thử bản production;
- quét bundle production 124 tệp.

Trên bản production, postbuild ghi `UNSIGNED (no signing key)` cho cả en và vi. Điều này đúng thiết kế khi chưa có GS-H12.

E2E trên bản preview: chạy `npm run build:test` (gói en/vi 62 tệp mỗi gói, `signed` bằng khóa tạm, `sw.js trusted key set`), rồi chạy 5 file `smoke`, `offline`, `a11y`, `headers`, `alerts` ba lượt liên tiếp:

| Lượt | Kết quả | Thời gian |
|---|---|---|
| 1 | 43 đạt, 0 lỗi, 0 bỏ qua | 63 giây |
| 2 | 43 đạt, 0 lỗi, 0 bỏ qua | 67 giây |
| 3 | 43 đạt, 0 lỗi, 0 bỏ qua | 67 giây |

Nguồn cảnh báo thật: một lượt `tools/alerts/refresh.mjs`, ghi ra tệp nháp ngoài repo.
- GDACS `ok`, 133 cảnh báo công khai đang hiệu lực. Chỉ ghi số lượng, không trích nội dung.
- USGS `failed (no successful update yet)`. Host `earthquake.usgs.gov` không nằm trong danh sách mạng của phiên này. Ngày 03/12, trên máy chủ dự án, USGS ok (GS-110).
- Snapshot ghi trạng thái `failed`, không suy ra "an toàn". Đây đúng hành vi GT14.

### 3.2 AFTERVIA gốc (Lane A), `51f773b`

| Bước | Lệnh | Kết quả |
|---|---|---|
| Cài | `npm ci` | exit 0 |
| Kiểm lỗ hổng | `npm audit --omit=dev --audit-level=high` | exit 0 (dưới ngưỡng high) |
| Cổng đầy đủ | `npm run verify`, `TEST_DATABASE_URL` lấy từ `ci.yml` | **exit 0, 87 giây** |
| E2E web | `npm run e2e:web` ×3, `AFTERVIA_E2E_PLAYWRIGHT` trỏ Playwright 1.63.0 của `groundstead/` | **E2E-WEB-01 đạt ×3**, 15/15 bước mỗi lượt, 4–5 giây |

Chi tiết `npm run verify`:
- bundle khớp 69/69;
- quét bí mật 617 tệp;
- typecheck web và mobile;
- landing 13 tệp, build web, bundle Android (4/4 marker);
- vitest: 91 file đạt, 1 bỏ qua; 709 test đạt, 1 bỏ qua. Số bỏ qua giống báo cáo 13/12;
- `test:loop` 27/27.

Các bước của E2E web có T17, T18, T24 (xuất gói) và T25 (xóa tài khoản).

Ba bước cộng lại tương đương `npm run gate:local` của Lane A.

## 4. Cổng release theo kế hoạch

| # | Điều kiện (12_LOOP §1–§2, GS-G1, Lane A G4) | Trạng thái 25/12 | Ghi chú |
|---|---|---|---|
| 1 | Mã ứng viên xanh trên máy (verify + E2E) | **ĐẠT** | Mục 3, cả hai lane. |
| 2 | CI thật trên đúng SHA | **HOLD** | Actions bị khóa vì thanh toán. |
| 3 | L0: landing sống trên `groundstead.iai.one`, GT35 trên tên miền thật | **HOLD (sự cố)** | Trước đây đạt (27/11). Hiện 402 `DEPLOYMENT_DISABLED`. |
| 4 | Rollback: deployment trước READY và dùng được | **HOLD** | Các deployment cũ vẫn READY nhưng bị tắt ở mức tài khoản, nên rollback không khôi phục được. |
| 5 | Deployment của đúng ứng viên `69492b8` | **CHƯA CÓ** | Chờ tài khoản Vercel hoạt động lại. |
| 6 | Gói offline ký Ed25519 trên deployment | **CHỜ CHỦ DỰ ÁN (GS-H12)** | Đường ký đã chứng minh với khóa tạm; công cụ `tools/build/pack-keys.mjs` sẵn sàng. |
| 7 | 20 thẻ EN/VI có người duyệt | **CHỜ CHỦ DỰ ÁN (GS-H13/D-10)** | 20 thẻ đủ, cả 40 file vẫn `AI_DRAFT`. |
| 8 | Cảnh báo chạy định kỳ, một chu kỳ job thật | **CHỜ CHỦ DỰ ÁN (GS-053b/D-36)** | Lõi job và UI đã có; GDACS sống. Workflow `groundstead-alerts.yml` chưa dispatch được và Actions đang bị khóa. |
| 9 | Pháp lý đầy đủ cho G1 | **CHỜ CHỦ DỰ ÁN (GS-H08)** | GT36 MANUAL_PENDING. |
| 10 | Repo riêng | **CHỜ CHỦ DỰ ÁN (GS-H01 → GS-001)** | — |
| 11 | `GS-G1-GO` | **CHƯA** | Chỉ chủ dự án ghi, sau khi 2–10 xong. |
| 12 | Lane A G4: luật sư, reviewer độc lập, Supabase, StackHawk, staging, thiết bị thật | **CHỜ CHỦ DỰ ÁN** | Việc 1–6 của gói 13/12 còn nguyên. |

## 5. Việc của chủ dự án, theo thứ tự mở khóa

1. **Thanh toán Vercel** (team `tranhatam-6714s-projects`, plan pro). Việc này đưa `groundstead.iai.one` sống lại. Sau đó kiểm lại GT35 và rollback trên tên miền thật.
2. **Gỡ khóa thanh toán GitHub.** CI chạy lại trên `69492b8` và `51f773b`.
3. Sau 1 và 2: tạo preview của `69492b8`, kiểm route và header, rồi quyết có đưa G1 ra production hay không. Không tự thực hiện khi chưa có lệnh.
4. GS-H12 (khóa ký), GS-H13 (người duyệt), GS-053b (lịch cảnh báo), GS-H08, GS-H01, rồi `GS-G1-GO`.

## 6. Ghi chú về phiên

- Năm commit tài liệu cục bộ của phiên trước (audit 18/11, cổng go-live 25/11, biên bản deploy 26/11) chưa đẩy được vì lỗi 403, và đã mất khi container đổi. Các bản ghi L0 của chủ dự án ngày 27/11 (`GS-082-L0-2026-11-27.md`, `03_DECISIONS.md` D-39) đã thay thế nội dung đó, nên không dựng lại.
- Không in hay ghi bí mật. Khóa ký tạm do `with-test-pack-key.mjs` sinh trong lúc build và không ghi vào repo.
