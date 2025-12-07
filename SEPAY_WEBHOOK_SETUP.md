# Hướng dẫn cấu hình Webhook Sepay để tự động cộng tiền

## Thông tin bạn đã cung cấp:
- **API Key từ Sepay**: `MQR22ZNP1W9UR38Y5FLMHYWAYMQE4QP8OEGJB3TSKXGZCGUIEAJHDTIIXTFHZKJR`
- **Tài khoản MB Bank**: `003744947` - `NGUYEN TAI THINH`

## Các bước cấu hình:

### Bước 1: Tạo file .env

Tạo file `.env` trong thư mục `shop-mmo` và thêm API key:

```env
SEPAY_API_KEY=MQR22ZNP1W9UR38Y5FLMHYWAYMQE4QP8OEGJB3TSKXGZCGUIEAJHDTIIXTFHZKJR
```

**Lưu ý**: File `.env` đã được thêm vào `.gitignore` để bảo mật.

### Bước 2: Cấu hình Webhook URL trong Sepay Dashboard

1. Đăng nhập vào **Sepay Dashboard**: https://sepay.vn
2. Vào phần **"Tích hợp WebHooks"** (hoặc **"Webhook"** trong menu bên trái)
3. Thêm Webhook URL mới:
   - **Webhook URL**: `https://yourdomain.com/api/payment-webhook`
     - Nếu đang test local: `http://localhost:3000/api/payment-webhook` (chỉ để test)
     - Khi deploy: `https://yourdomain.com/api/payment-webhook`
   - **Method**: `POST`
   - **Events**: Chọn **"Giao dịch thành công"** hoặc **"Tất cả giao dịch"**
   - **API Key**: `MQR22ZNP1W9UR38Y5FLMHYWAYMQE4QP8OEGJB3TSKXGZCGUIEAJHDTIIXTFHZKJR`

### Bước 3: Kiểm tra format dữ liệu từ Sepay

Sepay có thể gửi webhook với các format khác nhau. Code đã được cập nhật để xử lý các trường hợp:

- `amount` hoặc `money` hoặc `value` - Số tiền
- `content` hoặc `description` hoặc `note` - Nội dung chuyển khoản
- `bank` hoặc `bankCode` - Mã ngân hàng
- `transactionId` hoặc `id` hoặc `txnId` - Mã giao dịch

### Bước 4: Test Webhook

#### Test thủ công (nếu Sepay có chức năng test):

1. Vào Sepay Dashboard → Webhook → Test Webhook
2. Gửi test với dữ liệu:
```json
{
  "amount": 100000,
  "content": "NAPTIEN INV1764419455472",
  "bank": "MB",
  "transactionId": "TEST123",
  "accountNumber": "003744947"
}
```

#### Test thực tế:

1. Tạo hoá đơn trên website (ví dụ: 100.000 VND)
2. Chuyển khoản với:
   - **Số tiền**: 100.000 VND
   - **Nội dung**: `NAPTIEN INV1764419455472` (mã hoá đơn)
   - **Tài khoản**: 003744947 - NGUYEN TAI THINH
3. Sau khi chuyển khoản, Sepay sẽ tự động gửi webhook
4. Hệ thống sẽ tự động:
   - Tìm hoá đơn theo mã
   - Kiểm tra số tiền
   - Cộng tiền vào tài khoản user
   - Cập nhật trạng thái hoá đơn thành "Đã thanh toán"

### Bước 5: Kiểm tra logs

Kiểm tra console/logs để xem webhook có được nhận không:

```bash
# Nếu chạy local
npm run dev

# Xem logs trong terminal
```

Nếu có lỗi, sẽ hiển thị trong console.

## Format nội dung chuyển khoản:

Khi khách chuyển khoản, **BẮT BUỘC** phải nhập đúng nội dung:
```
NAPTIEN INV1764419455472
```

Trong đó:
- `NAPTIEN` - Từ khóa cố định
- `INV1764419455472` - Mã hoá đơn (tự động tạo khi khách tạo hoá đơn)

## Xử lý các trường hợp đặc biệt:

### 1. Webhook không nhận được:
- Kiểm tra Webhook URL có đúng không
- Kiểm tra server có online không
- Kiểm tra firewall/security có chặn không
- Kiểm tra API key có đúng không

### 2. Tiền không được cộng:
- Kiểm tra nội dung chuyển khoản có đúng format không
- Kiểm tra số tiền có khớp với hoá đơn không
- Kiểm tra hoá đơn còn hạn không (24 giờ)
- Kiểm tra logs để xem lỗi cụ thể

### 3. Cộng tiền trùng lặp:
- Code đã có kiểm tra: chỉ cộng tiền khi hoá đơn có status = 'PENDING'
- Sau khi cộng tiền, status sẽ chuyển thành 'PAID'

## Bảo mật:

1. **KHÔNG** commit file `.env` lên Git
2. **KHÔNG** chia sẻ API key với người khác
3. Luôn kiểm tra API key trong webhook để tránh bị hack
4. Sử dụng HTTPS khi deploy production

## Hỗ trợ:

Nếu gặp vấn đề, kiểm tra:
1. Logs trong console
2. File `src/data/invoices.json` - xem hoá đơn có được tạo không
3. File `src/data/users.json` - xem số dư có được cộng không
4. Sepay Dashboard - xem webhook có được gửi không

## Checklist hoàn tất:

- [ ] Đã tạo file `.env` với API key
- [ ] Đã cấu hình Webhook URL trong Sepay Dashboard
- [ ] Đã test tạo hoá đơn trên website
- [ ] Đã test chuyển khoản thực tế
- [ ] Đã kiểm tra tiền được cộng tự động
- [ ] Đã kiểm tra trạng thái hoá đơn chuyển thành "Đã thanh toán"




