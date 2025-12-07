# 📚 HƯỚNG DẪN SETUP - TỔNG HỢP

## 🎯 PHƯƠNG ÁN CHÍNH: GOOGLE APPS SCRIPT

### Bước 1: Copy code vào Apps Script

1. Mở Google Sheet: https://docs.google.com/spreadsheets/d/1ql-kpaWbEZg-Nhqm3U4m5KMHSnTYIHhCh_qx0JrGRnE/edit
2. **Extensions** → **Apps Script**
3. Copy **TOÀN BỘ** code từ file `GOOGLE_APPS_SCRIPT_FINAL.js`
4. Paste vào Apps Script
5. **Save** (Ctrl+S)

### Bước 2: Authorize (QUAN TRỌNG!)

1. Chọn function `testGetStock` trong dropdown
2. Click **Run** (▶️)
3. Khi có popup:
   - Click **Review Permissions**
   - Chọn tài khoản Google
   - Click **Advanced** → **Go to [Project] (unsafe)**
   - Click **Allow**
4. Test lại function `testGetStock` - phải thấy log thành công

### Bước 3: Deploy Web App

1. **Deploy** → **New deployment** → **Web app**
2. **Execute as**: `Me`
3. **Who has access**: `Anyone`
4. **Deploy** → Copy Web App URL

### Bước 4: Cấu hình

1. Tạo file `.env.local` trong `shop-mmo`
2. Thêm:
   ```env
   GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_ID/exec
   ```
3. Restart server: `npm run dev`

### Bước 5: Test

1. Mở: `http://localhost:3000/api/test-sheets-simple`
2. Phải thấy: `"success": true`

---

## 📋 CHECKLIST CHI TIẾT

Xem file `CHECKLIST_FIX_TRIET_DE.md` để làm từng bước.

---

## 🔄 PHƯƠNG ÁN BACKUP: TELEGRAM BOT

Nếu Apps Script vẫn không work, xem `PHUONG_AN_TELEGRAM_BOT.md`.

---

## ⚠️ LƯU Ý QUAN TRỌNG

- **SPREADSHEET_ID** phải có chữ **"l"** (L thường), không phải số "1"
- **PHẢI authorize** trước khi deploy
- **PHẢI test function** riêng lẻ trước
- Sau khi sửa `.env.local`, **PHẢI restart server**

