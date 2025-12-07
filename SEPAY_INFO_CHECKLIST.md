# Checklist thông tin cần từ Sepay

## ✅ Đã có:
- [x] API Key: `MQR22ZNP1W9UR38Y5FLMHYWAYMQE4QP8OEGJB3TSKXGZCGUIEAJHDTIIXTFHZKJR`
- [x] Tài khoản MB Bank: `003744947` - `NGUYỄN TÀI THỊNH`
- [x] Số điện thoại: `0965268536`

## ❓ Cần xác nhận từ Sepay:

### 1. Format dữ liệu Webhook (QUAN TRỌNG)
Khi có giao dịch chuyển khoản, Sepay sẽ gửi webhook với format như thế nào?

**Vui lòng cung cấp ví dụ dữ liệu webhook từ Sepay**, ví dụ:
```json
{
  "amount": 100000,
  "content": "NAPTIEN INV1234567890",
  "bank": "MB",
  "transactionId": "TXN123",
  ...
}
```

**Hoặc chụp ảnh màn hình phần "Webhook" trong Sepay dashboard** để xem:
- Các trường dữ liệu có sẵn
- Format của từng trường
- Cách Sepay gửi API key (qua header hay body)

### 2. Cách Sepay gửi API Key
- [ ] Qua header `Authorization: Bearer {API_KEY}`?
- [ ] Qua header `X-API-Key: {API_KEY}`?
- [ ] Qua header `X-SePay-API-Key: {API_KEY}`?
- [ ] Qua body `{ "apiKey": "...", ... }`?
- [ ] Cách khác?

### 3. Webhook URL
- [ ] Đã cấu hình Webhook URL trong Sepay dashboard chưa?
- [ ] URL là gì? (ví dụ: `https://yourdomain.com/api/payment-webhook`)
- [ ] Có cần cấu hình thêm gì không?

### 4. Test Webhook
- [ ] Sepay có chức năng "Test Webhook" không?
- [ ] Nếu có, vui lòng test và gửi kết quả

### 5. Tài khoản ngân hàng (nếu QR code vẫn lỗi)
- [ ] Số tài khoản chính xác trong app MB Bank là gì?
- [ ] Tên chủ tài khoản chính xác (có dấu hay không có dấu)?
- [ ] Có thể dùng số điện thoại `0965268536` thay vì số tài khoản không?

## 📝 Hướng dẫn lấy thông tin:

### Cách 1: Xem trong Sepay Dashboard
1. Đăng nhập Sepay: https://sepay.vn
2. Vào phần **"Tích hợp WebHooks"** hoặc **"Webhook"**
3. Xem phần **"Documentation"** hoặc **"API Docs"**
4. Tìm phần mô tả format webhook
5. Chụp ảnh hoặc copy format mẫu

### Cách 2: Test Webhook
1. Vào phần **"Webhook"** trong Sepay
2. Tìm nút **"Test Webhook"** hoặc **"Send Test"**
3. Gửi test webhook
4. Xem log hoặc response để biết format dữ liệu

### Cách 3: Xem Logs
1. Vào phần **"Nhật ký"** hoặc **"Logs"** trong Sepay
2. Xem các webhook đã được gửi
3. Xem format dữ liệu thực tế

## 🎯 Thông tin ưu tiên cần nhất:

**QUAN TRỌNG NHẤT**: Format dữ liệu webhook từ Sepay
- Đây là thông tin quan trọng nhất để code xử lý đúng
- Có thể lấy từ:
  - Documentation của Sepay
  - Test webhook
  - Logs của webhook đã gửi

Sau khi có thông tin này, tôi sẽ cập nhật code để xử lý đúng format!




