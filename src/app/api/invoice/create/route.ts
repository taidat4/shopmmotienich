// app/api/invoice/create/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getClientInfo } from '@/lib/activity-log';

const invoicesFilePath = path.join(process.cwd(), 'src/data/invoices.json');

// Cấu hình thông tin tài khoản ngân hàng
// Nếu QR code báo "tài khoản không tồn tại", vui lòng kiểm tra và cập nhật thông tin dưới đây
const bankConfig = {
  accountNumber: '003744947', // Số tài khoản MB Bank
  accountName: 'NGUYỄN TÀI THỊNH', // Tên chủ tài khoản (có dấu)
  phoneNumber: '0965268536', // Số điện thoại liên kết
  bankCode: 'MB',
  bankName: 'MB Bank',
};

// Hàm đọc invoices từ file
const getInvoices = () => {
  try {
    const fileData = fs.readFileSync(invoicesFilePath, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    return [];
  }
};

// Hàm ghi invoices vào file
const saveInvoices = (invoices: any[]) => {
  fs.writeFileSync(invoicesFilePath, JSON.stringify(invoices, null, 2));
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      amount, 
      paymentMethod, 
      username,
      productName,
      productId,
      duration,
      plan,
      quantity,
      type // 'DEPOSIT' hoặc 'PRODUCT_PURCHASE'
    } = body;

    if (!amount || amount < 1000) {
      return NextResponse.json({ 
        success: false, 
        message: 'Số tiền tối thiểu là 1.000 VND' 
      });
    }

    // Tạo mã hoá đơn
    const invoiceCode = `INV${Date.now()}`;
    
    // Lấy thông tin tài khoản từ config
    const accountNumber = bankConfig.accountNumber;
    const accountName = bankConfig.accountName;
    const phoneNumber = bankConfig.phoneNumber;
    
    // Tạo nội dung chuyển khoản: "NAPTIEN" + mã hoá đơn
    // Sepay/Casso sẽ gửi webhook với nội dung này, sau đó ta tìm invoice theo mã
    const transferContent = `NAPTIEN ${invoiceCode}`;

    // Tạo hoá đơn mới
    const newInvoice = {
      id: Date.now().toString(),
      code: invoiceCode,
      amount: parseInt(amount),
      paymentMethod: paymentMethod || 'MB Bank',
      accountNumber,
      accountName,
      phoneNumber,
      content: transferContent,
      username: username || 'taidat1',
      // Thông tin sản phẩm (nếu là mua sản phẩm)
      productName: productName || null,
      productId: productId || null,
      duration: duration || null,
      plan: plan || null,
      quantity: quantity || 1,
      type: type || 'DEPOSIT', // DEPOSIT = nạp tiền, PRODUCT_PURCHASE = mua sản phẩm
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 giờ
    };

    // Lưu vào file
    const invoices = getInvoices();
    invoices.push(newInvoice);
    saveInvoices(invoices);

    // Ghi log tạo hóa đơn
    try {
      const { ipAddress, userAgent } = getClientInfo(req);
      const activityLogsPath = path.join(process.cwd(), 'src/data/activity-logs.json');
      let logs = [];
      try {
        if (fs.existsSync(activityLogsPath)) {
          const fileData = fs.readFileSync(activityLogsPath, 'utf8');
          logs = JSON.parse(fileData);
        }
      } catch (e) {
        logs = [];
      }
      
      const actionText = type === 'PRODUCT_PURCHASE' 
        ? `Tạo hoá đơn mua sản phẩm "${productName}" #${invoiceCode}` 
        : `Tạo hoá đơn nạp tiền #${invoiceCode}`;
      
      logs.push({
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        username: username || 'taidat1',
        action: actionText,
        timestamp: new Date().toISOString(),
        ipAddress,
        userAgent
      });
      
      const dir = path.dirname(activityLogsPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(activityLogsPath, JSON.stringify(logs, null, 2));
    } catch (logError) {
      console.error('Error logging activity:', logError);
    }

    return NextResponse.json({
      success: true,
      invoice: newInvoice,
    });

  } catch (error) {
    console.error('Error creating invoice:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Có lỗi xảy ra khi tạo hoá đơn' 
    }, { status: 500 });
  }
}

