# DRAFT (GS-111): ma trận hoạt động × dữ liệu × pháp lý theo thị trường

**Trạng thái: DRAFT. Không phải tư vấn pháp lý.** Chuẩn bị cho GS-H08 (chủ dự án duyệt bản pháp lý) và làm căn cứ kỹ thuật cho GT29/GT30/GT35. Mỗi ô `[chờ xác nhận]` cần chủ dự án hoặc luật sư rà trước khi hoạt động tương ứng được mở. Căn cứ pháp lý VN ghi theo D-05 (chưa đối chiếu văn bản gốc trên Công báo): Luật BVDLCN 91/2025/QH15 + NĐ 356/2025/NĐ-CP; Luật TMĐT 122/2025/QH15 + NĐ 248/2026/NĐ-CP. GDPR chỉ tham chiếu nếu có người dùng EU `[chờ xác nhận]`.

## 1. Ma trận tổng

| Hoạt động | Dữ liệu thu thập | Bên xử lý | Căn cứ dự kiến | Notice/consent | Lưu/xóa | Trạng thái |
|---|---|---|---|---|---|---|
| **A. Landing giới thiệu (L0)** — trang tĩnh giới thiệu sản phẩm, không hứa tính năng | Không thu thập chủ động. Log kỹ thuật của hosting (IP, UA, thời điểm) do Vercel xử lý | Vercel (hosting); Cloudflare nếu DNS qua CF `[chờ xác nhận]` | Không cần consent cho nội dung tĩnh; thông báo quyền riêng tư tối thiểu trên trang | Banner/notice ngắn trỏ tới trang quyền riêng tư (DRAFT, chưa công khai cho tới khi H08 duyệt) | Log hosting theo chính sách Vercel; site không lưu gì | **Sẵn sàng kỹ thuật; chờ GS-H08 + GS-H02 + GS-H03** |
| **B. Cảnh báo & danh bạ công cộng** — hiển thị cảnh báo GDACS/USGS, danh bạ số khẩn cấp | Không thu thập; nếu bật cảnh báo cá nhân sau này: vị trí do người dùng chủ động bật, chỉ trên máy | Không có (dữ liệu nguồn công khai); snapshot lưu nội bộ `.loop/` | Không có dữ liệu cá nhân → không cần căn cứ xử lý | Nêu nguồn cảnh báo trên UI (đã có thiết kế: "nguồn lỗi không bao giờ đọc là an toàn") | Snapshot nội bộ; bản chụp công khai chỉ sau khi D-36/GS-053b xong | Kỹ thuật có (GS-050/051/053a); **chưa có lịch chạy/UI**; nội dung GDACS `summarize=false` tới khi đọc điều khoản (GS-H11) |
| **C. Đo độ sẵn sàng (bước 0)** | 12 câu trả lời (có câu liên quan sức khỏe/gia đình); chạy trên thiết bị; lưu chỉ khi người dùng bấm | Không gửi đi đâu (localStorage thiết bị) | Đồng ý ngầm qua hành động người dùng; câu trả lời sức khỏe không dùng marketing | Nêu rõ "chạy trên thiết bị, không gửi" (đã có trên landing D-24) | Chỉ trên thiết bị; nút xóa khi người dùng xóa | Đã có (GS-016, DONE) |
| **D. Signup / tài khoản** | Email, quốc gia, ngôn ngữ, bản ghi consent; sau đó: kế hoạch gia đình, tủ vật dụng | Supabase Auth + Postgres (GS-070, chưa làm) | Cần căn cứ xử lý dữ liệu cá nhân theo Luật BVDLCN 91/2025 + NĐ 356/2025 `[chờ luật sư rà]`; thông báo đồng ý trước khi tạo tài khoản | Form consent rõ ràng, không tick sẵn; privacy policy đã duyệt | Xóa/xuất một chạm (GS-072, GT29); thời hạn `[chờ xác nhận]` | **Đóng theo D-25** cho tới khi privacy được duyệt + có tài khoản thanh toán nếu thu phí |
| **E. Kế hoạch gia đình & tủ vật dụng** (T30/G2) | Thành viên gia đình (tên/tuổi/nhu cầu — có thể là dữ liệu nhạy cảm về trẻ em/người yếu thế), vật dụng, vị trí nhà | Supabase khi đồng bộ; localStorage trước | Như D + lưu ý dữ liệu trẻ em `[chờ luật sư]` | Consent riêng khi bật đồng bộ; chia sẻ vòng gia đình có lời mời + chấp nhận (GT30/RLS) | Vòng gia đình có chủ; xóa theo chủ tài khoản | Chưa làm (GS-040/041/071/072) |
| **F. Affiliate / liên kết mua hàng** | Click ID chuyển hướng, không PII; cookie/ tham số theo chương trình affiliate của nhà cung cấp | Nhà cung cấp affiliate (chưa chọn — GS-H04); IAI LLC là pháp nhân nhận hoa hồng | Cần công khai affiliate trên mọi trang có link (GT27, đã có trong draft); nghĩa vụ TMĐT với người tiêu dùng VN theo Luật 122/2025 `[chờ luật sư]` | Banner affiliate; trang Gói nêu rõ hoa hồng | Không lưu PII trong redirect (GT27 yêu cầu) | Chưa mở; cần GS-H04 (tài khoản affiliate), GS-H05 (Vercel Pro trước khi thương mại), GT23–28 |
| **G. Thu phí Member (Stripe, IAI LLC)** | Email thanh toán do Stripe xử lý; không lưu thẻ | Stripe (processor), Supabase (entitlement) | Cần điều khoản dịch vụ trả phí, chính sách hoàn tiền, hóa đơn `[chờ luật sư + chủ dự án]` | Checkout Stripe + điều khoản đã duyệt | Dữ liệu thanh toán ở Stripe; entitlement xóa theo yêu cầu | Chưa mở; GS-H07 (tài khoản Stripe), GT37 NOT_RUN |

## 2. Điều kiện tiên quyết chung trước khi mở bất kỳ hoạt động nào thu dữ liệu

1. `docs/legal/GS-035-draft.md` (điều khoản + quyền riêng tư + miễn trừ + affiliate) được GS-H08 duyệt **theo phạm vi hoạt động**, không duyệt một lần cho mọi thứ.
2. Mỗi hoạt động có dòng riêng trong bảng "Bản ghi duyệt công khai" của `03_DECISIONS.md`.
3. Kiểm thử tương ứng trong `02_ACCEPTANCE.csv` chuyển từ NOT_RUN sang PASS trên bản chạy thật (GT29 xóa/xuất, GT30 RLS, GT35 cổng release, GT23–28 thương mại, GT37 thanh toán, GT36 pháp lý).
4. Không hoạt động nào được mở chỉ vì "code đã có" — theo đúng nguyên tắc audit: READY ≠ GO.

## 3. Câu hỏi còn mở cho chủ dự án/luật sư

- Địa chỉ liên hệ quyền riêng tư (cần chủ dự án cung cấp — đang là chỗ trống trong draft).
- Thời hạn lưu dữ liệu tài khoản và bản ghi consent.
- Có cần đánh giá tác động chuyển dữ liệu ra nước ngoài (Supabase region, Stripe, Vercel đều ngoài VN) theo NĐ 356/2025 không `[chờ luật sư]`.
- Cam kết uptime/dịch vụ trên landing (mục 6 draft đang `[chờ xác nhận]`).
- Pháp nhân hiển thị trên trang: IAI LLC hay tên khác `[chờ xác nhận]`.

## 4. Liên kết với cổng

- **L0 (GS-082):** chỉ cần hàng A — landing giới thiệu, không thu dữ liệu, privacy notice tối thiểu. Điều kiện: GS-H08 duyệt draft ở phạm vi "landing giới thiệu".
- **G1:** thêm hàng B (cảnh báo/danh bạ — không PII) và giữ C (local). Không bắt buộc D–G.
- **T30/G2:** mở D (signup), E (gia đình), F (affiliate). **G3/T30 muộn:** G (Member trả phí) khi có Stripe + điều khoản trả phí.
