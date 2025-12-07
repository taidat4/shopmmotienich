# ⚡ CẬP NHẬT SHEET NAME NHANH NHẤT

## 📁 FILE CONFIG: `src/data/product-sheet-config.ts`

Đây là cách **NHANH NHẤT** để cập nhật mapping productId → sheet name.

### Cách sửa:

1. Mở file: `shop-mmo/src/data/product-sheet-config.ts`
2. Sửa mapping:
   ```typescript
   export const PRODUCT_SHEET_MAPPING: { [key: number]: string } = {
     1: 'Veo3 Ultra 45',
     2: 'ChatGPT plus',
     3: 'Capcut tháng',  // ← Sửa ở đây
     4: 'Canva pro',
     // Thêm sản phẩm mới:
     5: 'Midjourney',
     6: 'Suno AI',
   };
   ```
3. Save → **XONG!** Không cần deploy, không cần sửa Google Sheet

### Ưu tiên:

Hệ thống sẽ tìm theo thứ tự:
1. **Config file** (`product-sheet-config.ts`) - NHANH NHẤT ⚡
2. Apps Script (đọc từ "Kho hàng web")
3. Service Account (fallback)

### Ví dụ:

Thêm Product ID 7:
```typescript
export const PRODUCT_SHEET_MAPPING: { [key: number]: string } = {
  1: 'Veo3 Ultra 45',
  2: 'ChatGPT plus',
  3: 'Capcut tháng',
  4: 'Canva pro',
  5: 'Midjourney',
  6: 'Suno AI',
  7: 'Tên Sheet Thật',  // ← Thêm dòng này
};
```

Save → Reload web → **XONG!**

## ⚠️ LƯU Ý:

- Tên sheet phải **CHÍNH XÁC** (kể cả dấu cách, chữ hoa/thường)
- Ví dụ: `"ChatGPT plus"` ≠ `"ChatGPT Plus"` (chữ P viết hoa)

