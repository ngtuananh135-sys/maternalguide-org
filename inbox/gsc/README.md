# Google Search Console

Trong Performance → Search results, chọn cùng khoảng thời gian cho mỗi lần so sánh (ví dụ 28 ngày), bật Clicks, Impressions, CTR và Position. Chọn Export → Download CSV, giải nén và đặt Queries.csv và Pages.csv trực tiếp tại đây. Dùng giao diện tiếng Anh, UTF-8. Có thể bổ sung Queries-Pages.csv với hai cột Query và Page cùng bốn chỉ số.

Chạy `python tools/seo/seo_audit.py --modules gsc` từ thư mục gốc. Quick Wins dùng ngưỡng 100 lượt hiển thị. Thay tệp cũ khi cập nhật. Giữ CSV riêng tư trên máy, runner GitHub không đọc được tệp cục bộ.
