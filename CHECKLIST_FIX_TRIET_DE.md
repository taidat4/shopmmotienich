# ✅ CHECKLIST FIX TRIỆT ĐỂ - LÀM TỪNG BƯỚC

## 📋 BƯỚC 1: KIỂM TRA SPREADSHEET_ID TRONG APPS SCRIPT

- [ ] Mở Google Apps Script
- [ ] Kiểm tra dòng 7: `const SPREADSHEET_ID = '1ql-kpaWbEZg...';`
- [ ] **QUAN TRỌNG**: Phải có chữ **"l"** (L thường), KHÔNG phải số "1"
  - ✅ ĐÚNG: `1ql-kpaWbEZg...` (có chữ "l")
  - ❌ SAI: `1q1-kpaWbEZg...` (có số "1")
- [ ] Nếu SAI, sửa lại và Save (Ctrl+S)

## 📋 BƯỚC 2: AUTHORIZE APPS SCRIPT (QUAN TRỌNG NHẤT!)

- [ ] Trong Apps Script editor, chọn function `testGetStock` trong dropdown
- [ ] Click **Run** (▶️)
- [ ] **PHẢI THẤY POPUP** yêu cầu quyền:
  - [ ] Click **"Review Permissions"**
  - [ ] Chọn tài khoản Google của bạn
  - [ ] Click **"Advanced"**
  - [ ] Click **"Go to [Project Name] (unsafe)"**
  - [ ] Click **"Allow"**
- [ ] **NẾU KHÔNG THẤY POPUP**:
  - [ ] Thử: Click **Run** → Chọn function `getStock` → Nhập `productId` = `1` → Click **Run**
  - [ ] Hoặc: Click **Run** → Chọn function `testGetAndLock` → Click **Run**

## 📋 BƯỚC 3: TEST FUNCTION RIÊNG LẺ (PHẢI THÀNH CÔNG!)

- [ ] Sau khi authorize, chạy function `testGetStock`
- [ ] Xem Execution log - **PHẢI THẤY**:
  ```
  [Apps Script] ✓ ProductId 1 → Sheet: "Veo3 Ultra 45"
  [Apps Script] ✓ Đã mở Spreadsheet bằng openById  ← QUAN TRỌNG!
  [Apps Script] ✓ Đã mở sheet "Veo3 Ultra 45" - đây là sheet THẬT chứa hàng
  [Apps Script] Sheet "Veo3 Ultra 45" có tổng cộng X dòng
  [Apps Script] ✓ Tổng số hàng CHƯA BÁN trong sheet "Veo3 Ultra 45": X
  ```
- [ ] **NẾU VẪN LỖI**: Làm lại BƯỚC 2

## 📋 BƯỚC 4: DEPLOY WEB APP (CHỈ SAU KHI BƯỚC 3 THÀNH CÔNG!)

- [ ] Click **Deploy** → **New deployment**
- [ ] Click icon **Select type** → chọn **Web app**
- [ ] Điền:
  - [ ] **Description**: `Shop MMO API v1`
  - [ ] **Execute as**: `Me`
  - [ ] **Who has access**: `Anyone`
- [ ] Click **Deploy**
- [ ] **COPY Web App URL** (ví dụ: `https://script.google.com/macros/s/AKfycby.../exec`)

## 📋 BƯỚC 5: CẤU HÌNH TRONG PROJECT

- [ ] Tạo file `.env.local` trong thư mục `shop-mmo` (nếu chưa có)
- [ ] Thêm dòng:
  ```env
  GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_WEB_APP_ID/exec
  ```
- [ ] Thay `YOUR_WEB_APP_ID` bằng URL bạn vừa copy ở BƯỚC 4
- [ ] Save file `.env.local`

## 📋 BƯỚC 6: RESTART SERVER

- [ ] Dừng server hiện tại (Ctrl+C trong terminal)
- [ ] Chạy lại: `npm run dev`
- [ ] Server sẽ đọc biến môi trường mới

## 📋 BƯỚC 7: TEST CUỐI CÙNG

- [ ] Mở: `http://localhost:3000/api/test-sheets-simple`
- [ ] Phải thấy: `"success": true`
- [ ] Nếu thấy `"success": false` → Kiểm tra lại BƯỚC 2-5

## ✅ HOÀN THÀNH!

Nếu tất cả các bước trên đều ✅, hệ thống sẽ hoạt động 100%!

---

## ⚠️ NẾU VẪN LỖI:

1. Kiểm tra lại BƯỚC 2 (Authorize) - Đây là bước quan trọng nhất
2. Kiểm tra lại BƯỚC 4 (Deploy Web App) - Phải copy đúng URL
3. Kiểm tra lại BƯỚC 5 (Cấu hình) - File `.env.local` phải đúng format
4. Nếu vẫn không work → Dùng Phương án 2 (Telegram Bot)

