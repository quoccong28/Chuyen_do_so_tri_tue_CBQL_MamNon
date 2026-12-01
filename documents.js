const documents = [
  {
    "agency": "hanoi",
    "issuer": "UBND Thành phố Hà Nội",
    "kind": "Kế hoạch",
    "code": "131/KH-UBND",
    "date": "31/03/2026",
    "title": "Kế hoạch chuyển đổi số thành phố Hà Nội năm 2026",
    "scope": "Định hướng triển khai hệ thống dùng chung, báo cáo và hồ sơ điện tử ở cấp thành phố. Trường đối chiếu nhiệm vụ được giao và hướng dẫn của cơ quan quản lý.",
    "url": "https://vanban.hanoi.gov.vn/van-ban/ke-hoach-chuyen-doi-so-thanh-pho-ha-noi-nam-2026-238731"
  },
  {
    "agency": "hanoi",
    "issuer": "UBND Thành phố Hà Nội",
    "kind": "Quyết định",
    "code": "521/QĐ-UBND",
    "date": "03/02/2026",
    "title": "Chiến lược chuyển đổi số Hà Nội đến năm 2030, định hướng đến năm 2035",
    "scope": "Tham chiếu định hướng của Thành phố về dữ liệu, nền tảng số dùng chung và kỹ năng số.",
    "url": "https://vanban.hanoi.gov.vn/chi-tiet-van-ban/ve-viec-phe-duyet-chien-luoc-chuyen-doi-so-thanh-pho-ha-noi-den-nam-2030-dinh-huong-den-nam-2035-234063"
  },
  {
    "agency": "hanoi",
    "issuer": "UBND Thành phố Hà Nội",
    "kind": "Kế hoạch",
    "code": "162/KH-UBND",
    "date": "20/04/2026",
    "title": "Phổ cập giáo dục, giáo dục bắt buộc và xóa mù chữ giai đoạn 2026–2030",
    "scope": "Đối chiếu mục tiêu phổ cập mầm non cho trẻ 3–5 tuổi khi rà soát dữ liệu phục vụ thống kê.",
    "url": "https://hanoi.gov.vn/chi-dao-cua-ubnd-thanh-pho-ha-noi/thuc-hien-pho-cap-giao-duc-giao-duc-bat-buoc-xoa-mu-chu-giai-doan-2026-2030-426042108372486.htm",
    "sourceLabel": "Xem thông tin công bố của Hà Nội"
  },
  {
    "agency": "bo",
    "issuer": "Bộ Giáo dục và Đào tạo",
    "kind": "Công văn",
    "code": "6020/BGDĐT-KHCNTT",
    "date": "08/09/2026",
    "title": "Nhiệm vụ trọng tâm về chuyển đổi số năm học 2026–2027",
    "scope": "Công văn gửi các Sở GD&ĐT. Nhà trường tham chiếu nội dung về chuẩn hóa dữ liệu, nền tảng dùng chung và sử dụng AI có kiểm soát khi thực hiện hướng dẫn của Sở.",
    "url": "https://dienbien.tnu.edu.vn/doc/121/ve-viec-trien-khai-mot-so-nhiem-vu-trong-tam-ve-chuyen-doi-so-nam-hoc-2026---2027",
    "sourceLabel": "Xem bản đăng tại Đại học Thái Nguyên"
  },
  {
    "agency": "bo",
    "issuer": "Bộ Giáo dục và Đào tạo",
    "kind": "Thông tư",
    "code": "42/2021/TT-BGDĐT",
    "date": "30/12/2021",
    "title": "Cơ sở dữ liệu giáo dục và đào tạo",
    "scope": "Tra cứu phạm vi dữ liệu ngành giáo dục và quy định liên quan đến cập nhật, quản lý, khai thác dữ liệu.",
    "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=205058"
  },
  {
    "agency": "bo",
    "issuer": "Bộ Giáo dục và Đào tạo",
    "kind": "Thông tư",
    "code": "52/2020/TT-BGDĐT",
    "date": "31/12/2020",
    "title": "Điều lệ Trường mầm non",
    "scope": "Đối chiếu loại hồ sơ, nhiệm vụ và trách nhiệm của các vị trí khi thiết kế quy trình số hóa ở trường.",
    "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=203047"
  },
  {
    "agency": "tw",
    "issuer": "Chính phủ",
    "kind": "Nghị định",
    "code": "356/2025/NĐ-CP",
    "date": "31/12/2025",
    "title": "Quy định chi tiết thi hành Luật Bảo vệ dữ liệu cá nhân",
    "scope": "Đọc cùng Luật 91/2025/QH15 khi thiết kế quy trình xử lý dữ liệu cá nhân. Có hiệu lực từ 01/01/2026.",
    "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=216387"
  },
  {
    "agency": "tw",
    "issuer": "Quốc hội",
    "kind": "Luật",
    "code": "91/2025/QH15",
    "date": "26/06/2025",
    "title": "Luật Bảo vệ dữ liệu cá nhân",
    "scope": "Đối chiếu trước khi xử lý hoặc chia sẻ thông tin, hồ sơ và hình ảnh của trẻ. Có hiệu lực từ 01/01/2026.",
    "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=214590"
  },
  {
    "agency": "tw",
    "issuer": "Chính phủ",
    "kind": "Nghị định",
    "code": "277/2025/NĐ-CP",
    "date": "20/10/2025",
    "title": "Quy định chi tiết về phổ cập giáo dục mầm non cho trẻ em từ 3 đến 5 tuổi",
    "scope": "Tham chiếu khi xác định dữ liệu và minh chứng phục vụ công tác phổ cập.",
    "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=215677"
  },
  {
    "agency": "tw",
    "issuer": "Thủ tướng Chính phủ",
    "kind": "Quyết định",
    "code": "131/QĐ-TTg",
    "date": "25/01/2022",
    "title": "Đề án chuyển đổi số trong giáo dục giai đoạn 2022–2025, định hướng đến năm 2030",
    "scope": "Tham chiếu định hướng của đề án về quản trị, cơ sở dữ liệu và ứng dụng công nghệ trong giáo dục.",
    "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=205236"
  },
  {
    "agency": "tw",
    "issuer": "Chính phủ",
    "kind": "Nghị định",
    "code": "30/2020/NĐ-CP",
    "date": "05/03/2020",
    "title": "Công tác văn thư",
    "scope": "Đối chiếu đối tượng áp dụng và quy định về quản lý văn bản, lập hồ sơ khi xây dựng quy trình văn thư điện tử.",
    "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=199378"
  }
];
