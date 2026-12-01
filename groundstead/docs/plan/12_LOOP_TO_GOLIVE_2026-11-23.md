# Kế hoạch dev loop liên tục đến E2E go-live — 23/11/2026

Nguồn: audit 15/11 + đối chiếu 23/11 + quyết định D-38 (L0 trước, G1 sau). Tài liệu này là bản đồ cho các vòng lặp; nguồn thật vẫn là `backlog.json` + `decide`.

## 0. Điểm xuất phát (sau vòng sửa 23/11)

- Backlog 76 task, validator có invariant mới; `decide` → `START GS-034`.
- Nhánh làm việc: `groundstead/audit-fix-2026-11-23` (đẩy lên AFTERVIA; PR nháp theo sau). Mỗi vòng: một task → `verify` → evidence → commit `"<TASK-ID>: ..."` → cập nhật `05_STATUS.md` → báo cáo trong chat.
- Quy tắc cứng giữ nguyên ở `01_DEV_LOOP_PLAN.md` §6: không DONE không bằng chứng; không bắt đầu task HUMAN; không commit bí mật/khóa thật.

## 1. Định nghĩa "E2E all Go-live"

Go-live coi như hoàn tất khi **cả hai** điều kiện sau đúng trên hệ thống thật:

1. **L0 GO**: `groundstead.iai.one` phục vụ landing giới thiệu EN/VI trên đúng commit được duyệt; GT35 PASS trên tên miền thật (không còn Vercel Authentication trên production); route công khai kiểm hết; rollback về deployment trước đó chạy được; không signup/affiliate/cảnh báo/thẻ nháp lộ ra ngoài.
2. **G1 GO**: `GS-G1-GO` DONE do chủ dự án ghi sau khi `GS-G1` báo cáo đạt trên bản chạy thật: 20 thẻ EN/VI có hồ sơ + người duyệt (D-10/GS-H13), gói offline ký Ed25519 và dùng được khi ngắt mạng trên deployment (D-30/GS-H12), cảnh báo GDACS+USGS cập nhật định kỳ và hiện trong app (D-36/GS-053b), danh bạ VN/US, GT18 và các GT PARTIAL liên quan chuyển FULL/PASS.

Hai GO là hai bản ghi riêng trong `03_DECISIONS.md` (bảng "Bản ghi duyệt công khai" + task `-GO`). Không GO nào suy ra từ "READY" của Vercel hay CI xanh.

## 2. Thứ tự vòng lặp (theo chuỗi phụ thuộc thật)

### Giai đoạn A — Mở đường kỹ thuật (máy làm được, không chờ người)

| # | Task | Nội dung | Chặn bởi |
|---|---|---|---|
| A1 | GS-034 | Tra nhãn hiệu sơ bộ "Groundstead", "Wellstead", "Landstead" trên DB công khai | Mạng tới USPTO/WIPO/EUIPO; nếu chặn → block kèm bằng chứng |
| A2 | GS-031b | Thẻ mất điện EN/VI | Nguồn: thử Ready.gov/FEMA power-outage PDF trước (đọc công khai được); nếu điều khoản cho phép tóm lược → ghi sổ nguồn + viết thẻ AI_DRAFT; nếu không → chờ GS-H11 |
| A3 | GS-032 | Mở rộng lên 20 thẻ EN/VI | Nguồn cho các chủ đề còn thiếu; làm song song tìm nguồn cho GS-031b |
| A4 | GS-052 | Cảnh báo mở đúng thẻ theo hiểm họa (GT18) | GS-032 |
| A5 | GS-G1 | Rà cổng REVIEW: báo cáo đạt/chưa đạt §15.2 | Tất cả task G1 phía trên + GS-081…GS-023 |

Song song, máy vẫn làm được khi đường thẻ bị chặn (không chờ nguồn):

- Kiểm USGS live từ môi trường được phép (earthquake.usgs.gov trong danh sách mạng D-36), ghi kết quả vào evidence GS-053a/GT14.
- Chuẩn bị ma trận hoạt động × dữ liệu × pháp lý (phục vụ GS-H08 và GT29/30/35).
- Rebaseline lịch trong `00_MASTER_PLAN.md` §15 theo thực tế L0/G1 (AUTO_PREP, không đổi nghĩa cổng).

### Giai đoạn B — Cổng L0 (landing giới thiệu công khai)

Điều kiện mở `GS-082`: GS-080, GS-013, GS-035 (đều DONE) + **GS-H08** (duyệt pháp lý phạm vi landing) + **GS-H02** (duyệt nội dung landing theo commit mới nhất) + **GS-H03** (DNS/quyền iai.one).

Khi đủ: `GS-082` chạy → tắt/kiểm Vercel Authentication trên **toàn bộ** deployment → gắn `groundstead.iai.one` → kiểm TLS, headers, robots, canonical, GT35 trên tên miền thật → chủ dự án ghi `GS-G1-GO`? **Không** — L0 GO là bản ghi riêng: chủ dự án ghi duyệt trong `03_DECISIONS.md` cho đúng commit; `GS-082` DONE khi deployment thật kiểm xong.

### Giai đoạn C — Chuẩn bị G1 (song song với chờ người)

| Việc | Task/người | Mở khóa |
|---|---|---|
| Repo riêng + CI riêng | GS-H01 → GS-001 | Tách `groundstead/` sang `tranhatam-collab/groundstead` (subtree split, CI riêng với `npm ci` trước `playwright install`) |
| Khóa ký Ed25519 | GS-H12 (D-30) | Build production ký gói; E2E offline trên deployment |
| Người duyệt thẻ | GS-H13 (D-10) | Thẻ rời `AI_DRAFT` theo bản ghi duyệt thật |
| Scheduler + VAPID + quyền GDACS | GS-053b (D-36) | Cảnh báo chạy định kỳ; GT18 đo độ trễ thật |
| Duyệt pháp lý đầy đủ | GS-H08 | Signup/thu phí nếu mở |

### Giai đoạn D — G1 và E2E

Sau A xong và C đủ: chạy `GS-G1` (REVIEW) → chủ dự án đọc báo cáo → ghi `GS-G1-GO` → các task T30/G2 mở theo DAG mới.

**Kiểm E2E go-live cuối (điều kiện đóng dự án này):**
- GT35 PASS trên `groundstead.iai.one` thật.
- Offline pack ký: tải gói trên deployment, ngắt mạng, mở lại → hướng dẫn dùng được (đã có harness `tests/e2e/offline.e2e.mjs`, chạy trên preview protected trước, rồi trên production sau khi H12 xong).
- Cảnh báo: ít nhất một chu kỳ job thật (GDACS RSS) ghi được thời điểm fetch→hiển thị; USGS live hoặc ghi rõ trạng thái blocked có bằng chứng.
- Rollback: deployment trước đó vẫn READY; tắt domain không làm hỏng preview.
- `matrix.mjs summary`: mọi GT CRITICAL ở trạng thái cuối được ghi (PASS/PARTIAL kèm giới hạn hoặc NOT_RUN có lý do chờ người).

## 3. Nhịp báo cáo cho chủ dự án

Sau **mỗi vòng** (một task): tin nhắn chat gồm — task, kết quả verify (số test), commit SHA, bị block hay không và vì sao. Đồng thời cập nhật `05_STATUS.md`. Báo riêng ngay khi: (a) `decide` trả `STOP_*`, (b) một task HUMAN chặn đường chính đổi trạng thái, (c) phát hiện sự cố ngoài dự kiến (như advisory Next.js 16.4.2 ngày 23/11 — build bị chặn một lần mỗi lần chạy, cần quyết nâng cấp).

## 4. Việc chủ dự án cần làm sớm nhất (song song, không chặn vòng lặp)

1. GS-H02 + GS-H03 + GS-H08 → mở đường L0.
2. GS-H12 (sinh cặp khóa Ed25519, đặt secret) → mở gói ký thật.
3. GS-H13 (chỉ định người duyệt) → mở đường duyệt thẻ.
4. GS-H11 (mở tay các trang bị chặn bot, gửi câu bản quyền) → mở nguồn cho GS-031b/GS-032.
5. GS-053b (chọn scheduler — đề xuất GitHub Actions + artifact) + GS-H01 (tạo repo).

Thứ tự ưu tiên nếu chỉ làm được một: **GS-H11** (mở nguồn) vì nó là nút cổ chai của toàn bộ G1.
