# ✅ APPS SCRIPT ĐÃ HOẠT ĐỘNG! - BƯỚC TIẾP THEO

## 🎉 CHÚC MỪNG!

Từ Execution log, tôi thấy:
- ✅ Apps Script đã được authorize thành công
- ✅ Đã đọc được sheet "Veo3 Ultra 45"
- ✅ Đã đếm được **90 hàng CHƯA BÁN**
- ✅ Function `getStock` hoạt động đúng!

## 📋 BƯỚC TIẾP THEO:

### Bước 1: Deploy Web App

1. Trong Apps Script editor, click **Deploy** → **New deployment**
2. Click icon **Select type** → chọn **Web app**
3. Điền:
   - **Description**: `Shop MMO API v1`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
4. Click **Deploy**
5. **QUAN TRỌNG**: Copy **Web App URL** (ví dụ: `https://script.google.com/macros/s/AKfycby.../exec`)

### Bước 2: Cấu hình trong project

1. Tạo file `.env.local` trong thư mục `shop-mmo` (nếu chưa có)
2. Thêm dòng:
   ```env
   GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_WEB_APP_ID/exec
   ```
3. Thay `YOUR_WEB_APP_ID` bằng URL bạn vừa copy ở Bước 1
4. **Save file**

### Bước 3: Restart Server

1. Dừng server hiện tại (Ctrl+C trong terminal)
2. Chạy lại: `npm run dev`
3. Server sẽ đọc biến môi trường mới

### Bước 4: Test cuối cùng

1. Mở: `http://localhost:3000/api/test-sheets-simple`
2. Phải thấy: `"success": true` và `"stock": 90`
3. Nếu thấy `"success": false` → Kiểm tra lại Bước 2 (cấu hình `.env.local`)

### Bước 5: Test mua hàng

1. Mở: `http://localhost:3000/products/1`
2. Click **MUA NGAY**
3. Hệ thống sẽ tự động lấy hàng từ sheet "Veo3 Ultra 45"
4. Kiểm tra trong Google Sheet - hàng đã lấy sẽ chuyển thành "ĐÃ BÁN"

## ✅ HOÀN THÀNH!

Nếu tất cả các bước trên đều ✅, hệ thống sẽ hoạt động 100% tự động!

