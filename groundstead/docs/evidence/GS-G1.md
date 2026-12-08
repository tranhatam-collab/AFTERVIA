# GS-G1 — Rà Cổng 1 (REVIEW), 03/12/2026

Phạm vi: rà toàn bộ nghiệm thu cho điều kiện G1 ở `00_MASTER_PLAN.md` §15.2 và báo cáo từng mục **đạt / chưa đạt / chờ chủ dự án**. DONE của task này chỉ nghĩa là đã rà và có báo cáo — cổng chỉ qua khi chủ dự án ghi `GS-G1-GO`.

Nghiệm thu chạy thật: `npm run verify` exit 0 (281 node + 6 production tests), `matrix.mjs from-report` cập nhật `02_ACCEPTANCE.csv` — GT18 `NOT_RUN → PASS`. Tổng GT: 22 PASS / 14 NOT_RUN / 1 MANUAL_PENDING; coverage 1 FULL / 20 PARTIAL / 16 NONE.

## Từng điều kiện G1 (§15.2)

| # | Điều kiện | Trạng thái | Bằng chứng / còn thiếu |
|---|---|---|---|
| 1 | Landing EN/VI + công cụ bước 0 | **Đạt (phần máy)** | `app/[locale]/page.tsx`, `app/[locale]/readiness/page.tsx` build tĩnh EN/VI; GT21 PASS. Lưu ý: đây là landing giới thiệu theo D-38 — G1 cần landing + bước 0, không đòi hỏi landing đã công khai (đó là L0/GS-082). |
| 2 | Chế độ 72 giờ ngoại tuyến với **20 thẻ EN/VI có hồ sơ và người duyệt (D-10)** | **Chưa đạt** | Có **20 thẻ** EN/VI (40 file, đủ cặp dịch, `review.status: AI_DRAFT`) — đủ số lượng sau GS-032e; GT06/GT07/GT08 PASS cho chế độ offline. Thiếu: **người duyệt thật** — mọi thẻ đang AI_DRAFT, chờ GS-H13/D-10. |
| 3 | Gói offline **ký Ed25519** kiểm trên bản chạy thật (D-30) | **Chờ chủ dự án** | `npm run build:test` ký bằng khóa tạm mỗi lần chạy; production build UNSIGNED đúng thiết kế. Cần cặp khóa thật: GS-H12 (khóa riêng = secret build, khóa công khai = `NEXT_PUBLIC_GROUNDSTEAD_PACK_PUBLIC_KEY`), sau đó kiểm trên Preview/Production deployment. |
| 4 | Cảnh báo GDACS + USGS **chạy định kỳ** trong app (D-36) | **Chờ chủ dự án** | Lõi job xong: GS-053a (transform USGS/GDACS, snapshot, dedupe GT16, location GT17); GS-110 chạy live 2026-12-03: USGS ok 202, GDACS ok 118, 320 public alerts. Chưa có lịch chạy trong app — GS-053b WAITING_HUMAN (chọn scheduler + VAPID). GT13–GT17 PASS ở mức PARTIAL. |
| 5 | Danh bạ VN/US | **Đạt (mức có sẵn)** | `app/[locale]/help` + `help/[country]` cho us/vn; GT34 PASS (PARTIAL — nguồn/ngày kiểm có, chưa phải danh bạ đầy đủ). |
| 6 | GT18 và các GT PARTIAL liên quan | **GT18 đạt; PARTIAL còn nguyên** | GT18 PASS (hazard→thẻ, `lib/alerts/card.ts` + `tests/alerts-card.test.ts`). GT03/04/05/06/07/08/09/10/11/12/13/14/15/16/17/21/31/32/34 vẫn PARTIAL — thiếu phủ UI alerts, người duyệt, lịch chạy, khóa thật. GT19/20/22 (planner) NOT_RUN nhưng thuộc mốc T+30, không chặn G1. GT23–GT30, GT33, GT35, GT37 NOT_RUN thuộc G2/L0/trả phí — không chặn G1. GT36 MANUAL_PENDING chờ GS-H08. |

## Mục chặn GO (tổng hợp)

1. **GS-H13** — chỉ định người duyệt nội dung (D-10): không thẻ nào rời AI_DRAFT được.
2. **GS-H12** — cặp khóa Ed25519 (D-30): gói offline ký thật.
3. **GS-053b** — chọn scheduler + VAPID (D-36): cảnh báo chạy định kỳ.
5. **GS-H08 phạm vi đầy đủ** — bản pháp lý DRAFT hiện chỉ phủ L0; G1 thu dữ liệu/tiền cần duyệt đầy đủ (hiện chưa thu tiền/đăng ký nên rủi ro thấp, nhưng điều khoản phải được duyệt trước GO).
6. **GS-H01** — repo riêng (không chặn kỹ thuật nhưng là điều kiện hạ tầng của kế hoạch).

## Kết luận

**Chưa đủ điều kiện GO.** Máy đã làm hết phần tự động trong phạm vi G1; 4 mục còn lại đều cần chủ dự án (H12, H13, 053b, H08-đầy-đủ) . Sau khi chủ dự án xử lý, chạy lại `npm run verify` + rà lại bảng này rồi ghi `GS-G1-GO` nếu đồng ý.

## Bổ sung 08/12/2026 — trên nhánh groundstead/g1-candidate-2026-12-04

- **Cảnh báo trong app đã có UI**: `/[locale]/alerts` (GS-053c) đọc snapshot, hiện trạng thái nguồn + facts + link thẻ 72 giờ; e2e trình duyệt thật PASS (GT18 alert→card). Điều kiện 4 của G1 tiến thêm một bước: "trong app" đã có, còn "chạy định kỳ" chờ GS-053b.
- **CI exact SHA đã có**: `groundstead-ci.yml` (GS-113), run 48024182129 xanh trên `e2d1cd9` — bịt lỗ hổng "chưa có CI của nhánh" trong các review 04/12.
- **Pipeline scheduler sẵn sàng**: `groundstead-alerts.yml` (GS-114, workflow_dispatch) — owner chỉ cần dispatch thử + chốt D-36.
- Snapshot thật mới nhất: 353 public alerts (USGS+GDACS ok, 08/12).
- Kết luận không đổi: **CHƯA đủ GO** — chờ GS-H12, GS-H13, GS-053b, GS-H08 đầy đủ, GS-H01/GS-001, rồi GS-G1-GO.
