# Biểu mẫu báo cáo sức khỏe

Trong bảng quản lý nội bộ, mở Tiện ích mở rộng → Apps Script. Dán nội dung Code.gs và chạy setupHealthForm bằng tài khoản sở hữu bảng. Mở URL chỉnh sửa xuất hiện trong nhật ký chạy.

Trong Google Forms, chọn thu thập địa chỉ email theo chế độ Đã xác minh (Verified). Khi xuất bản, đặt quyền người trả lời là Hạn chế (Restricted), chỉ định tài khoản quản trị và giữ tắt tính năng giới hạn một lần trả lời để có thể gửi cho nhiều lớp, nhiều ngày. Xác nhận tài khoản khác không mở được biểu mẫu trước khi nhúng.

Sau khi quyền đã được kiểm tra, dùng URL người trả lời do Google Forms cung cấp trong thuộc tính src của iframe tại mục Báo cáo sức khỏe. Thêm tham số embedded=true. Giữ nút mở Google Sheets để quản trị viên xem tổng hợp.

Biểu mẫu kiểm tra sơ bộ ở màn hình gửi. Kiểm tra chéo số lượng và trùng lớp/ngày thực hiện khi xử lý. Đối chiếu một lần gửi thử trong bảng Khám sức khỏe và kiểm tra nhật ký nếu báo cáo không xuất hiện.
