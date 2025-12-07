// Cấu hình thông tin tài khoản ngân hàng
// Nếu QR code báo "tài khoản không tồn tại", vui lòng kiểm tra và cập nhật thông tin dưới đây

export const bankConfig = {
  // Số tài khoản MB Bank (cần xác nhận chính xác)
  // Nếu QR code không hoạt động, có thể thử:
  // 1. Kiểm tra lại số tài khoản trong app MB Bank
  // 2. Hoặc dùng số điện thoại nếu MB Bank hỗ trợ (uncomment dòng dưới)
  accountNumber: '003744947', // Số tài khoản
  
  // Tên chủ tài khoản (PHẢI khớp chính xác với tên trong tài khoản ngân hàng)
  // Có thể cần có dấu hoặc không có dấu tùy theo cách đăng ký
  accountName: 'NGUYỄN TÀI THỊNH', // Hoặc 'NGUYEN TAI THINH' nếu không có dấu
  
  // Số điện thoại liên kết tài khoản (nếu có)
  phoneNumber: '0965268536',
  
  // Ngân hàng
  bankCode: 'MB', // MB Bank
  bankName: 'MB Bank',
};

// Hướng dẫn kiểm tra:
// 1. Mở app MB Bank trên điện thoại
// 2. Vào "Thông tin tài khoản" hoặc "Chi tiết tài khoản"
// 3. Kiểm tra:
//    - Số tài khoản chính xác (có thể có hoặc không có số 0 đầu)
//    - Tên chủ tài khoản (có dấu hay không có dấu)
// 4. Cập nhật thông tin trên vào file này
// 5. Test lại QR code




