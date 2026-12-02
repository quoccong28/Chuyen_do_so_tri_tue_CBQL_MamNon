# Mầm non số · Hà Nội

Website tra cứu văn bản và hướng dẫn thực hành chuyển đổi số cho các trường mầm non tại Hà Nội. Danh mục tuyển chọn được đối chiếu nguồn công bố ngày 01/12/2026.

| Mục | Nội dung |
| --- | --- |
| Tra cứu văn bản | Tìm theo số hiệu và từ khóa có hoặc không dấu. Lọc theo cơ quan và loại văn bản. |
| Triển khai | Lộ trình 90 ngày và gợi ý quản lý hồ sơ, dữ liệu, hình ảnh trẻ. |
| Biểu mẫu | Kế hoạch mẫu, bảng theo dõi tiến độ và phiếu rà soát dữ liệu ở định dạng Word (.docx). |
| Họp trực tuyến | Mở Google Meet để tạo cuộc họp hoặc tham gia bằng mã hay đường dẫn. |
| Báo cáo sức khỏe | Lối vào báo cáo hằng ngày trong Google Sheets với quyền truy cập nội bộ. |

## Xem trên máy

Giải nén toàn bộ gói vào cùng một thư mục rồi mở `index.html` bằng trình duyệt.

## Đăng trên GitHub Pages

1. Đưa các tệp trong gói vào thư mục gốc của kho đích trên tài khoản `quoccong28`. Nếu kho đã có website, kiểm tra nhánh và thư mục sẽ dùng để tránh ghi đè trang hiện có.
2. Trong kho, vào **Settings → Pages → Build and deployment**. Chọn **Deploy from a branch**, chọn nhánh chứa mã nguồn (ví dụ `main`) và chọn **/(root)**. Nhấn **Save**.
3. Mở địa chỉ GitHub hiển thị trong **Settings → Pages** sau khi triển khai xong.

[Hướng dẫn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Cập nhật văn bản

Sửa danh mục trong `documents.js` và kiểm tra lại bộ lọc. Ghi đúng cơ quan ban hành, số hiệu, ngày ký và URL. Đối chiếu bản gốc, tình trạng hiệu lực, văn bản sửa đổi và phạm vi áp dụng trước khi đưa vào kế hoạch của trường.

Kho công khai chỉ chứa mã nguồn, tài liệu công khai và biểu mẫu trống. Hồ sơ thật của trẻ, gia đình và giáo viên được quản lý trên hệ thống nội bộ đã được trường phê duyệt.

## Cập nhật thực đơn bán trú

Trong `menu-data.js`, điền thực đơn đã duyệt vào `publishedMenus` theo khóa ngày `YYYY-MM-DD`. Mỗi ngày là một danh sách cặp tên bữa và tên món. Dùng danh sách rỗng cho ngày nghỉ. Ngày đã nhập sẽ thay thế dữ liệu minh họa của ngày đó. Đặt `sampleMenus = {}` trong khai báo hiện có để tắt minh họa trên cả website.

## Quản trị danh mục KPI

Trang công khai `kpi.html` hiển thị danh mục từ `kpi-data.json`. Để thêm, sửa hoặc xóa một tiêu chí, quản trị viên đăng nhập GitHub và mở [trình sửa danh mục](https://github.com/quoccong28/Chuyen_do_so_tri_tue_CBQL_MamNon/edit/main/kpi-data.json). Quyền công bố trên kho chính do chủ kho cấp trong **Settings → Collaborators** và chịu các quy tắc của nhánh `main`.

Mỗi tiêu chí là một đối tượng JSON có sáu trường văn bản `id`, `role`, `job`, `quality`, `target`, `proof`. Thêm một đối tượng, sửa các trường tương ứng hoặc xóa cả đối tượng rồi kiểm tra dấu phẩy. Mã `id` phải duy nhất, kể cả khi khác chữ hoa và chữ thường. Lưu bằng **Commit changes** theo quy trình của kho và kiểm tra trang KPI sau khi GitHub Pages triển khai.
