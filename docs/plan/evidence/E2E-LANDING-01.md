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

Giới hạn: đây là bản build cục bộ. Trang đang chạy ở `preview.aftervia.pages.dev` không kiểm được từ phiên này vì mạng chặn máy chủ đó.
