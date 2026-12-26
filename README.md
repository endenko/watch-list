# 🎬 WatchList

**Theo dõi phim** — Thêm/sửa/xóa phim, đánh giá, lọc + sắp xếp, dashboard thống kê.

## Tính năng

### 📊 Dashboard
- 5 thẻ thống kê: Đã thêm / Đã xem / Cần xem / Đang xem / Đánh giá TB
- 🏆 Bảng xếp hạng phim được đánh giá cao nhất
- 📈 Progress bar tiến độ hoàn thành

### 🎥 Danh sách
- 🔍 Tìm theo tên/thể loại/năm/ghi chú
- 🎛️ Lọc theo trạng thái (đang xem/đã xem/cần xem/bỏ) + thể loại
- 🔃 Sắp xếp: mới nhất / năm / tên / đánh giá
- ✏️ Sửa phim (cập nhật tiêu đề/năm/thể loại/trạng thái/đánh giá/ghi chú)
- 🗑️ Xóa phim

### ➕ Thêm phim
- Form: tên, năm, thể loại, trạng thái, đánh giá (star 0-5), ghi chú

## Cấu trúc
```
watch-list/
├── index.html        # SPA 3 views (Dashboard / List / Add)
├── style.css         # Design system (purple cinema)
├── app.js            # State, render, edit/rating
├── js/
│   ├── utils.js      # Pure helpers (validation, sorting, filtering)
│   └── data.js       # 8 seed movies
├── tests/            # 15 tests (node:test)
├── package.json
├── LICENSE
├── .gitignore
└── README.md
```

## Chạy test
```bash
npm test
```

**15 tests pass** ✓

## Dữ liệu localStorage
Key `watch-list:state:v1` — JSON: `{ version, movies[] }`.

## License
MIT — xem file [LICENSE](./LICENSE).
