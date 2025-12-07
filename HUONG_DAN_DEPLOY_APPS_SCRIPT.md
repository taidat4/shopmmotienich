# 🚀 HƯỚNG DẪN DEPLOY LẠI APPS SCRIPT

## ⚠️ QUAN TRỌNG:

Sau khi sửa code trong `GOOGLE_APPS_SCRIPT_FINAL.js`, bạn **BẮT BUỘC** phải:
1. Copy code mới vào Google Apps Script
2. **Deploy lại Web App** để code mới có hiệu lực

## 📋 CÁC BƯỚC:

### Bước 1: Mở Google Apps Script
1. Vào: https://script.google.com/
2. Tìm project của bạn (hoặc tạo mới)

### Bước 2: Copy code mới
1. Mở file `GOOGLE_APPS_SCRIPT_FINAL.js` trong project
2. Copy **TOÀN BỘ** nội dung
3. Paste vào Google Apps Script editor
4. Click **Save** (Ctrl+S)

### Bước 3: Deploy lại Web App
1. Click menu **Deploy** → **Manage deployments**
2. Click icon **✏️ Edit** (bút chì) ở deployment hiện tại
3. Chọn **Version**: "New version"
4. Click **Deploy**
5. Copy **Web App URL** mới (nếu có thay đổi)

### Bước 4: Cập nhật .env.local (nếu URL thay đổi)
1. Mở file `.env.local` trong project
2. Cập nhật `GOOGLE_APPS_SCRIPT_URL` nếu URL mới
3. Restart dev server

### Bước 5: Test
1. Test function `testGetStock(2)` trong Apps Script editor
2. Xem Execution log - phải thấy:
   ```
   [Apps Script] ✓✓✓ TÌM THẤY! ProductId 2 → Sheet: "ChatGPT plus"
   ```
3. Test trên web: Mua sản phẩm ID 2

## 🔍 KIỂM TRA LOG:

Sau khi deploy, khi test bạn sẽ thấy log chi tiết:
```
[Apps Script] ========================================
[Apps Script] Đang tìm sheet cho product ID: 2 (type: number)
[Apps Script] ✓ Tìm thấy sheet "Kho hàng web", đang đọc mapping...
[Apps Script] Đọc được 3 dòng từ "Kho hàng web"
[Apps Script] Header: A1="ID", B1="Sheet thật"
[Apps Script] Dòng 2: A=1 (type: number, num: 1), B="Veo3 Ultra 45"
[Apps Script] Dòng 3: A=2 (type: number, num: 2), B="ChatGPT plus"
[Apps Script] ✓✓✓ TÌM THẤY! ProductId 2 → Sheet: "ChatGPT plus"
```

## ⚠️ LƯU Ý:

- **Mỗi lần sửa code Apps Script, PHẢI deploy lại**
- Nếu không deploy, code cũ vẫn chạy
- Web App URL có thể thay đổi sau khi deploy (nếu chọn "New version")

