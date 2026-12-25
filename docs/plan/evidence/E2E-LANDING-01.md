# E2E-LANDING-01 — landing trong Chromium với đúng `_headers`

- Ngày: 25/12/2026 · Loại: AUTO · Acceptance liên quan: T32, T33.
- Kịch bản: `tools/e2e/landing-e2e.mjs`, 5 bước, nằm trong `npm run e2e:web`. Không cần cơ sở dữ liệu, không ra mạng.

| Kiểm | Kết quả |
|---|---|
| Bản preview noindex ở VI và EN; bản production cho lập chỉ mục | đạt |
| Liên kết VI sang EN chạy thật; 14 liên kết và neo nội bộ tới đích | đạt |
| Trang không tồn tại trả 404, có CSP, noindex | đạt |
| axe trên 12 màn (VI/EN; 1280, 390, 320 px; sáng/tối), không cuộn ngang | 0 vi phạm |
| Không gọi máy chủ khác, không lỗi trang, không vi phạm CSP | đạt |

## Kiểm trên trang đang chạy thật (25/12/2026, 07:48 UTC trở đi)

Chủ dự án cho phép bốn địa chỉ trong cài đặt mạng của phiên. Kịch bản tạm trong thư mục nháp, dùng lại `tools/e2e/checks.mjs`.

| Địa chỉ | Kết quả |
|---|---|
| `preview.aftervia.pages.dev` | 200 ở VI và EN, 404 đúng, có CSP, HSTS và `x-robots-tag: noindex`; axe 0 vi phạm trên 8 màn; không cuộn ngang; không gọi máy chủ khác; không lỗi console ngoài lỗi 404 có chủ ý |
| So với bản build từ mã hiện tại | `index.html`, `en/index.html`, `404.html`, `robots.txt` giống từng byte |
| `aftervia.pages.dev` | 404: chưa có bản production, đúng quyết định HOLD |
| `aftervia.iai.one` | không kết nối được (proxy trả 502); theo hồ sơ, DNS chưa làm (D14) |
| `groundstead.iai.one` | 402 `DEPLOYMENT_DISABLED` từ Vercel; thuộc Lane G, ghi lại để đối chiếu |
