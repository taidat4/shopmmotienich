# 🎯 PHƯƠNG ÁN TRIỆT ĐỂ - FIX 1 LẦN DUY NHẤT

## 📋 TÓM TẮT VẤN ĐỀ:

1. Apps Script chưa được authorize → Lỗi `openById`
2. Mỗi lần mua hàng đều fail → Lỗi 400
3. Fix nhiều lần nhưng vẫn không work

## ✅ PHƯƠNG ÁN 1: FIX TRIỆT ĐỂ APPS SCRIPT (KHUYẾN NGHỊ)

### Bước 1: Kiểm tra và sửa SPREADSHEET_ID trong Apps Script

1. Mở Google Apps Script
2. Kiểm tra dòng 7:
   ```javascript
   const SPREADSHEET_ID = '1ql-kpaWbEZg-Nhqm3U4m5KMHSnTYIHhCh_qx0JrGRnE';
   ```
3. **QUAN TRỌNG**: Phải có chữ **"l"** (L thường), KHÔNG phải số "1"
   - ✅ ĐÚNG: `1ql-kpaWbEZg...` (có chữ "l")
   - ❌ SAI: `1q1-kpaWbEZg...` (có số "1")

### Bước 2: Authorize Apps Script (QUAN TRỌNG NHẤT!)

1. **Trong Apps Script editor**, chọn function `testGetStock` trong dropdown
2. **Click Run** (▶️)
3. **Khi có popup yêu cầu quyền** (PHẢI THẤY POPUP NÀY):
   - Click **"Review Permissions"**
   - Chọn tài khoản Google của bạn
   - Click **"Advanced"**
   - Click **"Go to [Project Name] (unsafe)"**
   - Click **"Allow"**
4. **NẾU KHÔNG THẤY POPUP**:
   - Thử: Click **Run** → Chọn function `getStock` → Khi có popup nhập tham số, nhập `productId` = `1` → Click **Run**
   - Hoặc: Click **Run** → Chọn function `testGetAndLock` → Click **Run**

### Bước 3: Test function riêng lẻ (PHẢI THÀNH CÔNG!)

1. Sau khi authorize, chạy function `testGetStock`
2. **Execution log PHẢI hiển thị**:
   ```
   [Apps Script] ✓ ProductId 1 → Sheet: "Veo3 Ultra 45"
   [Apps Script] ✓ Đã mở Spreadsheet bằng openById  ← QUAN TRỌNG!
   [Apps Script] ✓ Đã mở sheet "Veo3 Ultra 45" - đây là sheet THẬT chứa hàng
   [Apps Script] Sheet "Veo3 Ultra 45" có tổng cộng X dòng
   [Apps Script] ✓ Tổng số hàng CHƯA BÁN trong sheet "Veo3 Ultra 45": X
   ```
3. **NẾU VẪN LỖI**: Làm lại Bước 2

### Bước 4: Deploy Web App (CHỈ SAU KHI BƯỚC 3 THÀNH CÔNG!)

1. Click **Deploy** → **New deployment**
2. Click icon **Select type** → chọn **Web app**
3. Điền:
   - **Description**: `Shop MMO API v1`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
4. Click **Deploy**
5. **COPY Web App URL** (ví dụ: `https://script.google.com/macros/s/AKfycby.../exec`)

### Bước 5: Cấu hình trong project

1. Tạo file `.env.local` trong thư mục `shop-mmo` (nếu chưa có)
2. Thêm dòng:
   ```env
   GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_WEB_APP_ID/exec
   ```
3. Thay `YOUR_WEB_APP_ID` bằng URL bạn vừa copy ở Bước 4
4. **Restart server**: Dừng (Ctrl+C) và chạy lại `npm run dev`

### Bước 6: Test cuối cùng

1. Mở: `http://localhost:3000/api/test-sheets-simple`
2. Phải thấy: `"success": true`
3. Nếu thấy `"success": false` → Kiểm tra lại Bước 2-5

---

## ✅ PHƯƠNG ÁN 2: DÙNG TELEGRAM BOT LÀM TRUNG GIAN

Nếu Phương án 1 vẫn không work, dùng Telegram bot làm trung gian:

### Cách hoạt động:

1. **Web gửi request** → Telegram bot (qua Telegram Bot API)
2. **Bot đọc Google Sheets** (bot có quyền truy cập sheet)
3. **Bot gửi data về web** (qua webhook hoặc polling)

### Ưu điểm:
- Bot có thể authorize Google Sheets dễ dàng hơn
- Không cần Apps Script
- Có thể log chi tiết trong Telegram

### Nhược điểm:
- Phức tạp hơn (cần setup bot)
- Phụ thuộc vào Telegram API
- Có độ trễ nhỏ

### Cần làm:
1. Tạo Telegram bot (đã có bot token)
2. Bot đọc Google Sheets (dùng `googleapis` hoặc `google-spreadsheet`)
3. Web gửi request đến bot → Bot trả về data
4. Hoặc: Bot tự động gửi data về web qua webhook

---

## 🎯 KHUYẾN NGHỊ:

**Thử Phương án 1 trước** - Nếu làm đúng các bước trên, sẽ work 100%.

**Nếu vẫn không work**, thì dùng Phương án 2 (Telegram bot).

Bạn muốn tôi implement phương án nào?

