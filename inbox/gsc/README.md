# Google Search Console

## Dữ liệu riêng cho agent SEO

Xem [lịch kiểm tra và phát hành hằng ngày](../../tools/seo/DAILY.md). Các tệp số liệu trong thư mục này chỉ lưu trên máy, không đưa vào Git. Chỉ dùng tài khoản đã xác minh cho MaternalGuide.org. Giữ bản tốt gần nhất nếu truy vấn lỗi.

- `performance.json` lưu báo cáo Web 28 ngày tới hết hôm qua. Dùng property bằng `sc-domain:maternalguide.org`, start và end theo YYYY-MM-DD, fetched_at theo ISO có múi giờ. Lấy các bảng riêng gồm totals, previous (28 ngày liền trước), daily, pages, queries. Mỗi hàng có clicks, impressions, ctr từ 0 đến 1 và position. Bảng chi tiết kèm date, page hoặc query tương ứng. Tổng thiếu dòng để null, không suy ra bằng cách cộng bảng chi tiết.
- `seo-settings.json` lưu trường ga4_property là chuỗi ID thuộc tính GA4 đã đối chiếu. `traffic.json` lưu property cùng giá trị, start, end, fetched_at cùng kỳ, sessions, activeUsers, screenPageViews từ một truy vấn tổng tất cả nguồn.
- `seo-web-YYYY-MM-DD.json` bổ sung ba bảng chi tiết đúng kỳ Web. Kiểm tra bằng `tools/seo/import_web.py` trước khi sử dụng. Không lưu khóa hoặc thông tin đăng nhập.

## Dự phòng CSV khi chưa có performance.json

Trong Performance → Search results, chọn cùng khoảng thời gian cho mỗi lần so sánh (ví dụ 28 ngày), bật Clicks, Impressions, CTR và Position. Chọn Export → Download CSV, giải nén và đặt Queries.csv và Pages.csv trực tiếp tại đây. Dùng giao diện tiếng Anh, UTF-8. Có thể bổ sung Queries-Pages.csv với hai cột Query và Page cùng bốn chỉ số.

Chạy `python tools/seo/seo_audit.py --modules gsc` từ thư mục gốc. Quick Wins dùng ngưỡng 100 lượt hiển thị. Thay tệp cũ khi cập nhật. Giữ CSV riêng tư trên máy, runner GitHub không đọc được tệp cục bộ.
