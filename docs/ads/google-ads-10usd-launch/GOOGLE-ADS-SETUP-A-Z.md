# Cẩm nang Setup Google Ads từ A–Z — MaternalGuide.org ($10/ngày · US Search)

> **Mục tiêu:** Đẩy traffic phụ huynh Mỹ (United States) có nhu cầu tìm kiếm thông tin thực sự vào các bài hướng dẫn Y khoa trọng tâm (Stage 1–4) trên `https://maternalguide.org`, tối ưu ngân sách **$10/ngày (~$300/tháng)** và tuân thủ 100% chính sách **Healthcare / YMYL** của Google Ads.

---

## 0. Kiến trúc chiến dịch đã chuẩn bị sẵn

Toàn bộ cấu trúc chiến dịch đã được đóng gói và kiểm tra tự động (0 lỗi giới hạn ký tự) trong file:
- `docs/ads/google-ads-10usd-launch/google-ads-editor-import.csv` (112 dòng)

| Thông số | Cấu hình chuẩn $10/ngày | Lý do |
| :--- | :--- | :--- |
| **Tên chiến dịch** | `MG_US_Search_CoreGuides_10USD` | Trạng thái nhập là `Paused` để anh kiểm tra trước khi bật |
| **Loại chiến dịch** | **Search ONLY** (tắt Display & Search Partners) | Tránh đốt tiền vào quảng cáo hiển thị/click rác |
| **Ngân sách** | **$10.00 / ngày** | ~$304/tháng (Google có thể tiêu tối đa $20 vào ngày cao điểm nhưng không vượt $304/tháng) |
| **Chiến lược giá thầu** | **Maximize clicks** + trần **Max CPC $0.75** | 14 ngày đầu lấy data đều (~15–30 click/ngày), chặn Google đốt $3–$5 cho 1 click |
| **Khu vực & Ngôn ngữ** | **United States** · **Presence only** · English | Bắt buộc chọn *"People in or regularly in your targeted locations"* |
| **Loại đối sánh từ khóa** | Chỉ **Exact** & **Phrase** (KHÔNG Broad Match) | Với $10/ngày, Broad Match sẽ đốt sạch ngân sách vào truy vấn rác |
| **Tracking UTM** | Tự động gắn `utm_source=google&utm_medium=cpc` | Đo chính xác từng Ad Group & từ khóa trong GA4 `G-81PEN3RMYV` |

### 5 Nhóm quảng cáo (Ad Groups) trong file CSV

Với $10/ngày, **chỉ bật 3 nhóm chủ lực ngay từ đầu** (~$3.3/nhóm/ngày) để không bị loãng ngân sách. 2 nhóm còn lại để sẵn `Paused` để bật khi tăng ngân sách hoặc xoay vòng:

1. **`AG1_Stage2_Prenatal_Schedule` (Enabled · Max CPC $0.75)**
   - Trang đích: `https://maternalguide.org/stage-2-pregnancy/prenatal-visit-schedule/`
   - Ý định tìm kiếm: Lịch khám thai theo tuần, các xét nghiệm theo tam cá nguyệt (ACOG/CDC).
2. **`AG2_Stage3_Breast_Milk_Storage` (Enabled · Max CPC $0.60)**
   - Trang đích: `https://maternalguide.org/stage-3-postpartum/pumping-and-breast-milk-storage-cdc-rules/`
   - Ý định tìm kiếm: Quy tắc bảo quản sữa mẹ CDC 4 giờ / 4 ngày / 6 tháng — CPC rất mềm, ít cạnh tranh thương mại.
3. **`AG3_Stage4_Starting_Solids` (Enabled · Max CPC $0.65)**
   - Trang đích: `https://maternalguide.org/stage-4-baby-0-to-3/feeding-solids-and-allergens/`
   - Ý định tìm kiếm: Dấu hiệu ăn dặm 6 tháng, giới thiệu thực phẩm dị ứng (AAP/CDC).
4. **`AG4_Stage1_Preconception_Checkup` (Paused · Max CPC $0.75)**
   - Trang đích: `https://maternalguide.org/stage-1-before-pregnancy/preconception-checkup/`
5. **`AG5_Stage4_Child_Vaccines_0_3` (Paused · Max CPC $0.65)**
   - Trang đích: `https://maternalguide.org/stage-4-baby-0-to-3/child-vaccine-schedule-0-to-3/`

Ngoài ra file CSV đã tích hợp sẵn **49 từ khóa phủ định (Negative Keywords)** (lọc `buy`, `price`, `amazon`, `near me`, `clinic`, `jobs`, `uk`, `nhs`, `reddit`, `rx`...), **4 Sitelinks**, và **4 Callouts**.

---

## Phần 1: Tạo tài khoản Google Ads mới (TRÁNH bẫy Smart Campaign)

1. Vào [https://ads.google.com](https://ads.google.com) → đăng nhập bằng tài khoản Gmail đang quản lý GA4 `G-81PEN3RMYV` của `MaternalGuide.org`.
2. Bấm **Start now** → **Create your first campaign**.
3. Ở màn hình hỏi thông tin doanh nghiệp / tạo chiến dịch đầu tiên, tìm chữ nhỏ màu xanh bên dưới: **"Skip campaign creation"** (hoặc *"Switch to Expert Mode"* → *"Create an account without a campaign"*).
   - **Tuyệt đối KHÔNG đi theo luồng Smart Campaign**, vì chế độ đó khóa từ khóa phủ định, tự chạy Display và tự mở rộng đối sánh.
4. Xác nhận 3 thông số tài khoản (lưu ý: **không thể đổi sau khi tạo**):
   - **Billing country:** Vietnam (hoặc US nếu anh dùng thẻ/pháp nhân US)
   - **Time zone:** `(GMT-05:00) Eastern Time` (khuyên dùng để khớp giờ phụ huynh Mỹ) hoặc `(GMT+07:00) Ho Chi Minh` nếu anh muốn xem báo cáo theo giờ Việt Nam.
   - **Currency:** **US Dollar (USD `$`)** — nên chọn USD để khớp ngân sách $10/ngày và giá thầu CPC thị trường Mỹ.
5. Vào **Billing → Summary** thêm thẻ Visa/Mastercard thanh toán quốc tế (nên đặt hạn mức thẻ khoảng $350/tháng cho an toàn).
6. Vào **Admin → Preferences → Account settings** → TẮT toàn bộ **Auto-apply recommendations** (đặc biệt là mục tự thêm từ khóa, tự đổi sang Broad Match, tự tăng ngân sách).

---

## Phần 2: Liên kết GA4 (`G-81PEN3RMYV`) & Thiết lập Conversion đọc sâu

Web `MaternalGuide.org` đã được gắn sẵn bộ tracking sự kiện mới (`web/src/components/EngagementTracker.astro`), tôn trọng 100% Cookie Consent và quy tắc YMYL:

| Tên sự kiện GA4 | Khi nào kích hoạt | Vai trò trong Google Ads |
| :--- | :--- | :--- |
| `engaged_guide_read` | Ở lại bài viết **≥ 45 giây** (tab đang mở) **VÀ** cuộn đọc **≥ 60%** bài | **Primary Conversion** (mục tiêu tối ưu chính) |
| `guide_print` | Bấm nút **Print this guide** hoặc bấm in trình duyệt (`Ctrl+P`) | **Secondary** (chỉ quan sát) |
| `tool_engaged` | Tương tác lần đầu với các công cụ miễn phí trong `/tools/` | **Secondary** (chỉ quan sát) |

### Cách nối GA4 → Google Ads (5 phút)

1. **Deploy code web mới lên Cloudflare Pages** (`git push origin main`) để `EngagementTracker.astro` hoạt động trên `maternalguide.org`.
2. Mở [Google Analytics 4](https://analytics.google.com) (property `G-81PEN3RMYV`):
   - Vào **Admin → Events → Create event** (hoặc chờ 24h sau khi có lượt truy cập đầu tiên để sự kiện tự hiện).
   - Vào **Admin → Key events** → đánh dấu **Key event** cho `engaged_guide_read` (bắt buộc), và tùy chọn bật thêm `guide_print`, `tool_engaged`.
3. Vẫn trong GA4 → **Admin → Product links → Google Ads links → Link**:
   - Chọn tài khoản Google Ads anh vừa tạo.
   - Bật **Enable Auto-Tagging** (rất quan trọng để gắn `gclid`).
   - **TẮT** mục *Enable Personalized Advertising* (bắt buộc cho site YMYL/sức khỏe!).
4. Quay lại Google Ads → **Goals → Conversions → Summary → + Create conversion action → Import → Google Analytics 4 properties → Web**:
   - Chọn `engaged_guide_read` → đặt là **Primary action used for bidding optimization** (Count: **One**, Click-through window: **30 days**).
   - Chọn `guide_print` và `tool_engaged` → đặt là **Secondary action (observation only)**.
5. *(Tùy chọn)* Nếu sau này anh muốn gắn thêm thẻ Google Ads trực tiếp (`AW-XXXXXXXXXX`), chỉ cần thêm biến môi trường `PUBLIC_GOOGLE_ADS_ID=AW-XXXXXXXXXX` trong Cloudflare Pages Settings → Environment Variables rồi redeploy (code đã hỗ trợ sẵn trong `web/src/lib/site.ts`).

---

## Phần 3: Import toàn bộ chiến dịch bằng Google Ads Editor (1-Click)

1. Tải và cài **Google Ads Editor** (miễn phí của Google): [https://ads.google.com/home/tools/ads-editor/](https://ads.google.com/home/tools/ads-editor/)
2. Mở Google Ads Editor → bấm **Add** → đăng nhập Gmail → chọn tài khoản Google Ads vừa tạo → **Get recent changes (Basic)**.
3. Trên thanh menu: **Account → Import → From file...** → chọn file:
   - `D:\SucKhoe\docs\ads\google-ads-10usd-launch\google-ads-editor-import.csv`
4. Xem bảng preview → bấm **Finish and review changes** → **Keep**.
5. **Kiểm tra 5 mục sống còn trước khi bấm Post:**
   - [ ] `Networks`: chỉ **Google search** (không có Search Partners, không có Display Network).
   - [ ] `Location targeting`: **United States** + **Location of presence**.
   - [ ] `Budget`: **$10.00/day** · `Bid Strategy`: **Maximize clicks** · `Max CPC limit`: **$0.75**.
   - [ ] `Campaign Status`: đang là **Paused** (post lên trước cho Google duyệt quảng cáo, không sợ chạy nhầm).
   - [ ] `Ad Groups`: 3 nhóm `AG1`, `AG2`, `AG3` là `Enabled`; 2 nhóm `AG4`, `AG5` là `Paused`.
6. Bấm **Post** (góc trên bên phải) để đẩy lên tài khoản Google Ads online.
7. Mở lại giao diện web `ads.google.com` → kiểm tra mục **Ads** chờ trạng thái **Eligible** (thường 2–12 giờ) → bật Campaign từ **Paused → Enabled** để bắt đầu chạy!

---

## Phần 4: Luật sống còn cho Website Sức khỏe (YMYL) trên Google Ads

Google kiểm duyệt rất chặt ngành Y tế/Mang thai. Để tài khoản bền và không bị khóa:
- **KHÔNG** dùng Remarketing, Customer Match, hay đối tượng tùy chỉnh nhắm theo tình trạng mang thai/bệnh lý (vi phạm chính sách *Personalized advertising — Sensitive health*). Code cookie trên web hiện đã khóa cứng `ad_personalization: 'denied'` và `allow_google_signals: false`.
- **KHÔNG** thêm tên thuốc kê đơn (ví dụ tên biệt dược thuốc chống trầm cảm, thuốc tiểu đường, thuốc kê đơn) vào tiêu đề quảng cáo hay từ khóa.
- **KHÔNG** dùng câu khẳng định chữa bệnh/chẩn đoán (*"cure"*, *"guaranteed"*, *"diagnose"*). Giữ đúng giọng điệu trung lập dựa trên nguồn chính thức (*"CDC & AAP Verified"*, *"Official US Guidelines"*, *"Ad-Free Non-Profit"*).
- **Advertiser Verification:** Khi Google yêu cầu xác minh danh tính (thường sau 7–30 ngày), chuẩn bị CCCD/Hộ chiếu trùng khớp thông tin chủ thẻ thanh toán và hoàn tất trước hạn để quảng cáo không bị tạm dừng.

---

## Phần 5: Lịch tối ưu 7 – 14 – 30 ngày (mỗi tuần 10 phút)

### Ngày 1–3 (Theo dõi kỹ thuật)
- Kiểm tra quảng cáo đã có Impression & Click chưa.
- Nếu sau 48h có **0 impression**: tăng nhẹ trần `Maximum CPC bid limit` từ `$0.75` lên `$0.95`.
- Mở GA4 → **Reports → Acquisition → Traffic acquisition** kiểm tra traffic `google / cpc` có đổ về và sự kiện `engaged_guide_read` có ghi nhận không.

### Ngày 7 (Lọc Search Terms lần 1 — quan trọng nhất!)
- Vào **Insights and reports → Search terms**.
- Quét toàn bộ cụm từ người dùng gõ thực tế: thấy bất kỳ cụm từ nào mang ý định mua hàng, tìm phòng khám, ngoài nước Mỹ, hoặc không liên quan → tick chọn → **Add as negative keyword (Campaign level)**.
- Mục tiêu tuần 1: CTR ≥ 4%, CPC trung bình `$0.30 – $0.70`, tỷ lệ `engaged_guide_read` ≥ 25%.

### Ngày 14 (Cắt yếu, giữ mạnh)
- Trong 3 Ad Group đang chạy, nhóm nào có CPC quá cao (> `$0.90`) hoặc tỷ lệ đọc sâu (`engaged_guide_read`) dưới 15% thì **Pause**, chuyển ngân sách cho 2 nhóm tốt nhất hoặc bật thử `AG4` / `AG5`.

### Ngày 30 (Nâng cấp Smart Bidding)
- Khi chiến dịch đạt **≥ 30 conversions `engaged_guide_read`** trong 30 ngày gần nhất:
  - Đổi Bid Strategy từ **Maximize clicks** → **Maximize conversions** (chưa đặt Target CPA vội, để Google tự tối ưu lấy người đọc thật sự).
  - Sau khi ổn định thêm 14 ngày, nếu thấy hiệu quả tốt mới cân nhắc tăng ngân sách lên $15–$20/ngày và mở thêm `AG4_Stage1_Preconception_Checkup` + `AG5_Stage4_Child_Vaccines_0_3`.
