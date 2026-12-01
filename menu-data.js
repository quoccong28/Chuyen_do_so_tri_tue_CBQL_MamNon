// Thực đơn đã duyệt, theo ngày ISO. Mảng rỗng nghĩa là không tổ chức bữa ăn.
// Ví dụ cấu trúc: '2026-12-01': [['Bữa trưa', 'Món đã duyệt 1, món đã duyệt 2']]
const publishedMenus = {};

// Dữ liệu minh họa theo thứ trong tuần. Đặt thành {} để tắt toàn bộ mẫu.
const sampleMenus = {
  1: [['Bữa sáng', 'Cháo thịt bằm'], ['Bữa trưa', 'Cơm, thịt rim, rau cải xào, canh bí xanh'], ['Bữa phụ chiều', 'Sữa chua và chuối']],
  2: [['Bữa sáng', 'Bún gà'], ['Bữa trưa', 'Cơm, trứng hấp thịt, su su xào, canh rau ngót'], ['Bữa phụ chiều', 'Bánh bao và sữa']],
  3: [['Bữa sáng', 'Phở bò'], ['Bữa trưa', 'Cơm, gà om nấm, bí đỏ hấp, canh cải'], ['Bữa phụ chiều', 'Cháo đậu xanh']],
  4: [['Bữa sáng', 'Súp gà ngô'], ['Bữa trưa', 'Cơm, cá sốt cà chua, cải thìa xào, canh mồng tơi'], ['Bữa phụ chiều', 'Khoai lang hấp và sữa']],
  5: [['Bữa sáng', 'Mì thịt bằm'], ['Bữa trưa', 'Cơm, thịt viên sốt cà chua, bắp cải luộc, canh củ quả'], ['Bữa phụ chiều', 'Chè đậu xanh']],
};
