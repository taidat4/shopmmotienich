# 📝 HƯỚNG DẪN SỬ DỤNG CONFIG FILE

## ✅ CÁCH HOẠT ĐỘNG:

Hệ thống **CHỈ** đọc từ file `src/data/product-sheet-config.ts`
- **KHÔNG** đọc từ sheet "Kho hàng web" nữa
- **KHÔNG** dùng Apps Script để tìm sheet name
- **CHỈ** dùng config file

## 📁 FILE CONFIG: `src/data/product-sheet-config.ts`

### Cách thêm/sửa sản phẩm:

1. Mở file: `shop-mmo/src/data/product-sheet-config.ts`
2. Sửa mapping:
   ```typescript
   export const PRODUCT_SHEET_MAPPING: { [key: number]: string } = {
     1: 'Veo3 Ultra 45',
     2: 'ChatGPT plus',
     3: 'GPT plus nâng lần 2',  // ← Sửa ở đây
     4: 'Canva pro',
     5: 'Midjourney',
     6: 'Suno AI',
     // Thêm sản phẩm mới:
     7: 'Tên Sheet Thật',
   };
   ```
3. Save → Reload web → **XONG!**

## ⚠️ LƯU Ý:

- Tên sheet phải **CHÍNH XÁC** (kể cả dấu cách, chữ hoa/thường)
- Ví dụ: `"ChatGPT plus"` ≠ `"ChatGPT Plus"` (chữ P viết hoa)
- Nếu không có trong config → Hệ thống sẽ báo lỗi "Không tìm thấy cấu hình"

## 🚀 ƯU ĐIỂM:

- ✅ **Nhanh nhất** - Không cần API call
- ✅ **Dễ quản lý** - Tất cả ở một file
- ✅ **Không cần deploy** - Chỉ cần save file
- ✅ **Không cần Google Sheet** - Hoàn toàn độc lập

