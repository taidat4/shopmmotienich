# 📝 HƯỚNG DẪN CẬP NHẬT SHEET - ĐƠN GIẢN NHẤT

## ✅ CÁCH HOẠT ĐỘNG:

Apps Script sẽ tự động đọc từ sheet **"Kho hàng web"** để lấy mapping:
- **Cột A**: ID sản phẩm (số: 1, 2, 3...) HOẶC tên sản phẩm
- **Cột B**: Tên sheet THẬT chứa hàng (VD: "Veo3 Ultra 45")

## 📋 CÁCH THÊM SẢN PHẨM MỚI:

### Bước 1: Mở Google Sheet
1. Mở: https://docs.google.com/spreadsheets/d/1qI-kpaWbEZg-Nhqm3U4m5KMHSnTYlHhCh_qx0JrGRnE/edit
2. Vào sheet **"Kho hàng web"**

### Bước 2: Thêm dòng mới
Thêm dòng mới với:
- **Cột A**: ID sản phẩm (ví dụ: `2`, `3`, `4`...)
- **Cột B**: Tên sheet thật chứa hàng (ví dụ: `ChatGPT plus`, `Capcut tháng`...)

### Bước 3: Save
Click **Save** (Ctrl+S) - Xong!

## 📊 VÍ DỤ:

```
| A (ID) | B (Sheet Thật)        |
|--------|----------------------|
| 1      | Veo3 Ultra 45        |
| 2      | ChatGPT plus         |
| 3      | Capcut tháng         |
```

## ✅ ƯU ĐIỂM:

- ✅ **Dễ nhất** - Chỉ cần sửa Google Sheet
- ✅ **Không cần sửa code**
- ✅ **Không cần deploy lại Apps Script**
- ✅ **Tự động sync** ngay lập tức

## ⚠️ LƯU Ý:

- Tên sheet trong cột B phải **CHÍNH XÁC** (kể cả dấu cách, chữ hoa/thường)
- Ví dụ: `"Veo3 Ultra 45"` ≠ `"Veo3 Ultra45"` (thiếu dấu cách)

## 🔍 KIỂM TRA:

Sau khi thêm vào sheet "Kho hàng web":
1. Test function `testGetStock` trong Apps Script với productId mới
2. Xem Execution log - phải thấy:
   ```
   [Apps Script] ✓ Tìm thấy trong "Kho hàng web": ProductId X → Sheet: "Tên Sheet"
   ```

