# ⚡ CẬP NHẬT SẢN PHẨM NGAY LẬP TỨC - KHÔNG CẦN SỬA CODE

## ✅ CÁCH HOẠT ĐỘNG:

Hệ thống **TỰ ĐỘNG** đọc từ sheet **"Kho hàng web"** mỗi lần có request.
- **KHÔNG** có hardcoded mapping trong code
- **KHÔNG** cần sửa code khi thêm sản phẩm mới
- **KHÔNG** cần deploy lại Apps Script
- Chỉ cần **SỬA GOOGLE SHEET** → **SAVE** → **XONG!**

## 📋 CÁCH THÊM SẢN PHẨM MỚI:

### Bước 1: Mở Google Sheet
1. Mở: https://docs.google.com/spreadsheets/d/1qI-kpaWbEZg-Nhqm3U4m5KMHSnTYlHhCh_qx0JrGRnE/edit
2. Vào sheet **"Kho hàng web"**

### Bước 2: Thêm dòng mới
Thêm dòng mới với:
- **Cột A**: ID sản phẩm (số: `1`, `2`, `3`, `4`...)
- **Cột B**: Tên sheet thật chứa hàng (ví dụ: `ChatGPT plus`, `Capcut tháng`...)

### Bước 3: Save
Click **Save** (Ctrl+S) hoặc Google Sheets tự động save

### Bước 4: Test ngay
1. Refresh trang web
2. Kiểm tra stock của sản phẩm mới
3. **XONG!** - Không cần làm gì thêm

## 📊 VÍ DỤ:

### Thêm sản phẩm ID 4:
```
| A (ID) | B (Sheet Thật)        |
|--------|----------------------|
| 1      | Veo3 Ultra 45        |
| 2      | ChatGPT plus         |
| 3      | Ultra + 30tb         |
| 4      | Canva pro            | ← Thêm dòng này
```

### Sau khi save:
- Web tự động nhận diện Product ID 4 → Sheet "Canva pro"
- Stock tự động cập nhật từ sheet "Canva pro"
- **Không cần sửa code, không cần deploy!**

## ⚠️ LƯU Ý:

1. **Tên sheet phải CHÍNH XÁC** (kể cả dấu cách, chữ hoa/thường)
   - ✅ Đúng: `"ChatGPT plus"`
   - ❌ Sai: `"ChatGPT Plus"` (chữ P viết hoa)
   - ❌ Sai: `"ChatGPTplus"` (thiếu dấu cách)

2. **ID phải là SỐ** (không phải text)
   - ✅ Đúng: `1`, `2`, `3`
   - ❌ Sai: `"1"`, `"2"` (có dấu ngoặc kép)

3. **Cột B không được để trống**
   - Phải có tên sheet thật

## 🔍 KIỂM TRA:

### Nếu không hoạt động:

1. **Kiểm tra Apps Script đã deploy chưa:**
   - Mở Google Apps Script
   - Xem Execution log
   - Phải thấy log: `[Apps Script] 🔍 Tìm sheet cho product ID: X`

2. **Kiểm tra sheet "Kho hàng web":**
   - Có đúng tên sheet không? (phải là "Kho hàng web")
   - Cột A có ID đúng không?
   - Cột B có tên sheet thật không?

3. **Xem Execution log trong Apps Script:**
   - Vào Apps Script → Executions
   - Xem log chi tiết
   - Phải thấy: `✅✅✅ TÌM THẤY! ProductId X → Sheet: "Tên Sheet"`

## 🚀 ƯU ĐIỂM:

- ✅ **Cập nhật ngay lập tức** - Chỉ cần save Google Sheet
- ✅ **Không cần sửa code** - Mọi thứ trong Google Sheet
- ✅ **Không cần deploy** - Apps Script tự động đọc
- ✅ **Dễ quản lý** - Tất cả mapping ở một chỗ

