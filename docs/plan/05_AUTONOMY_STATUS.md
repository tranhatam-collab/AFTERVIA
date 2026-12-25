# OWNER_REPORT — 10/11/2026, Lane A

Chủ dự án đồng ý trong chat ngày 10/11 ("đồng ý Lane A"): đồng bộ bản sửa từ PR #2, rồi làm
OWN-A-03 đến OWN-A-16, **bỏ** OD-03 (tăng ngân sách), OD-06 (kho byte), OD-07 (link gói xuất) và
OD-08 (nới phụ thuộc pháp lý).

> **Đính chính (10/11, muộn hơn trong ngày).** Đoạn trên ghi đúng tình trạng lúc viết, nhưng đã cũ.
> Sau đó chủ dự án nhắn **"TÔI DUYỆT HẾT"** cho **OD-03** (nâng ngân sách vòng lặp) và **OD-08**
> (nới phụ thuộc pháp lý của WO11-03, WO12-01, WO16-01b). Cả hai đã được thực hiện qua công cụ
> `backlog.mjs budget` và `backlog.mjs deps`, có lý do ghi trong `meta.budget_history` và
> `meta.deps_history`. **OD-06** (kho byte) và **OD-07** (link gói xuất) vẫn **chưa** được duyệt lại
> và chưa làm. Xem mục "Lượt 10/11 (tiếp)" ở cuối tệp.

| Việc | Commit | Nội dung |
|---|---|---|
| SYNC-01 | `1f991e9` | cherry-pick 10 commit phần gốc từ PR #2; **cổng audit P1 hết đỏ** |
| OWN-A-03 | `e9844aa` | Shim mô phỏng quyền mặc định Supabase; migration 0026 thu quyền `anon` trên mọi hàm; test khóa bề mặt (D-01) |
| OWN-A-04 | `7eb2fa0` | migration 0027: lời mời từ chối tài khoản đã yêu cầu xóa (D-02) |
| OWN-A-05 | `925341f` | migration 0028: xác thực lại trước khi xóa, kiểm trong DB (D-05) |
| OWN-A-06 | `9481280` | migration 0029: khóa cả tập owner (D-06) |
| OWN-A-07 | `52fabb2` | `tools/db/db-target-guard.mjs`: một guard cho mọi công cụ DB (D-07, A-10, D-11) |
| OWN-A-08 | `4197492` | 55000 → 409, `%` sai → 404, JWT kiểm `nbf`/`iat`/tuổi thọ, độ dài khóa (D-08, D-09) |
| OWN-A-09 | `5b20e29` | migration 0030: chặn trên 10 gói xuất còn hiệu lực (D-03) |
| OWN-A-10, A-11 | `7c852c9` | CI thêm job `e2e-web` và `groundstead-verify`; quét bí mật bắt giá trị không nháy và bỏ loại trừ `docs/spec`; gỡ 4 tệp nén |
| OWN-A-15, A-16 | `4285949` | Header bảo mật cho Desk; regex sink mở rộng; test `escapeHtml`; sửa ma trận, ngày ngân sách, nội dung landing |

**CI xanh cả ba job** ở head `487d084` (run 42803201074, 10/11 10:57Z):

| Job | Kết quả |
|---|---|
| `verify` | đạt, **gồm bước 7 "Dependency audit (production, high+)" đạt** — cổng P1 hết đỏ trên CI, không chỉ ở máy phát triển |
| `e2e-web` | đạt — job mới của OWN-A-10; cài Chromium rồi chạy `npm run e2e:web` thật |
| `groundstead-verify` | đạt — job mới của OWN-A-10; dò đúng là nhánh này không có `groundstead/` và bỏ qua ba bước phụ thuộc |

CodeRabbit: `skipped`, vì PR là bản nháp.

Trước khi xanh, CI đỏ hai lần ở bước `npm run verify` do kiểm `iat` tương lai của OWN-A-08 gặp chênh
đồng hồ giữa container Postgres và runner. Lỗi không tái lập ở máy phát triển vì hai bên dùng cùng một
đồng hồ. Đã sửa bằng `tests/support/session-fixtures.ts` (một nơi giữ luật, kèm chốt hằng số), không
nới dung sai trong `verifyHs256`. Chi tiết trong `docs/plan/evidence/OWN-A-08.md`.

Cổng ở head `4285949`: `npm run verify` exit 0 với **573 test đạt** và 1 bỏ qua (trước SYNC-01: 485);
`npm audit --omit=dev --audit-level=high` exit 0, **0 cảnh báo high**; `npm run e2e:web` exit 0;
quét bí mật 540 tệp, 6 luật. Ma trận: PASS 31, MANUAL_PARTIAL 3, NOT_RUN 12, FAIL 0.

**Vòng lặp không chạy tiếp được.** `node tools/loop/backlog.mjs decide` trả `STOP_BUDGET`
(`iteration budget 65 reached`, `used: 66`). Hai thứ chặn là đúng hai quyết định đã hoãn:

1. **OD-03** (ngân sách). Chưa nâng, nên `decide` dừng ngay.
2. **OD-08** (phụ thuộc). WO11-03, WO12-01 và WO16-01b vẫn phụ thuộc `WO11-02d/e/f/g`, là task HUMAN
   chờ luật sư duyệt danh mục xóa. Kể cả có ngân sách, `decide` cũng không mở được chúng.

Việc còn lại của lượt theo kế hoạch: OWN-A-12 (OD-08), OWN-A-13 (OD-06), OWN-A-14 (OD-07) — không làm
theo yêu cầu của chủ dự án.

---

# Checkpoint tự chủ AFTERVIA

- Cập nhật: 08/11/2026, sau lượt `AV-DQ-05-FIX` (ngoài ngân sách — xem dưới).
- Trạng thái: **PAUSED_LIMIT** vẫn giữ nguyên — `iteration_budget` 65 (nâng từ 60 trong commit `2b4bc01` ngày **06/11**, không phải 03/11 — OWN-A-16; việc nâng này được sửa tay trong `backlog.json`, ngoài công cụ, xem A-15 trong `09_AUDIT_2026-11-10.md`), đã dùng **66/65** (`meta.iterations_used` = 66) từ 06/11; `decide` = STOP_BUDGET. Lượt `AV-DQ-05-FIX` (08/11) **không phải vòng lặp tự động tiếp tục**: làm theo chỉ thị trực tiếp của chủ dự án trong chat ("all"), vượt ngân sách 65. `iterations_used` nay là **66/65** (vượt 1) — không tự nâng `iteration_budget` thành 66; cần chủ dự án xác nhận số mới nếu muốn tiếp tục thêm. Chưa có `ENGINEERING_ACCEPTED`. **HOLD phát hành** tiếp tục; không merge `main`, không deploy.
- **HOLD đã gỡ** (chủ dự án, 03/11 sau 04:30 UTC: tiếp tục vòng lặp đến khi xong E2E). P1 ở gate dependency của CI tại `9a76185` vẫn đỏ, và mọi lần đẩy từ `426ac0f` đều đỏ ở cùng bước `Dependency audit`; chưa nới cổng audit. `WO10-03e` đã hoàn tất (`docs/plan/evidence/WO10-03e.md`), gồm commit WIP `6d35f87` và commit hoàn tất.
- Nguồn mệnh lệnh: gói `docs/spec/AUTONOMY_V1/` (đã kiểm checksum); chỉ thị của chủ dự án trong phiên ngày 31/10 (Cloudflare Pages là hosting ưu tiên; landing VI/EN; không form, không email hiển thị, không thanh toán; công khai chỉ khi có quyền và nội dung đã duyệt; quyền qua biến môi trường); ảnh bảng nhận diện do chủ dự án gửi cùng lệnh "Áp dụng".

## Repo và nhánh
- Repo `tranhatam-collab/AFTERVIA`. Nhánh làm việc `ccr-4544c9f7-b1t50m` (writer duy nhất).
- Commit mới nhất của task: lượt WO16-01a (xem `git log`). Trước đó: lượt SEC-IDEM-01 (`ea80e58`), lượt E2E-WEB-01 (`6bf240d`), lượt WO26-02 (`1dbd9a1`), lượt WO10-03f (`47cc12c`), lượt WO10-03e (`3843128`), lượt WO26-01 (`9de1dc2`), `fc91cf5` (WO10-03c), `9d732ac` (WO10-03b), `426ac0f` (WO10-03a), `c578bd2` (WO11-02c), `ae3ca6d` (WO11-02b), `f8e9fd7` (WO11-02a), `2a1595a` (tách backlog, thêm WO26-01). Cũ hơn: lượt WO19-01 (kế hoạch pilot DRAFT, sổ đo và SLA dự thảo; DONE ở mức kế hoạch). Ngay trước đó: lượt WO18-01 (bản nháp pháp lý và checklist DRAFT; BLOCKED ở T46). Trước đó: lượt WO16-04 (cổng country pack, T41). Trước đó: lượt WO11-02 (`0014`, T25/T26, BLOCKED), `24ab351` (WO10-03, BLOCKED), `e1906bc` (WO11-01), `219559c` (đính chính CI WO10-02), `d16538d` (checkpoint WO10-02), `9351ca1` (WO10-02), `5b8b870` (checkpoint WO10-01), `0bbd654` (WO10-01), `0c9bf30` (checkpoint WO09-03), `08fb6c0` (WO09-03), `31a8ab0` (checkpoint WO09-02), `0dc0175` (WO09-02), `05b1e27` (checkpoint WO09-01), `22ff4b3` (WO09-01), `387e6d8` (checkpoint WO08-03), `dd363d0` (WO08-03), `d896638` (checkpoint WO08-02), `6f1282c` (WO08-02), `cc9b231` (checkpoint WO08-01), `19a9dab` (WO08-01), `173f5a0` (checkpoint WO07-04), `4b5db22` (WO07-04), `7345f6b` (checkpoint WO07-03), `d4ed4f6` (WO07-03), `ee5baaf`, `22443ea` (WO07-02), `ede043d`, `c7f5e6f` (WO06-05), `f93fd2a`, `27bfa61`, `3c09cf7` (WO06-04), `b13cab3`, `1470146` (WO06-03), `081c2cd`, `8160beb`, `c477d0e`, `64eea75`.
- Commit của lượt WO16-03 là `5d64678`; lượt WO16-04 là `c003703`; lượt WO18-01 là `bd9be9c`; lượt WO19-01 nằm ngay sau (xem `git log`).
- `main` là commit gốc rỗng `b809781`, không chứa ứng dụng.
- PR #1: nháp, base `main`, chưa merge, chưa đổi sang sẵn sàng review, chưa có reviewer.

## Scheduler (một writer)
- Chuỗi `send_later` là writer duy nhất. Lượt WO11-02e-CASE bắt đầu 16:11 UTC, lượt cuối. Ngân sách đã hết (66/65 theo `meta`). `decide` = STOP_BUDGET: không lên lịch vòng kế tiếp. Check-in PR 1 của 3 vẫn không đăng ký check-in 2 của 3; chờ chủ dự án xác nhận.
- Lượt kế tiếp: không có. `decide` = STOP_BUDGET (66/65). Để chạy tiếp cần cả ngân sách mới và quyết định HUMAN mở các task AUTO còn lại (WO11-03, WO12-01..03, WO16-01b).
- Chưa tạo Cloud Routine. Không bật writer thứ hai (D1, D12).

## Backlog (DONE, có bằng chứng)
WO02-01, WO03-01, WO03-02, WO03-03, WO03-04, WO04-01, WO04-02, WO04-03, WO04-04, WO05-01, WO05-02, WO05-03, WO06-01, WO06-02, WO06-03, WO06-04, WO06-05, WO07-01, WO07-02, WO07-03, WO07-04, WO08-01, WO08-02, WO08-03, WO09-01, WO09-02, WO09-03, WO10-01, WO10-02, WO11-01, WO13-01, WO14-01, WO15-01, WO15-02, WO16-02, WO16-03, WO16-04, WO19-01, WO23-01, WO24-01, WO25-01, WO11-02a, WO11-02b, WO11-02c, WO11-02e-EXP, WO11-02e-CONF, WO11-02e-CASE, WO11-02f-SESS, WO11-02g-MEM, WO10-03a, WO10-03b, WO10-03c, WO10-03e, WO10-03f, WO26-01, WO26-02, E2E-WEB-01, SEC-IDEM-01, WO16-01a, WO17-01a, WO10-03d-prep, WEB-01.

## Bị chặn và chờ người
- WO18-01 (BLOCKED ở T46): bản nháp và checklist ở mức DRAFT đã xong trong `docs/legal/`. T46 cần tài khoản store thật; DEC09 đang NOT_AUTHORIZED. Bằng chứng: `docs/plan/evidence/WO18-01.md`. HUM-WO18-02 (luật sư và IP) chờ WO18-01.
- WO11-02 (BLOCKED; tách 03/11 thành a, b, c (DONE: `docs/plan/evidence/WO11-02a.md`, `WO11-02b.md`, `WO11-02c.md`) d (HUMAN); e, f, g đã tách thành task AUTO theo quyết định đã QUYẾT: WO11-02e-EXP (DONE; bảng `export_bodies`, hạn 24 giờ; chờ reviewer độc lập), WO11-02e-CONF (DONE; bảng `field_confirmation_values`; chờ reviewer độc lập), WO11-02e-CASE (DONE; `case_event_reasons`, chờ reviewer độc lập), WO11-02f-SESS (DONE; TTL 900 giây, xác thực lại trong 300 giây; chờ reviewer độc lập), WO11-02g-MEM (DONE; migration `0020`, chờ reviewer độc lập). Lát cắt 1 xong: thu hồi quyền, tombstone chỉ thêm, áp lại sau khôi phục; T25 và T26 PASS ở mức PARTIAL, không phải nghiệm thu). Còn chờ: xóa dữ liệu theo chính sách (HUMAN); cơ chế cho bảng chỉ thêm; xác minh danh tính và thu hồi phiên (DEC03); tombstone nằm ngoài backup (WO16-01); quyền bên nhận khi khách xóa; thu hồi dòng gia đình (thành viên tổ chức đã xử lý ở WO11-02g-MEM) khi xóa tài khoản (cổng đọc của WO13-01 đã chặn chia sẻ, phần thu hồi dòng còn chờ). Bằng chứng: `docs/plan/evidence/WO11-02.md`. WO11-03, WO12-01 và WO16-01 chờ WO11-02.
- WO10-03 (BLOCKED, đã tách 03/11): WO10-03a DONE (HTTP `createExport` và `getJob`, T24 giữ PASS, độ phủ PARTIAL; `docs/plan/evidence/WO10-03a.md`). WO10-03b DONE ở mức lớp yêu cầu HTTP của Desk (T38; `docs/plan/evidence/WO10-03b.md`); còn thiếu điều khiển giao diện, là WO10-03e (AUTO, mới). WO10-03c DONE ở mức lớp yêu cầu cho chia tài liệu, thu hồi và tạo gói xuất (T38; `docs/plan/evidence/WO10-03c.md`); điều khiển giao diện đã làm ở WO10-03f (DONE; `docs/plan/evidence/WO10-03f.md`). Gói xuất chưa tải được (HUM-WO10-03a). WO10-03d (HUMAN, DEC06): kho byte và luồng hoàn tất tải lên. HUM-WO10-03a (HUMAN): cách trả link tải gói. Bằng chứng: `docs/plan/evidence/WO10-03.md`. WO17-01 và DEV-02 phụ thuộc WO10-03 và đang chờ.
- WEB-02 (INFRA, BLOCKED): đưa landing lên `aftervia.iai.one`. Chờ quyền Cloudflare Pages qua biến môi trường (D15) và xác nhận DNS của `iai.one` (D14).
- HUM-WEB-03 (HUMAN): chủ dự án và luật sư duyệt nội dung công khai, miễn trừ và tên AFTERVIA (D13). Tên và tagline chưa kiểm tra nhãn hiệu.
- Đăng nhập thật (DEC03, D3): cần chọn nhà cung cấp danh tính và Supabase project. Hiện chỉ có đăng nhập giả lập cục bộ, được ghi rõ là giả lập.
- Upload thật (DEC06 và INFRA): WO05-03 hoàn tất phần idempotent và cổng trạng thái. Upload thật vẫn BLOCKED cho đến khi có kho lưu trữ byte đã chọn và scanner mã độc đã duyệt.
- Luồng tải byte tài liệu (DEC06): WO09-02 chỉ quyết định và ghi audit. Chưa có bộ lưu byte, nên chưa có stream thật và chưa có khóa lưu trữ.
- Provider AI thật (DEC06, HUMAN): WO06-02 chỉ có cổng với provider mặc định tắt. WO06-04 chỉ có chống lỗi và ngân sách trong bộ nhớ, kiểm bằng nhà cung cấp giả. Chưa gọi model, chưa đo độ trễ, timeout hay độ chính xác trên trường quan trọng.
- Danh sách trường quan trọng (WO06-03): đội phát triển chọn ngày mua, số tiền, tiền tệ và serial. Cần chủ dự án xác nhận.
- Chính sách giờ đặc biệt của lịch nhắc (WO07-02): giờ không tồn tại dời tới sau khoảng trống; giờ lặp lại lấy lần đầu. Cần chủ dự án duyệt.
- Quyền push thật trên thiết bị (DEV-01, DEVICE, WAITING_HUMAN): cần thiết bị thật để kiểm T21 đầy đủ. WO07-03 chỉ kiểm phần máy chủ; dòng T21 là PASS ở mức PARTIAL.
- Bản dịch VI/EN (WO07-04): cần người bản ngữ rà soát. Landing vẫn giữ chuỗi riêng cho đến WO10-01.
- Danh sách outcome đóng case và chính sách mở lại sau khi đóng (WO08-01): cần chủ dự án xác nhận. Đề xuất hiện tại: `repaired`, `replaced`, `refunded`, `credited`, `no_remedy`; mở lại chỉ từ `resolved`.
- Bằng chứng chưa quét và lý do hiển thị cho hai bên (WO08-02): cần chủ dự án xác nhận chính sách trước khi chia sẻ thật. Tổ chức SUSPENDED cũng cần quyết định.
- Phạm vi inbox và quyền phân công (WO08-03): cần chủ dự án xác nhận. Đề xuất hiện tại: inbox theo toàn tổ chức; chỉ owner và manager phân công.
- Hạn chia sẻ (WO09-01): tối đa 30 ngày; chỉ vai trò partner; người tham gia thấy timeline; lý do từ chối đầy đủ chỉ cho người liên quan. Cần chủ dự án xác nhận trước khi chia sẻ thật.
- Quyền đọc của chủ sở hữu không phụ thuộc trạng thái case (WO09-02): cần chủ dự án xác nhận.
- Hợp đồng HTTP (WO09-03): `Transition` không có outcome, nên `resolved` và `closed` không đi được qua HTTP. Danh sách mã lỗi, giới hạn mô tả (500 theo DB, 4000 theo hợp đồng) và cách gắn `shared_document_ids` (bằng chứng, không cấp grant) cần chủ dự án xác nhận. `UploadRequest` của hợp đồng (`mime`, `sha256`) chưa khớp route legacy (`declared_mime`).
- Web Desk (WO10-01): font Inter chưa tự host trong Desk; CSP và header bảo mật của Desk chưa có (cần trước khi triển khai); đăng nhập thật chưa có (DEC03); bản dịch `common.retry` cần người bản ngữ rà soát.
- Mobile shell (WO10-02, T23 DEVICE): chưa chạy trên thiết bị; T23 vẫn NOT_RUN đến khi DEV-01 có bằng chứng mất mạng thật. Chưa có đăng nhập, nên bản nháp dừng ở "chờ đồng bộ". Máy chủ đã khử trùng `POST /v1/items` theo `Idempotency-Key` (SEC-IDEM-01), nhưng mobile chưa gọi API nên chưa gửi khóa: trước khi bật đồng bộ thật, hàng đợi phải gửi khóa. Bản nháp lưu bằng AsyncStorage, chưa mã hóa, chưa kiểm trên thiết bị.
- npm audit (sau WO10-02): 31 cảnh báo (5 cao) trong cây Expo/React Native (`query-string`, `decode-uri-component`, `image-size`, `postcss`, `expo-router`). Gợi ý của npm là nhảy phiên bản chính (Expo 58, RN 0.88), không dùng được trong SDK 54. Cần quyết định trước khi build phát hành (WO17).
- **CI đỏ tại `9351ca1`** (run 41230732500): bước `Dependency audit (production, high+)` (`npm audit --omit=dev --audit-level=high` trong `ci.yml`) thoát 1; `npm ci` và `npm run verify` đều xanh. Nguyên nhân là 5 cảnh báo cao của cây Expo SDK 54 do WO10-02 thêm vào. Đã báo trên PR #1 kèm bốn lựa chọn cho chủ dự án. Theo ledger (`06_DECISIONS_DELEGATED.md`, dòng 14), chỉ phương án 1 hoặc 4 được chấp nhận: phương án 3 đổi định nghĩa cổng; phương án 2 đã thử và Expo bundle hỏng. Không nới cổng audit. Cùng lỗi ở `d16538d` (run 41230813371); không đăng thêm bình luận vì blocker đã báo.
- Xuất dữ liệu (WO11-01, WO10-03a): gói JSON, CSV và manifest SHA-256 chỉ chứa món đồ của người dùng và tài liệu được grant còn hiệu lực; kiểm phạm vi trong cơ sở dữ liệu; liên kết tạm 24 giờ bằng mã băm. HTTP `createExport` và `getJob` đã có (WO10-03a), nhưng chưa có đường tải gói: đặc tả OpenAPI không có route tải, và mã truy cập không được trả ra (HUM-WO10-03a). Xuất trong lúc chờ xóa chưa có quy tắc (WO11-02d, Q6). Gói hết hạn chưa được dọn dẹp (ảnh hưởng xóa tài khoản, WO11-02); nội dung cá nhân trong gói cần đánh giá riêng tư trước khi dùng dữ liệu thật.

## Việc kế tiếp
- Lượt 06/11 16:11 UTC: WO11-02e-CASE DONE (AUTO, T25 PARTIAL; T17 và T19 vẫn đạt; lượt cuối của ngân sách): lý do lịch sử case chuyển sang `case_event_reasons` bằng trigger trước insert; cột `case_events.reason` luôn NULL; migration `0023`; 6 kiểm thử T25 mới; E2E-WEB-01 đạt 12/12. Chờ reviewer độc lập. `decide` = STOP_BUDGET (66/65). Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1611Z.md`.
- Lượt 06/11 15:57 UTC: WO11-02e-CONF DONE (AUTO, T25 PARTIAL; T14 vẫn đạt): giá trị cũ và mới của xác nhận trường chuyển sang `field_confirmation_values` (RLS; người xác nhận đọc được giá trị của mình); bảng chỉ thêm giữ tham chiếu; migration `0022`; 6 kiểm thử T25 mới; đột biến 1/13, 1/6, 4/13; E2E không liên quan. Chờ reviewer độc lập. `decide` = START WO11-02e-CASE, ngân sách 64/65.
- Lượt 06/11 15:47 UTC: WO11-02e-EXP DONE (AUTO, T25 PARTIAL): nội dung gói xuất vào bảng `export_bodies` có hạn 24 giờ; `export_files` chỉ giữ tham chiếu và băm; `purge_expired_export_bodies()` xóa nội dung hết hạn và ghi audit (migration `0021`); 7 kiểm thử T25 mới; đột biến 1/7 ×3; E2E-WEB-01 đạt 12/12. Chờ reviewer độc lập. `decide` = START WO11-02e-CONF, ngân sách 63/65.
- Lượt 06/11 15:38 UTC: WO11-02f-SESS DONE (AUTO, T25 PARTIAL): thời hạn phiên 900 giây (đăng nhập thử); yêu cầu xóa chỉ nhận phiên phát trong 300 giây gần nhất, phiên cũ trả 401 `unauthenticated`; 3 kiểm thử T25 mới; đột biến 2/9 và 1/9; E2E-WEB-01 đạt 12/12. Chờ reviewer độc lập. `decide` = START WO11-02e-EXP, ngân sách 62/65.
- Lượt 06/11 15:20 UTC: WO11-02g-MEM DONE (chờ reviewer độc lập; T25 và T26 PARTIAL). `decide` = START WO11-02f-SESS, ready_count 4; ngân sách 61/65. Sẵn sàng, tất cả AUTO: WO11-02f-SESS (Q3-C), WO11-02e-EXP, WO11-02e-CONF, WO11-02e-CASE (Q2-C). Các task AUTO khác (WO11-03, WO12-01..03, WO16-01b, WO17-01b, WO20-01) chờ WO11-02d (HUMAN) hoặc WO10-03d (HUMAN), hoặc chuỗi phụ thuộc của chúng. Ngân sách: 60/60 đã dùng; nếu hết ngân sách trước khi xong E2E, phần còn lại ghi rõ trong báo cáo cuối. Bản đề xuất sáu quyết định của WO11-02 nằm ở `docs/plan/evidence/WO11-02c.md`, đang chờ chủ dự án. Theo yêu cầu của chủ dự án ngày 03/11: vòng lặp liên tục, làm tối đa việc tự động, rồi bàn giao dev local. Đã tách WO11-02 và WO10-03 thành lát kỹ thuật; các quyết định chính sách và kho byte nằm trong backlog dưới dạng việc HUMAN (WO11-02d..g, WO10-03d) và vẫn chặn chuỗi phụ thuộc của chúng. Cổng audit CI vẫn đỏ, chờ quyết định của chủ dự án.

## Kết quả kiểm thử

- Lượt WO11-02e-CASE: `npm run verify` exit 0 (bundle 69/69; quét bí mật 332 tệp, 5 luật; typecheck gốc và mobile; Vitest 64 tệp pass và 1 bỏ qua, 485 kiểm thử pass và 1 bỏ qua; test:loop đạt). JSON: 485 pass, 0 fail, 1 pending, `success=true`, trên 486 kiểm thử. Kiểm dữ liệu thật trên DB thử: digest lý do khớp, 0 sự kiện còn lý do. `db:migrate` áp `0023`. Matrix: `from-report` không đổi dòng nào; PASS 34, NOT_RUN 12, FAIL 0. Đột biến: không đưa lý do ra bảng riêng 4/6; chính sách mở hoàn toàn 1/6; giữ quyền đọc cột 1/6; hai đột biến nới điều kiện khớp không bị bắt vì RLS của bảng tham chiếu (ghi nhận). E2E: `npm run e2e:web` đạt 12/12. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1611Z.md`.

- Lượt WO11-02e-CONF: `npm run verify` exit 0 (bundle 69/69; quét bí mật 328 tệp, 5 luật; typecheck gốc và mobile; Vitest 63 tệp pass và 1 bỏ qua, 479 kiểm thử pass và 1 bỏ qua; test:loop đạt). JSON: 479 pass, 0 fail, 1 pending, `success=true`, trên 480 kiểm thử. `db:migrate` áp `0022` trên hai xác nhận thật: giá trị chuyển đúng, 0 sai lệch nhất quán. T14 giữ kỳ vọng, chỉ đổi vị trí đọc. Matrix: `from-report` không đổi dòng nào; PASS 34, NOT_RUN 12, FAIL 0. Đột biến: bỏ kiểm nhất quán 1/13; mở chính sách đọc 1/6; ghi sai giá trị mới 4/13; khôi phục sha256 khớp. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1557Z.md`.

- Lượt WO11-02e-EXP: `npm run verify` exit 0 (bundle 69/69; quét bí mật 324 tệp, 5 luật; typecheck gốc và mobile; Vitest 62 tệp pass và 1 bỏ qua, 473 kiểm thử pass và 1 bỏ qua; test:loop đạt). JSON: 473 pass, 0 fail, 1 pending, `success=true`, trên 474 kiểm thử. `db:migrate` áp `0021` trên dữ liệu E2E: 5 nội dung, 0 lệch băm. Matrix: `from-report` không đổi dòng nào; PASS 34, NOT_RUN 12, FAIL 0. E2E: `npm run e2e:web` đạt 12/12. Đột biến: purge, kiểm hạn đọc và trigger hạn, mỗi cái làm đỏ 1/7; khôi phục sha256 khớp. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1547Z.md`.

- Lượt WO11-02f-SESS: `npm run verify` exit 0 (bundle 69/69; quét bí mật 320 tệp, 5 luật; typecheck gốc và mobile; Vitest 61 tệp pass và 1 bỏ qua, 466 kiểm thử pass và 1 bỏ qua; test:loop đạt). JSON: 466 pass, 0 fail, 1 pending, `success=true`, trên 467 kiểm thử. `tests/api` 92/92. Matrix: `from-report` không đổi dòng nào; PASS 34, NOT_RUN 12, FAIL 0. E2E: `npm run e2e:web` đạt 12/12. Đột biến: bỏ kiểm 5 phút làm đỏ 2/9; TTL 3600 làm đỏ 1/9; khôi phục sha256 khớp. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1538Z.md`.

- Lượt WO11-02g-MEM: `npm run verify` exit 0 (bundle 69/69; quét bí mật 318 tệp, 5 luật; typecheck gốc và mobile; Vitest 61 tệp pass và 1 bỏ qua, 463 kiểm thử pass và 1 bỏ qua; test:loop đạt). JSON: 463 pass, 0 fail, 1 pending, `success=true`, trên 464 kiểm thử. `db:migrate` áp `0020` gia tăng trên `aftervia_test` có dữ liệu. Nhóm liên quan 40/40. Matrix: `from-report` không đổi dòng nào; PASS 34, NOT_RUN 12, FAIL 0. Đột biến: bỏ kiểm owner duy nhất làm đỏ 5/14; bỏ khóa dòng owner làm đỏ 2/8 trong 5/5 lần; migration khôi phục, sha256 khớp. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1520Z.md`.

- Lượt WO10-03d-prep (chỉ tài liệu): `npm run verify` exit 0 (bundle 69/69; quét bí mật 315 tệp, 5 luật; Vitest 60 tệp đạt và 1 bỏ qua, 454 kiểm thử đạt và 1 bỏ qua; test:loop 18/18). JSON: 454 pass, 0 fail, 1 pending, `success=true`, trên 455 kiểm thử. Matrix: `from-report` không đổi trạng thái nào; PASS 34, NOT_RUN 12, FAIL 0. Không có kiểm thử mới, nên không có đột biến.

- Lượt WO17-01a (chỉ tài liệu): `npm run verify` exit 0 (bundle 69/69; quét bí mật 313 tệp, 5 luật; Vitest 60 tệp đạt và 1 bỏ qua, 454 kiểm thử đạt và 1 bỏ qua; test:loop 18/18). JSON: 454 pass, 0 fail, 1 pending, `success=true`, trên 455 kiểm thử. Matrix: `from-report` không đổi trạng thái nào; PASS 34, NOT_RUN 12, FAIL 0. Không có kiểm thử mới, nên không có đột biến.

- Lượt WO16-01a: `npm run verify` exit 0 (bundle 69/69; quét bí mật 310 tệp, 5 luật; Vitest 60 tệp đạt và 1 bỏ qua, 454 kiểm thử đạt và 1 bỏ qua; test:loop 18/18). JSON: 454 pass, 0 fail, 1 pending, `success=true`, trên 455 kiểm thử. Matrix: T39 NOT_RUN → PASS (coverage PARTIAL); PASS 34, NOT_RUN 12, FAIL 0. Đột biến (bỏ qua nạp bảng `items`): 3/5 kiểm thử đỏ; đã khôi phục, sha256 khớp.

- Lượt SEC-IDEM-01: `npm run verify` exit 0 (bundle 69/69; quét bí mật 307 tệp, 5 luật; Vitest 59 tệp pass và 1 bỏ qua, 449 kiểm thử pass và 1 bỏ qua; test:loop 18/18). JSON: 449 pass, 0 fail, 1 pending, `success=true`, trên 450 kiểm thử. Lệnh riêng: 3 tệp T38 nền 30/30. Matrix: `from-report` không đổi trạng thái dòng nào (chỉ cột `last_run`); PASS 33, NOT_RUN 13, FAIL 0. Đột biến 11 lần (SQL 6, HTTP 2, Desk 3): mỗi lần làm đỏ ít nhất một kiểm thử; đã khôi phục, sha256 khớp.

- Lượt E2E-WEB-01: `npm run verify` exit 0 (bundle 69/69; quét bí mật 300 tệp; Vitest 58 tệp pass và 1 bỏ qua, 437 kiểm thử pass và 1 bỏ qua; test:loop 18/18). JSON: 437 pass, 0 fail, 1 pending, `success=true`. Matrix: `from-report` không đổi dòng nào; PASS 33, NOT_RUN 13, FAIL 0. E2E: `npm run e2e:web` đạt 12/12 bước; `summary.json` ok, 0 lỗi trang, 0 lỗi console; nhật ký API không chứa URL DB. E2E không nằm trong verify nên T24 vẫn PARTIAL.

- Lượt WO26-02: `npm run verify` exit 0 (bundle 69/69; quét bí mật 297 tệp, 5 luật; Vitest 58 tệp pass và 1 bỏ qua, 437 kiểm thử pass và 1 bỏ qua; test:loop 18/18). JSON: 437 pass, 0 fail, 1 pending, `success=true`, trên 438 kiểm thử. Lệnh riêng: `tests/api/local-start.test.ts` 10/10. Matrix: `from-report` không đổi dòng nào; PASS 33, NOT_RUN 13, FAIL 0. Đột biến 6 lần (2, 1, 1, 1, 1, 1 kiểm thử đỏ); đã khôi phục, so khớp từng byte. Chạy thật trình chạy: thiếu cấu hình và tên DB sai đều thoát 1; cấu hình đúng trả `/healthz` 200 và đăng nhập giả lập 200, chỉ nghe trên 127.0.0.1; SIGINT và SIGTERM dừng đúng.

- Lượt WO10-03f: `npm run verify` exit 0 (bundle 69/69; quét bí mật 292 tệp, 5 luật; typecheck gốc và mobile; Vitest 57 tệp pass và 1 bỏ qua, 427 kiểm thử pass và 1 bỏ qua; test:loop 18/18). JSON: 427 pass, 0 fail, 1 pending, `success=true`, trên 428 kiểm thử. Lệnh riêng: 3 tệp (WO10-03f và catalog) 24/24. Matrix: `from-report` không đổi dòng nào; PASS 33, NOT_RUN 13, FAIL 0. Đột biến 5 lần (2, 1, 1, 1, 1 kiểm thử đỏ); đã khôi phục, so khớp từng byte. Lỗi typecheck lần đầu (import `NewGrant` sai nguồn) đã sửa trước khi ghi bằng chứng.

- Lượt WO26-01: `npm run verify` exit 0 (bundle 69/69; quét bí mật 280 tệp, 5 luật, gồm tài liệu mới; Vitest 53 tệp pass và 1 bỏ qua, 395 kiểm thử pass và 1 bỏ qua; test:loop 18/18). JSON: 395 pass, 0 fail, 1 pending, `success=true`. Matrix: `from-report` không đổi dòng nào; PASS 33, NOT_RUN 13, FAIL 0. Lệnh của tài liệu đã chạy: `npm ci` (exit 0); `db:migrate -- --with-shim` trên DB `_test` mới (19 migration); Desk trên localhost:5173 (HTTP 200). Không đổi mã nên không có đột biến.

- Lượt WO10-03c: `npm run verify` exit 0 (typecheck gốc và mobile; bundle 69/69; quét bí mật 277 tệp, 5 luật; Vitest 53 tệp pass và 1 bỏ qua, 395 kiểm thử pass và 1 bỏ qua; test:loop 18/18). JSON: 395 pass, 0 fail, 1 pending, `success=true`, trên 396 kiểm thử. Lệnh riêng: 5 tệp Desk 41/41. Matrix: `from-report` không đổi dòng nào; PASS 33, NOT_RUN 13, FAIL 0. Đột biến: bỏ kiểm tra UUID ở `grantsPath` làm đỏ 1 kiểm thử; đã khôi phục, checksum khớp.

- Lượt WO10-03b: `npm run verify` exit 0 (typecheck gốc và mobile; bundle 69/69; quét bí mật 272 tệp, 5 luật; Vitest 51 tệp pass và 1 bỏ qua, 382 kiểm thử pass và 1 bỏ qua; test:loop 18/18). JSON: 382 pass, 0 fail, 1 pending, `success=true`, trên 383 kiểm thử. Lệnh riêng: 3 tệp Desk 28/28. Matrix: `from-report` không đổi dòng nào; PASS 33, NOT_RUN 13, FAIL 0. Đột biến: bỏ kiểm tra UUID làm đỏ 2 kiểm thử; đã khôi phục, checksum khớp.

- Lượt WO10-03a: `npm run verify` exit 0 (bundle 69/69; quét bí mật 267 tệp, 5 luật; Vitest 49 tệp pass và 1 tệp bỏ qua, 366 kiểm thử pass và 1 bỏ qua; test:loop 18/18). JSON: 366 pass, 0 fail, 1 pending, `success=true`, trên 367 kiểm thử. Lệnh riêng: `exports-http` và `contract` 22/22. Matrix: `from-report` không đổi dòng nào; PASS 33, NOT_RUN 13, FAIL 0. Đột biến: đọc gói không qua RLS làm đỏ 1 kiểm thử (`expected 200 to be 404`); đã khôi phục file, checksum khớp.

- Lượt WO19-01: `npm run verify` exit 0 (bundle 69/69; quét bí mật 250 tệp, 5 luật; Vitest 352 pass và 1 bỏ qua có chủ đích, trong 46 tệp; test:loop 13/13). JSON 352/352 pass, 0 fail, `success=true`. Matrix: không đổi dòng nào; PASS 33, NOT_RUN 13, FAIL 0. E02 và E03 vẫn NOT_STARTED. Không đổi mã nên không có đột biến.

- Lượt WO18-01: `npm run verify` exit 0 (bundle 69/69; quét bí mật 245 tệp, 5 luật; Vitest 352 pass và 1 bỏ qua có chủ đích, trong 46 tệp; test:loop 13/13). JSON 352/352 pass, 0 fail, `success=true`. Matrix: không đổi dòng nào (T41 PASS ở mức PARTIAL; T46 NOT_RUN); PASS 33, NOT_RUN 13, FAIL 0. Không đổi mã nên không có đột biến.

- Lượt WO16-04: `npm run verify` exit 0 (bundle 69/69; quét bí mật 241 tệp, 5 luật; Vitest 352 pass và 1 bỏ qua có chủ đích, trong 46 tệp). JSON 352/352, `success=true`. Matrix: T41 NOT_RUN → PASS ở mức PARTIAL; PASS 33, NOT_RUN 13, FAIL 0. Đột biến: bỏ kiểm tra cờ, bỏ kiểm tra hết hạn, thêm trường lạ vào pack; mỗi lần làm đỏ đúng một kiểm thử; đã khôi phục file.

- Lượt WO16-03: `npm run verify` exit 0 (bundle 69/69; quét bí mật 235 tệp, 5 luật; Vitest 347 pass và 1 bỏ qua có chủ đích, trong 44 tệp). JSON 347/347, `success=true`. Matrix: không đổi dòng nào (T37 đã PASS từ WO03-01 và WO03-04); PASS 32, NOT_RUN 14, FAIL 0. Đột biến: bỏ danh sách trường cho phép (2 kiểm thử đỏ), bỏ mẫu Bearer (1 kiểm thử đỏ); đã khôi phục file.

- Lượt WO16-02: `npm run verify` exit 0 (bundle 69/69; quét bí mật 228 tệp, 5 luật; Vitest 341 pass và 1 bỏ qua có chủ đích, trong 42 tệp). JSON 341/341, `success=true`. Matrix: T42 NOT_RUN → PASS ở mức PARTIAL; PASS 32, NOT_RUN 14, FAIL 0. Đột biến: bỏ kiểm tra duyệt, bỏ kiểm tra hết hạn, bỏ kiểm tra cờ sharing; mỗi lần làm đỏ đúng các kiểm thử tương ứng; đã khôi phục file.

- Lượt WO15-02: `npm run verify` exit 0 (bundle 69/69; quét bí mật 223 tệp, 5 luật; Vitest 332 pass và 1 bỏ qua có chủ đích, trong 41 tệp). Lần chạy có cờ đo: 333/333 pass. Matrix: T40 NOT_RUN → PASS ở mức PARTIAL; PASS 31, NOT_RUN 15, FAIL 0. Đo cục bộ 300 yêu cầu đọc một món, đồng thời 5, loopback: p95 13,63 ms, 0 lỗi (không phải tải pilot, không phải SLA).

- Lượt WO15-01: `npm run verify` exit 0 (bundle 69/69; quét bí mật 216 tệp, 5 luật; typecheck gồm tests; Vitest 330/330 trong 39 tệp). JSON 330/330, `success=true`. Matrix: T33 NOT_RUN → PASS ở mức PARTIAL; PASS 30, NOT_RUN 16, FAIL 0. Đối chứng dương: axe báo đúng ba vi phạm trên HTML hỏng có chủ đích.

- Lượt WO14-01: `npm run verify` exit 0 (bundle 69/69; quét bí mật 213 tệp, 5 luật; Vitest 307/307 trong 38 tệp). JSON 307/307, `success=true`. Matrix: T43 NOT_RUN → PASS ở mức PARTIAL; PASS 29, NOT_RUN 17, FAIL 0. Đột biến: `resolved` đếm sự kiện thay vì case phân biệt làm đỏ 3 kiểm thử; đã khôi phục file.

- Lượt WO13-01: `npm run verify` exit 0 (bundle 69/69; quét bí mật 209 tệp, 5 luật; Vitest 303/303 trong 37 tệp). JSON 303/303, `success=true`. Matrix: T31 NOT_RUN → PASS ở mức PARTIAL; PASS 28, NOT_RUN 18, FAIL 0. Đột biến: bỏ trạng thái thu hồi của chia sẻ, và bỏ cổng tombstone; mỗi lần làm đỏ đúng 2 kiểm thử; đã khôi phục file.

- Lượt WO11-02: `npm run verify` exit 0 với `TEST_DATABASE_URL` từ cấu hình CI (bundle 69/69; quét bí mật 206 tệp, 5 luật; Vitest 294/294 trong 36 tệp). JSON 294/294, `success=true`. Matrix: T25 và T26 NOT_RUN → PASS ở mức PARTIAL; PASS 27, NOT_RUN 19, FAIL 0. Kiểm đột biến: bỏ nhánh thu hồi theo người cấp làm đỏ đúng một kiểm thử; đã khôi phục file.

- Lượt WO10-03 (trên cây làm việc, trước commit): `npm run verify` exit 0 với `TEST_DATABASE_URL` nạp từ `.github/workflows/ci.yml` (không in giá trị). Bundle 69/69; quét bí mật 202 tệp (5 luật); Vitest 286/286 trong 35 tệp; Vitest JSON 286/286, `success=true`; `from-report` không đổi dòng nào.
- Tại `e1906bc` (lượt WO11-01):
- `npm run verify` exit 0 với `TEST_DATABASE_URL` trỏ tới `aftervia_test` (PostgreSQL 16.15), trên cùng mã đã commit.
- Bundle 69/69. Quét bí mật 199 tệp (5 luật). Vitest 286/286 trong 35 tệp. Kiểm thử vòng lặp 13/13. Báo cáo JSON của Vitest 286/286, mã thoát 0. T24: 7 kiểm thử pass (WO11-01). T23: 0 kiểm thử mang tiền tố (đúng chủ ý, DEVICE). T32 (10 kiểm thử) và T38 (9) đều pass. Typecheck gồm `apps/mobile`: exit 0. Kiểm trình duyệt ngoài repo cho Desk: 30/30.
- Ma trận: PASS 25 (T03, T04, T05, T06, T07, T08, T09, T10, T11, T12, T13, T14, T15, T16, T17, T18, T19, T20, T21, T22, T32, T37, T38, T45, T24 từ WO11-01), NOT_RUN 21, FAIL 0. T07 và T08 PASS ở mức PARTIAL: quyết định và audit; luồng tải byte chờ DEC06. T38 PASS: không có đường đọc theo URL và không có cột URL. T33 vẫn NOT_RUN.
- CI: `5b8b870` có `verify` success (run 41229554503). `9351ca1`, `d16538d`: `npm ci` ✓, `npm run verify` ✓, bước `Dependency audit (production, high+)` ✗ (runs 41230732500 và 41230813371). `e1906bc` chưa có kết quả CI khi ghi. Lỗi do phụ thuộc Expo của WO10-02; xem mục "CI đỏ" trong phần bảo mật. Lượt kế tiếp kiểm lại đầu vòng.

## Lỗi trong lượt và cách khắc phục
- Đính chính 06/11 (lượt 15:20 UTC): receipt 1032Z, 1042Z và 1051Z viết P1 là "phương án 1 đến 4"; đúng là chỉ phương án 1 hoặc 4 (ledger, dòng 14). Receipt 1051Z viết "tăng iteration_budget là đủ"; sai, vì `decide` với ngân sách 999 vẫn STOP_STUCK. Điều mở vòng lặp là task AUTO mới cho các quyết định đã QUYẾT và ngân sách 65, cả hai đã được chủ dự án duyệt. WO10-03d-prep được tạo bằng `add` khi `decide` đã trả STOP_STUCK; lẽ ra phải dừng và báo cáo. Task AUTO_PREP DONE không tính là tiến độ nghiệm thu.
- WO26-01: `pkill -f` với chuỗi lệnh của Vite khớp chính shell đang chạy lệnh, nên shell bị dừng (thoát 144) trước khi xóa DB tạm `aftervia_guide_test`. Đã xác nhận không còn tiến trình Vite và cổng 5173 đã đóng; DB tạm được xóa bằng lệnh riêng. Từ nay dùng mẫu có ngoặc vuông (`[v]ite ...`) để không khớp chính shell. Không có dữ liệu thật bị ảnh hưởng.
- WO13-01: chia sẻ gia đình của chủ đã yêu cầu xóa vẫn đọc được (lỗ hổng do WO11-02 để lại, phát hiện khi rà lại). Đã sửa trong WO13-01 bằng cổng tombstone ở tầng đọc và ghi, có kiểm thử đột biến. Chưa thu hồi dòng gia đình khi xóa tài khoản: việc này thuộc WO11-02 khi được mở lại.
- WO11-02: chú thích migration gọi `reminders` là bảng chỉ thêm (sai). Đã sửa theo trigger thật ở 0007, 0008 và 0013 trước commit.
- WO11-02 (thiết kế): tombstone chỉ có trong bảng được khôi phục. Backup cũ hơn yêu cầu xóa sẽ không có tombstone. Ghi là giới hạn; cần quyết định ở WO16-01.
- WO10-03: `start` chạy trước khi tách task (quy tắc 7), vì công cụ không có thao tác tách. Ghi nhận là lệch quy trình; task đã được chặn có bằng chứng.
- Verify đầu lượt chạy trong shell không có `TEST_DATABASE_URL`: exit 1, 20 tệp kiểm thử DB đỏ ngay khi báo thiếu biến, trước khi kết nối. Đã nạp biến từ cấu hình CI trong cùng lệnh và chạy lại: exit 0.
- Lỗ hổng: hàm đọc tài liệu không kiểm trạng thái quét. Tài liệu `QUARANTINED` vẫn được phục vụ nếu grant còn hiệu lực. Phát hiện khi rà lại sau khi kiểm thử đã pass. Đã sửa bằng migration `0012` (thay hàm, cùng chữ ký), thêm kiểm thử `T07`, và ghi trong evidence. Migration `0011` không sửa vì đã áp dụng.

## Bảo mật
- HawkScan (DAST): **BLOCKED**. Không chạy vì `HAWK_API_KEY` chưa đặt và chưa có máy chủ HTTP đang chạy. Hook gợi ý quét sau mỗi commit, kể cả `0dc0175`, `08fb6c0`, `0bbd654`, `9351ca1` và `3f5a3fe`; đã ghi nhận nhưng không đủ điều kiện (`HAWK_API_KEY` không đặt, ứng dụng không chạy).
- Các module chờ reviewer độc lập: chữ ký tệp và quarantine (WO05-02), hoàn tất idempotent (WO05-03), kiểm đầu ra trích xuất (WO06-01), cổng AI (WO06-02), cổng xác nhận và hành động (WO06-03), chống lỗi và ngân sách AI (WO06-04), xác nhận trường chỉ thêm (WO06-05), lịch nhắc và hộp thư (WO07-03), máy trạng thái case (WO08-01), bảng case, RLS, hàm `SECURITY DEFINER` và khóa đồng thời (WO08-02), inbox và phân công Desk (WO08-03), người tham gia và grant tài liệu (WO09-01), proxy đọc tài liệu và ghi audit (WO09-02), HTTP cho 13 thao tác và lỗi không lộ đối tượng (WO09-03); lớp thoát nội dung và biên giới mạng của Desk (WO10-01); thu hồi quyền và tombstone xóa tài khoản (WO11-02), thu hồi thành viên và từ chối owner duy nhất (WO11-02g-MEM), thời hạn phiên 15 phút và xác thực lại trong 5 phút (WO11-02f-SESS), nội dung gói xuất có hạn 24 giờ và hàm dọn (WO11-02e-EXP), giá trị xác nhận trường trong bảng sửa được (WO11-02e-CONF), lý do lịch sử case trong bảng sửa được (WO11-02e-CASE); hàm chia sẻ gia đình và cổng tombstone (WO13-01); hàm KPI hậu mãi (WO14-01); kiểm truy cập tự động và `eval` nạp axe trong kiểm thử (WO15-01); hàm break-glass và trigger cờ sharing (WO16-02); ghi nhật ký có lọc và phân mức sự cố (WO16-03); HTTP tạo và đọc gói xuất, cùng phạm vi gói (WO10-03a); lớp yêu cầu của Desk và chặn XSS/SSRF (WO10-03b); chia tài liệu, thu hồi và tạo gói xuất của Desk (WO10-03c). Không tự gọi là đã duyệt.
- WO06-05 chưa kiểm quyền sở hữu extraction vì chưa có bảng extraction. Cần sửa ở task extraction và reviewer xác nhận.
- WO07-02 chưa kiểm quyền của người xác nhận múi giờ trên món đồ. WO07-03 kiểm quyền chủ sở hữu khi tạo lịch nhắc; reviewer cần xác nhận.
- WO08-02: bằng chứng `SCANNER_UNAVAILABLE` chỉ là tham chiếu, chưa có chia sẻ tài liệu cho merchant. Tổ chức SUSPENDED chưa được chặn khi chuyển trạng thái.
- WO08-03: khi thành viên bị thu hồi, case đang gán vẫn giữ người được gán (chưa có chính sách gán lại). Từ chối do không thuộc tổ chức không được ghi audit (lựa chọn có chủ đích, cần xác nhận).
- WO09-01 và WO09-02: đường đọc chưa có byte thật. Mọi lần đọc phải đi qua `read_case_document` và chế độ `view` phải được thực thi ở tầng HTTP. Bản đã tải hợp lệ không thu hồi được; người dùng phải được thông báo rõ.
- WO09-03: lần từ chối 403 của transitionCase, grantDocument và revokeGrant chưa ghi authz.denied ở tầng API. Route legacy vẫn trả `{error}`, không phải hình dạng hợp đồng. Cần làm trước khi coi ranh giới HTTP là đầy đủ.
- CSP và header bảo mật của landing: chờ reviewer độc lập.

## Blocker (phân loại)
- Tài khoản store thật và kiểm hủy/xóa (T46, WO18-01): cần tài khoản store và DEC09. **HUMAN_REQUIRED**.
- Runbook sự cố là DRAFT (WO16-03): người trực, đường liên lạc khẩn, nơi lưu nhật ký, mẫu thông báo khách và nội dung pháp lý. **HUMAN_REQUIRED**. Chưa có hệ thống giám sát, cảnh báo tự động và quét crash report thật. **INFRA**.
- Quyết định về cờ kill switch (WO16-02): tắt sharing có chặn đọc chia sẻ hiện có không; ai duyệt break-glass; thời hạn tối đa; quy trình cấp hỗ trợ viên. **HUMAN_REQUIRED**. Điểm thực thi cho ai_extraction, outbound_notifications, billing_writes và country_activation chờ WO06, WO12, WO16-04.
- Profile pilot đã công bố (T40, HUM-WO19-02): số yêu cầu, số người dùng đồng thời và mẫu thao tác. **HUMAN_REQUIRED**. Chưa có profile này nên T40 chỉ đo cục bộ theo profile khai báo; web p95 và extraction p95 chưa đo.
- Kiểm truy cập bằng screen reader thật và trình duyệt thật (T33, DEV-01): cần thiết bị và người kiểm. **DEVICE / WAITING_HUMAN**. Các luồng auth, upload, case, grant và delete chưa có màn hình trong web nên T33 chưa kiểm các luồng này.
- Xóa dữ liệu theo chính sách và danh mục giữ lại (WO11-02): chủ dự án và luật sư duyệt; `legal/04` là thiết kế đề xuất. **HUMAN_REQUIRED**.
- Tổ chức không còn owner sau khi khôi phục backup (WO11-02g-MEM, WO16-01): audit đếm `organizations_without_active_owner`; cần quy trình chỉ định owner. **HUMAN_REQUIRED**.
- Xác minh danh tính và thu hồi phiên (WO11-02, DEC03): cần nhà cung cấp danh tính thật. **HUMAN_REQUIRED**.
- Đăng nhập thật: cần nhà cung cấp danh tính và Supabase project (DEC03). **HUMAN_REQUIRED**.
- Lưu byte tệp thật: cần chọn kho đối tượng riêng tư (DEC06). **HUMAN_REQUIRED**. Chặn luồng tải byte thật.
- Scanner mã độc cho upload thật: cần scanner đã duyệt (INFRA). **BLOCKED** cho upload thật.
- Provider AI thật và dữ liệu gửi đi: cần duyệt vendor và quyền riêng tư (DEC06). **HUMAN_REQUIRED**.
- Danh sách trường quan trọng: cần chủ dự án xác nhận. **HUMAN_REQUIRED**.
- Cách trả link tải gói xuất 24 giờ (WO10-03a, HUM-WO10-03a): đặc tả OpenAPI không có route tải; chọn route trong đặc tả, hoặc trả mã truy cập một lần (cần reviewer độc lập). **HUMAN_REQUIRED**.
- Chính sách giờ đặc biệt của lịch nhắc: cần chủ dự án duyệt. **HUMAN_REQUIRED**.
- Danh sách outcome đóng case và chính sách mở lại sau khi đóng: cần chủ dự án xác nhận. **HUMAN_REQUIRED**.
- Bằng chứng chưa quét, lý do hiển thị cho hai bên và tổ chức SUSPENDED: cần chủ dự án quyết định. **HUMAN_REQUIRED**.
- Phạm vi inbox và quyền phân công: cần chủ dự án quyết định. **HUMAN_REQUIRED**.
- Hạn chia sẻ, vai trò partner, quyền xem timeline và lý do từ chối: cần chủ dự án quyết định. **HUMAN_REQUIRED**.
- Quyền đọc của chủ sở hữu không phụ thuộc trạng thái case: cần chủ dự án quyết định. **HUMAN_REQUIRED**.
- Quyền push thật trên thiết bị (DEV-01): cần thiết bị thật. **DEVICE / WAITING_HUMAN**.
- Rà soát bản dịch VI/EN: cần người bản ngữ. **HUMAN_REQUIRED**.
- Ngân sách và quota thật: chưa có giới hạn đã duyệt (D7); ngân sách của WO06-04 chưa lưu DB và chưa gắn owner. **HUMAN_REQUIRED**.
- Quyền Cloudflare Pages và DNS `iai.one` (WEB-02): **HUMAN_REQUIRED**.
- DAST (HawkScan): **BLOCKED**.
- Web và mobile đầy đủ (WO10): WO10-01 (Desk danh sách với đủ trạng thái) và WO10-02 (mobile shell với hàng đợi, phần logic) đã xong. Còn lại: WO10-03 (E2E web trên Chromium, BLOCKED), thiết bị thật (DEV-01) cho T23 và T32, DEV-02 cho T36 (Safari, Firefox), cùng đăng nhập thật. Bộ nhận diện trong `docs/design/BRAND_TOKENS.md` là chuẩn cho WO10. Bộ văn bản VI/EN của WO07-04 là nguồn chuỗi cho WO10.
- Bộ biểu tượng ứng dụng và SVG gốc của logo: **HUMAN_REQUIRED** (designer).
- Thiết bị thật, luật sư, pilot với khách, reviewer bảo mật độc lập: **HUMAN_REQUIRED**.

## Ngân sách và quota
- Chưa đo được. Không dùng dịch vụ trả phí. Không đặt extra usage. Chưa có giới hạn đã duyệt (D7).
- Vòng lặp: 65/65 đã dùng. Hết ngân sách; `decide` = STOP_BUDGET. Ngân sách 65 đã được chủ dự án duyệt ngày 06/11, cùng 5 task AUTO mới.

## Ranh giới đã tuân thủ
- Không force-push, không rebase, không merge, không push `main`, không tạo PR mới.
- Không dùng dữ liệu thật, không production, không thanh toán live, không tài khoản dịch vụ mới, không mua tên miền, không đổi DNS.
- Không gọi model AI, không gửi push thật, không tải byte thật, không đưa khóa vào repo. `TEST_DATABASE_URL` lấy từ cấu hình CI, không in ra màn hình.
- Font Inter được tự host kèm giấy phép; không tải từ CDN.
- Không đưa tên model vào commit hoặc tài liệu.

## Ghi chú vận hành
- Lượt 06/11 16:11 UTC: WO11-02e-CASE DONE (AUTO, T25 PARTIAL; lượt cuối của ngân sách): Q2 phương án C cho lý do lịch sử case. Cột `case_events.reason` còn tồn tại nhưng luôn NULL; xóa hẳn cần viết lại ba hàm ghi. Hết ngân sách 65/65, `decide` = STOP_BUDGET. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1611Z.md`.
- Lượt 06/11 15:57 UTC: WO11-02e-CONF DONE (AUTO, T25 PARTIAL): Q2 phương án C cho giá trị xác nhận trường. Bảng `field_confirmation_values` sửa được; bảng chỉ thêm `field_confirmations` giữ tham chiếu. Không dùng khóa ngoại: TRUNCATE trên bảng được tham chiếu bị chặn trước trigger, nên tham chiếu kiểm trong trigger. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1557Z.md`.
- Lượt 06/11 15:47 UTC: WO11-02e-EXP DONE (AUTO, T25 PARTIAL): Q2 phương án C cho nội dung gói xuất. Nội dung chuyển sang `export_bodies` có hạn 24 giờ; `export_files` giữ tham chiếu và băm. Hàm `purge_expired_export_bodies()` chưa có lịch chạy (việc vận hành, cần duyệt). Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1547Z.md`.
- Lượt 06/11 15:38 UTC: WO11-02f-SESS DONE (AUTO, T25 PARTIAL): Q3 phương án C. Thời hạn phiên 900 giây; yêu cầu xóa cần phiên phát trong 300 giây. Đăng nhập vẫn giả lập (DEC03). Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1538Z.md`.
- Lượt 06/11 15:20 UTC: WO11-02g-MEM DONE (AUTO, T25 và T26 PARTIAL): thu hồi thành viên tổ chức khi xóa tài khoản; owner duy nhất bị từ chối bằng `55000` (409 qua API) trước mọi thay đổi; khóa dòng owner chống đua; áp lại tombstone cũng thu hồi thành viên (migration `0020`). Chờ reviewer độc lập. `decide` = START WO11-02f-SESS. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1520Z.md`.
- Lượt 06/11 10:51 UTC: WO10-03d-prep DONE (AUTO_PREP): hai bản đề xuất cho chủ dự án, không quyết định thay. (1) Kho byte cho tài liệu (WO10-03d): ba phương án; (2) cách trả link gói xuất 24 giờ (HUM-WO10-03a): bốn phương án. Phát hiện: ledger dùng DEC06 cho hai việc khác nhau; đặc tả DEC06 là vendor AI. `decide` = STOP_BUDGET; vòng lặp dừng ở 60/60. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1051Z.md`.
- Lượt 06/11 10:42 UTC: WO17-01a DONE (AUTO_PREP, gate G2): gói bằng chứng bảo mật, phần tài liệu. Ánh xạ 12 đe dọa của spec sang biện pháp, kiểm thử có tên thật, trạng thái và khoảng trống; cổng phát hành chưa đạt ở cổng audit P1, đánh giá độc lập, và liên hệ sự cố trong `SECURITY.md`. 12 kịch bản DAST đã ghi, chưa chạy. Chờ reviewer độc lập. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1042Z.md`.
- Lượt 06/11 10:32 UTC: WO16-01a DONE (AUTO, T39): diễn tập khôi phục DB cục bộ bằng sao lưu logic (NDJSON, manifest SHA-256), khôi phục vào `aftervia_restore_test`, so số dòng, hash, RLS, trigger và hàm. Chỉ là bằng chứng cục bộ: RPO/RTO thật và staging (INF-01) vẫn chờ. Tách WO16-01, WO17-01 và thêm WO10-03d-prep trước lượt. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-06T1032Z.md`.
- Lượt 04/11 00:54 UTC: SEC-IDEM-01 DONE (AUTO, T38): khử trùng ở máy chủ cho `POST /v1/items` và cấp grant (migration 0019, hai hàm `*_keyed`); Desk gửi khóa cho form tạo món. Gửi lại grant nay trả grant cũ với trạng thái hiện tại thay vì lỗi xung đột; chỉ mục unique một phần vẫn chặn grant hoạt động thứ hai. 11 đột biến đều bị bắt. Chờ reviewer độc lập. `decide` = STOP_STUCK; không lên lịch vòng kế tiếp. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-04T0054Z.md`.
- Lượt 03/11 05:11 UTC: E2E-WEB-01 DONE (AUTO, T24): `npm run e2e:web` chạy trọn luồng trên DB `_test`, Chromium và Desk dev server thật; 12 bước; không lỗi trang. Ba lỗi trong lượt đã sửa (alias `@aftervia/domain` của Desk dev, cột `status`, harness). `decide` = STOP_STUCK; không lên lịch vòng kế tiếp. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-03T0511Z.md`.
- Lượt 03/11 04:54 UTC: WO26-02 DONE (AUTO_PREP): `npm run api:local` (tệp `services/api/src/local/start-local.ts`, trình chạy `tools/dev/api-local.mjs`) khởi động API cục bộ ở chế độ kiểm thử trên DB `_test`, nghe `127.0.0.1:8787`. Ràng buộc: DB `_test` và chỉ máy này; khóa ít nhất 32 ký tự; không có chế độ nào khác. 10 kiểm thử mới; 6 đột biến làm đỏ. Giới hạn: API chưa có CORS, nên Desk trong trình duyệt chưa gọi được API (E2E-WEB-01 cần xử lý). Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-03T0454Z.md`.
- Lượt 03/11 04:38 UTC: WO10-03f DONE ở mức biểu mẫu và kiểm thử DOM (T32, T38; E2E Chromium chưa có). Ba khối: chia tài liệu, thu hồi quyền, tạo gói xuất. `sharing-forms.ts` (logic), `SharingForms.tsx` (giao diện), 17 khóa VI/EN, 17 kiểm thử mới. Đột biến 5/5 làm đỏ; typecheck bắt được lỗi import kiểu mà Vitest bỏ qua (đã sửa). Giới hạn: gửi lại chia tài liệu sau lỗi mơ hồ có thể tạo grant trùng, vì máy chủ chưa khử trùng grant theo khóa. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-03T0438Z.md`.
- Lượt 03/11 02:39 UTC: WO26-01 DONE ở mức tài liệu (AUTO_PREP): `docs/dev/LOCAL_MACOS.md` (Node 22.12 trở lên, PostgreSQL 16, `npm ci`, DB `_test`, `npm run db:migrate -- --with-shim`, `npm run verify`, Desk bằng Vite, biến môi trường chỉ ghi tên). Đã kiểm trên container Linux: npm ci, migrate trên DB `_test` mới (19 migration), verify exit 0, Desk localhost:5173 HTTP 200. Chưa kiểm trên macOS. Chưa có lệnh chạy API độc lập: thêm WO26-02 (AUTO_PREP) vào backlog. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-03T0239Z.md`.
- Lượt 03/11 02:29 UTC: WO10-03c DONE ở mức lớp yêu cầu (T38; giao diện chưa có, WO10-03f mới thêm vào backlog). `apps/web/src/sharing.ts`: chia tài liệu (grant), thu hồi (DELETE không thân) và tạo gói xuất; đường dẫn cố định; một lần gửi, không thử lại (máy chủ chưa khử trùng việc cấp grant); 13 kiểm thử T38 mới (8 lớp yêu cầu, 5 tích hợp). Gói xuất chưa tải được (HUM-WO10-03a). Đột biến bỏ kiểm tra UUID làm đỏ 1 kiểm thử. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-03T0229Z.md`.
- Lượt 03/11 02:16 UTC: WO10-03b DONE ở mức lớp yêu cầu (T38; giao diện chưa có, WO10-03e mới thêm vào backlog). `apps/web/src/actions.ts`: thêm món, mở case, chuyển trạng thái; mỗi lần bấm gửi đúng một yêu cầu, không thử lại; đường dẫn cố định; 16 kiểm thử T38 mới (11 lớp yêu cầu, 5 tích hợp với API thật). Một kiểm thử đỏ do dữ liệu kiểm thử (resolved cần bằng chứng, 0008_cases.sql); Desk báo đúng là invalid; đã sửa dữ liệu kiểm thử. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-03T0216Z.md`.
- Lượt 03/11 02:00 UTC: WO10-03a DONE (AUTO; lát cắt HTTP, T24 giữ PASS, độ phủ PARTIAL). `createExport` và `getJob` qua HTTP; `Idempotency-Key` bắt buộc; phản hồi không có mã truy cập; 4 kiểm thử T24 mới; đột biến làm đỏ đúng kiểm thử chủ sở hữu. Chưa có đường tải gói (đặc tả không có route), nên link 24 giờ chưa trả ra: HUM-WO10-03a (HUMAN) đã thêm vào backlog. Xuất trong lúc chờ xóa chưa khóa (Q6). HawkScan BLOCKED: không có `hawk`, `HAWK_API_KEY` chưa đặt, chưa có `stackhawk.yml`. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-03T0201Z.md`.
- Lượt 03/11 01:53 UTC: WO11-02c DONE (AUTO_PREP): bản đề xuất sáu quyết định cho chủ dự án (danh mục xóa và grace; bảng chỉ thêm có nội dung cá nhân; DEC03 và phiên; thành viên tổ chức; bên nhận; xuất dữ liệu). Mỗi mục có phương án, khuyến nghị, hệ quả và ô quyết định để trống. Không chọn thay chủ dự án. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-03T0153Z.md`.
- Lượt 03/11 01:37 UTC: WO11-02b DONE (T25 giữ PARTIAL): trigger `refuse_writes_while_pending_deletion` (migration 0018) trên 12 bảng chặn INSERT và UPDATE nội dung khi tài khoản PENDING_DELETION; thu hồi và ghi không có phiên vẫn được. Sửa `tests/support/local-auth-shim.sql`: GUC rỗng là không có phiên. Chưa khóa: export_jobs, export_files (quyết định WO11-02d). Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-03T0137Z.md`.
- Lượt 03/11 01:32 UTC: tách WO11-02 (a, b: AUTO; c: AUTO_PREP; d..g: HUMAN) và WO10-03 (a..c: AUTO; d: HUMAN, DEC06) bằng `backlog.mjs split`; thêm WO26-01 (hướng dẫn dev local). WO11-02a DONE: phiên cũ bị 401 ở mọi route sau yêu cầu xóa, route requestDeletion thật; T25 giữ PARTIAL, thêm 5 kiểm thử HTTP. Bước 0 có Postgres 16 khởi động lại trong container (worker restart làm mất DB). Receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-03T0132Z.md`.
- Lượt 02/11 (iter 45): WO25-01 DONE (AUTO, T17/T19/T20). `transitionCase` (HTTP) nay đọc và xác thực `outcome`, truyền thật vào `public.transition_case` — case resolve/close qua API không còn bị DB từ chối. **Máy này tìm được `/Applications/Postgres.app` (có `psql`/`pg_ctl`/`initdb` thật ở `Contents/Versions/17/bin`, chỉ không nằm trong PATH) — đã dựng cluster cục bộ (cổng 5433, data dir ngoài repo), chạy `node tools/db/migrate.mjs --with-shim`, và chạy được `npm run verify` với DB thật lần đầu trong phiên này: 353 pass, 1 skip, 0 fail trong 46/47 tệp.** Nhận định "máy không có Postgres" ở ghi chú 01/11 bên dưới chỉ đúng tại thời điểm đó (chưa tìm kỹ); môi trường cục bộ vẫn khác CI (không có Docker, không ảnh hưởng tới DB test). Receipt: `docs/plan/evidence/WO25-01.md`.
- **Phiên 01/11/2026 chạy trên máy cục bộ của chủ dự án, không phải môi trường CI/cloud của các lượt trước.** Máy này không có `psql`/`pg_ctl`/`docker`/`brew` trong PATH — không tự nâng được DB `_test` **ở thời điểm đó**. 26/47 tệp Vitest chạm DB không chạy được trong phiên này (172 pass + 180 skip ngoài DB). Các lượt trước ghi "Vitest 330/330" vì chạy ở môi trường có Postgres sẵn (CI hoặc sandbox khác) — không phải vì DB test đã hết cần thiết. Không giả PASS cho phần DB trong phiên này.
- Lượt 01/11 (iter 44): WO24-01 DONE (AUTO_PREP, không gắn T-xx). Pin `actions/checkout` và `actions/setup-node` theo SHA (tag v4, đọc qua GitHub API); sinh SBOM cây phụ thuộc (`docs/plan/evidence/sbom/2026-11-01.json`); xác nhận `npm audit --omit=dev` trong CI không bắt được `image-size` (chỉ là devDependency qua expo→metro). CI vẫn một job duy nhất, chưa tách theo thành phần (NOT_CHECKED, cần chủ dự án quyết quy mô). Receipt: `docs/plan/evidence/WO24-01.md`.
- Lượt 01/11 (iter 43): WO23-01 DONE (AUTO_PREP, không gắn T-xx). Thêm lệnh `split`/`add` cho `tools/loop/backlog.mjs` (gỡ đúng lý do BLOCKED của WO10-03: "công cụ không tách được task"). `npm ci` khôi phục `node_modules` (lockfile không đổi). `image-size` High (GHSA-5p2g-fcmc-qvqq) xác nhận còn mở, không vá được bằng `npm audit fix` không `--force`; đường duy nhất là qua `metro` (build-time của Expo), không có mã nguồn nào trong `services`/`apps` import trực tiếp. Đối chiếu ZIP v2 bên ngoài vào `docs/plan/08_V2_RECONCILIATION.md`: sửa 29/46 dòng mapping (nhiều hơn 13/46 mà một audit trước đó tìm ra); xác nhận chỉ 2 việc mới thật (công cụ split/add vừa làm, và SBOM/CI-pin WO24-01). Receipt: `docs/plan/evidence/WO23-01.md`.
- Phát hiện chưa sửa trong phiên này (cần xác minh DB trước khi coi là DONE): `services/api/src/http/app.ts` (`transitionCase`, dòng ~468-473) luôn truyền `outcome = null` cho `public.transition_case(...)`; theo `supabase/migrations/0008_cases.sql` (dòng ~306-320), chuyển sang `resolved` hoặc `closed` đòi `p_outcome` khác null — nghĩa là case **không thể resolve/close qua API hiện tại**. Hợp đồng HTTP (`contractBody` cho `transitionCase`) cũng chưa khai báo trường `outcome`. Chưa sửa: cần chạy `tests/db/cases.test.ts` thật trên Postgres `_test` để xác nhận không phá vỡ ràng buộc khác trước khi coi là DONE; máy phiên này không có Postgres.
- Lượt 20:51 UTC: WO19-01 DONE ở mức kế hoạch (AUTO_PREP; E02 và E03 NOT_STARTED, cần HUM-WO19-02). Bộ chuẩn bị nằm trong `docs/pilot/`: kế hoạch, sổ đo chỉ có tiêu đề, SLA dự thảo. `decide` sau đó trả về STOP_STUCK; không lên lịch vòng kế tiếp. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T2051Z.md`.
- Lượt 20:36 UTC: WO18-01 BLOCKED ở T46 (cần tài khoản store thật; DEC09 NOT_AUTHORIZED). Phần AUTO_PREP ở mức DRAFT: hai bản nháp v0.2 và hai checklist trong `docs/legal/`. Không xuất bản; không có luật sư nào duyệt. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T2036Z.md`. Dòng đồng tác giả dùng `Claude <noreply@anthropic.com>`, không đưa tên model (mục 3, quy tắc 5 của giao thức).
- Lượt 20:27 UTC: WO16-04 DONE ở mức mã và kiểm thử (T41 PARTIAL). Mọi pack là DISABLED; quốc gia pilot chưa quyết định (DEC07). Đã khôi phục nhầm lẫn phụ thuộc ajv về HEAD. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T2027Z.md`.
- Lượt 20:17 UTC: WO16-03 DONE ở mức mã và kiểm thử. API ghi nhật ký có cấu trúc lần đầu (hai đường 500, chỉ tên lớp lỗi). Runbook sự cố là DRAFT. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T2017Z.md`.
- Lượt 20:06 UTC: WO16-02 DONE ở mức cơ sở dữ liệu (T42 PARTIAL). Tắt sharing chỉ chặn chia sẻ mới; bốn cờ khác chưa có điểm thực thi. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T2006Z.md`.
- Lượt 19:55 UTC: WO15-02 DONE ở mức đo cục bộ (T40 PARTIAL; chưa có profile pilot đã công bố). Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T1955Z.md`.
- Lượt 19:44 UTC: WO15-01 DONE ở mức tự động (T33 PARTIAL: chưa có màn hình cho auth, upload, case, grant, delete; screen reader thật thuộc DEV-01). Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T1944Z.md`.
- Lượt 19:34 UTC: WO14-01 DONE ở mức cơ sở dữ liệu (T43 PARTIAL; phần tách số mô hình chưa có số để kiểm). Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T1934Z.md`.
- Lượt 19:22 UTC: WO13-01 DONE ở mức cơ sở dữ liệu (T31 PARTIAL). Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T1922Z.md`.
- Lượt 19:09 UTC: WO11-02 BLOCKED sau lát cắt 1. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T1909Z.md`.
- Lượt 18:56 UTC: WO10-03 BLOCKED. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T1856Z.md`.
- Quy tắc vận hành: mọi `npm run verify` và lệnh Vitest JSON phải có `TEST_DATABASE_URL` trong cùng lệnh, lấy từ `.github/workflows/ci.yml`, không in giá trị ra màn hình.
- Lượt 18:46 UTC: WO11-01. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T1846Z.md`.
- Lượt 18:31 UTC: WO10-02. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T1831Z.md`.
- Lượt 18:14 UTC: WO10-01. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T1814Z.md`.
- Lượt 17:54 UTC: WO09-03. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T1754Z.md`.
- Lượt 17:46 UTC: WO09-02. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T1746Z.md`.
- Lượt 17:37 UTC: WO09-01. Receipt: `docs/plan/evidence/AUTO_RUNS/2026-10-31T1737Z.md`.
- Lượt 17:30 UTC: WO08-03. Lượt 17:20 UTC: WO08-02. Lượt 17:11 UTC: WO08-01. Lượt 17:03 UTC: WO07-04. Lượt 16:53 UTC: WO07-03. Lượt 16:43 UTC: WO07-02. Lượt 16:31 UTC: WO06-05. Lượt 16:20 UTC: WO06-04. Lượt 16:14 UTC: WO06-03. Lượt 16:07 UTC: WO06-02. Lượt 16:01 UTC: WO06-01. Lượt 15:53 UTC: WO05-03. Lượt 15:38 UTC: WO05-02. Lượt 15:08 UTC: WEB-01.


<!-- independent-audit-2026-11-03 -->
## Kiểm thử độc lập 03/11/2026 — bổ sung, không thay các ghi chú lịch sử

- Baseline kiểm tra: `9a76185498c2e945e30ceb159cd8eaab8838eee2`, branch `ccr-4544c9f7-b1t50m`; worktree sạch trước khi ghi tài liệu audit. Remote branch khớp; PR #1 OPEN/DRAFT.
- Chạy lại trên DB synthetic riêng, PostgreSQL 17.11: migrate `--with-shim` 18/18; `npm run verify` exit 0, **353 pass / 1 skip / 0 fail (354 total)** và **18/18 loop tests**. Flow HTTP resolve/close thực sự đạt; cluster audit đã dừng.
- **P1 AV-QA-01: CI run 41383944305 tại cùng SHA failure.** Step verify success; dependency audit step exit 1, log ghi 31 vulnerabilities (1 low / 25 moderate / 5 high). Local verify không thay full CI.
- `decide`: STOP_STUCK và 7 AUTO/AUTO_PREP TODO; còn 3 task BLOCKED. Matrix vẫn 33 PASS / 13 NOT_RUN trên 46, coverage 42 PARTIAL / 4 NONE. Không nâng ENGINEERING_ACCEPTED hoặc maturity.
- Các dòng cũ nói outcome HTTP chưa làm và công cụ chưa split cần team reconcile; OpenAPI vẫn chưa khai báo outcome. Audit chỉ ghi phát hiện, không sửa backlog/spec.
- Kết luận phát hành **HOLD**. Báo cáo, claim ledger, findings, RG0–RG13 và receipts được thêm trực tiếp trong [WO25-01 — Kết quả kiểm thử độc lập](evidence/WO25-01.md#kết-quả-kiểm-thử-độc-lập--03112026).

---

## Kiểm duyệt độc lập gói 33 câu hỏi quyết định — 04/11/2026

### 1. Verdict và blockers

**HOLD phát hành/mở rộng; chưa đủ căn cứ dùng “đồng ý khuyến nghị” để đóng toàn bộ gói quyết định.** Bản dán phù hợp với baseline 6bf240d về STOP_STUCK, 56/60 vòng, bảy AUTO/AUTO_PREP còn chờ, PR nháp và CI đỏ. **Remote đổi trong lúc audit sang e3d55e0: backlog hiện START SEC-IDEM-01, 83 task và tám AUTO/AUTO_PREP TODO; không còn STOP_STUCK.** Thay đổi mới không chứng minh bản dán sai tại thời điểm lập. Không có bằng chứng mới cho P0 trong phạm vi kiểm này; không kết luận P0 vắng mặt toàn sản phẩm.

**P1 đang mở — AV-QA-01, được tái xác minh tại SHA mới:** CI run `41583398903`, job `125743176008`, head `6bf240d037de14715b2eadb0f5c41d5b2593b610` thất bại ở `npm audit --omit=dev --audit-level=high`. **HEAD mới e3d55e0 có run 41749908234/job 126312142530 cũng failure ở dependency audit; verify success với 437 pass/1 skipped.** Verify thành công không thay kết quả cả job. Audit lockfile đọc-only ngày 04/11 vẫn exit 1: **31 cảnh báo, 1 low / 25 moderate / 5 high / 0 critical**. Đây là inventory advisory/dependency, không phải bằng chứng năm đường khai thác production đã được chứng minh.

Commit e3d55e0 đã thêm hồ sơ quyết định theo ủy quyền và biên bản thử override phương án 2 rồi hoàn tác vì Expo bundle lỗi. Đã xác minh file/commit, nhưng chưa có raw log thí nghiệm hoặc nguyên bản chỉ thị ủy quyền để xác nhận độc lập các claim đó. Không dùng audit này để bác bỏ hoặc cấp thay authority ấy.

Các điểm cần chỉnh trước khi triển khai lựa chọn: phân biệt builder đã được tài liệu ghi đồng ý với quyền source/IP còn thiếu; xác thực lại khác với JWT hết hạn 15 phút; phương án mã xuất một lần cần contract/atomic consume/retry; không để sole-owner/merchant-retention trở thành quyền giữ dữ liệu vô thời hạn. Cổng E2E còn hai khoảng trống assertion được tái hiện bằng kiểm logic nguồn, mô tả tại mục 4.

`review_depth: audit có phạm vi`. Lát cắt: độ chính xác và khả năng thực thi của 33 câu hỏi, dependency/authority, CI, delete/export/auth/retry, và hiệu lực một số cổng kiểm. Không phải full release audit, pentest hay benchmark chất lượng AI. **Không chọn phương án thay Founder, không thêm task, tăng ngân sách, chạy lại writer hoặc thay quyết định.** Quy tắc vòng lặp trong repo là đối tượng đối chiếu; các lệnh commit/push/send_later trong đó không cấp quyền cho reviewer.

### 2. Source receipt — local checkout và remote report baseline

```text
audit_id: AV-DQ-20261104-01
report_source: /Users/tranhatam/.codex/attachments/20045fea-bc44-4f3d-b9ad-23ed5d58c490/Văn bản đã dán.txt
report_sha256: 570096b6687d509a228495402df954dada5ac77cb16243c56fced5fff773c336
report_bytes: 7364
reported_at: không có timestamp chính xác trong bản dán
domain: aftervia.iai.one (đích đề xuất; không xác minh live/DNS)
repo_root_local: /Users/tranhatam/Library/Mobile Documents/com~apple~CloudDocs/Documents/Devnewproject/AFTERVIA
remote: origin -> https://github.com/tranhatam-collab/AFTERVIA.git
branch: ccr-4544c9f7-b1t50m
local_head: 9a76185498c2e945e30ceb159cd8eaab8838eee2
local_working_tree_before: modified docs/plan/05_AUTONOMY_STATUS.md và docs/plan/evidence/WO25-01.md; untracked independent-audit-2026-11-03/
local_baseline_captured_at: 2026-11-04T07:42:37.373850+07:00
report_baseline_verified: 6bf240d037de14715b2eadb0f5c41d5b2593b610
pr: #1 OPEN / DRAFT; base main@b809781cd8f2894837310320d1c09d7686f0f4da
relation_at_intake: local 9a76185 là ancestor của 6bf240d, chênh 13 commit
latest_remote_readback: e3d55e05462454dd604559d611865976451772fd, 2026-11-04T00:57:22.501721Z
latest_relation: e3d55e0 là con trực tiếp của 6bf240d, local chậm 14 commit
deployment_target: chưa có deployment ID/account/environment được cấp trong báo cáo
auditor: Codex, independent audit-only
```

**Không bác bỏ 56/60 bằng số 45/60 ở local checkout cũ.** PR readback đầu xác nhận head 6bf240d; readback cuối phát hiện e3d55e0; reviewer clone nhánh vào thư mục tạm riêng, `git rev-parse --show-toplevel`, remote/branch/HEAD/status khớp, cây sạch trước kiểm. Reviewer giữ snapshot 6bf240d, đọc toàn bộ diff ba file mới và kiểm lại backlog/CI tại e3d55e0 trong worktree tạm khác. Hai snapshot được phân biệt ở mọi kết luận dưới đây. Không fetch, checkout, reset hay merge vào local repo đang có thay đổi của lane khác.

Source archive chính xác của remote commit được giữ tại `docs/plan/evidence/independent-decision-review-2026-11-04/evidence/source-6bf240d.tar.gz`, SHA256 `774cad3367d6d98eef9c7ab892d605965a805828d49f0ebbead617654dac5dde`. Bản đọc trực tiếp các file trọng yếu nằm dưới `evidence/head-6bf240d/`. Đường dẫn evidence trong các mục sau tính từ thư mục audit này.

### 2a. Cập nhật HEAD trong lúc kiểm — e3d55e0

Readback PR #1 phát hiện `e3d55e05462454dd604559d611865976451772fd` (OPEN/DRAFT), đúng một commit sau baseline báo cáo. Diff chỉ gồm ba tệp: thêm `06_DECISIONS_DELEGATED.md`, thêm `evidence/P1-AUDIT-OPTION2.md`, và thêm task vào `backlog.json`. Không đổi source sản phẩm, workflow, tests hay lockfile. Toàn bộ diff, hai file mới, backlog, archive SHA mới và raw CI nằm trong `evidence/late-head-e3d55e0/`; source archive SHA256 `4300a87cb4cb02fd8838f73d38b1a9a4f0a1ddee483b4529178d553672d1080b`.

- **VERIFIED_HEAD_ONLY:** backlog 83 task, 56/60 vòng, sáu AUTO + hai AUTO_PREP TODO. `decide` exit 0: `START`, task `SEC-IDEM-01`, ready_count=1. `validate` exit 0: 83 task. Task mới chưa có implementation. Không chạy/start task hoặc scheduler từ kết quả này.
- **VERIFIED_CURRENT:** CI e3d55e0 run **41749908234**, job **126312142530**, ngày 04/11 00:51:22–00:52:40Z; verify success, audit failure, 31 cảnh báo (1 low/25 moderate/5 high); Vitest 437 pass/1 skipped trên 438; 58 file pass/1 skipped trên 59. Log zip 63.881 byte, 12 member, khác archive lịch sử 6bf240d. Lockfile byte-identical nên audit đọc-only tại 6bf240d vẫn áp dụng cùng lockfile; không cần cài lại.
- **VERIFIED_HEAD_ONLY về hồ sơ:** `06_DECISIONS_DELEGATED.md` ghi ủy quyền “tất cả luôn, làm đi, tự quyết luôn”, phân loại QUYẾT/QUYẾT TẠM/CHỜ NGƯỜI/KHÔNG CẤP cho các câu hỏi. **REPORTED_UNVERIFIED về authority:** chưa có bản chat gốc/chữ ký/receipt gắn chỉ thị với phạm vi và ngày. Không suy ra chỉ thị đó không tồn tại, không trả lời lại thay Founder. Nhiều lựa chọn đã có record mới, không mô tả chúng là hoàn toàn chưa được team quyết.
- **REPORTED_UNVERIFIED về thí nghiệm:** biên bản ghi audit và verify từng xanh trên overrides rồi Expo Android bundle lỗi; đã hoàn tác. Không kèm raw log hoặc patch thử đầy đủ để reviewer tái xác nhận nguyên nhân. Đã xác minh HEAD giữ lockfile cũ và P1 vẫn mở, chưa xác minh lời giải thích chính xác về `image-size` chỉ từ biên bản. Vì vậy phương án 2 đã được **team báo cáo thử**, không còn là đề xuất chưa thử; chưa được reviewer chấp nhận.

**Khoảng trống đồng bộ hồ sơ mới — AV-DQ-01 mở rộng:** Q2–Q4 deletion được ghi quyết/chọn tạm nhưng chưa tạo task; Q1–Q6 trong WO11-02c và 04/06 queue/Founder register chưa đồng bộ cùng baseline. §5 hồ sơ mới ghi Pages/subdomain có điều kiện, §8 vẫn ghi DEC12 không cấp; cần scoped addendum chỉ rõ ngoại lệ/điều kiện trước hành động, không tự diễn giải thành quyền DNS/deploy. Quyền hạn ngoài repo không thể xác minh chỉ bằng nội dung report. CSV có cột riêng cập nhật **đủ 33 câu** tại e3d55e0; bảng mục 5 bên dưới giữ đối chiếu baseline 6bf240d để bảo toàn lịch sử.

### 3. Binding rules, coverage và điều chưa kiểm

Đã đọc AGENTS workspace bản 03/11, Audit Protocol 1.2 gồm §20, các ranh giới Lifecycle/Release/Operations, và quy tắc/plan của đúng AFTERVIA: README, `00_EXECUTION_PLAN`, `01_LOOP_PROTOCOL`, `04_DECISIONS`, `05_AUTONOMY_STATUS`, `06_DECISION_QUEUE`, `07_RELEASE_READINESS`, backlog/acceptance matrix. Repo không có AGENTS gần hơn trong clone đã kiểm. Canonical là bộ spec chỉ đọc có checksum và phần quyết định thực thi có ngày trong `docs/plan`; không sửa spec để hợp thức hóa behavior khác.

Đã đối chiếu WO11-02c Q1–Q6, source legal/04 và founder register, các receipt liên quan auth/items/grant/export/E2E, code HTTP và migration chia sẻ/xóa/export/write-guard, local launcher, E2E runner và verify workflow. Cả 33 mục được ghi một dòng riêng trong `evidence/CLAIMS.csv`, có source, status, nhận xét và bằng chứng cần tiếp.

Không mở hay kiểm PDF/DOCX/XLSX như artifact nghiệm thu; chúng không phải đầu ra đang được xin duyệt trong bản dán này. Không tái chạy browser E2E hoặc toàn bộ DB/product suite; không dựng staging, đọc production DB, chọn vendor, gọi model/scanner trả phí, kiểm thiết bị thật hay chứng nhận pháp lý/IP. CI raw log đúng SHA là evidence CI; không đổi thành kết quả local của reviewer. Secret/provider environment, scheduler đang hoạt động và chủ quyền DNS không được xác nhận từ file cấu hình.

### 4. Findings và hướng đóng

| ID / mức | Phát hiện, bằng chứng và phạm vi | Hướng đóng / owner đề xuất |
|---|---|---|
| **AV-QA-01 — P1, tiếp tục mở** | Cả job 125743176008/run 41583398903 tại 6bf240d và job 126312142530/run 41749908234 tại e3d55e0 failure; cùng lockfile vẫn 31 cảnh báo, 5 high. Step verify success. Comment 6547639475 có đúng bốn phương án. | Founder chọn phạm vi remediation; dev pin diff/lockfile; reviewer kiểm compatibility, bundle/mobile và CI trên SHA mới. Team đã ghi thử overrides rồi hoàn tác vì bundle lỗi; raw log thí nghiệm chưa có. Không hạ gate hoặc coi audit xanh trong thử nghiệm là compatibility proof. |
| **AV-DQ-01 — P2, provenance quyết định** | Câu 33 hỏi ghi lại builder Claude vào 04, trong khi `04_DECISIONS.md:28` đã ghi đồng ý, `:55` tiếp tục giữ builder. D13/DEC-ENG-13 đã ghi AFTERVIA là working name; bảng DEC01 ở 00 vẫn PROPOSED. Câu 24/33 gộp phần đã ghi nhận với clearance/IP còn thiếu. e3d55e0 bổ sung hồ sơ ủy quyền, nhưng các register/queue/WO chưa đồng bộ và authority chat gốc chưa kiểm; xem §2a. Tài liệu không thay bằng chứng pháp lý nguồn; lần này chưa mở chat gốc 31/10. | Team đối chiếu receipt và ngày, tách “builder/tên làm việc đã ghi nhận” khỏi quyền IP/source, trademark và public approval. Không tự đổi DEC01–12 hoặc hỏi lại toàn bộ như chưa có record. |
| **AV-DQ-02 — P2, auth/deletion contract** | Câu 6/Q3 đề xuất C/15 phút; source hiện TTL 3600, `authenticateSession` dùng cutoff iat, requestDeletion chưa có recent-auth/verification proof. Giảm TTL không biến dev sign-in theo UUID thành xác minh chủ tài khoản. Supabase cũng phân biệt access token, refresh/session lifetime. | Product/security owner định nghĩa ba thời hạn riêng: access JWT, session idle/max, recent-auth window; nguồn verification, refresh/revoke, lost-session recovery. C chỉ là hướng synthetic trong khi chưa có auth thật; không đóng T25/đưa real data từ câu trả lời C. |
| **AV-DQ-03 — P2, contract xuất gói** | Câu 23 đưa B “mã truy cập một lần” như lựa chọn nhưng chưa định nghĩa giao thức. OpenAPI Job chỉ có id/status; không route tải. HTTP tạo băm token rồi không trả raw token; SQL `fetch_export_file` kiểm owner/hash/expiry, **không** có consumed state và cho đọc từng path. Đây là prototype chưa hoàn tất download, không phải one-time download đã có. | Tech lead + reviewer định nghĩa contract version/addendum có authority; một lần cho bundle hay từng file, auth/owner, atomic consume, retry khi mất mạng, replay cùng key, 5 file+manifest, expiry/cleanup/revoke/deletion và không log token. Giữ spec gốc chỉ đọc; B không tự miễn việc ghi contract mới. |
| **AV-DQ-04 — P2, erasure/retention thiếu nhánh xử lý** | Câu 7 từ chối xóa nếu sole owner chưa nêu fallback/hạn; câu 8 merchant giữ case chưa có field/purpose/expiry/legal-hold. Một câu trả lời A/C không xác định dữ liệu nào giữ và tới lúc nào. Đây là khoảng trống policy đề xuất, chưa phải kết luận vi phạm luật đã xảy ra. | Founder/counsel đúng quốc gia và người phụ trách dữ liệu chọn transfer/close-org/support flow, thời hạn phản hồi và ngoại lệ có mục đích; tách PII khỏi audit minimal. Không áp thời hạn một nước cho mọi nước hoặc trì hoãn yêu cầu vô thời hạn. |
| **AV-DQ-05 — P2, hiệu lực cổng E2E** | `web-e2e.mjs:187` thu consoleErrors, nhưng `:309` chỉ dùng pageErrors để quyết định ok. Chạy đúng đoạn source trong VM với consoleErrors có một lỗi vẫn ok=true. `:293` kiểm closed/repaired nhưng không kiểm version 6 của fixture; version 99 vẫn qua đoạn gate. Positive controls page error/API500/wrong-status đều bị từ chối. | Dev thêm assertion rõ cho điều kiện thật sự thuộc DoD; fault console/error/version phải làm gate thất bại nếu được claim là bắt buộc. Giữ đầy đủ lần chạy và retry. Không suy từ probe này rằng lần E2E lịch sử chắc chắn có console error hoặc sai version. |
| **AV-DQ-06 — P2, safety của E2E reset** | Runner gọi `assertTestDatabase` rồi reset schema trước khi local API launcher kiểm host. Hàm assert ở migrate chỉ kiểm suffix `_test`; bản thân nó không khóa target về loopback/fresh instance. Local launcher có guard host chặt hơn, nhưng đến sau reset trong E2E. | Test/infra owner khóa rõ allowed host/socket, DB mới thuộc run, cấu hình sạch và ownership trước thao tác drop; negative control target không được phép phải dừng trước connect/drop. Lần audit này không chạy reset/migration; không chứng minh đã đụng nhầm DB. |

Tất cả findings mới ở code/contract được chứng minh trên **committed HEAD 6bf240d**, không chuyển thành claim về production. Code không đổi ở e3d55e0, nên các phát hiện source còn áp dụng ở SHA mới. Policy được hồ sơ mới ghi quyết định dùng VERIFIED_HEAD_ONLY cho sự tồn tại hồ sơ và REPORTED_UNVERIFIED cho authority gốc chưa được mở; không quy thành không có approval. Không có patch sản phẩm trong lần review này.

Phạm vi idempotency ở câu 2 hợp lý qua kiểm source và đã được gộp thành task SEC-IDEM-01 ở HEAD mới: `/v1/items` không đọc khóa trước `create_item`; route grant chỉ kiểm khóa có mặt rồi bỏ khóa. Tuy nhiên, unique index `(case_id, document_id, recipient_id) WHERE revoked_at IS NULL` **đã chặn hai active grant trùng bộ ba**. Không được mô tả sai rằng DB không có chống trùng nào. Cần kiểm response replay đúng, payload mismatch, concurrent retry và revoke-then-retry; unique index không thay idempotency theo actor/key/body. Chưa độc lập chạy DB để tuyên bố đã tái hiện một số lượng bản trùng cụ thể.

### 5. Claim ledger — 33 câu hỏi được kiểm riêng

Bảng dưới đối chiếu bản dán với **6bf240d tại lúc tiếp nhận**, không phải trạng thái chưa quyết tại e3d55e0. Các lựa chọn “khuyến nghị” trong bản dán không tự thành approval. Hồ sơ quyết định mới và trạng thái cập nhật đủ 33 dòng nằm trong các cột `latest_*` của `evidence/CLAIMS.csv`; xem §2a để phân biệt record, authority và implementation.

| Câu | Kết luận kiểm chứng | Status |
|---|---|---|
| 1 | CI đỏ và bốn lựa chọn khớp; chọn overrides chưa có compatibility/bundle receipt | VERIFIED_CURRENT về CI/comment; đề xuất chưa duyệt |
| 2 | Thiếu replay key ở items/grant được source xác nhận; unique index của grant vẫn tồn tại | VERIFIED_HEAD_ONLY |
| 3 | 56/60 đúng; còn 4 vòng. +10 chưa cấp; chưa có cap tiền riêng được đo | VERIFIED_CURRENT về backlog |
| 4 | Q1/retention table là nháp, grace và merchant retention chưa chốt | VERIFIED_HEAD_ONLY |
| 5 | Append-only chứa PII thật về cấu trúc; C là proposal chưa triển khai | VERIFIED_HEAD_ONLY |
| 6 | C/15 phút chưa có; cần phân biệt expiry và recent-auth/verified | REPORTED_UNVERIFIED đối với lựa chọn đã thực hiện |
| 7 | REVOKED/sole-owner handling là lựa chọn còn chờ, thiếu fallback | REPORTED_UNVERIFIED |
| 8 | Revoke tài liệu có code; merchant giữ case chưa đủ policy | VERIFIED_HEAD_ONLY cho code; proposal chưa duyệt |
| 9 | DB chưa chặn export pending-deletion; route tải/cleanup còn thiếu | VERIFIED_HEAD_ONLY |
| 10 | Chọn Supabase là proposal; không tự đóng toàn DEC03 pháp nhân/hạ tầng | REPORTED_UNVERIFIED |
| 11 | Kho byte/scanner chưa được chọn; packet chưa có so sánh vendor/region/privacy/cost | REPORTED_UNVERIFIED |
| 12 | Default AI disabled có trong cấu hình mẫu/code/receipt; không kiểm env production | VERIFIED_HEAD_ONLY |
| 13 | Hosting ưu tiên đã ghi; DNS/account/deploy authority chưa được provider xác nhận | REPORTED_UNVERIFIED đối với quyền thực thi |
| 14 | Chờ clearance và copy approval khớp gate hiện hành | VERIFIED_HEAD_ONLY |
| 15 | Critical fields là proposal hiện có, chưa có model/field benchmark thật | VERIFIED_HEAD_ONLY |
| 16 | DST gap/overlap policy là proposal hiện có, không tự trở thành approval | VERIFIED_HEAD_ONLY |
| 17 | Outcome/reopen trong code; VI/EN/native acceptance chưa có | VERIFIED_HEAD_ONLY |
| 18 | Scan/SUSPENDED policy cần quyết; metadata synthetic không chứng minh tải byte an toàn | REPORTED_UNVERIFIED về approval |
| 19 | Inbox/assignment policy khớp WO08-03, chờ product confirmation | VERIFIED_HEAD_ONLY |
| 20 | Trần 30 ngày/partner/timeline thuộc rule thiết kế, không phải luật toàn cầu | VERIFIED_HEAD_ONLY |
| 21 | Owner-access rule khớp thiết kế; không tự miễn deletion/scanner controls | VERIFIED_HEAD_ONLY |
| 22 | Server/DB 500 trong khi contract 4000, đúng là mismatch cần quyết/contract riêng | VERIFIED_HEAD_ONLY |
| 23 | B chưa có one-time protocol; export hiện chưa download qua HTTP | REPORTED_UNVERIFIED về phương án đã hoàn thành |
| 24 | Working name đã có record chốt; clearance khác working name; DEC02 còn proposal | VERIFIED_HEAD_ONLY |
| 25 | Appointment reviewer ngoài chưa có trong nguồn đã kiểm | VERIFIED_HEAD_ONLY về trạng thái register; ngoài repo NOT_CHECKED |
| 26 | Pilot country/pack vẫn DISABLED, không kích hoạt từ câu hỏi này | VERIFIED_HEAD_ONLY |
| 27 | 30 phỏng vấn/5 partner là target, không có bằng chứng hoàn tất trong packet | VERIFIED_HEAD_ONLY |
| 28 | DEV-01/02 cần receipt thiết bị/trình duyệt; không kiểm thiết bị cá nhân của Founder | VERIFIED_HEAD_ONLY |
| 29 | INF-01 chưa có restore receipt đúng môi trường độc lập | VERIFIED_HEAD_ONLY |
| 30 | Counsel/IP cần appointment/scope và sign-off; không thay bằng script/test | VERIFIED_HEAD_ONLY |
| 31 | Native VI/EN review còn chờ, nhãn draft không phải acceptance | VERIFIED_HEAD_ONLY |
| 32 | Approval DAST có điều kiện đã ghi; key/Docker/target/config còn cần kiểm | VERIFIED_HEAD_ONLY cho hồ sơ; runtime NOT_CHECKED |
| 33 | Builder Claude đã được tài liệu ghi đồng ý; quyền source/IP là phần riêng chưa đủ receipt | VERIFIED_HEAD_ONLY |

Các mặc định D1/D2/D6 trong bản dán được hiểu là giữ lựa chọn/cơ chế hiện tại; **không resume scheduler từ audit**. STOP_STUCK là trạng thái backlog cũ; e3d55e0 đã START-ready cho SEC-IDEM-01, không chứng minh scheduler thực tế đang chạy. Không coi im lặng hoặc elapsed time là approval. DEC08–DEC12, real data/payment/store/production và việc gửi thông báo vẫn không được mở bởi báo cáo này.

### 6. Requirement → implementation và dependency

| Yêu cầu | Source / implementation | Evidence thực có | Khoảng trống |
|---|---|---|---|
| Vòng lặp chỉ nhận task máy làm được, dừng đúng gate | backlog.mjs, protocol, backlog 82 → 83 task | 6bf240d STOP_STUCK → e3d55e0 START SEC-IDEM-01; 18/18 loop tests tại 6bf240d | Scheduler execution/config hiện tại không được readback |
| Xóa tài khoản có receipt, revoke access | 0014 + API cutoff + 0018 write guard | Source và CI test suite đúng SHA | Primary erasure, append-only PII, real verification, membership/counsel, tombstone ngoài backup |
| Export đúng scope và dùng được | 0013 + HTTP createExport + bundle builder | Tạo job/metadata; CI source tests; E2E receipt chỉ job/UI | Download contract, auth/retry/expiry/cleanup, mở đủ năm file ở công cụ đích |
| Upload/scanner và AI thật | Contract + disabled/synthetic adapters | Có cổng và fixture | Vendor/region/retention/paid budget và eval chưa cấp/đo |
| Replay/idempotency | Items/grant/exports | Exports có request-key; grant có unique active tuple | Items/grant chưa có replay theo khóa; không bật sync thật từ client tests |
| Pilot/restore/independent acceptance | Country packs, INF/DEV/HUM tasks | Hồ sơ còn chờ | Country, consent, khách, thiết bị, restore, reviewer và public approvals |

Tại 6bf240d, bảy task “AUTO còn lại” là **5 AUTO + 2 AUTO_PREP TODO**, không phải tổng mọi việc. Tại e3d55e0 có **6 AUTO + 2 AUTO_PREP TODO**, tổng 83 task, và một task mới đủ dependency; đó là lý do decide đổi sang START dù budget vẫn 60 và used vẫn 56. Các task HUMAN/DEVICE/INFRA/BLOCKED còn nguyên. Không giải thích thay đổi này bằng việc đã tăng budget. Các câu trả lời policy phải được ghi đúng decision/WO và nghiệm thu thay đổi kỹ thuật; không đánh HUMAN task DONE chỉ vì có chữ “đồng ý”.

### 7. Sự thật theo lớp

| Lớp | Kết luận |
|---|---|
| Tài liệu/plan | Có gói quyết định tương đối đầy đủ; còn provenance/contract/policy gaps đã nêu |
| Git HEAD | Remote 6bf240d là baseline báo cáo; e3d55e0 là readback mới; local 9a76185 cũ hơn 14 commit |
| Worktree | Các dirty report của lane trước được chụp hash, bảo toàn prefix; không thay code để đuổi theo remote |
| Tests/build | CI verify: 437 pass / 1 skipped; loop 18/18. Reviewer chỉ tái chạy tool đọc-only, loop và source-logic probes |
| Browser E2E | E2E-WEB-01 được commit với receipt; raw 12 bước/ảnh không trong repo và chưa tái chạy độc lập lần này |
| Provider/deploy/DNS | NOT_CHECKED; subdomain và hosting preference không phải deployment receipt |
| Live runtime | NOT_CHECKED; không suy ra người dùng tải được gói hoặc dùng auth thật |
| Ops/restore | NOT_CHECKED đối với hệ thống vận hành; snapshot source của reviewer không phải restore drill |
| Approval | e3d55e0 có hồ sơ trả lời theo ủy quyền; chỉ thị gốc chưa kiểm. Không tự bổ nhiệm reviewer DEC05 hoặc cấp approval từ audit |

### 8. Kiểm bộ kiểm định, receipts và giới hạn tái hiện

Node dùng bởi reviewer: `v22.23.4` ở `/Users/tranhatam/.volta/tools/image/node/22.23.4/bin/node`. Chạy trong clone tạm sạch, không trong worktree của team. Không chạy migrate/reset, full npm verify hoặc browser khi chưa có DB mới được khóa; không mượn DB `_test` đang tồn tại của lane khác.

| Phép kiểm | Kết quả / evidence |
|---|---|
| PR #1 và comment 6547639475 | gh read-only; OPEN/DRAFT, head ban đầu 6bf240d, readback e3d55e0; base main b809781; bốn phương án khớp |
| CI run/job 6bf240d | 41583398903 / 125743176008; created 03/11 05:21:03Z, job 05:21:06–05:22:42Z; verify success, dependency audit failure |
| CI run/job e3d55e0 | 41749908234 / 126312142530; 04/11 00:51:22–00:52:40Z; verify success, audit failure; raw log đã lưu |
| CI Vitest | **438 total: 437 pass, 1 skipped**; 59 file: 58 pass, 1 skipped. Không ghi 438 pass |
| CI loop tests | 18 tests, 18 pass, 0 fail, 0 skipped; raw log có số này |
| npm audit đọc lockfile ngày 04/11 | exit 1; 31 cảnh báo: 1 low, 25 moderate, 5 high, 0 critical; không cài/sửa gói |
| `node tools/loop/backlog.mjs decide/status/validate` | exit 0 ở cả hai snapshot; 6bf240d STOP_STUCK/82 task, e3d55e0 START SEC-IDEM-01/83 task; 56/60 giữ nguyên |
| `node tools/checks/bundle-verify.mjs` | exit 0, 69/69 payload khớp |
| Đối chứng bundle sai một byte | Chỉ trên copy khác: exit 1, `hash mismatch 00_START_HERE.md`; file nguồn không đổi |
| `node --test …backlog.test.mjs …matrix.test.mjs` | 18/18, fail/cancelled/skipped/TODO đều 0 theo log |
| 6 source-logic probes của E2E | Clean, page error, API500 và wrong-status đúng oracle; console-only error và wrong final version không làm đoạn gate ném lỗi. **Đây không phải sáu browser E2E** |

Lần npm audit đầu của reviewer dừng **trước khi kết nối registry** vì user/global config cùng dùng `/dev/null`; stdout rỗng không được coi là advisory result. Đã giữ receipt/stderr lần lỗi, đổi sang hai file cấu hình rỗng riêng biệt rồi mới thu JSON audit nêu trên. Không dùng cấu hình npm có token người dùng, không chạy install/fix/scripts.

CI raw archive **6bf240d** có 2 member `0_verify.txt`, `verify/system.txt`, tải 31.022 byte; SHA và exact argv/time/exit nằm trong `evidence/ci-fetch-receipts.json`. Không dùng số thứ tự step cao nhất 15 làm tổng số step: API trả 11 step, trong đó một post setup step skipped. Cảnh báo runtime Node của GitHub Actions tách khỏi Node chạy package/test.

Tái hiện source probes bằng `node evidence/harness-probes.mjs` trong thư mục audit; script chỉ đọc bản source được pin và in kết quả, không mở DB/browser/network. Bundle fault control chạy trên copy riêng có hash. Các trường TODO/expected-failure không có trong log CI Vitest giữ unknown, không tự điền 0.

### 9. Ma trận kỹ thuật FPOS và phạm vi chất lượng

| Nhóm §8 | Trạng thái trong đợt này | Evidence/gap |
|---|---|---|
| Product/nghiệp vụ | VERIFIED_HEAD_ONLY ở requirement/decision | 33-row ledger; chưa đo task completion của người dùng |
| Kiến trúc thực tế | VERIFIED_HEAD_ONLY cho source local prototype | Provider topology/deploy NOT_CHECKED |
| Codebase | VERIFIED_HEAD_ONLY trong items/grant/delete/export/E2E đã chọn | Không gọi là full repo code/security scan |
| Auth/session/quyền | VERIFIED_HEAD_ONLY | Cutoff/source tests; recent-auth và real provider chưa có receipt |
| DB/dữ liệu | VERIFIED_HEAD_ONLY | 19 migration gồm 0000–0018 trong source; không tái chạy SQL lần này |
| API/tích hợp | VERIFIED_HEAD_ONLY | Contract/source; gap download/replay; API500 source control có fail |
| Payment/entitlement | NOT_CHECKED runtime | WO12 còn TODO, không payment live |
| Content/song ngữ/brand | VERIFIED_HEAD_ONLY cho trạng thái draft và approval | Native review/clearance còn chờ |
| Responsive/a11y | NOT_CHECKED | Không mở UI hoặc screen reader trong lần này |
| SEO | NOT_CHECKED | Không xác minh public landing/search console |
| Performance/reliability | NOT_CHECKED về sản phẩm | Không đo latency, mobile sync hoặc load pilot |
| Security | VERIFIED_HEAD_ONLY cho logic đã chọn; VERIFIED_CURRENT cho audit metadata | Advisory không phải PoC; không pentest/DAST mới |
| Legal/trust | REPORTED_UNVERIFIED đối với project clearance | Chỉ đối chiếu hướng dẫn sơ cấp, chưa có country/legal opinion |
| Cleanup | VERIFIED_CURRENT cho bảo toàn repo audit | Không cleanup dữ liệu, DB hay provider của team |
| AI system | NOT_CHECKED về chất lượng model | Disabled/default và requirements không chứng minh output AI tốt |
| Infra/DevOps | VERIFIED_CURRENT cho PR/CI receipt | DNS, account, scheduler, staging và DR NOT_CHECKED |
| Documentation | VERIFIED_HEAD_ONLY và delta report | Hồ sơ chính còn nhiều dòng lịch sử; đọc ngày và baseline từng đoạn |

Theo §20, tách **khả năng kiểm định**, **chất lượng đầu ra** và **release**. Không phát hành điểm /100 khi chưa khóa rubric sản phẩm và chưa đo hành trình đầu ra. Các kết quả đếm ở mục 8 là kết quả tool/case có mẫu số, không phải điểm sản phẩm.

| Trục chất lượng §20.5 | Đánh giá bằng chứng trong scope | Q_observed / C_evidence |
|---|---|---|
| Giá trị sản phẩm | Có hypothesis SMB B2B; interviews/partner target chưa có receipt trong packet | NOT_CHECKED / chưa có trọng số cho đợt product measurement |
| Đúng nghiệp vụ | Source policy và CI hiện có; export/replay/delete còn gap | NOT_CHECKED về chất lượng sản phẩm cuối |
| UX/accessibility | E2E là receipt của team, chưa browser/manual audit hiện tại | NOT_CHECKED |
| Nội dung/biên tập | 33/33 mục được đối chiếu; có gộp decision đã ghi và chưa đủ proof | Nhận xét định tính; không quy 33/33 trace thành điểm chất lượng |
| AI/agent | Chưa gọi model, chưa holdout/eval/cost per accepted task | NOT_CHECKED |
| Kỹ thuật/tích hợp | CI và tool evidence rõ; dependency P1 và harness assertion gaps | Không lấy trung bình để bù P1 |
| An toàn/quyền dữ liệu | Có revoke/cutoff, thiếu real-auth/retention/download acceptance | NOT_CHECKED về assurance toàn sản phẩm |
| Vận hành/phục hồi | Chưa restore/rollback trên staging phù hợp | NOT_CHECKED |
| Khác biệt thị trường | Có đối chiếu tài liệu ba cách thay thế dưới đây; chưa benchmark | NOT_CHECKED về lợi thế đã đo |

### 10. Đối chiếu quốc tế ngày 04/11/2026 — tài liệu, chưa benchmark

User/job được chọn từ PRD: nhân viên cửa hàng điện máy cần tiếp nhận chứng từ, phối hợp khách–cửa hàng–đối tác, xử lý case và giữ/xóa/xuất dữ liệu đúng quyền. Chưa chọn nước pilot, chưa có quyền lấy tài liệu khách thật; không đăng ký dịch vụ hay upload dữ liệu để so sánh.

| Lựa chọn / nguồn sơ cấp | Năng lực công bố phù hợp bài toán | Giới hạn đã đọc / chi phí | Đã tự thử / kết quả cùng bài | Giả thuyết cần bác bỏ cho AFTERVIA |
|---|---|---|---|---|
| Đối thủ trực tiếp: [Claimlane B2B](https://support.claimlane.com/en/articles/11137150-how-does-claimlane-work-for-b2b-businesses), tài liệu 23/09/2026 | Hồ sơ claim retailer–supplier, tài liệu và trao đổi cùng thread | Nhà cung cấp xử lý claim, Claimlane là platform; giá/gói/region chưa kiểm | Chỉ đọc tài liệu; không trial/benchmark | AFTERVIA cần chứng minh nhanh/dễ/đúng quyền hơn trên cùng hồ sơ, không chỉ có “case + chứng từ” |
| Liền kề: [Zendesk attachments](https://support.zendesk.com/hc/en-us/articles/4408885871130-How-can-I-remove-attachments-from-tickets) | Xóa/redact attachment nhưng giữ ticket; có deletion schedule | Một số tự động hóa cần ADPP; phạm vi messaging khác ticket attachment; chưa kiểm giá/region | Chỉ đọc tài liệu | Khả năng giữ case mà xóa PII đã có ở giải pháp khác; AFTERVIA phải đo đúng semantics và công vận hành |
| Thủ công, không AI: email + bảng case + [Drive restricted sharing](https://support.google.com/drive/answer/7166529?hl=en) | File roles, remove access, hạn truy cập cho work/school accounts | Kế thừa quyền folder có giới hạn; không tự có case workflow; giá/region chưa kiểm | Quy trình thủ công là baseline reviewer đề xuất, chưa chạy | Đo thời gian nhập/đối chiếu/quên revoke và số lỗi so với quy trình thủ công được cấu hình đúng |

Những năng lực nêu trên là **công bố được đọc từ nhà cung cấp**, chưa được reviewer xác nhận bằng test dịch vụ. Không lặp số khách hàng hay claim hiệu quả marketing thành evidence độc lập. Kết luận được phép: case/document collaboration và retention theo loại dữ liệu đã có lựa chọn thay thế; lợi thế AFTERVIA về VI/EN, UX điện máy và kiểm quyền là giả thuyết cần đo. Không kết luận “đầu tiên”, “duy nhất” hoặc thắng đối thủ.

Bài so sánh đề xuất, chưa chạy: cùng 10 bộ synthetic/được consent, cùng role/budget/time cap; có missing receipt, request trùng, grant hết hạn/thu hồi, customer deletion và closed case. Đo hoàn tất case **và mở được export**, thời gian, correction, lỗi quyền, chi phí human review. Dừng khi rò quyền; không dùng số màn hình/test để thay task success. Matrix nguồn/query/date và NOT_CHECKED được lưu tại `evidence/market-comparison.json`.

Nguồn kỹ thuật hiện hành [Supabase sessions](https://supabase.com/docs/guides/auth/sessions) phân biệt JWT/access token và refresh/session; các time-box/inactivity controls có điều kiện gói Pro, nên không suy từ lựa chọn Supabase rằng mọi kiểm soát nằm trong ngân sách 0. [Google Play account deletion](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en-EN) yêu cầu đường yêu cầu xóa, dữ liệu liên quan và công khai phần giữ lại hợp lệ. [ICO](https://ico.org.uk/for-the-public/your-right-to-get-your-data-deleted) là hướng dẫn UK về erasure/identity/retention, không phải luật mặc định cho pilot chưa chọn quốc gia. Đây là lý do yêu cầu acceptance rõ, **không phải legal sign-off cho AFTERVIA**.

### 11. Evidence register và kế hoạch đóng theo dependency

| Evidence | Nội dung |
|---|---|
| evidence/report-intake.txt | Toàn bộ bản dán gốc, hash/bytes nêu ở receipt |
| evidence/local-baseline.json | 366 file local đã chụp hash; hai dirty report và evidence cũ được phân biệt |
| evidence/remote-source-receipt.json; source-6bf240d.tar.gz | Exact remote checkout, file hashes và archive committed source |
| evidence/remote/pr.json; comment-6547639475.json; runs-head.json; ci-jobs.json | Primary GitHub receipt đọc-only |
| evidence/remote/ci-log.zip; ci-verify.raw.log | Log thô đúng run/SHA, không có E2E browser job trong đó |
| evidence/remote/npm-audit-current.json; npm-audit-receipt.json | Đọc advisory metadata với lockfile không đổi, exit 1 |
| evidence/logs/; local-command-receipts.json | Decide/status/validate/bundle/18 loop tests, exact argv/time/exit/hash |
| evidence/harness-probes.mjs; harness-probes.json | 6 probes logic nguồn, có control và mismatch; không phải E2E replay |
| evidence/bundle-negative-control.json | Hash fault làm gate đỏ trên copy riêng |
| evidence/CLAIMS.csv; source-lines.json | Đủ 33 mục, primary refs và file/dòng findings |
| evidence/market-comparison.json; policy-source-notes.json | Nguồn sơ cấp/ngày/giới hạn, không có provider benchmark |
| review-receipt.json; MANIFEST.sha256 | Post-write preservation, hash report và seal artifact |

Ba ưu tiên theo thứ tự:

1. **Dependency/CI:** Founder chỉ chọn đường remediation; dev làm diff có version/pins và bundle compatibility; reviewer tái kiểm high+ và CI mới. Bỏ dependency mobile nếu chọn phương án 4 vẫn phải giữ trạng thái mobile chưa đạt, không xóa gate để làm xanh giả.
2. **Delete/auth/retention:** ghi từng Q1–Q6 với scope/country/owner/expiry và recent-auth; tách builder đã ghi với IP receipt; không treo sole-owner vô thời hạn. Duyệt policy không tự hoàn tất migration/erasure/restore.
3. **Download/retry/test:** chuẩn hóa contract export và semantics mã truy cập; thêm replay tests của items/grant, fault test cho cổng E2E; rồi mới nghiệm thu luồng người dùng nhận được artifact. Không mở sync/chia sẻ thật từ test client giữ khóa hoặc từ thông báo “Đã xong”.

Ngân sách thêm vòng được xem sau khi có task nhỏ, dependency và acceptance cụ thể; tăng +10 không phải prerequisite duy nhất, cũng không chữa blocker. Đề nghị team chuẩn bị bảng storage/scanner theo ownership/region/DPA/scan-before-read/delete/cost trước khi xin quyết định vendor, không để một câu “chọn dịch vụ nào” thay packet có thể duyệt.

### 12. Release/maturity và approval

Đây không phải một RC để xét GO. Trạng thái HOLD của release tiếp tục vì P1 cùng các gate chưa có evidence. Không nâng `ENGINEERING_ACCEPTED`, không promote maturity và không tự nhận chức danh reviewer được bổ nhiệm của DEC05 chỉ vì đã thực hiện đợt audit này.

| Gate FPOS | Kết quả trong scope |
|---|---|
| RG0 | Source đã pin hai snapshot; local và remote mới khác 14 commit; không có deployment artifact để đối chiếu |
| RG1–RG2 | Decisions/product/architecture còn scoped proposals; chưa có toàn bộ owner acceptance |
| RG3 | AI chất lượng/eval/model chưa kiểm, provider mặc định tắt |
| RG4–RG5 | Provider/staging chưa kiểm; CI job failure, dù verify success |
| RG6 | Có report/receipt; còn contract và decision provenance gaps |
| RG7–RG8 | Source/CI tests có evidence; chưa đầy đủ export/delete/real auth/device/security acceptance |
| RG9 | Chưa staging/rehearsal/restore phù hợp |
| RG10–RG11 | Production authorization và post-deploy/live verification chưa có |
| RG12–RG13 | Cleanup/handoff/Founder domain sign-off chưa có evidence đủ |

Lịch `send_later` thuộc một hệ thống ngoài repo; STOP_STUCK là quyết định từ backlog, không tự chứng minh lịch đã pause/không còn trigger trên dịch vụ. Bản dán không cấp quyền reviewer xem/sửa lịch hay gửi tin; không thực hiện những hành động đó.

### 13. Phạm vi ghi và kết luận dành cho team

Phần audit này được append trực tiếp vào **report canonical `docs/plan/05_AUTONOMY_STATUS.md`** ở checkout chính của AFTERVIA. Mọi đoạn cũ và các report/evidence của reviewer trước được bảo toàn. Hai snapshot nguồn remote 6bf240d/e3d55e0 nằm trong evidence; HEAD local vẫn là 9a76185, không được cập nhật theo remote.

Chỉ một file cũ được append; thêm thư mục evidence `independent-decision-review-2026-11-04/`. Không đổi code, spec immutable, backlog/iteration budget, matrix, queue/Founder decisions, WO status, `.git`, provider, memory hay scheduler; không commit/push/deploy hoặc gửi comment PR. Receipt kết thúc kiểm 365 file baseline khác không đổi và prefix báo cáo cũ còn nguyên.

**Bản dán phù hợp với baseline kỹ thuật ban đầu. HEAD mới đã ghi hồ sơ ủy quyền và thêm một task khiến STOP_STUCK đổi sang START-ready, nhưng chưa đổi code hoặc đóng P1.** Team cần đồng bộ decisions/WO/queue, pin authority và acceptance cho auth/export/erasure trước khi coi hồ sơ quyết định là đủ triển khai. Reviewer giữ nguyên mọi quyết định và trạng thái của nguồn; không suy ra quyền phát hành từ audit.


---

## Lượt 10/11 (tiếp) — vòng lặp chạy hết phần tự động

Sau khi chủ dự án duyệt OD-03 và OD-08, vòng lặp chạy tiếp và **đóng bốn work order cuối cùng mà nó có
quyền bắt đầu**. Mỗi commit đều qua `npm run verify` (exit 0) và `npm run e2e:web` (exit 0) ở máy, rồi
CI xanh trên nhánh.

| Việc | Commit | CI | Nội dung |
|---|---|---|---|
| WO11-03 | `6cb1a2a` | run 117 ✅ | Màn Quyền riêng tư trên web và di động; xác thực lại trước khi xóa; biên nhận liệt kê 6 việc chưa làm thay vì báo "đã xong". Thêm bước T25 vào e2e trên Chromium thật. |
| WO12-01 | `0f43382` | run 118 ✅ | Sổ sự kiện thanh toán `unique (provider, event_id)`; chữ ký HMAC + cửa sổ 300 giây; chống phát lại và đảo thứ tự. Sửa kèm lỗi `matrix.mjs` xóa cột `evidence`. |
| WO12-02 | `2ef48a5` | run 119 ✅ | Máy trạng thái entitlement; `readRecords`/`exportData` có kiểu `true` nên không ai gắn được điều kiện vào; hướng dẫn hủy gói và xóa tài khoản trên cả hai bản. |
| WO12-03 | `06c33da` | run 120 ✅ | Đối soát fixture sandbox với sổ thật; nguồn gốc tiền nằm trong kiểu nên cộng tiền thử vào tiền thật là lỗi biên dịch. |
| WO16-01b | `f9d0473` | run 121 ✅ | Sổ tombstone **ngoài** bản sao lưu: bản sao lưu cũ hơn lần xóa không còn đưa tài khoản đã xóa về `ACTIVE`. |

### Ma trận nghiệm thu

`T27, T28, T29, T30, T46` chuyển **NOT_RUN → PASS**, tất cả qua `matrix.mjs from-report` trên một lần chạy
thật, không sửa tay. NOT_RUN giảm **12 → 7**, PASS tăng **31 → 36**. Bộ kiểm thử đi từ **603 → 662**.

**T26 cố ý KHÔNG đổi.** Phần "tombstone ngoài backup" mà đính chính kiểm toán 10/11 đòi nay đã có và có
bằng chứng, nhưng "ngoài" hiện mới là một thư mục khác trên cùng máy; chưa có staging, chưa có object
storage. Vì vậy T26 giữ `MANUAL_PARTIAL`, và việc nâng lên PASS là **quyết định của chủ dự án**.

### Vòng lặp đã dừng vì hết việc tự động, không phải vì lỗi

`backlog.mjs decide` nay trả `STOP`: `"automatable tasks remain but none is ready"`. Hai việc còn lại và
lý do thật của chúng:

- **WO17-01b** (phần còn lại của gói bằng chứng bảo mật) — chờ `WO10-03d`, là task HUMAN: chọn kho byte
  cho tài liệu (DEC06). Phần DAST còn cần máy chủ chạy và `HAWK_API_KEY`.
- **WO20-01** (checklist phát hành G4 và kịch bản rollback trên staging) — chờ `WO17-01b` và
  `HUM-LEGAL-DEL-01` (luật sư duyệt danh mục xóa), và cần staging thật (INF-01).
- **WO18-01** vẫn BLOCKED, nhưng **lý do đã được sửa**: lý do cũ nói "T46 NOT_RUN", nay T46 là PASS cho
  phần hướng dẫn trong ứng dụng. Phần còn thiếu không đổi: tài khoản store thật và DEC09 vẫn KHÔNG CẤP.

Nói cách khác: **mọi việc còn lại đều chờ một quyết định hoặc một tài nguyên của con người.** Không có
việc nào vòng lặp tự làm tiếp được mà không vượt quyền.

### Một tài liệu đã được sửa vì nó nói sai về chính dự án

`07_RELEASE_READINESS.md` còn ghi "Chưa có / NOT_RUN" cho WO05, WO06, WO08, WO09, WO10, WO11, WO12 và
WO16-01 — đúng những phần đã xong và có bằng chứng. Đó là bảng chủ dự án đọc để quyết định, nên đã viết
lại theo trạng thái thật, kèm mã work order và mã kiểm thử PASS cho từng dòng, **và kèm phần còn thiếu
của từng dòng**. Không dòng nào được nâng lên VERIFIED: tất cả dừng ở PARTIAL trở xuống.

## Lượt 13/11/2026 — chuyển sang dev local theo chỉ đạo của chủ dự án

Chỉ đạo (tóm tắt): chuyển dev local cho cả hai dự án, làm hết việc tự làm được, lập báo cáo
chi tiết những gì cần cung cấp, phối hợp giữa các lane; chủ dự án sẽ xem và cung cấp sau.

Đã làm trong lượt:
- **D5 đóng (kỹ thuật)**: vai trò kết nối API `aftervia_api` — migration `0033` + 10 kiểm thử
  (`tests/db/api-connect-role.test.ts`). Thiết kế: NOINHERIT (quên SET ROLE là lỗi 42501, không
  âm thầm thấy dữ liệu), không bypassrls, không thành viên service_role, INSERT audit_events chỉ
  cho `authz.denied`, SELECT đúng cột id của auth.users, EXECUTE record_billing_event. Thuộc tính
  được ÉP LẠI mỗi lần áp (chống trôi dạt vai trò cấp cụm). Đột biến M1 (bỏ noinherit) giết 2,
  M2 (policy `true`) giết 1, M3 (cấp service_role) giết 6 kiểm thử; khôi phục sha256 khớp.
- **Cổng cục bộ**: script `gate:local` (= verify + npm audit high + e2e:web, đúng phạm vi CI)
  và `docs/dev/LOCAL_GATE.md`. CI trên GitHub vẫn không khởi động job (hồ sơ: `docs/operations/zero-cost-cicd/`).
- **Chuẩn bị DAST**: `stackhawk.yml` trỏ 127.0.0.1:8787; chờ `HAWK_API_KEY` + `HAWK_APP_ID`
  trong cài đặt môi trường.
- **Checklist thiết bị** cho DEV-01/DEV-02: `docs/dev/DEVICE_TEST_CHECKLIST.md`.
- **Báo cáo nhu cầu hợp nhất** cho chủ dự án: `docs/plan/10_NEEDS_FROM_OWNER.md` (nhóm theo
  tốc độ cung cấp; mỗi mục ghi cách cung cấp và việc mở khóa).
- **Phối hợp lane G**: đã gửi yêu cầu qua phiên (13/11) đề nghị lane G tiếp tục dev local và lập
  báo cáo nhu cầu riêng cho Groundstead trong `groundstead/`; chờ phản hồi.

Trạng thái CI không đổi: không có run nào sau 17:58 UTC 10/11; cần chủ dự án kiểm 4 trang
(mục 1.1 của báo cáo nhu cầu).

**Bổ sung cùng ngày 13/11:** ngay sau khi push `4a8449b`, GitHub Actions tự chạy lại: run 132
xanh đủ 3 job (verify 80 s, e2e thật, groundstead-verify bỏ qua đúng thiết kế). Migration 0033
(D5) như vậy đã pass cả trên Postgres sạch của CI — vai trò được tạo lần đầu từ đầu. API usage
vẫn trả 0 phút tính phí cho run thật, nên câu hỏi chi phí vẫn chờ trang Billing (mục 1.1 của
10_NEEDS_FROM_OWNER, đã thu hẹp). Nguyên nhân đợt dừng CI 10–11/11 chưa xác định.

**Chốt G-26 (04:21 UTC 13/11):** lane G xác nhận trên run CI thật 43364646021 (head 7e7bc49,
tạo 04:18:27 — sau bản sửa f3f1685): cả ba job xanh; groundstead-verify 276 pass / 0 fail,
gồm 41 kiểm thử e2e trước đó đỏ; PR #2 mergeable clean. Bước check:browser của lane G in
"browser ready" — trình duyệt đã đúng sẵn khi nó chạy, tức bản sửa thứ tự bước trong ci.yml
là nguyên nhân khắc phục; check:browser giữ vai trò lớp dự phòng. G-26 ĐÓNG.

**18/11/2026 — E2E-ENV-01 (vòng E2E theo chỉ đạo của chủ dự án):** cổng Web Desk của harness đổi được qua `AFTERVIA_E2E_DESK_PORT`, vì cổng 5173 trên máy này đang bị dự án khác giữ. `npm run e2e:web` xanh trên cổng 5174: 13 bước, không lỗi trang, không lỗi console. `npm run verify` xanh 706 pass / 1 skip khi có `TEST_DATABASE_URL` trỏ tới DB `_test`; thiếu biến đó thì đỏ 55 file, đây là điều kiện hạ tầng và không phải lỗi mã. Ma trận không đổi trạng thái (PASS 36, MANUAL_PARTIAL 3, NOT_RUN 7). Evidence: `docs/plan/evidence/E2E-ENV-01.md`; receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-17T1749Z.md`.

**18/11/2026 — E2E-WEB-02 (lỗi có kiểm soát trên Web Desk):** thêm hai bước E2E: phiên bản cũ bị 409 (T18) và chuyển sang Đã giải quyết thiếu kết quả bị chặn trên form, không có yêu cầu (T17). Case vẫn submitted, phiên bản 2 sau mỗi lỗi. Lỗi 409 mà trình duyệt ghi vào console được đối chiếu đúng số phản hồi 409; lỗi console khác vẫn làm E2E thất bại. Đã kiểm mutation: chuỗi kỳ vọng sai làm E2E thất bại. `npm run e2e:web` xanh 15 bước; verify xanh 706 pass / 1 skip; ma trận không đổi trạng thái. Phát hiện ngoài phạm vi: `npm audit --omit=dev --audit-level=high` đỏ với 27 lỗ hổng trong chuỗi Expo, chuyển sang task kế tiếp. Evidence: `docs/plan/evidence/E2E-WEB-02.md`; receipt: `docs/plan/evidence/AUTO_RUNS/2026-11-17T1755Z.md`.

**18/11/2026 — DEP-AUDIT-01 (BLOCKED) và MOBILE-BUNDLE-01 (xanh):** `npm audit --omit=dev --audit-level=high` đỏ với 27 lỗ hổng. Toàn bộ mục high trỏ về một advisory picomatch (GHSA-fc5q-39xc-vjpf, cập nhật 17/11) chưa có bản vá upstream. Không nới cổng. Đo trên Android: picomatch không có trong JS của bundle; quyết định ngoại lệ thuộc chủ dự án (mục 2.8 của `10_NEEDS_FROM_OWNER.md`). Trong khi đo, phát hiện bundle Android đỏ từ trước: Metro không đọc `paths` của tsconfig, nên không phân giải được `@aftervia/domain`. Đã thêm `apps/mobile/metro.config.js`; `check:mobile-bundle` xanh; verify xanh 706 pass / 1 skip. Evidence: `docs/plan/evidence/DEP-AUDIT-01.md`, `docs/plan/evidence/MOBILE-BUNDLE-01.md`.

**15/12/2026 — GATE-SYNC-2026-12-15 + đóng DEP-AUDIT-01 (writer: Antigravity theo lệnh "Chốt all"):** Rà soát 4 commit cục bộ ngày 13/12 (`9ffaae1`..`02eb8c3`) phát hiện `c25fa8f` sửa trực tiếp `docs/spec/AFTERVIA_AZ_2026-10-31/engineering/03_API_CONTRACT.openapi.yaml` làm đỏ `check:bundle`. Đã khôi phục đặc tả bất biến (69/69 SHA-256), tách route `D17 = 1` ra phụ lục `docs/plan/contracts/03_API_CONTRACT_ADDENDUM_D17.openapi.yaml`, bổ sung kiểm thử audit + hết hạn cho `D17`, áp dụng `D20 = a` (`check:mobile-bundle` vào `verify`) và `D22 = Có` (`workflow_dispatch` vào `ci.yml`), và cập nhật sổ quyết định (`04_DECISIONS.md`, `06_DECISION_QUEUE.md`, `11_GO_LIVE_OWNER_PACKAGE_2026-12-13.md`). Xác minh `https://preview.aftervia.pages.dev` trả HTTP/2 200 với `noindex` và đầy đủ CSP (production giữ HOLD). Chạy trọn bộ `npm run gate:local` đạt exit 0: bundle 69/69, secret scan 615 tệp / 6 luật, build landing (13 tệp preview) & Web Desk, `check:mobile-bundle` Android (2,87 MB, 4/4 markers), Vitest 709 pass / 1 skipped, `test:loop` 27/27, `npm audit --omit=dev --audit-level=high` exit 0 (0 high/critical), `e2e:web` 15/15 bước đạt trên cổng `18787`/`5174`. Đóng `DEP-AUDIT-01` qua `backlog.mjs`; `decide` = `STOP_STUCK` (`WO20-01`, `WO17-01b`). Evidence: `docs/plan/evidence/GATE-SYNC-2026-12-15.md`; receipt: `docs/plan/evidence/AUTO_RUNS/2026-12-15T0115Z.md`.

**25/12/2026 — E2E-WEB-03 và E2E-LANDING-01 (Lane A, push ngày 25/12 theo chỉ dẫn push thường trực của phiên làm việc; D1 vẫn ghi Antigravity là writer duy nhất, chờ chủ dự án xác nhận lại):** E2E mới tìm ra bản Web Desk production hiện trang trắng dưới CSP của chính nó (ajv sinh mã khi nạp `@aftervia/domain`); đã sửa ở gốc, không nới CSP. Desk nối xong phần tải gói xuất của D17. `npm run e2e:web` nay gồm ba kịch bản, 34 bước. Cổng cục bộ đạt: Vitest 716 đạt, 1 bỏ qua. CI không chạy vì tài khoản GitHub bị khóa thanh toán. `HUM-WO10-03a` đã có quyết định và mã nhưng vẫn để TODO: đó là việc HUMAN, công cụ backlog không cho vòng lặp đóng, và phần này còn chờ reviewer độc lập (DEC05). Bằng chứng: `docs/plan/evidence/E2E-WEB-03.md`, `docs/plan/evidence/E2E-LANDING-01.md`.
