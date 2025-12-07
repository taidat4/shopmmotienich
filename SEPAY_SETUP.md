# Hướng dẫn tích hợp Sepay để tự động cộng tiền

## Sepay là gì?

**Sepay** là một dịch vụ webhook tự động để nhận thông báo khi có giao dịch chuyển khoản vào tài khoản ngân hàng của bạn. Khi khách hàng chuyển tiền, Sepay sẽ gửi webhook đến server của bạn để tự động cộng tiền vào tài khoản.

## Các bước tích hợp Sepay:

### 1. Đăng ký tài khoản Sepay
- Truy cập: https://sepay.vn hoặc https://casso.vn
- Đăng ký tài khoản và kết nối tài khoản ngân hàng MB Bank của bạn

### 2. Lấy API Key và Webhook URL
- Sau khi đăng ký, bạn sẽ nhận được:
  - **API Key**: Dùng để xác thực webhook
  - **Webhook URL**: URL mà Sepay sẽ gửi thông báo đến

### 3. Cấu hình Webhook URL trong Sepay
- Đăng nhập vào dashboard Sepay
- Vào phần "Webhook" hoặc "Cài đặt"
- Nhập Webhook URL: `https://yourdomain.com/api/payment-webhook`
- Chọn các sự kiện: "Giao dịch thành công"
- Lưu API Key vào file `.env`:

```env
SEPAY_API_KEY=your_sepay_api_key_here
```

### 4. Cập nhật code

File `src/app/api/payment-webhook/route.ts` đã được cấu hình sẵn để:
- Nhận webhook từ Sepay
- Kiểm tra API key (uncomment dòng 20-22 khi đã có API key)
- Tìm hoá đơn theo mã trong nội dung chuyển khoản
- Cộng tiền vào tài khoản user
- Cập nhật trạng thái hoá đơn

### 5. Format dữ liệu từ Sepay

Sepay sẽ gửi webhook với format như sau:
```json
{
  "amount": 50000,
  "content": "NAPTIEN INV1234567890",
  "bank": "MB",
  "transactionId": "TXN123456",
  "accountNumber": "003744947",
  "accountName": "NGUYEN TAI THINH"
}
```

### 6. Test webhook

Bạn có thể test webhook bằng cách:
1. Tạo hoá đơn trên website
2. Chuyển khoản theo đúng thông tin hoá đơn
3. Sepay sẽ tự động gửi webhook
4. Kiểm tra log trong console để xem webhook có nhận được không

## Lưu ý quan trọng:

1. **Bảo mật**: Luôn kiểm tra API key trong webhook để tránh bị hack
2. **Idempotency**: Xử lý tránh cộng tiền trùng lặp (đã có check status PENDING)
3. **Timeout**: Hoá đơn chỉ có hiệu lực 24 giờ
4. **Số tiền**: Kiểm tra số tiền có khớp với hoá đơn không

## Các dịch vụ tương tự:

- **Sepay.vn**: Dịch vụ webhook cho ngân hàng Việt Nam
- **Casso.vn**: Tương tự Sepay
- **VietQR.io**: Chỉ tạo QR code, không có webhook tự động

## Nếu không dùng Sepay:

Bạn có thể:
1. Dùng webhook thủ công: Khách chuyển tiền → Bạn kiểm tra tài khoản → Cộng tiền thủ công
2. Dùng API ngân hàng: Một số ngân hàng có API để check giao dịch (cần đăng ký)




