# E2E-WEB-03 — Web Desk bản production dưới CSP thật, các nhánh lỗi và tải gói xuất

- Ngày: 25/12/2026 · Loại: AUTO · Phụ thuộc: E2E-WEB-02 · Acceptance liên quan: T04, T06, T07, T08, T10, T17, T20, T24, T25, T32, T33, T38.
- Nền: `51f773b`. PostgreSQL 16.15 cục bộ, Node 22, Chromium qua Playwright.
- Phần tải gói xuất vẫn chờ reviewer độc lập (DEC05), như migration `0034`.

## 1. Lỗi sản phẩm tìm được

**Bản build production của Web Desk hiện trang trắng khi phục vụ với đúng CSP của nó** (`apps/web/public/_headers`, `script-src 'self'`).

- Trình duyệt báo: `Evaluating a string as JavaScript violates the following Content Security Policy directive because 'unsafe-eval' is not an allowed source of script`.
- Nguyên nhân: `packages/domain/src/extraction.ts` biên dịch schema bằng ajv ngay khi nạp module. ajv sinh mã bằng `new Function`. Web Desk nạp `@aftervia/domain` nên dính lỗi, dù không dùng phần trích xuất.
- Vì sao các cổng trước không thấy: `web-e2e.mjs` chạy trên máy chủ dev của Vite, không có CSP; `desk-headers.test.ts` chỉ kiểm nội dung header và script nội tuyến.
- Ảnh hưởng: bản Desk nào phục vụ kèm header này cũng không dùng được. Theo hồ sơ, Desk chưa được triển khai ở đâu; chỉ landing có bản preview.

Sửa: biên dịch ở lần gọi `validateExtraction` đầu tiên. CSP giữ nguyên, không thêm `unsafe-eval`.

## 2. Phần còn thiếu của D17 đã nối

API có route tải gói xuất từ 13/12, nhưng Desk vẫn báo chưa có liên kết tải. Desk nay có năm nút tải (`items` và `granted_documents` dạng JSON, CSV, cùng `manifest.json`). Mã phiên chỉ nằm trong header. Địa chỉ lưu tệp là blob do trình duyệt tạo và được thu hồi khi thay tệp.

## 3. Kịch bản (`tools/e2e/desk-paths-e2e.mjs`, 14 bước)

1. Bản production bỏ qua token đặt tay trong `sessionStorage`, không gọi API.
2. Thêm món chỉ bằng bàn phím.
3. Tên món chứa `<img onerror>` và `<script>` hiện nguyên chữ.
4. Mất phản hồi sau khi máy chủ đã ghi, gửi lại vẫn chỉ có một món.
5. Ngoại tuyến rồi có mạng lại.
6. Chuyển trạng thái sai 409, sai vai trò 403, người ngoài 404.
7. Chờ khách, bổ sung, giải quyết, mở lại, giải quyết lần hai, đóng ở phiên bản 11.
8. Khách rút case.
9. Chia rồi thu hồi quyền; người lạ thu hồi bị từ chối.
10. Tải đủ năm tệp, khớp SHA-256 trong manifest, năm dòng audit, tài khoản khác nhận 404.
11. Gói hết hạn.
12. Xóa tài khoản bằng phiên phát 10 phút trước: 401, không ghi gì.
13. axe trên 8 màn (VI/EN, 1280/390 px, sáng/tối), không cuộn ngang.
14. Mọi lỗi console phải được khai trước; thừa hoặc thiếu một lỗi đều làm kịch bản đỏ.

Bước 1 dùng bản build production. Các bước đăng nhập dùng bản dev, vì đăng nhập thật chưa có (DEC03).

## 4. Kiểm chứng

| Lệnh | Kết quả |
|---|---|
| `vitest run tests/domain/no-eval-on-load.test.ts` trên mã cũ | đỏ: `expected 10 to be +0` |
| Cùng test trên mã mới | đạt |
| Phá thử 1: bỏ kiểm chủ gói trong `0034` (bản sao) | đỏ: `another account got 200 for the package` |
| Phá thử 2: màu chữ nhạt (bản sao) | đỏ: axe `color-contrast` |
| `npm run e2e:web` hai lượt liên tiếp | exit 0 cả hai, 34 bước mỗi lượt |
| Các bước của `gate:local`, chạy song song | exit 0 cả 10 bước; Vitest 716 đạt, 1 bỏ qua; `test:loop` 27/27; audit 0 high, 4 moderate |
| `matrix.mjs from-report` | `changes: []`; 36 PASS, 3 MANUAL_PARTIAL, 7 NOT_RUN |

## 5. Giới hạn

- Chỉ Chromium. Safari, Firefox và trình đọc màn hình (T34, T35, T36) vẫn cần người hoặc thiết bị.
- CSP được kiểm bằng máy chủ tĩnh cục bộ đọc `_headers`, chưa phải Cloudflare Pages.
- HawkScan chưa chạy: thiếu `HAWK_API_KEY`.
- CI chưa chạy: tài khoản GitHub bị khóa vì thanh toán.
