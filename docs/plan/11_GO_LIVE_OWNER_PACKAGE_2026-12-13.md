# Gói việc cho chủ dự án — đường tới go-live AFTERVIA (13/12/2026)

Lập sau khi chủ dự án duyệt Luồng 1/2/3A ngày 13/12/2026. Đây là danh sách việc CHỈ chủ dự án
làm được (pháp lý, con người, tài khoản, thiết bị thật). Mỗi mục ghi: cần gì → làm thế nào →
mở khóa gì → lane kỹ thuật làm gì ngay sau.

Khóa và mật khẩu LUÔN đặt qua biến môi trường / secret store, KHÔNG dán vào chat, không ghi
vào repo.

## Đã xong phía kỹ thuật (13/12/2026, nhánh `ccr-4544c9f7-b1t50m`)

- `gate:local` xanh toàn bộ: verify (bundle 69/69, secrets 612 tệp, typecheck, build landing
  13 tệp, build web, vitest 708 pass/1 skip, loop 27/27), `npm audit --omit=dev
  --audit-level=high` PASS (còn 4 moderate dưới ngưỡng), `e2e:web` E2E-WEB-01 đạt trên cổng
  tùy chọn `AFTERVIA_E2E_API_PORT`/`AFTERVIA_E2E_DESK_PORT`.
- Landing preview trên Cloudflare Pages: https://preview.aftervia.pages.dev (noindex,
  project `aftervia` thuộc account Hoichamdkb `b32e2fd7`). Production giữ HOLD.
- Quyết định đã ghi vào `06_DECISION_QUEUE.md`: D3=Supabase, D16=A, D17=1, D19=a.
- Route tải gói xuất theo D17 đã hiện thực: `GET /v1/exports/{job_id}/files/{path}`
  (migration 0034, 2 kiểm thử mới, hợp đồng OpenAPI nay 14 thao tác).

## Việc 1 — Gửi luật sư (chặn G4, làm sớm nhất)

- **Cần:** chuyển `docs/legal/DRAFT_danh-muc-xoa-va-giu-lai.md` cho luật sư; nhận lại bản có
  quyết định từng bảng (xóa / che nội dung / giữ lại, thời hạn, căn cứ, người được xem).
- **Mở khóa:** HUM-LEGAL-DEL-01, HUM-WO18-02, D18 — một trong hai điều kiện chặn WO20-01.
- **Sau khi có:** lane mã hóa quyết định vào `tools/legal/deletion-catalogue.mjs` (kiểm thử
  trôi dạt tự đỏ nếu lệch), cập nhật màn Quyền riêng tư.
- Lưu ý cho luật sư: 6 bảng rủi ro cao đã liệt kê trong tài liệu (billing_events,
  break_glass_requests, case_event_reasons, documents, field_confirmation_values, items);
  billing_events lưu nguyên thân webhook có thể chứa email/tên — có thể cần lọc trước khi lưu.

## Việc 2 — Chỉ định reviewer bảo mật độc lập (DEC05 / HUM-WO17-02)

- **Cần:** chọn một người/công ty review độc lập (không phải AI, không phải người viết mã).
- **Mở khóa:** review độc lập trước G4; DAST findings WO17-01b cũng cần người đọc.
- **Sau khi có:** lane chuẩn bị gói review (diff nhánh, danh sách hàm SECURITY DEFINER,
  bề mặt quyền đã rà trong `tests/security/`).

## Việc 3 — Tạo project Supabase + đặt biến môi trường (mở khóa 3A còn lại)

Quyết định đã chốt: D3=Supabase (danh tính), D16=A (kho object của Supabase cho tài liệu).

- **Cần:** tạo project Supabase thuộc chủ dự án; đặt qua biến môi trường (không dán chat):
  - `SUPABASE_URL`, khóa anon public, khóa service (server-only), JWT secret theo môi trường
  - Chuỗi kết nối Postgres cho môi trường tương ứng
- **Mở khóa:** đăng nhập thật thay JWT giả lập; đăng nhập di động; D16 kho byte
  (WO10-03d tải lên/tải xuống tài liệu thật — cần bucket private, xóa cứng được, tắt
  versioning/thùng rác theo dữ kiện D16 trong queue); xác thực lại trước xóa; làm mới phiên.
- **Sau khi có:** lane tích hợp Supabase Auth, nối mobile, cập nhật luồng xóa tài khoản.

## Việc 4 — Biến StackHawk cho DAST (WO17-01b)

- **Cần:** tạo tài khoản + application StackHawk; đặt `HAWK_API_KEY` và `HAWK_APP_ID` trong
  biến môi trường.
- **Mở khóa:** `hawk scan` theo `stackhawk.yml` đã soạn sẵn trên staging; sửa phát hiện.
- **Sau khi có:** lane chạy DAST, lưu bằng chứng, gửi findings cho reviewer (Việc 2).

## Việc 5 — Dựng staging + monitoring/support (INF-01, chặn G4)

- **Cần:** chọn nơi chạy staging (Supabase project thứ hai hoặc branch môi trường) và người
  trực support; duyệt `docs/ops/DRAFT_monitoring-support-runbook.md`.
- **Mở khóa:** mọi nghiệm thu staging; runbook vận hành sau go-live.
- **Sau khi có:** lane dựng staging, chạy `db:migrate` + smoke, gắn monitoring tối thiểu.

## Việc 6 — Thiết bị thật (DEV-01/DEV-02)

- **Cần:** Safari + Firefox bản stable gần nhất, và thiết bị di động thật (iOS/Android) để
  chạy `docs/dev/DEVICE_TEST_CHECKLIST.md`.
- **Mở khóa:** nghiệm thu đa trình duyệt/thiết bị — điều kiện G4.
- **Sau khi có:** lane chạy checklist, ghi kết quả từng mục.

## Việc 7 — Quyết còn lại một dòng (khi muốn mở thêm)

| Mã | Câu hỏi | Đề xuất sẵn | Trạng thái |
|---|---|---|---|
| D20 | Đưa `check:mobile-bundle` vào `npm run verify`? | Có — chi phí ~1 phút CI, bắt được lỗi phân giải runtime | **ĐÃ DUYỆT & ÁP DỤNG (15/12/2026)** |
| D21 | Nơi chạy `purge-export-bodies` (dọn gói xuất hết hạn)? | Job của nền tảng hosting khi có staging | OPEN (INFRA) |
| D22 | Cho phép `workflow_dispatch` trong `ci.yml`? | Có — chạy lại CI không cần commit mới | **ĐÃ DUYỆT & ÁP DỤNG (15/12/2026)** |
| D14/WEB-02 | Chốt DNS + domain production (`aftervia.iai.one`?) | iai.one đang ở Cloudflare account Tranhatam@gmail.com (`f3f9e762`); Pages project preview đang ở account Hoichamdkb — production cần quyết project/domain cùng account | OPEN (HOLD) |
| D13/HUM-WEB-03 | Duyệt nội dung landing + tên AFTERVIA | Chỉ sau khi có clearance tên và duyệt nội dung | OPEN (HOLD) |
| DEC10/HUM-WO20-02 | Lệnh phát hành production | Chỉ sau khi đóng đủ G4 | KHÔNG CẤP (HOLD) |

## Cập nhật & đính chính 15/12/2026

- **Đính chính mục "Đã xong 13/12":** commit `c25fa8f` ngày 13/12 đã sửa trực tiếp `docs/spec/AFTERVIA_AZ_2026-10-31/engineering/03_API_CONTRACT.openapi.yaml` nên thực tế làm đỏ `npm run check:bundle` (`hash mismatch`). Ngày 15/12 đã khôi phục nguyên trạng tệp đặc tả gốc (69/69 khớp `04_SHA256SUMS.txt`), tách route `D17` (`GET /v1/exports/{job_id}/files/{path}`) ra tệp phụ lục `docs/plan/contracts/03_API_CONTRACT_ADDENDUM_D17.openapi.yaml`, và cập nhật kiểm thử parity + audit/hết hạn cho D17.
- **Áp dụng thêm theo lệnh "Chốt all" 15/12/2026:** giao Antigravity làm writer duy nhất trên nhánh `ccr-4544c9f7-b1t50m`; bật `D20 = a` (`check:mobile-bundle` vào `verify`) và `D22 = Có` (`workflow_dispatch` vào `ci.yml`).
- **Landing Preview đã xác minh sống ngày 15/12/2026:** `https://preview.aftervia.pages.dev` trả HTTP/2 200, `x-robots-tag: noindex`, `robots.txt` = `Disallow: /`, đầy đủ header CSP/HSTS. Production giữ HOLD.
- **Việc 1–6 ở trên vẫn còn nguyên (chưa có biến môi trường Supabase / HAWK, chưa có phản hồi luật sư hay reviewer độc lập).**

## Thứ tự đề xuất

1. Gửi luật sư (Việc 1) — thời gian chờ ngoài máy, gửi càng sớm càng tốt.
2. Chỉ định reviewer (Việc 2) — song song.
3. Tạo Supabase project + env (Việc 3) — mở khóa phần lớn code còn lại.
4. HAWK keys (Việc 4) — nhanh, làm cùng lúc.
5. Staging + runbook (Việc 5) và thiết bị (Việc 6) — sau khi có Supabase.
6. Production chỉ khi G4 đóng đủ và có lệnh DEC10.
