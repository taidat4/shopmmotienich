# 📝 HƯỚNG DẪN CẬP NHẬT SHEET CHO SẢN PHẨM MỚI

## ✅ CÁCH 1: DÙNG SHEET "KHO HÀNG WEB" (KHUYẾN NGHỊ - DỄ NHẤT)

### Cách hoạt động:
- Sheet "Kho hàng web" là bảng mapping
- Cột A: ID sản phẩm (1, 2, 3...)
- Cột B: Tên sản phẩm (không bắt buộc)
- Cột C: Tên sheet THẬT chứa hàng (VD: "Veo3 Ultra 45")

### Cách thêm sản phẩm mới:

1. Mở Google Sheet: https://docs.google.com/spreadsheets/d/1qI-kpaWbEZg-Nhqm3U4m5KMHSnTYlHhCh_qx0JrGRnE/edit
2. Vào sheet "Kho hàng web"
3. Thêm dòng mới:
   - Cột A: ID sản phẩm (ví dụ: `2`)
   - Cột B: Tên sản phẩm (ví dụ: `VEO3 1000 CREDIT`)
   - Cột C: Tên sheet chứa hàng (ví dụ: `VEO3 1000 CREDIT`)
4. Save

### Ví dụ:
```
| A (ID) | B (Tên)              | C (Sheet Name)      |
|--------|----------------------|---------------------|
| 1      | Google AI Ultra      | Veo3 Ultra 45       |
| 2      | VEO3 1000 CREDIT     | VEO3 1000 CREDIT    |
| 3      | Capcut Pro           | Capcut tháng        |
```

**Ưu điểm:**
- ✅ Dễ cập nhật - chỉ cần sửa Google Sheet
- ✅ Không cần sửa code
- ✅ Tự động sync với Apps Script

---

## ✅ CÁCH 2: SỬA HARDCODED MAPPING TRONG APPS SCRIPT

### Nếu không dùng sheet "Kho hàng web":

1. Mở Google Apps Script
2. Tìm function `getSheetName`
3. Tìm dòng:
   ```javascript
   var sheetMapping = {
     1: 'Veo3 Ultra 45',
     2: 'Sheet Name 2',  // ← Sửa ở đây
     3: 'Sheet Name 3',  // ← Sửa ở đây
   };
   ```
4. Thêm hoặc sửa mapping:
   ```javascript
   var sheetMapping = {
     1: 'Veo3 Ultra 45',
     2: 'VEO3 1000 CREDIT',  // ← Tên sheet thật
     3: 'Capcut tháng',       // ← Tên sheet thật
     4: 'Canva pro',          // ← Thêm sản phẩm mới
   };
   ```
5. Save và Deploy lại Web App

**Nhược điểm:**
- ❌ Phải sửa code mỗi lần thêm sản phẩm
- ❌ Phải deploy lại Web App

---

## 🎯 KHUYẾN NGHỊ:

**Dùng CÁCH 1 (Sheet "Kho hàng web")** vì:
- Dễ cập nhật nhất
- Không cần sửa code
- Không cần deploy lại

## 📋 CẤU TRÚC SHEET "KHO HÀNG WEB":

```
| A (ID) | B (Tên Sản Phẩm)        | C (Tên Sheet Thật)    |
|--------|-------------------------|----------------------|
| 1      | Google AI Ultra         | Veo3 Ultra 45        |
| 2      | VEO3 1000 CREDIT        | VEO3 1000 CREDIT     |
| 3      | Capcut Pro              | Capcut tháng         |
```

**Lưu ý:**
- Cột A: ID sản phẩm (phải khớp với `product.id` trong `products.ts`)
- Cột C: Tên sheet THẬT trong Google Sheet (phải chính xác, kể cả dấu cách)

